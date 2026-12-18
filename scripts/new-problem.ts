/**
 * npm run new-problem
 * npm run new-problem -- --title "Two Sum" --lc 1 --difficulty Easy --topics array,hash-table
 *
 * Writes, with `order` set to the next number:
 *   src/content/problems/NNN-<slug>.ts    (valid, pre-filled with TODOs)
 *   solutions/python/<slug>.py            (one region per approach)
 *   solutions/tests/test_<slug>.py        (cases + randomized cross-check)
 *   solutions/cases/<slug>.json           (example + edge cases, shared with Vitest)
 */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { TOPIC_BY_ID, TOPICS } from '../src/content/topics';

const root = path.resolve(import.meta.dirname, '..');
const rel = (...p: string[]) => path.join(root, ...p);

function flag(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
async function ask(question: string, fallback?: string): Promise<string> {
  const answer = (await rl.question(fallback ? `${question} (${fallback}): ` : `${question}: `)).trim();
  return answer || fallback || '';
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const title = flag('title') ?? (await ask('Title'));
if (!title) throw new Error('A title is required.');
const slug = flag('slug') ?? (flag('title') ? slugify(title) : await ask('Slug', slugify(title)));
const lcRaw = flag('lc') ?? (await ask('LeetCode #', ''));
const lc = lcRaw ? Number(lcRaw) : undefined;
if (lcRaw && !Number.isInteger(lc)) throw new Error(`"${lcRaw}" is not a number.`);

let difficulty = flag('difficulty') ?? (await ask('Difficulty [Easy/Medium/Hard]', 'Medium'));
difficulty = difficulty[0].toUpperCase() + difficulty.slice(1).toLowerCase();
if (!['Easy', 'Medium', 'Hard'].includes(difficulty)) throw new Error(`Unknown difficulty "${difficulty}".`);

const topicsRaw =
  flag('topics') ??
  (await ask(`Topics, primary first, comma separated\n  known: ${TOPICS.map((t) => t.id).join(', ')}\n `));
const topics = topicsRaw.split(',').map((t) => t.trim()).filter(Boolean);
const unknown = topics.filter((t) => !TOPIC_BY_ID.has(t));
if (!topics.length) throw new Error('At least one topic is required.');
if (unknown.length) throw new Error(`Unknown topic(s): ${unknown.join(', ')}. Register them in src/content/topics.ts first.`);
rl.close();

const problemDir = rel('src/content/problems');
const existing = fs.readdirSync(problemDir).filter((f) => /^\d{3}-.*\.ts$/.test(f));
if (existing.some((f) => f.slice(4, -3) === slug)) throw new Error(`A problem with slug "${slug}" already exists.`);
const order = existing.reduce((max, f) => Math.max(max, Number(f.slice(0, 3))), 0) + 1;
const file = `${String(order).padStart(3, '0')}-${slug}.ts`;

const method = slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());

const content = `import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

// TODO: fill in every field, then run \`npm run validate\`, \`npm run pytest\` and \`npm test\`.
// See 063-candy.ts for a complete example.
export default defineProblem({
  order: ${order},
  slug: '${slug}',
  title: ${JSON.stringify(title)},${lc ? `\n  leetcodeNumber: ${lc},` : ''}
  leetcodeUrl: leetcodeUrl('${slug}'),
  difficulty: '${difficulty}',
  topics: [${topics.map((t) => `'${t}'`).join(', ')}],
  primaryTopic: '${topics[0]}',

  statement: md\`
    TODO: restate the problem in your own words. Inline \\\`code\\\` and **bold** render as markdown.
  \`,
  examples: [{ input: 'TODO', output: 'TODO', explanation: 'TODO' }],
  constraints: ['TODO'],

  approaches: [
${['brute-force', 'optimal']
  .map(
    (id, i) => `    {
      id: '${id}',
      name: '${i === 0 ? 'Brute Force' : 'Optimal'}',${i === 1 ? "\n      badges: ['TOP PICK'],\n      recommended: true,\n      mostOptimal: true," : ''}
      time: { value: 'O(n)', note: 'TODO' },
      space: { value: 'O(1)', note: 'TODO' },
      strength: 'TODO',
      bestFor: 'TODO',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'TODO',
          steps: ['TODO'],
          proTip: 'TODO: a transferable pattern.',
          pitfall: 'TODO: a real bug people write.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1',
          columns: ['step', 'state'],
          rows: [{ note: 'TODO', cells: ['1', 'TODO'], highlight: [1] }],
          pseudocode: code\`
            TODO
          \`,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            // python comes from solutions/python/${slug}.py (region "${id}")
            cpp: code\`
              // TODO
            \`,
            java: code\`
              // TODO
            \`,
            javascript: code\`
              // TODO
            \`,
          },
          correctness: 'TODO',
          edgeCases: ['TODO'],
        },
      ],
    },`,
  )
  .join('\n')}
  ],

  comparison: {
    editorsPick: { approachId: 'optimal', headline: 'TODO', body: 'TODO' },
    tips: [
      { kind: 'prefer', title: 'Reach for … first', body: 'TODO' },
      { kind: 'optimize', title: 'Optimize when …', body: 'TODO' },
      { kind: 'avoid', title: 'Avoid …', body: 'TODO' },
      { kind: 'watch', title: 'Watch …', body: 'TODO' },
    ],
  },
});
`;

const python = `"""${title}${lc ? ` (LeetCode ${lc})` : ''}. One class per approach.

Regions are shown on the site; \`__Suffix\` is stripped from class names.
"""
from typing import List


# @approach brute-force
class Solution__BruteForce:
    def ${method}(self, *args):
        raise NotImplementedError  # TODO
# @end


# @approach optimal
class Solution__Optimal:
    def ${method}(self, *args):
        raise NotImplementedError  # TODO
# @end
`;

const test = `import copy
import random

import pytest

from solution_loader import approach_classes, case_params, load_cases

SLUG = "${slug}"
APPROACHES = approach_classes(SLUG)
METHOD = load_cases(SLUG)["method"]

# TODO: remove this line once the solutions are implemented.
pytestmark = pytest.mark.skip(reason="${slug}: solutions not implemented yet")


@pytest.mark.parametrize("approach,case", case_params(SLUG))
def test_cases(approach, case):
    args = copy.deepcopy(case["args"])
    assert getattr(APPROACHES[approach](), METHOD)(*args) == case["expected"]


def test_randomized_cross_check():
    rng = random.Random(${lc ?? order})
    brute = getattr(APPROACHES["brute-force"](), METHOD)
    for _ in range(200):
        args = [[rng.randint(-5, 5) for _ in range(rng.randint(0, 8))]]  # TODO: shape the input
        expected = brute(*copy.deepcopy(args))
        for aid, cls in APPROACHES.items():
            assert getattr(cls(), METHOD)(*copy.deepcopy(args)) == expected, (aid, args)
`;

const cases = {
  method,
  cases: [
    { name: 'example 1', args: ['TODO'], expected: 'TODO' },
    { name: 'edge: minimal input', args: ['TODO'], expected: 'TODO' },
    { name: 'edge: duplicates', args: ['TODO'], expected: 'TODO' },
    { name: 'edge: maximum shape', args: ['TODO'], expected: 'TODO' },
  ],
};

const outputs: [string, string][] = [
  [rel('src/content/problems', file), content],
  [rel('solutions/python', `${slug}.py`), python],
  [rel('solutions/tests', `test_${slug}.py`), test],
  [rel('solutions/cases', `${slug}.json`), `${JSON.stringify(cases, null, 2)}\n`],
];
for (const [p] of outputs) {
  if (fs.existsSync(p)) throw new Error(`${path.relative(root, p)} already exists, not overwriting.`);
}
for (const [p, body] of outputs) fs.writeFileSync(p, body);

console.log(`\nCreated problem #${order} "${title}":`);
outputs.forEach(([p]) => console.log(`  + ${path.relative(root, p)}`));
console.log('\nNext: fill in the TODOs, then run `npm run validate && npm run pytest && npm test`.\n');
