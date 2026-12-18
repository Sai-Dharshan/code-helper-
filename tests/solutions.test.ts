/**
 * Runs every approach's JavaScript snippet against solutions/cases/<slug>.json,
 * the same cases pytest uses for the Python solutions.
 *
 * cases file: { "method": "candy", "compare"?: "unordered",
 *               "cases": [{ "name": "example 1", "args": [[1,0,2]], "expected": 5 }] }
 */
import { describe, expect, it } from 'vitest';
import { PROBLEMS, isFull } from '../src/lib/loadProblems';

interface CaseFile {
  method: string;
  compare?: 'exact' | 'unordered';
  cases: { name?: string; args: unknown[]; expected: unknown }[];
}

const caseFiles = import.meta.glob('../solutions/cases/*.json', { eager: true, import: 'default' }) as Record<
  string,
  CaseFile
>;
const casesBySlug = new Map(
  Object.entries(caseFiles).map(([p, data]) => [p.split('/').pop()!.replace(/\.json$/, ''), data]),
);

function compile(code: string, method: string): (...args: unknown[]) => unknown {
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  const fn = new Function(`${code}\nreturn ${method};`)() as unknown;
  if (typeof fn !== 'function') throw new Error(`snippet does not define ${method}`);
  return fn as (...args: unknown[]) => unknown;
}

const normalize = (v: unknown, mode: CaseFile['compare']) =>
  mode === 'unordered' && Array.isArray(v) ? [...v].map((x) => JSON.stringify(x)).sort() : v;

const full = PROBLEMS.filter(isFull);

describe('JavaScript solutions', () => {
  it('found at least one complete problem', () => {
    expect(full.length).toBeGreaterThan(0);
  });

  for (const p of full) {
    const cases = casesBySlug.get(p.slug);
    describe(p.slug, () => {
      if (!cases || JSON.stringify(cases).includes('TODO')) {
        it.todo('cases not written yet');
        return;
      }
      for (const a of p.approaches) {
        const hint = a.hints.find((h) => h.kind === 'code');
        if (!hint || hint.kind !== 'code') continue;
        if (/\bTODO\b/.test(hint.code.javascript)) {
          it.todo(`${a.id}: JavaScript not written yet`);
          continue;
        }
        it(`${a.id} passes ${cases.cases.length} cases`, () => {
          const fn = compile(hint.code.javascript, cases.method);
          for (const c of cases.cases) {
            const args = structuredClone(c.args);
            expect(normalize(fn(...args), cases.compare), c.name).toEqual(normalize(c.expected, cases.compare));
          }
        });
      }
    });
  }
});
