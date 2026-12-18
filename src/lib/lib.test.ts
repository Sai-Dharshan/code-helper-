import { describe, expect, it } from 'vitest';
import candy from '../content/problems/063-candy';
import { complexityRank, formatComplexity } from './complexity';
import { buildProblems } from './problemCore';
import {
  __setStorageForTests,
  getProgress,
  importProgress,
  revealHints,
  revealedCount,
  toggleBookmark,
  toggleSolved,
} from './progress';
import { parsePythonRegions, toDisplay } from './pythonRegions';
import { DEFAULT_FILTERS, applyFilters, filtersToParams, fuzzyScore, groupByPrimaryTopic, parseFilters } from './search';
import type { ProblemSummary } from './schema';
import { code, dedent } from './text';

describe('complexity', () => {
  it('formats superscripts and products', () => {
    expect(formatComplexity('O(n^2)')).toBe('O(n²)');
    expect(formatComplexity('O(2^n)')).toBe('O(2ⁿ)');
    expect(formatComplexity('O(m * n)')).toBe('O(m·n)');
    expect(formatComplexity('O(sqrt(n))')).toBe('O(√n)');
    expect(formatComplexity('O(n log n)')).toBe('O(n log n)');
  });

  it.each([
    ['O(1)', 5],
    ['O(log n)', 5],
    ['O(26)', 5],
    ['O(n)', 4],
    ['O(n + m)', 4],
    ['O(√n)', 4],
    ['O(n log n)', 3],
    ['O(m·n)', 3],
    ['O(n^2)', 2],
    ['O(n²)', 2],
    ['O(n^2 log n)', 2],
    ['O(n^3)', 1],
    ['O(2^n)', 1],
    ['O(n!)', 1],
    ['O(α(n))', 3],
    ['', 3],
  ] as const)('%s ranks %i', (value, rank) => {
    expect(complexityRank(value)).toBe(rank);
  });

  it('honours an explicit override', () => {
    expect(complexityRank('O(m·n)', 4)).toBe(4);
  });
});

describe('python regions', () => {
  const src = [
    'from typing import List',
    '',
    '# @approach brute-force',
    'class Solution__BruteForce:',
    '    def f(self):',
    '        return self.__class__.__name__',
    '# @end',
    '',
    '# @approach two-pass',
    'class MinStack__TwoStacks:',
    '    pass',
    '# @end',
  ].join('\n');

  it('extracts regions and strips class suffixes', () => {
    const { regions, errors } = parsePythonRegions(src);
    expect(errors).toEqual([]);
    expect(regions.get('brute-force')).toBe('class Solution:\n    def f(self):\n        return self.__class__.__name__');
    expect(regions.get('two-pass')).toBe('class MinStack:\n    pass');
  });

  it('reports unclosed and duplicate regions', () => {
    expect(parsePythonRegions('# @approach a\nx = 1').errors).toHaveLength(1);
    expect(parsePythonRegions('# @approach a\n# @end\n# @approach a\n# @end').errors[0]).toMatch(/duplicate/);
    expect(parsePythonRegions('# @end').errors[0]).toMatch(/without a matching/);
  });

  it('leaves dunder methods alone', () => {
    expect(toDisplay('def __init__(self): pass')).toBe('def __init__(self): pass');
  });
});

describe('code tag', () => {
  it('dedents and keeps backslashes', () => {
    const out = code`
      def f():
          return '\n'
    `;
    expect(out).toBe("def f():\n    return '\\n'");
  });
  it('unescapes backticks for markdown', () => {
    expect(code`use \`x\``).toBe('use `x`');
  });
  it('dedent handles blank lines', () => {
    expect(dedent('\n    a\n\n      b\n')).toBe('a\n\n  b');
  });
});

describe('problemCore cross-checks', () => {
  const py = '# @approach brute-force\nclass A:\n    pass\n# @end\n# @approach two-pass\nclass B:\n    pass\n# @end\n# @approach slope-counting\nclass C:\n    pass\n# @end\n';

  it('accepts the gold example and fills python from the file', () => {
    const { problems, errors } = buildProblems([{ file: 'src/content/problems/063-candy.ts', data: candy }], { candy: py });
    expect(errors).toEqual([]);
    const p = problems[0];
    expect(p.isStub).toBe(false);
    if (p.isStub) return;
    const codeHint = p.approaches[0].hints.find((h) => h.kind === 'code');
    expect(codeHint && codeHint.kind === 'code' && codeHint.code.python).toBe('class A:\n    pass');
  });

  it('catches typos and structural mistakes', () => {
    const broken = {
      ...candy,
      topics: ['greedy', 'arrray'],
      approaches: candy.approaches.map((a) => ({ ...a, recommended: true })),
      comparison: { ...candy.comparison, editorsPick: { ...candy.comparison.editorsPick, approachId: 'nope' } },
    };
    const { errors, problems } = buildProblems([{ file: 'src/content/problems/007-candy.ts', data: broken }], {});
    const text = errors.join('\n');
    expect(problems).toHaveLength(0);
    expect(text).toMatch(/unknown topic "arrray"/);
    expect(text).toMatch(/exactly one approach must be recommended/);
    expect(text).toMatch(/editorsPick.approachId "nope"/);
    expect(text).toMatch(/file prefix 007 does not match order 63/);
    expect(text).toMatch(/missing solutions\/python\/candy.py/);
  });

  it('reports Zod errors with a path', () => {
    const { errors } = buildProblems([{ file: 'src/content/problems/063-candy.ts', data: { ...candy, difficulty: 'Insane' } }], {
      candy: py,
    });
    expect(errors[0]).toMatch(/difficulty/);
  });

  it('rejects inline python that drifted from the file', () => {
    const drifted = {
      ...candy,
      approaches: candy.approaches.map((a) => ({
        ...a,
        hints: a.hints.map((h) => (h.kind === 'code' ? { ...h, code: { ...h.code, python: 'class Other: pass' } } : h)),
      })),
    };
    const { errors } = buildProblems([{ file: 'src/content/problems/063-candy.ts', data: drifted }], { candy: py });
    expect(errors.join('\n')).toMatch(/code.python differs/);
  });
});

describe('search & filters', () => {
  const mk = (order: number, title: string, difficulty: ProblemSummary['difficulty'], topics: string[], lc: number): ProblemSummary => ({
    order,
    slug: title.toLowerCase().replace(/\s+/g, '-'),
    title,
    leetcodeNumber: lc,
    leetcodeUrl: '',
    difficulty,
    topics,
    primaryTopic: topics[0],
    isStub: false,
    hintCount: 0,
    approachCount: 0,
  });
  const list = [
    mk(1, 'Spiral Matrix', 'Medium', ['matrix', 'simulation', 'array'], 54),
    mk(2, 'Valid Parentheses', 'Easy', ['stack', 'string'], 20),
    mk(3, 'Candy', 'Hard', ['greedy', 'array'], 135),
    mk(4, 'Min Stack', 'Medium', ['stack', 'design'], 155),
  ];
  const progress = { solved: { candy: 1 }, bookmarks: { 'min-stack': 1 } };

  it('fuzzy matches substrings, subsequences and numbers', () => {
    expect(fuzzyScore('spiral', 'Spiral Matrix')).toBeGreaterThan(fuzzyScore('sprl', 'Spiral Matrix'));
    expect(fuzzyScore('sprl', 'Spiral Matrix')).toBeGreaterThan(0);
    expect(fuzzyScore('xyz', 'Spiral Matrix')).toBe(0);
    expect(fuzzyScore('13', '135')).toBeGreaterThan(0);
    expect(fuzzyScore('15', '135')).toBe(0);
  });

  it('searches title, LeetCode number and topic labels', () => {
    const run = (q: string) => applyFilters(list, { ...DEFAULT_FILTERS, q }, progress).map((p) => p.order);
    expect(run('candy')).toEqual([3]);
    expect(run('155')).toEqual([4]);
    expect(run('stack')).toEqual([2, 4]);
    expect(run('greedy')).toEqual([3]);
    expect(run('VALID paren')).toEqual([2]);
  });

  it('filters topics with any/all, difficulty and status', () => {
    const run = (f: Partial<typeof DEFAULT_FILTERS>) =>
      applyFilters(list, { ...DEFAULT_FILTERS, ...f }, progress).map((p) => p.order);
    expect(run({ topics: ['stack', 'array'] })).toEqual([1, 2, 3, 4]);
    expect(run({ topics: ['stack', 'design'], topicMatch: 'all' })).toEqual([4]);
    expect(run({ difficulties: ['Easy', 'Hard'] })).toEqual([2, 3]);
    expect(run({ status: 'solved' })).toEqual([3]);
    expect(run({ status: 'unsolved' })).toEqual([1, 2, 4]);
    expect(run({ status: 'bookmarked' })).toEqual([4]);
    expect(run({ sort: 'difficulty' })).toEqual([2, 1, 4, 3]);
    expect(run({ sort: 'lc' })).toEqual([2, 1, 3, 4]);
    expect(run({ sort: 'title' })).toEqual([3, 4, 1, 2]);
  });

  it('round-trips filters through the URL', () => {
    const f = { ...DEFAULT_FILTERS, q: 'mat', topics: ['matrix', 'array'], topicMatch: 'all' as const, difficulties: ['Hard' as const], status: 'solved' as const, sort: 'title' as const, group: true };
    const sp = filtersToParams(f);
    expect(sp.toString()).toBe('q=mat&topics=matrix%2Carray&match=all&difficulty=hard&status=solved&sort=title&group=topic');
    expect(parseFilters(sp)).toEqual(f);
    expect(filtersToParams(DEFAULT_FILTERS).toString()).toBe('');
    expect(parseFilters(new URLSearchParams('status=bogus&sort=nope'))).toEqual(DEFAULT_FILTERS);
  });

  it('groups by primary topic in registry order', () => {
    expect(groupByPrimaryTopic(list).map((g) => g.topic.id)).toEqual(['matrix', 'stack', 'greedy']);
  });
});

describe('progress store', () => {
  it('persists solved, bookmarks, hints and survives a reload', () => {
    const mem = new Map<string, string>();
    const kv = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    __setStorageForTests(kv);
    toggleSolved('candy');
    toggleBookmark('candy');
    revealHints('candy', 'two-pass', 2);
    revealHints('candy', 'two-pass', 1); // never lowers
    __setStorageForTests(kv); // simulate reload
    const s = getProgress();
    expect(s.solved.candy).toBeTypeOf('number');
    expect(s.bookmarks.candy).toBeTypeOf('number');
    expect(revealedCount(s, 'candy', 'two-pass', 3)).toBe(2);
    expect(revealedCount(s, 'candy', 'brute-force', 3)).toBe(1);
    toggleSolved('candy');
    expect(getProgress().solved.candy).toBeUndefined();
  });

  it('rejects invalid imports', () => {
    expect(importProgress('{"v":2}').ok).toBe(false);
    expect(importProgress('not json').ok).toBe(false);
  });
});
