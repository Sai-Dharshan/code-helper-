import { CircleAlert, CircleCheck, Sparkles, Trophy, Zap } from 'lucide-react';
import { complexityRank, formatComplexity } from '../lib/complexity';
import type { FullProblem, TipKind } from '../lib/schema';
import { TIP_STYLE, approachColor } from '../lib/theme';
import { Md } from './Markdown';

const TIP_ICON: Record<TipKind, typeof Zap> = {
  prefer: CircleCheck,
  optimize: Zap,
  avoid: CircleAlert,
  watch: Sparkles,
};

export function CompareView({ problem, onPick }: { problem: FullProblem; onPick: (index: number) => void }) {
  const { editorsPick, tips } = problem.comparison;
  const pickIndex = problem.approaches.findIndex((a) => a.id === editorsPick.approachId);

  return (
    <div className="space-y-5">
      {/* Editor's pick */}
      <section
        className="rounded-2xl px-6 py-6 text-white sm:px-7 sm:py-7 dark:border dark:border-amber-400/20"
        style={{ background: 'linear-gradient(135deg, rgb(var(--pick-from)) 0%, rgb(var(--pick-to)) 100%)' }}
        aria-labelledby="editors-pick"
      >
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-eyebrow text-pick-gold">
          <Trophy size={15} aria-hidden /> Editor's pick
          {pickIndex >= 0 && (
            <span className="normal-case tracking-normal text-inverse-faint">· {problem.approaches[pickIndex].name}</span>
          )}
        </p>
        <h3 id="editors-pick" className="mt-2.5 text-2xl font-semibold tracking-tight sm:text-[26px]">
          {editorsPick.headline}
        </h3>
        <Md className="mt-2 max-w-3xl text-[15px] leading-relaxed text-inverse-muted">{editorsPick.body}</Md>
      </section>

      {/* Side by side */}
      <section className="card overflow-hidden" aria-labelledby="side-by-side">
        <header className="border-b border-line px-6 py-5">
          <h3 id="side-by-side" className="text-lg font-medium tracking-tight">
            All approaches side by side
          </h3>
          <p className="mt-0.5 text-xs text-muted">Tap any approach to view its guided walkthrough</p>
        </header>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {problem.approaches.map((a, i) => {
            const color = approachColor(i);
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => onPick(i)}
                className={`group flex flex-col border-b border-line px-5 py-5 text-left transition-colors last:border-b-0 hover:bg-subtle sm:border-r lg:border-b-0 ${
                  a.recommended ? 'bg-subtle/80' : ''
                }`}
                aria-label={`Open guided hints for ${a.name}`}
              >
                <span className="flex h-5 items-center justify-between">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} aria-hidden />
                  <span className="flex items-center gap-1.5">
                    {a.recommended && (
                      <span title="Recommended" className="text-amber-600 dark:text-amber-400">
                        <Trophy size={16} aria-hidden />
                        <span className="sr-only">Recommended</span>
                      </span>
                    )}
                    {a.mostOptimal && (
                      <span title="Most optimal" style={{ color }}>
                        <Zap size={16} aria-hidden />
                        <span className="sr-only">Most optimal</span>
                      </span>
                    )}
                  </span>
                </span>
                <span className="mt-2.5 min-h-[2.75rem] text-[15px] font-medium leading-snug text-primary group-hover:underline">
                  {a.name}
                </span>

                <ComplexityBar label="Time" value={a.time.value} rank={complexityRank(a.time.value, a.time.rank)} color={color} />
                <ComplexityBar label="Space" value={a.space.value} rank={complexityRank(a.space.value, a.space.rank)} color={color} />

                <span className="mt-4 block border-t border-line pt-4">
                  <span className="block text-[11px] uppercase tracking-wide text-muted">Strength</span>
                  <Md inline className="mt-1 block text-[13px] leading-relaxed text-body">
                    {a.strength}
                  </Md>
                  <span className="mt-3 block text-[11px] uppercase tracking-wide text-muted">Best for</span>
                  <Md inline className="mt-1 block text-[13px] leading-relaxed text-body">
                    {a.bestFor}
                  </Md>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Tips */}
      <section className="grid gap-4 sm:grid-cols-2" aria-label="Tips">
        {tips.map((t) => {
          const Icon = TIP_ICON[t.kind];
          return (
            <article key={t.kind + t.title} className="card px-5 py-5">
              <h4 className="flex items-center gap-3 text-[15px] font-medium text-primary">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${TIP_STYLE[t.kind].ring}`}>
                  <Icon size={16} aria-hidden />
                </span>
                <span>
                  <span className="sr-only">{TIP_STYLE[t.kind].label}: </span>
                  {t.title}
                </span>
              </h4>
              <Md className="mt-3 text-sm leading-relaxed text-secondary">{t.body}</Md>
            </article>
          );
        })}
      </section>
    </div>
  );
}

function ComplexityBar({ label, value, rank, color }: { label: string; value: string; rank: number; color: string }) {
  const pretty = formatComplexity(value);
  return (
    <span className="mt-3 block" role="img" aria-label={`${label} ${pretty}: ${rank} of 5`}>
      <span className="flex items-end justify-between">
        <span className="text-[11px] uppercase tracking-wide text-muted">{label}</span>
        <span className="font-mono text-[13px] font-medium text-primary">{pretty}</span>
      </span>
      <span className="mt-1.5 flex gap-1" aria-hidden>
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className="h-1 flex-1 rounded-full" style={{ backgroundColor: i < rank ? color : 'rgb(var(--bg-track-strong))' }} />
        ))}
      </span>
    </span>
  );
}
