import { Check, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ACTIVE_TOPICS, PROBLEMS } from '../lib/loadProblems';
import { useProgress } from '../lib/progress';
import { searchScore } from '../lib/search';

/** Right-side slide-over listing every problem; current one is a dark pill. */
export function ProblemsDrawer({ open, onClose, currentSlug }: { open: boolean; onClose: () => void; currentSlug: string }) {
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('');
  const progress = useProgress();
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const currentRef = useRef<HTMLAnchorElement>(null);

  const items = useMemo(
    () => PROBLEMS.filter((p) => (!topic || p.topics.includes(topic)) && searchScore(p, q) > 0),
    [q, topic],
  );

  // focus management: focus search on open, restore focus on close
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    searchRef.current?.focus();
    currentRef.current?.scrollIntoView({ block: 'center' });
    return () => previous?.focus?.();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Tab' && panelRef.current) {
        // keep focus inside the drawer
        const focusables = panelRef.current.querySelectorAll<HTMLElement>('a[href], button, input, select');
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 animate-fade-in bg-overlay/25 dark:bg-overlay/60" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        className="absolute right-0 top-0 flex h-full w-full max-w-[380px] animate-slide-in flex-col bg-card shadow-drawer dark:border-l dark:border-line"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-5">
          <h2 id="drawer-title" className="text-[15px] font-medium">
            All problems
          </h2>
          <button type="button" onClick={onClose} className="rounded text-sm text-muted hover:text-primary">
            Close
          </button>
        </div>

        <div className="flex shrink-0 gap-2 border-b border-line px-4 py-3">
          <label className="relative flex-1">
            <span className="sr-only">Search problems</span>
            <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
            <input
              ref={searchRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search"
              className="h-9 w-full rounded-lg border border-input bg-card pl-8 pr-2 text-sm placeholder:text-muted focus:border-line-stronger"
            />
          </label>
          <label>
            <span className="sr-only">Filter by topic</span>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="h-9 max-w-[140px] rounded-lg border border-input bg-card px-2 text-sm text-body"
            >
              <option value="">All topics</option>
              {ACTIVE_TOPICS.map((t) => (
                <option key={t.topic.id} value={t.topic.id}>
                  {t.topic.label} ({t.count})
                </option>
              ))}
            </select>
          </label>
        </div>

        <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 py-2" aria-label="Problems">
          {items.length === 0 && <p className="px-3 py-8 text-center text-sm text-muted">No problems match.</p>}
          <ol>
            {items.map((p) => {
              const current = p.slug === currentSlug;
              const solved = !!progress.solved[p.slug];
              return (
                <li key={p.slug}>
                  <Link
                    ref={current ? currentRef : undefined}
                    to={`/problems/${p.slug}`}
                    onClick={onClose}
                    aria-current={current ? 'page' : undefined}
                    className={`flex items-start gap-3 rounded-xl px-2.5 py-2.5 transition-colors ${
                      current ? 'bg-primary text-primary-fg' : 'text-strong hover:bg-subtle'
                    }`}
                  >
                    <span
                      className={`mt-px flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full px-1 text-[11px] font-medium ${
                        current ? 'bg-primary-fg/15 text-primary-fg' : 'bg-muted text-secondary'
                      }`}
                    >
                      {p.order}
                    </span>
                    <span className="flex-1 text-[14px] leading-snug">{p.title}</span>
                    {solved && (
                      <Check size={14} className={`mt-1 shrink-0 ${current ? 'text-emerald-300 dark:text-emerald-700' : 'text-emerald-600 dark:text-emerald-300'}`} aria-label="Solved" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </div>
  );
}
