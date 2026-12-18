import type { ReactNode } from 'react';
import { getTopic } from '../content/topics';
import type { Difficulty } from '../lib/schema';
import { DIFFICULTY_CLASSES, badgeClasses } from '../lib/theme';

/* ------------------------------------------------------------------ */
/*  Pills, chips and badges                                            */
/* ------------------------------------------------------------------ */

export function DifficultyPill({ difficulty, className = '' }: { difficulty: Difficulty; className?: string }) {
  return (
    <span
      className={`inline-flex h-[18px] items-center rounded border px-1.5 text-[10px] font-semibold uppercase tracking-wider ${DIFFICULTY_CLASSES[difficulty]} ${className}`}
    >
      {difficulty}
    </span>
  );
}

export function TopicChip({ id, className = '' }: { id: string; className?: string }) {
  const t = getTopic(id);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2 py-0.5 text-[11px] text-secondary ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: t.color }} aria-hidden />
      {t.label}
    </span>
  );
}

export function Badge({ children }: { children: string }) {
  return (
    <span className={`inline-flex items-center rounded px-1.5 py-[3px] text-[10px] font-semibold uppercase leading-none tracking-wide ${badgeClasses(children)}`}>
      {children}
    </span>
  );
}

/** Divider with a small letter-spaced label: "— HOW IT WORKS ———". */
export function SectionLabel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="h-px w-4 bg-line" aria-hidden />
      <span className="eyebrow whitespace-nowrap">{children}</span>
      <span className="h-px flex-1 bg-line" aria-hidden />
    </div>
  );
}

/** Small pie showing what fraction of hints have been opened. */
export function ProgressRing({ value, total, size = 16 }: { value: number; total: number; size?: number }) {
  if (total === 0) return null;
  const r = size / 2 - 2;
  const c = 2 * Math.PI * r;
  const frac = total > 0 ? Math.min(1, value / total) : 0;
  const label = total > 0 ? `${value} of ${total} hints opened` : 'No hints yet';
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} className="shrink-0">
      <title>{label}</title>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--bg-track-strong))" strokeWidth="2.5" />
      {frac > 0 && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={frac >= 1 ? 'rgb(var(--success))' : 'rgb(var(--text-primary))'}
          strokeWidth="2.5"
          strokeDasharray={`${c * frac} ${c}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      )}
    </svg>
  );
}
