import { TOPIC_BY_ID } from '../content/topics';
import { parsePythonRegions } from './pythonRegions';
import {
  TIP_KINDS,
  leetcodeUrl,
  parseProblemFile,
  type Approach,
  type FullProblemInput,
  type Hint,
  type Problem,
} from './schema';

/**
 * Shared by the browser loader (import.meta.glob) and the Node validator.
 * Parses every problem file with Zod and runs cross-file checks.
 */

export interface ProblemModule {
  /** File path, used for error messages and the NNN-slug.ts naming check. */
  file: string;
  /** The module's default export. */
  data: unknown;
}

export interface BuildResult {
  problems: Problem[];
  errors: string[];
  warnings: string[];
}

const FILE_NAME = /(?:^|\/)(\d{3})-([a-z0-9-]+)\.ts$/;

export function buildProblems(
  modules: ProblemModule[],
  pythonSources: Record<string, string>,
): BuildResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const problems: Problem[] = [];
  const seenSlug = new Map<string, string>();
  const seenOrder = new Map<number, string>();
  const seenLc = new Map<number, string>();

  const claim = <K,>(map: Map<K, string>, key: K | undefined, label: string, owner: string, err: (m: string) => void) => {
    if (key === undefined) return;
    const other = map.get(key);
    if (other) err(`duplicate ${label} ${String(key)} (also used by ${other})`);
    else map.set(key, owner);
  };

  for (const { file, data } of modules) {
    const short = file.replace(/^.*\/content\//, 'content/');
    const err = (msg: string) => errors.push(`${short}: ${msg}`);

    if (data === undefined) {
      err('has no default export (use `export default defineProblem({...})`)');
      continue;
    }
    const parsed = parseProblemFile(data);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        err(`${issue.path.join('.') || '(root)'}: ${issue.message}`);
      }
      continue;
    }
    const p = parsed.data;
    const before = errors.length;

    // --- file name ↔ order/slug
    const m = file.match(FILE_NAME);
    if (!m) err('file name must look like NNN-<slug>.ts (e.g. 063-candy.ts)');
    else {
      if (Number(m[1]) !== p.order) err(`file prefix ${m[1]} does not match order ${p.order}`);
      if (m[2] !== p.slug) err(`file slug "${m[2]}" does not match slug "${p.slug}"`);
    }

    // --- uniqueness
    claim(seenSlug, p.slug, 'slug', short, err);
    claim(seenOrder, p.order, 'order', short, err);
    claim(seenLc, p.leetcodeNumber, 'leetcodeNumber', short, err);

    // --- meta cross-checks
    if (p.leetcodeUrl !== leetcodeUrl(p.slug)) err(`leetcodeUrl should be ${leetcodeUrl(p.slug)}`);
    for (const t of p.topics) {
      if (!TOPIC_BY_ID.has(t)) err(`unknown topic "${t}" (register it in src/content/topics.ts)`);
    }
    if (new Set(p.topics).size !== p.topics.length) err('topics contain duplicates');
    if (!p.topics.includes(p.primaryTopic)) err(`primaryTopic "${p.primaryTopic}" must be listed in topics`);
    else if (p.topics[0] !== p.primaryTopic) warnings.push(`${short}: list primaryTopic first in topics`);

    if (p.stub === true) {
      if (errors.length === before) {
        const { stub: _stub, ...meta } = p;
        problems.push({ ...meta, isStub: true });
      }
      continue;
    }

    // --- full problem checks
    const full = p as FullProblemInput;
    checkApproaches(full, err, (w) => warnings.push(`${short}: ${w}`));

    // --- python: fill from solutions/python/<slug>.py
    const pySource = pythonSources[full.slug];
    let regions = new Map<string, string>();
    if (pySource === undefined) err(`missing solutions/python/${full.slug}.py`);
    else {
      const parsedPy = parsePythonRegions(pySource);
      parsedPy.errors.forEach((e) => err(`solutions/python/${full.slug}.py ${e}`));
      regions = parsedPy.regions;
      const ids = new Set(full.approaches.map((a) => a.id));
      for (const id of regions.keys()) {
        if (!ids.has(id)) err(`solutions/python/${full.slug}.py has region "${id}" but no approach with that id`);
      }
    }

    const approaches: Approach[] = full.approaches.map((a) => ({
      ...a,
      hints: a.hints.map((h): Hint => {
        if (h.kind !== 'code') return h;
        const fromFile = regions.get(a.id);
        if (pySource !== undefined && fromFile === undefined) {
          err(`approach "${a.id}": no "# @approach ${a.id}" region in solutions/python/${full.slug}.py`);
        }
        if (h.code.python !== undefined && fromFile !== undefined && h.code.python.trim() !== fromFile.trim()) {
          err(`approach "${a.id}": code.python differs from solutions/python/${full.slug}.py (remove it from the content file, the loader fills it in)`);
        }
        return { ...h, code: { ...h.code, python: fromFile ?? h.code.python ?? '' } };
      }),
    }));

    if (errors.length === before) {
      const { stub: _stub, ...rest } = full;
      problems.push({ ...rest, approaches, isStub: false });
    }
  }

  problems.sort((a, b) => a.order - b.order);
  problems.forEach((p, i) => {
    if (p.order !== i + 1) warnings.push(`order has a gap or offset near "${p.slug}" (expected ${i + 1}, got ${p.order})`);
  });
  return { problems, errors, warnings };
}

function checkApproaches(p: FullProblemInput, err: (m: string) => void, warn: (m: string) => void) {
  const ids = p.approaches.map((a) => a.id);
  if (new Set(ids).size !== ids.length) err('approach ids must be unique');

  const recommended = p.approaches.filter((a) => a.recommended);
  if (recommended.length !== 1) err(`exactly one approach must be recommended (found ${recommended.length})`);
  if (!p.approaches.some((a) => a.mostOptimal)) err('mark the best time/space approach with mostOptimal: true');

  const pick = p.comparison.editorsPick.approachId;
  if (!ids.includes(pick)) err(`editorsPick.approachId "${pick}" is not an approach id`);
  else if (recommended[0] && recommended[0].id !== pick) warn(`editor's pick "${pick}" is not the recommended approach`);

  const kinds = p.comparison.tips.map((t) => t.kind);
  for (const k of TIP_KINDS) if (!kinds.includes(k)) err(`comparison.tips is missing a "${k}" tip`);

  for (const a of p.approaches) {
    const hintKinds = a.hints.map((h) => h.kind).join(',');
    if (hintKinds !== 'intuition,walkthrough,code') {
      warn(`approach "${a.id}" hints are [${hintKinds}] (default is intuition, walkthrough, code)`);
    }
    if (!a.hints.some((h) => h.kind === 'code')) err(`approach "${a.id}" needs a code hint`);
    a.hints.forEach((h, i) => {
      if (h.kind !== 'walkthrough') return;
      h.rows.forEach((r, j) => {
        if (r.cells.length !== h.columns.length) {
          err(`approach "${a.id}" hint ${i + 1} row ${j + 1}: ${r.cells.length} cells for ${h.columns.length} columns`);
        }
        for (const x of r.highlight ?? []) {
          if (x >= r.cells.length) err(`approach "${a.id}" hint ${i + 1} row ${j + 1}: highlight index ${x} out of range`);
        }
      });
    });
  }
}
