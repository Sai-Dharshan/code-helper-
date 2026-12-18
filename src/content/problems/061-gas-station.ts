import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 61,
  slug: 'gas-station',
  title: 'Gas Station',
  leetcodeNumber: 134,
  leetcodeUrl: leetcodeUrl('gas-station'),
  difficulty: 'Medium',
  topics: ['greedy', 'array'],
  primaryTopic: 'greedy',

  statement: md`
    \`n\` gas stations sit on a circular route. Station \`i\` gives you \`gas[i]\` units of fuel, and driving from station \`i\` to the next one costs \`cost[i]\` units. Your tank is unlimited and starts **empty**.

    Return the index of the station where you can start and drive **once around** the circuit, or \`-1\` if no start works. If a solution exists, it is guaranteed to be **unique**.
  `,
  examples: [
    { input: 'gas = [1,2,3,4,5], cost = [3,4,5,1,2]', output: '3', explanation: 'Starting at 3, the tank never goes negative on the way around.' },
    { input: 'gas = [2,3,4], cost = [3,4,3]', output: '-1', explanation: 'Total gas 9 is less than total cost 10.' },
  ],
  constraints: ['`n == gas.length == cost.length`', '`1 <= n <= 10^5`', '`0 <= gas[i], cost[i] <= 10^4`'],

  approaches: [
    {
      id: 'try-every-start',
      name: 'Simulate from Every Start',
      time: { value: 'O(n^2)', note: 'Up to n starts, each driving up to n legs.' },
      space: { value: 'O(1)', note: 'A tank counter.' },
      strength: 'A literal simulation of the trip.',
      bestFor: 'A test oracle; too slow at 10⁵ stations.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Try each start: drive around, adding `gas[i] - cost[i]` at each station, and abandon the start as soon as the tank goes negative.',
          steps: [
            'For each `start`, set `tank = 0`.',
            'For `n` steps: `tank += gas[i] - cost[i]` with `i = (start + step) % n`.',
            'If the tank ever goes negative, this start fails.',
            'Return the first start that survives all `n` legs, or `-1`.',
          ],
          proTip: '**Work with net gain per leg.** Replacing `gas` and `cost` by `diff[i] = gas[i] − cost[i]` reduces the problem to "find a rotation whose prefix sums never go negative".',
          pitfall: 'Indexing past the end. Use `% n` to wrap around the circle.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1 (net gains `diff = [-2,-2,-2,3,3]`).',
          columns: ['start', 'tank after each leg', 'ok?'],
          rows: [
            { note: 'Negative immediately.', cells: ['0', '-2', 'no'] },
            { note: 'Starts 1 and 2 fail the same way.', cells: ['1, 2', '-2', 'no'] },
            { note: 'Always ≥ 0: return **3**.', cells: ['3', '3 6 4 2 0', 'yes'], highlight: [2] },
          ],
          pseudocode: code`
            for start in 0 .. n-1
                tank ← 0
                for k in 0 .. n-1
                    i ← (start + k) mod n
                    tank += gas[i] - cost[i]
                    if tank < 0: break
                if never broke: return start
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
                  int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {
                      int n = gas.size();
                      for (int start = 0; start < n; start++) {
                          int tank = 0, k = 0;
                          for (; k < n; k++) {
                              int i = (start + k) % n;
                              tank += gas[i] - cost[i];
                              if (tank < 0) break;
                          }
                          if (k == n) return start;
                      }
                      return -1;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int canCompleteCircuit(int[] gas, int[] cost) {
                      int n = gas.length;
                      for (int start = 0; start < n; start++) {
                          int tank = 0, k = 0;
                          for (; k < n; k++) {
                              int i = (start + k) % n;
                              tank += gas[i] - cost[i];
                              if (tank < 0) break;
                          }
                          if (k == n) return start;
                      }
                      return -1;
                  }
              }
            `,
            javascript: code`
              var canCompleteCircuit = function (gas, cost) {
                const n = gas.length;
                for (let start = 0; start < n; start++) {
                  let tank = 0, k = 0;
                  for (; k < n; k++) {
                    const i = (start + k) % n;
                    tank += gas[i] - cost[i];
                    if (tank < 0) break;
                  }
                  if (k === n) return start;
                }
                return -1;
              };
            `,
          },
          correctness: 'It checks the definition directly for every possible start.',
          edgeCases: ['A single station: works if `gas[0] >= cost[0]`.', 'O(n²) is 10¹⁰ steps at the limit, far too slow.', 'Uniqueness means the first success is the answer.'],
        },
      ],
    },
    {
      id: 'one-pass',
      name: 'One Pass: Reset the Start When the Tank Goes Negative',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'A single pass (plus the totals).' },
      space: { value: 'O(1)', note: 'Two counters.' },
      strength: 'Two facts make it linear: total gas decides feasibility, and a failure rules out a whole range of starts.',
      bestFor: 'Interviews: a classic greedy proof.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'If total gas is less than total cost, no start works. Otherwise one does. Drive from `start`; if the tank goes negative at `i`, **no station between `start` and `i`** can work either, so restart at `i + 1`.',
          steps: [
            'If `sum(gas) < sum(cost)`, return `-1`.',
            'Set `tank = 0`, `start = 0`. For each `i`: `tank += gas[i] - cost[i]`.',
            'If `tank < 0`, set `start = i + 1` and `tank = 0`.',
            'Return `start`.',
          ],
          proTip: '**Failure eliminates a whole range.** Starting at any `k` between `start` and `i` means arriving at `k` with an empty tank instead of a non-negative one, so it fails at `i` too. Kadane’s algorithm uses the same "reset on negative" logic.',
          pitfall: 'Restarting at `start + 1` instead of `i + 1`. It is still correct but O(n²); the whole range `[start, i]` is already ruled out.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1 (totals: gas 15 ≥ cost 15).',
          columns: ['i', 'gas − cost', 'tank', 'start'],
          rows: [
            { note: 'Negative: restart at 1.', cells: ['0', '-2', '0 (reset)', '1'], highlight: [3] },
            { note: 'Negative: restart at 2.', cells: ['1', '-2', '0 (reset)', '2'], highlight: [3] },
            { note: 'Negative: restart at 3.', cells: ['2', '-2', '0 (reset)', '3'], highlight: [3] },
            { note: 'Positive from here on.', cells: ['3', '3', '3', '3'] },
            { note: 'The end of the pass: return **3**.', cells: ['4', '3', '6', '3'], highlight: [3] },
          ],
          pseudocode: code`
            if Σgas < Σcost: return -1
            tank ← 0;  start ← 0
            for i in 0 .. n-1
                tank += gas[i] - cost[i]
                if tank < 0: start ← i + 1;  tank ← 0
            return start
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {
                      int total = 0, tank = 0, start = 0;
                      for (int i = 0; i < (int)gas.size(); i++) {
                          int diff = gas[i] - cost[i];
                          total += diff;
                          tank += diff;
                          if (tank < 0) {
                              start = i + 1;
                              tank = 0;
                          }
                      }
                      return total < 0 ? -1 : start;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int canCompleteCircuit(int[] gas, int[] cost) {
                      int total = 0, tank = 0, start = 0;
                      for (int i = 0; i < gas.length; i++) {
                          int diff = gas[i] - cost[i];
                          total += diff;
                          tank += diff;
                          if (tank < 0) {
                              start = i + 1;
                              tank = 0;
                          }
                      }
                      return total < 0 ? -1 : start;
                  }
              }
            `,
            javascript: code`
              var canCompleteCircuit = function (gas, cost) {
                let total = 0, tank = 0, start = 0;
                for (let i = 0; i < gas.length; i++) {
                  const diff = gas[i] - cost[i];
                  total += diff;
                  tank += diff;
                  if (tank < 0) {
                    start = i + 1;
                    tank = 0;
                  }
                }
                return total < 0 ? -1 : start;
              };
            `,
          },
          correctness: 'Each reset rules out every start in `[start, i]`. If the total is non-negative, the final `start` reaches the end of the array with a tank ≥ 0. The deficit from wrapping around (the legs before `start`) is at most the total surplus, so it completes the circuit.',
          edgeCases: ['Total gas below total cost: `-1`.', '`start` can end up being the last index.', 'Sums stay below `10^9`, which fits in 32-bit ints.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'one-pass',
      headline: 'Total decides, reset finds the start',
      body: 'If the total gas covers the total cost, a start exists. Driving once and restarting just after any point where the tank goes negative finds it in O(n). The "a failure rules out the whole range" argument is the key insight to state.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for net gains', body: 'Work with `gas[i] − cost[i]`; the problem is then about prefix sums.' },
      { kind: 'optimize', title: 'Optimize by skipping failed ranges', body: 'Restart at `i + 1`, not at `start + 1`.' },
      { kind: 'avoid', title: 'Avoid simulating every start', body: 'O(n²) times out at 10⁵ stations.' },
      { kind: 'watch', title: 'Watch the feasibility check', body: 'Without `total ≥ 0`, the final `start` is meaningless.' },
    ],
  },
});
