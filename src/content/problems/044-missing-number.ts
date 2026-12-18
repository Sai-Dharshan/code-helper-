import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 44,
  slug: 'missing-number',
  title: 'Missing Number',
  leetcodeNumber: 268,
  leetcodeUrl: leetcodeUrl('missing-number'),
  difficulty: 'Easy',
  topics: ['array', 'math', 'bit-manipulation', 'sorting'],
  primaryTopic: 'array',

  statement: md`
    \`nums\` contains \`n\` **distinct** numbers taken from the range \`[0, n]\`, so exactly one number from that range is missing. Return it.

    **Follow-up:** O(n) time and O(1) extra space.
  `,
  examples: [
    { input: 'nums = [3,0,1]', output: '2', explanation: 'n = 3, so the range is [0, 3] and 2 is missing.' },
    { input: 'nums = [0,1]', output: '2' },
    { input: 'nums = [9,6,4,2,3,5,7,0,1]', output: '8' },
  ],
  constraints: ['`n == nums.length`', '`1 <= n <= 10^4`', '`0 <= nums[i] <= n`', 'All numbers are distinct'],

  approaches: [
    {
      id: 'sorting',
      name: 'Sort and Find the Gap',
      time: { value: 'O(n log n)', note: 'Sorting dominates.' },
      space: { value: 'O(n)', note: 'A sorted copy (or O(1) if sorting in place is allowed).' },
      strength: 'After sorting, index i should hold value i, so the first mismatch is the answer.',
      bestFor: 'A first idea, and when the array is already sorted.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'In the sorted array, every number before the gap sits at its own index. The first index `i` where `sorted[i] != i` is the missing number.',
          steps: ['Sort `nums`.', 'Return the first `i` with `sorted[i] != i`.', 'If none, the missing number is `n`.'],
          proTip: '**"Value should equal index"** is a powerful invariant for permutation-like arrays. Cyclic sort and first-missing-positive build on it.',
          pitfall: 'Forgetting the case where `n` itself is missing: every index then matches and the loop finds nothing.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[3,0,1]`.',
          columns: ['i', 'sorted[i]', 'match?'],
          rows: [
            { note: 'Sorted: `[0,1,3]`.', cells: ['0', '0', 'yes'] },
            { note: 'Still matching.', cells: ['1', '1', 'yes'] },
            { note: 'The first mismatch: return **2**.', cells: ['2', '3', 'no'], highlight: [2] },
          ],
          pseudocode: code`
            s ← sorted(nums)
            for i in 0 .. n-1
                if s[i] ≠ i: return i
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
                  int missingNumber(vector<int>& nums) {
                      sort(nums.begin(), nums.end());
                      for (int i = 0; i < (int)nums.size(); i++)
                          if (nums[i] != i) return i;
                      return nums.size();
                  }
              };
            `,
            java: code`
              class Solution {
                  public int missingNumber(int[] nums) {
                      Arrays.sort(nums);
                      for (int i = 0; i < nums.length; i++)
                          if (nums[i] != i) return i;
                      return nums.length;
                  }
              }
            `,
            javascript: code`
              var missingNumber = function (nums) {
                const s = [...nums].sort((a, b) => a - b);
                for (let i = 0; i < s.length; i++) if (s[i] !== i) return i;
                return s.length;
              };
            `,
          },
          correctness: 'With one number missing from `0…n`, the sorted array is `0, 1, …, m−1, m+1, …, n`, so index `m` is the first whose value differs.',
          edgeCases: ['0 missing: index 0 already mismatches.', '`n` missing: no mismatch, so return `n`.', 'Sorting in place mutates the input; copy it if that matters.'],
        },
      ],
    },
    {
      id: 'gauss-sum',
      name: 'Expected Sum Minus Actual Sum',
      badges: ['TOP PICK'],
      recommended: true,
      time: { value: 'O(n)', note: 'One summing pass.' },
      space: { value: 'O(1)', note: 'One accumulator.' },
      strength: 'A one-line formula: `n(n+1)/2 − sum(nums)`.',
      bestFor: 'Interviews: instantly explainable.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The numbers `0…n` add up to `n(n+1)/2` (Gauss). Subtract what is actually present; the difference is the one that is absent.',
          steps: ['`expected = n * (n + 1) / 2`.', '`actual = sum(nums)`.', 'Return `expected - actual`.'],
          proTip: '**Use an invariant that one change breaks.** Sums, XORs and counts reveal a single missing or duplicated element in O(1) space.',
          pitfall: 'Overflow in fixed-width languages for large `n`. Here `n ≤ 10^4`, so it is safe, but for big `n` subtract as you go or use XOR.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[9,6,4,2,3,5,7,0,1]` (n = 9).',
          columns: ['quantity', 'value'],
          rows: [
            { note: '`9 · 10 / 2`.', cells: ['expected', '45'] },
            { note: 'The sum of the array.', cells: ['actual', '37'] },
            { note: 'The difference.', cells: ['missing', '8'], highlight: [1] },
          ],
          pseudocode: code`
            return n·(n+1)/2 − Σ nums
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int missingNumber(vector<int>& nums) {
                      int n = nums.size();
                      int missing = n * (n + 1) / 2;
                      for (int x : nums) missing -= x;
                      return missing;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int missingNumber(int[] nums) {
                      int n = nums.length;
                      int missing = n * (n + 1) / 2;
                      for (int x : nums) missing -= x;
                      return missing;
                  }
              }
            `,
            javascript: code`
              var missingNumber = function (nums) {
                const n = nums.length;
                return (n * (n + 1)) / 2 - nums.reduce((s, x) => s + x, 0);
              };
            `,
          },
          correctness: '`Σ(0…n) − Σ(nums)` cancels every number that is present and leaves exactly the missing one.',
          edgeCases: ['`n(n+1)/2` stays below `5·10^7` for `n ≤ 10^4`.', 'The order of the elements does not matter.', '0 or `n` missing work the same way.'],
        },
      ],
    },
    {
      id: 'xor',
      name: 'XOR Indexes with Values',
      badges: ['NO OVERFLOW'],
      mostOptimal: true,
      time: { value: 'O(n)', note: 'One pass.' },
      space: { value: 'O(1)', note: 'One accumulator.' },
      strength: 'Same linear time and O(1) space as the sum, but it can never overflow.',
      bestFor: 'Follow-ups about overflow, and bit-manipulation practice.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: '`x ^ x = 0` and `x ^ 0 = x`. XOR every index `0…n` with every value: each present number cancels with its index, and only the missing one survives.',
          steps: ['Start with `missing = n` (the only index not covered by the loop).', 'For each `i`: `missing ^= i ^ nums[i]`.', 'Return `missing`.'],
          proTip: '**XOR cancels pairs.** "Single Number", "find the duplicate", "missing number": whenever all but one element come in pairs, XOR them all.',
          pitfall: 'Starting `missing` at 0 instead of `n`. Indexes only run to `n − 1`, so `n` is never XOR-ed in and the result is wrong.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[3,0,1]` (n = 3).',
          columns: ['i', 'nums[i]', 'missing after'],
          rows: [
            { note: 'Start with n.', cells: ['–', '–', '3'] },
            { note: '`3 ^ 0 ^ 3 = 0`.', cells: ['0', '3', '0'], highlight: [2] },
            { note: '`0 ^ 1 ^ 0 = 1`.', cells: ['1', '0', '1'], highlight: [2] },
            { note: '`1 ^ 2 ^ 1 = 2`. Answer **2**.', cells: ['2', '1', '2'], highlight: [2] },
          ],
          pseudocode: code`
            missing ← n
            for i in 0 .. n-1: missing ← missing XOR i XOR nums[i]
            return missing
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int missingNumber(vector<int>& nums) {
                      int missing = nums.size();
                      for (int i = 0; i < (int)nums.size(); i++) missing ^= i ^ nums[i];
                      return missing;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int missingNumber(int[] nums) {
                      int missing = nums.length;
                      for (int i = 0; i < nums.length; i++) missing ^= i ^ nums[i];
                      return missing;
                  }
              }
            `,
            javascript: code`
              var missingNumber = function (nums) {
                let missing = nums.length;
                nums.forEach((x, i) => (missing ^= i ^ x));
                return missing;
              };
            `,
          },
          correctness: 'XOR is associative and commutative, and `a ^ a = 0`. Over all indexes `0…n` and all values, every present number appears twice (once as an index, once as a value) and cancels, leaving the missing number.',
          edgeCases: ['No overflow, whatever the size of `n`.', 'Order does not matter.', 'Requires the numbers to be distinct, which the problem guarantees.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'gauss-sum',
      headline: 'Expected sum minus actual sum',
      body: 'Gauss’s formula gives the answer in one pass and one line. Mention XOR as the overflow-proof twin, which interviewers love as a follow-up.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for an invariant', body: 'Sum or XOR over a known range reveals the single change.' },
      { kind: 'optimize', title: 'Optimize against overflow', body: 'XOR never overflows; for sums, subtract inside the loop.' },
      { kind: 'avoid', title: 'Avoid a hash set', body: 'It works in O(n), but uses O(n) memory for no reason.' },
      { kind: 'watch', title: 'Watch the n-is-missing case', body: 'Start the XOR at `n`, and return `n` from the sorted scan when nothing mismatches.' },
    ],
  },
});
