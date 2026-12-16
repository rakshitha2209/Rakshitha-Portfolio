import { AnimatePresence, m } from 'motion/react';
import { useEffect, useRef } from 'react';
import { paintingMeta, paintingName, paintings } from '../data/paintings';
import { useModalBackground } from '../hooks/useModalBackground';
import styles from './Lightbox.module.css';

type Props = {
  index: number | null;
  onIndexChange: (i: number) => void;
  onClose: (lastIndex: number) => void;
};

const FOCUSABLE = 'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

const slide = {
  enter: (d: number) => ({ opacity: 0, x: d * 36 }),
  center: { opacity: 1, x: 0 },
  leave: (d: number) => ({ opacity: 0, x: d * -36 }),
};

export function Lightbox({ index, onIndexChange, onClose }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dir = useRef(1);
  const start = useRef<{ x: number; y: number } | null>(null);
  const open = index !== null;
  const count = paintings.length;

  useModalBackground(open);

  // Move focus into the dialog when it opens
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  if (index === null) return <AnimatePresence />;

  const p = paintings[index];
  const prev = () => {
    dir.current = -1;
    onIndexChange((index - 1 + count) % count);
  };
  const next = () => {
    dir.current = 1;
    onIndexChange((index + 1) % count);
  };

  // Swipe left / right on touch screens
  const onPointerDown = (e: React.PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) (dx < 0 ? next : prev)();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose(index);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'Tab') {
      // Focus trap: cycle within the dialog
      const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!nodes || nodes.length === 0) return;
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
      <m.div
        key="lightbox"
        className={styles.backdrop}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose(index);
        }}
      >
        <div
          ref={dialogRef}
          className={styles.dialog}
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          aria-describedby="lightbox-meta"
          onKeyDown={onKeyDown}
        >
          <button ref={closeRef} type="button" className={`${styles.ctrl} ${styles.close}`} onClick={() => onClose(index)} aria-label="Close">
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M3.5 3.5l9 9m0-9l-9 9" />
            </svg>
          </button>

          <figure className={styles.figure} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (start.current = null)}>
            <AnimatePresence mode="wait" initial={false} custom={dir.current}>
              <m.img
                key={p.src}
                className={styles.image}
                src={p.src}
                alt={p.alt}
                width={p.width}
                height={p.height}
                custom={dir.current}
                variants={slide}
                initial="enter"
                animate="center"
                exit="leave"
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                draggable={false}
              />
            </AnimatePresence>
            <figcaption className={styles.caption}>
              <span id="lightbox-title" className={styles.title}>
                {paintingName(p, index)}
              </span>
              <span id="lightbox-meta" className={styles.meta}>
                {paintingMeta(p)} <span className={styles.count}>({index + 1} of {count})</span>
              </span>
            </figcaption>
          </figure>

          <div className={styles.nav}>
            <button type="button" className={styles.ctrl} onClick={prev} aria-label="Previous painting">
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M13 8H3m0 0l4-4M3 8l4 4" />
              </svg>
            </button>
            <button type="button" className={styles.ctrl} onClick={next} aria-label="Next painting">
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M3 8h10m0 0L9 4m4 4l-4 4" />
              </svg>
            </button>
          </div>

          <p className="visually-hidden" aria-live="polite">
            {paintingName(p, index)}, {index + 1} of {count}
          </p>
        </div>
      </m.div>
    </AnimatePresence>
  );
}
