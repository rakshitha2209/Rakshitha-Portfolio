import styles from './WaveDivider.module.css';

/** A quiet echo of the hero: two hairline waves drifting at different speeds. */
const P = 720;

function line(amp: number, cycles: number, phase: number, y = 20) {
  let d = '';
  for (let i = 0; i <= 160; i++) {
    const x = (i / 160) * P * 2;
    const v = y + amp * Math.sin((x / P) * Math.PI * 2 * cycles + phase);
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${v.toFixed(2)}`;
  }
  return d;
}

const A = line(7, 2, 0.3);
const B = line(5, 3, 2.2, 22);

export function WaveDivider() {
  return (
    <div className={`container ${styles.wrap}`} aria-hidden="true">
      <div className={styles.track}>
        <svg className={styles.line} style={{ animationDuration: '46s' }} viewBox={`0 0 ${P * 2} 40`} preserveAspectRatio="none" focusable="false">
          <path d={A} />
        </svg>
        <svg className={`${styles.line} ${styles.second}`} style={{ animationDuration: '32s' }} viewBox={`0 0 ${P * 2} 40`} preserveAspectRatio="none" focusable="false">
          <path d={B} />
        </svg>
      </div>
    </div>
  );
}
