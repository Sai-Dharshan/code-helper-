/**
 * Complexity helpers.
 *  - formatComplexity: 'O(n^2)' → 'O(n²)', 'O(m*n)' → 'O(m·n)', 'sqrt(n)' → '√n'
 *  - complexityRank:   string → 1..5 filled bar segments (5 = best)
 *
 * Rank table (spec): O(1), O(log n) → 5 · O(n) → 4 · O(n log n) → 3 · O(n²) → 2 · worse → 1.
 * Fallbacks: O(√n) → 4, product of distinct variables such as O(m·n) → 3,
 * anything unparseable → 3. Content can override with `rank` on the complexity.
 */

export type Rank = 1 | 2 | 3 | 4 | 5;

const SUPERSCRIPT: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  n: 'ⁿ', m: 'ᵐ', k: 'ᵏ',
};
const FROM_SUPERSCRIPT: Record<string, string> = Object.fromEntries(
  Object.entries(SUPERSCRIPT).map(([plain, sup]) => [sup, plain]),
);

export function formatComplexity(value: string): string {
  return value
    .replace(/\^(?:\(([0-9a-zA-Z]+)\)|([0-9a-zA-Z]+))/g, (whole, inParens?: string, bare?: string) => {
      const chars = [...(inParens ?? bare ?? '')].map((c) => SUPERSCRIPT[c.toLowerCase()]);
      return chars.every(Boolean) ? chars.join('') : whole;
    })
    .replace(/\s*[*×]\s*/g, '·')
    .replace(/sqrt\(\s*([^)]+?)\s*\)/gi, '√$1');
}

/** Lower-case, ASCII-only, without the O( ) wrapper or spaces. */
function normalize(value: string): string {
  let v = [...value].map((c) => (FROM_SUPERSCRIPT[c] ? `^${FROM_SUPERSCRIPT[c]}` : c)).join('');
  v = v.toLowerCase().replace(/√/g, 'sqrt').replace(/[·×]/g, '*').replace(/\s+/g, '');
  const wrapped = v.match(/^[oθ]\((.*)\)$/);
  return wrapped ? wrapped[1] : v;
}

interface TermInfo {
  degree: number;
  vars: Set<string>;
  log: boolean;
}

function analyzeTerm(term: string): TermInfo {
  let t = term;
  let log = false;
  t = t.replace(/log\d*\(?[a-z0-9]*\)?/g, () => {
    log = true;
    return '';
  });
  let degree = 0;
  const vars = new Set<string>();
  t = t.replace(/sqrt\(?([a-z]+)\)?/g, (_, v: string) => {
    degree += 0.5;
    vars.add(v);
    return '';
  });
  for (const m of t.matchAll(/([a-z]+)(?:\^(\d+))?/g)) {
    degree += m[2] ? Number(m[2]) : 1;
    vars.add(m[1]);
  }
  return { degree, vars, log };
}

export function complexityRank(value: string, override?: number): Rank {
  if (override && override >= 1 && override <= 5) return override as Rank;
  const v = normalize(value);
  if (!v) return 3;
  // factorial or exponential: 2^n, k^n, n!, e^n, n^n
  if (/!|\^\(?[a-z]|exp/.test(v)) return 1;
  if (!/^[a-z0-9^*+()]*$/.test(v)) return 3;

  // split on top-level '+' (O(n + m), O(n log n + k))
  const terms = v.split('+').filter(Boolean).map(analyzeTerm);
  if (terms.length === 0) return 3;
  const worst = terms.reduce((a, b) =>
    b.degree > a.degree || (b.degree === a.degree && b.log && !a.log) ? b : a,
  );

  const { degree, log, vars } = worst;
  if (degree === 0) return 5; // O(1), O(26), O(log n)
  if (degree < 1) return 4; // O(√n)
  if (degree === 1) return log ? 3 : 4;
  if (degree === 2) {
    if (log) return 2;
    return vars.size > 1 ? 3 : 2; // O(m·n) vs O(n²)
  }
  if (degree < 3) return 2;
  return 1;
}
