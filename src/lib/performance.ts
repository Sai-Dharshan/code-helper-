/**
 * The five axes of the dashboard's Performance Overview radar. Each score is
 * 0–100 and comes from real data: the connected platform profiles plus what
 * you did on this site. An axis with no data at all is `null` (drawn at 0,
 * muted). Every formula is documented on its axis and unit-tested.
 */
import type { Difficulty } from './constants';
import type { CodeChefProfile, CodeforcesProfile, LeetCodeProfile } from './platforms/types';
import { dayKey } from './streaks';

export type AxisId = 'accuracy' | 'speed' | 'coverage' | 'difficulty' | 'consistency';

export interface Axis {
  id: AxisId;
  label: string;
  /** What the axis measures, in one line (tooltip). */
  help: string;
  /** How the number is computed (tooltip). */
  formula: string;
}

/** Topics solved in, for a full Coverage score. */
export const COVERAGE_TARGET = 25;
/** Days looked back for Consistency. */
export const CONSISTENCY_WINDOW = 30;
/** Contest rating → 0 at the low end, 100 at the high end, per platform. */
export const RATING_SCALES = {
  leetcode: [1200, 2400],
  codeforces: [800, 2400],
  codechef: [1000, 2500],
} as const;

export const AXES: readonly Axis[] = [
  {
    id: 'accuracy',
    label: 'Accuracy',
    help: 'How often your submissions are accepted.',
    formula: 'Accepted ÷ all submissions on LeetCode and Codeforces, weighted by problems solved on each.',
  },
  {
    id: 'speed',
    label: 'Speed',
    help: 'How you do in timed contests, where solving fast is what earns rating.',
    formula: 'Your best contest rating, scaled: LeetCode 1200–2400, Codeforces 800–2400, CodeChef 1000–2500 map to 0–100.',
  },
  {
    id: 'coverage',
    label: 'Coverage',
    help: 'How many different topics you have solved problems in.',
    formula: `Distinct topics with a solved problem (LeetCode tags, Codeforces tags, this site's topics) out of ${COVERAGE_TARGET}.`,
  },
  {
    id: 'difficulty',
    label: 'Difficulty',
    help: 'How much of your solving is Medium and Hard.',
    formula: '(½ × Medium + 1 × Hard) ÷ all solved, across LeetCode, Codeforces (by problem rating) and this site.',
  },
  {
    id: 'consistency',
    label: 'Consistency',
    help: `How many of the last ${CONSISTENCY_WINDOW} days you practised.`,
    formula: `Days with a submission on any platform or activity on this site, out of the last ${CONSISTENCY_WINDOW}.`,
  },
];

export interface PerformanceInput {
  leetcode?: LeetCodeProfile;
  codechef?: CodeChefProfile;
  codeforces?: CodeforcesProfile;
  site: {
    /** Problems marked solved on this site. */
    solved: readonly { difficulty: Difficulty; topics: readonly string[] }[];
    /** Local day (YYYY-MM-DD) → activity count. */
    activity: Readonly<Record<string, number>>;
  };
  today: Date;
}

export interface AxisScore {
  /** 0–100, or null when there is no data for this axis. */
  value: number | null;
  /** The numbers behind the score, for the tooltip. */
  detail: string;
}

export type Performance = Record<AxisId, AxisScore>;

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const pct = (r: number) => `${Math.round(r * 100)}%`;

export function accuracy(input: PerformanceInput): AxisScore {
  const sources = [
    { name: 'LeetCode', rate: input.leetcode?.stats.acceptanceRate ?? null, weight: input.leetcode?.stats.solved ?? 0 },
    { name: 'Codeforces', rate: input.codeforces?.stats.acceptanceRate ?? null, weight: input.codeforces?.stats.solved ?? 0 },
  ].filter((s): s is { name: string; rate: number; weight: number } => s.rate !== null);
  if (!sources.length) return { value: null, detail: 'No submission data yet. Connect LeetCode or Codeforces.' };
  const totalWeight = sources.reduce((sum, s) => sum + Math.max(1, s.weight), 0);
  const rate = sources.reduce((sum, s) => sum + s.rate * Math.max(1, s.weight), 0) / totalWeight;
  return { value: clamp(rate * 100), detail: `${pct(rate)} accepted (${sources.map((s) => `${s.name} ${pct(s.rate)}`).join(', ')})` };
}

export function scaleRating(platform: keyof typeof RATING_SCALES, rating: number): number {
  const [lo, hi] = RATING_SCALES[platform];
  return clamp(((rating - lo) / (hi - lo)) * 100);
}

export function speed(input: PerformanceInput): AxisScore {
  const ratings = [
    { platform: 'leetcode' as const, name: 'LeetCode', rating: input.leetcode?.stats.contestRating ?? null },
    { platform: 'codeforces' as const, name: 'Codeforces', rating: input.codeforces?.stats.rating ?? null },
    { platform: 'codechef' as const, name: 'CodeChef', rating: input.codechef?.stats.rating ?? null },
  ]
    .filter((r): r is typeof r & { rating: number } => r.rating !== null)
    .map((r) => ({ ...r, score: scaleRating(r.platform, r.rating) }));
  if (!ratings.length) return { value: null, detail: 'No contest rating yet.' };
  const best = ratings.reduce((a, b) => (b.score > a.score ? b : a));
  return { value: best.score, detail: `Best: ${best.name} rating ${best.rating}` };
}

/** Compare topic names loosely: "Hash Table" = "hash-table", "&" = "and". */
export function normaliseTopic(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function coverage(input: PerformanceInput): AxisScore {
  const hasData = !!input.leetcode || !!input.codeforces || input.site.solved.length > 0;
  if (!hasData) return { value: null, detail: 'Solve a problem here or connect an account.' };
  const topics = new Set<string>();
  for (const t of input.leetcode?.stats.tags ?? []) if (t.solved > 0) topics.add(normaliseTopic(t.tag));
  for (const t of input.codeforces?.stats.tags ?? []) if (t.solved > 0) topics.add(normaliseTopic(t.tag));
  for (const p of input.site.solved) for (const t of p.topics) topics.add(normaliseTopic(t));
  topics.delete('');
  return { value: clamp((topics.size / COVERAGE_TARGET) * 100), detail: `${topics.size} topic${topics.size === 1 ? '' : 's'} of ${COVERAGE_TARGET}` };
}

export function difficulty(input: PerformanceInput): AxisScore {
  let easy = 0;
  let medium = 0;
  let hard = 0;
  for (const split of [input.leetcode?.stats.solvedByDifficulty, input.codeforces?.stats.solvedByDifficulty]) {
    if (!split) continue;
    easy += split.easy;
    medium += split.medium;
    hard += split.hard;
  }
  for (const p of input.site.solved) {
    if (p.difficulty === 'Easy') easy++;
    else if (p.difficulty === 'Medium') medium++;
    else hard++;
  }
  const total = easy + medium + hard;
  if (!total) return { value: null, detail: 'No solved problems yet.' };
  return { value: clamp((100 * (0.5 * medium + hard)) / total), detail: `${easy} easy · ${medium} medium · ${hard} hard` };
}

export function consistency(input: PerformanceInput): AxisScore {
  const sources = [input.site.activity, input.leetcode?.calendar, input.codeforces?.calendar, input.codechef?.calendar].filter(
    (c): c is Readonly<Record<string, number>> => !!c,
  );
  const anything = sources.some((c) => Object.values(c).some((n) => n > 0));
  if (!anything) return { value: null, detail: 'No activity yet.' };
  let active = 0;
  for (let i = 0; i < CONSISTENCY_WINDOW; i++) {
    const day = new Date(input.today);
    day.setDate(day.getDate() - i);
    const key = dayKey(day);
    if (sources.some((c) => (c[key] ?? 0) > 0)) active++;
  }
  return { value: clamp((active / CONSISTENCY_WINDOW) * 100), detail: `Active ${active} of the last ${CONSISTENCY_WINDOW} days` };
}

export function computePerformance(input: PerformanceInput): Performance {
  return {
    accuracy: accuracy(input),
    speed: speed(input),
    coverage: coverage(input),
    difficulty: difficulty(input),
    consistency: consistency(input),
  };
}

/** True when no axis has any data (the chart shows its "connect an account" note). */
export const isEmpty = (p: Performance) => AXES.every((a) => p[a.id].value === null);
