import React, { Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useRingStore } from '../state/useRingStore';
import { CameraRig } from './CameraRig';
import { RingAssembly } from './RingAssembly';
import { StudioEnvironment } from './StudioEnvironment';

const SnapshotBridge: React.FC = () => {
  const { gl, scene, camera } = useThree();
  const { captureSnapshotRef } = useRingStore();

  useEffect(() => {
    captureSnapshotRef.current = () => {
      gl.render(scene, camera);
      const dataUrl = gl.domElement.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'kara-ring-sketch.png';
      link.href = dataUrl;
      link.click();
    };
    return () => {
      captureSnapshotRef.current = null;
    };
  }, [gl, scene, camera, captureSnapshotRef]);

  return null;
};

export const RingCanvas: React.FC = () => {
  const { isConfiguratorActive } = useRingStore();

  return (
    <div
      className={`canvas-stage ${isConfiguratorActive ? 'canvas-stage--interactive' : ''}`}
      aria-label="Интерактивная 3D-модель кольца KĀRA"
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: 32, near: 0.1, far: 100, position: [3.85, 2.3, 6.15] }}
        gl={{
          antialias: true,
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <Suspense fallback={null}>
          <StudioEnvironment />
          <RingAssembly />
          <CameraRig />
          <SnapshotBridge />
        </Suspense>
      </Canvas>
    </div>
  );
};
