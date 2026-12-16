import { useSyncExternalStore } from 'react';
import { site } from '../data/site';

/**
 * Shared copy-email state so the Contact button and the command palette
 * show and announce the same "Copied" status.
 */
type State = 'idle' | 'copied' | 'failed';

let state: State = 'idle';
let timer: number | undefined;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

async function writeClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Fallback for older browsers / insecure contexts
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  ta.remove();
  if (!ok) throw new Error('copy failed');
}

export async function copyEmail() {
  try {
    await writeClipboard(site.email);
    state = 'copied';
  } catch {
    state = 'failed';
  }
  emit();
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    state = 'idle';
    emit();
  }, 2400);
}

export function useCopyEmailState(): State {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => 'idle',
  );
}
