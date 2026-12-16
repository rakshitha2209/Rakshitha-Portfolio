import { useSyncExternalStore } from 'react';
import { setTheme } from './useTheme';

/**
 * Voice "spells" via the browser's built-in Web Speech API (no library).
 * "Lumos" / "lights on" → dusk theme (lamp on); "Nox" / "lights off" → light theme.
 *
 * Strictly opt-in: nothing listens until the visitor presses the mic button, and
 * it stops itself after a quiet minute. Note: Chrome sends audio to Google for
 * recognition, Safari to Apple. The mic only works over HTTPS or localhost.
 */

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

const Ctor: (new () => Recognition) | undefined =
  typeof window !== 'undefined' ? ((window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition) : undefined;

export const spellsSupported = !!Ctor && typeof window !== 'undefined' && window.isSecureContext;

// Common mis-hearings included, since "lumos" isn't a dictionary word
const LUMOS = /\b(lu+mo+s+|lumo'?s|lumus|lumous|lumose|loomis|loo ?moss?|lou ?mo+s+|lights? on|turn (the )?lights? on)\b/;
const NOX = /\b(nox+|knox+|knocks|nocks|nux|lights? off|turn (the )?lights? off)\b/;

export type SpellState = {
  listening: boolean;
  /** last spell that landed, for the little flash; changes id each time */
  cast: { spell: 'Lumos' | 'Nox'; id: number } | null;
  /** short status for the live region / button hint */
  message: string;
};

let state: SpellState = { listening: false, cast: null, message: '' };
const listeners = new Set<() => void>();
const set = (patch: Partial<SpellState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

let rec: Recognition | null = null;
let idleTimer: number | undefined;
let lastCastAt = 0;
const IDLE_MS = 60_000;

function resetIdle() {
  window.clearTimeout(idleTimer);
  idleTimer = window.setTimeout(() => stopSpells('Stopped listening after a quiet minute.'), IDLE_MS);
}

function castSpell(spell: 'Lumos' | 'Nox') {
  const now = Date.now();
  if (now - lastCastAt < 1200) return; // interim + final results would double-fire
  lastCastAt = now;
  setTheme(spell === 'Lumos' ? 'dark' : 'light');
  set({ cast: { spell, id: now }, message: spell === 'Lumos' ? 'Lumos! Lamp on.' : 'Nox. Lamp off.' });
  resetIdle();
}

export function startSpells() {
  if (!Ctor || state.listening) return;
  rec = new Ctor();
  rec.lang = 'en-US';
  rec.continuous = true;
  rec.interimResults = true;
  rec.maxAlternatives = 3;

  rec.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const alts = Array.from(e.results[i]).map((a) => a.transcript.toLowerCase());
      if (alts.some((t) => LUMOS.test(t))) return castSpell('Lumos');
      if (alts.some((t) => NOX.test(t))) return castSpell('Nox');
    }
  };
  rec.onerror = (e) => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') stopSpells('Microphone access was blocked. You can allow it in your browser settings.');
    else if (e.error === 'audio-capture') stopSpells('No microphone found.');
    // 'no-speech' / 'aborted' are normal; onend restarts if still listening
  };
  // Browsers end recognition after a pause; keep going until stopped or idle
  rec.onend = () => {
    if (state.listening && rec) {
      try {
        rec.start();
      } catch {
        stopSpells('');
      }
    }
  };

  try {
    rec.start();
    set({ listening: true, message: 'Listening. Say “Lumos” or “Nox”.' });
    resetIdle();
  } catch {
    stopSpells('Couldn’t start the microphone.');
  }
}

export function stopSpells(message = 'Stopped listening.') {
  window.clearTimeout(idleTimer);
  const r = rec;
  rec = null;
  set({ listening: false, message });
  r?.abort();
}

export function toggleSpells() {
  if (state.listening) stopSpells();
  else startSpells();
}

export function useSpells(): SpellState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => state,
  );
}
