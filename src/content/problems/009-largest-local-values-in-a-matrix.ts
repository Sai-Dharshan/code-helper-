import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 9,
  slug: 'largest-local-values-in-a-matrix',
  title: 'Largest Local Values in a Matrix',
  leetcodeNumber: 2373,
  leetcodeUrl: leetcodeUrl('largest-local-values-in-a-matrix'),
  difficulty: 'Easy',
  topics: ['matrix', 'array'],
  primaryTopic: 'matrix',

  statement: md`
    You are given an \`n × n\` integer matrix \`grid\`. Build an \`(n − 2) × (n − 2)\` matrix \`maxLocal\` where \`maxLocal[i][j]\` is the **largest** value in the 3 × 3 block of \`grid\` whose top-left corner is \`(i, j)\`.

    In other words, slide a 3 × 3 window over every position where it fits and record its maximum.
  `,
  examples: [
    { input: 'grid = [[9,9,8,1],[5,6,2,6],[8,2,6,4],[6,2,2,2]]', output: '[[9,9],[8,6]]', explanation: 'Each output cell is the maximum of one of the four 3 × 3 windows.' },
    { input: 'grid = [[1,1,1,1,1],[1,1,1,1,1],[1,1,2,1,1],[1,1,1,1,1],[1,1,1,1,1]]', output: '[[2,2,2],[2,2,2],[2,2,2]]', explanation: 'The 2 in the centre lies inside every window.' },
  ],
  constraints: ['`n == grid.length == grid[i].length`', '`3 <= n <= 100`', '`1 <= grid[i][j] <= 100`'],

  approaches: [
    {
      id: 'scan-windows',
      name: 'Scan Every 3×3 Window',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n^2)', note: '(n−2)² windows, 9 cells each.' },
      space: { value: 'O(1)', note: 'Beyond the required output.' },
      strength: 'Direct, obviously correct, and already optimal for a fixed 3 × 3 window.',
      bestFor: 'Interviews and production: nothing to explain beyond the loops.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The window is a fixed 3 × 3, so checking all 9 cells of every window is constant work per output cell.',
          steps: [
            'Create an `(n - 2) × (n - 2)` result.',
            'For each top-left corner `(i, j)` with `0 ≤ i, j ≤ n - 3`, scan rows `i … i+2` and columns `j … j+2`.',
            'Store the largest value you saw in `result[i][j]`.',
          ],
          proTip: '**A constant-size window is constant work.** With a fixed k × k window, brute force is already O(n²). Clever sliding-window tricks only pay off when k grows with the input.',
          pitfall: 'Off-by-one bounds: the last window starts at `n - 3`, so the loops run while `i < n - 2`. Running to `n` reads outside the grid.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1. Each row is one window.',
          columns: ['corner (i, j)', 'window rows', 'max'],
          rows: [
            { note: 'Rows 0–2, columns 0–2.', cells: ['(0, 0)', '9 9 8 · 5 6 2 · 8 2 6', '9'], highlight: [2] },
            { note: 'Shift one column right.', cells: ['(0, 1)', '9 8 1 · 6 2 6 · 2 6 4', '9'], highlight: [2] },
            { note: 'Rows 1–3, columns 0–2.', cells: ['(1, 0)', '5 6 2 · 8 2 6 · 6 2 2', '8'], highlight: [2] },
            { note: 'Last window: **[[9,9],[8,6]]**.', cells: ['(1, 1)', '6 2 6 · 2 6 4 · 2 2 2', '6'], highlight: [2] },
          ],
          pseudocode: code`
            for i in 0 .. n-3
                for j in 0 .. n-3
                    result[i][j] ← max of grid[r][c] for r in i..i+2, c in j..j+2
            return result
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<vector<int>> largestLocal(vector<vector<int>>& grid) {
                      int n = grid.size();
                      vector<vector<int>> result(n - 2, vector<int>(n - 2));
                      for (int i = 0; i < n - 2; i++)
                          for (int j = 0; j < n - 2; j++) {
                              int best = 0;
                              for (int r = i; r < i + 3; r++)
                                  for (int c = j; c < j + 3; c++) best = max(best, grid[r][c]);
                              result[i][j] = best;
                          }
                      return result;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[][] largestLocal(int[][] grid) {
                      int n = grid.length;
                      int[][] result = new int[n - 2][n - 2];
                      for (int i = 0; i < n - 2; i++)
                          for (int j = 0; j < n - 2; j++) {
                              int best = 0;
                              for (int r = i; r < i + 3; r++)
                                  for (int c = j; c < j + 3; c++) best = Math.max(best, grid[r][c]);
                              result[i][j] = best;
                          }
                      return result;
                  }
              }
            `,
            javascript: code`
              var largestLocal = function (grid) {
                const n = grid.length;
                const result = [];
                for (let i = 0; i < n - 2; i++) {
                  const row = [];
                  for (let j = 0; j < n - 2; j++) {
                    let best = 0;
                    for (let r = i; r < i + 3; r++)
                      for (let c = j; c < j + 3; c++) best = Math.max(best, grid[r][c]);
                    row.push(best);
                  }
                  result.push(row);
                }
                return result;
              };
            `,
          },
          correctness: 'Every output cell is computed from exactly the 9 cells of its window, so it is that window’s maximum by definition.',
          edgeCases: ['`n = 3` gives a single 1 × 1 result.', 'Values are at least 1, so starting `best` at 0 is safe.', 'Duplicated maxima are fine: only the value matters.'],
        },
      ],
    },
    {
      id: 'separable',
      name: 'Row Maxima, Then Column Maxima',
      time: { value: 'O(n^2)', note: 'Two passes of 3 comparisons per cell, instead of 9.' },
      space: { value: 'O(n^2)', note: 'An intermediate n × (n−2) table.' },
      strength: 'Splits a 2-D max into two 1-D passes, an idea that scales to large windows.',
      bestFor: 'Follow-ups with a k × k window, where it combines with a monotonic deque.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The max of a 3 × 3 block is the max of its three row-maxima. Compute horizontal maxima first, then take vertical maxima of those.',
          steps: [
            'Pass 1: for every row, `rowMax[r][j] = max(grid[r][j], grid[r][j+1], grid[r][j+2])`.',
            'Pass 2: `result[i][j] = max(rowMax[i][j], rowMax[i+1][j], rowMax[i+2][j])`.',
            'Each pass is 1-D, so it can reuse any sliding-window-max technique.',
          ],
          proTip: '**Separable filters.** Max, min and sum over rectangles can be split into a row pass and a column pass. The same idea makes blurs and 2-D prefix sums fast.',
          pitfall: 'Making `rowMax` `(n − 2) × (n − 2)`. Pass 1 must keep **all n rows**, because pass 2 reads `rowMax[i+2]`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1.',
          columns: ['row', 'grid row', 'rowMax (width 3)'],
          rows: [
            { note: 'Horizontal maxima of row 0.', cells: ['0', '9 9 8 1', '9 9'], highlight: [2] },
            { note: 'Row 1.', cells: ['1', '5 6 2 6', '6 6'], highlight: [2] },
            { note: 'Row 2.', cells: ['2', '8 2 6 4', '8 6'], highlight: [2] },
            { note: 'Row 3.', cells: ['3', '6 2 2 2', '6 2'], highlight: [2] },
            { note: 'Vertical maxima over rows 0–2 give `[9, 9]`; over rows 1–3 give `[8, 6]`.', cells: ['result', '–', '[[9,9],[8,6]]'], highlight: [2] },
          ],
          pseudocode: code`
            for r in 0 .. n-1, j in 0 .. n-3
                rowMax[r][j] ← max(grid[r][j .. j+2])
            for i in 0 .. n-3, j in 0 .. n-3
                result[i][j] ← max(rowMax[i .. i+2][j])
            return result
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<vector<int>> largestLocal(vector<vector<int>>& grid) {
                      int n = grid.size();
                      vector<vector<int>> rowMax(n, vector<int>(n - 2));
                      for (int r = 0; r < n; r++)
                          for (int j = 0; j < n - 2; j++)
                              rowMax[r][j] = max({grid[r][j], grid[r][j + 1], grid[r][j + 2]});
                      vector<vector<int>> result(n - 2, vector<int>(n - 2));
                      for (int i = 0; i < n - 2; i++)
                          for (int j = 0; j < n - 2; j++)
                              result[i][j] = max({rowMax[i][j], rowMax[i + 1][j], rowMax[i + 2][j]});
                      return result;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[][] largestLocal(int[][] grid) {
                      int n = grid.length;
                      int[][] rowMax = new int[n][n - 2];
                      for (int r = 0; r < n; r++)
                          for (int j = 0; j < n - 2; j++)
                              rowMax[r][j] = Math.max(grid[r][j], Math.max(grid[r][j + 1], grid[r][j + 2]));
                      int[][] result = new int[n - 2][n - 2];
                      for (int i = 0; i < n - 2; i++)
                          for (int j = 0; j < n - 2; j++)
                              result[i][j] = Math.max(rowMax[i][j], Math.max(rowMax[i + 1][j], rowMax[i + 2][j]));
                      return result;
                  }
              }
            `,
            javascript: code`
              var largestLocal = function (grid) {
                const n = grid.length;
                const rowMax = grid.map((row) =>
                  Array.from({ length: n - 2 }, (_, j) => Math.max(row[j], row[j + 1], row[j + 2])),
                );
                return Array.from({ length: n - 2 }, (_, i) =>
                  Array.from({ length: n - 2 }, (_, j) => Math.max(rowMax[i][j], rowMax[i + 1][j], rowMax[i + 2][j])),
                );
              };
            `,
          },
          correctness: '`max` is associative, so the max over 9 cells equals the max of the three row-wise maxima of 3 cells each.',
          edgeCases: ['`n = 3`: both passes produce one column and one row.', 'The intermediate table has all n rows.', 'For a k × k window, replace each 3-wide max with a deque-based sliding maximum.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'scan-windows',
      headline: 'Fixed window, plain loops',
      body: 'With a 3 × 3 window the direct scan is already O(n²) and the clearest to read. Keep the separable idea for the "what if the window were k × k?" follow-up.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for the direct scan first', body: 'A constant-size window makes brute force optimal.' },
      { kind: 'optimize', title: 'Optimize when the window grows', body: 'Row pass plus column pass, each with a monotonic deque, gives O(n²) for any k.' },
      { kind: 'avoid', title: 'Avoid wrong loop bounds', body: 'Corners run from `0` to `n - 3` inclusive; `n - 2` is the output size, not the last index.' },
      { kind: 'watch', title: 'Watch the intermediate shape', body: 'In the separable version, `rowMax` is `n × (n − 2)`, not square.' },
    ],
  },
});
