import { m } from 'motion/react';
import { skills } from '../data/skills';
import { Section, revealOnce } from './Section';
import styles from './TechStack.module.css';

export function TechStack() {
  return (
    <Section id="stack" index="02" eyebrow="Tools" title="Tech stack" lede="What I reach for, day to day.">
      <div className={styles.groups}>
        {skills.map((group) => (
          <div key={group.title} className={styles.group}>
            <h3 className={styles.groupTitle}>{group.title}</h3>
            <m.ul
              className={styles.chips}
              initial="hidden"
              whileInView="show"
              viewport={revealOnce}
              variants={{ show: { transition: { staggerChildren: 0.035 } } }}
            >
              {group.items.map((item) => (
                <m.li
                  key={item}
                  className={styles.chip}
                  variants={{
                    hidden: { opacity: 0, y: 8 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
                  }}
                >
                  {item}
                </m.li>
              ))}
            </m.ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
