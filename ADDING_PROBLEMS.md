# Adding a problem

A problem is **one content file** plus its verified solutions. You never edit an index:
files in `src/content/problems/` are discovered automatically.

## 1. Scaffold

```bash
npm run new-problem
# or non-interactively:
npm run new-problem -- --title "Two Sum" --lc 1 --difficulty Easy --topics array,hash-table
```

This creates four files, with `order` set to the next number in the sheet:

| File | What goes in it |
|---|---|
| `src/content/problems/064-two-sum.ts` | statement, examples, constraints, approaches, hints, comparison |
| `solutions/python/two-sum.py` | one class per approach, between `# @approach <id>` and `# @end` |
| `solutions/cases/two-sum.json` | `{ method, cases: [{ name, args, expected }] }`, shared by pytest and Vitest |
| `solutions/tests/test_two-sum.py` | case runner plus a 200-input brute-vs-optimal cross-check |

## 2. Fill it in

- Write the statement **in your own words**. Markdown works everywhere (`**bold**`, `` `code` ``).
- Give 2–4 approaches, from naive to optimal. Mark exactly one `recommended: true`, and mark the best one `mostOptimal: true`.
- Each approach gets 3 hints: `intuition`, `walkthrough`, `code`. `063-candy.ts` is the reference.
- Leave `code.python` out of the content file. The site reads it from the `.py` region, where
  `class Solution__TwoPass` is shown as `class Solution`.
- Cover every example plus at least 3 edge cases in the cases JSON, then delete the `pytestmark = ...skip` line.
- New topic? Add one entry to `src/content/topics.ts`. It appears in the filters as soon as a problem uses it.

## 3. Check it

```bash
npm run validate && npm run pytest && npm test && npm run check:compile
```

`validate` fails on unknown topics, a file name that doesn't match `order`/`slug`, Python that drifted
from the solution file, missing tests, or too few cases. `npm run validate -- --strict` also fails on stubs and TODOs.

## Filled-in example (abridged)

```ts
// src/content/problems/064-two-sum.ts
import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code } from '../../lib/text';

export default defineProblem({
  order: 64, slug: 'two-sum', title: 'Two Sum', leetcodeNumber: 1,
  leetcodeUrl: leetcodeUrl('two-sum'), difficulty: 'Easy',
  topics: ['array', 'hash-table'], primaryTopic: 'array',
  statement: 'Given `nums` and `target`, return the indices of the **two** numbers that add up to `target`.',
  examples: [{ input: 'nums = [2,7,11,15], target = 9', output: '[0,1]' }],
  constraints: ['`2 <= nums.length <= 10^4`'],
  approaches: [
    { id: 'brute-force', name: 'Check Every Pair', time: { value: 'O(n^2)', note: 'All pairs.' },
      space: { value: 'O(1)', note: 'No extra storage.' }, strength: '…', bestFor: '…', hints: [/* 3 hints */] },
    { id: 'hash-map', name: 'One-Pass Hash Map', badges: ['TOP PICK'], recommended: true, mostOptimal: true,
      time: { value: 'O(n)', note: 'One pass.' }, space: { value: 'O(n)', note: 'Map of seen values.' },
      strength: '…', bestFor: '…', hints: [
        { kind: 'intuition', title: 'Intuition', idea: 'Remember what you have seen.', steps: ['…'], proTip: '…', pitfall: '…' },
        { kind: 'walkthrough', title: 'Dry run', exampleLabel: 'Trace on Example 1', columns: ['i', 'seen'],
          rows: [{ note: 'store 2', cells: ['0', '{2:0}'], highlight: [1] }], pseudocode: code`…` },
        { kind: 'code', title: 'Code', code: { cpp: code`…`, java: code`…`, javascript: code`…` },
          correctness: '…', edgeCases: ['…'] },
      ] },
  ],
  comparison: {
    editorsPick: { approachId: 'hash-map', headline: 'Best balance for interviews', body: '…' },
    tips: [{ kind: 'prefer', title: 'Reach for the map first', body: '…' }, /* optimize, avoid, watch */],
  },
});
```

```python
# solutions/python/two-sum.py
# @approach hash-map
class Solution__HashMap:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i, x in enumerate(nums):
            if target - x in seen:
                return [seen[target - x], i]
            seen[x] = i
# @end
```
