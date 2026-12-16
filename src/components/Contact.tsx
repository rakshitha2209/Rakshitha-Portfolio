import { AnimatePresence, m } from 'motion/react';
import { site } from '../data/site';
import { copyEmail, useCopyEmailState } from '../hooks/useCopyEmail';
import { Section } from './Section';
import styles from './Contact.module.css';

export function Contact() {
  const status = useCopyEmailState();

  return (
    <Section id="contact" index="05" eyebrow="Resume & contact" title={site.closingLine} lede={site.contactLede}>
      <div className={styles.actions}>
        <a className={`${styles.button} ${styles.primary}`} href={site.resume} download>
          Download resume
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M8 2v9m0 0L4.5 7.5M8 11l3.5-3.5M3 14h10" />
          </svg>
        </a>

        <button type="button" className={styles.button} onClick={copyEmail}>
          <span className={styles.copyLabel}>
            <AnimatePresence mode="wait" initial={false}>
              {status === 'copied' ? (
                <m.span key="done" className={styles.copied} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
                  Copied ✓
                </m.span>
              ) : (
                <m.span key="idle" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
                  Copy email
                </m.span>
              )}
            </AnimatePresence>
          </span>
        </button>

        <a className={styles.link} href={site.linkedin} target="_blank" rel="noopener noreferrer">
          LinkedIn
          <span className="visually-hidden"> (opens in a new tab)</span>
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M5 11l6-6m0 0H6m5 0v5" />
          </svg>
        </a>
      </div>

      <p className={styles.email}>
        or write to <a href={`mailto:${site.email}`}>{site.email}</a>
      </p>

      {/* Polite live region: announces copy results to screen readers */}
      <p className="visually-hidden" role="status" aria-live="polite">
        {status === 'copied' ? 'Email address copied to clipboard.' : status === 'failed' ? `Couldn't copy. The email is ${site.email}.` : ''}
      </p>
    </Section>
  );
}
