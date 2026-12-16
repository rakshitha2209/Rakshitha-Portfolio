import { AnimatePresence, m } from 'motion/react';
import { useEffect, useRef } from 'react';
import { sections, site, type SectionId } from '../data/site';
import { useActiveSection } from '../hooks/useActiveSection';
import { copyEmail, useCopyEmailState } from '../hooks/useCopyEmail';
import { useModalBackground } from '../hooks/useModalBackground';
import { toggleReducedMotion, useReducedMotion } from '../hooks/useReducedMotion';
import { toggleTheme, useTheme } from '../hooks/useTheme';
import { goToSection } from '../lib/navigate';
import styles from './MobileMenu.module.css';

type Props = { open: boolean; onClose: () => void; onOpenChat?: () => void };

const FOCUSABLE = 'a[href], button:not([disabled])';
const ease = [0.22, 1, 0.36, 1] as const;

const sheet = {
  hidden: { clipPath: 'inset(0% 0% 100% 0% round 0 0 28px 28px)' },
  show: { clipPath: 'inset(0% 0% 0% 0% round 0 0 0px 0px)', transition: { duration: 0.65, ease } },
  exit: { clipPath: 'inset(0% 0% 100% 0% round 0 0 28px 28px)', transition: { duration: 0.45, ease } },
};

const rise = {
  hidden: { opacity: 0, y: 28 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.18 + i * 0.06, ease } }),
};

export function MobileMenu({ open, onClose, onOpenChat }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const active = useActiveSection();
  const theme = useTheme();
  const reduced = useReducedMotion();
  const copy = useCopyEmailState();
  useModalBackground(open);

  useEffect(() => {
    if (open) requestAnimationFrame(() => closeRef.current?.focus());
  }, [open]);

  // Close if the viewport grows past the point where the menu exists
  useEffect(() => {
    if (!open) return;
    const mq = matchMedia('(min-width: 861px) and (pointer: fine)');
    const onChange = () => mq.matches && onClose();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [open, onClose]);

  const go = (id: SectionId) => (e: React.MouseEvent) => {
    e.preventDefault();
    onClose();
    window.setTimeout(() => goToSection(id), 40);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'Tab') {
      const nodes = ref.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!nodes?.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <m.div
          ref={ref}
          id="mobile-menu"
          className={styles.sheet}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          onKeyDown={onKeyDown}
          variants={sheet}
          initial="hidden"
          animate="show"
          exit="exit"
        >
          <div className={`container ${styles.top}`}>
            <span className={styles.brand} aria-hidden="true">
              {site.name}
            </span>
            <button ref={closeRef} type="button" className={styles.close} onClick={onClose}>
              Close
              <span className={styles.x} aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>

          <nav className={`container ${styles.body}`} aria-label="Sections">
            <ol className={styles.list}>
              {sections.map((s, i) => (
                <m.li key={s.id} variants={rise} initial="hidden" animate="show" custom={i}>
                  <a href={`#${s.id}`} className={styles.link} onClick={go(s.id)} aria-current={active === s.id ? 'location' : undefined}>
                    <span className={styles.index} aria-hidden="true">
                      {String(i).padStart(2, '0')}
                    </span>
                    <span className={styles.label}>{s.label}</span>
                  </a>
                </m.li>
              ))}
            </ol>
          </nav>

          <m.div className={`container ${styles.foot}`} variants={rise} initial="hidden" animate="show" custom={sections.length}>
            <div className={styles.prefs}>
              <button type="button" className={styles.pill} onClick={toggleTheme} aria-pressed={theme === 'dark'}>
                <span className={styles.dot} data-on={theme === 'dark' || undefined} aria-hidden="true" />
                Dusk theme
              </button>
              <button type="button" className={styles.pill} onClick={toggleReducedMotion} aria-pressed={reduced}>
                <span className={styles.dot} data-on={reduced || undefined} aria-hidden="true" />
                Reduce motion
              </button>
            </div>
            <div className={styles.contact}>
              {onOpenChat && (
                <button
                  type="button"
                  className={styles.textBtn}
                  onClick={() => {
                    onClose();
                    window.setTimeout(onOpenChat, 60);
                  }}
                >
                  Chat with me
                </button>
              )}
              <button type="button" className={styles.textBtn} onClick={copyEmail}>
                {copy === 'copied' ? 'Email copied ✓' : 'Copy email'}
              </button>
              <a className={styles.textBtn} href={site.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn<span className="visually-hidden"> (opens in a new tab)</span> ↗
              </a>
            </div>
            <p className="visually-hidden" role="status" aria-live="polite">
              {copy === 'copied' ? 'Email address copied to clipboard.' : ''}
            </p>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
