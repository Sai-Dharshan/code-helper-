import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 42,
  slug: 'sort-colors',
  title: 'Sort Colors',
  leetcodeNumber: 75,
  leetcodeUrl: leetcodeUrl('sort-colors'),
  difficulty: 'Medium',
  topics: ['sorting', 'two-pointers', 'array'],
  primaryTopic: 'sorting',

  statement: md`
    \`nums\` contains only \`0\`, \`1\` and \`2\` (red, white and blue). Sort it **in place** so that all 0s come first, then all 1s, then all 2s.

    Do not use the library sort. **Follow-up:** can you do it in a single pass with O(1) extra space?
  `,
  examples: [
    { input: 'nums = [2,0,2,1,1,0]', output: '[0,0,1,1,2,2]' },
    { input: 'nums = [2,0,1]', output: '[0,1,2]' },
  ],
  constraints: ['`1 <= nums.length <= 300`', '`nums[i]` is `0`, `1` or `2`'],

  approaches: [
    {
      id: 'built-in-sort',
      name: 'Library Sort',
      time: { value: 'O(n log n)', note: 'A general-purpose comparison sort.' },
      space: { value: 'O(log n)', note: 'Typical sort recursion or temporary storage.' },
      strength: 'One line and obviously correct.',
      bestFor: 'A baseline and test oracle (the problem itself forbids it).',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Sorting is sorting: call the library. The point of the problem is to do better by using the fact that there are only three values.',
          steps: ['Call `nums.sort()` (or `sort`, `Arrays.sort`).'],
          proTip: '**Exploit the value range.** A comparison sort ignores that only three values exist; counting or partitioning can use that fact.',
          pitfall: 'In JavaScript, `nums.sort()` without a comparator sorts as **strings**. It happens to work for single digits, but use `(a, b) => a - b` by habit.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[2,0,1]`.',
          columns: ['before', 'after'],
          rows: [{ note: 'The library sorts in place.', cells: ['2 0 1', '0 1 2'], highlight: [1] }],
          pseudocode: code`
            sort(nums)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  void sortColors(vector<int>& nums) {
                      sort(nums.begin(), nums.end());
                  }
              };
            `,
            java: code`
              class Solution {
                  public void sortColors(int[] nums) {
                      Arrays.sort(nums);
                  }
              }
            `,
            javascript: code`
              var sortColors = function (nums) {
                nums.sort((a, b) => a - b);
              };
            `,
          },
          correctness: 'A correct general sort orders any integers, including 0, 1 and 2.',
          edgeCases: ['The problem explicitly disallows it; use it only to test other approaches.', 'A JS comparator is needed for numbers in general.', 'Already in place: nothing to return.'],
        },
      ],
    },
    {
      id: 'counting',
      name: 'Count, Then Overwrite',
      time: { value: 'O(n)', note: 'One counting pass, one writing pass.' },
      space: { value: 'O(1)', note: 'Three counters.' },
      strength: 'Simple, linear and constant space.',
      bestFor: 'When two passes are fine; a quick, safe answer.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Count the 0s, 1s and 2s, then rewrite the array with that many of each in order.',
          steps: ['`counts[x] += 1` for every `x`.', 'Write `counts[0]` zeros, then `counts[1]` ones, then `counts[2]` twos.'],
          proTip: '**Counting sort** is the go-to whenever values come from a small known range.',
          pitfall: 'Building a new array and returning it. The task is to change `nums` **in place**.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[2,0,2,1,1,0]`.',
          columns: ['step', 'value'],
          rows: [
            { note: 'Count each colour.', cells: ['counts', '0:2, 1:2, 2:2'], highlight: [1] },
            { note: 'Overwrite in order.', cells: ['nums', '0 0 1 1 2 2'], highlight: [1] },
          ],
          pseudocode: code`
            counts ← [0, 0, 0]
            for x in nums: counts[x]++
            i ← 0
            for color in 0, 1, 2
                repeat counts[color] times: nums[i] ← color;  i++
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  void sortColors(vector<int>& nums) {
                      int counts[3] = {0, 0, 0};
                      for (int x : nums) counts[x]++;
                      int i = 0;
                      for (int color = 0; color < 3; color++)
                          while (counts[color]--) nums[i++] = color;
                  }
              };
            `,
            java: code`
              class Solution {
                  public void sortColors(int[] nums) {
                      int[] counts = new int[3];
                      for (int x : nums) counts[x]++;
                      int i = 0;
                      for (int color = 0; color < 3; color++)
                          for (int k = 0; k < counts[color]; k++) nums[i++] = color;
                  }
              }
            `,
            javascript: code`
              var sortColors = function (nums) {
                const counts = [0, 0, 0];
                for (const x of nums) counts[x]++;
                let i = 0;
                for (let color = 0; color < 3; color++)
                  for (let k = 0; k < counts[color]; k++) nums[i++] = color;
              };
            `,
          },
          correctness: 'The sorted array is fully determined by how many 0s, 1s and 2s there are, and the second pass writes exactly that.',
          edgeCases: ['Missing colours have count 0 and are skipped.', 'Single element: unchanged.', 'Two passes: fine, unless the follow-up demands one.'],
        },
      ],
    },
    {
      id: 'dutch-flag',
      name: 'Dutch National Flag (One Pass)',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'A single pass; each element is examined once.' },
      space: { value: 'O(1)', note: 'Three pointers.' },
      strength: 'Answers the one-pass follow-up with a classic three-way partition.',
      bestFor: 'Interviews, and three-way partitioning in quicksort.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Keep three regions: 0s at the front, 2s at the back, 1s in the middle, and an unknown zone between `mid` and `high`. Look at `nums[mid]` and send it to the right region.',
          steps: [
            'Invariant: `[0, low)` holds 0s, `[low, mid)` holds 1s, `(high, n)` holds 2s, and `[mid, high]` is unknown.',
            '`nums[mid] == 0`: swap with `nums[low]`, then `low++` and `mid++`.',
            '`nums[mid] == 1`: `mid++`.',
            '`nums[mid] == 2`: swap with `nums[high]` and `high--`. Do **not** advance `mid`.',
            'Stop when `mid > high`.',
          ],
          proTip: '**Three-way partitioning (Dijkstra).** The same loop makes quicksort fast on arrays with many duplicates.',
          pitfall: 'Advancing `mid` after swapping with `high`. The value swapped in from the back has not been examined yet, and could be a 0 or a 2.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[2,0,2,1,1,0]`.',
          columns: ['low', 'mid', 'high', 'nums[mid]', 'action', 'nums'],
          rows: [
            { note: 'A 2 goes to the back.', cells: ['0', '0', '5', '2', 'swap high', '0 0 2 1 1 2'], highlight: [5] },
            { note: 'A 0 goes to the front.', cells: ['0', '0', '4', '0', 'swap low', '0 0 2 1 1 2'] },
            { note: 'Another 0.', cells: ['1', '1', '4', '0', 'swap low', '0 0 2 1 1 2'] },
            { note: 'A 2 goes to the back.', cells: ['2', '2', '4', '2', 'swap high', '0 0 1 1 2 2'], highlight: [5] },
            { note: 'Two 1s stay in place: mid moves 2 → 3 → 4.', cells: ['2', '2–3', '3', '1', 'mid++ ×2', '0 0 1 1 2 2'] },
            { note: '`mid > high`: done.', cells: ['2', '4', '3', '–', 'stop', '0 0 1 1 2 2'] },
          ],
          pseudocode: code`
            low ← mid ← 0;  high ← n-1
            while mid ≤ high
                if nums[mid] = 0: swap(low, mid);  low++;  mid++
                else if nums[mid] = 1: mid++
                else: swap(mid, high);  high--
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  void sortColors(vector<int>& nums) {
                      int low = 0, mid = 0, high = nums.size() - 1;
                      while (mid <= high) {
                          if (nums[mid] == 0) swap(nums[low++], nums[mid++]);
                          else if (nums[mid] == 1) mid++;
                          else swap(nums[mid], nums[high--]);
                      }
                  }
              };
            `,
            java: code`
              class Solution {
                  public void sortColors(int[] nums) {
                      int low = 0, mid = 0, high = nums.length - 1;
                      while (mid <= high) {
                          if (nums[mid] == 0) swap(nums, low++, mid++);
                          else if (nums[mid] == 1) mid++;
                          else swap(nums, mid, high--);
                      }
                  }

                  private void swap(int[] a, int i, int j) {
                      int t = a[i];
                      a[i] = a[j];
                      a[j] = t;
                  }
              }
            `,
            javascript: code`
              var sortColors = function (nums) {
                let low = 0, mid = 0, high = nums.length - 1;
                while (mid <= high) {
                  if (nums[mid] === 0) {
                    [nums[low], nums[mid]] = [nums[mid], nums[low]];
                    low++;
                    mid++;
                  } else if (nums[mid] === 1) mid++;
                  else {
                    [nums[mid], nums[high]] = [nums[high], nums[mid]];
                    high--;
                  }
                }
              };
            `,
          },
          correctness: 'Each step shrinks the unknown zone `[mid, high]` by one while keeping the invariant. Swapping a 0 into `low` is safe because `nums[low]` is a known 1 (or `low == mid`). When the unknown zone is empty, the array is 0s, then 1s, then 2s.',
          edgeCases: ['All the same colour: only one branch ever runs.', 'Single element: one iteration.', '`high` can drop to −1 in C++/Java without breaking the `mid <= high` check, because both are signed.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'dutch-flag',
      headline: 'Three-way partition in one pass',
      body: 'Dijkstra’s Dutch flag algorithm sorts in place, in one pass and O(1) space, and generalises to quicksort with duplicates. Counting is a perfectly good two-pass fallback.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for low/mid/high pointers', body: 'Three known regions plus an unknown middle is the whole algorithm.' },
      { kind: 'optimize', title: 'Optimize to one pass', body: 'Counting needs two passes; the Dutch flag needs one.' },
      { kind: 'avoid', title: 'Avoid the library sort', body: 'The problem forbids it, and it ignores the three-value structure.' },
      { kind: 'watch', title: 'Watch mid after swapping with high', body: 'The swapped-in value is unexamined, so keep `mid` where it is.' },
    ],
  },
});
