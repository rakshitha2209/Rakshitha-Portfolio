import { m, useScroll, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';
import { sections, site } from '../data/site';
import { useActiveSection } from '../hooks/useActiveSection';
import styles from './Nav.module.css';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

type Props = {
  onOpenPalette: () => void;
  onPreloadPalette?: () => void;
  onOpenMenu: () => void;
  menuOpen: boolean;
};

export function Nav({ onOpenPalette, onPreloadPalette, onOpenMenu, menuOpen }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const active = useActiveSection();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      // Tuck the bar away while reading downwards; bring it back on any upward scroll
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 420);
        lastY = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={styles.header} data-scrolled={scrolled || undefined} data-hidden={(hidden && !menuOpen) || undefined}>
      <nav className={`container ${styles.nav}`} aria-label="Primary">
        <a className={styles.brand} href="#about">
          {site.name}
        </a>
        <ul className={styles.links}>
          {sections.slice(1).map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} aria-current={active === s.id ? 'location' : undefined}>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className={styles.kbd}
          onClick={onOpenPalette}
          onPointerEnter={onPreloadPalette}
          onFocus={onPreloadPalette}
          aria-haspopup="dialog"
          aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
        >
          <span className="visually-hidden">Menu</span>
          <kbd>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
        </button>
        <button type="button" className={styles.menuBtn} onClick={onOpenMenu} aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls="mobile-menu">
          Menu
          <span className={styles.burger} aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </nav>
      <m.div className={styles.progress} style={{ scaleX: progress }} aria-hidden="true" />
    </header>
  );
}
