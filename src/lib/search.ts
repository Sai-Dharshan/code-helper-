import { TOPICS, getTopic, type Topic } from '../content/topics';
import type { ProgressState } from './progress';
import { DIFFICULTIES, type Difficulty } from './constants';
import type { ProblemSummary } from './schema';

/* ------------------------------------------------------------------ */
/*  Fuzzy matching                                                     */
/* ------------------------------------------------------------------ */

/**
 * Case-insensitive fuzzy score. Substring matches score highest (earlier is
 * better); otherwise all characters must appear in order within a compact
 * window. Returns 0 for no match.
 */
export function fuzzyScore(query: string, text: string): number {
  const q = query.toLowerCase().trim();
  const t = text.toLowerCase();
  if (!q) return 1;
  const idx = t.indexOf(q);
  if (idx >= 0) return 100 - Math.min(idx, 50) + (idx === 0 || /\W/.test(t[idx - 1]) ? 20 : 0);
  if (/^\d+$/.test(q)) return 0; // numbers must match as substrings
  let ti = 0;
  let first = -1;
  for (const ch of q) {
    ti = t.indexOf(ch, ti);
    if (ti < 0) return 0;
    if (first < 0) first = ti;
    ti++;
  }
  const span = ti - first;
  return span <= q.length * 3 ? 20 - Math.min(span - q.length, 15) : 0;
}

function searchFields(p: ProblemSummary): string[] {
  return [p.title, String(p.leetcodeNumber ?? ''), ...p.topics.map((t) => getTopic(t).label)];
}

/** Every whitespace-separated token must match some field. */
export function searchScore(p: ProblemSummary, query: string): number {
  const tokens = query.trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return 1;
  const fields = searchFields(p);
  let total = 0;
  for (const tok of tokens) {
    const best = Math.max(...fields.map((f) => fuzzyScore(tok.replace(/^#/, ''), f)));
    if (best <= 0) return 0;
    total += best;
  }
  return total;
}

/* ------------------------------------------------------------------ */
/*  Filters (mirrored in the URL query string)                         */
/* ------------------------------------------------------------------ */

export const STATUSES = ['all', 'solved', 'unsolved', 'bookmarked'] as const;
export type Status = (typeof STATUSES)[number];
export const SORTS = ['order', 'difficulty', 'title', 'lc'] as const;
export type Sort = (typeof SORTS)[number];

export interface ListFilters {
  q: string;
  topics: string[];
  topicMatch: 'any' | 'all';
  difficulties: Difficulty[];
  status: Status;
  sort: Sort;
  group: boolean;
}

export const DEFAULT_FILTERS: ListFilters = {
  q: '',
  topics: [],
  topicMatch: 'any',
  difficulties: [],
  status: 'all',
  sort: 'order',
  group: false,
};

const list = (v: string | null) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);

export function parseFilters(sp: URLSearchParams): ListFilters {
  const status = sp.get('status') as Status | null;
  const sort = sp.get('sort') as Sort | null;
  return {
    q: sp.get('q') ?? '',
    topics: list(sp.get('topics')),
    topicMatch: sp.get('match') === 'all' ? 'all' : 'any',
    difficulties: list(sp.get('difficulty'))
      .map((d) => DIFFICULTIES.find((x) => x.toLowerCase() === d.toLowerCase()))
      .filter((d): d is Difficulty => !!d),
    status: status && STATUSES.includes(status) ? status : 'all',
    sort: sort && SORTS.includes(sort) ? sort : 'order',
    group: sp.get('group') === 'topic',
  };
}

/** Only non-default values are written, so the clean URL stays clean. */
export function filtersToParams(f: ListFilters): URLSearchParams {
  const sp = new URLSearchParams();
  if (f.q) sp.set('q', f.q);
  if (f.topics.length) sp.set('topics', f.topics.join(','));
  if (f.topicMatch === 'all') sp.set('match', 'all');
  if (f.difficulties.length) sp.set('difficulty', f.difficulties.map((d) => d.toLowerCase()).join(','));
  if (f.status !== 'all') sp.set('status', f.status);
  if (f.sort !== 'order') sp.set('sort', f.sort);
  if (f.group) sp.set('group', 'topic');
  return sp;
}

export function hasActiveFilters(f: ListFilters): boolean {
  return filtersToParams({ ...f, sort: 'order', group: false }).toString() !== '';
}

const DIFF_RANK: Record<Difficulty, number> = { Easy: 0, Medium: 1, Hard: 2 };

export function applyFilters(
  problems: readonly ProblemSummary[],
  f: ListFilters,
  progress: Pick<ProgressState, 'solved' | 'bookmarks'>,
): ProblemSummary[] {
  const scored = problems
    .filter((p) => {
      if (f.topics.length) {
        const ok = f.topicMatch === 'all'
          ? f.topics.every((t) => p.topics.includes(t))
          : f.topics.some((t) => p.topics.includes(t));
        if (!ok) return false;
      }
      if (f.difficulties.length && !f.difficulties.includes(p.difficulty)) return false;
      if (f.status === 'solved' && !progress.solved[p.slug]) return false;
      if (f.status === 'unsolved' && progress.solved[p.slug]) return false;
      if (f.status === 'bookmarked' && !progress.bookmarks[p.slug]) return false;
      return true;
    })
    .map((p) => ({ p, score: searchScore(p, f.q) }))
    .filter((x) => x.score > 0);

  const cmp: Record<Sort, (a: ProblemSummary, b: ProblemSummary) => number> = {
    order: (a, b) => a.order - b.order,
    difficulty: (a, b) => DIFF_RANK[a.difficulty] - DIFF_RANK[b.difficulty] || a.order - b.order,
    title: (a, b) => a.title.localeCompare(b.title),
    lc: (a, b) => (a.leetcodeNumber ?? Infinity) - (b.leetcodeNumber ?? Infinity),
  };
  return scored.sort((a, b) => cmp[f.sort](a.p, b.p)).map((x) => x.p);
}

export interface TopicGroup {
  topic: Topic;
  problems: ProblemSummary[];
}

/** One section per primary topic, in registry order; empty groups dropped. */
export function groupByPrimaryTopic(problems: readonly ProblemSummary[]): TopicGroup[] {
  return TOPICS.map((topic) => ({ topic, problems: problems.filter((p) => p.primaryTopic === topic.id) })).filter(
    (g) => g.problems.length > 0,
  );
}

/** Count of problems per topic within a list (for chip counts). */
export function topicCounts(problems: readonly ProblemSummary[]): Map<string, number> {
  const m = new Map<string, number>();
  problems.forEach((p) => p.topics.forEach((t) => m.set(t, (m.get(t) ?? 0) + 1)));
  return m;
}
