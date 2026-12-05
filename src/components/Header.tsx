import React from 'react';
import { useRingStore } from '../state/useRingStore';

interface HeaderProps {
  onJumpToStory: () => void;
  onJumpToConfigurator: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onJumpToStory,
  onJumpToConfigurator,
}) => {
  const { isConfiguratorActive, setIsOrderModalOpen } = useRingStore();

  return (
    <header className="site-header">
      <a
        href="#hero"
        className="brand-mark"
        onClick={(e) => {
          e.preventDefault();
          onJumpToStory();
        }}
      >
        <span className="brand-word">KĀRA</span>
        <span className="brand-sub">Ювелирное ателье</span>
      </a>

      <nav className="header-nav" aria-label="Навигация по странице">
        <button
          type="button"
          className={`nav-link ${!isConfiguratorActive ? 'nav-link--active' : ''}`}
          onClick={onJumpToStory}
        >
          Сборка
        </button>
        <button
          type="button"
          className={`nav-link ${isConfiguratorActive ? 'nav-link--active' : ''}`}
          onClick={onJumpToConfigurator}
        >
          Конструктор
        </button>
        <button
          type="button"
          className="header-cta"
          onClick={() => setIsOrderModalOpen(true)}
        >
          <span className="cta-desktop-label">Заказать эскиз</span>
          <span className="cta-mobile-label">Заказать</span>
        </button>
      </nav>
    </header>
  );
};
