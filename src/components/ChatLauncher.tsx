import { AnimatePresence, m } from 'motion/react';
import styles from './ChatLauncher.module.css';

type Props = { open: boolean; onOpen: () => void; onPreload: () => void };

/** Floating "Ask me" button. The chat itself is lazy-loaded on first open. */
export function ChatLauncher({ open, onOpen, onPreload }: Props) {
  return (
    <div id="chat-launcher" className={styles.wrap}>
      <AnimatePresence>
        {!open && (
          <m.button
            type="button"
            className={styles.launcher}
            onClick={onOpen}
            onPointerEnter={onPreload}
            onFocus={onPreload}
            onTouchStart={onPreload}
            aria-haspopup="dialog"
            aria-expanded={false}
            aria-controls="chat-panel"
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.92 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className={styles.icon} aria-hidden="true">
              <svg viewBox="0 0 20 20" focusable="false">
                <path d="M4 5.5A2.5 2.5 0 016.5 3h7A2.5 2.5 0 0116 5.5v5a2.5 2.5 0 01-2.5 2.5H9l-3.5 3v-3A2.5 2.5 0 014 10.5z" />
                <path className={styles.dots} d="M7.5 8h.01M10 8h.01M12.5 8h.01" />
              </svg>
            </span>
            Ask me
          </m.button>
        )}
      </AnimatePresence>
    </div>
  );
}
