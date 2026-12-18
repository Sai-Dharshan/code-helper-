import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  CodeXml,
  Copy,
  Lightbulb,
  List,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CompareView } from '../components/CompareView';
import { ApproachCards, HintPanel } from '../components/HintPanel';
import { ProblemsDrawer } from '../components/ProblemsDrawer';
import { useToast } from '../components/Toast';
import { DifficultyPill, TopicChip } from '../components/ui';
import { Md, prettyMath } from '../components/Markdown';
import { SITE_NAME } from '../config';
import { useHotkeys } from '../hooks/useHotkeys';
import { getProblem, loadProblem, neighbours, relatedProblems } from '../lib/loadProblems';
import { revealHints, revealedCount, setLastVisited, toggleBookmark, toggleSolved, useProgress } from '../lib/progress';
import type { FullProblem, Problem, ProblemSummary } from '../lib/schema';
import { comparisonToMarkdown, copyText } from '../lib/share';
import { approachColor } from '../lib/theme';
import NotFound from './NotFound';

export default function ProblemPage() {
  const { slug } = useParams();
  const problem = getProblem(slug);
  if (!problem) {
    return (
      <main id="main" className="px-4">
        <NotFound what="problem" />
      </main>
    );
  }
  return <ProblemView key={problem.slug} problem={problem} />;
}

type Tab = 'hints' | 'compare';

/** Full content arrives as its own chunk; the summary renders the top bar meanwhile. */
function useFullProblem(slug: string): { problem?: Problem; error?: string } {
  const [state, setState] = useState<{ slug: string; problem?: Problem; error?: string }>({ slug });
  useEffect(() => {
    let live = true;
    loadProblem(slug).then(
      (problem) => live && setState({ slug, problem }),
      (e: unknown) => live && setState({ slug, error: e instanceof Error ? e.message : String(e) }),
    );
    return () => {
      live = false;
    };
  }, [slug]);
  return state.slug === slug ? state : {};
}

function ProblemView({ problem }: { problem: ProblemSummary }) {
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { prev, next } = neighbours(problem.slug);
  const full = useFullProblem(problem.slug);

  // warm the neighbours so [ and ] feel instant
  useEffect(() => {
    if (!full.problem) return;
    for (const n of [prev, next]) if (n && !n.isStub) loadProblem(n.slug).catch(() => {});
  }, [full.problem, prev, next]);

  useEffect(() => {
    document.title = `${problem.title} · ${SITE_NAME}`;
    setLastVisited(problem.slug);
  }, [problem]);

  useHotkeys({
    '[': () => prev && navigate(`/problems/${prev.slug}`),
    ']': () => next && navigate(`/problems/${next.slug}`),
    '/': () => setDrawerOpen(true),
  }, !drawerOpen);

  return (
    <div className="min-h-screen">
      <TopBar problem={problem} prev={prev} next={next} onOpenDrawer={() => setDrawerOpen(true)} />
      <main id="main">
      {problem.isStub ? (
        <StubBody problem={problem} />
      ) : full.problem && !full.problem.isStub ? (
        <FullBody problem={full.problem} drawerOpen={drawerOpen} />
      ) : full.error ? (
        <LoadError message={full.error} />
      ) : (
        <LoadingBody />
      )}
      </main>
      <ProblemsDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} currentSlug={problem.slug} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Top bar                                                            */
/* ------------------------------------------------------------------ */

function TopBar({
  problem,
  prev,
  next,
  onOpenDrawer,
}: {
  problem: ProblemSummary;
  prev?: ProblemSummary;
  next?: ProblemSummary;
  onOpenDrawer: () => void;
}) {
  const progress = useProgress();
  const solved = !!progress.solved[problem.slug];
  const bookmarked = !!progress.bookmarks[problem.slug];
  const iconBtn =
    'inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-500 transition-colors hover:bg-stone-100 hover:text-ink aria-disabled:pointer-events-none aria-disabled:opacity-30';

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="mx-auto flex h-14 w-full max-w-[1320px] items-center gap-3 px-4 sm:px-6">
        <Link to="/" className={iconBtn} aria-label="Back to all problems">
          <ChevronLeft size={18} aria-hidden />
        </Link>
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
          <Link to="/" className="hidden text-stone-500 hover:text-ink sm:inline">
            Problems
          </Link>
          <span className="hidden text-stone-300 sm:inline" aria-hidden>
            /
          </span>
          <span className="truncate font-medium text-ink" aria-current="page">
            {problem.title}
          </span>
          <DifficultyPill difficulty={problem.difficulty} className="shrink-0" />
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
          <Link
            to={prev ? `/problems/${prev.slug}` : '#'}
            aria-disabled={!prev}
            tabIndex={prev ? undefined : -1}
            className={`${iconBtn} max-sm:hidden`}
            aria-label={prev ? `Previous problem: ${prev.title}` : 'No previous problem'}
            title={prev ? `#${prev.order} ${prev.title}  [` : undefined}
          >
            <ChevronLeft size={16} aria-hidden />
          </Link>
          <Link
            to={next ? `/problems/${next.slug}` : '#'}
            aria-disabled={!next}
            tabIndex={next ? undefined : -1}
            className={`${iconBtn} max-sm:hidden`}
            aria-label={next ? `Next problem: ${next.title}` : 'No next problem'}
            title={next ? `#${next.order} ${next.title}  ]` : undefined}
          >
            <ChevronRight size={16} aria-hidden />
          </Link>
          <button
            type="button"
            onClick={onOpenDrawer}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line px-2.5 text-sm text-stone-700 transition-colors hover:border-stone-300 hover:text-ink"
            title="All problems  /"
          >
            <List size={15} aria-hidden />
            <span className="hidden lg:inline">All problems</span>
          </button>
          <button
            type="button"
            onClick={() => toggleBookmark(problem.slug)}
            aria-pressed={bookmarked}
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark this problem'}
            className={iconBtn}
          >
            <Bookmark size={16} className={bookmarked ? 'fill-ink text-ink' : ''} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => toggleSolved(problem.slug)}
            aria-pressed={solved}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-sm transition-colors ${
              solved
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'border-line text-stone-700 hover:border-stone-300 hover:text-ink'
            }`}
          >
            <Check size={15} aria-hidden />
            <span className="hidden sm:inline">{solved ? 'Solved' : 'Mark solved'}</span>
            <span className="sr-only sm:hidden">{solved ? 'Solved' : 'Mark solved'}</span>
          </button>
          <a
            href={problem.leetcodeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-ink px-3 text-sm font-medium text-white transition-colors hover:bg-stone-800"
          >
            <span className="hidden sm:inline">Start Solving</span>
            <span className="sm:hidden">Solve</span>
            <ArrowRight size={15} aria-hidden />
            <span className="sr-only">(opens LeetCode in a new tab)</span>
          </a>
        </div>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Full problem body                                                  */
/* ------------------------------------------------------------------ */

function FullBody({ problem, drawerOpen }: { problem: FullProblem; drawerOpen: boolean }) {
  const [sp, setSp] = useSearchParams();
  const progress = useProgress();
  const toast = useToast();
  const panelTop = useRef<HTMLDivElement>(null);

  const tab: Tab = sp.get('tab') === 'compare' ? 'compare' : 'hints';
  const approachIndex = Math.max(0, problem.approaches.findIndex((a) => a.id === sp.get('approach')));
  const approach = problem.approaches[approachIndex];
  const total = approach.hints.length;
  const hintIndex = Math.min(total, Math.max(1, Number(sp.get('hint')) || 1)) - 1;
  const revealed = Math.max(revealedCount(progress, problem.slug, approach.id, total), hintIndex + 1);

  // viewing a hint (including via a deep link) reveals it
  useEffect(() => {
    revealHints(problem.slug, approach.id, hintIndex + 1);
  }, [problem.slug, approach.id, hintIndex]);

  const update = useCallback(
    (patch: { tab?: Tab; approach?: string; hint?: number }) => {
      setSp(
        (current) => {
          const n = new URLSearchParams(current);
          if (patch.tab !== undefined) {
            if (patch.tab === 'compare') n.set('tab', 'compare');
            else n.delete('tab');
          }
          if (patch.approach !== undefined) {
            if (patch.approach === problem.approaches[0].id) n.delete('approach');
            else n.set('approach', patch.approach);
          }
          if (patch.hint !== undefined) {
            if (patch.hint <= 1) n.delete('hint');
            else n.set('hint', String(patch.hint));
          }
          return n;
        },
        { replace: true },
      );
    },
    [setSp, problem.approaches],
  );

  const selectApproach = (i: number) => update({ tab: 'hints', approach: problem.approaches[i].id, hint: 1 });
  const goHint = (i: number) => {
    if (i < 0 || i >= total) return;
    update({ hint: i + 1 });
    if (window.innerWidth < 1024) panelTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useHotkeys(
    {
      ArrowLeft: () => tab === 'hints' && goHint(hintIndex - 1),
      ArrowRight: () => tab === 'hints' && goHint(hintIndex + 1),
      ...Object.fromEntries(problem.approaches.map((_, i) => [String(i + 1), () => selectApproach(i)])),
    },
    !drawerOpen,
  );

  const saveComparison = async () => {
    const ok = await copyText(comparisonToMarkdown(problem, window.location.origin + window.location.pathname));
    toast(ok ? 'Comparison copied as markdown' : 'Could not access the clipboard');
  };

  return (
    <div className="mx-auto grid w-full max-w-[1320px] grid-cols-[minmax(0,1fr)] gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.85fr)] lg:items-start lg:gap-6 lg:py-6">
      <aside className="scrollbar-thin space-y-4 lg:sticky lg:top-[4.75rem] lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pb-2 lg:pr-1">
        <ProblemCard problem={problem} />
        <ProgressCard revealed={revealed} total={total} color={approachColor(approachIndex)} name={approach.name} />
        <RelatedCard problem={problem} />
      </aside>

      <section ref={panelTop} className="min-w-0 scroll-mt-20" aria-label="Solution guide">
        <div className="flex items-center justify-between gap-3">
          <div role="tablist" aria-label="View" className="inline-flex gap-1 rounded-xl border border-line bg-white p-1">
            {(
              [
                ['hints', 'Guided Hints', Lightbulb],
                ['compare', 'Compare Approaches', CodeXml],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                id={`tab-${id}`}
                type="button"
                role="tab"
                aria-selected={tab === id}
                aria-controls={`panel-${id}`}
                onClick={() => update({ tab: id })}
                className={`inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors sm:px-3.5 ${
                  tab === id ? 'bg-ink text-white' : 'text-stone-600 hover:bg-stone-50 hover:text-ink'
                }`}
              >
                <Icon size={15} aria-hidden />
                <span className={id === 'compare' ? 'hidden sm:inline' : ''}>{label}</span>
                {id === 'compare' && <span className="sm:hidden">Compare</span>}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={saveComparison}
            aria-label="Save comparison (copies markdown)"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-1 text-xs text-stone-500 transition-colors hover:text-ink"
          >
            <Copy size={13} aria-hidden /> <span className="max-sm:hidden">Save comparison</span>
          </button>
        </div>

        {tab === 'hints' ? (
          <div id="panel-hints" role="tabpanel" aria-labelledby="tab-hints" className="mt-4 space-y-4">
            <ApproachCards approaches={problem.approaches} selected={approachIndex} onSelect={selectApproach} />
            <HintPanel
              approach={approach}
              approachIndex={approachIndex}
              hintIndex={hintIndex}
              revealed={revealed}
              onGo={goHint}
              onCompare={() => update({ tab: 'compare' })}
            />
          </div>
        ) : (
          <div id="panel-compare" role="tabpanel" aria-labelledby="tab-compare" className="mt-4">
            <CompareView problem={problem} onPick={selectApproach} />
          </div>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Left column cards                                                  */
/* ------------------------------------------------------------------ */

function CardHeader({ title, open, onToggle, controls }: { title: string; open: boolean; onToggle: () => void; controls: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={controls}
      className={`flex w-full items-center justify-between px-4 py-3.5 text-left ${open ? 'border-b border-line' : ''}`}
    >
      <span className="flex items-center gap-2.5">
        <span className="h-4 w-[3px] rounded-full bg-ink" aria-hidden />
        <span className="text-[15px] font-medium">{title}</span>
      </span>
      <ChevronRight size={16} className={`text-stone-500 transition-transform ${open ? 'rotate-90' : ''}`} aria-hidden />
    </button>
  );
}

function ProblemCard({ problem }: { problem: FullProblem }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="card overflow-hidden">
      <CardHeader title="Problem" open={open} onToggle={() => setOpen((o) => !o)} controls="problem-body" />
      {open && (
        <div id="problem-body" className="px-4 pb-4 pt-4">
          <h1 className="text-[15px] font-semibold text-ink">{problem.title}</h1>
          <Md className="mt-3 text-sm leading-relaxed text-stone-700">{problem.statement}</Md>

          <div className="mt-4 space-y-3">
            {problem.examples.map((ex, i) => (
              <div key={i} className="rounded-lg border border-line bg-stone-50/70 px-3 py-3 font-mono text-[12.5px] leading-relaxed [overflow-wrap:anywhere]">
                <p className="font-sans text-[11px] uppercase tracking-wider text-stone-500">Example {i + 1}</p>
                <p className="mt-1">
                  <span className="text-stone-500">Input: </span>
                  <span className="whitespace-pre-wrap text-ink">{ex.input}</span>
                </p>
                <p>
                  <span className="text-stone-500">Output: </span>
                  <span className="whitespace-pre-wrap text-emerald-700">{ex.output}</span>
                </p>
                {ex.explanation && (
                  <Md className="mt-1 text-stone-500 [&_code]:bg-transparent [&_code]:px-0">{ex.explanation}</Md>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-line pt-3">
            <h2 className="text-[13px] font-medium text-ink">Constraints</h2>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-stone-600 marker:text-stone-500">
              {problem.constraints.map((c, i) => (
                <li key={i}>
                  <Md inline>{prettyMath(c)}</Md>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

function ProgressCard({ revealed, total, color, name }: { revealed: number; total: number; color: string; name: string }) {
  return (
    <section className="card px-4 py-3.5" aria-label="Your progress">
      <div className="flex items-center justify-between text-[13px]">
        <span className="text-stone-700">Your progress</span>
        <span className="font-mono text-xs text-stone-500">
          {revealed}/{total}
        </span>
      </div>
      <div
        className="mt-2.5 flex gap-1"
        role="progressbar"
        aria-label={`${name}: ${revealed} of ${total} hints revealed`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={revealed}
      >
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className="h-1.5 flex-1 rounded-full transition-colors"
            style={{ backgroundColor: i < revealed ? color : '#E7E5E4' }}
          />
        ))}
      </div>
    </section>
  );
}

function RelatedCard({ problem }: { problem: Pick<ProblemSummary, 'slug' | 'topics' | 'primaryTopic'> }) {
  const related = relatedProblems(problem);
  if (!related.length) return null;
  return (
    <section className="card px-4 py-3.5" aria-labelledby="related-title">
      <h2 id="related-title" className="text-[13px] text-stone-700">
        Related problems
      </h2>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {related.map((r) => (
          <Link
            key={r.slug}
            to={`/problems/${r.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-xs text-stone-700 transition-colors hover:border-stone-300 hover:text-ink"
          >
            <span className="font-mono text-[10px] text-stone-500">#{r.order}</span>
            {r.title}
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Stub problems (content arrives in a later phase)                   */
/* ------------------------------------------------------------------ */

function StubBody({ problem }: { problem: ProblemSummary }) {
  return (
    <div className="mx-auto grid w-full max-w-[1320px] grid-cols-[minmax(0,1fr)] gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.85fr)] lg:items-start lg:gap-6 lg:py-6">
      <aside className="space-y-4">
        <section className="card overflow-hidden">
          <div className="flex items-center gap-2.5 border-b border-line px-4 py-3.5">
            <span className="h-4 w-[3px] rounded-full bg-ink" aria-hidden />
            <span className="text-[15px] font-medium">Problem</span>
          </div>
          <div className="px-4 py-4">
            <h1 className="text-[15px] font-semibold">{problem.title}</h1>
            <p className="mt-1 text-xs text-stone-500">
              #{problem.order} in the sheet{problem.leetcodeNumber ? ` · LeetCode ${problem.leetcodeNumber}` : ''}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {problem.topics.map((t) => (
                <TopicChip key={t} id={t} />
              ))}
            </div>
          </div>
        </section>
        <RelatedCard problem={problem} />
      </aside>
      <section className="card flex flex-col items-start px-6 py-8">
        <p className="eyebrow">Coming soon</p>
        <h2 className="mt-2 text-[22px] font-medium tracking-tight">Guided hints are on the way</h2>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-stone-600">
          Step-by-step hints, dry runs and an approach comparison for <strong className="font-semibold">{problem.title}</strong> haven't
          been written yet. You can still solve it on LeetCode and mark it solved here.
        </p>
        <a
          href={problem.leetcodeUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-medium text-white hover:bg-stone-800"
        >
          Start Solving <ArrowRight size={15} aria-hidden />
        </a>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Loading and error states                                           */
/* ------------------------------------------------------------------ */

function LoadingBody() {
  const bar = 'animate-pulse rounded bg-stone-200/70';
  return (
    <div
      className="mx-auto grid w-full max-w-[1320px] grid-cols-[minmax(0,1fr)] gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.85fr)] lg:gap-6 lg:py-6"
      aria-busy="true"
      aria-label="Loading problem"
    >
      <div className="card space-y-3 p-4">
        <div className={`${bar} h-4 w-1/3`} />
        <div className={`${bar} h-3 w-full`} />
        <div className={`${bar} h-3 w-5/6`} />
        <div className={`${bar} h-24 w-full`} />
      </div>
      <div className="space-y-4">
        <div className={`${bar} h-11 w-80 max-w-full`} />
        <div className="flex gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`${bar} h-20 w-[216px] shrink-0`} />
          ))}
        </div>
        <div className="card space-y-3 p-6">
          <div className={`${bar} h-3 w-48`} />
          <div className={`${bar} h-6 w-32`} />
          <div className={`${bar} h-28 w-full`} />
        </div>
      </div>
    </div>
  );
}

function LoadError({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center" role="alert">
      <p className="eyebrow">Something went wrong</p>
      <h2 className="mt-2 text-xl font-medium">This problem could not be loaded</h2>
      <pre className="mt-4 whitespace-pre-wrap rounded-lg border border-line bg-white p-3 text-left font-mono text-xs text-stone-600">{message}</pre>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-4 inline-flex h-9 items-center rounded-lg bg-ink px-4 text-sm font-medium text-white hover:bg-stone-800"
      >
        Try again
      </button>
    </div>
  );
}
