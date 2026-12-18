import summaries from 'virtual:problem-index';
import { TOPICS, type Topic } from '../content/topics';
import type { Difficulty, Problem, ProblemSummary } from './schema';

/**
 * PROBLEMS holds lightweight summaries for every problem (title, difficulty,
 * topics, counts), generated at build time from the content files by
 * scripts/problem-index-plugin.ts. The full guided content for one problem is
 * loaded on demand with `loadProblem(slug)`, so each problem is its own chunk.
 *
 * Dropping a file into src/content/problems/ still registers it automatically.
 */
export const PROBLEMS: readonly ProblemSummary[] = summaries;
const BY_SLUG = new Map(PROBLEMS.map((p) => [p.slug, p]));

const contentModules = import.meta.glob<unknown>('../content/problems/*.ts', { import: 'default' });
const pythonModules = import.meta.glob<string>('../../solutions/python/*.py', { query: '?raw', import: 'default' });
const cache = new Map<string, Promise<Problem>>();

export function getProblem(slug: string | undefined): ProblemSummary | undefined {
  return slug ? BY_SLUG.get(slug) : undefined;
}

/** Full content for one problem (cached; validated with the same schema). */
export function loadProblem(slug: string): Promise<Problem> {
  const summary = BY_SLUG.get(slug);
  if (!summary) return Promise.reject(new Error(`Unknown problem "${slug}"`));
  let pending = cache.get(slug);
  if (!pending) {
    const file = `../content/problems/${String(summary.order).padStart(3, '0')}-${slug}.ts`;
    const python = `../../solutions/python/${slug}.py`;
    pending = Promise.all([contentModules[file]?.(), pythonModules[python]?.(), import('./problemCore')]).then(([data, source, { buildProblems }]) => {
      const { problems, errors } = buildProblems([{ file, data }], source === undefined ? {} : { [slug]: source });
      if (errors.length || !problems[0]) throw new Error(errors.join('\n') || `Could not load "${slug}"`);
      return problems[0];
    });
    pending.catch(() => cache.delete(slug)); // allow a retry after a failed load
    cache.set(slug, pending);
  }
  return pending;
}

export function neighbours(slug: string): { prev?: ProblemSummary; next?: ProblemSummary } {
  const i = PROBLEMS.findIndex((p) => p.slug === slug);
  if (i < 0) return {};
  return { prev: PROBLEMS[i - 1], next: PROBLEMS[i + 1] };
}

/** Other problems ranked by number of shared topics, then sheet order. */
export function relatedProblems(p: Pick<ProblemSummary, 'slug' | 'topics' | 'primaryTopic'>, limit = 4): ProblemSummary[] {
  const mine = new Set(p.topics);
  return PROBLEMS.filter((q) => q.slug !== p.slug)
    .map((q) => ({ q, shared: q.topics.filter((t) => mine.has(t)).length + (q.primaryTopic === p.primaryTopic ? 0.5 : 0) }))
    .filter((x) => x.shared >= 1)
    .sort((a, b) => b.shared - a.shared || a.q.order - b.q.order)
    .slice(0, limit)
    .map((x) => x.q);
}

export interface TopicStats {
  topic: Topic;
  count: number;
  byDifficulty: Record<Difficulty, number>;
  slugs: string[];
}

export function topicStats(problems: readonly ProblemSummary[] = PROBLEMS): TopicStats[] {
  return TOPICS.map((topic) => {
    const list = problems.filter((p) => p.topics.includes(topic.id));
    const byDifficulty: Record<Difficulty, number> = { Easy: 0, Medium: 0, Hard: 0 };
    list.forEach((p) => byDifficulty[p.difficulty]++);
    return { topic, count: list.length, byDifficulty, slugs: list.map((p) => p.slug) };
  });
}

/** Topics with at least one problem, in registry order. */
export const ACTIVE_TOPICS: readonly TopicStats[] = topicStats().filter((t) => t.count > 0);
