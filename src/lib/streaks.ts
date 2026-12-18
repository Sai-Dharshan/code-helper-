import type { Difficulty } from './constants';

/** Points for problems marked solved on this site. */
export const POINTS: Record<Difficulty, number> = { Easy: 10, Medium: 20, Hard: 40 };

export function points(solved: readonly { difficulty: Difficulty }[]): number {
  return solved.reduce((sum, p) => sum + POINTS[p.difficulty], 0);
}

/** Local calendar date as YYYY-MM-DD (the key of the activity log). */
export function dayKey(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const DAY = 86_400_000;
const toTime = (key: string) => Date.UTC(+key.slice(0, 4), +key.slice(5, 7) - 1, +key.slice(8, 10));

/**
 * Current and longest runs of consecutive active days.
 * The current streak stays alive through today until midnight: activity
 * yesterday but not yet today still counts.
 */
export function streaks(activity: Record<string, number>, today: Date = new Date()): { current: number; max: number } {
  const days = Object.keys(activity)
    .filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && activity[k] > 0)
    .map(toTime)
    .sort((a, b) => a - b);
  if (!days.length) return { current: 0, max: 0 };

  let max = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    run = days[i] - days[i - 1] === DAY ? run + 1 : 1;
    max = Math.max(max, run);
  }

  const active = new Set(days);
  const t = toTime(dayKey(today));
  let cursor = active.has(t) ? t : active.has(t - DAY) ? t - DAY : null;
  let current = 0;
  while (cursor !== null && active.has(cursor)) {
    current++;
    cursor -= DAY;
  }
  return { current, max };
}
