export type MetalId = 'yellow-gold' | 'white-gold' | 'rose-gold' | 'platinum';

export type GemId =
  | 'diamond'
  | 'sapphire'
  | 'emerald'
  | 'ruby'
  | 'morganite'
  | 'black-diamond';

export type CutId = 'round' | 'oval' | 'emerald' | 'princess' | 'pear';

export type SettingId = 'four-prong' | 'six-prong' | 'bezel';

export type ShankProfileId = 'comfort' | 'knife-edge' | 'flat' | 'cathedral';

export type CameraPresetId = 'hero' | 'top' | 'profile' | 'engraving';

export type ConfiguratorTabId = 'metal' | 'gem' | 'setting' | 'shank' | 'summary';

export interface RingConfig {
  metal: MetalId;
  gem: GemId;
  cut: CutId;
  carat: number; // 0.50 .. 3.00
  setting: SettingId;
  shankProfile: ShankProfileId;
  bandWidth: number; // 1.8 .. 3.2 mm
  pave: boolean;
  ringSize: number; // 15.0 .. 20.0 (Russian mm inner diameter)
  engraving: string; // up to 24 chars
}

export interface MetalSpec {
  id: MetalId;
  name: string;
  shortName: string;
  hallmark: string;
  note: string;
  color: string;
  swatchGradient: string;
  roughness: number;
  metalness: number;
  density: number; // g/cm3
  pricePerGram: number; // RUB
}

export interface GemSpec {
  id: GemId;
  name: string;
  origin: string;
  grade: string;
  color: string;
  attenuationColor: string;
  attenuationDistance: number;
  swatchColor: string;
  ior: number;
  transmission: number;
  roughness: number;
  dispersion: number;
  isOpaque?: boolean;
  pricePerCaratBase: number; // RUB
  caratExponent: number;
}

export interface CutSpec {
  id: CutId;
  name: string;
  facetsLabel: string;
  ratioLabel: string;
  lengthRatio: number; // z/x aspect ratio
  priceMultiplier: number;
}

export interface SettingSpec {
  id: SettingId;
  name: string;
  note: string;
  priceDelta: number;
}

export interface ShankProfileSpec {
  id: ShankProfileId;
  name: string;
  note: string;
  weightMultiplier: number;
  priceDelta: number;
}

export interface RingMetrics {
  gemDimensionsMm: string;
  gemRadiusScene: number;
  metalWeightGrams: number;
  paveCarats: number;
  totalPriceRub: number;
  leadTimeDays: string;
}
