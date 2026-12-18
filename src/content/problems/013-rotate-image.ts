import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 13,
  slug: 'rotate-image',
  title: 'Rotate Image',
  leetcodeNumber: 48,
  leetcodeUrl: leetcodeUrl('rotate-image'),
  difficulty: 'Medium',
  topics: ['matrix', 'array', 'math'],
  primaryTopic: 'matrix',

  statement: md`
    You are given an \`n × n\` matrix representing an image. Rotate it **90° clockwise, in place**: change the matrix you were given rather than building and returning a new one.
  `,
  examples: [
    { input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]', output: '[[7,4,1],[8,5,2],[9,6,3]]' },
    { input: 'matrix = [[5,1,9,11],[2,4,8,10],[13,3,6,7],[15,14,12,16]]', output: '[[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]' },
  ],
  constraints: ['`n == matrix.length == matrix[i].length`', '`1 <= n <= 20`', '`-1000 <= matrix[i][j] <= 1000`'],

  approaches: [
    {
      id: 'extra-matrix',
      name: 'Copy into a New Matrix',
      time: { value: 'O(n^2)', note: 'Each cell is written twice.', rank: 4 },
      space: { value: 'O(n^2)', note: 'A full copy of the matrix.', rank: 2 },
      strength: 'One formula, `new[r][c] = old[n−1−c][r]`, with nothing to get tangled in.',
      bestFor: 'Checking your index mapping before attempting the in-place version.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Write the rotated image into a fresh matrix using the index mapping for a clockwise turn, then copy it back.',
          steps: [
            'A clockwise turn sends cell `(r, c)` to `(c, n - 1 - r)`.',
            'Equivalently, `rotated[r][c] = matrix[n - 1 - c][r]`.',
            'Fill `rotated`, then copy each row back into `matrix`.',
          ],
          proTip: '**Derive the mapping on a 2 × 2 first.** `[[1,2],[3,4]]` becomes `[[3,1],[4,2]]`; checking one corner pins down the whole formula.',
          pitfall: 'Rebinding the variable (`matrix = rotated`) instead of copying values back. The caller’s matrix is unchanged, so the in-place check fails.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1, filling `rotated` row by row.',
          columns: ['rotated row', 'formula', 'values'],
          rows: [
            { note: 'Read column 0 from the bottom up.', cells: ['0', 'm[2][0], m[1][0], m[0][0]', '7 4 1'], highlight: [2] },
            { note: 'Column 1, bottom up.', cells: ['1', 'm[2][1], m[1][1], m[0][1]', '8 5 2'], highlight: [2] },
            { note: 'Column 2, bottom up; then copy back.', cells: ['2', 'm[2][2], m[1][2], m[0][2]', '9 6 3'], highlight: [2] },
          ],
          pseudocode: code`
            rotated ← n×n
            for r, c: rotated[r][c] ← matrix[n-1-c][r]
            copy rotated into matrix
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  void rotate(vector<vector<int>>& matrix) {
                      int n = matrix.size();
                      vector<vector<int>> rotated(n, vector<int>(n));
                      for (int r = 0; r < n; r++)
                          for (int c = 0; c < n; c++) rotated[r][c] = matrix[n - 1 - c][r];
                      matrix = rotated; // copies the values into the caller's matrix
                  }
              };
            `,
            java: code`
              class Solution {
                  public void rotate(int[][] matrix) {
                      int n = matrix.length;
                      int[][] rotated = new int[n][n];
                      for (int r = 0; r < n; r++)
                          for (int c = 0; c < n; c++) rotated[r][c] = matrix[n - 1 - c][r];
                      for (int r = 0; r < n; r++) matrix[r] = rotated[r].clone();
                  }
              }
            `,
            javascript: code`
              var rotate = function (matrix) {
                const n = matrix.length;
                const rotated = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => matrix[n - 1 - c][r]));
                for (let r = 0; r < n; r++) matrix[r] = rotated[r];
              };
            `,
          },
          correctness: 'Each cell of the result is read from the unmodified original, so no value is overwritten before it is used. The mapping is the definition of a 90° clockwise turn.',
          edgeCases: ['`n = 1`: nothing changes.', 'In C++, `matrix = rotated` assigns through the reference, so the caller sees it.', 'Uses O(n²) extra memory, which "in place" is meant to forbid.'],
        },
      ],
    },
    {
      id: 'transpose-reflect',
      name: 'Transpose, Then Reverse Rows',
      badges: ['TOP PICK'],
      recommended: true,
      time: { value: 'O(n^2)', note: 'Two passes over the matrix.', rank: 4 },
      space: { value: 'O(1)', note: 'Swaps only.' },
      strength: 'Two simple, well-known steps whose composition is the rotation.',
      bestFor: 'Interviews: easy to remember and hard to get wrong.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'A clockwise rotation is a **transpose** (flip across the main diagonal) followed by a **horizontal mirror** (reverse each row).',
          steps: [
            'Transpose: for every `r < c`, swap `matrix[r][c]` with `matrix[c][r]`.',
            'Reverse every row.',
            'The composition sends `(r, c) → (c, r) → (c, n - 1 - r)`, which is the clockwise mapping.',
          ],
          proTip: '**Rotations = two reflections.** Counter-clockwise is transpose then reverse columns, and 180° is reversing rows then columns. Compose simple symmetric operations instead of moving four cells at once.',
          pitfall: 'Swapping over the whole matrix (`c` from 0) during the transpose: every pair is swapped twice and the matrix ends up unchanged.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1.',
          columns: ['stage', 'row 0', 'row 1', 'row 2'],
          rows: [
            { note: 'Start.', cells: ['original', '1 2 3', '4 5 6', '7 8 9'] },
            { note: 'Swap across the diagonal: rows become columns.', cells: ['transposed', '1 4 7', '2 5 8', '3 6 9'], highlight: [1, 2, 3] },
            { note: 'Reverse each row: done.', cells: ['reversed', '7 4 1', '8 5 2', '9 6 3'], highlight: [1, 2, 3] },
          ],
          pseudocode: code`
            for r in 0 .. n-1
                for c in r+1 .. n-1
                    swap matrix[r][c], matrix[c][r]
            for each row: reverse(row)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  void rotate(vector<vector<int>>& matrix) {
                      int n = matrix.size();
                      for (int r = 0; r < n; r++)
                          for (int c = r + 1; c < n; c++) swap(matrix[r][c], matrix[c][r]);
                      for (auto& row : matrix) std::reverse(row.begin(), row.end());
                  }
              };
            `,
            java: code`
              class Solution {
                  public void rotate(int[][] matrix) {
                      int n = matrix.length;
                      for (int r = 0; r < n; r++)
                          for (int c = r + 1; c < n; c++) {
                              int t = matrix[r][c];
                              matrix[r][c] = matrix[c][r];
                              matrix[c][r] = t;
                          }
                      for (int[] row : matrix)
                          for (int i = 0, j = n - 1; i < j; i++, j--) {
                              int t = row[i];
                              row[i] = row[j];
                              row[j] = t;
                          }
                  }
              }
            `,
            javascript: code`
              var rotate = function (matrix) {
                const n = matrix.length;
                for (let r = 0; r < n; r++)
                  for (let c = r + 1; c < n; c++) [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
                for (const row of matrix) row.reverse();
              };
            `,
          },
          correctness: 'The transpose maps `(r, c) → (c, r)` and reversing a row maps `(r, c) → (r, n − 1 − c)`. Composed, they map `(r, c) → (c, n − 1 − r)`, which is exactly a 90° clockwise rotation.',
          edgeCases: ['`n = 1`: no swaps happen.', 'The diagonal stays put during the transpose.', 'Odd `n`: the middle column stays put during the reverse.'],
        },
      ],
    },
    {
      id: 'four-way-swap',
      name: 'Rotate Layer by Layer',
      badges: ['ONE PASS'],
      mostOptimal: true,
      time: { value: 'O(n^2)', note: 'Each cell moves exactly once.', rank: 4 },
      space: { value: 'O(1)', note: 'One temporary value.' },
      strength: 'Every element is moved once, straight to its final position.',
      bestFor: 'Follow-ups about minimal writes, and showing you can handle 4-cycles.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Rotation moves cells in groups of four: top → right → bottom → left → top. Rotate each 4-cycle of each ring using one temporary variable.',
          steps: [
            'Process rings from the outside in: `layer = 0 … n/2 - 1`, with `first = layer` and `last = n - 1 - layer`.',
            'For each `i` in `first … last - 1`, let `offset = i - first`.',
            'Save `top = matrix[first][i]`.',
            'left → top, bottom → left, right → bottom, then saved top → right.',
          ],
          proTip: '**Permutations decompose into cycles.** Any in-place rearrangement can be done by following each cycle with one temporary. Rotate Array and in-place transposes use the same idea.',
          pitfall: 'Running `i` up to `last` inclusive rotates the corner twice, once as the end of one side and again as the start of the next. The inner loop stops at `last - 1`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1 (`n = 3`, a single ring, `first = 0`, `last = 2`).',
          columns: ['i', '4-cycle (top, right, bottom, left)', 'values before', 'values after'],
          rows: [
            { note: 'The corners rotate together.', cells: ['0', '(0,0) (0,2) (2,2) (2,0)', '1 3 9 7', '7 1 3 9'], highlight: [3] },
            { note: 'Then the edge midpoints. The centre 5 never moves.', cells: ['1', '(0,1) (1,2) (2,1) (1,0)', '2 6 8 4', '4 2 6 8'], highlight: [3] },
          ],
          pseudocode: code`
            for layer in 0 .. n/2 - 1
                first ← layer;  last ← n-1-layer
                for i in first .. last-1
                    off ← i - first
                    top ← m[first][i]
                    m[first][i] ← m[last-off][first]       ▹ left → top
                    m[last-off][first] ← m[last][last-off]  ▹ bottom → left
                    m[last][last-off] ← m[i][last]          ▹ right → bottom
                    m[i][last] ← top                        ▹ top → right
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  void rotate(vector<vector<int>>& matrix) {
                      int n = matrix.size();
                      for (int layer = 0; layer < n / 2; layer++) {
                          int first = layer, last = n - 1 - layer;
                          for (int i = first; i < last; i++) {
                              int off = i - first;
                              int top = matrix[first][i];
                              matrix[first][i] = matrix[last - off][first];
                              matrix[last - off][first] = matrix[last][last - off];
                              matrix[last][last - off] = matrix[i][last];
                              matrix[i][last] = top;
                          }
                      }
                  }
              };
            `,
            java: code`
              class Solution {
                  public void rotate(int[][] matrix) {
                      int n = matrix.length;
                      for (int layer = 0; layer < n / 2; layer++) {
                          int first = layer, last = n - 1 - layer;
                          for (int i = first; i < last; i++) {
                              int off = i - first;
                              int top = matrix[first][i];
                              matrix[first][i] = matrix[last - off][first];
                              matrix[last - off][first] = matrix[last][last - off];
                              matrix[last][last - off] = matrix[i][last];
                              matrix[i][last] = top;
                          }
                      }
                  }
              }
            `,
            javascript: code`
              var rotate = function (matrix) {
                const n = matrix.length;
                for (let layer = 0; layer < Math.floor(n / 2); layer++) {
                  const first = layer, last = n - 1 - layer;
                  for (let i = first; i < last; i++) {
                    const off = i - first;
                    const top = matrix[first][i];
                    matrix[first][i] = matrix[last - off][first];
                    matrix[last - off][first] = matrix[last][last - off];
                    matrix[last][last - off] = matrix[i][last];
                    matrix[i][last] = top;
                  }
                }
              };
            `,
          },
          correctness: 'The four cells in each step are the images of one another under a 90° rotation, so shifting values around that cycle puts each one in its rotated position. Together the cycles cover every cell of every ring exactly once.',
          edgeCases: ['Odd `n`: the centre cell belongs to no ring and stays put.', '`n = 1`: no layers.', 'Exactly one temporary variable is needed per cycle.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'transpose-reflect',
      headline: 'Transpose and mirror',
      body: 'Two textbook operations whose composition is the rotation: easy to recall, easy to prove, O(1) space. The 4-way swap is great to know, but its indexes are where interview bugs live.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for transpose + reverse', body: 'Memorise: clockwise = transpose, then reverse rows.' },
      { kind: 'optimize', title: 'Optimize writes with 4-cycles', body: 'Layer-by-layer rotation moves each element exactly once.' },
      { kind: 'avoid', title: 'Avoid a full-matrix transpose loop', body: 'Swap only above the diagonal (`c > r`), or you undo your own work.' },
      { kind: 'watch', title: 'Watch "in place"', body: 'Rebinding the variable to a new matrix does not change the caller’s data.' },
    ],
  },
});
