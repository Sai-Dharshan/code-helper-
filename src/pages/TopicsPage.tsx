import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SITE_NAME } from '../config';
import { TOPIC_BY_ID } from '../content/topics';
import { ACTIVE_TOPICS, topicStats } from '../lib/loadProblems';
import { useProgress } from '../lib/progress';
import { PageFrame } from '../components/shell/Shell';
import NotFound from './NotFound';
import ProblemListPage from './ProblemListPage';

export default function TopicsPage() {
  const progress = useProgress();
  useEffect(() => {
    document.title = `Topics · ${SITE_NAME}`;
  }, []);

  return (
    <PageFrame crumbs={[{ label: 'Topics' }]}>
      <h1 className="text-2xl font-semibold tracking-tight">Topics</h1>
      <p className="mt-1 text-sm text-muted">
        {ACTIVE_TOPICS.length} topics. A problem counts toward every topic it is tagged with.
      </p>

      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ACTIVE_TOPICS.map(({ topic, count, byDifficulty, slugs }) => {
          const solved = slugs.filter((s) => progress.solved[s]).length;
          const pct = Math.round((solved / count) * 100);
          return (
            <li key={topic.id}>
              <Link
                to={`/topics/${topic.id}`}
                className="card group flex h-full flex-col px-5 py-5 transition-colors hover:border-line-strong"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: topic.color }} aria-hidden />
                    <span className="text-[15px] font-medium group-hover:underline">{topic.label}</span>
                  </span>
                  <span className="text-xs text-muted">
                    {count} problem{count === 1 ? '' : 's'}
                  </span>
                </span>
                <span className="mt-2 flex-1 text-sm leading-relaxed text-secondary">{topic.description}</span>

                <span className="mt-4 block">
                  <span className="flex h-1.5 overflow-hidden rounded-full bg-track" aria-hidden>
                    <span className="bg-emerald-500 dark:bg-emerald-400" style={{ width: `${(byDifficulty.Easy / count) * 100}%` }} />
                    <span className="bg-amber-500 dark:bg-amber-400" style={{ width: `${(byDifficulty.Medium / count) * 100}%` }} />
                    <span className="bg-rose-500 dark:bg-rose-400" style={{ width: `${(byDifficulty.Hard / count) * 100}%` }} />
                  </span>
                  <span className="mt-1.5 flex gap-3 text-[11px] text-muted">
                    <span>{byDifficulty.Easy} Easy</span>
                    <span>{byDifficulty.Medium} Medium</span>
                    <span>{byDifficulty.Hard} Hard</span>
                  </span>
                </span>

                <span className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                  <span className="h-1 flex-1 overflow-hidden rounded-full bg-track" aria-hidden>
                    <span className="block h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: topic.color }} />
                  </span>
                  <span className="font-mono text-[11px] text-muted">{pct}% solved</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </PageFrame>
  );
}

/** /topics/:topicId → the problem list locked to one topic. */
export function TopicProblemsPage() {
  const { topicId } = useParams();
  if (!topicId || !TOPIC_BY_ID.has(topicId)) {
    return (
      <PageFrame crumbs={[{ label: 'Topics', to: '/topics' }, { label: 'Not found' }]}>
        <NotFound what="topic" />
      </PageFrame>
    );
  }
  const stats = topicStats().find((t) => t.topic.id === topicId)!;
  return <ProblemListPage key={topicId} lockedTopic={stats} />;
}
