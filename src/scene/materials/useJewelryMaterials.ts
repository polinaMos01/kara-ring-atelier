import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getGemSpec, getMetalSpec } from '../../data/jewelryCatalog';
import type { GemId, MetalId } from '../../types/ring';

export function useJewelryMaterials(
  metalId: MetalId,
  gemId: GemId,
  engravingText: string
) {
  const metalSpec = getMetalSpec(metalId);
  const gemSpec = getGemSpec(gemId);

  const metalMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(metalSpec.color),
      metalness: metalSpec.metalness,
      roughness: metalSpec.roughness,
      clearcoat: 0.25,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.55,
      reflectivity: 1.0,
    });
  }, [metalSpec.color, metalSpec.metalness, metalSpec.roughness]);

  const gemMaterial = useMemo(() => {
    if (gemSpec.isOpaque) {
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(gemSpec.color),
        metalness: 0.22,
        roughness: gemSpec.roughness,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        ior: gemSpec.ior,
        reflectivity: 1.0,
        envMapIntensity: 2.6,
        flatShading: true,
      });
    }

    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(gemSpec.color),
      metalness: 0.0,
      roughness: gemSpec.roughness,
      transmission: gemSpec.transmission,
      thickness: 1.35,
      ior: gemSpec.ior,
      dispersion: gemSpec.dispersion,
      attenuationColor: new THREE.Color(gemSpec.attenuationColor),
      attenuationDistance: gemSpec.attenuationDistance,
      specularIntensity: 1.25,
      specularColor: new THREE.Color('#FFFFFF'),
      envMapIntensity: 2.5,
      clearcoat: 0.9,
      clearcoatRoughness: 0.015,
      flatShading: true,
    });
  }, [
    gemSpec.attenuationColor,
    gemSpec.attenuationDistance,
    gemSpec.color,
    gemSpec.dispersion,
    gemSpec.ior,
    gemSpec.isOpaque,
    gemSpec.roughness,
    gemSpec.transmission,
  ]);

  const paveMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FFFFFF'),
      metalness: 0.05,
      roughness: 0.02,
      transmission: 0.92,
      thickness: 0.45,
      ior: 2.417,
      dispersion: 3.2,
      envMapIntensity: 2.8,
      flatShading: true,
    });
  }, []);

  // Procedural engraving texture rendered on an offscreen canvas
  const engravingTexture = useMemo(() => {
    const clean = engravingText.trim();
    if (!clean) return null;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(26, 28, 27, 0.72)';
    ctx.font = 'italic 500 64px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(clean, canvas.width / 2, canvas.height / 2 + 4);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }, [engravingText]);

  useEffect(() => {
    return () => {
      metalMaterial.dispose();
    };
  }, [metalMaterial]);

  useEffect(() => {
    return () => {
      gemMaterial.dispose();
    };
  }, [gemMaterial]);

  useEffect(() => {
    return () => {
      paveMaterial.dispose();
    };
  }, [paveMaterial]);

  useEffect(() => {
    return () => {
      engravingTexture?.dispose();
    };
  }, [engravingTexture]);

  return { metalMaterial, gemMaterial, paveMaterial, engravingTexture };
}
