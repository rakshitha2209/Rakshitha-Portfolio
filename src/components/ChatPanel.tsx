import { AnimatePresence, m } from 'motion/react';
import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react';
import { site } from '../data/site';
import { copyEmail, useCopyEmailState } from '../hooks/useCopyEmail';
import { useModalBackground } from '../hooks/useModalBackground';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { reply, starterSuggestions, type BotAction, type BotContext } from '../lib/chatbot';
import { goToSection } from '../lib/navigate';
import './ChatPanel.css';

type Message = { id: number; from: 'me' | 'bot'; text: string; actions?: BotAction[] };
type Props = { open: boolean; onClose: () => void };

const ease = [0.22, 1, 0.36, 1] as const;
const greeting: Message = {
  id: 0,
  from: 'bot',
  text: `Hi, I'm ${site.firstName}, or at least a small scripted version of me. Ask about my work, my stack, my paintings, or try a quick sum.`,
};

/** Make email addresses in a reply clickable */
function Linkified({ text }: { text: string }) {
  const parts = text.split(/([\w.+-]+@[\w-]+\.[\w.]+)/g);
  return (
    <>
      {parts.map((p, i) =>
        /@/.test(p) && i % 2 === 1 ? (
          <a key={i} href={`mailto:${p}`}>
            {p}
          </a>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

function useIsSmall() {
  const [small, setSmall] = useState(() => matchMedia('(max-width: 640px)').matches);
  useEffect(() => {
    const mq = matchMedia('(max-width: 640px)');
    const on = () => setSmall(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return small;
}

export default function ChatPanel({ open, onClose }: Props) {
  const [messages, setMessages] = useState<Message[]>([greeting]);
  const [suggestions, setSuggestions] = useState<string[]>(starterSuggestions);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const ctx = useRef<BotContext>({ fallbacks: 0 });
  const nextId = useRef(1);
  const timer = useRef<number>();
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const small = useIsSmall();
  const copy = useCopyEmailState();

  // Full-screen on phones, so treat it as modal there; a side panel elsewhere
  useModalBackground(open && small);

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  }, [open]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Keep the newest message in view (jump straight there when reopening)
  const wasOpen = useRef(false);
  useEffect(() => {
    const el = logRef.current;
    if (!el) return;
    const justOpened = open && !wasOpen.current;
    wasOpen.current = open;
    el.scrollTo({ top: el.scrollHeight, behavior: reduced || justOpened ? 'auto' : 'smooth' });
  }, [messages, typing, reduced, open]);

  const close = () => {
    onClose();
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('#chat-launcher button')?.focus());
  };

  const send = (text: string) => {
    const t = text.trim();
    if (!t || typing) return;
    setMessages((ms) => [...ms, { id: nextId.current++, from: 'me', text: t }]);
    setDraft('');
    setTyping(true);
    const r = reply(t, ctx.current);
    const delay = reduced ? 120 : 420 + Math.min(r.text.length * 6, 700);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setMessages((ms) => [...ms, { id: nextId.current++, from: 'bot', text: r.text, actions: r.actions }]);
      setSuggestions(r.suggestions ?? []);
    }, delay);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
    inputRef.current?.focus();
  };

  const reset = () => {
    window.clearTimeout(timer.current);
    setTyping(false);
    setMessages([greeting]);
    setSuggestions(starterSuggestions);
    ctx.current = { fallbacks: 0 };
    inputRef.current?.focus();
  };

  const runAction = (a: BotAction) => {
    if (a.kind === 'copy-email') copyEmail();
    else if (a.kind === 'section') {
      if (small) onClose();
      window.setTimeout(() => goToSection(a.id), small ? 60 : 0);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <m.section
          id="chat-panel"
          className="chat"
          role="dialog"
          aria-modal={small}
          aria-labelledby="chat-title"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              close();
            }
          }}
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ duration: 0.4, ease }}
        >
          <header className="chat-head">
            <span className="chat-avatar" aria-hidden="true">
              {site.firstName[0]}
            </span>
            <div className="chat-titles">
              <h2 id="chat-title" className="chat-title">
                Ask {site.firstName}
              </h2>
              <p className="chat-sub">Scripted assistant · replies instantly</p>
            </div>
            <button type="button" className="chat-icon-btn" onClick={reset} aria-label="Start a new conversation" title="New conversation">
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M2.5 8a5.5 5.5 0 109.4-3.9M12.5 1.5v3h-3" />
              </svg>
            </button>
            <button type="button" className="chat-icon-btn" onClick={close} aria-label="Close chat">
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M3.5 3.5l9 9m0-9l-9 9" />
              </svg>
            </button>
          </header>

          <div ref={logRef} className="chat-log" role="log" aria-live="polite" aria-label="Conversation">
            {messages.map((msg) => (
              <m.div
                key={msg.id}
                className="chat-msg"
                data-from={msg.from}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease }}
              >
                <p className="chat-bubble">
                  <span className="visually-hidden">{msg.from === 'me' ? 'You: ' : `${site.firstName}: `}</span>
                  <Linkified text={msg.text} />
                </p>
                {msg.actions && (
                  <div className="chat-actions">
                    {msg.actions.map((a) =>
                      a.kind === 'link' ? (
                        <a
                          key={a.label}
                          className="chat-action"
                          href={a.href}
                          download={a.download || undefined}
                          target={a.external ? '_blank' : undefined}
                          rel={a.external ? 'noopener noreferrer' : undefined}
                        >
                          {a.label}
                          {a.external && <span className="visually-hidden"> (opens in a new tab)</span>}
                          <span aria-hidden="true">{a.external ? ' ↗' : ' ↓'}</span>
                        </a>
                      ) : (
                        <button key={a.label} type="button" className="chat-action" onClick={() => runAction(a)}>
                          {a.kind === 'copy-email' && copy === 'copied' ? 'Copied ✓' : a.label}
                          {a.kind === 'section' && <span aria-hidden="true"> →</span>}
                        </button>
                      ),
                    )}
                  </div>
                )}
              </m.div>
            ))}
            {typing && (
              <div className="chat-msg" data-from="bot">
                <p className="chat-bubble chat-typing">
                  <span className="visually-hidden">Typing…</span>
                  <span aria-hidden="true" />
                  <span aria-hidden="true" />
                  <span aria-hidden="true" />
                </p>
              </div>
            )}
          </div>

          {suggestions.length > 0 && !typing && (
            <div className="chat-suggest" role="group" aria-label="Suggested questions">
              {suggestions.map((s) => (
                <button key={s} type="button" className="chat-chip" onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}

          <form className="chat-form" onSubmit={onSubmit}>
            <label htmlFor="chat-input" className="visually-hidden">
              Your message
            </label>
            <input
              ref={inputRef}
              id="chat-input"
              className="chat-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about my work, or say hi…"
              autoComplete="off"
              enterKeyHint="send"
              maxLength={300}
            />
            <button type="submit" className="chat-send" aria-label="Send" disabled={!draft.trim() || typing}>
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M8 13V3m0 0L4 7m4-4l4 4" />
              </svg>
            </button>
          </form>
          <p className="visually-hidden" role="status" aria-live="polite">
            {copy === 'copied' ? 'Email address copied to clipboard.' : ''}
          </p>
        </m.section>
      )}
    </AnimatePresence>
  );
}
