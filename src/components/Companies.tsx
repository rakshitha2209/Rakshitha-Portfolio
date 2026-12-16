import { m } from 'motion/react';
import { companies, education } from '../data/companies';
import { Section, revealOnce } from './Section';
import styles from './Companies.module.css';

export function Companies() {
  return (
    <Section id="companies" index="01" eyebrow="Work" title="Companies" lede="Where I've been building, most recent first.">
      <ol className={styles.list}>
        {companies.map((c, i) => (
          <m.li
            key={c.company}
            className={styles.row}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={revealOnce}
            transition={{ duration: 0.8, delay: i * 0.09, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={styles.main}>
              <h3 className={styles.company}>
                <span className={styles.name}>{c.company}</span>
              </h3>
              <p className={styles.role}>{c.role}</p>
            </div>
            <p className={styles.meta}>
              <span>{c.domain}</span>
              <span className={styles.dates}>{c.dates}</span>
            </p>
          </m.li>
        ))}
      </ol>
      <p className={styles.edu}>
        <span className="eyebrow">Education</span>
        <span>
          {education.degree}, {education.school} <span className={styles.dates}>({education.years})</span>
        </span>
      </p>
    </Section>
  );
}
