import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useRingStore } from '../state/useRingStore';
import { createGemGeometry } from './geometry/gemGeometries';
import {
  computePaveTransforms,
  createEngravingRibbonGeometry,
  createShankGeometry,
} from './geometry/shankGeometries';
import { createSettingAssembly } from './geometry/settingGeometries';
import { useJewelryMaterials } from './materials/useJewelryMaterials';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export const RingAssembly: React.FC = () => {
  const { config, metrics, scrollProgressRef, manualExploded, isConfiguratorActive } =
    useRingStore();

  const rootRef = useRef<THREE.Group>(null);
  const shankGroupRef = useRef<THREE.Group>(null);
  const galleryGroupRef = useRef<THREE.Group>(null);
  const prongsGroupRef = useRef<THREE.Group>(null);
  const gemGroupRef = useRef<THREE.Group>(null);
  const paveGroupRef = useRef<THREE.Group>(null);

  // Materials
  const { metalMaterial, gemMaterial, paveMaterial, engravingTexture } =
    useJewelryMaterials(config.metal, config.gem, config.engraving);

  // Geometries (memoized and cleanly disposed on change)
  const shankGeo = useMemo(
    () => createShankGeometry(config.shankProfile, config.bandWidth),
    [config.shankProfile, config.bandWidth]
  );

  const engravingGeo = useMemo(
    () => createEngravingRibbonGeometry(config.bandWidth),
    [config.bandWidth]
  );

  const gemGeo = useMemo(
    () => createGemGeometry(config.cut, metrics.gemRadiusScene),
    [config.cut, metrics.gemRadiusScene]
  );

  const paveStoneGeo = useMemo(() => createGemGeometry('round', 0.044), []);

  const settingAssembly = useMemo(
    () =>
      createSettingAssembly(
        config.setting,
        config.cut,
        config.shankProfile,
        metrics.gemRadiusScene
      ),
    [config.setting, config.cut, config.shankProfile, metrics.gemRadiusScene]
  );

  const paveTransforms = useMemo(
    () => computePaveTransforms(config.shankProfile, metrics.gemRadiusScene),
    [config.shankProfile, metrics.gemRadiusScene]
  );

  const prongTipGeo = useMemo(() => new THREE.SphereGeometry(1, 14, 14), []);

  useEffect(() => () => shankGeo.dispose(), [shankGeo]);
  useEffect(() => () => engravingGeo.dispose(), [engravingGeo]);
  useEffect(() => () => gemGeo.dispose(), [gemGeo]);
  useEffect(() => () => paveStoneGeo.dispose(), [paveStoneGeo]);
  useEffect(() => () => prongTipGeo.dispose(), [prongTipGeo]);
  useEffect(() => {
    return () => {
      settingAssembly.galleryGeometries.forEach((g) => g.dispose());
      settingAssembly.prongGeometries.forEach((g) => g.dispose());
    };
  }, [settingAssembly]);

  // Smoothly animate scroll assembly & manual exploded view at 60fps
  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const p = scrollProgressRef.current;
    const t = state.clock.elapsedTime;

    let targetShankY = 0;
    let targetGalleryY = 0;
    let targetProngsY = 0;
    let targetGemY = 0;
    let targetGemSpin = 0;
    let targetPaveOut = 0;

    if (isConfiguratorActive) {
      // In configurator mode, manualExploded controls exploded blueprint inspection
      const ex = manualExploded ? 1 : 0;
      targetShankY = -0.1 * ex;
      targetGalleryY = 0.34 * ex;
      targetProngsY = 0.68 * ex;
      targetGemY = 1.18 * ex;
      targetGemSpin = ex * t * 0.45;
      targetPaveOut = 0.16 * ex;
    } else {
      // Scroll choreography:
      // 0.00 - 0.14: Hero (assembled)
      // 0.14 - 0.36: Explode into architectural layers, spotlight shank
      // 0.36 - 0.60: Gallery & Prongs descend and lock onto shank
      // 0.60 - 0.82: Central gem drops into setting, pavé seats flush
      // 0.82 - 1.00: Fully assembled transition into configurator

      const openFactor = smoothstep(0.08, 0.26, p);
      const galleryClose = 1 - smoothstep(0.36, 0.54, p);
      const prongsClose = 1 - smoothstep(0.42, 0.60, p);
      const gemClose = 1 - smoothstep(0.60, 0.78, p);
      const paveClose = 1 - smoothstep(0.66, 0.82, p);

      const galleryLift = openFactor * galleryClose;
      const prongsLift = openFactor * prongsClose;
      const gemLift = openFactor * gemClose;
      const paveLift = openFactor * paveClose;

      targetShankY = -0.1 * openFactor * (1 - smoothstep(0.68, 0.84, p));
      targetGalleryY = 0.36 * galleryLift;
      targetProngsY = 0.72 * prongsLift;
      targetGemY = 1.24 * gemLift;
      targetGemSpin = gemLift * (Math.PI * 1.15);
      targetPaveOut = 0.18 * paveLift;
    }

    const lambda = 7.5;
    if (shankGroupRef.current) {
      shankGroupRef.current.position.y = THREE.MathUtils.damp(
        shankGroupRef.current.position.y,
        targetShankY,
        lambda,
        delta
      );
    }
    if (galleryGroupRef.current) {
      galleryGroupRef.current.position.y = THREE.MathUtils.damp(
        galleryGroupRef.current.position.y,
        targetGalleryY,
        lambda,
        delta
      );
    }
    if (prongsGroupRef.current) {
      prongsGroupRef.current.position.y = THREE.MathUtils.damp(
        prongsGroupRef.current.position.y,
        targetProngsY,
        lambda,
        delta
      );
    }
    if (gemGroupRef.current) {
      gemGroupRef.current.position.y = THREE.MathUtils.damp(
        gemGroupRef.current.position.y,
        settingAssembly.girdleY + targetGemY,
        lambda,
        delta
      );
      gemGroupRef.current.rotation.y = THREE.MathUtils.damp(
        gemGroupRef.current.rotation.y,
        targetGemSpin,
        6,
        delta
      );
    }

    if (paveGroupRef.current) {
      paveGroupRef.current.children.forEach((child, idx) => {
        const tr = paveTransforms[idx];
        if (!tr) return;
        const [bx, by, bz] = tr.position;
        const [dx, dy, dz] = tr.radialDir;
        child.position.x = THREE.MathUtils.damp(
          child.position.x,
          bx + dx * targetPaveOut,
          lambda,
          delta
        );
        child.position.y = THREE.MathUtils.damp(
          child.position.y,
          by + dy * targetPaveOut,
          lambda,
          delta
        );
        child.position.z = THREE.MathUtils.damp(
          child.position.z,
          bz + dz * targetPaveOut,
          lambda,
          delta
        );
        const s = 1 - targetPaveOut * 0.8;
        const nextScale = THREE.MathUtils.damp(child.scale.x, Math.max(0.2, s), lambda, delta);
        child.scale.setScalar(nextScale);
      });
    }

    // Subtle organic breathing rotation during scroll story
    if (rootRef.current) {
      if (!isConfiguratorActive) {
        const heroIdle = Math.sin(t * 0.55) * 0.09;
        const scrollTurn = p * Math.PI * 1.45;
        rootRef.current.rotation.y = THREE.MathUtils.damp(
          rootRef.current.rotation.y,
          -0.38 + heroIdle + scrollTurn,
          5.5,
          delta
        );
        rootRef.current.position.y = THREE.MathUtils.damp(
          rootRef.current.position.y,
          Math.sin(t * 0.9) * 0.03,
          4,
          delta
        );
      } else {
        rootRef.current.rotation.y = THREE.MathUtils.damp(
          rootRef.current.rotation.y,
          0,
          5.5,
          delta
        );
        rootRef.current.position.y = THREE.MathUtils.damp(
          rootRef.current.position.y,
          0,
          5.5,
          delta
        );
      }
    }
  });

  return (
    <group ref={rootRef}>
      {/* Layer 1: Shank + Inner Engraving + Pavé */}
      <group ref={shankGroupRef}>
        <mesh geometry={shankGeo} material={metalMaterial} castShadow receiveShadow />

        {engravingTexture && (
          <mesh geometry={engravingGeo}>
            <meshBasicMaterial
              map={engravingTexture}
              transparent
              side={THREE.DoubleSide}
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-2}
            />
          </mesh>
        )}

        {config.pave && (
          <group ref={paveGroupRef}>
            {paveTransforms.map((tr, i) => (
              <mesh
                key={i}
                geometry={paveStoneGeo}
                material={paveMaterial}
                position={tr.position}
                quaternion={tr.quaternion}
              />
            ))}
          </group>
        )}
      </group>

      {/* Layer 2: Gallery / Collet */}
      <group ref={galleryGroupRef}>
        {settingAssembly.galleryGeometries.map((geo, i) => (
          <mesh
            key={`gal-${i}`}
            geometry={geo}
            material={metalMaterial}
            castShadow
            receiveShadow
          />
        ))}
      </group>

      {/* Layer 3: Prongs / Bezel */}
      <group ref={prongsGroupRef}>
        {settingAssembly.prongGeometries.map((geo, i) => (
          <mesh
            key={`prg-${i}`}
            geometry={geo}
            material={metalMaterial}
            castShadow
            receiveShadow
          />
        ))}
        {settingAssembly.prongTipPositions.map((pos, i) => (
          <mesh
            key={`tip-${i}`}
            geometry={prongTipGeo}
            material={metalMaterial}
            position={pos}
            scale={settingAssembly.prongTipRadius}
          />
        ))}
      </group>

      {/* Layer 4: Central Faceted Gemstone */}
      <group ref={gemGroupRef} position={[0, settingAssembly.girdleY, 0]}>
        <mesh geometry={gemGeo} material={gemMaterial} castShadow />
      </group>
    </group>
  );
};
