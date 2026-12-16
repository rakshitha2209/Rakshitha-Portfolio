import { Command } from 'cmdk';
import { useEffect, type ReactNode } from 'react';
import { sections, site, type SectionId } from '../data/site';
import { copyEmail } from '../hooks/useCopyEmail';
import { spellsSupported, toggleSpells, useSpells } from '../hooks/useSpells';
import { toggleReducedMotion, useReducedMotion } from '../hooks/useReducedMotion';
import { toggleTheme, useTheme } from '../hooks/useTheme';
import { useModalBackground } from '../hooks/useModalBackground';
import { goToSection } from '../lib/navigate';
import './CommandPalette.css';

type Props = { open: boolean; onOpenChange: (open: boolean) => void; onOpenChat?: () => void };

function Icon({ d }: { d: string }) {
  return (
    <svg className="cmd-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}

/**
 * Word-aware fuzzy filter: prefix matches on any word rank highest, then
 * substrings, then an in-order fuzzy match against the item's own value
 * (keywords are only matched by prefix/substring, so they can't add noise).
 */
function filter(value: string, search: string, keywords?: string[]) {
  const s = search.trim().toLowerCase();
  if (!s) return 1;
  const v = value.toLowerCase();
  const hay = [v, ...(keywords ?? []).map((k) => k.toLowerCase())];
  const words = hay.join(' ').split(/\s+/);
  if (words.some((w) => w.startsWith(s))) return 1;
  if (hay.some((h) => h.includes(s))) return 0.8;
  let i = 0;
  for (const c of v) if (c === s[i]) i++;
  return i === s.length ? 0.3 : 0;
}

const ICON = {
  arrow: 'M3 8h10m0 0L9 4m4 4l-4 4',
  download: 'M8 2v9m0 0L4.5 7.5M8 11l3.5-3.5M3 14h10',
  copy: 'M5.5 5.5V3h7.5v7.5h-2.5M3 5.5h7.5V13H3z',
  out: 'M5 11l6-6m0 0H6m5 0v5',
  motion: 'M1.5 9c2-3 3.5-3 5.5 0s3.5 3 5.5 0 2 0 2 0',
  theme: 'M8 2.5a5.5 5.5 0 100 11 4.2 4.2 0 010-11z',
  chat: 'M3 4.5A2 2 0 015 2.5h6a2 2 0 012 2v4a2 2 0 01-2 2H7.5l-3 2.5v-2.5A2 2 0 013 8.5z',
  mic: 'M6 2.5h4v7H6zM3.5 8a4.5 4.5 0 009 0M8 12.5v2',
};

export default function CommandPalette({ open, onOpenChange, onOpenChat }: Props) {
  const reduced = useReducedMotion();
  const theme = useTheme();
  const spells = useSpells();
  useModalBackground(open);

  // Radix hides the page with aria-hidden; also state modality explicitly on the dialog
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => document.querySelector('.cmd-content')?.setAttribute('aria-modal', 'true'));
    return () => cancelAnimationFrame(id);
  }, [open]);

  /** Close first so focus restores to the trigger, then act. */
  const run = (fn: () => void) => () => {
    onOpenChange(false);
    window.setTimeout(fn, 30);
  };

  const item = (value: string, label: ReactNode, icon: string, onSelect: () => void, keywords?: string[], hint?: string) => (
    <Command.Item value={value} keywords={keywords} onSelect={run(onSelect)}>
      <Icon d={icon} />
      <span className="cmd-label">{label}</span>
      {hint && <span className="cmd-hint">{hint}</span>}
    </Command.Item>
  );

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Command menu"
      overlayClassName="cmd-overlay"
      contentClassName="cmd-content"
      className="cmd-root"
      loop
      filter={filter}
    >
      <div className="cmd-input-wrap">
        <Command.Input placeholder="Type a command or search…" />
        <kbd className="cmd-esc">esc</kbd>
      </div>
      <Command.List>
        <Command.Empty>Nothing matches. Try “paintings” or “email”.</Command.Empty>

        <Command.Group heading="Go to">
          {sections.map((s) => item(`go to ${s.label}`, s.label, ICON.arrow, () => goToSection(s.id as SectionId), ['section']))}
        </Command.Group>

        <Command.Group heading="Actions">
          {onOpenChat && item('chat with me', 'Chat with me', ICON.chat, onOpenChat, ['ask', 'bot', 'assistant', 'questions', 'talk'])}
          {item('download resume', 'Download resume', ICON.download, () => {
            const a = document.createElement('a');
            a.href = site.resume;
            a.download = '';
            a.click();
          }, ['cv', 'pdf'])}
          {item('copy email', 'Copy email', ICON.copy, copyEmail, ['contact', 'mail', 'clipboard'], site.email)}
          {item('open linkedin', 'Open LinkedIn', ICON.out, () => window.open(site.linkedin, '_blank', 'noopener,noreferrer'), ['social', 'profile'])}
        </Command.Group>

        <Command.Group heading="Preferences">
          {item(reduced ? 'turn motion back on' : 'reduce motion', reduced ? 'Turn motion back on' : 'Reduce motion', ICON.motion, toggleReducedMotion, ['animation', 'accessibility', 'toggle'], reduced ? 'On' : 'Off')}
          {item(theme === 'dark' ? 'switch to light theme' : 'switch to dusk theme', theme === 'dark' ? 'Switch to light' : 'Switch to dusk', ICON.theme, toggleTheme, ['dark', 'light', 'mode', 'appearance', 'toggle'], theme === 'dark' ? 'Dusk' : 'Light')}
          {spellsSupported &&
            item(
              spells.listening ? 'stop listening for spells' : 'cast a spell voice lumos nox',
              spells.listening ? 'Stop listening for spells' : 'Cast a spell (say Lumos or Nox)',
              ICON.mic,
              toggleSpells,
              ['voice', 'microphone', 'speech', 'harry potter', 'lights'],
              spells.listening ? 'On' : 'Off',
            )}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
