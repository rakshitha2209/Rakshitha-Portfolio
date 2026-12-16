import { useCallback, useEffect, useRef, useState } from 'react';
import styles from './PaintCanvas.module.css';

/* ---------- palette & brushes ---------- */
const PAPER = '#fbf7f0';
const COLOURS = [
  { name: 'Espresso', value: '#3e2617' },
  { name: 'Mocha', value: '#6b4228' },
  { name: 'Caramel', value: '#a97b50' },
  { name: 'Cappuccino', value: '#d2b48f' },
  { name: 'Cinnamon', value: '#b5653a' },
  { name: 'Sage', value: '#7d9b76' },
  { name: 'Gold', value: '#e8b631' },
  { name: 'Ink', value: '#2b1e16' },
];
const BRUSHES = [
  { id: 'paint', label: 'Paint', alpha: 0.92, scale: 1 },
  { id: 'wash', label: 'Wash', alpha: 0.4, scale: 2.4 },
  { id: 'eraser', label: 'Eraser', alpha: 1, scale: 1.6 },
] as const;
const SIZES = [
  { id: 's', label: 'Small', px: 6 },
  { id: 'm', label: 'Medium', px: 14 },
  { id: 'l', label: 'Large', px: 30 },
] as const;

type BrushId = (typeof BRUSHES)[number]['id'];
type SizeId = (typeof SIZES)[number]['id'];
/** A stroke is just its settings plus a flat [x, y, x, y…] list; undo replays these instead of storing bitmaps. */
type Stroke = { color: string; width: number; alpha: number; pts: number[] } | { clear: true };

/* ---------- drawing ---------- */
function drawStroke(ctx: CanvasRenderingContext2D, s: Extract<Stroke, { pts: number[] }>) {
  const p = s.pts;
  if (p.length < 2) return;
  ctx.save();
  ctx.globalAlpha = s.alpha;
  ctx.strokeStyle = ctx.fillStyle = s.color;
  ctx.lineWidth = s.width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (p.length === 2) {
    ctx.beginPath();
    ctx.arc(p[0], p[1], s.width / 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Smooth the line through the midpoints between samples
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length - 2; i += 2) {
      ctx.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
    }
    ctx.lineTo(p[p.length - 2], p[p.length - 1]);
    ctx.stroke();
  }
  ctx.restore();
}

function useCanvasSize() {
  // Fixed internal resolution (CSS scales it), so resizing never loses the painting
  const [size] = useState(() => (matchMedia('(max-width: 560px)').matches ? { w: 900, h: 1125 } : { w: 1200, h: 900 }));
  return size;
}

export default function PaintCanvas() {
  const { w, h } = useCanvasSize();
  const mainRef = useRef<HTMLCanvasElement>(null);
  const liveRef = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const current = useRef<Extract<Stroke, { pts: number[] }> | null>(null);
  const frame = useRef(0);
  const cursor = useRef({ x: w / 2, y: h / 2, show: false });

  const [colour, setColour] = useState(COLOURS[0].value);
  const [brush, setBrush] = useState<BrushId>('paint');
  const [size, setSize] = useState<SizeId>('m');
  const [count, setCount] = useState(0); // re-render for Undo's disabled state
  const [status, setStatus] = useState('');
  const [penDown, setPenDown] = useState(false);
  // Latest tool choices, readable from callbacks without re-creating them
  const opts = useRef({ colour, brush, size });
  opts.current = { colour, brush, size };

  const ctx = (c: HTMLCanvasElement | null) => c?.getContext('2d') ?? null;

  /** Repaint the main canvas from the stroke list (only on undo / clear) */
  const redraw = useCallback(() => {
    const c = ctx(mainRef.current);
    if (!c) return;
    c.fillStyle = PAPER;
    c.fillRect(0, 0, w, h);
    const list = strokes.current;
    let start = 0;
    for (let i = list.length - 1; i >= 0; i--) if ('clear' in list[i]) { start = i + 1; break; }
    for (let i = start; i < list.length; i++) {
      const s = list[i];
      if (!('clear' in s)) drawStroke(c, s);
    }
  }, [w, h]);

  useEffect(redraw, [redraw]);

  /** Live layer: the stroke in progress (so translucent washes stay even) + keyboard cursor */
  const paintLive = useCallback(() => {
    frame.current = 0;
    const c = ctx(liveRef.current);
    if (!c) return;
    c.clearRect(0, 0, w, h);
    if (current.current) drawStroke(c, current.current);
    const k = cursor.current;
    if (k.show) {
      c.save();
      c.strokeStyle = '#6b4228';
      c.lineWidth = 3;
      c.setLineDash([6, 6]);
      c.beginPath();
      c.arc(k.x, k.y, Math.max(10, settings().width / 2 + 4), 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
  }, [w, h]);

  const schedule = () => {
    if (!frame.current) frame.current = requestAnimationFrame(paintLive);
  };

  function settings() {
    const o = opts.current;
    const b = BRUSHES.find((x) => x.id === o.brush)!;
    const s = SIZES.find((x) => x.id === o.size)!;
    return { color: o.brush === 'eraser' ? PAPER : o.colour, width: s.px * b.scale, alpha: b.alpha };
  }

  const begin = (x: number, y: number) => {
    current.current = { ...settings(), pts: [x, y] };
    schedule();
  };
  const extend = (x: number, y: number) => {
    const s = current.current;
    if (!s) return;
    const n = s.pts.length;
    // skip near-duplicate samples
    if (Math.abs(s.pts[n - 2] - x) + Math.abs(s.pts[n - 1] - y) < 1.5) return;
    s.pts.push(x, y);
    schedule();
  };
  const end = () => {
    const s = current.current;
    if (!s) return;
    current.current = null;
    const c = ctx(mainRef.current);
    if (c) drawStroke(c, s);
    strokes.current.push(s);
    setCount(strokes.current.length);
    schedule();
  };

  /* ---------- pointer (mouse, touch, pen) ---------- */
  const toCanvas = (e: { clientX: number; clientY: number }) => {
    const r = liveRef.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h] as const;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    begin(...toCanvas(e));
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!current.current || penDown) return;
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    for (const ev of events) extend(...toCanvas(ev));
  };
  const onPointerUp = () => {
    if (!penDown) end();
  };

  /* ---------- keyboard painting ---------- */
  const onKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    const step = e.shiftKey ? 60 : 20;
    const k = cursor.current;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key]) {
      e.preventDefault();
      k.x = Math.min(w, Math.max(0, k.x + moves[e.key][0]));
      k.y = Math.min(h, Math.max(0, k.y + moves[e.key][1]));
      if (penDown) extend(k.x, k.y);
      schedule();
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (penDown) {
        end();
        setPenDown(false);
        setStatus('Brush lifted.');
      } else {
        begin(k.x, k.y);
        setPenDown(true);
        setStatus('Brush down. Use the arrow keys to paint, Space to lift.');
      }
    }
  };

  /* ---------- actions ---------- */
  const undo = () => {
    if (!strokes.current.length) return;
    const last = strokes.current.pop()!;
    setCount(strokes.current.length);
    redraw();
    setStatus('clear' in last ? 'Canvas restored.' : 'Undid last stroke.');
  };

  const clear = () => {
    const list = strokes.current;
    if (!list.length || 'clear' in list[list.length - 1]) return;
    list.push({ clear: true });
    setCount(list.length);
    redraw();
    setStatus('Canvas cleared. Undo brings it back.');
  };

  const save = () => {
    mainRef.current?.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], 'my-painting-for-rakshitha.png', { type: 'image/png' });
      const touch = matchMedia('(pointer: coarse)').matches;
      if (touch && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'My painting' });
          setStatus('Shared.');
          return;
        } catch {
          /* cancelled: fall through to download */
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus('Saved as a PNG.');
    }, 'image/png');
  };

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const hasInk = count > 0;

  return (
    <div className={styles.wrap}>
      <div className={styles.frame} style={{ aspectRatio: `${w} / ${h}` }}>
        <canvas ref={mainRef} width={w} height={h} className={styles.canvas} aria-hidden="true" />
        <canvas
          ref={liveRef}
          width={w}
          height={h}
          className={`${styles.canvas} ${styles.live}`}
          role="img"
          tabIndex={0}
          aria-label="Painting canvas. Paint with a mouse, finger or pen. With a keyboard, use the arrow keys to move the brush and Space to put it down or lift it."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          onFocus={(e) => {
            // only show the keyboard brush cursor for keyboard focus, not a mouse click
            cursor.current.show = e.currentTarget.matches(':focus-visible');
            schedule();
          }}
          onBlur={() => {
            if (penDown) {
              end();
              setPenDown(false);
            }
            cursor.current.show = false;
            schedule();
          }}
        />
        {!hasInk && <p className={styles.hint} aria-hidden="true">Start anywhere</p>}
      </div>

      <div className={styles.toolbar}>
        <fieldset className={styles.group}>
          <legend className="visually-hidden">Colour</legend>
          {COLOURS.map((c) => (
            <label key={c.value} className={styles.swatch} style={{ '--c': c.value } as React.CSSProperties} title={c.name}>
              <input type="radio" name="paint-colour" value={c.value} checked={colour === c.value} onChange={() => setColour(c.value)} />
              <span className="visually-hidden">{c.name}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className={styles.group}>
          <legend className="visually-hidden">Brush</legend>
          {BRUSHES.map((b) => (
            <label key={b.id} className={styles.pill}>
              <input type="radio" name="paint-brush" value={b.id} checked={brush === b.id} onChange={() => setBrush(b.id)} />
              <span>{b.label}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className={styles.group}>
          <legend className="visually-hidden">Brush size</legend>
          {SIZES.map((s) => (
            <label key={s.id} className={styles.size} title={s.label}>
              <input type="radio" name="paint-size" value={s.id} checked={size === s.id} onChange={() => setSize(s.id)} />
              <span className={styles.dot} style={{ width: 4 + s.px / 2.2, height: 4 + s.px / 2.2 }} aria-hidden="true" />
              <span className="visually-hidden">{s.label}</span>
            </label>
          ))}
        </fieldset>

        <div className={styles.actions}>
          <button type="button" className={styles.action} onClick={undo} disabled={!hasInk}>
            Undo
          </button>
          <button type="button" className={styles.action} onClick={clear} disabled={!hasInk}>
            Clear
          </button>
          <button type="button" className={`${styles.action} ${styles.save}`} onClick={save}>
            Save
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M8 2v9m0 0L4.5 7.5M8 11l3.5-3.5M3 14h10" />
            </svg>
          </button>
        </div>
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
