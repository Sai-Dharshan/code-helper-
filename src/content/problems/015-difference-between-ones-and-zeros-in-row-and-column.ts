import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 15,
  slug: 'difference-between-ones-and-zeros-in-row-and-column',
  title: 'Difference Between Ones and Zeros in Row and Column',
  leetcodeNumber: 2482,
  leetcodeUrl: leetcodeUrl('difference-between-ones-and-zeros-in-row-and-column'),
  difficulty: 'Medium',
  topics: ['matrix', 'array'],
  primaryTopic: 'matrix',

  statement: md`
    You are given an \`m × n\` binary matrix \`grid\`. Build a matrix \`diff\` of the same size where

    \`diff[i][j] = onesRow_i + onesCol_j − zerosRow_i − zerosCol_j\`

    Here \`onesRow_i\` and \`zerosRow_i\` count the 1s and 0s in row \`i\`, and \`onesCol_j\` and \`zerosCol_j\` count them in column \`j\`.
  `,
  examples: [
    { input: 'grid = [[0,1,1],[1,0,1],[0,0,1]]', output: '[[0,0,4],[0,0,4],[-2,-2,2]]', explanation: 'For example, diff[0][2] = 2 + 3 − 1 − 0 = 4.' },
    { input: 'grid = [[1,1,1],[1,1,1]]', output: '[[5,5,5],[5,5,5]]', explanation: 'Each row has 3 ones and each column 2 ones, with no zeros.' },
  ],
  constraints: ['`1 <= m, n <= 10^5`', '`1 <= m * n <= 10^5`', '`grid[i][j]` is `0` or `1`'],

  approaches: [
    {
      id: 'brute-force',
      name: 'Recount for Every Cell',
      time: { value: 'O(m·n·(m+n))', note: 'Each cell rescans its whole row and column.', rank: 2 },
      space: { value: 'O(1)', note: 'Besides the output.' },
      strength: 'A literal reading of the formula.',
      bestFor: 'A test oracle; too slow at the upper limits.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'For each cell, count the 1s in its row and its column, derive the 0 counts, and apply the formula.',
          steps: [
            'For each `(i, j)`: `onesRow = sum(grid[i])` and `onesCol = sum(grid[r][j] for every r)`.',
            '`zerosRow = n - onesRow` and `zerosCol = m - onesCol`.',
            '`diff[i][j] = onesRow + onesCol - zerosRow - zerosCol`.',
          ],
          proTip: 'Whenever the inner loop recomputes something that depends on only **one** of the loop variables, hoist it out and compute it once per row or column.',
          pitfall: 'With `m·n` up to `10^5`, a 1 × 100000 grid gives `10^10` operations. "Small total size" does not save a per-cell rescan.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace a few cells of Example 1.',
          columns: ['cell', 'onesRow', 'onesCol', 'zerosRow', 'zerosCol', 'diff'],
          rows: [
            { note: 'Row 0 has two 1s; column 0 has one.', cells: ['(0,0)', '2', '1', '1', '2', '0'], highlight: [5] },
            { note: 'Column 2 is all 1s.', cells: ['(0,2)', '2', '3', '1', '0', '4'], highlight: [5] },
            { note: 'Row 2 has a single 1.', cells: ['(2,0)', '1', '1', '2', '2', '-2'], highlight: [5] },
          ],
          pseudocode: code`
            for i, j
                onesRow ← Σ grid[i][*];  onesCol ← Σ grid[*][j]
                diff[i][j] ← onesRow + onesCol − (n − onesRow) − (m − onesCol)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<vector<int>> onesMinusZeros(vector<vector<int>>& grid) {
                      int m = grid.size(), n = grid[0].size();
                      vector<vector<int>> diff(m, vector<int>(n));
                      for (int i = 0; i < m; i++)
                          for (int j = 0; j < n; j++) {
                              int onesRow = 0, onesCol = 0;
                              for (int k = 0; k < n; k++) onesRow += grid[i][k];
                              for (int k = 0; k < m; k++) onesCol += grid[k][j];
                              diff[i][j] = onesRow + onesCol - (n - onesRow) - (m - onesCol);
                          }
                      return diff;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[][] onesMinusZeros(int[][] grid) {
                      int m = grid.length, n = grid[0].length;
                      int[][] diff = new int[m][n];
                      for (int i = 0; i < m; i++)
                          for (int j = 0; j < n; j++) {
                              int onesRow = 0, onesCol = 0;
                              for (int k = 0; k < n; k++) onesRow += grid[i][k];
                              for (int k = 0; k < m; k++) onesCol += grid[k][j];
                              diff[i][j] = onesRow + onesCol - (n - onesRow) - (m - onesCol);
                          }
                      return diff;
                  }
              }
            `,
            javascript: code`
              var onesMinusZeros = function (grid) {
                const m = grid.length, n = grid[0].length;
                return grid.map((row, i) =>
                  row.map((_, j) => {
                    const onesRow = grid[i].reduce((s, v) => s + v, 0);
                    const onesCol = grid.reduce((s, r) => s + r[j], 0);
                    return onesRow + onesCol - (n - onesRow) - (m - onesCol);
                  }),
                );
              };
            `,
          },
          correctness: 'Every count comes straight from the grid, so each cell gets exactly the value in the formula.',
          edgeCases: ['A single cell: `diff = ±2`.', 'One row or one column: the shapes are fine, only the speed suffers.', 'Zeros are derived from lengths, never counted separately.'],
        },
      ],
    },
    {
      id: 'precompute-counts',
      name: 'Precompute Row and Column Counts',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(m·n)', note: 'One pass to count, one to fill.', rank: 4 },
      space: { value: 'O(m+n)', note: 'One count per row and per column.' },
      strength: 'Linear in the grid size, and the formula simplifies to `2·onesRow + 2·onesCol − m − n`.',
      bestFor: 'Interviews and any input size.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Each term depends only on the row or only on the column, so count 1s per row and per column once, then combine.',
          steps: [
            '`onesRow[i] = sum(grid[i])` for every row.',
            '`onesCol[j] = sum(column j)` for every column.',
            'Since `zeros = length - ones`, the formula becomes `2·onesRow[i] + 2·onesCol[j] - m - n`.',
            'Fill `diff` in one more pass.',
          ],
          proTip: '**Separate terms by the index they depend on.** If `f(i, j) = g(i) + h(j)`, precompute `g` and `h` separately: O(m + n) memory turns O(m·n·(m+n)) work into O(m·n).',
          pitfall: 'Counting zeros with a second set of arrays. It works, but `zeros = length − ones` makes them redundant, and it is one more thing to get wrong.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1 (`m = n = 3`).',
          columns: ['step', 'values'],
          rows: [
            { note: '1s in each row.', cells: ['onesRow', '[2, 2, 1]'], highlight: [1] },
            { note: '1s in each column.', cells: ['onesCol', '[1, 1, 3]'], highlight: [1] },
            { note: '`2·2 + 2·3 − 6 = 4`.', cells: ['diff[0][2]', '4'], highlight: [1] },
            { note: '`2·1 + 2·1 − 6 = −2`.', cells: ['diff[2][0]', '-2'], highlight: [1] },
          ],
          pseudocode: code`
            onesRow[i] ← Σ grid[i][*]
            onesCol[j] ← Σ grid[*][j]
            diff[i][j] ← 2·onesRow[i] + 2·onesCol[j] − m − n
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<vector<int>> onesMinusZeros(vector<vector<int>>& grid) {
                      int m = grid.size(), n = grid[0].size();
                      vector<int> onesRow(m, 0), onesCol(n, 0);
                      for (int i = 0; i < m; i++)
                          for (int j = 0; j < n; j++) {
                              onesRow[i] += grid[i][j];
                              onesCol[j] += grid[i][j];
                          }
                      vector<vector<int>> diff(m, vector<int>(n));
                      for (int i = 0; i < m; i++)
                          for (int j = 0; j < n; j++) diff[i][j] = 2 * onesRow[i] + 2 * onesCol[j] - m - n;
                      return diff;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[][] onesMinusZeros(int[][] grid) {
                      int m = grid.length, n = grid[0].length;
                      int[] onesRow = new int[m], onesCol = new int[n];
                      for (int i = 0; i < m; i++)
                          for (int j = 0; j < n; j++) {
                              onesRow[i] += grid[i][j];
                              onesCol[j] += grid[i][j];
                          }
                      int[][] diff = new int[m][n];
                      for (int i = 0; i < m; i++)
                          for (int j = 0; j < n; j++) diff[i][j] = 2 * onesRow[i] + 2 * onesCol[j] - m - n;
                      return diff;
                  }
              }
            `,
            javascript: code`
              var onesMinusZeros = function (grid) {
                const m = grid.length, n = grid[0].length;
                const onesRow = new Array(m).fill(0), onesCol = new Array(n).fill(0);
                for (let i = 0; i < m; i++)
                  for (let j = 0; j < n; j++) {
                    onesRow[i] += grid[i][j];
                    onesCol[j] += grid[i][j];
                  }
                return grid.map((row, i) => row.map((_, j) => 2 * onesRow[i] + 2 * onesCol[j] - m - n));
              };
            `,
          },
          correctness: 'Substituting `zerosRow = n − onesRow` and `zerosCol = m − onesCol` into the definition gives `2·onesRow + 2·onesCol − m − n`, and both counts are exact sums of the grid.',
          edgeCases: ['A 1 × 1 grid: `2·v + 2·v − 2`, which is `2` or `-2`.', 'Very wide or very tall grids are fine: only `m·n` matters.', 'The values stay below `2·10^5`, so `int` is plenty.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'precompute-counts',
      headline: 'Count once per row and column',
      body: 'Every term depends on just a row or just a column, so two small count arrays answer every cell in O(1). Simplifying the formula to `2·ones − length` removes the zero counts entirely.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for row and column aggregates', body: 'Precompute per-row and per-column sums whenever a cell’s value depends on its whole row or column.' },
      { kind: 'optimize', title: 'Optimize the algebra', body: '`ones − zeros = 2·ones − length` removes a second set of counters.' },
      { kind: 'avoid', title: 'Avoid per-cell rescans', body: 'They are cubic and time out on long thin grids.' },
      { kind: 'watch', title: 'Watch m versus n', body: 'Row zeros use `n` (the row length) and column zeros use `m`. Swapping them only shows up on non-square grids.' },
    ],
  },
});
