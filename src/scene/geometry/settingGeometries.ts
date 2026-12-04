import * as THREE from 'three';
import type { CutId, SettingId, ShankProfileId } from '../../types/ring';
import { getGemDimensions, sampleCutContour } from './gemGeometries';
import { RING_INNER_RADIUS, getShankThicknessAtAngle } from './shankGeometries';

export interface SettingAssemblyGeometries {
  girdleY: number;
  galleryGeometries: THREE.BufferGeometry[];
  prongGeometries: THREE.BufferGeometry[];
  prongTipPositions: [number, number, number][];
  prongTipRadius: number;
}

/**
 * Helper to create a closed horizontal contour tube (gallery rail or collet ring)
 * matching the gemstone cut silhouette.
 */
function createContourRingGeometry(
  cut: CutId,
  rx: number,
  rz: number,
  y: number,
  tubeRadius: number,
  radialSegments = 64
): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < radialSegments; i++) {
    const a = (i / radialSegments) * Math.PI * 2;
    const [x, z] = sampleCutContour(cut, a, rx, rz);
    pts.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.2);
  return new THREE.TubeGeometry(curve, radialSegments, tubeRadius, 14, true);
}

/**
 * Creates a smooth bezel collar wall that wraps around the gemstone girdle.
 */
function createBezelCollarGeometry(
  cut: CutId,
  rx: number,
  rz: number,
  baseY: number,
  topY: number,
  wallThickness: number
): THREE.BufferGeometry {
  const segs = 72;
  const positions: number[] = [];
  const indices: number[] = [];

  // 4 rings around contour: outer bottom, outer top, inner top, inner bottom
  const rings = [
    { scaleX: 1 + wallThickness / rx, scaleZ: 1 + wallThickness / rz, y: topY },
    { scaleX: 1 + (wallThickness * 0.7) / rx, scaleZ: 1 + (wallThickness * 0.7) / rz, y: baseY },
    { scaleX: 0.72, scaleZ: 0.72, y: baseY },
    { scaleX: 0.96, scaleZ: 0.96, y: topY },
  ];

  // Push vertices for 4 rings (plus closing seam)
  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const [x, z] = sampleCutContour(cut, a, rx * ring.scaleX, rz * ring.scaleZ);
      positions.push(x, ring.y, z);
    }
  }

  const stride = segs + 1;
  const connect = (rA: number, rB: number) => {
    for (let i = 0; i < segs; i++) {
      const a = rA * stride + i;
      const b = rA * stride + i + 1;
      const c = rB * stride + i + 1;
      const d = rB * stride + i;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  };

  connect(0, 1); // outer wall
  connect(1, 2); // bottom underside
  connect(2, 3); // inner cavity
  connect(3, 0); // top bezel rim

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates parametric gallery/basket and prong/bezel geometries
 * precisely fitted to the selected cut, carat size, and shank profile.
 */
export function createSettingAssembly(
  setting: SettingId,
  cut: CutId,
  shankProfile: ShankProfileId,
  gemRadius: number
): SettingAssemblyGeometries {
  const dims = getGemDimensions(cut, gemRadius);
  const topThickness = getShankThicknessAtAngle(shankProfile, Math.PI / 2);
  const shankTopY = RING_INNER_RADIUS + topThickness;

  // Position girdle so the culet sits comfortably above the inner ring clearance
  const seatBaseY = shankTopY - 0.04;
  const girdleY = Math.max(shankTopY + 0.18, seatBaseY + dims.pavilionDepth + 0.06);

  const galleryGeometries: THREE.BufferGeometry[] = [];
  const prongGeometries: THREE.BufferGeometry[] = [];
  const prongTipPositions: [number, number, number][] = [];
  const prongRadius = Math.max(0.026, Math.min(0.042, gemRadius * 0.088));

  // Base collet ring sitting on the shank bridge
  const colletRx = dims.rx * 0.52;
  const colletRz = dims.rz * 0.52;
  galleryGeometries.push(
    createContourRingGeometry(cut, colletRx, colletRz, seatBaseY + 0.02, 0.032, 48)
  );

  // Mid gallery rail (open-light basket rail just under the girdle)
  const midY = seatBaseY + (girdleY - seatBaseY) * 0.56;
  galleryGeometries.push(
    createContourRingGeometry(cut, dims.rx * 0.84, dims.rz * 0.84, midY, 0.024, 56)
  );

  if (setting === 'bezel') {
    // Sleek full bezel collar hugging the stone girdle
    const bezelWall = Math.max(0.055, gemRadius * 0.13);
    prongGeometries.push(
      createBezelCollarGeometry(
        cut,
        dims.rx,
        dims.rz,
        midY - 0.02,
        girdleY + dims.crownHeight * 0.34,
        bezelWall
      )
    );
    // Smooth top lip torus for specular highlight
    prongGeometries.push(
      createContourRingGeometry(
        cut,
        dims.rx + bezelWall * 0.45,
        dims.rz + bezelWall * 0.45,
        girdleY + dims.crownHeight * 0.34,
        bezelWall * 0.34,
        64
      )
    );
  } else {
    // Prong angles tailored to cut geometry
    let prongAngles: number[];
    if (setting === 'four-prong') {
      prongAngles = [
        Math.PI * 0.25,
        Math.PI * 0.75,
        Math.PI * 1.25,
        Math.PI * 1.75,
      ];
    } else {
      // 6-prong classic crown
      if (cut === 'pear') {
        // Place one protective prong right at the pear tip (+Z => PI/2)
        prongAngles = [
          Math.PI * 0.5,
          Math.PI * 0.16,
          Math.PI * 0.84,
          Math.PI * 1.22,
          Math.PI * 1.5,
          Math.PI * 1.78,
        ];
      } else {
        prongAngles = [0, 1, 2, 3, 4, 5].map((k) => (k / 6) * Math.PI * 2 + Math.PI / 6);
      }
    }

    for (const angle of prongAngles) {
      const [baseX, baseZ] = sampleCutContour(cut, angle, colletRx * 0.96, colletRz * 0.96);
      const [midX, midZ] = sampleCutContour(cut, angle, dims.rx * 0.94, dims.rz * 0.94);
      const [girdleX, girdleZ] = sampleCutContour(
        cut,
        angle,
        dims.rx + prongRadius * 0.65,
        dims.rz + prongRadius * 0.65
      );
      const [tipX, tipZ] = sampleCutContour(
        cut,
        angle,
        dims.rx * 0.91,
        dims.rz * 0.91
      );

      const tipY = girdleY + dims.crownHeight * 0.42;

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(baseX, seatBaseY, baseZ),
        new THREE.Vector3(midX, midY, midZ),
        new THREE.Vector3(girdleX, girdleY + 0.015, girdleZ),
        new THREE.Vector3(tipX, tipY, tipZ),
      ]);

      prongGeometries.push(new THREE.TubeGeometry(curve, 20, prongRadius, 12, false));
      prongTipPositions.push([tipX, tipY, tipZ]);
    }
  }

  return {
    girdleY,
    galleryGeometries,
    prongGeometries,
    prongTipPositions,
    prongTipRadius: prongRadius * 1.12,
  };
}
