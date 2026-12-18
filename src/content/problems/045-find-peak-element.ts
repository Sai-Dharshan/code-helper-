import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 45,
  slug: 'find-peak-element',
  title: 'Find Peak Element',
  leetcodeNumber: 162,
  leetcodeUrl: leetcodeUrl('find-peak-element'),
  difficulty: 'Medium',
  topics: ['binary-search', 'array'],
  primaryTopic: 'binary-search',

  statement: md`
    A **peak** is an element strictly greater than its neighbours. Given \`nums\`, return the index of **any** peak.

    Treat the positions just outside the array as \`-∞\`, so the first and last elements only need to beat their single neighbour. Adjacent elements are never equal. The solution must run in \`O(log n)\` time.
  `,
  examples: [
    { input: 'nums = [1,2,3,1]', output: '2', explanation: '3 is a peak at index 2.' },
    { input: 'nums = [1,2,1,3,5,6,4]', output: '5', explanation: 'Both index 1 (value 2) and index 5 (value 6) are peaks; either is accepted.' },
  ],
  constraints: ['`1 <= nums.length <= 1000`', '`-2^31 <= nums[i] <= 2^31 - 1`', '`nums[i] != nums[i + 1]`'],

  approaches: [
    {
      id: 'linear-scan',
      name: 'First Descent',
      time: { value: 'O(n)', note: 'Walk until the first downward step.' },
      space: { value: 'O(1)', note: 'One index.' },
      strength: 'Shows why a peak always exists: the climb has to stop somewhere.',
      bestFor: 'Intuition and as a correctness reference (not O(log n)).',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Walk left to right. The first `i` with `nums[i] > nums[i+1]` is a peak, because you have been climbing to reach it. If you never descend, the last element is a peak.',
          steps: ['For `i = 0 … n-2`: if `nums[i] > nums[i+1]`, return `i`.', 'Otherwise return `n - 1`.'],
          proTip: '**Existence arguments suggest algorithms.** "With −∞ at both ends, any climb must come down" proves a peak exists, and binary search exploits the same fact.',
          pitfall: 'Checking only `nums[i] > nums[i+1]` without arguing about the left side. It is safe here only because all earlier steps went up.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,1,3,5,6,4]`.',
          columns: ['i', 'nums[i]', 'nums[i+1]', 'descent?'],
          rows: [
            { note: 'Rising.', cells: ['0', '1', '2', 'no'] },
            { note: 'The first descent: return **1** (another valid peak).', cells: ['1', '2', '1', 'yes'], highlight: [3] },
          ],
          pseudocode: code`
            for i in 0 .. n-2
                if nums[i] > nums[i+1]: return i
            return n-1
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int findPeakElement(vector<int>& nums) {
                      for (int i = 0; i + 1 < (int)nums.size(); i++)
                          if (nums[i] > nums[i + 1]) return i;
                      return nums.size() - 1;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int findPeakElement(int[] nums) {
                      for (int i = 0; i + 1 < nums.length; i++)
                          if (nums[i] > nums[i + 1]) return i;
                      return nums.length - 1;
                  }
              }
            `,
            javascript: code`
              var findPeakElement = function (nums) {
                for (let i = 0; i + 1 < nums.length; i++) if (nums[i] > nums[i + 1]) return i;
                return nums.length - 1;
              };
            `,
          },
          correctness: 'Before the first descent the array strictly increases, so `nums[i] > nums[i−1]` (or `i = 0`, where the left is −∞). The descent gives `nums[i] > nums[i+1]`. With no descent the array is increasing, and the last element beats −∞.',
          edgeCases: ['A single element is a peak.', 'Strictly decreasing: index 0.', 'Strictly increasing: the last index.'],
        },
      ],
    },
    {
      id: 'binary-search',
      name: 'Binary Search Uphill',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(log n)', note: 'The search range halves each step.' },
      space: { value: 'O(1)', note: 'Two indexes.' },
      strength: 'Meets the O(log n) requirement on an **unsorted** array by following the slope.',
      bestFor: 'Interviews: "binary search on the answer’s property", not on sorted values.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Compare `nums[mid]` with `nums[mid+1]`. If the slope goes up, a peak must exist on the right (walk uphill and you either find a descent or reach −∞ at the end). Otherwise one exists at `mid` or to its left.',
          steps: [
            'Start with `lo = 0`, `hi = n - 1`.',
            'While `lo < hi`: `mid = (lo + hi) // 2`.',
            'If `nums[mid] < nums[mid+1]`: `lo = mid + 1` (uphill to the right).',
            'Otherwise: `hi = mid` (mid itself may be the peak). Return `lo`.',
          ],
          proTip: '**Binary search needs a decision rule, not a sorted array.** If you can always say "an answer exists on this side", you can halve the range. Bitonic search and rotated arrays use the same idea.',
          pitfall: 'Using `hi = mid - 1` in the downhill case can skip the peak when `mid` itself is the peak.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,1,3,5,6,4]`.',
          columns: ['lo', 'hi', 'mid', 'nums[mid] vs nums[mid+1]', 'move'],
          rows: [
            { note: 'Uphill to the right.', cells: ['0', '6', '3', '3 < 5', 'lo = 4'], highlight: [4] },
            { note: 'Downhill: mid (6) may itself be the peak.', cells: ['4', '6', '5', '6 > 4', 'hi = 5'], highlight: [4] },
            { note: 'Uphill to 6.', cells: ['4', '5', '4', '5 < 6', 'lo = 5'], highlight: [4] },
            { note: '`lo == hi = 5`: return **5**.', cells: ['5', '5', '–', '–', 'done'] },
          ],
          pseudocode: code`
            lo ← 0;  hi ← n-1
            while lo < hi
                mid ← (lo + hi) / 2
                if nums[mid] < nums[mid+1]: lo ← mid + 1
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
                  int findPeakElement(vector<int>& nums) {
                      int lo = 0, hi = nums.size() - 1;
                      while (lo < hi) {
                          int mid = lo + (hi - lo) / 2;
                          if (nums[mid] < nums[mid + 1]) lo = mid + 1;
                          else hi = mid;
                      }
                      return lo;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int findPeakElement(int[] nums) {
                      int lo = 0, hi = nums.length - 1;
                      while (lo < hi) {
                          int mid = lo + (hi - lo) / 2;
                          if (nums[mid] < nums[mid + 1]) lo = mid + 1;
                          else hi = mid;
                      }
                      return lo;
                  }
              }
            `,
            javascript: code`
              var findPeakElement = function (nums) {
                let lo = 0, hi = nums.length - 1;
                while (lo < hi) {
                  const mid = (lo + hi) >> 1;
                  if (nums[mid] < nums[mid + 1]) lo = mid + 1;
                  else hi = mid;
                }
                return lo;
              };
            `,
          },
          correctness: 'Invariant: `[lo, hi]` always contains a peak. Initially the whole array does. Going uphill at `mid` means the subarray `[mid+1, hi]` starts higher than its left neighbour and ends against −∞ or a higher boundary, so it contains a peak. Otherwise `[lo, mid]` does. When `lo == hi`, that index is a peak.',
          edgeCases: ['`mid + 1` is always in bounds because `mid < hi`.', 'Values reach ±2³¹, but the code only compares them, so there is no overflow.', 'Different valid peaks may be returned; any is accepted.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'binary-search',
      headline: 'Follow the slope uphill',
      body: 'Even on unsorted data, the "uphill side always contains a peak" argument lets you discard half the array each step. This is the go-to example of binary search on a property rather than on sorted values.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for slope-based binary search', body: 'Compare `mid` with `mid + 1` and move toward the higher side.' },
      { kind: 'optimize', title: 'Optimize from O(n) to O(log n)', body: 'The linear first-descent scan is correct but misses the requirement.' },
      { kind: 'avoid', title: 'Avoid excluding mid on the downhill', body: 'Use `hi = mid`, not `mid − 1`: mid may be the peak.' },
      { kind: 'watch', title: 'Watch "any peak"', body: 'Several answers can be right; do not hard-code a particular one in tests.' },
    ],
  },
});
