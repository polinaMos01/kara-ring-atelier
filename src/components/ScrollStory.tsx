import React from 'react';
import { getCutSpec, getGemSpec, getMetalSpec } from '../data/jewelryCatalog';
import { useRingStore } from '../state/useRingStore';

interface ScrollStoryProps {
  onJumpToConfigurator: () => void;
  progressFillRef: React.RefObject<HTMLDivElement | null>;
}

export const ScrollStory: React.FC<ScrollStoryProps> = ({
  onJumpToConfigurator,
  progressFillRef,
}) => {
  const { config, metrics, isConfiguratorActive } = useRingStore();
  const metal = getMetalSpec(config.metal);
  const gem = getGemSpec(config.gem);
  const cut = getCutSpec(config.cut);

  return (
    <div className="story-track">
      {/* Vertical assembly progress indicator */}
      <aside
        className={`story-progress-rail ${
          isConfiguratorActive ? 'story-progress-rail--hidden' : ''
        }`}
        aria-hidden="true"
      >
        <div className="progress-line-bg">
          <div className="progress-line-fill" ref={progressFillRef} />
        </div>
        <span className="progress-caption">Сборка кольца</span>
      </aside>

      {/* Act 0: Hero */}
      <section id="hero" className="story-hero">
        <div className="hero-top">
          <h1 className="hero-title">Архитектура кольца, собранная вами</h1>
          <p className="hero-lead">
            Прокрутите вниз, чтобы увидеть, как из шинки, каста и огранённого камня
            рождается украшение — а затем соберите собственную форму в 3D.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={onJumpToConfigurator}
            >
              Перейти в конструктор
            </button>
            <a href="#act-shank" className="btn-secondary">
              Смотреть сборку
            </a>
          </div>
        </div>

        <div className="hero-bottom">
          <div className="scroll-cue">
            <span className="scroll-cue-bar" />
            <span>Листайте, чтобы разобрать и собрать конструкцию</span>
          </div>
          <div className="hero-spec-inline tabular">
            <span>
              Сплав: <strong>{metal.shortName} {metal.hallmark}</strong>
            </span>
            <span>
              Камень: <strong>{gem.name}, {config.carat.toFixed(2)} ct</strong>
            </span>
            <span>
              Огранка: <strong>{cut.name}</strong>
            </span>
          </div>
        </div>
      </section>

      {/* Act 1: Shank */}
      <section id="act-shank" className="story-act story-act--left">
        <article className="act-note">
          <div className="act-step">Этап 1 из 3 — Шинка</div>
          <h2 className="act-heading">Основа, которую чувствуешь каждый день</h2>
          <p className="act-copy">
            Внутренняя поверхность Comfort Fit повторяет анатомию пальца, а соборный
            подъём плеч задаёт баланс веса. Вы сможете выбрать один из четырёх профилей
            и настроить ширину до десятой доли миллиметра.
          </p>
          <div className="act-metrics tabular">
            <span>
              <small>Ширина</small>
              {config.bandWidth.toFixed(1)} мм
            </span>
            <span>
              <small>Вес металла</small>
              ~{metrics.metalWeightGrams} г
            </span>
            <span>
              <small>Проба</small>
              {metal.hallmark}
            </span>
          </div>
        </article>
      </section>

      {/* Act 2: Gallery & Prongs */}
      <section id="act-setting" className="story-act story-act--right">
        <article className="act-note">
          <div className="act-step">Этап 2 из 3 — Каст и крапаны</div>
          <h2 className="act-heading">Открытая галерея для света</h2>
          <p className="act-copy">
            Галерея и крапаны точно повторяют геометрию рундиста выбранной огранки.
            Свет проходит сквозь павильон с трёх сторон, раскрывая глубину и игру граней
            без лишнего металла.
          </p>
          <div className="act-metrics tabular">
            <span>
              <small>Закрепка</small>
              Ручная подгонка
            </span>
            <span>
              <small>Допуск</small>
              0.05 мм
            </span>
          </div>
        </article>
      </section>

      {/* Act 3: Gemstone & Pavé */}
      <section id="act-gem" className="story-act story-act--left">
        <article className="act-note">
          <div className="act-step">Этап 3 из 3 — Посадка камня</div>
          <h2 className="act-heading">Финальная точка и свет граней</h2>
          <p className="act-copy">
            Центральный камень фиксируется в оправе, а вдоль плеч шинки выстраивается
            дорожка микро-бриллиантов паве. Ниже — ваш личный стол ювелира для точной
            настройки каждой детали.
          </p>
          <div className="act-metrics tabular">
            <span>
              <small>Габариты камня</small>
              {metrics.gemDimensionsMm}
            </span>
            <span>
              <small>Боковое паве</small>
              {config.pave ? '12 камней · 0.24 ct' : 'Без инкрустации'}
            </span>
          </div>
        </article>
      </section>
    </div>
  );
};
