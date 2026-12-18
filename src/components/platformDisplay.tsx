import { ChartColumn, ChefHat, CodeXml, type LucideIcon } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { PLATFORMS, type PlatformId } from '../lib/platforms/meta';
import type { PlatformProfile } from '../lib/platforms/types';

/** Pieces shared by the dashboard card and the connect dialog. */

const ICONS: Record<PlatformId, LucideIcon> = { leetcode: CodeXml, codechef: ChefHat, codeforces: ChartColumn };

/** The platform's icon on its tinted tile. */
export function PlatformIcon({ id, size = 'md' }: { id: PlatformId; size?: 'sm' | 'md' }) {
  const Icon = ICONS[id];
  const p = PLATFORMS[id];
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-xl ${size === 'md' ? 'h-11 w-11' : 'h-9 w-9'}`}
      style={{ backgroundColor: p.tint, color: p.color }}
      aria-hidden
    >
      <Icon size={size === 'md' ? 20 : 17} strokeWidth={2.1} />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  What each platform shows                                           */
/* ------------------------------------------------------------------ */

export interface Stat {
  label: string;
  value: number | null;
  /** Shown on hover/focus of the value. */
  tip?: string;
  /** Ratings read as plain numbers (1543), counts and ranks get separators. */
  plain?: boolean;
}

export const fmt = (n: number) => n.toLocaleString('en-US');
const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

export function statsFor(profile: PlatformProfile): [Stat, Stat, Stat] {
  switch (profile.platform) {
    case 'leetcode': {
      const s = profile.stats;
      const d = s.solvedByDifficulty;
      return [
        { label: 'Solved', value: s.solved, tip: d ? `Easy ${fmt(d.easy)} · Medium ${fmt(d.medium)} · Hard ${fmt(d.hard)}` : undefined },
        { label: 'Contest rating', value: s.contestRating, plain: true },
        { label: 'Global rank', value: s.contestGlobalRank },
      ];
    }
    case 'codechef':
      return [
        { label: 'Solved', value: profile.stats.solved },
        { label: 'Country rank', value: profile.stats.countryRank, tip: profile.stats.country ?? undefined },
        { label: 'Global rank', value: profile.stats.globalRank },
      ];
    case 'codeforces':
      return [
        { label: 'Rating', value: profile.stats.rating, plain: true },
        { label: 'Max rating', value: profile.stats.maxRating, plain: true, tip: profile.stats.maxRank ? titleCase(profile.stats.maxRank) : undefined },
        { label: 'Solved', value: profile.stats.solved },
      ];
  }
}

/** Text colours per Codeforces rank, darkened from the official ones for contrast. */
const CF_RANK_COLOR: [RegExp, string][] = [
  [/grandmaster/, 'text-red-700 dark:text-red-300'],
  [/master/, 'text-orange-700 dark:text-orange-300'],
  [/candidate/, 'text-purple-700 dark:text-purple-300'],
  [/expert/, 'text-blue-700 dark:text-blue-300'],
  [/specialist/, 'text-cyan-700 dark:text-cyan-300'],
  [/pupil/, 'text-green-700 dark:text-green-300'],
];

/** The line under the username: CodeChef stars + rating, Codeforces rank, LeetCode top %. */
export function subtitle(profile: PlatformProfile): ReactNode {
  switch (profile.platform) {
    case 'codechef': {
      const { stars, rating } = profile.stats;
      if (stars === null && rating === null) return null;
      return (
        <span className="font-medium text-purple-700 dark:text-purple-300">
          {stars !== null && `${stars}★`}
          {stars !== null && rating !== null && ' · '}
          {rating !== null && rating}
        </span>
      );
    }
    case 'codeforces': {
      const rank = profile.stats.rank;
      if (!rank) return <span className="text-muted">Unrated</span>;
      const color = CF_RANK_COLOR.find(([re]) => re.test(rank))?.[1] ?? 'text-secondary';
      return <span className={`font-medium ${color}`}>{titleCase(rank)}</span>;
    }
    case 'leetcode': {
      const top = profile.stats.contestTopPercent;
      return top !== null ? <span className="font-medium text-orange-700 dark:text-orange-300">Top {top}% in contests</span> : null;
    }
  }
}

/* ------------------------------------------------------------------ */
/*  Tooltip and stats panel                                            */
/* ------------------------------------------------------------------ */

const TIP_ALIGN = {
  center: 'left-1/2 -translate-x-1/2',
  start: 'left-0',
  end: 'right-0',
} as const;

/** Hover/focus tooltip; the trigger is focusable and described by the tip. */
export function Tip({
  text,
  children,
  wide = false,
  align = 'center',
}: {
  text?: ReactNode;
  children: ReactNode;
  wide?: boolean;
  align?: keyof typeof TIP_ALIGN;
}) {
  const id = useId();
  if (!text) return <>{children}</>;
  return (
    <span className="group relative inline-flex cursor-help rounded" tabIndex={0} aria-describedby={id}>
      {children}
      <span
        id={id}
        role="tooltip"
        className={`pointer-events-none absolute bottom-full z-20 mb-2 rounded-md bg-inverse px-2 py-1 text-left font-sans text-[11px] font-normal leading-snug text-inverse opacity-0 dark:ring-1 dark:ring-line-strong shadow-lg transition-opacity group-hover:opacity-100 group-focus:opacity-100 ${
          TIP_ALIGN[align]
        } ${wide ? 'w-60 whitespace-normal' : 'whitespace-nowrap'}`}
      >
        {text}
      </span>
    </span>
  );
}

export function StatsPanel({ stats, loading }: { stats?: [Stat, Stat, Stat]; loading: boolean }) {
  const cells: Stat[] = stats ?? [
    { label: '', value: null },
    { label: '', value: null },
    { label: '', value: null },
  ];
  return (
    <dl className="grid grid-cols-3 divide-x divide-line py-3.5" aria-busy={loading && !stats}>
      {cells.map((s, i) => (
        <div key={s.label || i} className="flex min-w-0 flex-col-reverse items-center gap-1 px-2 text-center">
          <dt className="text-[11px] leading-tight text-muted">{s.label || <span className="block h-3 w-14 animate-pulse rounded bg-track-strong" />}</dt>
          <dd className="font-mono text-lg font-semibold leading-none">
            {!stats ? (
              <span className={`block h-[18px] w-12 rounded bg-track-strong ${loading ? 'animate-pulse' : ''}`} aria-hidden />
            ) : s.value === null ? (
              <>
                <span aria-hidden className="text-muted">
                  —
                </span>
                <span className="sr-only">not available</span>
              </>
            ) : (
              <Tip text={s.tip}>
                <span className={`tabular-nums ${s.tip ? 'underline decoration-line-strong decoration-dotted underline-offset-4' : ''}`}>{s.plain ? s.value : fmt(s.value)}</span>
              </Tip>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
