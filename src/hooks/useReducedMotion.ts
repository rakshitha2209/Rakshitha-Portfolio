import { useSyncExternalStore } from 'react';

/**
 * Site-level motion preference.
 * - 'reduce' / 'full' are manual overrides saved in localStorage (set from the command palette)
 * - null means "follow the OS setting"
 * The override is mirrored to <html data-motion> so CSS can respond too.
 */
type Override = 'reduce' | 'full' | null;

const KEY = 'rm-motion';
const query = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
const listeners = new Set<() => void>();

function readOverride(): Override {
  const v = document.documentElement.dataset.motion;
  return v === 'reduce' || v === 'full' ? v : null;
}

function snapshot(): boolean {
  const o = readOverride();
  if (o) return o === 'reduce';
  return query?.matches ?? false;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  query?.addEventListener('change', cb);
  return () => {
    listeners.delete(cb);
    query?.removeEventListener('change', cb);
  };
}

export function setMotionOverride(next: Override) {
  const root = document.documentElement;
  if (next) root.dataset.motion = next;
  else delete root.dataset.motion;
  try {
    if (next) localStorage.setItem(KEY, next);
    else localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable: preference lasts for this visit only */
  }
  listeners.forEach((l) => l());
}

/** Flip between reduced and full motion, relative to what's currently in effect. */
export function toggleReducedMotion() {
  setMotionOverride(snapshot() ? 'full' : 'reduce');
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
