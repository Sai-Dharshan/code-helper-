import { Bookmark, CircleCheck, Circle, Layers, Search, Shuffle, X } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageFrame } from '../components/shell/Shell';
import { DifficultyPill, ProgressRing, TopicChip } from '../components/ui';
import { SITE_NAME } from '../config';
import { useHotkeys } from '../hooks/useHotkeys';
import { ACTIVE_TOPICS, PROBLEMS, type TopicStats } from '../lib/loadProblems';
import { openedHints, toggleBookmark, toggleSolved, useProgress } from '../lib/progress';
import { DIFFICULTIES } from '../lib/constants';
import type { ProblemSummary } from '../lib/schema';
import {
  SORTS,
  STATUSES,
  applyFilters,
  filtersToParams,
  groupByPrimaryTopic,
  hasActiveFilters,
  parseFilters,
  type ListFilters,
} from '../lib/search';
import { DIFFICULTY_DOT } from '../lib/theme';

const SORT_LABEL: Record<(typeof SORTS)[number], string> = {
  order: 'Sheet order',
  difficulty: 'Difficulty',
  title: 'Title',
  lc: 'LeetCode #',
};
const STATUS_LABEL: Record<(typeof STATUSES)[number], string> = {
  all: 'All',
  solved: 'Solved',
  unsolved: 'Unsolved',
  bookmarked: 'Bookmarked',
};

export default function ProblemListPage({ lockedTopic }: { lockedTopic?: TopicStats }) {
  const [sp, setSp] = useSearchParams();
  const navigate = useNavigate();
  const progress = useProgress();
  const searchRef = useRef<HTMLInputElement>(null);

  const filters = parseFilters(sp);
  const effective: ListFilters = lockedTopic ? { ...filters, topics: [lockedTopic.topic.id], topicMatch: 'any' } : filters;
  const results = useMemo(() => applyFilters(PROBLEMS, effective, progress), [effective, progress]);
  const groups = useMemo(() => (effective.group ? groupByPrimaryTopic(results) : null), [effective.group, results]);

  useEffect(() => {
    document.title = lockedTopic ? `${lockedTopic.topic.label} · ${SITE_NAME}` : SITE_NAME;
  }, [lockedTopic]);

  useHotkeys({ '/': () => searchRef.current?.focus() });

  const setFilters = (patch: Partial<ListFilters>) =>
    setSp(filtersToParams({ ...filters, ...patch }), { replace: true });

  const toggleIn = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const randomUnsolved = () => {
    const pool = results.filter((p) => !progress.solved[p.slug]);
    if (!pool.length) return;
    navigate(`/problems/${pool[Math.floor(Math.random() * pool.length)].slug}`);
  };

  const solvedCount = PROBLEMS.filter((p) => progress.solved[p.slug]).length;
  const active = hasActiveFilters(filters);

  const crumbs = lockedTopic
    ? [{ label: 'Topics', to: '/topics' }, { label: lockedTopic.topic.label }]
    : [{ label: 'Problems' }];

  return (
    <PageFrame crumbs={crumbs}>
      {lockedTopic ? (
        <div className="mb-5">
          <h1 className="flex items-center gap-2.5 text-2xl font-semibold tracking-tight">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: lockedTopic.topic.color }} aria-hidden />
            {lockedTopic.topic.label}
          </h1>
          <p className="mt-1 text-sm text-muted">{lockedTopic.topic.description}</p>
        </div>
      ) : (
        <div className="mb-5">
          <h1 className="text-2xl font-semibold tracking-tight">Problems</h1>
          <p className="mt-1 text-sm text-muted">
            {PROBLEMS.length} problems · {solvedCount} solved
          </p>
        </div>
      )}

      {/* ---------------- filters ---------------- */}
      <section className="card space-y-3 p-3 sm:p-4" aria-label="Filters">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-[200px] flex-1">
            <span className="sr-only">Search by title, LeetCode number or topic</span>
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
            <input
              ref={searchRef}
              type="search"
              value={filters.q}
              onChange={(e) => setFilters({ q: e.target.value })}
              placeholder="Search title, LeetCode # or topic"
              className="h-9 w-full rounded-lg border border-input bg-card pl-9 pr-9 text-sm placeholder:text-muted focus:border-line-stronger"
            />
            <span className="kbd pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" aria-hidden>
              /
            </span>
          </label>

          <div className="inline-flex rounded-lg border border-line bg-card p-0.5" role="group" aria-label="Difficulty">
            {DIFFICULTIES.map((d) => {
              const on = filters.difficulties.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilters({ difficulties: toggleIn(filters.difficulties, d) })}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors ${
                    on ? 'bg-primary text-primary-fg' : 'text-secondary hover:text-primary'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${DIFFICULTY_DOT[d]}`} aria-hidden />
                  {d}
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center">
            <span className="sr-only">Status</span>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ status: e.target.value as ListFilters['status'] })}
              className="h-9 rounded-lg border border-input bg-card px-2.5 text-sm text-body"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === 'all' ? 'All statuses' : STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </label>

          <label className="inline-flex items-center">
            <span className="sr-only">Sort</span>
            <select
              value={filters.sort}
              onChange={(e) => setFilters({ sort: e.target.value as ListFilters['sort'] })}
              className="h-9 rounded-lg border border-input bg-card px-2.5 text-sm text-body"
            >
              {SORTS.map((s) => (
                <option key={s} value={s}>
                  Sort: {SORT_LABEL[s]}
                </option>
              ))}
            </select>
          </label>

          {!lockedTopic && (
            <button
              type="button"
              aria-pressed={filters.group}
              onClick={() => setFilters({ group: !filters.group })}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm transition-colors ${
                filters.group ? 'border-primary bg-primary text-primary-fg' : 'border-line bg-card text-body hover:text-primary'
              }`}
            >
              <Layers size={15} aria-hidden /> Group by topic
            </button>
          )}

          <button
            type="button"
            onClick={randomUnsolved}
            disabled={!results.some((p) => !progress.solved[p.slug])}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-sm text-body transition-colors hover:text-primary disabled:opacity-40"
            title="Open a random unsolved problem from the current results"
          >
            <Shuffle size={15} aria-hidden /> Random
          </button>
        </div>

        {!lockedTopic && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
            <div className="mr-1 inline-flex rounded-md border border-line bg-subtle p-0.5 text-[11px]" role="group" aria-label="Topic match">
              {(['any', 'all'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={filters.topicMatch === m}
                  onClick={() => setFilters({ topicMatch: m })}
                  className={`rounded px-2 py-0.5 font-medium ${
                    filters.topicMatch === m ? 'bg-card text-primary shadow-sm ring-1 ring-line' : 'text-muted'
                  }`}
                  title={m === 'any' ? 'Match any selected topic' : 'Match all selected topics'}
                >
                  {m === 'any' ? 'Any of' : 'All of'}
                </button>
              ))}
            </div>
            {ACTIVE_TOPICS.map(({ topic, count }) => {
              const on = filters.topics.includes(topic.id);
              return (
                <button
                  key={topic.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilters({ topics: toggleIn(filters.topics, topic.id) })}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                    on ? 'border-primary bg-primary text-primary-fg' : 'border-line bg-card text-secondary hover:border-line-strong hover:text-primary'
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: topic.color }} aria-hidden />
                  {topic.label}
                  <span className={on ? 'text-primary-fg/60' : 'text-muted'}>({count})</span>
                </button>
              );
            })}
            {active && (
              <button
                type="button"
                onClick={() => setSp(filtersToParams({ ...filters, q: '', topics: [], difficulties: [], status: 'all', topicMatch: 'any' }), { replace: true })}
                className="ml-auto inline-flex items-center gap-1 rounded text-xs text-muted hover:text-primary"
              >
                <X size={13} aria-hidden /> Clear filters
              </button>
            )}
          </div>
        )}
      </section>

      <p className="mb-2 mt-5 text-xs text-muted" aria-live="polite">
        Showing {results.length} of {lockedTopic ? lockedTopic.count : PROBLEMS.length}
      </p>

      {results.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-14 text-center">
          <p className="text-[15px] font-medium">No problems match these filters</p>
          <p className="mt-1 text-sm text-muted">Try removing a topic or clearing the search.</p>
          <button
            type="button"
            onClick={() => setSp(new URLSearchParams(), { replace: true })}
            className="mt-4 inline-flex h-9 items-center rounded-lg border border-line bg-card px-3 text-sm hover:border-line-strong"
          >
            Clear all filters
          </button>
        </div>
      ) : groups ? (
        <div className="space-y-6">
          {groups.map((g) => (
            <section key={g.topic.id} aria-labelledby={`group-${g.topic.id}`}>
              <h2 id={`group-${g.topic.id}`} className="mb-2 flex items-center gap-2 text-sm font-medium">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: g.topic.color }} aria-hidden />
                {g.topic.label}
                <span className="font-normal text-muted">{g.problems.length}</span>
              </h2>
              <ProblemRows problems={g.problems} />
            </section>
          ))}
        </div>
      ) : (
        <ProblemRows problems={results} />
      )}
    </PageFrame>
  );
}

function ProblemRows({ problems }: { problems: ProblemSummary[] }) {
  const progress = useProgress();
  return (
    <ul className="card divide-y divide-line overflow-hidden">
      {problems.map((p) => {
        const solved = !!progress.solved[p.slug];
        const bookmarked = !!progress.bookmarks[p.slug];
        const extra = p.topics.length - 3;
        return (
          <li key={p.slug} className="group flex items-center gap-3 px-3 py-3 transition-colors hover:bg-subtle/80 sm:px-4">
            <span className="w-7 shrink-0 text-right font-mono text-xs text-muted">{p.order}</span>
            <div className="min-w-0 flex-1">
              <Link to={`/problems/${p.slug}`} className="rounded text-[14px] font-medium text-primary hover:underline">
                {p.title}
              </Link>
              {p.leetcodeNumber && <span className="ml-2 font-mono text-[11px] text-muted">LC {p.leetcodeNumber}</span>}
              <div className="mt-1 flex flex-wrap gap-1 lg:hidden">
                {p.topics.slice(0, 3).map((t) => (
                  <TopicChip key={t} id={t} />
                ))}
              </div>
            </div>
            <div className="hidden shrink-0 items-center gap-1 lg:flex">
              {p.topics.slice(0, 3).map((t) => (
                <TopicChip key={t} id={t} />
              ))}
              {extra > 0 && (
                <span className="text-[11px] text-muted" title={p.topics.slice(3).join(', ')}>
                  +{extra}
                </span>
              )}
            </div>
            <DifficultyPill difficulty={p.difficulty} className="w-[62px] shrink-0 justify-center" />
            <span className="hidden w-4 sm:inline-flex">
              <ProgressRing value={openedHints(progress, p.slug)} total={p.hintCount} />
            </span>
            <button
              type="button"
              onClick={() => toggleSolved(p.slug)}
              aria-pressed={solved}
              aria-label={`${solved ? 'Unmark' : 'Mark'} ${p.title} as solved`}
              className="rounded-full p-0.5 text-ghost transition-colors hover:text-emerald-600 dark:hover:text-emerald-300"
            >
              {solved ? <CircleCheck size={18} className="fill-emerald-500 text-white dark:fill-emerald-400 dark:text-primary-fg" /> : <Circle size={18} />}
            </button>
            <button
              type="button"
              onClick={() => toggleBookmark(p.slug)}
              aria-pressed={bookmarked}
              aria-label={`${bookmarked ? 'Remove bookmark from' : 'Bookmark'} ${p.title}`}
              className="rounded p-0.5 text-ghost transition-colors hover:text-primary"
            >
              <Bookmark size={16} className={bookmarked ? 'fill-primary text-primary' : ''} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
