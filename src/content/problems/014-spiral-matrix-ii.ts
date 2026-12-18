import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 14,
  slug: 'spiral-matrix-ii',
  title: 'Spiral Matrix II',
  leetcodeNumber: 59,
  leetcodeUrl: leetcodeUrl('spiral-matrix-ii'),
  difficulty: 'Medium',
  topics: ['matrix', 'simulation', 'array'],
  primaryTopic: 'matrix',

  statement: md`
    Given a positive integer \`n\`, build an \`n × n\` matrix filled with the numbers \`1\` to \`n²\` in **spiral order**: along the top row to the right, down the right column, back along the bottom row, up the left column, then inward.
  `,
  examples: [
    { input: 'n = 3', output: '[[1,2,3],[8,9,4],[7,6,5]]' },
    { input: 'n = 1', output: '[[1]]' },
  ],
  constraints: ['`1 <= n <= 20`'],

  approaches: [
    {
      id: 'direction-turns',
      name: 'Walk and Turn',
      time: { value: 'O(n^2)', note: 'One step per cell.', rank: 4 },
      space: { value: 'O(1)', note: 'The output doubles as the visited marker.' },
      strength: 'No boundary bookkeeping: unfilled cells are 0, so the matrix itself tells you when to turn.',
      bestFor: 'Simulations where the path is easier to describe than the layers.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Walk the spiral like a robot, writing 1, 2, 3, …. Turn clockwise whenever the next cell is outside the grid or already filled.',
          steps: [
            'Start at `(0, 0)` facing right; directions are right, down, left, up.',
            'Write the next value into the current cell.',
            'If the next cell in this direction is out of bounds or non-zero, turn clockwise.',
            'Step forward; repeat `n²` times.',
          ],
          proTip: '**Use the output as the visited set.** When unfilled cells have a sentinel (here 0), you get O(1) extra space for free.',
          pitfall: 'Turning only at the outer walls. From the second ring on, the "wall" is a filled cell, so check `grid[nr][nc] != 0` too.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `n = 3`.',
          columns: ['values', 'cells', 'turn at the end because'],
          rows: [
            { note: 'Fill the top row.', cells: ['1 2 3', '(0,0) → (0,2)', 'wall'], highlight: [0] },
            { note: 'Down the right side.', cells: ['4 5', '(1,2) → (2,2)', 'wall'], highlight: [0] },
            { note: 'Along the bottom.', cells: ['6 7', '(2,1) → (2,0)', 'wall'], highlight: [0] },
            { note: '(0,0) is filled, so turn right after 8.', cells: ['8', '(1,0)', 'filled cell'], highlight: [0, 2] },
            { note: 'The centre gets 9.', cells: ['9', '(1,1)', '–'], highlight: [0] },
          ],
          pseudocode: code`
            grid ← n×n zeros;  r ← c ← d ← 0
            for v in 1 .. n²
                grid[r][c] ← v
                (nr, nc) ← (r, c) + dir[d]
                if (nr, nc) off-grid or grid[nr][nc] ≠ 0: d ← (d+1) mod 4;  (nr, nc) ← (r, c) + dir[d]
                (r, c) ← (nr, nc)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<vector<int>> generateMatrix(int n) {
                      vector<vector<int>> grid(n, vector<int>(n, 0));
                      int dr[] = {0, 1, 0, -1}, dc[] = {1, 0, -1, 0};
                      int r = 0, c = 0, d = 0;
                      for (int v = 1; v <= n * n; v++) {
                          grid[r][c] = v;
                          int nr = r + dr[d], nc = c + dc[d];
                          if (nr < 0 || nr >= n || nc < 0 || nc >= n || grid[nr][nc] != 0) {
                              d = (d + 1) % 4;
                              nr = r + dr[d];
                              nc = c + dc[d];
                          }
                          r = nr;
                          c = nc;
                      }
                      return grid;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[][] generateMatrix(int n) {
                      int[][] grid = new int[n][n];
                      int[] dr = {0, 1, 0, -1}, dc = {1, 0, -1, 0};
                      int r = 0, c = 0, d = 0;
                      for (int v = 1; v <= n * n; v++) {
                          grid[r][c] = v;
                          int nr = r + dr[d], nc = c + dc[d];
                          if (nr < 0 || nr >= n || nc < 0 || nc >= n || grid[nr][nc] != 0) {
                              d = (d + 1) % 4;
                              nr = r + dr[d];
                              nc = c + dc[d];
                          }
                          r = nr;
                          c = nc;
                      }
                      return grid;
                  }
              }
            `,
            javascript: code`
              var generateMatrix = function (n) {
                const grid = Array.from({ length: n }, () => new Array(n).fill(0));
                const dr = [0, 1, 0, -1], dc = [1, 0, -1, 0];
                let r = 0, c = 0, d = 0;
                for (let v = 1; v <= n * n; v++) {
                  grid[r][c] = v;
                  let nr = r + dr[d], nc = c + dc[d];
                  if (nr < 0 || nr >= n || nc < 0 || nc >= n || grid[nr][nc] !== 0) {
                    d = (d + 1) % 4;
                    nr = r + dr[d];
                    nc = c + dc[d];
                  }
                  r = nr;
                  c = nc;
                }
                return grid;
              };
            `,
          },
          correctness: 'The walker always turns right at the edge of the unfilled region, so it traces the spiral, and it writes each value into a fresh cell. After `n²` steps every cell holds its spiral index.',
          edgeCases: ['`n = 1`: one write, and the loop ends.', 'The value after the last write is never used.', 'All values are positive, so 0 works as the "unfilled" marker.'],
        },
      ],
    },
    {
      id: 'layer-boundaries',
      name: 'Fill Ring by Ring',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n^2)', note: 'Each cell is written once.', rank: 4 },
      space: { value: 'O(1)', note: 'Four boundary indexes.' },
      strength: 'Four straight loops per ring, the same template as Spiral Matrix I.',
      bestFor: 'Interviews: one template solves both spiral problems.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Fill the outer ring with four straight runs, shrink the boundaries, and repeat. The only special case is the single centre cell of an odd `n`.',
          steps: [
            'Keep `top, bottom, left, right`, starting at the matrix edges, and a counter `value = 1`.',
            'Fill the top row left→right, then the right column top+1→bottom.',
            'If `top < bottom`, also fill the bottom row right-1→left and the left column bottom-1→top+1.',
            'Shrink all four boundaries and repeat while `top <= bottom`.',
          ],
          proTip: '**One template, many problems.** Spiral Matrix I (read), II (write) and III (walk outside the grid) are all "four runs per ring" with different bodies.',
          pitfall: 'Filling the bottom row on the last ring of an odd `n`: there `top == bottom`, so you would overwrite the centre cell with a larger value.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `n = 4`.',
          columns: ['ring', 'top row', 'right col', 'bottom row', 'left col'],
          rows: [
            { note: 'The outer ring takes 1–12.', cells: ['0', '1 2 3 4', '5 6 7', '8 9 10', '11 12'], highlight: [1, 2, 3, 4] },
            { note: 'The inner 2 × 2 ring takes 13–16.', cells: ['1', '13 14', '15', '16', '–'], highlight: [1, 2, 3] },
            { note: 'Result: `[[1,2,3,4],[12,13,14,5],[11,16,15,6],[10,9,8,7]]`.', cells: ['done', '–', '–', '–', '–'] },
          ],
          pseudocode: code`
            top ← 0; bottom ← n-1; left ← 0; right ← n-1; v ← 1
            while top ≤ bottom
                fill row top, left..right
                fill column right, top+1..bottom
                if top < bottom
                    fill row bottom, right-1 down to left
                    fill column left, bottom-1 down to top+1
                top++, bottom--, left++, right--
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<vector<int>> generateMatrix(int n) {
                      vector<vector<int>> grid(n, vector<int>(n));
                      int top = 0, bottom = n - 1, left = 0, right = n - 1, v = 1;
                      while (top <= bottom) {
                          for (int c = left; c <= right; c++) grid[top][c] = v++;
                          for (int r = top + 1; r <= bottom; r++) grid[r][right] = v++;
                          if (top < bottom) {
                              for (int c = right - 1; c >= left; c--) grid[bottom][c] = v++;
                              for (int r = bottom - 1; r > top; r--) grid[r][left] = v++;
                          }
                          top++; bottom--; left++; right--;
                      }
                      return grid;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[][] generateMatrix(int n) {
                      int[][] grid = new int[n][n];
                      int top = 0, bottom = n - 1, left = 0, right = n - 1, v = 1;
                      while (top <= bottom) {
                          for (int c = left; c <= right; c++) grid[top][c] = v++;
                          for (int r = top + 1; r <= bottom; r++) grid[r][right] = v++;
                          if (top < bottom) {
                              for (int c = right - 1; c >= left; c--) grid[bottom][c] = v++;
                              for (int r = bottom - 1; r > top; r--) grid[r][left] = v++;
                          }
                          top++; bottom--; left++; right--;
                      }
                      return grid;
                  }
              }
            `,
            javascript: code`
              var generateMatrix = function (n) {
                const grid = Array.from({ length: n }, () => new Array(n).fill(0));
                let top = 0, bottom = n - 1, left = 0, right = n - 1, v = 1;
                while (top <= bottom) {
                  for (let c = left; c <= right; c++) grid[top][c] = v++;
                  for (let r = top + 1; r <= bottom; r++) grid[r][right] = v++;
                  if (top < bottom) {
                    for (let c = right - 1; c >= left; c--) grid[bottom][c] = v++;
                    for (let r = bottom - 1; r > top; r--) grid[r][left] = v++;
                  }
                  top++; bottom--; left++; right--;
                }
                return grid;
              };
            `,
          },
          correctness: 'Each iteration writes the outer ring of the current square in clockwise order, continuing the counter, then moves inward. The rings partition the square, so every cell receives exactly its spiral index.',
          edgeCases: ['Odd `n`: the last ring is one cell, written by the top-row loop.', 'Even `n`: the last ring is a 2 × 2.', 'For a square, `top < bottom` exactly when `left < right`.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'layer-boundaries',
      headline: 'Same template as Spiral Matrix I',
      body: 'Four runs per ring with shrinking boundaries: if you can read a spiral, you can write one. The direction-walk version is a nice alternative that needs no special case for the centre.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for the ring template', body: 'Top, right, bottom, left, shrink. Reuse it for every spiral problem.' },
      { kind: 'optimize', title: 'Optimize by reusing the output', body: 'In the walk version, zeros in the output already mark unvisited cells.' },
      { kind: 'avoid', title: 'Avoid a separate visited matrix', body: 'It doubles memory for no benefit here.' },
      { kind: 'watch', title: 'Watch the centre cell', body: 'For odd `n`, guard the return passes with `top < bottom`.' },
    ],
  },
});
