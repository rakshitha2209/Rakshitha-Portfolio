import { useEffect, useRef } from 'react';

/** Listens for ⌘K / Ctrl+K style shortcuts. `key` is matched case-insensitively. */
export function useHotkey(key: string, handler: (e: KeyboardEvent) => void, { meta = true } = {}) {
  const ref = useRef(handler);
  ref.current = handler;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== key.toLowerCase()) return;
      if (meta && !(e.metaKey || e.ctrlKey)) return;
      ref.current(e);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [key, meta]);
}
