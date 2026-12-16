import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import styles from './Puppy.module.css';

/**
 * A pixel-art golden retriever puppy for the studio scene.
 * Sprites are tiny character grids; each run of same-coloured pixels becomes one <rect>.
 * While awake it wanders the floor. Position is written straight to the DOM each
 * frame (no React re-render); React only re-renders when the pose/leg frame changes.
 */
const COLORS: Record<string, string> = {
  o: '#d9a441', // coat
  s: '#b07c2c', // shade
  l: '#f1d496', // muzzle, chest, paws
  e: '#a86e24', // floppy ear
  k: '#2a1d1a', // eyes, nose
  c: '#8e1b22', // red collar
  g: '#f0c75e', // gold tag
  t: '#e07a7a', // tongue
  w: '#ffffff', // eye shine
  z: '#a97b50', // sleepy z
  h: '#d9708f', // heart
};

// Lying, head up, tongue out (resting between walks)
const AWAKE = [
  '................oooo....',
  '...............oooooo...',
  '..............eeoooooo..',
  '..............eeokwoooo.',
  '..............eeookooolk',
  '...............eolllllll',
  '.......oooooooocgclllt..',
  '......ooooooooooclll....',
  '.....ooooooooooooooo....',
  '.....sooooooooosooo.....',
  '.....ssoooooooosllllll..',
  '......sss......slllll...',
];

// Head resting on paws, eyes shut
const ASLEEP = [
  '........................',
  '........................',
  '........................',
  '................oooo....',
  '...............oooooo...',
  '..............eeoooooo..',
  '.......ooooooeeeokkooool',
  '......oooooooeeeooollllk',
  '.....ooooooooocgclllll..',
  '..s..soooooooooooooo....',
  '..so.ssoooooooosllllll..',
  '...ssosss......slllll...',
];

// Standing / trotting: two leg frames
const STAND_TOP = [
  '................oooo....',
  '...............oooooo...',
  '..............eeoooooo..',
  '..............eeokwoooo.',
  '..............eeookooolk',
  '...............eolllllll',
  '....ooooooooooocgclllt..',
  '...ooooooooooooocll.....',
  '...ooooooooooooooo......',
  '...sooooooooooosoo......',
];
const LEGS_APART = ['...ss....oo.ss....oo....', '...ll....ll.ll....ll....'];
const LEGS_TOGETHER = ['.....ss.oo....ss.oo.....', '.....ll.ll....ll.ll.....'];
const WALK_A = [...STAND_TOP, ...LEGS_APART];
const WALK_B = [...STAND_TOP, ...LEGS_TOGETHER];

const TAIL_UP = ['s...', 'so..', '.so.', '..so'];
const TAIL_DOWN = ['..so', '.so.', 'so..', 's...'];
const Z = ['zzzzz', '...z.', '..z..', '.z...', 'zzzzz'];
const HEART = ['hh.hh', 'hhhhh', 'hhhhh', '.hhh.', '..h..'];

const PX = 3;
const Y = 406; // top of the sprite, so paws sit on the floor
const WIDTH = 81; // sprite width in scene units (tail + 24 columns)
const MIN_X = 55; // just inside the left desk leg
const MAX_X = 395; // short of her shoe
const FEET_X = 335; // sitting by her stool
const SPEED = 34; // scene units per second

function Pixels({ grid, x, y, px }: { grid: string[]; x: number; y: number; px: number }) {
  const rects: JSX.Element[] = [];
  grid.forEach((row, r) => {
    let c = 0;
    while (c < row.length) {
      const ch = row[c];
      if (ch === '.') {
        c++;
        continue;
      }
      let end = c;
      while (row[end + 1] === ch) end++;
      rects.push(<rect key={`${r}-${c}`} x={x + c * px} y={y + r * px} width={(end - c + 1) * px} height={px} fill={COLORS[ch]} />);
      c = end + 1;
    }
  });
  return <>{rects}</>;
}

function Tail({ x }: { x: number }) {
  return (
    <>
      <g className={styles.tailA}>
        <Pixels grid={TAIL_UP} x={x} y={3 * PX} px={PX} />
      </g>
      <g className={styles.tailB}>
        <Pixels grid={TAIL_DOWN} x={x} y={5 * PX} px={PX} />
      </g>
    </>
  );
}

type Props = {
  awake: boolean;
  heartId: number | null;
  /** the HTML "Pet the puppy" button, kept over the puppy as it moves */
  hitRef?: RefObject<HTMLElement>;
};

/** Drawn inside the studio <svg> (600 × 470 scene units). */
export function Puppy({ awake, heartId, hitRef }: Props) {
  const reduced = useReducedMotion();
  const groupRef = useRef<SVGGElement>(null);
  const brain = useRef({ x: 150, target: 150, mode: 'rest' as 'rest' | 'walk', restUntil: 0 });
  const [dir, setDir] = useState<1 | -1>(1);
  const [walking, setWalking] = useState(false);
  const [step, setStep] = useState(0);

  const place = () => {
    const { x } = brain.current;
    groupRef.current?.setAttribute('transform', `translate(${x.toFixed(1)} ${Y})`);
    if (hitRef?.current) hitRef.current.style.left = `${((x + 14) / 600) * 100}%`;
  };

  useLayoutEffect(place);

  // The wander loop: rest a while, trot somewhere, turn, repeat. Only while awake and on screen.
  useEffect(() => {
    const b = brain.current;
    b.mode = 'rest';
    setWalking(false);
    if (!awake || reduced) return;

    let raf = 0;
    let last = performance.now();
    let lastStep = 0;
    let onScreen = true;
    b.restUntil = last + 1400; // a beat to wake up first

    const svg = groupRef.current?.ownerSVGElement;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    if (svg) io.observe(svg);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (onScreen && !document.hidden) {
        if (b.mode === 'rest' && now > b.restUntil) {
          b.target = Math.random() < 0.3 ? FEET_X + Math.random() * 25 : MIN_X + Math.random() * (MAX_X - MIN_X);
          if (Math.abs(b.target - b.x) > 24) {
            b.mode = 'walk';
            setWalking(true);
            setDir(b.target > b.x ? 1 : -1);
          } else {
            b.restUntil = now + 1500;
          }
        } else if (b.mode === 'walk') {
          const d = b.target - b.x;
          const stride = SPEED * dt;
          if (Math.abs(d) <= stride) {
            b.x = b.target;
            b.mode = 'rest';
            b.restUntil = now + 2200 + Math.random() * 3500;
            setWalking(false);
          } else {
            b.x += Math.sign(d) * stride;
          }
          if (now - lastStep > 170) {
            lastStep = now;
            setStep((s) => s ^ 1);
          }
          place();
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [awake, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  const flip = dir < 0 ? `translate(${WIDTH} 0) scale(-1 1)` : undefined;

  return (
    <g ref={groupRef} className={styles.puppy} data-awake={awake || undefined} data-walking={walking || undefined} shapeRendering="crispEdges">
      <ellipse cx={WIDTH / 2 + 4} cy={37} rx="32" ry="4" className={styles.shadow} />

      <g transform={flip}>
        {!awake ? (
          <g className={styles.breathe}>
            <Pixels grid={ASLEEP} x={3 * PX} y={0} px={PX} />
          </g>
        ) : walking ? (
          <g>
            <Tail x={3 * PX} />
            <Pixels grid={step ? WALK_B : WALK_A} x={3 * PX} y={0} px={PX} />
          </g>
        ) : (
          <g className={styles.hop} key={heartId ?? 'awake'}>
            <Tail x={6 * PX} />
            <Pixels grid={AWAKE} x={3 * PX} y={0} px={PX} />
          </g>
        )}
      </g>

      {!awake && (
        <>
          <g className={styles.z1}>
            <Pixels grid={Z} x={dir < 0 ? 4 : 66} y={-4} px={2} />
          </g>
          <g className={styles.z2}>
            <Pixels grid={Z} x={dir < 0 ? -6 : 76} y={-14} px={1.6} />
          </g>
        </>
      )}

      {heartId !== null && (
        <g key={heartId} className={styles.heart}>
          <Pixels grid={HEART} x={dir < 0 ? 8 : 60} y={-14} px={2.4} />
        </g>
      )}
    </g>
  );
}
