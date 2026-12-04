import React from 'react';
import {
  CUTS,
  GEMS,
  METALS,
  RING_SIZES,
  SETTINGS,
  SHANK_PROFILES,
  formatRub,
  getCutSpec,
  getGemSpec,
  getMetalSpec,
  getSettingSpec,
  getShankProfileSpec,
} from '../data/jewelryCatalog';
import { useRingStore } from '../state/useRingStore';
import type { ConfiguratorTabId } from '../types/ring';
import { CutIcon } from './CutIcon';

const TABS: { id: ConfiguratorTabId; label: string }[] = [
  { id: 'metal', label: 'Металл' },
  { id: 'gem', label: 'Камень' },
  { id: 'setting', label: 'Оправа' },
  { id: 'shank', label: 'Шинка' },
  { id: 'summary', label: 'Финал' },
];

export const ConfiguratorPanel: React.FC = () => {
  const {
    config,
    metrics,
    updateConfig,
    resetConfig,
    activeTab,
    setActiveTab,
    cameraPreset,
    requestCameraPreset,
    setManualExploded,
    setIsOrderModalOpen,
  } = useRingStore();

  const currentMetal = getMetalSpec(config.metal);
  const currentGem = getGemSpec(config.gem);
  const currentCut = getCutSpec(config.cut);
  const currentSetting = getSettingSpec(config.setting);
  const currentShank = getShankProfileSpec(config.shankProfile);

  const handleTabChange = (tab: ConfiguratorTabId) => {
    setActiveTab(tab);
    if (tab !== 'summary' && cameraPreset === 'engraving') {
      requestCameraPreset('hero');
    }
  };

  return (
    <aside className="configurator-panel" aria-label="Конструктор кольца">
      <div className="panel-tabs" role="tablist" aria-label="Этапы настройки кольца">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`panel-tab ${activeTab === tab.id ? 'panel-tab--active' : ''}`}
            onClick={() => handleTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="panel-body">
        {activeTab === 'metal' && (
          <section>
            <div className="panel-section-head">
              <h2 className="panel-section-title">Драгоценный сплав</h2>
              <span className="panel-section-value tabular">
                ~{metrics.metalWeightGrams} г
              </span>
            </div>
            <div className="metal-list">
              {METALS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`metal-row ${config.metal === m.id ? 'metal-row--active' : ''}`}
                  onClick={() => updateConfig('metal', m.id)}
                >
                  <span
                    className="metal-disc"
                    style={{ background: m.swatchGradient }}
                    aria-hidden="true"
                  />
                  <span className="metal-info">
                    <span className="metal-name">
                      <span>{m.name}</span>
                      <span className="metal-hallmark tabular">Проба {m.hallmark}</span>
                    </span>
                    <span className="metal-note">{m.note}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'gem' && (
          <>
            <section>
              <div className="panel-section-head">
                <h2 className="panel-section-title">Центральный камень</h2>
                <span className="panel-section-value">{currentGem.origin}</span>
              </div>
              <div className="gem-grid">
                {GEMS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`gem-item ${config.gem === g.id ? 'gem-item--active' : ''}`}
                    onClick={() => updateConfig('gem', g.id)}
                  >
                    <span
                      className="gem-dot"
                      style={{ backgroundColor: g.swatchColor }}
                      aria-hidden="true"
                    />
                    <span className="gem-meta">
                      <span className="gem-title">{g.name}</span>
                      <span className="gem-origin">{g.origin}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section>
              <div className="panel-section-head">
                <h2 className="panel-section-title">Форма огранки</h2>
                <span className="panel-section-value">{currentCut.facetsLabel}</span>
              </div>
              <div className="cut-grid">
                {CUTS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`cut-item ${config.cut === c.id ? 'cut-item--active' : ''}`}
                    onClick={() => updateConfig('cut', c.id)}
                  >
                    <CutIcon cut={c.id} />
                    <span className="cut-label">{c.name}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="range-block">
              <div className="range-header">
                <span>Вес камня (каратность)</span>
                <span className="range-readout tabular">
                  {config.carat.toFixed(2)} ct · {metrics.gemDimensionsMm}
                </span>
              </div>
              <input
                type="range"
                className="atelier-range"
                min={0.5}
                max={3.0}
                step={0.05}
                value={config.carat}
                onChange={(e) => updateConfig('carat', parseFloat(e.target.value))}
                aria-label="Вес камня в каратах"
              />
              <div className="range-scale tabular">
                <span>0.50 ct</span>
                <span>1.50 ct</span>
                <span>3.00 ct</span>
              </div>
            </section>
          </>
        )}

        {activeTab === 'setting' && (
          <section>
            <div className="panel-section-head">
              <h2 className="panel-section-title">Архитектура каста</h2>
              <span className="panel-section-value">{currentSetting.name}</span>
            </div>
            <div className="option-stack">
              {SETTINGS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`option-row ${config.setting === s.id ? 'option-row--active' : ''}`}
                  onClick={() => updateConfig('setting', s.id)}
                >
                  <div className="option-top">
                    <span>{s.name}</span>
                    <span className="option-price tabular">
                      +{formatRub(s.priceDelta)}
                    </span>
                  </div>
                  <div className="option-desc">{s.note}</div>
                </button>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'shank' && (
          <>
            <section>
              <div className="panel-section-head">
                <h2 className="panel-section-title">Профиль шинки</h2>
                <span className="panel-section-value">{currentShank.name}</span>
              </div>
              <div className="option-stack">
                {SHANK_PROFILES.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    className={`option-row ${
                      config.shankProfile === sp.id ? 'option-row--active' : ''
                    }`}
                    onClick={() => updateConfig('shankProfile', sp.id)}
                  >
                    <div className="option-top">
                      <span>{sp.name}</span>
                      <span className="option-price tabular">
                        {sp.priceDelta > 0 ? `+${formatRub(sp.priceDelta)}` : 'В базе'}
                      </span>
                    </div>
                    <div className="option-desc">{sp.note}</div>
                  </button>
                ))}
              </div>
            </section>

            <section className="range-block">
              <div className="range-header">
                <span>Ширина шинки</span>
                <span className="range-readout tabular">
                  {config.bandWidth.toFixed(1)} мм
                </span>
              </div>
              <input
                type="range"
                className="atelier-range"
                min={1.8}
                max={3.2}
                step={0.1}
                value={config.bandWidth}
                onChange={(e) => updateConfig('bandWidth', parseFloat(e.target.value))}
                aria-label="Ширина шинки в миллиметрах"
              />
              <div className="range-scale tabular">
                <span>1.8 мм (тонкая)</span>
                <span>2.4 мм</span>
                <span>3.2 мм (широкая)</span>
              </div>
            </section>

            <section className="toggle-row">
              <div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>
                  Дорожка паве на плечах
                </div>
                <div className="option-desc" style={{ marginTop: '2px' }}>
                  12 микро-бриллиантов · 0.24 ct · +48 000 ₽
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={config.pave}
                aria-label="Включить боковую инкрустацию паве"
                className={`toggle-switch ${config.pave ? 'toggle-switch--on' : ''}`}
                onClick={() => updateConfig('pave', !config.pave)}
              >
                <span className="toggle-knob" />
              </button>
            </section>
          </>
        )}

        {activeTab === 'summary' && (
          <>
            <section>
              <div className="panel-section-head">
                <h2 className="panel-section-title">Размер кольца</h2>
                <span className="panel-section-value tabular">
                  {config.ringSize.toFixed(1)} мм
                </span>
              </div>
              <div className="size-grid">
                {RING_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`size-chip tabular ${
                      config.ringSize === sz ? 'size-chip--active' : ''
                    }`}
                    onClick={() => updateConfig('ringSize', sz)}
                  >
                    {sz.toFixed(1)}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <div className="panel-section-head">
                <h2 className="panel-section-title">Внутренняя гравировка</h2>
                <span className="panel-section-value tabular">
                  {config.engraving.length}/24
                </span>
              </div>
              <input
                type="text"
                maxLength={24}
                className="engraving-input"
                placeholder="Например: Навсегда · 12.04"
                value={config.engraving}
                onFocus={() => {
                  setManualExploded(false);
                  requestCameraPreset('engraving');
                }}
                onChange={(e) => updateConfig('engraving', e.target.value)}
                aria-label="Текст внутренней гравировки"
              />
              <p className="field-hint">
                Лазерная гравировка внутри шинки (+6 000 ₽). Камера автоматически
                повернётся, чтобы показать надпись.
              </p>
            </section>

            <section>
              <div className="panel-section-head">
                <h2 className="panel-section-title">Паспорт изделия</h2>
              </div>
              <dl className="spec-table tabular">
                <div className="spec-row">
                  <dt>Металл</dt>
                  <dd>
                    {currentMetal.name} (~{metrics.metalWeightGrams} г)
                  </dd>
                </div>
                <div className="spec-row">
                  <dt>Центральный камень</dt>
                  <dd>
                    {currentGem.name} · {config.carat.toFixed(2)} ct
                  </dd>
                </div>
                <div className="spec-row">
                  <dt>Огранка и габариты</dt>
                  <dd>
                    {currentCut.name} · {metrics.gemDimensionsMm}
                  </dd>
                </div>
                <div className="spec-row">
                  <dt>Закрепка и шинка</dt>
                  <dd>
                    {currentSetting.name}, {currentShank.name.toLowerCase()} (
                    {config.bandWidth.toFixed(1)} мм)
                  </dd>
                </div>
                <div className="spec-row">
                  <dt>Боковое паве</dt>
                  <dd>{config.pave ? 'Да · 0.24 ct' : 'Нет'}</dd>
                </div>
                <div className="spec-row">
                  <dt>Срок изготовления</dt>
                  <dd>{metrics.leadTimeDays}</dd>
                </div>
              </dl>
            </section>
          </>
        )}
      </div>

      <footer className="panel-footer">
        <div className="price-row">
          <div className="price-total tabular">{formatRub(metrics.totalPriceRub)}</div>
          <div className="price-meta">
            Срок {metrics.leadTimeDays}
            <br />
            Сертификат GIA и клеймо пробы
          </div>
        </div>
        <div className="footer-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={() => setIsOrderModalOpen(true)}
          >
            Оформить индивидуальный заказ
          </button>
          <button
            type="button"
            className="btn-reset"
            onClick={resetConfig}
            title="Сбросить параметры к базовой модели"
          >
            Сброс
          </button>
        </div>
      </footer>
    </aside>
  );
};
