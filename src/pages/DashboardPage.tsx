import { ArrowRight, Coins, Flame, Trophy, type LucideIcon } from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { PlatformCard } from '../components/PlatformCard';
import { PageFrame } from '../components/shell/Shell';
import { SITE_NAME } from '../config';
import { getTopic } from '../content/topics';
import { ACTIVE_TOPICS, PROBLEMS, getProblem } from '../lib/loadProblems';
import { computePerformance, isEmpty, type PerformanceInput } from '../lib/performance';
import { profileCache } from '../lib/platforms/client';
import { PLATFORM_ORDER } from '../lib/platforms/meta';
import type { PlatformProfile } from '../lib/platforms/types';
import { useProgress } from '../lib/progress';
import { firstName, useSettings } from '../lib/settings';
import { points, streaks } from '../lib/streaks';

// Recharts is big: keep it out of the first load
const PerformanceChart = lazy(() => import('../components/PerformanceChart'));

export default function DashboardPage() {
  const progress = useProgress();
  const settings = useSettings();

  useEffect(() => {
    document.title = `Dashboard · ${SITE_NAME}`;
  }, []);

  const solved = useMemo(() => PROBLEMS.filter((p) => progress.solved[p.slug]), [progress.solved]);
  const { current, max } = streaks(progress.activity ?? {});
  const name = firstName(settings.displayName);
  const connected = PLATFORM_ORDER.some((id) => settings.accounts[id]);
  const cache = profileCache.use();

  const performance = useMemo(() => {
    // only profiles that belong to the usernames connected right now
    const profiles: Partial<Record<string, PlatformProfile>> = {};
    for (const id of PLATFORM_ORDER) {
      const account = settings.accounts[id];
      const entry = cache.entries[id];
      if (account && entry && entry.username.toLowerCase() === account.username.toLowerCase()) profiles[id] = entry.profile;
    }
    const input: PerformanceInput = {
      ...(profiles as Pick<PerformanceInput, 'leetcode' | 'codechef' | 'codeforces'>),
      site: {
        solved: solved.map((p) => ({ difficulty: p.difficulty, topics: p.topics.map((t) => getTopic(t).label) })),
        activity: progress.activity ?? {},
      },
      today: new Date(),
    };
    return computePerformance(input);
  }, [cache, settings.accounts, solved, progress.activity]);
  const noData = isEmpty(performance);

  return (
    <PageFrame crumbs={[{ label: 'Dashboard' }]}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">
            {name ? `Hey, ${name}` : 'Hey there'} <span aria-hidden>👋</span>
          </h1>
          <p className="mt-1 text-sm text-muted">
            Here's where your practice stands today.
            {!name && (
              <>
                {' '}
                <Link to="/settings" className="text-teal-700 dark:text-teal-300 underline underline-offset-2 hover:text-teal-800 dark:hover:text-teal-200">
                  Add your name
                </Link>
              </>
            )}
          </p>
        </div>
        <ul className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:gap-2.5" aria-label="Your stats on this site">
          <StatPill
            icon={Coins}
            tone="amber"
            value={points(solved)}
            label="Points"
            title="Easy 10 · Medium 20 · Hard 40 for each problem you mark solved here"
          />
          <StatPill
            icon={Flame}
            tone="orange"
            value={current}
            label="Day streak"
            title="Days in a row with a hint opened or a problem marked solved"
          />
          <StatPill icon={Trophy} tone="teal" value={max} label="Max streak" title="Your longest run of active days" />
        </ul>
      </div>

      <section aria-label="Coding platforms" className="mt-6 grid gap-4 lg:grid-cols-3">
        {PLATFORM_ORDER.map((id) => (
          <PlatformCard key={id} id={id} account={settings.accounts[id]} />
        ))}
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <PracticeCard solved={solved.length} />
        <section className="card px-5 py-5" aria-labelledby="perf-heading">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="perf-heading" className="text-[15px] font-semibold">
              Performance Overview
            </h2>
            {noData && <span className="text-xs text-muted">No data yet</span>}
          </div>
          <ErrorBoundary compact what="the chart">
            <Suspense fallback={<div className="mt-3 h-[300px] animate-pulse rounded-xl bg-subtle" aria-busy="true" />}>
              <PerformanceChart performance={performance} />
            </Suspense>
          </ErrorBoundary>
          <p className="mt-3 rounded-lg bg-subtle px-3 py-2 text-center text-xs text-secondary">
            {noData
              ? connected
                ? 'Scores appear once your stats load.'
                : 'Connect an account to fill this in.'
              : 'Hover or focus an axis to see how it is worked out.'}
          </p>
        </section>
      </div>
    </PageFrame>
  );
}

const TONES = {
  amber: 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-300',
  orange: 'bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-300',
  teal: 'bg-teal-50 dark:bg-teal-500/10 text-teal-700 dark:text-teal-300',
} as const;

function StatPill({
  icon: Icon,
  tone,
  value,
  label,
  title,
}: {
  icon: LucideIcon;
  tone: keyof typeof TONES;
  value: number;
  label: string;
  title: string;
}) {
  return (
    <li className="card flex items-center justify-center gap-3 rounded-2xl px-3 py-2.5 sm:justify-start sm:pl-2.5 sm:pr-4" title={title}>
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full max-sm:hidden ${TONES[tone]}`} aria-hidden>
        <Icon size={17} />
      </span>
      <span className="max-sm:text-center">
        <span className="block font-mono text-lg font-semibold leading-none tabular-nums">{value}</span>
        <span className="mt-1 block text-[11px] leading-none text-muted">{label}</span>
      </span>
    </li>
  );
}

/** Solved count, where to pick up, and per-topic bars (moved from the problem list). */
function PracticeCard({ solved }: { solved: number }) {
  const progress = useProgress();
  const last = getProblem(progress.lastVisited?.slug);
  const pct = PROBLEMS.length ? Math.round((solved / PROBLEMS.length) * 100) : 0;

  return (
    <section className="card px-5 py-5" aria-labelledby="practice-heading">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="practice-heading" className="text-[15px] font-semibold">
          Your practice
        </h2>
        <Link to="/problems" className="text-xs text-muted hover:text-primary">
          All problems →
        </Link>
      </div>

      <div className="mt-4 flex items-baseline justify-between">
        <span className="text-[13px] text-secondary">Solved on {SITE_NAME}</span>
        <span className="font-mono text-sm">
          <span className="text-lg font-semibold text-primary">{solved}</span>
          <span className="text-muted"> / {PROBLEMS.length}</span>
        </span>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-track"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Problems solved"
      >
        <div className="h-full rounded-full bg-teal-600 dark:bg-teal-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-3">
        <Link
          to={last ? `/problems/${last.slug}` : '/problems'}
          className="group inline-flex items-center gap-1.5 text-sm text-body hover:text-primary"
        >
          {last ? (
            <>
              Continue: <span className="font-medium group-hover:underline">{last.title}</span>
            </>
          ) : (
            'Pick a problem to get started'
          )}
          <ArrowRight size={14} aria-hidden />
        </Link>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
        <span className="text-[13px] text-secondary">By topic</span>
        <Link to="/topics" className="text-xs text-muted hover:text-primary">
          All topics →
        </Link>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-5 gap-y-2.5 sm:grid-cols-3">
        {ACTIVE_TOPICS.map(({ topic, slugs }) => {
          const done = slugs.filter((s) => progress.solved[s]).length;
          return (
            <li key={topic.id}>
              <Link to={`/topics/${topic.id}`} className="group block rounded">
                <span className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-body group-hover:text-primary">{topic.label}</span>
                  <span className="font-mono text-[10px] text-muted">
                    {done}/{slugs.length}
                  </span>
                </span>
                <span className="mt-1 block h-1 overflow-hidden rounded-full bg-track">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${(done / slugs.length) * 100}%`, backgroundColor: topic.color }}
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
