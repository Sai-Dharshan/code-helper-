import { useEffect, useState } from 'react';
import type { HighlighterCore } from 'shiki/core';
import type { CodeLang } from '../lib/schema';

/**
 * Shiki, loaded lazily with only the four languages we show and the
 * JavaScript regex engine (no WASM). Falls back to plain text until ready.
 */
let highlighter: Promise<HighlighterCore> | null = null;

function getHighlighter(): Promise<HighlighterCore> {
  highlighter ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
    ]);
    return createHighlighterCore({
      // both themes in one pass: light colours inline, dark ones as --shiki-dark (see index.css)
      themes: [import('@shikijs/themes/github-light'), import('@shikijs/themes/github-dark')],
      langs: [
        import('@shikijs/langs/python'),
        import('@shikijs/langs/cpp'),
        import('@shikijs/langs/java'),
        import('@shikijs/langs/javascript'),
      ],
      engine: createJavaScriptRegexEngine({ forgiving: true }),
    });
  })();
  return highlighter;
}

export function CodeBlock({ code, lang }: { code: string; lang: CodeLang }) {
  const [html, setHtml] = useState<{ key: string; html: string } | null>(null);
  const key = `${lang}\u0000${code}`;

  useEffect(() => {
    let live = true;
    getHighlighter()
      .then((h) => {
        if (live) setHtml({ key, html: h.codeToHtml(code, { lang, themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: 'light' }) });
      })
      .catch(() => {
        /* keep the plain fallback */
      });
    return () => {
      live = false;
    };
  }, [code, lang, key]);

  const ready = html?.key === key;
  return (
    <div className="scrollbar-thin relative overflow-x-auto rounded-xl border border-line bg-card px-4 py-4 font-mono text-[13px] leading-6" tabIndex={0} role="region" aria-label={`${lang} code`}>
      {ready ? (
        // Shiki escapes the source; the input is our own reviewed content.
        <div className="shiki-host" dangerouslySetInnerHTML={{ __html: html.html }} />
      ) : (
        <pre className="text-strong">
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}
