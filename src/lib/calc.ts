/**
 * Tiny, safe arithmetic evaluator (no eval). Supports + - * / % ^, parentheses,
 * decimals, unary minus, and spoken forms like "5 plus 7" or "3 times 4".
 */

const WORDS: [RegExp, string][] = [
  [/\bmultiplied by\b/g, '*'],
  [/\bdivided by\b/g, '/'],
  [/\bto the power of\b/g, '^'],
  [/\bsquared\b/g, '^2'],
  [/\bcubed\b/g, '^3'],
  [/\bplus\b|\band\b/g, '+'],
  [/\bminus\b|\bless\b/g, '-'],
  [/\btimes\b|\bx\b|×/g, '*'],
  [/\bover\b|÷/g, '/'],
  [/\bmod(?:ulo)?\b/g, '%'],
  [/\bpercent of\b|% of\b/g, '%of'],
];

const NUMBER_WORDS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100,
};

/** Pull an arithmetic expression out of a sentence, or null if there isn't one. */
export function extractExpression(input: string): string | null {
  let s = input.toLowerCase().replace(/,(?=\d{3}\b)/g, '');
  s = s.replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|hundred)\b/g, (w) => String(NUMBER_WORDS[w]));
  for (const [re, op] of WORDS) s = s.replace(re, ` ${op} `);
  // "20 %of 50" → "20 / 100 * 50"
  s = s.replace(/(\d+(?:\.\d+)?)\s*%of\s*(\d+(?:\.\d+)?)/g, '($1 / 100 * $2)');
  const runs = s.match(/[\d.()+\-*/%^\s]+/g) ?? [];
  const candidates = runs.map((r) => r.trim()).filter((r) => /\d/.test(r) && /\d\s*[+\-*/%^]\s*[\d(-]|\)\s*[+\-*/%^]/.test(r));
  if (!candidates.length) return null;
  return candidates.sort((a, b) => b.length - a.length)[0];
}

/** Evaluate an expression; throws on anything malformed. */
export function evaluate(expr: string): number {
  const tokens = expr.match(/\d*\.?\d+|[()+\-*/%^]/g) ?? [];
  if (tokens.join('') !== expr.replace(/\s+/g, '')) throw new Error('bad input');
  let i = 0;
  const peek = () => tokens[i];
  const next = () => tokens[i++];

  // expr := term (('+'|'-') term)*
  const parseExpr = (): number => {
    let v = parseTerm();
    while (peek() === '+' || peek() === '-') v = next() === '+' ? v + parseTerm() : v - parseTerm();
    return v;
  };
  // term := power (('*'|'/'|'%') power)*
  const parseTerm = (): number => {
    let v = parsePower();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = next();
      const r = parsePower();
      if ((op === '/' || op === '%') && r === 0) throw new RangeError('divide by zero');
      v = op === '*' ? v * r : op === '/' ? v / r : v % r;
    }
    return v;
  };
  // power := unary ('^' power)?   (right-associative)
  const parsePower = (): number => {
    const base = parseUnary();
    return peek() === '^' ? (next(), Math.pow(base, parsePower())) : base;
  };
  const parseUnary = (): number => {
    if (peek() === '-') return next(), -parseUnary();
    if (peek() === '+') return next(), parseUnary();
    return parseAtom();
  };
  const parseAtom = (): number => {
    const t = next();
    if (t === '(') {
      const v = parseExpr();
      if (next() !== ')') throw new Error('missing )');
      return v;
    }
    if (t !== undefined && /^\d*\.?\d+$/.test(t)) return parseFloat(t);
    throw new Error('unexpected token');
  };

  const v = parseExpr();
  if (i !== tokens.length) throw new Error('trailing input');
  if (!Number.isFinite(v)) throw new RangeError('too big');
  return v;
}

export function formatNumber(n: number) {
  const r = Math.round(n * 1e10) / 1e10;
  return Math.abs(r) >= 1e15 ? r.toExponential(6) : r.toLocaleString('en-US', { maximumFractionDigits: 10 });
}
