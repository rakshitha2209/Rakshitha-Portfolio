import { m } from 'motion/react';
import { forwardRef, useEffect, useRef, useState, type CSSProperties } from 'react';
import { paintingMeta, paintingName, paintings, type Painting } from '../data/paintings';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { Section, revealOnce } from './Section';
import styles from './Paintings.module.css';

function Brushstroke() {
  const reduced = useReducedMotion();
  return (
    <svg className={styles.brush} viewBox="0 0 240 24" aria-hidden="true" focusable="false">
      <m.path
        d="M4 15 C 40 6, 78 19, 118 11 S 196 7, 236 13"
        initial={{ pathLength: reduced ? 1 : 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={revealOnce}
        transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1], delay: 0.3 }}
      />
    </svg>
  );
}

type FrameProps = { painting: Painting; index: number; onOpen: (i: number) => void };

/** Make an element unreachable (no focus, hidden from screen readers) while its card face is turned away. */
function useInert<T extends HTMLElement>(inert: boolean) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current as (T & { inert?: boolean }) | null;
    if (el) el.inert = inert;
  }, [inert]);
  return ref;
}

/**
 * A card that starts face-down with a periwinkle-toned cover (so the wall matches the site),
 * and flips over to reveal the painting. Nothing is remembered: every visit starts face-down.
 */
const Frame = forwardRef<HTMLButtonElement, FrameProps>(function Frame({ painting, index, onOpen }, ref) {
  const [flipped, setFlipped] = useState(false);
  // The painting only downloads once someone shows interest in this card
  const [wanted, setWanted] = useState(false);
  const frontRef = useInert<HTMLDivElement>(flipped);
  const backRef = useInert<HTMLDivElement>(!flipped);
  const coverBtn = useRef<HTMLButtonElement>(null);
  const viewBtn = useRef<HTMLButtonElement | null>(null);

  const reveal = () => {
    setWanted(true);
    setFlipped(true);
    // move focus to the revealed side once it is reachable
    requestAnimationFrame(() => viewBtn.current?.focus({ preventScroll: true }));
  };
  const turnBack = () => {
    setFlipped(false);
    requestAnimationFrame(() => coverBtn.current?.focus({ preventScroll: true }));
  };
  const no = String(index + 1).padStart(2, "0");
  const name = paintingName(painting, index);

  return (
    <m.figure
      className={styles.figure}
      data-slot={index}
      style={{ "--ar": `${painting.width} / ${painting.height}`, "--arn": painting.width / painting.height } as CSSProperties}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={revealOnce}
      transition={{ duration: 1, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={styles.card} data-flipped={flipped || undefined}>
        <div className={styles.inner}>
          {/* Front: a cover in the site palette */}
          <div ref={frontRef} className={`${styles.face} ${styles.front}`} data-cover={index % 3}>
            <img className={styles.coverImg} src={painting.cover} alt="" width={painting.width} height={painting.height} loading="lazy" decoding="async" />
            <button
              ref={coverBtn}
              type="button"
              className={styles.cover}
              onClick={reveal}
              onPointerEnter={() => setWanted(true)}
              onFocus={() => setWanted(true)}
            >
              <span className={styles.coverNo}>{painting.title ? `No. ${no}` : painting.medium}</span>
              <span className="visually-hidden">, </span>
              <span className={styles.coverTitle}>{painting.title ?? `No. ${no}`}</span>
              <span className="visually-hidden">. </span>
              <span className={styles.coverHint}>
                <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <path d="M2.5 8a5.5 5.5 0 019.6-3.6M13.5 8a5.5 5.5 0 01-9.6 3.6M12.5 1.5v3h-3M3.5 14.5v-3h3" />
                </svg>
                Turn over
                <span className="visually-hidden"> to see the painting</span>
              </span>
            </button>
          </div>

          {/* Back: the painting itself */}
          <div ref={backRef} className={`${styles.face} ${styles.back}`}>
            <button
              ref={(el) => {
                viewBtn.current = el;
                if (typeof ref === "function") ref(el);
                else if (ref) ref.current = el;
              }}
              type="button"
              className={styles.frame}
              onClick={() => onOpen(index)}
              aria-label={`View ${name} larger`}
              aria-haspopup="dialog"
            >
              {wanted && (
                <img src={painting.src} alt={painting.alt} width={painting.width} height={painting.height} decoding="async" />
              )}
            </button>
            <button type="button" className={styles.turnBack} onClick={turnBack} aria-label={`Turn ${name} face down`} title="Turn over">
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M3 6.5h7a3.5 3.5 0 010 7H6M3 6.5L6 3.5M3 6.5l3 3" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <figcaption className={styles.caption}>
        {painting.title && <span className={styles.title}>{painting.title}</span>}
        <span className={styles.meta}>{painting.title ? paintingMeta(painting) : `No. ${no} · ${paintingMeta(painting)}`}</span>
      </figcaption>
    </m.figure>
  );
});

export function Paintings({ onOpen, registerThumb }: { onOpen: (i: number) => void; registerThumb: (i: number, el: HTMLButtonElement | null) => void }) {
  const wallRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  // In the phone carousel, the painting nearest the left edge is "current"
  const onScroll = () => {
    const wall = wallRef.current;
    if (!wall) return;
    const kids = Array.from(wall.children) as HTMLElement[];
    const x = wall.scrollLeft + wall.clientWidth * 0.35;
    let idx = 0;
    kids.forEach((k, i) => {
      if (k.offsetLeft <= x) idx = i;
    });
    if (wall.scrollLeft + wall.clientWidth >= wall.scrollWidth - 4) idx = kids.length - 1;
    setCurrent(idx);
  };

  return (
    <Section
      id="paintings"
      index="03"
      eyebrow="Paintings"
      title={
        <>
          Off the <em>screen</em>
        </>
      }
      flourish={<Brushstroke />}
      lede="A few things I've painted. Turn a card over to see one."
    >
      <div className={styles.wall} ref={wallRef} onScroll={onScroll}>
        {paintings.map((p, i) => (
          <Frame key={p.src} ref={(el) => registerThumb(i, el)} painting={p} index={i} onOpen={onOpen} />
        ))}
      </div>
      {/* Phone-only swipe indicator (the frames themselves are the real controls) */}
      <div className={styles.dots} aria-hidden="true">
        {paintings.map((p, i) => (
          <span key={p.src} data-on={i === current || undefined} />
        ))}
        <span className={styles.count}>
          {current + 1} / {paintings.length}
        </span>
      </div>
    </Section>
  );
}
