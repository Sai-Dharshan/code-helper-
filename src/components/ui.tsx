import type { ReactNode } from 'react';
import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getTopic } from '../content/topics';
import type { Difficulty } from '../lib/schema';
import { DIFFICULTY_CLASSES, badgeClasses } from '../lib/theme';

/* ------------------------------------------------------------------ */
/*  Markdown: bold, inline code, lists and links render properly       */
/* ------------------------------------------------------------------ */

const blockComponents: Components = {
  p: ({ children }) => <p className="[&:not(:first-child)]:mt-3">{children}</p>,
  ul: ({ children }) => <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-stone-400">{children}</ul>,
  ol: ({ children }) => <ol className="mt-2 list-decimal space-y-1 pl-5 marker:text-stone-400">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold text-current">{children}</strong>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noreferrer" className="underline decoration-stone-300 underline-offset-2 hover:decoration-current">
      {children}
    </a>
  ),
  code: ({ children, className }) =>
    className ? (
      <code className={`${className} font-mono`}>{children}</code>
    ) : (
      <code className="rounded-[5px] bg-black/[0.06] px-[0.35em] py-[0.1em] font-mono text-[0.88em]">{children}</code>
    ),
  pre: ({ children }) => (
    <pre className="mt-3 overflow-x-auto rounded-lg border border-line bg-stone-50 p-3 text-[13px]">{children}</pre>
  ),
};

const inlineComponents: Components = { ...blockComponents, p: ({ children }) => <>{children}</> };

export function Md({ children, inline = false, className }: { children: string; inline?: boolean; className?: string }) {
  const md = (
    <Markdown remarkPlugins={[remarkGfm]} components={inline ? inlineComponents : blockComponents}>
      {children}
    </Markdown>
  );
  if (inline) return className ? <span className={className}>{md}</span> : md;
  return <div className={className}>{md}</div>;
}

/** `10^4` → `10⁴` inside constraint text. */
export function prettyMath(s: string): string {
  const sup: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  return s.replace(/\^(-?\d+)/g, (_, d: string) => [...d].map((c) => sup[c] ?? c).join(''));
}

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
    <span className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2 py-0.5 text-[11px] text-stone-600 ${className}`}>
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
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E7E5E4" strokeWidth="2.5" />
      {frac > 0 && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={frac >= 1 ? '#10B981' : '#111111'}
          strokeWidth="2.5"
          strokeDasharray={`${c * frac} ${c}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      )}
    </svg>
  );
}
