import { m } from 'motion/react';
import type { ReactNode } from 'react';
import styles from './Section.module.css';

type Props = {
  id: string;
  index: string;
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  /** Extra decoration under the title, e.g. the brushstroke */
  flourish?: ReactNode;
  children: ReactNode;
};

export const revealOnce = { once: true, margin: '0px 0px -12% 0px' } as const;

export function Section({ id, index, eyebrow, title, lede, flourish, children }: Props) {
  const headingId = `${id}-title`;
  return (
    <section id={id} className={styles.section} aria-labelledby={headingId} tabIndex={-1}>
      <div className={`container ${styles.grid}`}>
        <m.header
          className={styles.head}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={revealOnce}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow">
            <span className={styles.index}>{index}</span> {eyebrow}
          </p>
          <h2 id={headingId} className={styles.title}>
            {title}
          </h2>
          {flourish}
          {lede && <p className={styles.lede}>{lede}</p>}
        </m.header>
        <div className={styles.body}>{children}</div>
      </div>
    </section>
  );
}
