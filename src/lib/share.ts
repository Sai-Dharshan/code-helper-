import { formatComplexity } from './complexity';
import type { FullProblem } from './schema';

/** Copy text to the clipboard, with a textarea fallback for older browsers. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\n+/g, ' ');

/** The Compare Approaches view as portable markdown. */
export function comparisonToMarkdown(p: FullProblem, url?: string): string {
  const pick = p.approaches.find((a) => a.id === p.comparison.editorsPick.approachId);
  const lines = [
    `# ${p.title}: approach comparison`,
    '',
    `${p.difficulty}${p.leetcodeNumber ? ` · LeetCode ${p.leetcodeNumber}` : ''}${url ? ` · ${url}` : ''}`,
    '',
    `## Editor's pick: ${p.comparison.editorsPick.headline}`,
    '',
    `**${pick?.name ?? ''}**. ${p.comparison.editorsPick.body}`,
    '',
    '## Side by side',
    '',
    '| Approach | Time | Space | Strength | Best for |',
    '|---|---|---|---|---|',
    ...p.approaches.map((a) => {
      const marks = [a.recommended ? '🏆' : '', a.mostOptimal ? '⚡' : ''].filter(Boolean).join(' ');
      return `| ${cell(a.name)}${marks ? ` ${marks}` : ''} | ${formatComplexity(a.time.value)} | ${formatComplexity(a.space.value)} | ${cell(a.strength)} | ${cell(a.bestFor)} |`;
    }),
    '',
    '## Tips',
    '',
    ...p.comparison.tips.map((t) => `- **${t.title}**: ${t.body}`),
    '',
  ];
  return lines.join('\n');
}
