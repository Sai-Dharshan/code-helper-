import {
  ArrowRight,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock,
  Copy,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { formatComplexity } from '../lib/complexity';
import { setLang, useProgress } from '../lib/progress';
import { CODE_LANGS, type CodeLang } from '../lib/constants';
import type { Approach, CodeHint, IntuitionHint, WalkthroughHint } from '../lib/schema';
import { copyText } from '../lib/share';
import { approachColor, withAlpha } from '../lib/theme';
import { CodeBlock } from './CodeBlock';
import { useToast } from './Toast';
import { Badge, SectionLabel } from './ui';
import { Md } from './Markdown';

/* ------------------------------------------------------------------ */
/*  Approach cards                                                     */
/* ------------------------------------------------------------------ */

export function ApproachCards({
  approaches,
  selected,
  onSelect,
}: {
  approaches: Approach[];
  selected: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="scrollbar-thin relative -mx-1 flex gap-3 overflow-x-auto px-1 pb-1 pt-px" role="group" aria-label="Approaches">
      {approaches.map((a, i) => {
        const active = i === selected;
        return (
          <button
            key={a.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(i)}
            title={`${a.name} (press ${i + 1})`}
            className={`flex w-[216px] shrink-0 flex-col rounded-xl border bg-white px-3 pb-2.5 pt-2.5 text-left transition-colors ${
              active ? 'border-ink ring-1 ring-ink' : 'border-line hover:border-stone-300'
            }`}
          >
            <span className="flex h-5 items-center justify-between gap-2">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: approachColor(i) }} aria-hidden />
              <span className="flex gap-1">
                {a.badges?.map((b) => <Badge key={b}>{b}</Badge>)}
              </span>
            </span>
            <span className="mt-1 text-[13px] font-medium leading-snug text-ink">{a.name}</span>
            <span className="mt-1 font-mono text-[11px] text-stone-500">
              <span className="sr-only">Time </span>
              {formatComplexity(a.time.value)}
              <span aria-hidden> · </span>
              <span className="sr-only">, space </span>
              {formatComplexity(a.space.value)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hint panel (header, body, footer navigation)                       */
/* ------------------------------------------------------------------ */

export function HintPanel({
  approach,
  approachIndex,
  hintIndex,
  revealed,
  onGo,
  onCompare,
}: {
  approach: Approach;
  approachIndex: number;
  hintIndex: number;
  revealed: number;
  onGo: (hintIndex: number) => void;
  onCompare: () => void;
}) {
  const hint = approach.hints[hintIndex];
  const total = approach.hints.length;
  const color = approachColor(approachIndex);
  const isLast = hintIndex >= total - 1;

  return (
    <section className="card overflow-hidden" aria-labelledby="hint-title">
      <header className="border-b border-line px-5 pb-5 pt-6 sm:px-6">
        <p className="eyebrow">
          {approach.name} · Hint {hintIndex + 1} of {total}
        </p>
        <h2 id="hint-title" className="mt-1.5 text-[22px] font-medium tracking-tight text-ink">
          {hint.title}
        </h2>
      </header>

      <div className="px-5 py-6 sm:px-6" key={`${approach.id}-${hintIndex}`}>
        {hint.kind === 'intuition' && <IntuitionBody hint={hint} approach={approach} />}
        {hint.kind === 'walkthrough' && <WalkthroughBody hint={hint} color={color} />}
        {hint.kind === 'code' && <CodeBody hint={hint} color={color} />}
      </div>

      <footer className="flex items-center justify-between border-t border-line px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={() => onGo(hintIndex - 1)}
          disabled={hintIndex === 0}
          className="inline-flex items-center gap-1 rounded-md text-sm text-stone-500 transition-colors hover:text-ink disabled:cursor-not-allowed disabled:text-stone-300"
        >
          <ChevronLeft size={16} aria-hidden /> Previous hint
        </button>

        <div className="flex items-center gap-1.5" role="group" aria-label="Hints">
          {approach.hints.map((h, i) => {
            const locked = i >= revealed && i !== hintIndex;
            const current = i === hintIndex;
            return (
              <button
                key={i}
                type="button"
                onClick={() => !locked && onGo(i)}
                disabled={locked}
                aria-current={current ? 'step' : undefined}
                aria-label={`Hint ${i + 1}: ${h.title}${locked ? ' (locked)' : ''}`}
                title={locked ? 'Reveal the earlier hints first' : h.title}
                className={`h-1.5 rounded-full transition-all ${
                  current ? 'w-6 bg-ink' : locked ? 'w-1.5 cursor-not-allowed bg-stone-200' : 'w-1.5 bg-stone-300 hover:bg-stone-500'
                }`}
              />
            );
          })}
        </div>

        {isLast ? (
          <button
            type="button"
            onClick={onCompare}
            className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-ink hover:underline"
          >
            Compare approaches <ArrowRight size={15} aria-hidden />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onGo(hintIndex + 1)}
            className="inline-flex items-center gap-1 rounded-md text-sm font-medium text-ink hover:underline"
          >
            Next hint <ChevronRight size={16} aria-hidden />
          </button>
        )}
      </footer>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Hint 1: Intuition                                                  */
/* ------------------------------------------------------------------ */

function IntuitionBody({ hint, approach }: { hint: IntuitionHint; approach: Approach }) {
  return (
    <div>
      <Md className="text-[15px] leading-relaxed text-stone-700">{hint.idea}</Md>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-rose-700">
            <Clock size={14} aria-hidden /> Time
          </p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-rose-700">{formatComplexity(approach.time.value)}</p>
          <Md inline className="mt-1 block text-xs leading-relaxed text-rose-700">
            {approach.time.note}
          </Md>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
            <Box size={14} aria-hidden /> Space
          </p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-emerald-800">{formatComplexity(approach.space.value)}</p>
          <Md inline className="mt-1 block text-xs leading-relaxed text-emerald-700">
            {approach.space.note}
          </Md>
        </div>
      </div>

      <SectionLabel className="mt-7">How it works</SectionLabel>
      <ol className="mt-4 space-y-3.5">
        {hint.steps.map((step, i) => (
          <li key={i} className="flex items-start gap-3">
            <span
              className="mt-px flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-white"
              aria-hidden
            >
              {i + 1}
            </span>
            <Md inline className="text-[15px] leading-relaxed text-stone-800">
              {step}
            </Md>
          </li>
        ))}
      </ol>

      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-violet-200 bg-violet-50 p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-violet-700">
            <Sparkles size={14} aria-hidden /> Pro tip
          </p>
          <Md className="mt-2 text-sm leading-relaxed text-violet-700">{hint.proTip}</Md>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-800">
            <CircleAlert size={14} aria-hidden /> Common pitfall
          </p>
          <Md className="mt-2 text-sm leading-relaxed text-amber-800">{hint.pitfall}</Md>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hint 2: Walkthrough / dry run                                      */
/* ------------------------------------------------------------------ */

function WalkthroughBody({ hint, color }: { hint: WalkthroughHint; color: string }) {
  return (
    <div>
      <Md className="text-[15px] leading-relaxed text-stone-700">{hint.exampleLabel}</Md>

      <div className="scrollbar-thin relative mt-4 overflow-x-auto rounded-xl border border-line">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Step-by-step trace. Highlighted cells changed on that step.</caption>
          <thead className="bg-stone-50 text-[11px] uppercase tracking-wide text-stone-500">
            <tr>
              <th scope="col" className="w-10 px-3 py-2.5 font-medium">#</th>
              {hint.columns.map((c) => (
                <th key={c} scope="col" className="whitespace-nowrap px-3 py-2.5 text-center font-mono font-medium normal-case tracking-normal">
                  {c}
                </th>
              ))}
              <th scope="col" className="min-w-[240px] px-3 py-2.5 font-medium">What happens</th>
            </tr>
          </thead>
          <tbody>
            {hint.rows.map((row, r) => (
              <tr key={r} className="border-t border-line align-top">
                <td className="px-3 py-2.5 font-mono text-xs text-stone-500">{r + 1}</td>
                {row.cells.map((cell, c) => {
                  const hot = row.highlight?.includes(c);
                  return (
                    <td key={c} className="whitespace-nowrap px-2 py-2 text-center">
                      <span
                        className={`inline-flex min-w-[1.75rem] justify-center rounded-md px-1.5 py-0.5 font-mono text-[13px] ${
                          hot ? 'font-semibold text-ink' : 'text-stone-700'
                        }`}
                        style={hot ? { backgroundColor: withAlpha(color, 0.14), boxShadow: `inset 0 0 0 1px ${withAlpha(color, 0.45)}` } : undefined}
                      >
                        {cell}
                        {hot && <span className="sr-only"> (changed)</span>}
                      </span>
                    </td>
                  );
                })}
                <td className="px-3 py-2.5 text-[13px] leading-relaxed text-stone-600">
                  <Md inline>{row.note}</Md>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex items-center gap-2 text-xs text-stone-500">
        <span
          className="inline-block h-3 w-3 rounded"
          style={{ backgroundColor: withAlpha(color, 0.14), boxShadow: `inset 0 0 0 1px ${withAlpha(color, 0.45)}` }}
          aria-hidden
        />
        Bold, highlighted cells changed on that step.
      </p>

      <SectionLabel className="mt-7">Pseudocode</SectionLabel>
      <pre className="scrollbar-thin mt-4 overflow-x-auto rounded-xl border border-line bg-stone-50 px-4 py-4 font-mono text-[13px] leading-6 text-stone-800">
        {hint.pseudocode}
      </pre>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hint 3: Code                                                       */
/* ------------------------------------------------------------------ */

const LANG_LABEL: Record<CodeLang, string> = { python: 'Python', cpp: 'C++', java: 'Java', javascript: 'JavaScript' };

function CodeBody({ hint, color }: { hint: CodeHint; color: string }) {
  const { lang } = useProgress();
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const ok = await copyText(hint.code[lang]);
    if (ok) {
      setCopied(true);
      toast(`${LANG_LABEL[lang]} solution copied`);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Language" className="inline-flex rounded-lg border border-line bg-stone-50 p-0.5">
          {CODE_LANGS.map((l) => (
            <button
              key={l}
              type="button"
              role="tab"
              aria-selected={l === lang}
              onClick={() => setLang(l)}
              className={`h-7 rounded-md px-3 text-xs font-medium transition-colors ${
                l === lang ? 'bg-white text-ink shadow-sm ring-1 ring-line' : 'text-stone-500 hover:text-ink'
              }`}
            >
              {LANG_LABEL[l]}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={copy}
          className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line bg-white px-2.5 text-xs text-stone-600 transition-colors hover:text-ink"
        >
          {copied ? <Check size={13} className="text-emerald-600" aria-hidden /> : <Copy size={13} aria-hidden />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="mt-3" role="tabpanel" aria-label={`${LANG_LABEL[lang]} code`}>
        <CodeBlock code={hint.code[lang]} lang={lang} />
      </div>

      <SectionLabel className="mt-7">Why this is correct</SectionLabel>
      <Md className="mt-3 text-[15px] leading-relaxed text-stone-700">{hint.correctness}</Md>

      <SectionLabel className="mt-7">Edge cases</SectionLabel>
      <ul className="mt-3 space-y-2">
        {hint.edgeCases.map((e, i) => (
          <li key={i} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-stone-700">
            <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden />
            <Md inline className="min-w-0">{e}</Md>
          </li>
        ))}
      </ul>
    </div>
  );
}
