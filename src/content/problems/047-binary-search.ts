import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 47,
  slug: 'binary-search',
  title: 'Binary Search',
  leetcodeNumber: 704,
  leetcodeUrl: leetcodeUrl('binary-search'),
  difficulty: 'Easy',
  topics: ['binary-search', 'array'],
  primaryTopic: 'binary-search',

  statement: md`
    Given a **sorted** (ascending) array of **distinct** integers \`nums\` and a \`target\`, return the target’s index, or \`-1\` if it is not present.

    The solution must run in \`O(log n)\` time.
  `,
  examples: [
    { input: 'nums = [-1,0,3,5,9,12], target = 9', output: '4' },
    { input: 'nums = [-1,0,3,5,9,12], target = 2', output: '-1' },
  ],
  constraints: ['`1 <= nums.length <= 10^4`', '`-10^4 < nums[i], target < 10^4`', 'Values are distinct and sorted ascending'],

  approaches: [
    {
      id: 'linear-scan',
      name: 'Linear Scan',
      time: { value: 'O(n)', note: 'Look at every element.' },
      space: { value: 'O(1)', note: 'One index.' },
      strength: 'Works on any array, sorted or not.',
      bestFor: 'A test oracle; it ignores the sortedness.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Check elements one by one until you find the target or run out.',
          steps: ['For each `i`: if `nums[i] == target`, return `i`.', 'Return `-1`.'],
          proTip: 'If the input is sorted and you are scanning linearly, you are almost certainly leaving a `log n` on the table.',
          pitfall: 'It is correct but misses the required O(log n).',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1.',
          columns: ['i', 'nums[i]', 'match?'],
          rows: [
            { note: 'No match yet.', cells: ['0–3', '-1 0 3 5', 'no'] },
            { note: 'Found at **4**.', cells: ['4', '9', 'yes'], highlight: [2] },
          ],
          pseudocode: code`
            for i in 0 .. n-1: if nums[i] = target: return i
            return -1
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int search(vector<int>& nums, int target) {
                      for (int i = 0; i < (int)nums.size(); i++) if (nums[i] == target) return i;
                      return -1;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int search(int[] nums, int target) {
                      for (int i = 0; i < nums.length; i++) if (nums[i] == target) return i;
                      return -1;
                  }
              }
            `,
            javascript: code`
              var search = function (nums, target) {
                return nums.indexOf(target);
              };
            `,
          },
          correctness: 'Every position is compared with the target.',
          edgeCases: ['Not present: `-1`.', 'Single element.', 'Too slow for the requirement.'],
        },
      ],
    },
    {
      id: 'binary-search',
      name: 'Classic Binary Search',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(log n)', note: 'The search range halves every step.' },
      space: { value: 'O(1)', note: 'Two indexes.' },
      strength: 'The foundational divide-and-conquer search, with a clear invariant.',
      bestFor: 'Interviews and anything sorted.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Look at the middle. If it is too small, the target can only be to the right; if too big, only to the left. Each comparison throws away half the range.',
          steps: [
            'Use the closed range `[lo, hi] = [0, n-1]`.',
            'While `lo <= hi`: `mid = lo + (hi - lo) / 2`.',
            'If `nums[mid] == target`, return `mid`. If smaller, `lo = mid + 1`; if larger, `hi = mid - 1`.',
            'An empty range means the target is absent: `-1`.',
          ],
          proTip: '**State the invariant out loud:** "if the target exists, it is in `[lo, hi]`". Every update must preserve it, which settles whether to write `mid ± 1` or `mid`.',
          pitfall: '`(lo + hi) / 2` overflows in 32-bit arithmetic for large indexes. `lo + (hi - lo) / 2` is the safe habit.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[-1,0,3,5,9,12]`, `target = 9`.',
          columns: ['lo', 'hi', 'mid', 'nums[mid]', 'move'],
          rows: [
            { note: '3 < 9, so go right.', cells: ['0', '5', '2', '3', 'lo = 3'] },
            { note: '9 == 9: return **4**.', cells: ['3', '5', '4', '9', 'found'], highlight: [4] },
          ],
          pseudocode: code`
            lo ← 0;  hi ← n-1
            while lo ≤ hi
                mid ← lo + (hi - lo) / 2
                if nums[mid] = target: return mid
                if nums[mid] < target: lo ← mid + 1 else hi ← mid - 1
            return -1
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int search(vector<int>& nums, int target) {
                      int lo = 0, hi = nums.size() - 1;
                      while (lo <= hi) {
                          int mid = lo + (hi - lo) / 2;
                          if (nums[mid] == target) return mid;
                          if (nums[mid] < target) lo = mid + 1;
                          else hi = mid - 1;
                      }
                      return -1;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int search(int[] nums, int target) {
                      int lo = 0, hi = nums.length - 1;
                      while (lo <= hi) {
                          int mid = lo + (hi - lo) / 2;
                          if (nums[mid] == target) return mid;
                          if (nums[mid] < target) lo = mid + 1;
                          else hi = mid - 1;
                      }
                      return -1;
                  }
              }
            `,
            javascript: code`
              var search = function (nums, target) {
                let lo = 0, hi = nums.length - 1;
                while (lo <= hi) {
                  const mid = lo + ((hi - lo) >> 1);
                  if (nums[mid] === target) return mid;
                  if (nums[mid] < target) lo = mid + 1;
                  else hi = mid - 1;
                }
                return -1;
              };
            `,
          },
          correctness: 'Invariant: if the target is present, its index is in `[lo, hi]`. Sortedness justifies discarding `mid` and everything on one side. The range shrinks every iteration, so the loop ends: either at the target or with an empty range, which proves it is absent.',
          edgeCases: ['Single element, present or absent.', 'A target outside the value range: the range empties quickly.', 'Closed ranges pair with `<=` in the loop condition and `mid ± 1` updates.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'binary-search',
      headline: 'Halve the range, keep the invariant',
      body: 'Binary search is the template behind dozens of problems. Write it with a stated invariant, a consistent closed range and an overflow-safe midpoint, and it stays bug-free.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for binary search on sorted data', body: 'Sorted input plus a lookup means O(log n).' },
      { kind: 'optimize', title: 'Optimize with library helpers', body: '`bisect_left`, `lower_bound` and `Arrays.binarySearch` are well-tested in production.' },
      { kind: 'avoid', title: 'Avoid mixing range styles', body: '`while lo <= hi` goes with `mid ± 1`; `while lo < hi` goes with `hi = mid`.' },
      { kind: 'watch', title: 'Watch the midpoint overflow', body: 'Use `lo + (hi − lo) / 2` in fixed-width languages.' },
    ],
  },
});
