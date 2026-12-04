import * as THREE from 'three';
import type { ShankProfileId } from '../../types/ring';

export const RING_INNER_RADIUS = 1.0; // scene units (~8.25 mm)
export const BASE_BAND_THICKNESS = 0.175; // radial thickness in scene units (~1.45 mm)

export interface PaveStoneTransform {
  position: [number, number, number];
  quaternion: [number, number, number, number];
  radialDir: [number, number, number];
}

/**
 * Computes radial thickness at angle theta (theta = PI/2 is top of ring).
 */
export function getShankThicknessAtAngle(
  profile: ShankProfileId,
  theta: number
): number {
  const topDist = Math.abs(Math.atan2(Math.sin(theta - Math.PI / 2), Math.cos(theta - Math.PI / 2)));

  if (profile === 'cathedral') {
    // Graceful cathedral lift rising smoothly near the crown (topDist < 0.85 rad)
    const lift = Math.exp(-Math.pow(topDist / 0.48, 2)) * 0.14;
    return BASE_BAND_THICKNESS + lift;
  }

  // Subtle classic taper: slightly thicker at top shoulders, refined at palm
  const subtleLift = Math.exp(-Math.pow(topDist / 0.7, 2)) * 0.025;
  return BASE_BAND_THICKNESS + subtleLift;
}

/**
 * Generates a 2D cross-section loop (u = radial offset from inner radius, v = half-width along Z)
 * for each of the 4 jewelry shank profiles.
 */
function sampleCrossSection(
  profile: ShankProfileId,
  t: number, // 0..1 around the cross-section
  thickness: number,
  halfWidth: number
): [number, number] {
  const angle = t * Math.PI * 2;
  const c = Math.cos(angle);
  const s = Math.sin(angle);

  switch (profile) {
    case 'comfort':
    case 'cathedral': {
      // Classic D-shape with gently domed inner wall (Comfort Fit)
      const uNorm = c >= 0 ? Math.pow(c, 0.85) : -Math.pow(-c, 1.35) * 0.25;
      // Map uNorm from [-0.25, 1] -> [0, thickness]
      const u = ((uNorm + 0.25) / 1.25) * thickness;
      const v = s * halfWidth;
      return [u, v];
    }

    case 'knife-edge': {
      // Crisp outer apex ridge with comfortable rounded inner wall
      const uNorm = c >= 0 ? Math.pow(c, 1.45) : -Math.pow(-c, 1.4) * 0.25;
      const u = ((uNorm + 0.25) / 1.25) * thickness * 1.08;
      // Narrow slightly near outer ridge for sharp architectural light line
      const ridgePinch = c > 0 ? 1 - 0.18 * Math.pow(c, 2) : 1;
      const v = s * halfWidth * ridgePinch;
      return [u, v];
    }

    case 'flat': {
      // Architectural superellipse (squircle) with crisp micro-chamfers
      const exp = 0.28;
      const sc = Math.sign(c) * Math.pow(Math.abs(c), exp);
      const ss = Math.sign(s) * Math.pow(Math.abs(s), exp);
      const u = ((sc + 1) * 0.5) * thickness;
      const v = ss * halfWidth;
      return [u, v];
    }
  }
}

/**
 * Procedurally sweeps a smooth, high-resolution ring shank BufferGeometry in the XY plane.
 * Top of ring is at +Y (theta = PI/2); band width spans Z.
 */
export function createShankGeometry(
  profile: ShankProfileId,
  bandWidthMm: number
): THREE.BufferGeometry {
  const radialSegs = 128;
  const profileSegs = 28;
  // Convert mm to scene units (1 unit ≈ 8.25 mm)
  const baseHalfWidth = (bandWidthMm / 8.25) * 0.5;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= radialSegs; i++) {
    const uFrac = i / radialSegs;
    const theta = uFrac * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const thickness = getShankThicknessAtAngle(profile, theta);

    // Subtle narrowing near the top bridge on cathedral/comfort for elegance
    const topDist = Math.abs(
      Math.atan2(Math.sin(theta - Math.PI / 2), Math.cos(theta - Math.PI / 2))
    );
    const widthTaper =
      profile === 'cathedral'
        ? 1 - 0.16 * Math.exp(-Math.pow(topDist / 0.36, 2))
        : 1 - 0.06 * Math.exp(-Math.pow(topDist / 0.32, 2));
    const halfWidth = baseHalfWidth * widthTaper;

    for (let j = 0; j <= profileSegs; j++) {
      const vFrac = j / profileSegs;
      const [radialOffset, z] = sampleCrossSection(
        profile,
        vFrac,
        thickness,
        halfWidth
      );

      const r = RING_INNER_RADIUS + radialOffset;
      const x = r * cosT;
      const y = r * sinT;

      positions.push(x, y, z);
      uvs.push(uFrac, vFrac);
    }
  }

  const stride = profileSegs + 1;
  for (let i = 0; i < radialSegs; i++) {
    for (let j = 0; j < profileSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates exact positions and outward surface orientations for side pavé micro-diamonds
 * along both shoulders of the shank.
 */
export function computePaveTransforms(
  profile: ShankProfileId,
  gemRadiusScene: number
): PaveStoneTransform[] {
  const transforms: PaveStoneTransform[] = [];
  const stonesPerSide = 6;
  const startAngleOffset = Math.max(0.28, gemRadiusScene * 0.72 + 0.16);
  const stepAngle = 0.105;

  const up = new THREE.Vector3(0, 1, 0);
  const normal = new THREE.Vector3();
  const quat = new THREE.Quaternion();

  for (const side of [-1, 1]) {
    for (let i = 0; i < stonesPerSide; i++) {
      const theta = Math.PI / 2 + side * (startAngleOffset + i * stepAngle);
      const thickness = getShankThicknessAtAngle(profile, theta);
      const r = RING_INNER_RADIUS + thickness + 0.008;

      const x = r * Math.cos(theta);
      const y = r * Math.sin(theta);

      normal.set(Math.cos(theta), Math.sin(theta), 0).normalize();
      quat.setFromUnitVectors(up, normal);

      transforms.push({
        position: [x, y, 0],
        quaternion: [quat.x, quat.y, quat.z, quat.w],
        radialDir: [normal.x, normal.y, normal.z],
      });
    }
  }

  return transforms;
}

/**
 * Creates a curved inner-band ribbon geometry at the bottom inside of the shank
 * so custom engraving text sits cleanly along the interior metal wall.
 */
export function createEngravingRibbonGeometry(bandWidthMm: number): THREE.BufferGeometry {
  const arcSpan = 1.08; // radians along bottom inner arc
  const segs = 40;
  // Slightly inside RING_INNER_RADIUS so it sits cleanly in front of the inner metal wall
  const radius = RING_INNER_RADIUS - 0.005;
  const ribbonHeight = Math.min(0.18, (bandWidthMm / 8.25) * 0.62);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Bottom of ring is theta = -PI/2
  const startTheta = -Math.PI / 2 - arcSpan / 2;

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const theta = startTheta + u * arcSpan;
    const x = radius * Math.cos(theta);
    const y = radius * Math.sin(theta);

    // Two rows along Z (v=1 at -Z, v=0 at +Z so engraving reads right-side up from front-top view)
    positions.push(x, y, -ribbonHeight * 0.5);
    uvs.push(u, 1);

    positions.push(x, y, ribbonHeight * 0.5);
    uvs.push(u, 0);
  }

  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    const b = i * 2 + 1;
    const c = (i + 1) * 2;
    const d = (i + 1) * 2 + 1;
    // Facing inward toward ring center (0,0,0)
    indices.push(a, c, b);
    indices.push(b, c, d);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
