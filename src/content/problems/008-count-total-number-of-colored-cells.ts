import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 8,
  slug: 'count-total-number-of-colored-cells',
  title: 'Count Total Number of Colored Cells',
  leetcodeNumber: 2579,
  leetcodeUrl: leetcodeUrl('count-total-number-of-colored-cells'),
  difficulty: 'Medium',
  topics: ['math'],
  primaryTopic: 'math',

  statement: md`
    On an infinite grid of uncoloured cells, you colour one cell in the first minute. In every later minute, you colour **every uncoloured cell that shares a side** with a coloured cell.

    Return the number of coloured cells after \`n\` minutes.
  `,
  examples: [
    { input: 'n = 1', output: '1', explanation: 'Only the starting cell is coloured.' },
    { input: 'n = 2', output: '5', explanation: 'The starting cell and its 4 neighbours.' },
  ],
  constraints: ['`1 <= n <= 10^5`'],

  approaches: [
    {
      id: 'grid-simulation',
      name: 'Simulate on a Grid',
      time: { value: 'O(n^3)', note: 'n minutes, each scanning a (2n−1)² grid.' },
      space: { value: 'O(n^2)', note: 'The grid itself.' },
      strength: 'Follows the statement literally, so it is easy to trust.',
      bestFor: 'Discovering the pattern on small n, and as a test oracle.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Colour the cells exactly as described on a grid just big enough, `(2n − 1) × (2n − 1)`, then count them.',
          steps: [
            'Make a `(2n - 1) × (2n - 1)` grid and colour its centre.',
            'For each of the remaining `n - 1` minutes, collect every uncoloured cell next to a coloured one.',
            'Colour the collected cells only **after** the scan.',
            'Count the coloured cells.',
          ],
          proTip: '**Simulate small cases to find the formula.** Printing the answers for n = 1, 2, 3, 4 (1, 5, 13, 25) quickly exposes the pattern.',
          pitfall: 'Colouring cells while you are still scanning. A cell coloured early in the scan then spreads in the same minute, and the shape grows too fast.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace the growth for `n = 3`.',
          columns: ['minute', 'newly coloured', 'total'],
          rows: [
            { note: 'Start with the centre cell.', cells: ['1', '1', '1'] },
            { note: 'Its 4 side-neighbours join.', cells: ['2', '4', '5'], highlight: [1, 2] },
            { note: 'The diamond’s new rim has 8 cells.', cells: ['3', '8', '13'], highlight: [1, 2] },
          ],
          pseudocode: code`
            grid ← (2n-1)×(2n-1) false;  grid[centre] ← true
            repeat n-1 times
                grow ← every uncoloured cell with a coloured side-neighbour
                colour every cell in grow
            return count of coloured cells
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  long long coloredCells(int n) {
                      int size = 2 * n - 1;
                      vector<vector<char>> grid(size, vector<char>(size, 0));
                      grid[n - 1][n - 1] = 1;
                      int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
                      for (int minute = 1; minute < n; minute++) {
                          vector<pair<int, int>> grow;
                          for (int r = 0; r < size; r++)
                              for (int c = 0; c < size; c++) {
                                  if (grid[r][c]) continue;
                                  for (int k = 0; k < 4; k++) {
                                      int nr = r + dr[k], nc = c + dc[k];
                                      if (nr >= 0 && nr < size && nc >= 0 && nc < size && grid[nr][nc]) {
                                          grow.push_back({r, c});
                                          break;
                                      }
                                  }
                              }
                          for (auto [r, c] : grow) grid[r][c] = 1;
                      }
                      long long total = 0;
                      for (auto& row : grid) for (char cell : row) total += cell;
                      return total;
                  }
              };
            `,
            java: code`
              class Solution {
                  public long coloredCells(int n) {
                      int size = 2 * n - 1;
                      boolean[][] grid = new boolean[size][size];
                      grid[n - 1][n - 1] = true;
                      int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
                      for (int minute = 1; minute < n; minute++) {
                          List<int[]> grow = new ArrayList<>();
                          for (int r = 0; r < size; r++)
                              for (int c = 0; c < size; c++) {
                                  if (grid[r][c]) continue;
                                  for (int[] d : dirs) {
                                      int nr = r + d[0], nc = c + d[1];
                                      if (nr >= 0 && nr < size && nc >= 0 && nc < size && grid[nr][nc]) {
                                          grow.add(new int[] {r, c});
                                          break;
                                      }
                                  }
                              }
                          for (int[] cell : grow) grid[cell[0]][cell[1]] = true;
                      }
                      long total = 0;
                      for (boolean[] row : grid) for (boolean cell : row) if (cell) total++;
                      return total;
                  }
              }
            `,
            javascript: code`
              var coloredCells = function (n) {
                const size = 2 * n - 1;
                const grid = Array.from({ length: size }, () => new Array(size).fill(false));
                grid[n - 1][n - 1] = true;
                const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
                for (let minute = 1; minute < n; minute++) {
                  const grow = [];
                  for (let r = 0; r < size; r++)
                    for (let c = 0; c < size; c++) {
                      if (grid[r][c]) continue;
                      if (dirs.some(([dr, dc]) => grid[r + dr]?.[c + dc])) grow.push([r, c]);
                    }
                  for (const [r, c] of grow) grid[r][c] = true;
                }
                return grid.flat().filter(Boolean).length;
              };
            `,
          },
          correctness: 'The colouring after `n` minutes stays within `n - 1` steps of the centre, so the `(2n - 1)`-wide grid holds all of it. Colouring after each full scan matches the "every minute, all at once" rule.',
          edgeCases: ['`n = 1`: the grid is a single cell.', 'The grid needs O(n²) memory, impossible at `n = 10^5`.', 'Return a 64-bit count; the real answer reaches about `2·10^10`.'],
        },
      ],
    },
    {
      id: 'ring-by-ring',
      name: 'Add One Ring per Minute',
      time: { value: 'O(n)', note: 'One addition per minute.' },
      space: { value: 'O(1)', note: 'A running total.' },
      strength: 'No grid: each minute adds a diamond rim of known size.',
      bestFor: 'A stepping stone from the simulation to the closed form.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The shape after each minute is a diamond, and minute `k + 1` adds a new rim of exactly `4k` cells.',
          steps: [
            'Start with `total = 1`.',
            'For `k = 1 … n - 1`, add `4 * k`: the rim at distance `k` has 4 sides of `k` cells each.',
            'Return `total`.',
          ],
          proTip: '**Count by layers.** Diamonds, squares and onion-like shapes are easiest to count one rim at a time, which then sums to a closed form.',
          pitfall: 'Using a 32-bit total. With `n = 10^5` the answer is about `2·10^10`, which overflows `int`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `n = 4`.',
          columns: ['k', 'rim size 4k', 'total'],
          rows: [
            { note: 'Start.', cells: ['–', '–', '1'] },
            { note: 'Minute 2 adds the 4 neighbours.', cells: ['1', '4', '5'], highlight: [2] },
            { note: 'Minute 3.', cells: ['2', '8', '13'], highlight: [2] },
            { note: 'Minute 4: total **25**.', cells: ['3', '12', '25'], highlight: [2] },
          ],
          pseudocode: code`
            total ← 1
            for k in 1 .. n-1
                total ← total + 4k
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
                  long long coloredCells(int n) {
                      long long total = 1;
                      for (long long k = 1; k < n; k++) total += 4 * k;
                      return total;
                  }
              };
            `,
            java: code`
              class Solution {
                  public long coloredCells(int n) {
                      long total = 1;
                      for (long k = 1; k < n; k++) total += 4 * k;
                      return total;
                  }
              }
            `,
            javascript: code`
              var coloredCells = function (n) {
                let total = 1;
                for (let k = 1; k < n; k++) total += 4 * k;
                return total;
              };
            `,
          },
          correctness: 'After `k + 1` minutes the coloured set is every cell within Manhattan distance `k` of the centre. There are exactly `4k` cells at distance exactly `k`, so each minute adds `4k`.',
          edgeCases: ['`n = 1`: the loop is empty and the total is 1.', 'Use `long long`/`long` for the total.', 'JavaScript numbers are exact up to `2^53`, which is plenty.'],
        },
      ],
    },
    {
      id: 'closed-form',
      name: 'Closed Form',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(1)', note: 'One formula.' },
      space: { value: 'O(1)', note: 'No extra storage.' },
      strength: 'Constant time from a two-line derivation.',
      bestFor: 'Interviews: derive it from the ring sum on the whiteboard.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Sum the rings: `1 + 4(1 + 2 + … + (n−1)) = 1 + 2n(n−1) = 2n² − 2n + 1`.',
          steps: [
            'From the ring view: `total = 1 + 4 · Σ_{k=1}^{n-1} k`.',
            'The arithmetic series is `(n - 1)·n / 2`.',
            'So `total = 1 + 2n(n - 1) = 2n² - 2n + 1`.',
            'Compute it in 64-bit arithmetic.',
          ],
          proTip: 'Another view: a diamond of radius `n − 1` is an `n × n` square plus an `(n−1) × (n−1)` square interleaved, so `n² + (n−1)²`. It is the same formula.',
          pitfall: 'Computing `2 * n * n` in 32-bit ints. At `n = 10^5` it overflows before the result is widened. Cast first.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Check the formula against the small cases.',
          columns: ['n', '2n²', '− 2n + 1', 'total'],
          rows: [
            { note: 'Example 1.', cells: ['1', '2', '−1', '1'], highlight: [3] },
            { note: 'Example 2.', cells: ['2', '8', '−3', '5'], highlight: [3] },
            { note: 'Matches the simulation.', cells: ['3', '18', '−5', '13'], highlight: [3] },
            { note: 'The maximum input.', cells: ['100000', '2·10¹⁰', '−199999', '19999800001'], highlight: [3] },
          ],
          pseudocode: code`
            return 2·n² − 2·n + 1      (in 64-bit arithmetic)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  long long coloredCells(int n) {
                      long long m = n;
                      return 2 * m * m - 2 * m + 1;
                  }
              };
            `,
            java: code`
              class Solution {
                  public long coloredCells(int n) {
                      long m = n;
                      return 2 * m * m - 2 * m + 1;
                  }
              }
            `,
            javascript: code`
              var coloredCells = function (n) {
                return 2 * n * n - 2 * n + 1;
              };
            `,
          },
          correctness: 'It is the ring sum `1 + Σ 4k` in closed form, using `Σ_{k=1}^{n-1} k = n(n-1)/2`.',
          edgeCases: ['`n = 1` gives 1.', 'Widen `n` to 64 bits **before** multiplying.', 'The result is always odd.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'closed-form',
      headline: 'Simulate, spot the pattern, sum the rings',
      body: 'Print 1, 5, 13, 25, notice that each step adds 4 more than the last, and close the sum: `2n² − 2n + 1`. Being able to explain the rings is what earns the credit.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for layer counting', body: 'Count one rim at a time, then close the series.' },
      { kind: 'optimize', title: 'Optimize via the closed form', body: 'Turning an O(n) loop into an arithmetic-series formula gives O(1).' },
      { kind: 'avoid', title: 'Avoid grid simulation at scale', body: 'It is O(n³) time and O(n²) memory, which works only for tiny `n`.' },
      { kind: 'watch', title: 'Watch overflow', body: 'The answer reaches about `2·10^10`; use 64-bit types and widen before multiplying.' },
    ],
  },
});
