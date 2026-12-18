/**
 * The Python solution file is the single source of truth for `code.python`.
 *
 * solutions/python/<slug>.py contains one region per approach:
 *
 *   # @approach two-pass
 *   class Solution__TwoPass:
 *       def candy(self, ratings: List[int]) -> int:
 *           ...
 *   # @end
 *
 * On the site the region is shown with class-name suffixes after `__`
 * stripped, so `Solution__TwoPass` displays as `Solution` (paste-ready for
 * LeetCode) while the file can still hold every approach side by side.
 */

export interface PythonRegions {
  regions: Map<string, string>;
  errors: string[];
}

const START = /^#\s*@approach\s+([a-z0-9-]+)\s*$/;
const END = /^#\s*@end\s*$/;

export function parsePythonRegions(source: string): PythonRegions {
  const regions = new Map<string, string>();
  const errors: string[] = [];
  let current: { id: string; lines: string[] } | null = null;

  const lines = source.replace(/\r\n/g, '\n').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    const start = trimmed.match(START);
    if (start) {
      if (current) errors.push(`line ${i + 1}: region "${current.id}" is not closed before "${start[1]}" starts`);
      if (regions.has(start[1])) errors.push(`line ${i + 1}: duplicate region "${start[1]}"`);
      current = { id: start[1], lines: [] };
      continue;
    }
    if (END.test(trimmed)) {
      if (!current) errors.push(`line ${i + 1}: "# @end" without a matching "# @approach"`);
      else regions.set(current.id, toDisplay(current.lines.join('\n')));
      current = null;
      continue;
    }
    current?.lines.push(lines[i]);
  }
  if (current) errors.push(`region "${current.id}" is never closed with "# @end"`);
  return { regions, errors };
}

/** `Solution__TwoPass` → `Solution`, then trim blank edges. */
export function toDisplay(code: string): string {
  return code
    .replace(/\b([A-Z][A-Za-z0-9]*?)__[A-Za-z0-9_]+\b/g, '$1')
    .replace(/^\s*\n/, '')
    .replace(/\s+$/, '');
}
