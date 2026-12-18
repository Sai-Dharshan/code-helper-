import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

/* ------------------------------------------------------------------ */
/*  Markdown: bold, inline code, lists and links render properly       */
/* ------------------------------------------------------------------ */

const blockComponents: Components = {
  p: ({ children }) => <p className="[&:not(:first-child)]:mt-3">{children}</p>,
  ul: ({ children }) => <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-stone-500">{children}</ul>,
  ol: ({ children }) => <ol className="mt-2 list-decimal space-y-1 pl-5 marker:text-stone-500">{children}</ol>,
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
