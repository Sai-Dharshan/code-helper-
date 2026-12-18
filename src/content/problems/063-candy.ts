import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

/**
 * Gold-standard example. Copy this file's structure for new problems.
 * Python code for each approach is read from solutions/python/candy.py.
 */
export default defineProblem({
  order: 63,
  slug: 'candy',
  title: 'Candy',
  leetcodeNumber: 135,
  leetcodeUrl: leetcodeUrl('candy'),
  difficulty: 'Hard',
  topics: ['greedy', 'array'],
  primaryTopic: 'greedy',

  statement: md`
    \`n\` children stand in a row, and child \`i\` has the rating \`ratings[i]\`. You are handing out candies under two rules:

    - Every child gets **at least one** candy.
    - A child whose rating is higher than an adjacent child's rating must get **more** candies than that neighbour.

    Return the **smallest** total number of candies that satisfies both rules.
  `,
  examples: [
    {
      input: 'ratings = [1,0,2]',
      output: '5',
      explanation: 'Hand out [2,1,2]: the first and third children each beat their middle neighbour, so they need 2.',
    },
    {
      input: 'ratings = [1,2,2]',
      output: '4',
      explanation: 'Hand out [1,2,1]: the last child ties with its neighbour, and a tie places no constraint, so 1 candy is enough.',
    },
    {
      input: 'ratings = [1,3,4,5,2]',
      output: '11',
      explanation: 'Hand out [1,2,3,4,1]: it adds up to 11 and every neighbour rule holds.',
    },
  ],
  constraints: [
    '`n == ratings.length`',
    '`1 <= n <= 2 * 10^4`',
    '`0 <= ratings[i] <= 2 * 10^4`',
  ],

  approaches: [
    /* ------------------------------------------------------------ */
    {
      id: 'brute-force',
      name: 'Brute Force Relaxation',
      time: { value: 'O(n^2)', note: 'Each sweep may push a fix only one step further, so up to n sweeps.' },
      space: { value: 'O(n)', note: 'One candies array, one entry per child.' },
      strength: 'Simple to reason about: keep fixing broken neighbour pairs until the row is stable.',
      bestFor: 'Tiny inputs, or as a correctness oracle when testing a faster approach.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Start every child at 1 candy, then keep sweeping the row and fixing any neighbour pair that breaks the rule until a full sweep changes nothing.',
          steps: [
            'Create a `candies` array of length `n` with every entry set to `1`.',
            'Repeat sweeps while a `changed` flag is set, clearing it at the start of each sweep.',
            'Walk `i` from left to right. If `ratings[i] > ratings[i-1]` and `candies[i] <= candies[i-1]`, set `candies[i] = candies[i-1] + 1`.',
            'Apply the mirror rule against the right neighbour: if `ratings[i] > ratings[i+1]` and `candies[i] <= candies[i+1]`, set `candies[i] = candies[i+1] + 1`.',
            'When a whole sweep makes no update, return `sum(candies)`.',
          ],
          proTip: 'This "fix until nothing changes" loop is **fixed-point relaxation**, the same idea as Bellman-Ford. It is slow, but it is an excellent oracle for testing clever solutions.',
          pitfall: 'Stopping after one sweep. A fix can break a pair the sweep has already passed (think of a strictly falling run), so you must loop until a sweep makes **zero** changes.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `ratings = [3, 2, 1]`. A falling run shows why one sweep is not enough.',
          columns: ['Sweep', 'i', 'c[0]', 'c[1]', 'c[2]'],
          rows: [
            { note: 'Every child starts with 1 candy.', cells: ['–', '–', '1', '1', '1'] },
            { note: '`3 > 2` but `1 ≤ 1`, so raise `c[0]` to `c[1] + 1`.', cells: ['1', '0', '2', '1', '1'], highlight: [2] },
            { note: '`2 > 1` but `1 ≤ 1`, so raise `c[1]`. Now `c[0]` is no longer ahead, but this sweep has already passed it.', cells: ['1', '1', '2', '2', '1'], highlight: [3] },
            { note: 'Child 2 has no lower neighbour. `changed` is true, so sweep again.', cells: ['1', '2', '2', '2', '1'] },
            { note: '`3 > 2` and `2 ≤ 2`, so raise `c[0]` to 3.', cells: ['2', '0', '3', '2', '1'], highlight: [2] },
            { note: 'Children 1 and 2 are already fine.', cells: ['2', '1–2', '3', '2', '1'] },
            { note: 'A full sweep with no changes, so stop. Total = 3 + 2 + 1 = **6**.', cells: ['3', '0–2', '3', '2', '1'] },
          ],
          pseudocode: code`
            candies ← [1] * n
            repeat
                changed ← false
                for i in 0 .. n-1
                    if i > 0 and r[i] > r[i-1] and c[i] ≤ c[i-1]
                        c[i] ← c[i-1] + 1;  changed ← true
                    if i < n-1 and r[i] > r[i+1] and c[i] ≤ c[i+1]
                        c[i] ← c[i+1] + 1;  changed ← true
            until not changed
            return sum(c)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int candy(vector<int>& ratings) {
                      int n = ratings.size();
                      vector<int> candies(n, 1);
                      bool changed = true;
                      while (changed) {
                          changed = false;
                          for (int i = 0; i < n; i++) {
                              if (i > 0 && ratings[i] > ratings[i - 1] && candies[i] <= candies[i - 1]) {
                                  candies[i] = candies[i - 1] + 1;
                                  changed = true;
                              }
                              if (i < n - 1 && ratings[i] > ratings[i + 1] && candies[i] <= candies[i + 1]) {
                                  candies[i] = candies[i + 1] + 1;
                                  changed = true;
                              }
                          }
                      }
                      return accumulate(candies.begin(), candies.end(), 0);
                  }
              };
            `,
            java: code`
              class Solution {
                  public int candy(int[] ratings) {
                      int n = ratings.length;
                      int[] candies = new int[n];
                      Arrays.fill(candies, 1);
                      boolean changed = true;
                      while (changed) {
                          changed = false;
                          for (int i = 0; i < n; i++) {
                              if (i > 0 && ratings[i] > ratings[i - 1] && candies[i] <= candies[i - 1]) {
                                  candies[i] = candies[i - 1] + 1;
                                  changed = true;
                              }
                              if (i < n - 1 && ratings[i] > ratings[i + 1] && candies[i] <= candies[i + 1]) {
                                  candies[i] = candies[i + 1] + 1;
                                  changed = true;
                              }
                          }
                      }
                      int total = 0;
                      for (int c : candies) total += c;
                      return total;
                  }
              }
            `,
            javascript: code`
              var candy = function (ratings) {
                const n = ratings.length;
                const candies = new Array(n).fill(1);
                let changed = true;
                while (changed) {
                  changed = false;
                  for (let i = 0; i < n; i++) {
                    if (i > 0 && ratings[i] > ratings[i - 1] && candies[i] <= candies[i - 1]) {
                      candies[i] = candies[i - 1] + 1;
                      changed = true;
                    }
                    if (i < n - 1 && ratings[i] > ratings[i + 1] && candies[i] <= candies[i + 1]) {
                      candies[i] = candies[i + 1] + 1;
                      changed = true;
                    }
                  }
                }
                return candies.reduce((a, b) => a + b, 0);
              };
            `,
          },
          correctness: 'Every update fixes a real violation and raises a count only to the smallest value that satisfies that neighbour, so no child ever goes above its true minimum. The loop ends only when every rule holds, so the final row is both **valid** and **minimal**.',
          edgeCases: [
            'A single child: no neighbours, so the answer is `1`.',
            'All ratings equal: ties impose nothing, so the answer is `n`.',
            'A strictly decreasing row is the worst case and needs about `n` sweeps.',
          ],
        },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      id: 'two-pass',
      name: 'Two-Pass Arrays',
      badges: ['TOP PICK'],
      recommended: true,
      time: { value: 'O(n)', note: 'Two linear sweeps plus one sum.' },
      space: { value: 'O(n)', note: 'A left array and a right array of length n.' },
      strength: 'Linear time with a short, easy-to-prove correctness argument.',
      bestFor: 'Interviews: this is the canonical answer most reviewers expect.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The rule looks both ways, so split it into a left-neighbour rule and a right-neighbour rule. Solve each one in its own sweep, then take the max at every position.',
          steps: [
            'Fill `left` with 1s. Walk left to right; when `ratings[i] > ratings[i-1]`, set `left[i] = left[i-1] + 1`.',
            'Fill `right` with 1s. Walk right to left; when `ratings[i] > ratings[i+1]`, set `right[i] = right[i+1] + 1`.',
            'Child `i` has to satisfy both sides at once, so it needs `max(left[i], right[i])` candies.',
            'Return the sum of those maxima.',
          ],
          proTip: '**Two sweeps for bidirectional constraints.** When a value depends on both neighbours, solve each direction on its own and then combine. Trapping Rain Water and Product of Array Except Self use the same idea.',
          pitfall: 'Adding the two passes (`left[i] + right[i]`) instead of taking the `max`. The child needs enough candy for the stricter side, not for both sides added together.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `ratings = [1, 3, 2, 2, 1]`, which has a peak, a plateau and a drop.',
          columns: ['Array', 'i = 0', 'i = 1', 'i = 2', 'i = 3', 'i = 4'],
          rows: [
            { note: 'The input. Note the plateau at `i = 2, 3`: equal ratings place no constraint.', cells: ['ratings', '1', '3', '2', '2', '1'] },
            { note: 'Left pass: only `i = 1` rises above its left neighbour.', cells: ['left', '1', '2', '1', '1', '1'], highlight: [2] },
            { note: 'Right pass: `i = 1` (3 > 2) and `i = 3` (2 > 1) beat their right neighbours.', cells: ['right', '1', '2', '1', '2', '1'], highlight: [2, 4] },
            { note: 'Max per child. `i = 3` gets its 2 only from the right pass. Sum = **7**.', cells: ['max', '1', '2', '1', '2', '1'], highlight: [4] },
          ],
          pseudocode: code`
            left ← [1] * n
            for i in 1 .. n-1
                if r[i] > r[i-1]: left[i] ← left[i-1] + 1
            right ← [1] * n
            for i in n-2 down to 0
                if r[i] > r[i+1]: right[i] ← right[i+1] + 1
            return Σ max(left[i], right[i])
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int candy(vector<int>& ratings) {
                      int n = ratings.size();
                      vector<int> left(n, 1), right(n, 1);
                      for (int i = 1; i < n; i++)
                          if (ratings[i] > ratings[i - 1]) left[i] = left[i - 1] + 1;
                      for (int i = n - 2; i >= 0; i--)
                          if (ratings[i] > ratings[i + 1]) right[i] = right[i + 1] + 1;
                      int total = 0;
                      for (int i = 0; i < n; i++) total += max(left[i], right[i]);
                      return total;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int candy(int[] ratings) {
                      int n = ratings.length;
                      int[] left = new int[n], right = new int[n];
                      Arrays.fill(left, 1);
                      Arrays.fill(right, 1);
                      for (int i = 1; i < n; i++)
                          if (ratings[i] > ratings[i - 1]) left[i] = left[i - 1] + 1;
                      for (int i = n - 2; i >= 0; i--)
                          if (ratings[i] > ratings[i + 1]) right[i] = right[i + 1] + 1;
                      int total = 0;
                      for (int i = 0; i < n; i++) total += Math.max(left[i], right[i]);
                      return total;
                  }
              }
            `,
            javascript: code`
              var candy = function (ratings) {
                const n = ratings.length;
                const left = new Array(n).fill(1);
                const right = new Array(n).fill(1);
                for (let i = 1; i < n; i++) {
                  if (ratings[i] > ratings[i - 1]) left[i] = left[i - 1] + 1;
                }
                for (let i = n - 2; i >= 0; i--) {
                  if (ratings[i] > ratings[i + 1]) right[i] = right[i + 1] + 1;
                }
                let total = 0;
                for (let i = 0; i < n; i++) total += Math.max(left[i], right[i]);
                return total;
              };
            `,
          },
          correctness: '`left[i]` is the fewest candies child `i` can have when you look only at the chain of rises to its left, and `right[i]` is the same looking right. Any valid answer must be at least both. `max(left[i], right[i])` satisfies both neighbours at once, so the sum is the **minimum**.',
          edgeCases: [
            'A single child: both loops are skipped and the answer is `1`.',
            'Plateaus: equal neighbours reset both passes to `1`.',
            'Overflow: the worst total is about `n²/2 ≈ 2·10^8`, which fits in a 32-bit int.',
          ],
        },
      ],
    },

    /* ------------------------------------------------------------ */
    {
      id: 'slope-counting',
      name: 'Single-Pass Slope Counting',
      badges: ['O(1) SPACE'],
      mostOptimal: true,
      time: { value: 'O(n)', note: 'A single pass through the array.' },
      space: { value: 'O(1)', note: 'Only a few counters are kept.' },
      strength: 'Linear time with constant extra space, which is optimal on both axes.',
      bestFor: 'Follow-up questions, or settings where memory is tight.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Read the ratings as a landscape of up-slopes, down-slopes and flat steps, and add up the candies slope by slope as you walk.',
          steps: [
            'On an up-slope of length `u`, candies run `1, 2, …, u+1`. Each step up adds one more than the last.',
            'On a down-slope of length `d`, they mirror that: `d+1, …, 2, 1`. Each new child at the bottom pushes the rest of the descent up by one.',
            'The peak sits on both slopes, so it needs the **max** of the two heights, never both added together.',
            'Track `up`, `down` and `peak` (the length of the last climb). Raise the peak only once `down > peak`.',
            'Equal ratings flatten the landscape: reset all three counters and add 1.',
          ],
          proTip: 'Picture the ratings as a mountain range: the answer is the **area under the candy curve**, and every slope is an arithmetic series you can add up while you walk.',
          pitfall: 'Counting the peak twice (adding it to both the up-slope and the down-slope sums) inflates the total.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `ratings = [1, 2, 3, 2, 1, 0]`, where the descent outgrows the climb.',
          columns: ['i', 'rating', 'move', 'up', 'down', 'peak', 'total'],
          rows: [
            { note: 'The first child gets 1.', cells: ['0', '1', 'start', '0', '0', '0', '1'] },
            { note: 'A rise: this child gets `up + 1 = 2`.', cells: ['1', '2', 'rise', '1', '0', '1', '3'], highlight: [3, 5, 6] },
            { note: 'Another rise: this child gets 3. `peak = 2` is the climb length, so the peak child holds `peak + 1` candies.', cells: ['2', '3', 'rise', '2', '0', '2', '6'], highlight: [3, 5, 6] },
            { note: 'A drop: the new child gets 1. The descent (1) is shorter than the climb (2), so the peak keeps its candies.', cells: ['3', '2', 'drop', '0', '1', '2', '7'], highlight: [3, 4, 6] },
            { note: 'A drop: the earlier descent child moves up by 1 and the new child gets 1 (+2).', cells: ['4', '1', 'drop', '0', '2', '2', '9'], highlight: [4, 6] },
            { note: 'The descent (3) is now longer than the climb (2), so the peak needs one more candy too (+4). Total **13** = `[1,2,4,3,2,1]`.', cells: ['5', '0', 'drop', '0', '3', '2', '13'], highlight: [4, 6] },
          ],
          pseudocode: code`
            total ← 1;  up ← down ← peak ← 0
            for i in 1 .. n-1
                if r[i] > r[i-1]
                    up ← up + 1;  peak ← up;  down ← 0
                    total ← total + up + 1
                else if r[i] = r[i-1]
                    up ← down ← peak ← 0
                    total ← total + 1
                else
                    up ← 0;  down ← down + 1
                    total ← total + down + (0 if peak ≥ down else 1)
            return total
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int candy(vector<int>& ratings) {
                      int total = 1, up = 0, down = 0, peak = 0;
                      for (int i = 1; i < (int)ratings.size(); i++) {
                          if (ratings[i] > ratings[i - 1]) {
                              up++; peak = up; down = 0;
                              total += up + 1;
                          } else if (ratings[i] == ratings[i - 1]) {
                              up = down = peak = 0;
                              total += 1;
                          } else {
                              up = 0; down++;
                              // the peak only needs another candy once the descent outgrows it
                              total += down + (peak >= down ? 0 : 1);
                          }
                      }
                      return total;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int candy(int[] ratings) {
                      int total = 1, up = 0, down = 0, peak = 0;
                      for (int i = 1; i < ratings.length; i++) {
                          if (ratings[i] > ratings[i - 1]) {
                              up++; peak = up; down = 0;
                              total += up + 1;
                          } else if (ratings[i] == ratings[i - 1]) {
                              up = down = peak = 0;
                              total += 1;
                          } else {
                              up = 0; down++;
                              // the peak only needs another candy once the descent outgrows it
                              total += down + (peak >= down ? 0 : 1);
                          }
                      }
                      return total;
                  }
              }
            `,
            javascript: code`
              var candy = function (ratings) {
                let total = 1, up = 0, down = 0, peak = 0;
                for (let i = 1; i < ratings.length; i++) {
                  if (ratings[i] > ratings[i - 1]) {
                    up++; peak = up; down = 0;
                    total += up + 1;
                  } else if (ratings[i] === ratings[i - 1]) {
                    up = down = peak = 0;
                    total += 1;
                  } else {
                    up = 0; down++;
                    // the peak only needs another candy once the descent outgrows it
                    total += down + (peak >= down ? 0 : 1);
                  }
                }
                return total;
              };
            `,
          },
          correctness: 'The running total always equals the two-pass answer for the prefix seen so far. A climb adds `1, 2, 3, …`. Each step down shifts the whole descent up by one (`down`) and adds the new child (`+1`). The peak is shared, so it only grows when the descent becomes **longer** than the climb, which is exactly `max(left, right)` at the peak.',
          edgeCases: [
            'A single child: the loop never runs, so `total` stays `1`.',
            'Plateaus reset every counter, so a peak never carries across equal ratings.',
            'A descent longer than the climb (`[1,2,3,2,1,0]`) has to raise the peak.',
          ],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'two-pass',
      headline: 'Best balance for interviews',
      body: 'Two-pass arrays is the standard answer: linear time, easy to argue, and quick to write on a whiteboard. Bring up the O(1)-space slope counting version as a follow-up to stand out.',
    },
    tips: [
      {
        kind: 'prefer',
        title: 'Reach for two-pass first',
        body: 'Two independent sweeps plus a `max` is the cleanest mental model and almost always passes.',
      },
      {
        kind: 'optimize',
        title: 'Optimize when memory matters',
        body: 'Switch to slope counting when the interviewer asks for O(1) extra space, or when memory is tight.',
      },
      {
        kind: 'avoid',
        title: 'Avoid brute relaxation',
        body: 'The repeat-until-stable loop is O(n²) and easy to get subtly wrong. Use it as a test oracle, not as your submission.',
      },
      {
        kind: 'watch',
        title: 'Watch equal ratings',
        body: 'Equal neighbours impose **no** constraint. Many wrong answers come from forcing tied children to differ.',
      },
    ],
  },
});
