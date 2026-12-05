import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useRingStore } from '../state/useRingStore';
import type { CameraPresetId } from '../types/ring';

const PRESET_VIEWS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [3.9, 2.75, 5.75], target: [0, 0.34, 0] },
  top: { pos: [0.05, 6.8, 0.65], target: [0, 0.35, 0] },
  profile: { pos: [0.25, 0.85, 6.9], target: [0, 0.32, 0] },
  engraving: { pos: [0.0, 1.85, 4.15], target: [0, -0.78, 0] },
};

function lerpVec(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
  out: THREE.Vector3
) {
  out.set(
    THREE.MathUtils.lerp(a[0], b[0], t),
    THREE.MathUtils.lerp(a[1], b[1], t),
    THREE.MathUtils.lerp(a[2], b[2], t)
  );
}

export const CameraRig: React.FC = () => {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const {
    scrollProgressRef,
    isConfiguratorActive,
    cameraPreset,
    cameraRequestNonce,
    manualExploded,
  } = useRingStore();

  const desiredPos = useRef(new THREE.Vector3(3.8, 2.35, 6.1));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.32, 0));
  const isUserDragging = useRef(false);
  const presetTransitionTimer = useRef(0);
  const currentOffsetX = useRef(0);
  const currentOffsetY = useRef(0);

  // Trigger smooth camera preset glide when user clicks a preset or toggles exploded view
  useEffect(() => {
    if (!isConfiguratorActive) return;
    const view = PRESET_VIEWS[cameraPreset];
    if (manualExploded && cameraPreset !== 'engraving') {
      desiredPos.current.set(
        view.pos[0] * 1.18,
        view.pos[1] * 1.2 + 0.3,
        view.pos[2] * 1.18
      );
      desiredTarget.current.set(view.target[0], view.target[1] + 0.36, view.target[2]);
    } else {
      desiredPos.current.set(...view.pos);
      desiredTarget.current.set(...view.target);
    }
    presetTransitionTimer.current = 1.1;
  }, [cameraPreset, cameraRequestNonce, isConfiguratorActive, manualExploded]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const p = scrollProgressRef.current;
    const isDesktop = size.width >= 1024;

    // Optical framing:
    // Desktop: horizontal shift keeps 3D ring away from text/panel
    // Mobile: vertical shift places 3D ring cleanly in the upper showcase half above text/panel
    let targetOffsetX = 0;
    let targetOffsetY = 0;

    if (isDesktop) {
      if (isConfiguratorActive) {
        targetOffsetX = 0.19;
      } else if (p < 0.32) {
        targetOffsetX = -0.11;
      } else if (p < 0.62) {
        const t = THREE.MathUtils.smoothstep(p, 0.32, 0.44);
        targetOffsetX = THREE.MathUtils.lerp(-0.11, 0.11, t);
      } else if (p < 0.82) {
        const t = THREE.MathUtils.smoothstep(p, 0.62, 0.72);
        targetOffsetX = THREE.MathUtils.lerp(0.11, -0.1, t);
      } else {
        const t = THREE.MathUtils.smoothstep(p, 0.82, 0.96);
        targetOffsetX = THREE.MathUtils.lerp(-0.1, 0.19, t);
      }
    } else {
      // Mobile portrait: positive yOffset shifts the optical center UPWARD into upper showcase
      if (isConfiguratorActive) {
        targetOffsetY = 0.215;
      } else if (p < 0.14) {
        // Hero: 3D ring sits cleanly in upper 46% above Hero title/buttons
        targetOffsetY = 0.2;
      } else {
        // Story acts: balanced between 56px header and bottom frosted card
        targetOffsetY = 0.135;
      }
    }

    currentOffsetX.current = THREE.MathUtils.damp(
      currentOffsetX.current,
      targetOffsetX,
      5.5,
      delta
    );
    currentOffsetY.current = THREE.MathUtils.damp(
      currentOffsetY.current,
      targetOffsetY,
      5.5,
      delta
    );

    if (camera instanceof THREE.PerspectiveCamera) {
      if (
        Math.abs(currentOffsetX.current) > 0.0005 ||
        Math.abs(currentOffsetY.current) > 0.0005
      ) {
        camera.setViewOffset(
          size.width,
          size.height,
          size.width * currentOffsetX.current,
          size.height * currentOffsetY.current,
          size.width,
          size.height
        );
      } else if (camera.view !== null) {
        camera.clearViewOffset();
      }
    }

    // Distance multiplier for narrow portrait mobile screens so ring + exploded layers never clip
    const mobileDistScale = isDesktop ? 1.0 : p < 0.14 ? 1.78 : 2.12;

    if (!isConfiguratorActive) {
      const kf0Pos: [number, number, number] = [3.85, 2.3, 6.15];
      const kf1Pos: [number, number, number] = [4.9, 3.15, 6.2];
      const kf2Pos: [number, number, number] = [3.6, 3.25, 5.6];
      const kf3Pos: [number, number, number] = [2.6, 3.35, 5.45];
      const kf4Pos: [number, number, number] = [3.9, 2.75, 5.75];

      const kf0Tgt: [number, number, number] = [0, 0.32, 0];
      const kf1Tgt: [number, number, number] = [0, 0.62, 0];
      const kf2Tgt: [number, number, number] = [0, 0.56, 0];
      const kf3Tgt: [number, number, number] = [0, 0.42, 0];
      const kf4Tgt: [number, number, number] = [0, 0.34, 0];

      if (p < 0.25) {
        const t = p / 0.25;
        lerpVec(kf0Pos, kf1Pos, t, desiredPos.current);
        lerpVec(kf0Tgt, kf1Tgt, t, desiredTarget.current);
      } else if (p < 0.52) {
        const t = (p - 0.25) / 0.27;
        lerpVec(kf1Pos, kf2Pos, t, desiredPos.current);
        lerpVec(kf1Tgt, kf2Tgt, t, desiredTarget.current);
      } else if (p < 0.78) {
        const t = (p - 0.52) / 0.26;
        lerpVec(kf2Pos, kf3Pos, t, desiredPos.current);
        lerpVec(kf2Tgt, kf3Tgt, t, desiredTarget.current);
      } else {
        const t = Math.min(1, (p - 0.78) / 0.22);
        lerpVec(kf3Pos, kf4Pos, t, desiredPos.current);
        lerpVec(kf3Tgt, kf4Tgt, t, desiredTarget.current);
      }

      if (!isDesktop) {
        desiredPos.current.multiplyScalar(mobileDistScale);
      }

      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        desiredPos.current.x,
        5.5,
        delta
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        desiredPos.current.y,
        5.5,
        delta
      );
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        desiredPos.current.z,
        5.5,
        delta
      );

      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget.current, Math.min(1, delta * 6));
        controlsRef.current.update();
      } else {
        camera.lookAt(desiredTarget.current);
      }
    } else if (presetTransitionTimer.current > 0 && !isUserDragging.current) {
      presetTransitionTimer.current = Math.max(0, presetTransitionTimer.current - delta);
      const targetPos = desiredPos.current.clone();
      if (!isDesktop) {
        // Pull back generously on mobile (especially when exploded) so all layers fit cleanly
        const cfgScale = manualExploded
          ? 2.75
          : cameraPreset === 'engraving'
            ? 1.65
            : 2.2;
        targetPos.multiplyScalar(cfgScale);
      }
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPos.x, 6.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPos.y, 6.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPos.z, 6.5, delta);

      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget.current, Math.min(1, delta * 7));
        controlsRef.current.update();
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={isConfiguratorActive}
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      minDistance={3.2}
      maxDistance={22.0}
      minPolarAngle={0.18}
      maxPolarAngle={Math.PI * 0.74}
      onStart={() => {
        isUserDragging.current = true;
        presetTransitionTimer.current = 0;
      }}
      onEnd={() => {
        isUserDragging.current = false;
      }}
    />
  );
};
