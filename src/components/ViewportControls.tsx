import React from 'react';
import { Camera, Layers, RotateCcw } from 'lucide-react';
import { useRingStore } from '../state/useRingStore';
import type { CameraPresetId } from '../types/ring';

const PRESETS: { id: CameraPresetId; label: string }[] = [
  { id: 'hero', label: '3/4' },
  { id: 'top', label: 'Сверху' },
  { id: 'profile', label: 'Профиль' },
  { id: 'engraving', label: 'Внутри' },
];

export const ViewportControls: React.FC = () => {
  const {
    isConfiguratorActive,
    cameraPreset,
    requestCameraPreset,
    manualExploded,
    setManualExploded,
    captureSnapshotRef,
  } = useRingStore();

  return (
    <>
      <div
        className={`vp-hint ${isConfiguratorActive ? 'vp-hint--visible' : ''}`}
        aria-hidden={!isConfiguratorActive}
      >
        Вращайте кольцо мышью · Колесо — приближение
      </div>

      <div
        className={`viewport-controls ${
          isConfiguratorActive ? 'viewport-controls--visible' : ''
        }`}
        aria-label="Управление 3D-сценой"
      >
        <div className="vp-group" role="group" aria-label="Ракурсы камеры">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`vp-btn ${
                cameraPreset === preset.id ? 'vp-btn--active' : ''
              }`}
              onClick={() => requestCameraPreset(preset.id)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="vp-group">
          <button
            type="button"
            className={`vp-btn ${manualExploded ? 'vp-btn--accent' : ''}`}
            onClick={() => setManualExploded((v) => !v)}
          >
            {manualExploded ? <RotateCcw size={14} /> : <Layers size={14} />}
            <span>{manualExploded ? 'Собрать 3D' : 'Разобрать 3D'}</span>
          </button>

          <button
            type="button"
            className="vp-btn"
            onClick={() => captureSnapshotRef.current?.()}
            title="Сохранить изображение кольца в PNG"
            aria-label="Сохранить снимок PNG"
          >
            <Camera size={14} />
            <span className="vp-btn-desktop-label">Снимок PNG</span>
          </button>
        </div>
      </div>
    </>
  );
};
