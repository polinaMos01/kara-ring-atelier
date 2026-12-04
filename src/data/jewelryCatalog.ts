import type {
  CutSpec,
  GemSpec,
  MetalSpec,
  RingConfig,
  RingMetrics,
  SettingSpec,
  ShankProfileSpec,
} from '../types/ring';

export const DEFAULT_RING_CONFIG: RingConfig = {
  metal: 'white-gold',
  gem: 'diamond',
  cut: 'round',
  carat: 1.25,
  setting: 'six-prong',
  shankProfile: 'cathedral',
  bandWidth: 2.2,
  pave: true,
  ringSize: 16.5,
  engraving: '',
};

export const METALS: MetalSpec[] = [
  {
    id: 'white-gold',
    name: 'Белое золото 750',
    shortName: 'Белое золото',
    hallmark: '750',
    note: 'Холодное зеркальное родирование, подчёркивает чистоту бесцветных камней',
    color: '#EAECEF',
    swatchGradient:
      'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #E3E6EA 46%, #AEB4BC 100%)',
    roughness: 0.08,
    metalness: 1.0,
    density: 15.8,
    pricePerGram: 16500,
  },
  {
    id: 'yellow-gold',
    name: 'Жёлтое золото 750',
    shortName: 'Жёлтое золото',
    hallmark: '750',
    note: 'Тёплый классический сплав высокого ювелирного дома',
    color: '#EAC67B',
    swatchGradient:
      'radial-gradient(circle at 32% 28%, #FFF3CE 0%, #E6BF72 48%, #B2893B 100%)',
    roughness: 0.09,
    metalness: 1.0,
    density: 15.5,
    pricePerGram: 16200,
  },
  {
    id: 'rose-gold',
    name: 'Розовое золото 750',
    shortName: 'Розовое золото',
    hallmark: '750',
    note: 'Мягкий оттенок с благородной медной лигатурой',
    color: '#E3AA93',
    swatchGradient:
      'radial-gradient(circle at 32% 28%, #FCE4D9 0%, #DFA48C 48%, #AE725B 100%)',
    roughness: 0.095,
    metalness: 1.0,
    density: 15.2,
    pricePerGram: 16200,
  },
  {
    id: 'platinum',
    name: 'Платина 950',
    shortName: 'Платина',
    hallmark: '950',
    note: 'Максимальная плотность, вечная белизна без покрытия и надёжная фиксация крапанов',
    color: '#E0E2E6',
    swatchGradient:
      'radial-gradient(circle at 32% 28%, #F8F9FA 0%, #D5D8DE 52%, #9297A0 100%)',
    roughness: 0.11,
    metalness: 1.0,
    density: 20.1,
    pricePerGram: 19800,
  },
];

export const GEMS: GemSpec[] = [
  {
    id: 'diamond',
    name: 'Бриллиант',
    origin: 'Якутия / GIA',
    grade: 'D · VVS1 · Excellent',
    color: '#FFFFFF',
    attenuationColor: '#F4F8FF',
    attenuationDistance: 4.5,
    swatchColor: '#F5F7FA',
    ior: 2.417,
    transmission: 0.96,
    roughness: 0.015,
    dispersion: 4.2,
    pricePerCaratBase: 410000,
    caratExponent: 1.72,
  },
  {
    id: 'sapphire',
    name: 'Сапфир',
    origin: 'Цейлон (Шри-Ланка)',
    grade: 'Royal Blue · Без облагораживания',
    color: '#2A5EC7',
    attenuationColor: '#0E2F76',
    attenuationDistance: 0.62,
    swatchColor: '#1E479E',
    ior: 1.77,
    transmission: 0.88,
    roughness: 0.025,
    dispersion: 1.8,
    pricePerCaratBase: 245000,
    caratExponent: 1.48,
  },
  {
    id: 'emerald',
    name: 'Изумруд',
    origin: 'Колумбия (Музо)',
    grade: 'Vivid Green · Minor Oil',
    color: '#199A67',
    attenuationColor: '#064F31',
    attenuationDistance: 0.56,
    swatchColor: '#127850',
    ior: 1.58,
    transmission: 0.84,
    roughness: 0.035,
    dispersion: 1.2,
    pricePerCaratBase: 280000,
    caratExponent: 1.52,
  },
  {
    id: 'ruby',
    name: 'Рубин',
    origin: 'Бирма (Могок)',
    grade: 'Pigeon Blood · Природный',
    color: '#D12043',
    attenuationColor: '#7A081E',
    attenuationDistance: 0.52,
    swatchColor: '#A91330',
    ior: 1.77,
    transmission: 0.86,
    roughness: 0.025,
    dispersion: 1.8,
    pricePerCaratBase: 310000,
    caratExponent: 1.55,
  },
  {
    id: 'morganite',
    name: 'Морганит',
    origin: 'Бразилия (Минас-Жерайс)',
    grade: 'Чистый персиково-розовый',
    color: '#F4BEB2',
    attenuationColor: '#D68070',
    attenuationDistance: 1.15,
    swatchColor: '#E5A99B',
    ior: 1.59,
    transmission: 0.92,
    roughness: 0.02,
    dispersion: 1.4,
    pricePerCaratBase: 115000,
    caratExponent: 1.32,
  },
  {
    id: 'black-diamond',
    name: 'Чёрный бриллиант',
    origin: 'Природный карбонадо',
    grade: 'AAA · Зеркальная полировка',
    color: '#1A1C20',
    attenuationColor: '#0A0B0D',
    attenuationDistance: 0.1,
    swatchColor: '#1E2024',
    ior: 2.417,
    transmission: 0.0,
    roughness: 0.04,
    dispersion: 0.5,
    isOpaque: true,
    pricePerCaratBase: 165000,
    caratExponent: 1.38,
  },
];

export const CUTS: CutSpec[] = [
  {
    id: 'round',
    name: 'Круглая',
    facetsLabel: '57 граней',
    ratioLabel: '1 : 1',
    lengthRatio: 1.0,
    priceMultiplier: 1.0,
  },
  {
    id: 'oval',
    name: 'Овал',
    facetsLabel: '56 граней',
    ratioLabel: '1.38 : 1',
    lengthRatio: 1.36,
    priceMultiplier: 0.96,
  },
  {
    id: 'emerald',
    name: 'Изумрудная',
    facetsLabel: 'Ступенчатая',
    ratioLabel: '1.35 : 1',
    lengthRatio: 1.34,
    priceMultiplier: 0.98,
  },
  {
    id: 'princess',
    name: 'Принцесса',
    facetsLabel: 'Квадратная',
    ratioLabel: '1 : 1',
    lengthRatio: 1.0,
    priceMultiplier: 0.95,
  },
  {
    id: 'pear',
    name: 'Груша',
    facetsLabel: 'Каплевидная',
    ratioLabel: '1.48 : 1',
    lengthRatio: 1.45,
    priceMultiplier: 0.97,
  },
];

export const SETTINGS: SettingSpec[] = [
  {
    id: 'six-prong',
    name: '6 крапанов',
    note: 'Классическая корона: максимальный доступ света и дополнительная страховка камня',
    priceDelta: 14000,
  },
  {
    id: 'four-prong',
    name: '4 крапана',
    note: 'Лаконичная архитектура с открытым профилем и акцентом на контуре огранки',
    priceDelta: 10000,
  },
  {
    id: 'bezel',
    name: 'Глухой каст',
    note: 'Сплошной металлический обод защищает рундист — идеально для активной носки',
    priceDelta: 18000,
  },
];

export const SHANK_PROFILES: ShankProfileSpec[] = [
  {
    id: 'cathedral',
    name: 'Соборная',
    note: 'Плечи плавно поднимаются к касту, создавая воздушный архитектурный силуэт',
    weightMultiplier: 1.12,
    priceDelta: 12000,
  },
  {
    id: 'comfort',
    name: 'Полукруглая',
    note: 'Мягкая посадка Comfort Fit внутри и скруглённый внешний контур',
    weightMultiplier: 1.0,
    priceDelta: 0,
  },
  {
    id: 'knife-edge',
    name: 'Ножевое ребро',
    note: 'Чёткая центральная грань вдоль шинки собирает тонкую световую линию',
    weightMultiplier: 0.94,
    priceDelta: 8000,
  },
  {
    id: 'flat',
    name: 'Плоская',
    note: 'Строгая геометрическая лента с полированными фасками',
    weightMultiplier: 1.08,
    priceDelta: 6000,
  },
];

export const RING_SIZES = [
  15.0, 15.5, 16.0, 16.5, 17.0, 17.5, 18.0, 18.5, 19.0, 19.5, 20.0,
];

export function getMetalSpec(id: RingConfig['metal']): MetalSpec {
  return METALS.find((m) => m.id === id) ?? METALS[0];
}

export function getGemSpec(id: RingConfig['gem']): GemSpec {
  return GEMS.find((g) => g.id === id) ?? GEMS[0];
}

export function getCutSpec(id: RingConfig['cut']): CutSpec {
  return CUTS.find((c) => c.id === id) ?? CUTS[0];
}

export function getSettingSpec(id: RingConfig['setting']): SettingSpec {
  return SETTINGS.find((s) => s.id === id) ?? SETTINGS[0];
}

export function getShankProfileSpec(id: RingConfig['shankProfile']): ShankProfileSpec {
  return SHANK_PROFILES.find((s) => s.id === id) ?? SHANK_PROFILES[0];
}

/**
 * Computes realistic millimeter dimensions, metal weight, and pricing for the ring.
 */
export function computeRingMetrics(config: RingConfig): RingMetrics {
  const metal = getMetalSpec(config.metal);
  const gem = getGemSpec(config.gem);
  const cut = getCutSpec(config.cut);
  const setting = getSettingSpec(config.setting);
  const profile = getShankProfileSpec(config.shankProfile);

  // Realistic diameter in mm for a round diamond: ~6.45 mm at 1.0 ct, scales with carat^(1/3)
  const baseDiamMm = 6.45 * Math.cbrt(config.carat);
  const widthMm =
    config.cut === 'round' || config.cut === 'princess'
      ? baseDiamMm * (config.cut === 'princess' ? 0.86 : 1.0)
      : baseDiamMm / Math.sqrt(cut.lengthRatio);
  const lengthMm = widthMm * cut.lengthRatio;

  const gemDimensionsMm =
    config.cut === 'round'
      ? `Ø ${widthMm.toFixed(1)} мм`
      : `${lengthMm.toFixed(1)} × ${widthMm.toFixed(1)} мм`;

  // Scene radius: ring inner radius is 1.0 scene unit (~8.25 mm), so 1 scene unit ≈ 8.25 mm
  const gemRadiusScene = (widthMm / 2) / 8.25;

  // Approximate metal volume in cm³
  const circumferenceCm = (Math.PI * (config.ringSize + 1.8)) / 10;
  const crossSectionCm2 = (config.bandWidth / 10) * 0.165 * profile.weightMultiplier;
  const settingVolumeCm3 = 0.055 + config.carat * 0.018;
  const metalWeightGrams = Number(
    ((circumferenceCm * crossSectionCm2 + settingVolumeCm3) * metal.density).toFixed(2)
  );

  const paveCarats = config.pave ? 0.24 : 0;
  const paveCost = config.pave ? 48000 : 0;
  const engravingCost = config.engraving.trim().length > 0 ? 6000 : 0;

  const metalCost = metalWeightGrams * metal.pricePerGram;
  const gemCost =
    gem.pricePerCaratBase * Math.pow(config.carat, gem.caratExponent) * cut.priceMultiplier;
  const craftsmanshipBase = 34000;

  const rawTotal =
    metalCost +
    gemCost +
    setting.priceDelta +
    profile.priceDelta +
    paveCost +
    engravingCost +
    craftsmanshipBase;

  // Round to nearest 1,000 RUB for clean bespoke pricing
  const totalPriceRub = Math.round(rawTotal / 1000) * 1000;

  const leadTimeDays =
    config.pave || config.metal === 'platinum' ? '18–24 дня' : '14–18 дней';

  return {
    gemDimensionsMm,
    gemRadiusScene,
    metalWeightGrams,
    paveCarats,
    totalPriceRub,
    leadTimeDays,
  };
}

export function formatRub(amount: number): string {
  return new Intl.NumberFormat('ru-RU').format(amount) + ' ₽';
}
