/**
 * Template tag for code and long markdown in content files.
 * - behaves like String.raw (backslashes are kept, so '\n' in code stays '\n')
 * - drops the first/last blank line and removes common indentation
 *
 *   code: { cpp: code`
 *     int main() {
 *       return 0;
 *     }
 *   ` }
 */
export function code(strings: TemplateStringsArray, ...values: unknown[]): string {
  // String.raw keeps escapes verbatim; undo the two escapes a template literal forces on us.
  const raw = String.raw({ raw: strings.raw }, ...values).replace(/\\`/g, '`').replace(/\\\$\{/g, '${');
  return dedent(raw);
}

/** Same as `code`, for markdown prose. */
export const md = code;

export function dedent(input: string): string {
  const lines = input.replace(/\r\n/g, '\n').split('\n');
  while (lines.length && lines[0].trim() === '') lines.shift();
  while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
  const indents = lines
    .filter((l) => l.trim() !== '')
    .map((l) => (l.match(/^[ \t]*/) ?? [''])[0].length);
  const min = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(Math.min(min, l.length - l.trimStart().length))).join('\n');
}
