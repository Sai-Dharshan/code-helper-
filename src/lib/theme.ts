import type { Difficulty, TipKind } from './schema';

/**
 * Approach colours by slot: 1 rose, 2 emerald, 3 sky, 4 amber, 5 violet.
 * CSS variables from index.css: the 500 shades in light, brighter 400s in dark.
 */
export const APPROACH_VARS = ['--approach-1', '--approach-2', '--approach-3', '--approach-4', '--approach-5'] as const;

export function approachColor(index: number): string {
  const n = APPROACH_VARS.length;
  return `rgb(var(${APPROACH_VARS[((index % n) + n) % n]}))`;
}

/**
 * The same colour with alpha. Alpha is rounded to 1/255 steps, exactly as the
 * old #RRGGBBAA hex form was, so light-theme tints are unchanged.
 */
export function withAlpha(color: string, alpha: number): string {
  const a = Math.round(Math.max(0, Math.min(1, alpha)) * 255);
  const v = color.match(/^rgb\(var\((--[\w-]+)\)\)$/);
  if (v) return `rgb(var(${v[1]}) / ${a / 255})`;
  return `${color}${a.toString(16).padStart(2, '0')}`;
}

export const DIFFICULTY_CLASSES: Record<Difficulty, string> = {
  Easy: 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  Medium: 'border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300',
  Hard: 'border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300',
};

export const DIFFICULTY_DOT: Record<Difficulty, string> = {
  Easy: 'bg-emerald-500 dark:bg-emerald-400',
  Medium: 'bg-amber-500 dark:bg-amber-400',
  Hard: 'bg-rose-500 dark:bg-rose-400',
};

/** Badge styling by keyword: picks are green, space/complexity badges blue. */
export function badgeClasses(badge: string): string {
  const b = badge.toUpperCase();
  if (b.includes('PICK') || b.includes('RECOMMENDED')) return 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
  if (b.includes('SPACE') || b.includes('O(') || b.includes('FAST')) return 'bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300';
  if (b.includes('SIMPLE') || b.includes('EASY')) return 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300';
  return 'bg-muted text-secondary';
}

export const TIP_STYLE: Record<TipKind, { ring: string; label: string }> = {
  prefer: { ring: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-300', label: 'Prefer' },
  optimize: { ring: 'bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400', label: 'Optimize' },
  avoid: { ring: 'bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400', label: 'Avoid' },
  watch: { ring: 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400', label: 'Watch' },
};
