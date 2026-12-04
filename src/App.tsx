import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ConfiguratorPanel } from './components/ConfiguratorPanel';
import { Header } from './components/Header';
import { OrderModal } from './components/OrderModal';
import { ScrollStory } from './components/ScrollStory';
import { ViewportControls } from './components/ViewportControls';
import { RingCanvas } from './scene/RingCanvas';
import { RingProvider, useRingStore } from './state/useRingStore';

gsap.registerPlugin(ScrollTrigger);

const AtelierExperience: React.FC = () => {
  const { scrollProgressRef, setIsConfiguratorActive, setManualExploded } = useRingStore();
  const storyContainerRef = useRef<HTMLDivElement>(null);
  const configuratorRef = useRef<HTMLElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storyEl = storyContainerRef.current;
    const configEl = configuratorRef.current;
    if (!storyEl || !configEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      // Master scroll progress driving 3D assembly (0 -> 1)
      ScrollTrigger.create({
        trigger: storyEl,
        start: 'top top',
        endTrigger: configEl,
        end: 'top top',
        scrub: prefersReduced ? false : 0.6,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          if (progressFillRef.current) {
            progressFillRef.current.style.transform = `scaleY(${self.progress})`;
          }
        },
      });

      // Seamless handoff into interactive OrbitControls + right atelier panel
      ScrollTrigger.create({
        trigger: configEl,
        start: 'top 42%',
        onEnter: () => {
          setIsConfiguratorActive(true);
        },
        onLeaveBack: () => {
          setIsConfiguratorActive(false);
          setManualExploded(false);
        },
      });
    });

    return () => {
      ctx.revert();
    };
  }, [scrollProgressRef, setIsConfiguratorActive, setManualExploded]);

  const jumpToStory = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToConfigurator = () => {
    configuratorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <RingCanvas />
      <Header
        onJumpToStory={jumpToStory}
        onJumpToConfigurator={jumpToConfigurator}
      />

      <main>
        <div ref={storyContainerRef}>
          <ScrollStory
            onJumpToConfigurator={jumpToConfigurator}
            progressFillRef={progressFillRef}
          />
        </div>

        <section
          id="configurator"
          ref={configuratorRef}
          className="configurator-section"
        >
          <ConfiguratorPanel />
        </section>
      </main>

      <ViewportControls />
      <OrderModal />
    </>
  );
};

export const App: React.FC = () => {
  return (
    <RingProvider>
      <AtelierExperience />
    </RingProvider>
  );
};

export default App;
