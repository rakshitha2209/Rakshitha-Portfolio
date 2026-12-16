import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { Suspense, lazy, useCallback, useRef, useState } from 'react';
import { ChatLauncher } from './components/ChatLauncher';
import { Companies } from './components/Companies';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Lightbox } from './components/Lightbox';
import { MobileMenu } from './components/MobileMenu';
import { Nav } from './components/Nav';
import { Paintings } from './components/Paintings';
import { SkipLink } from './components/SkipLink';
import { TechStack } from './components/TechStack';
import { WaveDivider } from './components/WaveDivider';
import { YourTurn } from './components/YourTurn';
import { useHotkey } from './hooks/useHotkey';
import { useReducedMotion } from './hooks/useReducedMotion';

// The palette (and cmdk) only loads the first time someone opens it.
const loadPalette = () => import('./components/CommandPalette');
const CommandPalette = lazy(loadPalette);
const loadChat = () => import('./components/ChatPanel');
const ChatPanel = lazy(loadChat);

export default function App() {
  const reduced = useReducedMotion();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteRequested, setPaletteRequested] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatRequested, setChatRequested] = useState(false);
  const openChat = useCallback(() => {
    setChatRequested(true);
    setChatOpen(true);
  }, []);
  const closeChat = useCallback(() => setChatOpen(false), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);

  const openPalette = useCallback(() => {
    setChatOpen(false);
    setPaletteRequested(true);
    setPaletteOpen(true);
  }, []);

  useHotkey('k', (e) => {
    e.preventDefault();
    if (lightboxIndex !== null || menuOpen) return;
    if (paletteOpen) setPaletteOpen(false);
    else openPalette();
  });

  const registerThumb = useCallback((i: number, el: HTMLButtonElement | null) => {
    thumbs.current[i] = el;
  }, []);

  const closeLightbox = useCallback((last: number) => {
    setLightboxIndex(null);
    // Return focus to the thumbnail of the painting that was showing
    requestAnimationFrame(() => thumbs.current[last]?.focus());
  }, []);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
        <SkipLink />
        <Nav onOpenPalette={openPalette} onPreloadPalette={loadPalette} onOpenMenu={() => {
            setChatOpen(false);
            setMenuOpen(true);
          }} menuOpen={menuOpen} />
        <main id="main" tabIndex={-1}>
          <Hero />
          <WaveDivider />
          <Companies />
          <WaveDivider />
          <TechStack />
          <WaveDivider />
          <Paintings onOpen={setLightboxIndex} registerThumb={registerThumb} />
          <WaveDivider />
          <YourTurn />
          <WaveDivider />
          <Contact />
        </main>
        <Footer />

        <MobileMenu open={menuOpen} onClose={closeMenu} onOpenChat={openChat} />

        <ChatLauncher open={chatOpen} onOpen={openChat} onPreload={loadChat} />
        {chatRequested && (
          <Suspense fallback={null}>
            <ChatPanel open={chatOpen} onClose={closeChat} />
          </Suspense>
        )}

        <Lightbox index={lightboxIndex} onIndexChange={setLightboxIndex} onClose={closeLightbox} />

        {paletteRequested && (
          <Suspense fallback={null}>
            <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} onOpenChat={openChat} />
          </Suspense>
        )}
      </MotionConfig>
    </LazyMotion>
  );
}
