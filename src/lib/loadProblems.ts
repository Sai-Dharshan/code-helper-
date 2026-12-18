import { TOPICS, type Topic } from '../content/topics';
import { buildProblems, type ProblemModule } from './problemCore';
import type { Difficulty, FullProblem, Problem } from './schema';

/**
 * Auto-discovers problems: dropping a file into src/content/problems/
 * registers it. No index file to edit.
 */
const problemModules = import.meta.glob('../content/problems/*.ts', { eager: true, import: 'default' });
const pythonModules = import.meta.glob('../../solutions/python/*.py', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const modules: ProblemModule[] = Object.entries(problemModules).map(([file, data]) => ({ file, data }));
const pythonSources = Object.fromEntries(
  Object.entries(pythonModules).map(([path, src]) => [path.split('/').pop()!.replace(/\.py$/, ''), src]),
);

const result = buildProblems(modules, pythonSources);
if (result.errors.length) {
  const message = `Invalid problem content (run \`npm run validate\`):\n  - ${result.errors.join('\n  - ')}`;
  if (import.meta.env.DEV) throw new Error(message);
  console.error(message);
}

export const PROBLEMS: readonly Problem[] = result.problems;
const BY_SLUG = new Map(PROBLEMS.map((p) => [p.slug, p]));

export function getProblem(slug: string | undefined): Problem | undefined {
  return slug ? BY_SLUG.get(slug) : undefined;
}

export function isFull(p: Problem): p is FullProblem {
  return !p.isStub;
}

export function neighbours(slug: string): { prev?: Problem; next?: Problem } {
  const i = PROBLEMS.findIndex((p) => p.slug === slug);
  if (i < 0) return {};
  return { prev: PROBLEMS[i - 1], next: PROBLEMS[i + 1] };
}

export function totalHints(p: Problem): number {
  return p.isStub ? 0 : p.approaches.reduce((n, a) => n + a.hints.length, 0);
}

/** Other problems ranked by number of shared topics, then sheet order. */
export function relatedProblems(p: Problem, limit = 4): Problem[] {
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

export function topicStats(problems: readonly Problem[] = PROBLEMS): TopicStats[] {
  return TOPICS.map((topic) => {
    const list = problems.filter((p) => p.topics.includes(topic.id));
    const byDifficulty: Record<Difficulty, number> = { Easy: 0, Medium: 0, Hard: 0 };
    list.forEach((p) => byDifficulty[p.difficulty]++);
    return { topic, count: list.length, byDifficulty, slugs: list.map((p) => p.slug) };
  });
}

/** Topics with at least one problem, in registry order. */
export const ACTIVE_TOPICS: readonly TopicStats[] = topicStats().filter((t) => t.count > 0);
