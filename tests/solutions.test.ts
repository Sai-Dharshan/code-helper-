/**
 * Runs every approach's JavaScript snippet against solutions/cases/<slug>.json,
 * the same cases pytest uses for the Python solutions (see solution_loader.py
 * for the file format: args/returns kinds, inplace, compare, design ops).
 */
import { describe, expect, it } from 'vitest';
import { buildProblems } from '../src/lib/problemCore';
import type { FullProblem } from '../src/lib/schema';
import { ListNode, TreeNode, _Node, fromJs, toJs } from './structures';

interface Case {
  name?: string;
  args: unknown[];
  expected: unknown;
  ops?: string[];
}
interface CaseFile {
  method?: string;
  class?: string;
  args?: string[];
  returns?: string;
  inplace?: number;
  compare?: 'exact' | 'unordered' | 'unordered-nested' | 'approx' | 'one-of';
  cases: Case[];
}

const caseFiles = import.meta.glob('../solutions/cases/*.json', { eager: true, import: 'default' }) as Record<string, CaseFile>;
const casesBySlug = new Map(Object.entries(caseFiles).map(([p, d]) => [p.split('/').pop()!.replace(/\.json$/, ''), d]));

function compile(code: string, name: string): any {
  // the snippet runs with LeetCode's predefined node classes in scope
  const fn = new Function('ListNode', 'TreeNode', '_Node', 'Node', `${code}\nreturn ${name};`)(ListNode, TreeNode, _Node, _Node);
  if (typeof fn !== 'function') throw new Error(`snippet does not define ${name}`);
  return fn;
}

const sortJson = (xs: unknown[]) => xs.map((x) => JSON.stringify(x)).sort();
function check(actual: unknown, expected: unknown, mode: CaseFile['compare'], label: string) {
  if (mode === 'one-of') expect((expected as unknown[]).map((e) => JSON.stringify(e)), label).toContain(JSON.stringify(actual));
  else if (mode === 'approx') expect(Math.abs((actual as number) - (expected as number)), label).toBeLessThan(1e-5);
  else if (mode === 'unordered') expect(sortJson(actual as unknown[]), label).toEqual(sortJson(expected as unknown[]));
  else if (mode === 'unordered-nested') {
    const norm = (xs: number[][]) => xs.map((x) => JSON.stringify([...x].sort((a, b) => a - b))).sort();
    expect(norm(actual as number[][]), label).toEqual(norm(expected as number[][]));
  } else expect(actual, label).toEqual(expected);
}

function runCase(spec: CaseFile, code: string, c: Case) {
  if (c.ops) {
    const Cls = compile(code, spec.class!);
    const args = structuredClone(c.args) as unknown[][];
    const obj = new Cls(...args[0]);
    const out: unknown[] = [null];
    c.ops.slice(1).forEach((op, i) => out.push(fromJs(undefined, obj[op](...args[i + 1]))));
    expect(out, c.name).toEqual(c.expected);
    return;
  }
  const fn = compile(code, spec.method!);
  const kinds = spec.args ?? [];
  const args = (structuredClone(c.args) as unknown[]).map((a, i) => toJs(kinds[i], a));
  const out = fn(...args);
  const actual = spec.inplace !== undefined ? fromJs(kinds[spec.inplace], args[spec.inplace]) : fromJs(spec.returns, out);
  check(actual, c.expected, spec.compare, c.name ?? '');
}

// the app lazy-loads content; the tests load every file eagerly
const contentModules = import.meta.glob('../src/content/problems/*.ts', { eager: true, import: 'default' });
const pythonModules = import.meta.glob('../solutions/python/*.py', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
const built = buildProblems(
  Object.entries(contentModules).map(([file, data]) => ({ file, data })),
  Object.fromEntries(Object.entries(pythonModules).map(([p, src]) => [p.split('/').pop()!.replace(/\.py$/, ''), src])),
);
const full = built.problems.filter((p): p is FullProblem => !p.isStub);

describe('JavaScript solutions', () => {
  it('loads every problem file without errors', () => {
    expect(built.errors).toEqual([]);
    expect(full.length).toBeGreaterThan(0);
  });

  for (const p of full) {
    const spec = casesBySlug.get(p.slug);
    describe(p.slug, () => {
      if (!spec || JSON.stringify(spec).includes('TODO')) {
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
        it(`${a.id} passes ${spec.cases.length} cases`, () => {
          for (const c of spec.cases) runCase(spec, hint.code.javascript, c);
        });
      }
    });
  }
});
