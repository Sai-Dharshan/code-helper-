/**
 * Runs after `vite build`: fails if the JavaScript needed for the first page
 * load (the entry script plus its modulepreloads) exceeds the budget.
 * Problem content, the problem page, Shiki and its grammars are lazy chunks and
 * do not count against it.
 */
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET_KB = 120; // gzipped
const dist = path.resolve(import.meta.dirname, '..', 'dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const initial = [...html.matchAll(/<(?:script[^>]+src|link[^>]+rel="modulepreload"[^>]+href)="\/?([^"]+\.js)"/g)].map((m) => m[1]);

let total = 0;
for (const file of new Set(initial)) {
  const kb = gzipSync(fs.readFileSync(path.join(dist, file))).length / 1024;
  total += kb;
  console.log(`  ${file.padEnd(40)} ${kb.toFixed(1)} kB gzip`);
}
console.log(`Initial JS: ${total.toFixed(1)} kB gzip (budget ${BUDGET_KB} kB)`);
if (total > BUDGET_KB) {
  console.error('✗ initial bundle is over budget: lazy-load the new dependency or raise the budget deliberately');
  process.exit(1);
}
