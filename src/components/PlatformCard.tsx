import { ChartColumn, ChefHat, CodeXml, ExternalLink, Link2, RefreshCw, TriangleAlert, type LucideIcon } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { timeAgo, usePlatformProfile, type ApiError } from '../lib/platforms/client';
import { PLATFORMS, type PlatformId } from '../lib/platforms/meta';
import type { PlatformProfile } from '../lib/platforms/types';
import type { AccountLink } from '../lib/settings';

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

interface Stat {
  label: string;
  value: number | null;
  /** Shown on hover/focus of the value. */
  tip?: string;
  /** Ratings read as plain numbers (1543), counts and ranks get separators. */
  plain?: boolean;
}

const fmt = (n: number) => n.toLocaleString('en-US');
const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

function statsFor(profile: PlatformProfile): [Stat, Stat, Stat] {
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
  [/grandmaster/, 'text-red-700'],
  [/master/, 'text-orange-700'],
  [/candidate/, 'text-purple-700'],
  [/expert/, 'text-blue-700'],
  [/specialist/, 'text-cyan-700'],
  [/pupil/, 'text-green-700'],
];

/** The line under the username: CodeChef stars + rating, Codeforces rank, LeetCode top %. */
function subtitle(profile: PlatformProfile): ReactNode {
  switch (profile.platform) {
    case 'codechef': {
      const { stars, rating } = profile.stats;
      if (stars === null && rating === null) return null;
      return (
        <span className="font-medium text-purple-700">
          {stars !== null && `${stars}★`}
          {stars !== null && rating !== null && ' · '}
          {rating !== null && rating}
        </span>
      );
    }
    case 'codeforces': {
      const rank = profile.stats.rank;
      if (!rank) return <span className="text-stone-500">Unrated</span>;
      const color = CF_RANK_COLOR.find(([re]) => re.test(rank))?.[1] ?? 'text-stone-600';
      return <span className={`font-medium ${color}`}>{titleCase(rank)}</span>;
    }
    case 'leetcode': {
      const top = profile.stats.contestTopPercent;
      return top !== null ? <span className="font-medium text-orange-700">Top {top}% in contests</span> : null;
    }
  }
}

/* ------------------------------------------------------------------ */
/*  Card                                                               */
/* ------------------------------------------------------------------ */

function Tip({ text, children }: { text?: string; children: ReactNode }) {
  const id = useId();
  if (!text) return <>{children}</>;
  return (
    <span className="group relative inline-flex cursor-help rounded" tabIndex={0} aria-describedby={id}>
      {children}
      <span
        id={id}
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 font-sans text-[11px] font-normal text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus:opacity-100"
      >
        {text}
      </span>
    </span>
  );
}

function StatsPanel({ stats, loading }: { stats?: [Stat, Stat, Stat]; loading: boolean }) {
  const cells: Stat[] = stats ?? [
    { label: '', value: null },
    { label: '', value: null },
    { label: '', value: null },
  ];
  return (
    <dl className="grid grid-cols-3 divide-x divide-stone-200 py-3.5" aria-busy={loading && !stats}>
      {cells.map((s, i) => (
        <div key={s.label || i} className="flex min-w-0 flex-col-reverse items-center gap-1 px-2 text-center">
          <dt className="text-[11px] leading-tight text-stone-500">{s.label || <span className="block h-3 w-14 animate-pulse rounded bg-stone-200" />}</dt>
          <dd className="font-mono text-lg font-semibold leading-none">
            {!stats ? (
              <span className={`block h-[18px] w-12 rounded bg-stone-200 ${loading ? 'animate-pulse' : ''}`} aria-hidden />
            ) : s.value === null ? (
              <>
                <span aria-hidden className="text-stone-500">
                  —
                </span>
                <span className="sr-only">not available</span>
              </>
            ) : (
              <Tip text={s.tip}>
                <span className={`tabular-nums ${s.tip ? 'underline decoration-stone-300 decoration-dotted underline-offset-4' : ''}`}>{s.plain ? s.value : fmt(s.value)}</span>
              </Tip>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function ErrorPanel({ id, error, onRetry }: { id: PlatformId; error: ApiError; onRetry: () => void }) {
  const notFound = error.code === 'USER_NOT_FOUND';
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3.5" role="alert">
      <p className="min-w-0 text-sm font-medium text-rose-700">{notFound ? 'User not found' : error.message}</p>
      {notFound ? (
        <Link to={`/settings?connect=${id}`} className="shrink-0 text-sm font-medium text-ink underline underline-offset-2">
          Edit username
        </Link>
      ) : (
        <button type="button" onClick={onRetry} className="shrink-0 text-sm font-medium text-ink underline underline-offset-2">
          Try again
        </button>
      )}
    </div>
  );
}

function footerText(loading: boolean, profile: PlatformProfile | undefined, error: ApiError | undefined, showError: boolean): string {
  if (loading) return profile ? 'Refreshing…' : 'Loading stats…';
  if (error && profile && !showError) return `Couldn't refresh · updated ${timeAgo(profile.fetchedAt)}`;
  if (profile && !showError) return `Updated ${timeAgo(profile.fetchedAt)}`;
  return error ? 'No stats yet' : '';
}

/**
 * One coding platform: coloured top border, icon + name + profile link, a grey
 * panel with three stats, and a footer with freshness + refresh.
 */
export function PlatformCard({ id, account }: { id: PlatformId; account?: AccountLink }) {
  const p = PLATFORMS[id];
  const headingId = `platform-${id}`;
  const { profile, loading, error, refresh } = usePlatformProfile(id, account?.username);
  const showError = !!error && (error.code === 'USER_NOT_FOUND' || !profile);
  const sub = profile && !showError ? subtitle(profile) : null;

  return (
    <article aria-labelledby={headingId} className="card flex h-full flex-col border-t-[3px]" style={{ borderTopColor: p.color }}>
      <div className="flex items-center gap-3 px-5 pt-5">
        <PlatformIcon id={id} />
        <div className="min-w-0">
          <h2 id={headingId} className="text-[15px] font-semibold leading-tight">
            {p.name}
          </h2>
          {account ? (
            <a
              href={profile?.profileUrl ?? p.profileUrl(account.username)}
              target="_blank"
              rel="noreferrer"
              className="mt-0.5 inline-flex max-w-full items-center gap-1 text-sm text-stone-600 transition-colors hover:text-ink"
            >
              <span className="truncate">@{profile?.username ?? account.username}</span>
              <ExternalLink size={12} aria-hidden className="shrink-0" />
              <span className="sr-only">(opens {p.name} in a new tab)</span>
            </a>
          ) : (
            <p className="mt-0.5 text-sm text-stone-500">Not connected</p>
          )}
          {sub && <p className="mt-0.5 truncate text-xs">{sub}</p>}
        </div>
      </div>

      <div className="mx-4 mt-4 rounded-xl border border-stone-100 bg-stone-50">
        {!account ? (
          <p className="px-4 py-4 text-sm leading-relaxed text-stone-600">
            Add your {p.name} username to see your {p.statsBlurb} here.
          </p>
        ) : showError && error ? (
          <ErrorPanel id={id} error={error} onRetry={refresh} />
        ) : (
          <StatsPanel stats={profile ? statsFor(profile) : undefined} loading={loading} />
        )}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 px-5 pb-4 pt-3.5">
        {account ? (
          <>
            <span className="flex min-w-0 items-center gap-1.5 text-xs text-stone-500" aria-live="polite">
              {profile && profile.warnings.length > 0 && !showError && (
                <span className="shrink-0 text-amber-600" title={profile.warnings.join('\n')}>
                  <TriangleAlert size={13} aria-hidden />
                  <span className="sr-only">Some stats could not be read: {profile.warnings.join(' ')}</span>
                </span>
              )}
              <span className="truncate">{footerText(loading, profile, error, showError)}</span>
            </span>
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              title={error && profile ? error.message : `Refresh ${p.name} stats`}
              aria-label={`Refresh ${p.name} stats`}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-stone-500 transition-colors hover:bg-stone-100 hover:text-ink disabled:cursor-wait"
            >
              <RefreshCw size={15} aria-hidden className={loading ? 'animate-spin' : ''} />
            </button>
          </>
        ) : (
          <>
            <span className="text-xs text-stone-500">Public username only, no password</span>
            <Link
              to={`/settings?connect=${id}`}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-ink px-3 text-sm font-medium text-white transition-colors hover:bg-stone-800"
            >
              <Link2 size={14} aria-hidden /> Connect
              <span className="sr-only">{p.name}</span>
            </Link>
          </>
        )}
      </div>
    </article>
  );
}
