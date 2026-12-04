import * as THREE from 'three';
import type { CutId } from '../../types/ring';

export interface GemDimensions {
  rx: number; // half-width across finger (X)
  rz: number; // half-length along finger (Z)
  crownHeight: number;
  pavilionDepth: number;
  girdleHalfHeight: number;
}

/**
 * Returns 2D contour point (x, z) for a normalized angle t in [0, 2*PI)
 * matching each gemstone cut silhouette.
 */
export function sampleCutContour(
  cut: CutId,
  angle: number,
  rx: number,
  rz: number
): [number, number] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);

  switch (cut) {
    case 'round':
      return [c * rx, s * rx];

    case 'oval':
      return [c * rx, s * rz];

    case 'emerald': {
      // Octagonal emerald-cut contour (clipped rectangle)
      const ax = Math.abs(c);
      const az = Math.abs(s);
      // Map unit circle onto a chamfered rectangle
      const maxComp = Math.max(ax, az);
      let x = (c / maxComp) * rx;
      let z = (s / maxComp) * rz;
      // Chamfer the 4 corners cleanly
      const chamfer = 0.78;
      const sum = Math.abs(x / rx) + Math.abs(z / rz);
      if (sum > 2 - (1 - chamfer)) {
        const scale = (2 - (1 - chamfer)) / sum;
        x *= scale;
        z *= scale;
      }
      return [x, z];
    }

    case 'princess': {
      // Square contour with very slight corner bevel for realism
      const maxComp = Math.max(Math.abs(c), Math.abs(s));
      let x = (c / maxComp) * rx;
      let z = (s / maxComp) * rx;
      const sum = Math.abs(x / rx) + Math.abs(z / rx);
      if (sum > 1.92) {
        const scale = 1.92 / sum;
        x *= scale;
        z *= scale;
      }
      return [x, z];
    }

    case 'pear': {
      // Teardrop contour: rounded belly at -Z, tapered point at +Z
      // s goes from -1 (belly) to +1 (tip)
      const tipFactor = s > 0 ? Math.pow(1 - s, 0.58) : Math.sqrt(Math.max(0, 1 - s * s));
      const x = Math.sign(c) * Math.pow(Math.abs(c), 0.9) * rx * (s > 0 ? Math.max(0.02, tipFactor / Math.max(0.001, Math.sqrt(1 - s * s)) * Math.sqrt(1 - s * s)) : 1);
      // Simpler, smooth analytical teardrop:
      const t = angle;
      const sinT = Math.sin(t);
      const cosT = Math.cos(t);
      const widthMod = 1 - 0.36 * sinT - 0.14 * sinT * sinT;
      const px = cosT * rx * Math.max(0.04, widthMod);
      const pz = (sinT + 0.12 * sinT * sinT) * rz;
      void x;
      return [px, pz];
    }
  }
}

export function getGemDimensions(cut: CutId, radius: number): GemDimensions {
  const ratioMap: Record<CutId, number> = {
    round: 1.0,
    oval: 1.36,
    emerald: 1.34,
    princess: 1.0,
    pear: 1.44,
  };

  const rx = radius;
  const rz = radius * ratioMap[cut];
  const avgR = (rx + rz) * 0.5;

  return {
    rx,
    rz,
    crownHeight: avgR * (cut === 'emerald' ? 0.28 : 0.32),
    pavilionDepth: avgR * (cut === 'emerald' ? 0.78 : 0.86),
    girdleHalfHeight: avgR * 0.045,
  };
}

/**
 * Helper to push a single flat-shaded triangle into a non-indexed position array.
 */
function pushTri(
  out: number[],
  a: [number, number, number],
  b: [number, number, number],
  c: [number, number, number]
) {
  out.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
}

function buildRingPoints(
  cut: CutId,
  segments: number,
  rx: number,
  rz: number,
  y: number,
  angleOffset = 0
): [number, number, number][] {
  const pts: [number, number, number][] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2 + angleOffset;
    const [x, z] = sampleCutContour(cut, a, rx, rz);
    pts.push([x, y, z]);
  }
  return pts;
}

/**
 * Connects two closed loops of the same length with triangulated facets.
 * Ensures outward-facing winding when upper loop is above lower loop.
 */
function stitchLoops(
  out: number[],
  upper: [number, number, number][],
  lower: [number, number, number][],
  twistHalf = false
) {
  const n = upper.length;
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    if (twistHalf) {
      // Brilliant-style alternating triangular facets
      pushTri(out, upper[i], lower[i], lower[next]);
      pushTri(out, upper[i], lower[next], upper[next]);
    } else {
      pushTri(out, upper[i], lower[i], upper[next]);
      pushTri(out, upper[next], lower[i], lower[next]);
    }
  }
}

/**
 * Builds a high-precision, non-indexed faceted gemstone BufferGeometry.
 * Girdle is centered at Y = 0; crown rises to +crownHeight; pavilion tapers to -pavilionDepth.
 */
export function createGemGeometry(cut: CutId, radius: number): THREE.BufferGeometry {
  const dims = getGemDimensions(cut, radius);
  const { rx, rz, crownHeight, pavilionDepth, girdleHalfHeight } = dims;
  const positions: number[] = [];

  if (cut === 'emerald') {
    // Authentic octagonal step-cut: 8 main sides (angles at 8 octagon vertices)
    const octAngles = [
      0.34,
      Math.PI / 2 - 0.34,
      Math.PI / 2 + 0.34,
      Math.PI - 0.34,
      Math.PI + 0.34,
      (3 * Math.PI) / 2 - 0.34,
      (3 * Math.PI) / 2 + 0.34,
      2 * Math.PI - 0.34,
    ];

    const makeOctLoop = (sx: number, sz: number, y: number): [number, number, number][] =>
      octAngles.map((a) => {
        const [x, z] = sampleCutContour('emerald', a, rx * sx, rz * sz);
        return [x, y, z];
      });

    const tableLoop = makeOctLoop(0.64, 0.68, crownHeight);
    const crownStep1 = makeOctLoop(0.84, 0.86, crownHeight * 0.52);
    const girdleTop = makeOctLoop(1.0, 1.0, girdleHalfHeight);
    const girdleBot = makeOctLoop(1.0, 1.0, -girdleHalfHeight);
    const pavStep1 = makeOctLoop(0.74, 0.78, -pavilionDepth * 0.36);
    const pavStep2 = makeOctLoop(0.42, 0.52, -pavilionDepth * 0.72);
    const keelA: [number, number, number] = [0, -pavilionDepth, rz * 0.24];
    const keelB: [number, number, number] = [0, -pavilionDepth, -rz * 0.24];
    const tableCenter: [number, number, number] = [0, crownHeight, 0];

    // Flat table
    for (let i = 0; i < 8; i++) {
      pushTri(positions, tableCenter, tableLoop[i], tableLoop[(i + 1) % 8]);
    }

    stitchLoops(positions, tableLoop, crownStep1, false);
    stitchLoops(positions, crownStep1, girdleTop, false);
    stitchLoops(positions, girdleTop, girdleBot, false);
    stitchLoops(positions, girdleBot, pavStep1, false);
    stitchLoops(positions, pavStep1, pavStep2, false);

    // Close bottom to keel line along Z
    for (let i = 0; i < 8; i++) {
      const next = (i + 1) % 8;
      const target = pavStep2[i][2] + pavStep2[next][2] >= 0 ? keelA : keelB;
      pushTri(positions, pavStep2[i], target, pavStep2[next]);
    }
    // Side triangles bridging keelA and keelB
    pushTri(positions, pavStep2[0], keelB, keelA);
    pushTri(positions, pavStep2[4], keelA, keelB);
  } else {
    // Brilliant-style faceted geometry for round, oval, princess, pear
    const segs = cut === 'princess' ? 12 : 16;
    const halfStep = Math.PI / segs;

    const tableLoop = buildRingPoints(cut, segs, rx * 0.58, rz * 0.58, crownHeight, 0);
    const starLoop = buildRingPoints(
      cut,
      segs,
      rx * 0.82,
      rz * 0.82,
      crownHeight * 0.54,
      halfStep
    );
    const girdleTop = buildRingPoints(cut, segs, rx, rz, girdleHalfHeight, 0);
    const girdleBot = buildRingPoints(cut, segs, rx, rz, -girdleHalfHeight, 0);
    const pavMid = buildRingPoints(
      cut,
      segs,
      rx * 0.56,
      rz * 0.56,
      -pavilionDepth * 0.48,
      halfStep
    );

    const tableCenter: [number, number, number] = [
      0,
      crownHeight,
      cut === 'pear' ? rz * 0.04 : 0,
    ];
    const culet: [number, number, number] = [
      0,
      -pavilionDepth,
      cut === 'pear' ? -rz * 0.04 : 0,
    ];

    // Table facets
    for (let i = 0; i < segs; i++) {
      pushTri(positions, tableCenter, tableLoop[i], tableLoop[(i + 1) % segs]);
    }

    // Crown star + bezel + upper girdle facets
    stitchLoops(positions, tableLoop, starLoop, true);
    stitchLoops(positions, starLoop, girdleTop, true);

    // Girdle band
    stitchLoops(positions, girdleTop, girdleBot, false);

    // Pavilion upper + lower facets
    stitchLoops(positions, girdleBot, pavMid, true);

    // Pavilion tips to culet
    for (let i = 0; i < segs; i++) {
      const next = (i + 1) % segs;
      pushTri(positions, pavMid[i], culet, pavMid[next]);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  // Non-indexed computeVertexNormals gives crisp flat facet normals!
  geo.computeVertexNormals();
  return geo;
}
