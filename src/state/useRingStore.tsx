import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DEFAULT_RING_CONFIG, computeRingMetrics } from '../data/jewelryCatalog';
import type {
  CameraPresetId,
  ConfiguratorTabId,
  RingConfig,
  RingMetrics,
} from '../types/ring';

interface RingContextValue {
  config: RingConfig;
  metrics: RingMetrics;
  updateConfig: <K extends keyof RingConfig>(key: K, value: RingConfig[K]) => void;
  resetConfig: () => void;
  activeTab: ConfiguratorTabId;
  setActiveTab: (tab: ConfiguratorTabId) => void;
  cameraPreset: CameraPresetId;
  setCameraPreset: (preset: CameraPresetId) => void;
  cameraRequestNonce: number;
  requestCameraPreset: (preset: CameraPresetId) => void;
  manualExploded: boolean;
  setManualExploded: React.Dispatch<React.SetStateAction<boolean>>;
  isConfiguratorActive: boolean;
  setIsConfiguratorActive: (active: boolean) => void;
  isOrderModalOpen: boolean;
  setIsOrderModalOpen: (open: boolean) => void;
  /** Mutable ref updated at 60fps by GSAP ScrollTrigger without React re-renders */
  scrollProgressRef: React.MutableRefObject<number>;
  /** Callback registered by RingCanvas to export a PNG snapshot */
  captureSnapshotRef: React.MutableRefObject<(() => void) | null>;
}

const RingContext = createContext<RingContextValue | null>(null);

export const RingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<RingConfig>(DEFAULT_RING_CONFIG);
  const [activeTab, setActiveTab] = useState<ConfiguratorTabId>('metal');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('hero');
  const [cameraRequestNonce, setCameraRequestNonce] = useState(0);
  const [manualExploded, setManualExploded] = useState(false);
  const [isConfiguratorActive, setIsConfiguratorActive] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  const scrollProgressRef = useRef(0);
  const captureSnapshotRef = useRef<(() => void) | null>(null);

  const updateConfig = useCallback(
    <K extends keyof RingConfig>(key: K, value: RingConfig[K]) => {
      setConfig((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetConfig = useCallback(() => {
    setConfig(DEFAULT_RING_CONFIG);
    setManualExploded(false);
  }, []);

  const requestCameraPreset = useCallback((preset: CameraPresetId) => {
    setCameraPreset(preset);
    setCameraRequestNonce((n) => n + 1);
  }, []);

  const metrics = useMemo(() => computeRingMetrics(config), [config]);

  const value = useMemo<RingContextValue>(
    () => ({
      config,
      metrics,
      updateConfig,
      resetConfig,
      activeTab,
      setActiveTab,
      cameraPreset,
      setCameraPreset,
      cameraRequestNonce,
      requestCameraPreset,
      manualExploded,
      setManualExploded,
      isConfiguratorActive,
      setIsConfiguratorActive,
      isOrderModalOpen,
      setIsOrderModalOpen,
      scrollProgressRef,
      captureSnapshotRef,
    }),
    [
      config,
      metrics,
      updateConfig,
      resetConfig,
      activeTab,
      cameraPreset,
      cameraRequestNonce,
      requestCameraPreset,
      manualExploded,
      isConfiguratorActive,
      isOrderModalOpen,
    ]
  );

  return <RingContext.Provider value={value}>{children}</RingContext.Provider>;
};

export function useRingStore(): RingContextValue {
  const ctx = useContext(RingContext);
  if (!ctx) {
    throw new Error('useRingStore must be used inside RingProvider');
  }
  return ctx;
}
