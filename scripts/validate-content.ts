/**
 * npm run validate [-- --strict]
 *
 * 1. Zod-parses every src/content/problems/*.ts and runs the cross-checks in
 *    src/lib/problemCore.ts (file naming, unique slugs, registered topics,
 *    one recommended approach, 4 tips, walkthrough shapes, ...).
 * 2. Checks each full problem's Python regions against solutions/python/<slug>.py
 *    (the loader fills code.python from that file; inline copies must match).
 * 3. Checks solutions/tests/test_<slug>.py and solutions/cases/<slug>.json exist
 *    and that the cases cover all examples plus at least 3 edge cases.
 *
 * --strict also fails on stub problems and TODO markers.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildProblems } from '../src/lib/problemCore';

const root = path.resolve(import.meta.dirname, '..');
const strict = process.argv.includes('--strict');
const rel = (...p: string[]) => path.join(root, ...p);

const problemDir = rel('src/content/problems');
const files = fs.readdirSync(problemDir).filter((f) => f.endsWith('.ts')).sort();

const modules = await Promise.all(
  files.map(async (f) => {
    const mod = (await import(pathToFileURL(path.join(problemDir, f)).href)) as { default?: unknown };
    return { file: `src/content/problems/${f}`, data: mod.default };
  }),
);

const pyDir = rel('solutions/python');
const pythonSources: Record<string, string> = Object.fromEntries(
  fs
    .readdirSync(pyDir)
    .filter((f) => f.endsWith('.py'))
    .map((f) => [f.replace(/\.py$/, ''), fs.readFileSync(path.join(pyDir, f), 'utf8')]),
);

const { problems, errors, warnings } = buildProblems(modules, pythonSources);

const known = new Set(problems.map((p) => p.slug));
for (const slug of Object.keys(pythonSources)) {
  if (!known.has(slug)) warnings.push(`solutions/python/${slug}.py has no matching problem`);
}

let stubs = 0;
for (const p of problems) {
  if (p.isStub) {
    stubs++;
    if (strict) errors.push(`${p.slug}: still a stub`);
    continue;
  }
  const test = rel('solutions/tests', `test_${p.slug}.py`);
  if (!fs.existsSync(test)) errors.push(`${p.slug}: missing solutions/tests/test_${p.slug}.py`);

  const casesPath = rel('solutions/cases', `${p.slug}.json`);
  if (!fs.existsSync(casesPath)) {
    errors.push(`${p.slug}: missing solutions/cases/${p.slug}.json`);
  } else {
    try {
      const cases = JSON.parse(fs.readFileSync(casesPath, 'utf8')) as { method?: unknown; class?: unknown; cases?: unknown[] };
      if (typeof cases.method !== 'string' && typeof cases.class !== 'string') {
        errors.push(`${p.slug}: cases file needs a "method" name (or "class" for design problems)`);
      }
      const n = Array.isArray(cases.cases) ? cases.cases.length : 0;
      const need = p.examples.length + 3;
      if (n < need) errors.push(`${p.slug}: ${n} test cases, need at least ${need} (all ${p.examples.length} examples + 3 edge cases)`);
    } catch (e) {
      errors.push(`${p.slug}: solutions/cases/${p.slug}.json is not valid JSON (${(e as Error).message})`);
    }
  }

  const sources = [
    fs.readFileSync(rel('src/content/problems', files.find((f) => f.endsWith(`-${p.slug}.ts`))!), 'utf8'),
    pythonSources[p.slug] ?? '',
  ];
  if (sources.some((s) => /\bTODO\b/.test(s))) {
    (strict ? errors : warnings).push(`${p.slug}: contains TODO markers`);
  }
}

const full = problems.length - stubs;
console.log(`\nValidated ${files.length} problem files: ${full} complete, ${stubs} stub${stubs === 1 ? '' : 's'}.`);
if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  warnings.forEach((w) => console.log(`  ⚠ ${w}`));
}
if (errors.length) {
  console.error(`\n${errors.length} error(s):`);
  errors.forEach((e) => console.error(`  ✗ ${e}`));
  process.exit(1);
}
console.log('✓ content is valid\n');
