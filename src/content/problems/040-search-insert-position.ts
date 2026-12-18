import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 40,
  slug: 'search-insert-position',
  title: 'Search Insert Position',
  leetcodeNumber: 35,
  leetcodeUrl: leetcodeUrl('search-insert-position'),
  difficulty: 'Easy',
  topics: ['binary-search', 'array'],
  primaryTopic: 'binary-search',

  statement: md`
    Given a **sorted** array of **distinct** integers \`nums\` and a \`target\`, return the index of \`target\` if it is present. Otherwise, return the index where it **would be inserted** to keep the array sorted.

    Aim for \`O(log n)\` time.
  `,
  examples: [
    { input: 'nums = [1,3,5,6], target = 5', output: '2' },
    { input: 'nums = [1,3,5,6], target = 2', output: '1' },
    { input: 'nums = [1,3,5,6], target = 7', output: '4', explanation: 'It goes after every element.' },
  ],
  constraints: ['`1 <= nums.length <= 10^4`', '`-10^4 <= nums[i], target <= 10^4`', '`nums` is sorted and has distinct values'],

  approaches: [
    {
      id: 'linear-scan',
      name: 'Scan for the First ≥ Target',
      time: { value: 'O(n)', note: 'May scan the whole array.' },
      space: { value: 'O(1)', note: 'One index.' },
      strength: 'Defines the answer precisely: the first index whose value is not smaller than the target.',
      bestFor: 'Pinning down the definition before writing binary search.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Both "found" and "insert here" are the same index: the **first** position whose value is `>= target`.',
          steps: ['Walk the array.', 'Return the first `i` with `nums[i] >= target`.', 'If none, return `n`.'],
          proTip: '**Unify the cases.** "Where it is, or where it would go" is a single definition, the lower bound. Spotting that is what makes the binary search clean.',
          pitfall: 'Returning `-1` when the target is missing. The problem wants the insertion position instead.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,3,5,6]`, `target = 2`.',
          columns: ['i', 'nums[i]', '≥ 2?'],
          rows: [
            { note: '1 is smaller than 2.', cells: ['0', '1', 'no'] },
            { note: 'The first value not smaller than 2. Return **1**.', cells: ['1', '3', 'yes'], highlight: [2] },
          ],
          pseudocode: code`
            for i in 0 .. n-1
                if nums[i] ≥ target: return i
            return n
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int searchInsert(vector<int>& nums, int target) {
                      for (int i = 0; i < (int)nums.size(); i++)
                          if (nums[i] >= target) return i;
                      return nums.size();
                  }
              };
            `,
            java: code`
              class Solution {
                  public int searchInsert(int[] nums, int target) {
                      for (int i = 0; i < nums.length; i++)
                          if (nums[i] >= target) return i;
                      return nums.length;
                  }
              }
            `,
            javascript: code`
              var searchInsert = function (nums, target) {
                const i = nums.findIndex((x) => x >= target);
                return i === -1 ? nums.length : i;
              };
            `,
          },
          correctness: 'Everything before the first `nums[i] >= target` is smaller than the target, so inserting there keeps the order. If the target is present, that index is exactly where it sits.',
          edgeCases: ['A target smaller than everything gives 0.', 'A target larger than everything gives `n`.', 'O(n) misses the O(log n) requirement.'],
        },
      ],
    },
    {
      id: 'binary-search',
      name: 'Lower-Bound Binary Search',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(log n)', note: 'The search range halves each step.' },
      space: { value: 'O(1)', note: 'Two indexes.' },
      strength: 'The reusable lower-bound template with a half-open range.',
      bestFor: 'Interviews and every "first position where …" question.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Binary-search for the first index with `nums[i] >= target`. Keep a half-open range `[lo, hi)` that always contains the answer, with `hi = n` allowed for "after everything".',
          steps: [
            'Start with `lo = 0`, `hi = n`.',
            'While `lo < hi`: `mid = (lo + hi) // 2`.',
            'If `nums[mid] < target`, the answer is right of mid: `lo = mid + 1`.',
            'Otherwise mid could be the answer: `hi = mid`. Return `lo`.',
          ],
          proTip: '**One template, three questions.** "First ≥ target" (lower bound), "first > target" (upper bound) and "is it present?" all reuse this loop with a different comparison.',
          pitfall: 'Mixing up range styles, for example `hi = n - 1` with `while lo < hi`: then the answer `n` can never be returned and `target = 7` gives 3.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,3,5,6]`, `target = 2`.',
          columns: ['lo', 'hi', 'mid', 'nums[mid]', 'move'],
          rows: [
            { note: '3 ≥ 2, so the answer is at mid or before it.', cells: ['0', '4', '2', '5', 'hi = 2'], highlight: [4] },
            { note: '3 ≥ 2 again.', cells: ['0', '2', '1', '3', 'hi = 1'], highlight: [4] },
            { note: '1 < 2, so go right.', cells: ['0', '1', '0', '1', 'lo = 1'], highlight: [4] },
            { note: '`lo == hi`: return **1**.', cells: ['1', '1', '–', '–', 'done'] },
          ],
          pseudocode: code`
            lo ← 0;  hi ← n
            while lo < hi
                mid ← (lo + hi) / 2
                if nums[mid] < target: lo ← mid + 1
                else: hi ← mid
            return lo
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int searchInsert(vector<int>& nums, int target) {
                      int lo = 0, hi = nums.size();
                      while (lo < hi) {
                          int mid = lo + (hi - lo) / 2;
                          if (nums[mid] < target) lo = mid + 1;
                          else hi = mid;
                      }
                      return lo; // same as lower_bound(...) - nums.begin()
                  }
              };
            `,
            java: code`
              class Solution {
                  public int searchInsert(int[] nums, int target) {
                      int lo = 0, hi = nums.length;
                      while (lo < hi) {
                          int mid = lo + (hi - lo) / 2;
                          if (nums[mid] < target) lo = mid + 1;
                          else hi = mid;
                      }
                      return lo;
                  }
              }
            `,
            javascript: code`
              var searchInsert = function (nums, target) {
                let lo = 0, hi = nums.length;
                while (lo < hi) {
                  const mid = (lo + hi) >> 1;
                  if (nums[mid] < target) lo = mid + 1;
                  else hi = mid;
                }
                return lo;
              };
            `,
          },
          correctness: 'Invariant: every index before `lo` holds a value `< target`, and the value at `hi` (if `hi < n`) is `>= target`. Each step keeps this and shrinks `[lo, hi)`. When it is empty, `lo` is the first index `>= target`.',
          edgeCases: ['A one-element array works with no special case.', '`hi = n` lets the answer be "after the end".', 'Use `lo + (hi - lo) / 2` to avoid overflow in fixed-width languages.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'binary-search',
      headline: 'It is just lower bound',
      body: '"Index if found, otherwise insertion point" is the first index with `nums[i] ≥ target`. The half-open binary search finds it in O(log n), with no special cases.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for the lower-bound template', body: '`[lo, hi)` with `lo = mid + 1` / `hi = mid` solves the whole family.' },
      { kind: 'optimize', title: 'Optimize with library calls', body: '`bisect_left`, `lower_bound` and `Arrays.binarySearch` do this in production.' },
      { kind: 'avoid', title: 'Avoid mixed range conventions', body: 'Pick closed `[lo, hi]` or half-open `[lo, hi)` and keep it consistent everywhere.' },
      { kind: 'watch', title: 'Watch the end position', body: 'A target larger than everything must return `n`.' },
    ],
  },
});
