import { m, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useId } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import styles from './WaveLayers.module.css';

/**
 * Soft, layered paint-wash ribbons. Each SVG is two periods wide and slides by
 * exactly one period (translateX -50%), so the loop is seamless. Only
 * transform is animated: drift on the SVG, bob on its wrapper, scroll
 * parallax on the outer layer.
 */

const PERIOD = 1440;
const W = PERIOD * 2;
const H = 400;
const TAU = Math.PI * 2;

type Layer = {
  stops: [string, string];
  opacity: number;
  base: number; // centre line of the ribbon, in viewBox units (0–400)
  amp: [number, number]; // ribbon sway
  freq: [number, number]; // whole cycles per period, so the loop is seamless
  thick: [number, number]; // ribbon thickness and how much it swells
  phase: number;
  drift: number; // seconds per period
  bob: number; // seconds per bob cycle
  parallax: number; // px of scroll offset across the first viewport
  front?: boolean; // sits over the name and tints it
  reverse?: boolean;
};

const LAYERS: Layer[] = [
  { stops: ['var(--cappuccino)', 'var(--latte)'], opacity: 0.4, base: 170, amp: [34, 10], freq: [1, 3], thick: [120, 36], phase: 0.4, drift: 40, bob: 14, parallax: -20 },
  { stops: ['var(--caramel)', 'var(--latte)'], opacity: 0.3, base: 225, amp: [30, 10], freq: [2, 3], thick: [90, 30], phase: 2.1, drift: 31, bob: 11, parallax: -45, reverse: true },
  { stops: ['var(--caramel)', 'var(--cappuccino)'], opacity: 0.26, base: 190, amp: [34, 9], freq: [1, 4], thick: [56, 22], phase: 4.2, drift: 26, bob: 9, parallax: -75, front: true },
  { stops: ['var(--cappuccino)', 'var(--caramel)'], opacity: 0.2, base: 262, amp: [24, 8], freq: [2, 5], thick: [34, 14], phase: 1.2, drift: 35, bob: 12, parallax: -110, front: true, reverse: true },
];

function ribbonPath({ base, amp, freq, thick, phase }: Layer): string {
  const steps = 240;
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * W;
    const t = (x / PERIOD) * TAU;
    const c = base + amp[0] * Math.sin(freq[0] * t + phase) + amp[1] * Math.sin(freq[1] * t + phase * 1.7);
    const half = (thick[0] + thick[1] * Math.sin((freq[0] + 1) * t + phase * 0.6)) / 2;
    top.push(`${x.toFixed(1)} ${(c - half).toFixed(1)}`);
    bottom.push(`${x.toFixed(1)} ${(c + half * 0.8).toFixed(1)}`);
  }
  return `M${top.join('L')}L${bottom.reverse().join('L')}Z`;
}

const PATHS = LAYERS.map(ribbonPath);

function WaveLayer({ layer, path, scrollY, gradId }: { layer: Layer; path: string; scrollY: MotionValue<number>; gradId: string }) {
  const reduced = useReducedMotion();
  const y = useTransform(scrollY, [0, 900], [0, reduced ? 0 : layer.parallax]);

  return (
    <m.div className={styles.layer} style={{ y, opacity: layer.opacity }}>
      <div className={styles.bob} style={{ animationDuration: `${layer.bob}s` }}>
        <svg
          className={styles.drift}
          data-reverse={layer.reverse || undefined}
          style={{ animationDuration: `${layer.drift}s` }}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          focusable="false"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: layer.stops[0] }} />
              <stop offset="1" style={{ stopColor: layer.stops[1], stopOpacity: 0.35 }} />
            </linearGradient>
          </defs>
          <path d={path} fill={`url(#${gradId})`} />
        </svg>
      </div>
    </m.div>
  );
}

export function WaveLayers({ position }: { position: 'back' | 'front' }) {
  const { scrollY } = useScroll();
  const uid = useId().replace(/:/g, '');
  return (
    <div className={styles.waves} data-position={position} aria-hidden="true">
      {LAYERS.map((layer, i) =>
        Boolean(layer.front) === (position === 'front') ? (
          <WaveLayer key={i} layer={layer} path={PATHS[i]} scrollY={scrollY} gradId={`${uid}-w${i}`} />
        ) : null,
      )}
    </div>
  );
}
