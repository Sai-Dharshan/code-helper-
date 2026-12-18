import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 10,
  slug: 'spiral-matrix',
  title: 'Spiral Matrix',
  leetcodeNumber: 54,
  leetcodeUrl: leetcodeUrl('spiral-matrix'),
  difficulty: 'Medium',
  topics: ['matrix', 'simulation', 'array'],
  primaryTopic: 'matrix',

  statement: md`
    Given an \`m × n\` matrix, return all of its elements in **spiral order**: start at the top-left corner, go right along the top row, down the right column, left along the bottom row, up the left column, and repeat inward until every element has been visited.
  `,
  examples: [
    { input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]', output: '[1,2,3,6,9,8,7,4,5]' },
    { input: 'matrix = [[1,2,3,4],[5,6,7,8],[9,10,11,12]]', output: '[1,2,3,4,8,12,11,10,9,5,6,7]' },
  ],
  constraints: ['`m == matrix.length`, `n == matrix[i].length`', '`1 <= m, n <= 10`', '`-100 <= matrix[i][j] <= 100`'],

  approaches: [
    {
      id: 'visited-simulation',
      name: 'Walk and Turn on Walls',
      time: { value: 'O(m·n)', note: 'Each cell is visited once.', rank: 4 },
      space: { value: 'O(m·n)', note: 'A visited flag for every cell.', rank: 3 },
      strength: 'Mirrors the description: keep walking, turn right when blocked.',
      bestFor: 'Grid walks with irregular obstacles, where boundaries are hard to track.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Walk like a robot: move in the current direction, and turn clockwise whenever the next cell is outside the grid or already visited.',
          steps: [
            'Directions in clockwise order: right `(0,1)`, down `(1,0)`, left `(0,-1)`, up `(-1,0)`.',
            'Repeat `m·n` times: record the current cell and mark it visited.',
            'Look one step ahead. If that cell is off the grid or visited, turn: `d = (d + 1) % 4`.',
            'Step forward in the (possibly new) direction.',
          ],
          proTip: '**Direction arrays + modulo turn.** Encoding moves as `dr/dc` arrays turns every "walk on a grid" problem into the same small loop.',
          pitfall: 'Looping "until stuck" instead of exactly `m·n` times. On the final cell every direction is blocked, so a stuck-check needs extra care, while a fixed count does not.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1 (3 × 3).',
          columns: ['step', 'cell', 'value', 'direction after'],
          rows: [
            { note: 'Walk right along the top row.', cells: ['1–3', '(0,0)→(0,2)', '1 2 3', 'down'], highlight: [3] },
            { note: 'The wall forces a turn down.', cells: ['4–5', '(1,2)→(2,2)', '6 9', 'left'], highlight: [3] },
            { note: 'Left along the bottom.', cells: ['6–7', '(2,1)→(2,0)', '8 7', 'up'], highlight: [3] },
            { note: '(0,0) is already visited, so turn right after (1,0).', cells: ['8', '(1,0)', '4', 'right'], highlight: [3] },
            { note: 'The centre is last.', cells: ['9', '(1,1)', '5', '–'], highlight: [2] },
          ],
          pseudocode: code`
            dirs ← [(0,1), (1,0), (0,-1), (-1,0)];  r ← c ← d ← 0
            repeat m·n times
                output matrix[r][c];  seen[r][c] ← true
                (nr, nc) ← (r, c) + dirs[d]
                if (nr, nc) off-grid or seen: d ← (d+1) mod 4;  (nr, nc) ← (r, c) + dirs[d]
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
                  vector<int> spiralOrder(vector<vector<int>>& matrix) {
                      int m = matrix.size(), n = matrix[0].size();
                      vector<vector<bool>> seen(m, vector<bool>(n, false));
                      int dr[] = {0, 1, 0, -1}, dc[] = {1, 0, -1, 0};
                      vector<int> result;
                      int r = 0, c = 0, d = 0;
                      for (int k = 0; k < m * n; k++) {
                          result.push_back(matrix[r][c]);
                          seen[r][c] = true;
                          int nr = r + dr[d], nc = c + dc[d];
                          if (nr < 0 || nr >= m || nc < 0 || nc >= n || seen[nr][nc]) {
                              d = (d + 1) % 4;
                              nr = r + dr[d];
                              nc = c + dc[d];
                          }
                          r = nr;
                          c = nc;
                      }
                      return result;
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<Integer> spiralOrder(int[][] matrix) {
                      int m = matrix.length, n = matrix[0].length;
                      boolean[][] seen = new boolean[m][n];
                      int[] dr = {0, 1, 0, -1}, dc = {1, 0, -1, 0};
                      List<Integer> result = new ArrayList<>();
                      int r = 0, c = 0, d = 0;
                      for (int k = 0; k < m * n; k++) {
                          result.add(matrix[r][c]);
                          seen[r][c] = true;
                          int nr = r + dr[d], nc = c + dc[d];
                          if (nr < 0 || nr >= m || nc < 0 || nc >= n || seen[nr][nc]) {
                              d = (d + 1) % 4;
                              nr = r + dr[d];
                              nc = c + dc[d];
                          }
                          r = nr;
                          c = nc;
                      }
                      return result;
                  }
              }
            `,
            javascript: code`
              var spiralOrder = function (matrix) {
                const m = matrix.length, n = matrix[0].length;
                const seen = Array.from({ length: m }, () => new Array(n).fill(false));
                const dr = [0, 1, 0, -1], dc = [1, 0, -1, 0];
                const result = [];
                let r = 0, c = 0, d = 0;
                for (let k = 0; k < m * n; k++) {
                  result.push(matrix[r][c]);
                  seen[r][c] = true;
                  let nr = r + dr[d], nc = c + dc[d];
                  if (nr < 0 || nr >= m || nc < 0 || nc >= n || seen[nr][nc]) {
                    d = (d + 1) % 4;
                    nr = r + dr[d];
                    nc = c + dc[d];
                  }
                  r = nr;
                  c = nc;
                }
                return result;
              };
            `,
          },
          correctness: 'The walk moves straight until it hits the boundary of the unvisited region, then turns clockwise, which is exactly how a spiral is traced. It never revisits a cell and stops after `m·n` cells, so every cell is output once.',
          edgeCases: ['A single row: the walk goes right and never turns.', 'A single column: it turns down immediately.', 'The final step may compute an invalid next cell, but the loop ends before using it.'],
        },
      ],
    },
    {
      id: 'layer-boundaries',
      name: 'Shrinking Boundaries',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(m·n)', note: 'Each cell is output once.', rank: 4 },
      space: { value: 'O(1)', note: 'Four boundary indexes (besides the output).' },
      strength: 'No visited matrix: four indexes describe the unvisited rectangle.',
      bestFor: 'Interviews: O(1) extra space and easy to reason about layer by layer.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Keep the unvisited part as a rectangle `[top..bottom] × [left..right]`. Peel one ring at a time, then shrink every side by one.',
          steps: [
            'Read the top row left→right, then the right column top+1→bottom.',
            'If more than one row **and** more than one column remain, read the bottom row right-1→left, then the left column bottom→top+1.',
            'Shrink: `top++`, `bottom--`, `left++`, `right--`.',
            'Repeat while `top <= bottom` and `left <= right`.',
          ],
          proTip: '**Represent the remaining work as a shape, not as visited flags.** Four boundaries replace an O(m·n) visited matrix; Spiral Matrix II and "rotate layer by layer" use the same idea.',
          pitfall: 'Skipping the `top < bottom && left < right` check. On a single remaining row or column the bottom/left passes walk back over the same cells and output them twice.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 2 (3 × 4).',
          columns: ['ring', 'top, bottom, left, right', 'top row', 'right col', 'bottom row', 'left col'],
          rows: [
            { note: 'The outer ring.', cells: ['1', '0, 2, 0, 3', '1 2 3 4', '8 12', '11 10', '9 5'], highlight: [2, 3, 4, 5] },
            { note: 'One row remains, so skip the way back.', cells: ['2', '1, 1, 1, 2', '6 7', '–', 'skipped', 'skipped'], highlight: [2] },
            { note: '`top > bottom`: done. Output `1 2 3 4 8 12 11 10 9 5 6 7`.', cells: ['–', '2, 0, 2, 1', '–', '–', '–', '–'] },
          ],
          pseudocode: code`
            top ← 0; bottom ← m-1; left ← 0; right ← n-1
            while top ≤ bottom and left ≤ right
                output row top, columns left..right
                output column right, rows top+1..bottom
                if top < bottom and left < right
                    output row bottom, columns right-1 down to left+1
                    output column left, rows bottom down to top+1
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
                  vector<int> spiralOrder(vector<vector<int>>& matrix) {
                      int top = 0, bottom = matrix.size() - 1, left = 0, right = matrix[0].size() - 1;
                      vector<int> result;
                      while (top <= bottom && left <= right) {
                          for (int c = left; c <= right; c++) result.push_back(matrix[top][c]);
                          for (int r = top + 1; r <= bottom; r++) result.push_back(matrix[r][right]);
                          if (top < bottom && left < right) {
                              for (int c = right - 1; c > left; c--) result.push_back(matrix[bottom][c]);
                              for (int r = bottom; r > top; r--) result.push_back(matrix[r][left]);
                          }
                          top++; bottom--; left++; right--;
                      }
                      return result;
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<Integer> spiralOrder(int[][] matrix) {
                      int top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
                      List<Integer> result = new ArrayList<>();
                      while (top <= bottom && left <= right) {
                          for (int c = left; c <= right; c++) result.add(matrix[top][c]);
                          for (int r = top + 1; r <= bottom; r++) result.add(matrix[r][right]);
                          if (top < bottom && left < right) {
                              for (int c = right - 1; c > left; c--) result.add(matrix[bottom][c]);
                              for (int r = bottom; r > top; r--) result.add(matrix[r][left]);
                          }
                          top++; bottom--; left++; right--;
                      }
                      return result;
                  }
              }
            `,
            javascript: code`
              var spiralOrder = function (matrix) {
                let top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
                const result = [];
                while (top <= bottom && left <= right) {
                  for (let c = left; c <= right; c++) result.push(matrix[top][c]);
                  for (let r = top + 1; r <= bottom; r++) result.push(matrix[r][right]);
                  if (top < bottom && left < right) {
                    for (let c = right - 1; c > left; c--) result.push(matrix[bottom][c]);
                    for (let r = bottom; r > top; r--) result.push(matrix[r][left]);
                  }
                  top++; bottom--; left++; right--;
                }
                return result;
              };
            `,
          },
          correctness: 'Each iteration outputs exactly the outer ring of the current rectangle, in clockwise order, then shrinks the rectangle to its interior. The rings partition the matrix, so every element appears once, in spiral order.',
          edgeCases: ['A single row or column: only the first two passes run.', 'A single cell: only the top-row pass runs.', 'Tall or wide matrices end with a leftover column or row in the middle, which the guard handles.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'layer-boundaries',
      headline: 'Peel the matrix like an onion',
      body: 'Four shrinking boundaries give O(1) extra space and a clear invariant: everything outside the rectangle has been output. The one subtle guard is for a leftover single row or column.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for boundaries first', body: 'Layer-by-layer traversal is the standard for spiral and rotation problems.' },
      { kind: 'optimize', title: 'Optimize away the visited grid', body: 'The boundaries already encode which cells have been visited.' },
      { kind: 'avoid', title: 'Avoid hand-rolled stopping rules', body: 'Loop exactly `m·n` times in the simulation; detecting "stuck" is easy to get wrong.' },
      { kind: 'watch', title: 'Watch non-square inputs', body: 'Test 1 × n, n × 1 and 3 × 4. Those are where double-counting bugs hide.' },
    ],
  },
});
