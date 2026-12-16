import { m } from 'motion/react';
import { site } from '../data/site';
import { Studio } from './Studio';
import { WaveLayers } from './WaveLayers';
import styles from './Hero.module.css';

const rise = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 1.1, delay: 0.15 + i * 0.14, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function Hero() {
  return (
    <section id="about" className={styles.hero} aria-labelledby="hero-name" tabIndex={-1}>
      <div className="container">
        <m.p className={`eyebrow ${styles.eyebrow}`} variants={rise} initial="hidden" animate="show" custom={0}>
          Portfolio · {site.location}
        </m.p>
      </div>

      {/* The stage anchors the waves to the name, whatever the viewport */}
      <div className={styles.stage}>
        <WaveLayers position="back" />
        <div className={`container ${styles.nameWrap}`}>
          <h1 id="hero-name" className={styles.name}>
            <m.span className={styles.first} variants={rise} initial="hidden" animate="show" custom={1}>
              {site.firstName}
            </m.span>
            <m.span className={styles.last} variants={rise} initial="hidden" animate="show" custom={2}>
              {site.lastName}
            </m.span>
          </h1>
        </div>
        <WaveLayers position="front" />
      </div>

      <div className={`container ${styles.lower}`}>
        <m.div className={styles.intro} variants={rise} initial="hidden" animate="show" custom={3}>
          <p className={styles.role}>
            <em>{site.role}</em>, based in {site.location}.
          </p>
          <p className={styles.blurb}>{site.intro}</p>
        </m.div>
      </div>

      <m.div className={styles.studio} variants={rise} initial="hidden" animate="show" custom={2}>
        <Studio />
      </m.div>

      <m.div className={styles.cue} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4, duration: 1 }}>
        <span>Scroll</span>
        <span className={styles.cueLine} />
      </m.div>
    </section>
  );
}
