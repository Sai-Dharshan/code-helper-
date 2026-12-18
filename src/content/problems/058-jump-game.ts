import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 58,
  slug: 'jump-game',
  title: 'Jump Game',
  leetcodeNumber: 55,
  leetcodeUrl: leetcodeUrl('jump-game'),
  difficulty: 'Medium',
  topics: ['greedy', 'array', 'dynamic-programming'],
  primaryTopic: 'greedy',

  statement: md`
    You start at index \`0\` of \`nums\`. From index \`i\` you may jump forward **up to** \`nums[i]\` steps. Return \`true\` if you can reach the **last index**.
  `,
  examples: [
    { input: 'nums = [2,3,1,1,4]', output: 'true', explanation: 'Jump 1 step to index 1, then 3 steps to the end.' },
    { input: 'nums = [3,2,1,0,4]', output: 'false', explanation: 'Every path lands on index 3, whose jump length is 0.' },
  ],
  constraints: ['`1 <= nums.length <= 10^4`', '`0 <= nums[i] <= 10^5`'],

  approaches: [
    {
      id: 'dp-good-indexes',
      name: 'DP over "Good" Indexes',
      time: { value: 'O(n^2)', note: 'Each index may check up to n later indexes.' },
      space: { value: 'O(n)', note: 'One boolean per index.' },
      strength: 'A direct recurrence: an index is good if it can jump to a good index.',
      bestFor: 'Deriving the greedy solutions from first principles.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Work backwards. The last index is "good". Any index that can jump onto a good index is also good. The answer is whether index 0 is good.',
          steps: [
            '`good[n-1] = true`.',
            'For `i` from `n - 2` down to 0: `good[i] = any(good[j] for j in i+1 … i+nums[i])`.',
            'Return `good[0]`.',
          ],
          proTip: '**DP first, greedy second.** Writing the recurrence often reveals that only one number per step matters (here, the leftmost good index), which is your greedy.',
          pitfall: 'Letting `j` run past the end of the array. Clamp `i + nums[i]` to `n - 1`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[3,2,1,0,4]`.',
          columns: ['i', 'nums[i]', 'reaches', 'good?'],
          rows: [
            { note: 'The target.', cells: ['4', '4', '–', 'yes'] },
            { note: 'Stuck.', cells: ['3', '0', '–', 'no'] },
            { note: 'Only reaches 3.', cells: ['2', '1', '3', 'no'] },
            { note: 'Reaches 2 or 3.', cells: ['1', '2', '2–3', 'no'] },
            { note: 'Reaches 1–3, none of them good: **false**.', cells: ['0', '3', '1–3', 'no'], highlight: [3] },
          ],
          pseudocode: code`
            good[n-1] ← true
            for i from n-2 down to 0
                good[i] ← any good[j] for j in i+1 .. min(i+nums[i], n-1)
            return good[0]
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  bool canJump(vector<int>& nums) {
                      int n = nums.size();
                      vector<bool> good(n, false);
                      good[n - 1] = true;
                      for (int i = n - 2; i >= 0; i--) {
                          int furthest = min(i + nums[i], n - 1);
                          for (int j = i + 1; j <= furthest; j++)
                              if (good[j]) { good[i] = true; break; }
                      }
                      return good[0];
                  }
              };
            `,
            java: code`
              class Solution {
                  public boolean canJump(int[] nums) {
                      int n = nums.length;
                      boolean[] good = new boolean[n];
                      good[n - 1] = true;
                      for (int i = n - 2; i >= 0; i--) {
                          int furthest = Math.min(i + nums[i], n - 1);
                          for (int j = i + 1; j <= furthest; j++)
                              if (good[j]) { good[i] = true; break; }
                      }
                      return good[0];
                  }
              }
            `,
            javascript: code`
              var canJump = function (nums) {
                const n = nums.length;
                const good = new Array(n).fill(false);
                good[n - 1] = true;
                for (let i = n - 2; i >= 0; i--) {
                  const furthest = Math.min(i + nums[i], n - 1);
                  for (let j = i + 1; j <= furthest; j++) if (good[j]) { good[i] = true; break; }
                }
                return good[0];
              };
            `,
          },
          correctness: 'By induction from the end: `good[i]` is true exactly when some legal jump from `i` lands on an index from which the end is reachable.',
          edgeCases: ['A single element: already at the end.', 'Zeros are fine unless every path is forced onto them.', 'Worst case is O(n²) with large jumps.'],
        },
      ],
    },
    {
      id: 'backward-goal',
      name: 'Move the Goal Backwards',
      time: { value: 'O(n)', note: 'One backward pass.' },
      space: { value: 'O(1)', note: 'One goal index.' },
      strength: 'Compresses the DP: only the leftmost good index matters.',
      bestFor: 'Showing how the DP turns into a greedy.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Track the **leftmost good index** as `goal`. Walking backwards, if index `i` can reach `goal`, then `i` becomes the new goal. At the end, check whether `goal` is 0.',
          steps: ['Start with `goal = n - 1`.', 'For `i` from `n - 2` down to 0: if `i + nums[i] >= goal`, set `goal = i`.', 'Return `goal == 0`.'],
          proTip: '**Keep only the frontier.** If the DP just needs "the nearest good index to my right", store that single number instead of the whole table.',
          pitfall: 'Moving the goal only when `i + nums[i] == goal`. Overshooting the goal is also fine.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[2,3,1,1,4]`.',
          columns: ['i', 'i + nums[i]', 'goal after'],
          rows: [
            { note: 'Reaches 4.', cells: ['3', '4', '3'], highlight: [2] },
            { note: 'Reaches 3.', cells: ['2', '3', '2'], highlight: [2] },
            { note: 'Reaches past 2.', cells: ['1', '4', '1'], highlight: [2] },
            { note: 'Reaches 2 ≥ 1. `goal = 0`: **true**.', cells: ['0', '2', '0'], highlight: [2] },
          ],
          pseudocode: code`
            goal ← n-1
            for i from n-2 down to 0
                if i + nums[i] ≥ goal: goal ← i
            return goal = 0
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  bool canJump(vector<int>& nums) {
                      int goal = nums.size() - 1;
                      for (int i = goal - 1; i >= 0; i--)
                          if (i + nums[i] >= goal) goal = i;
                      return goal == 0;
                  }
              };
            `,
            java: code`
              class Solution {
                  public boolean canJump(int[] nums) {
                      int goal = nums.length - 1;
                      for (int i = goal - 1; i >= 0; i--)
                          if (i + nums[i] >= goal) goal = i;
                      return goal == 0;
                  }
              }
            `,
            javascript: code`
              var canJump = function (nums) {
                let goal = nums.length - 1;
                for (let i = goal - 1; i >= 0; i--) if (i + nums[i] >= goal) goal = i;
                return goal === 0;
              };
            `,
          },
          correctness: 'Invariant: `goal` is the leftmost good index among those already processed. Index `i` is good if and only if it can reach some good index, and the cheapest one to reach is the leftmost, `goal`.',
          edgeCases: ['A single element: `goal` starts at 0.', 'A zero at the end does not matter.', 'Jumps can be up to 10⁵, far past the end; that is fine.'],
        },
      ],
    },
    {
      id: 'max-reach',
      name: 'Track the Furthest Reach',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'One forward pass, which can exit early.' },
      space: { value: 'O(1)', note: 'One number.' },
      strength: 'One forward pass: if you ever stand beyond your reach, you are stuck.',
      bestFor: 'Interviews: the canonical greedy, extended by Jump Game II.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Walk forward while keeping `reach`, the furthest index reachable so far. If the current index is beyond `reach`, you can never get there, so return false.',
          steps: [
            '`reach = 0`.',
            'For each `i`: if `i > reach`, return `false`.',
            '`reach = max(reach, i + nums[i])`.',
            'Finishing the loop means the last index is within reach: `true`.',
          ],
          proTip: '**Reachable sets on a line are intervals.** Everything up to `reach` is reachable, so one number describes the whole set. Jump Game II and Video Stitching extend this to counting jumps.',
          pitfall: 'Checking `i > reach` **after** updating `reach` lets a stuck index "rescue" itself with its own jump.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[3,2,1,0,4]`.',
          columns: ['i', 'i > reach?', 'reach after'],
          rows: [
            { note: 'From 0 you can reach index 3.', cells: ['0', 'no', '3'], highlight: [2] },
            { note: '1 + 2 = 3: no gain.', cells: ['1', 'no', '3'] },
            { note: '2 + 1 = 3: no gain.', cells: ['2', 'no', '3'] },
            { note: 'The 0 cannot extend it.', cells: ['3', 'no', '3'] },
            { note: '`4 > 3`: stuck, **false**.', cells: ['4', 'yes', '–'], highlight: [1] },
          ],
          pseudocode: code`
            reach ← 0
            for i in 0 .. n-1
                if i > reach: return false
                reach ← max(reach, i + nums[i])
            return true
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  bool canJump(vector<int>& nums) {
                      int reach = 0;
                      for (int i = 0; i < (int)nums.size(); i++) {
                          if (i > reach) return false;
                          reach = max(reach, i + nums[i]);
                      }
                      return true;
                  }
              };
            `,
            java: code`
              class Solution {
                  public boolean canJump(int[] nums) {
                      int reach = 0;
                      for (int i = 0; i < nums.length; i++) {
                          if (i > reach) return false;
                          reach = Math.max(reach, i + nums[i]);
                      }
                      return true;
                  }
              }
            `,
            javascript: code`
              var canJump = function (nums) {
                let reach = 0;
                for (let i = 0; i < nums.length; i++) {
                  if (i > reach) return false;
                  reach = Math.max(reach, i + nums[i]);
                }
                return true;
              };
            `,
          },
          correctness: 'Invariant: every index in `[0, reach]` is reachable, because each reachable `i` adds `[i, i + nums[i]]`, which joins up with the current interval. An index beyond `reach` is unreachable, since no earlier index can jump to it.',
          edgeCases: ['A single element: the loop sees `i = 0 ≤ reach` and returns `true`.', 'You can exit early once `reach ≥ n - 1`.', '`i + nums[i]` stays below about `1.1·10^5`, so no overflow.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'max-reach',
      headline: 'Reachable indexes form an interval',
      body: 'Because you can jump any distance up to `nums[i]`, the reachable set is always `[0, reach]`. One forward pass that extends `reach` and checks you never stand past it solves the problem in O(n) time and O(1) space.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for the max-reach greedy', body: 'One number captures everything you can reach.' },
      { kind: 'optimize', title: 'Optimize the DP away', body: 'The O(n²) good-index table collapses to a single frontier value.' },
      { kind: 'avoid', title: 'Avoid BFS over jumps', body: 'Exploring every jump length is O(n·max jump), which is far too slow.' },
      { kind: 'watch', title: 'Watch the check order', body: 'Test `i > reach` before using `nums[i]` to extend the reach.' },
    ],
  },
});
