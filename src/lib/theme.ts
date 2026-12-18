import type { Difficulty, TipKind } from './schema';

/** Approach colours by slot: 1 rose, 2 emerald, 3 sky, 4 amber, 5 violet. */
export const APPROACH_COLORS = ['#F43F5E', '#10B981', '#0EA5E9', '#F59E0B', '#8B5CF6'] as const;

export function approachColor(index: number): string {
  return APPROACH_COLORS[((index % APPROACH_COLORS.length) + APPROACH_COLORS.length) % APPROACH_COLORS.length];
}

/** Hex colour with alpha, e.g. withAlpha('#F43F5E', 0.12). */
export function withAlpha(hex: string, alpha: number): string {
  const a = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${a}`;
}

export const DIFFICULTY_CLASSES: Record<Difficulty, string> = {
  Easy: 'border-emerald-300 bg-emerald-50 text-emerald-700',
  Medium: 'border-amber-300 bg-amber-50 text-amber-700',
  Hard: 'border-rose-300 bg-rose-50 text-rose-600',
};

export const DIFFICULTY_DOT: Record<Difficulty, string> = {
  Easy: 'bg-emerald-500',
  Medium: 'bg-amber-500',
  Hard: 'bg-rose-500',
};

/** Badge styling by keyword: picks are green, space/complexity badges blue. */
export function badgeClasses(badge: string): string {
  const b = badge.toUpperCase();
  if (b.includes('PICK') || b.includes('RECOMMENDED')) return 'bg-emerald-50 text-emerald-700';
  if (b.includes('SPACE') || b.includes('O(') || b.includes('FAST')) return 'bg-sky-50 text-sky-700';
  if (b.includes('SIMPLE') || b.includes('EASY')) return 'bg-amber-50 text-amber-700';
  return 'bg-stone-100 text-stone-600';
}

export const TIP_STYLE: Record<TipKind, { ring: string; label: string }> = {
  prefer: { ring: 'bg-emerald-50 text-emerald-600', label: 'Prefer' },
  optimize: { ring: 'bg-sky-50 text-sky-500', label: 'Optimize' },
  avoid: { ring: 'bg-rose-50 text-rose-500', label: 'Avoid' },
  watch: { ring: 'bg-amber-50 text-amber-500', label: 'Watch' },
};
