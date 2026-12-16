import { spellsSupported, toggleSpells, useSpells } from '../hooks/useSpells';
import { toggleTheme, useTheme } from '../hooks/useTheme';
import { useEffect, useRef, useState } from 'react';
import { Puppy } from './Puppy';
import styles from './Studio.module.css';

/** VS Code-ish editor lines: [indent, [width, colour]...] */
const CODE: [number, [number, string][]][] = [
  [0, [[10, '#c792ea'], [14, '#82aaff'], [6, '#89ddff']]],
  [4, [[8, '#c792ea'], [18, '#c3e88d']]],
  [4, [[12, '#82aaff'], [10, '#f78c6c'], [5, '#89ddff']]],
  [8, [[16, '#c3e88d'], [8, '#ffcb6b']]],
  [8, [[10, '#c792ea'], [20, '#82aaff']]],
  [4, [[6, '#89ddff']]],
  [0, []],
  [0, [[10, '#c792ea'], [12, '#ffcb6b'], [14, '#c3e88d']]],
  [4, [[18, '#82aaff'], [8, '#f78c6c']]],
  [0, [[6, '#89ddff']]],
];

function Editor() {
  return (
    <g>
      {/* title/tab bar, activity bar, sidebar */}
      <rect x="123" y="211" width="118" height="7" fill="#262236" />
      <rect x="146" y="211" width="30" height="7" fill="#1e1b2b" />
      <rect x="150" y="214" width="16" height="1.6" rx="0.8" fill="#8d86a6" />
      <rect x="123" y="218" width="7" height="63" fill="#2b2740" />
      {[222, 230, 238].map((y) => (
        <rect key={y} x="124.8" y={y} width="3.4" height="3.4" rx="0.8" fill="#8a83a0" />
      ))}
      <rect x="130" y="218" width="22" height="63" fill="#231f33" />
      {[223, 229, 235, 241, 247].map((y, i) => (
        <rect key={y} x={133 + (i % 2) * 3} y={y} width={14 - (i % 3) * 2} height="1.8" rx="0.9" fill="#6d6788" />
      ))}
      {/* code */}
      {CODE.map(([indent, segs], row) => {
        const y = 222 + row * 5.6;
        let x = 162 + indent;
        return (
          <g key={row}>
            <rect x="155" y={y} width="3" height="1.8" rx="0.9" fill="#4b4560" />
            {segs.map(([w, c], i) => {
              const r = <rect key={i} x={x} y={y} width={w} height="1.8" rx="0.9" fill={c} />;
              x += w + 2.2;
              return r;
            })}
          </g>
        );
      })}
      <rect className={styles.cursor} x="178" y={222 + 6 * 5.6 - 0.6} width="1.2" height="3.2" fill="#dfe0f5" />
      {/* status bar */}
      <rect x="123" y="281" width="118" height="4" fill="#7a5fc0" />
    </g>
  );
}

export function Studio() {
  const theme = useTheme();
  const dark = theme === 'dark';
  const spells = useSpells();
  const [heartId, setHeartId] = useState<number | null>(null);
  const [petting, setPetting] = useState(false);
  const petTimer = useRef<number>();
  const puppyHit = useRef<HTMLButtonElement>(null);
  useEffect(() => () => window.clearTimeout(petTimer.current), []);
  const pet = () => {
    setHeartId(Date.now());
    setPetting(true);
    window.clearTimeout(petTimer.current);
    petTimer.current = window.setTimeout(() => setPetting(false), 3200);
  };
  const puppyAwake = dark || petting;

  return (
    <div className={styles.wrap}>
      <div className={styles.art}>
      <svg
        className={styles.svg}
        viewBox="0 0 600 470"
        role="img"
        aria-labelledby="studio-title"
      >
        <title id="studio-title">
          Illustration: Rakshitha at an easel, brush in hand, with a desk behind holding a laptop full of code, a plant, a mug and a lamp.
        </title>
        <defs>
          <radialGradient id="st-glow" cx="120" cy="208" r="150" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffe2a6" stopOpacity="0.85" />
            <stop offset="0.35" stopColor="#ffd98f" stopOpacity="0.32" />
            <stop offset="1" stopColor="#ffd98f" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="st-cone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe6b0" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ffd98f" stopOpacity="0.05" />
          </linearGradient>
          <radialGradient id="st-screen" cx="182" cy="248" r="90" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#9f8cff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#9f8cff" stopOpacity="0" />
          </radialGradient>
          <clipPath id="st-canvas">
            <rect x="488" y="150" width="92" height="116" rx="2" />
          </clipPath>
        </defs>

        {/* ---------- room ---------- */}
        <path
          className={styles.blob}
          d="M70 150C90 70 220 30 320 50S540 60 560 170 560 400 430 428 120 450 70 360 50 220 70 150Z"
        />

        {/* window: sun by day, moon and stars at dusk */}
        <rect className={styles.sky} x="70" y="66" width="112" height="96" rx="6" />
        <circle className={styles.sun} cx="150" cy="98" r="13" />
        <g className={styles.night}>
          <path d="M152 86a14 14 0 1 0 12 20 11 11 0 1 1-12-20z" fill="#f4e7c8" />
          <circle cx="96" cy="88" r="1.6" fill="#fff" />
          <circle cx="118" cy="120" r="1.2" fill="#fff" />
          <circle cx="88" cy="138" r="1.4" fill="#fff" />
          <circle cx="170" cy="140" r="1.1" fill="#fff" />
        </g>
        <rect x="70" y="66" width="112" height="96" rx="6" fill="none" className={styles.frame} strokeWidth="5" />
        <path d="M126 66v96M70 114h112" className={styles.frame} strokeWidth="3" />

        {/* small framed painting on the wall */}
        <rect x="232" y="80" width="64" height="48" rx="2" className={styles.wood} />
        <rect x="237" y="85" width="54" height="38" fill="#eceefb" />
        <path d="M237 112c10-8 18-8 27-2s18 4 27-4v17h-54z" fill="#b9bbec" />
        <path d="M237 117c12-6 20-4 28 0s16 2 26-4v10h-54z" fill="#7f83dc" />
        <circle cx="276" cy="97" r="5" fill="#f2c66d" />

        {/* rug + desk */}
        <ellipse className={styles.rug} cx="400" cy="448" rx="170" ry="13" />
        <rect x="42" y="306" width="9" height="138" rx="2" className={styles.woodDark} />
        <rect x="300" y="306" width="9" height="138" rx="2" className={styles.woodDark} />
        <rect x="58" y="308" width="94" height="42" rx="3" className={styles.wood} />
        <rect x="58" y="308" width="94" height="42" rx="3" fill="none" className={styles.edge} />
        <circle cx="105" cy="329" r="2.6" className={styles.woodDark} />
        <rect x="30" y="296" width="290" height="13" rx="3" className={styles.wood} />
        <rect x="30" y="305" width="290" height="4" rx="2" className={styles.woodDark} />

        {/* screen glow on the desk */}
        <ellipse cx="182" cy="296" rx="80" ry="8" fill="url(#st-screen)" />

        {/* mug + steam */}
        <path d="M88 278h20v14a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6z" className={styles.mug} />
        <path d="M108 282a5 5 0 0 1 0 10" fill="none" className={styles.mugStroke} strokeWidth="3" />
        <path className={styles.steam} d="M94 272c-4-6 4-9 0-16" />
        <path className={`${styles.steam} ${styles.steam2}`} d="M101 272c-4-6 4-9 0-16" />

        {/* laptop */}
        <rect x="118" y="206" width="128" height="84" rx="6" fill="#2a2433" />
        <rect x="123" y="211" width="118" height="74" rx="2" fill="#1e1b2b" />
        <Editor />
        <path d="M106 298h152l-8-9H114z" fill="#cfc7da" />
        <path d="M168 298h28l-2-3h-24z" fill="#b3aac2" />

        {/* plant */}
        <g className={styles.sway}>
          <path d="M284 270c-14-20-22-40-18-58 14 14 22 36 18 58z" fill="#7d9b76" />
          <path d="M284 270c10-22 22-36 38-40-6 18-20 32-38 40z" fill="#6a8a67" />
          <path d="M284 270c-4-26 2-48 14-62 4 22-2 44-14 62z" fill="#93b08a" />
          <path d="M284 270c-12-10-28-14-40-10 10 10 26 14 40 10z" fill="#6a8a67" />
        </g>
        <path d="M266 270h36l-5 28h-26z" className={styles.pot} />
        <rect x="263" y="266" width="42" height="7" rx="2" className={styles.potRim} />

        {/* lamp: the bulb lights at dusk */}
        <g className={styles.light}>
          <circle cx="120" cy="208" r="150" fill="url(#st-glow)" />
          <path d="M100 206h40l64 92H46z" fill="url(#st-cone)" />
        </g>
        <ellipse cx="62" cy="296" rx="20" ry="5" className={styles.lamp} />
        <path d="M62 294l12-76 42-30" fill="none" className={styles.lampStroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="74" cy="218" r="4" className={styles.lamp} />
        <ellipse className={styles.bulb} cx="120" cy="206" rx="10" ry="6" />
        <path d="M100 176q18-12 34 2l8 26q-22 9-44 0z" className={styles.lamp} />

        {/* pixel golden retriever, napping under the desk */}
        <Puppy awake={puppyAwake} heartId={heartId} hitRef={puppyHit} />

        {/* ---------- stool ---------- */}
        <path d="M330 338l-8 104M408 338l8 104" className={styles.woodDarkStroke} strokeWidth="6" strokeLinecap="round" />
        <rect x="316" y="252" width="10" height="84" rx="5" className={styles.woodDark} />
        <rect x="318" y="327" width="100" height="12" rx="6" className={styles.woodDark} />

        {/* ---------- her ---------- */}
        {/* hair, back layer */}
        <path
          className={styles.hair}
          d="M356 158C334 166 326 190 332 210C336 222 328 232 332 244C336 256 330 264 340 270C350 274 356 266 364 270C374 272 380 262 378 250L392 170Z"
        />
        {/* legs */}
        <path d="M358 316l80-2c10 0 14 10 12 20l-4 6-86 2z" className={styles.pants} />
        <path d="M424 330h26l2 100h-22z" className={styles.pants} />
        <path d="M428 428h28c12 0 18 8 14 14h-42z" className={styles.shoe} />
        {/* neck + sweatshirt */}
        <rect x="376" y="206" width="14" height="26" rx="5" className={styles.skinShade} />
        <path d="M346 332c-4-32-2-70 14-92 8-8 32-12 44-4 14 12 16 46 14 96z" className={styles.sweater} />
        <rect x="346" y="320" width="72" height="12" rx="5" className={styles.gold} />
        <rect x="346" y="324.5" width="72" height="3" className={styles.sweaterShade} />
        <path d="M375 233c5 7 13 7 18 0" fill="none" className={styles.goldStroke} strokeWidth="4" strokeLinecap="round" />
        {/* lightning bolt */}
        <path d="M404 258l-10 18h8l-6 16 16-22h-8l6-12z" className={styles.bolt} />

        {/* back arm with palette */}
        <path d="M370 250c-8 30 2 50 34 54" fill="none" className={styles.sweaterShadeStroke} strokeWidth="17" strokeLinecap="round" />
        <path d="M402 296c8-12 38-12 46-2 6 10-4 20-18 16-6 6-26 2-28-14z" className={styles.palette} />
        <circle cx="414" cy="292" r="3.6" fill="#4a4ab8" />
        <circle cx="425" cy="289" r="3.4" fill="#b9bbec" />
        <circle cx="436" cy="292" r="3.2" fill="#a3a6e6" />
        <circle cx="440" cy="301" r="3" fill="#7d9b76" />
        <circle cx="399" cy="303.5" r="8.5" className={styles.gold} />
        <circle cx="408" cy="304" r="7.5" className={styles.skin} />

        {/* front arm, brush raised to the canvas */}
        <g className={styles.brushArm}>
          <path d="M398 244l34 22 26-34" fill="none" className={styles.sweaterStroke} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M452 242l38-46" className={styles.woodStroke} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M484 203l6-7" stroke="#cfc7da" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M490 196q4-6 3-9-6 2-7 7z" fill="#4a4ab8" />
          <circle cx="455" cy="236" r="8.5" className={styles.gold} />
          <circle cx="461" cy="228" r="8" className={styles.skin} />
        </g>

        {/* head */}
        <ellipse cx="384" cy="186" rx="26.5" ry="32" className={styles.skin} />
        <ellipse cx="359" cy="192" rx="5" ry="7" className={styles.skinShade} />
        <path d="M412 184q7 6 1 10" fill="none" className={styles.skinShadeStroke} strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="390" cy="197" rx="4.5" ry="2.6" fill="#e48f84" opacity="0.4" />
        <ellipse cx="411" cy="196" rx="3.5" ry="2.4" fill="#e48f84" opacity="0.4" />
        <g className={styles.eyes}>
          <ellipse cx="393" cy="185" rx="2.2" ry="3" fill="#2a1d1a" />
          <ellipse cx="407" cy="185" rx="2" ry="2.8" fill="#2a1d1a" />
        </g>
        <path d="M387 175q5-3 10-1M403 174q4-2 8 0" fill="none" stroke="#3b2620" strokeWidth="2" strokeLinecap="round" />
        {/* glasses */}
        <g fill="none" stroke="#3a2a2a" strokeWidth="2">
          <circle cx="393" cy="185" r="8" />
          <circle cx="408" cy="185" r="7" />
          <path d="M401 184h-1M385 184l-24 5" strokeLinecap="round" />
        </g>
        <path d="M398 201q6 5 11 0" fill="none" stroke="#8a4a3a" strokeWidth="2" strokeLinecap="round" />
        {/* hair, front: wavy, open, falling past the shoulder */}
        <path
          className={styles.hair}
          d="M352 186C348 156 372 146 392 150C410 152 420 164 416 176C404 168 392 166 382 172C376 166 366 170 362 180C358 192 364 204 358 214C352 224 362 234 356 246C352 254 358 262 352 268C344 260 342 250 346 240C350 228 342 218 346 206C348 198 350 192 352 186Z"
        />
        <path d="M384 160q12-4 24 6M362 176q2-10 12-14M340 214q6 8 0 16M338 246q6 8 0 14" fill="none" className={styles.hairLight} strokeWidth="2" strokeLinecap="round" />

        {/* ---------- easel ---------- */}
        <path d="M528 132l2 314" className={styles.woodDarkStroke} strokeWidth="5" strokeLinecap="round" />
        <path d="M528 132l-42 310M528 132l44 310" className={styles.woodStroke} strokeWidth="6" strokeLinecap="round" />
        <rect x="488" y="150" width="92" height="116" rx="2" fill="#fcfcff" stroke="#d6d8ef" strokeWidth="2" />
        <g clipPath="url(#st-canvas)">
          <rect x="488" y="150" width="92" height="116" fill="#e4e6f8" />
          <circle cx="556" cy="180" r="11" fill="#f2c66d" />
          <path d="M488 222c18-14 30-14 46-4s30 6 46-6v54h-92z" fill="#b9bbec" />
          <path d="M488 240c16-8 30-6 44 2s28 6 48-4v28h-92z" fill="#7f83dc" />
          <path d="M488 254c20-6 34-2 48 4s26 2 44-4v12h-92z" fill="#4a4ab8" opacity="0.75" />
          <path className={styles.fresh} d="M494 198c12-8 22 2 34-4s20-4 30 0" />
        </g>
        <rect x="480" y="266" width="108" height="7" rx="2" className={styles.woodDark} />

        {/* floating paint specks */}
        <g className={styles.specks}>
          <circle cx="210" cy="40" r="5" fill="#b9bbec" />
          <circle cx="560" cy="110" r="4" fill="#a3a6e6" />
          <circle cx="40" cy="250" r="3.5" fill="#7f83dc" />
          <circle cx="470" cy="60" r="3" fill="#4a4ab8" opacity="0.6" />
        </g>
      </svg>

      {/* The lamp is a real switch */}
      <button
        type="button"
        className={styles.lampSwitch}
        onClick={toggleTheme}
        aria-label={dark ? 'Turn the lamp off (switch to light theme)' : 'Turn the lamp on (switch to dusk theme)'}
        title={dark ? 'Lights off' : 'Lights on'}
      />

      {/* Petting the puppy */}
      <button ref={puppyHit} type="button" className={styles.puppySpot} onClick={pet} aria-label="Pet the puppy" title="Pet the puppy" />

      {/* Spell flash by the lamp */}
      {spells.cast && (
        <span key={spells.cast.id} className={styles.flash} data-spell={spells.cast.spell} aria-hidden="true">
          {spells.cast.spell}!
        </span>
      )}

      </div>

      {spellsSupported && (
        <div className={styles.voice}>
          <button type="button" className={styles.mic} onClick={toggleSpells} aria-pressed={spells.listening}>
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <rect x="5.5" y="1.5" width="5" height="8.5" rx="2.5" />
              <path d="M3 7.5a5 5 0 0010 0M8 12.5v2" />
            </svg>
            Cast a spell
          </button>
          <span className={styles.voiceHint}>
            {spells.listening ? <>Say <em>“Lumos”</em> or <em>“Nox”</em></> : 'Voice: Lumos turns the lamp on, Nox turns it off'}
          </span>
        </div>
      )}
      <p className="visually-hidden" role="status" aria-live="polite">
        {heartId ? (puppyAwake ? 'The puppy wags its tail happily.' : '') : ''}
      </p>
      <p className="visually-hidden" role="status" aria-live="polite">
        {spells.message}
      </p>
    </div>
  );
}
