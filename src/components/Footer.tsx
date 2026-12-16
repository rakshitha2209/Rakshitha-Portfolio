import { site } from '../data/site';
import { WaveDivider } from './WaveDivider';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <WaveDivider />
      <div className={`container ${styles.inner}`}>
        <p>
          Designed &amp; built by {site.firstName} · {site.location}
        </p>
        <p>© {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
