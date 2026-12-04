import React from 'react';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

/**
 * High-jewelry photography light studio.
 * A luminous porcelain cyclorama dome eliminates harsh black reflections,
 * while bright softboxes and controlled graphite flags sculpt liquid metal
 * gradients and crisp gemstone facet fire.
 */
export const StudioEnvironment: React.FC = () => {
  return (
    <>
      <color attach="background" args={['#F3F4F2']} />

      <ambientLight intensity={0.45} color="#FFFFFF" />
      <directionalLight
        position={[5, 8, 6]}
        intensity={1.45}
        color="#FFFDF9"
      />
      <directionalLight
        position={[-6, 4, -4]}
        intensity={0.75}
        color="#EEF4FF"
      />
      <pointLight position={[0, 4.2, 3.0]} intensity={0.9} color="#FFFFFF" />

      <Environment resolution={512} frames={1}>
        {/* Luminous porcelain studio dome (prevents harsh black reflection bands) */}
        <mesh scale={40}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color="#DFE2DF" side={THREE.BackSide} />
        </mesh>

        {/* Overhead gallery softbox */}
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#FFFFFF"
          position={[0, 7, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 6, 1]}
        />

        {/* Key right vertical diffuser strip */}
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#FFFDF7"
          position={[6.5, 2.5, 3.8]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[3.2, 8, 1]}
        />

        {/* Cool left rim softbox */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#F0F5FF"
          position={[-6.5, 2.2, 3.2]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[3.2, 7.5, 1]}
        />

        {/* Crisp top-front specular ring for diamond table fire */}
        <Lightformer
          form="ring"
          intensity={3.2}
          color="#FFFFFF"
          position={[0, 4.5, 5.2]}
          rotation={[Math.PI / 4, 0, 0]}
          scale={2.8}
        />

        {/* Back rim light to separate ring silhouette */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFFFFF"
          position={[0, 2.5, -7]}
          rotation={[0, 0, 0]}
          scale={[11, 4, 1]}
        />

        {/* Controlled medium-graphite flags (sculpting without harsh black voids) */}
        <Lightformer
          form="rect"
          intensity={0.45}
          color="#6C7175"
          position={[-4.5, 0.2, 6.2]}
          rotation={[0, Math.PI / 5, 0]}
          scale={[1.4, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.45}
          color="#6C7175"
          position={[4.8, -0.5, 5.8]}
          rotation={[0, -Math.PI / 5, 0]}
          scale={[1.2, 4.5, 1]}
        />

        {/* Soft porcelain floor bounce */}
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#F2F3F0"
          position={[0, -5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[18, 18, 1]}
        />
      </Environment>

      <ContactShadows
        position={[0, -1.25, 0]}
        opacity={0.24}
        scale={7.2}
        blur={2.5}
        far={3.5}
        color="#232826"
      />
    </>
  );
};
