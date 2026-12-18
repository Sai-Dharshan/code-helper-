import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 11,
  slug: 'lucky-numbers-in-a-matrix',
  title: 'Lucky Numbers in a Matrix',
  leetcodeNumber: 1380,
  leetcodeUrl: leetcodeUrl('lucky-numbers-in-a-matrix'),
  difficulty: 'Easy',
  topics: ['matrix', 'array'],
  primaryTopic: 'matrix',

  statement: md`
    You are given an \`m × n\` matrix of **distinct** numbers. A number is **lucky** if it is the smallest value in its row **and** the largest value in its column.

    Return all lucky numbers, in any order.
  `,
  examples: [
    { input: 'matrix = [[3,7,8],[9,11,13],[15,16,17]]', output: '[15]', explanation: '15 is the minimum of its row and the maximum of its column.' },
    { input: 'matrix = [[1,10,4,2],[9,3,8,7],[15,16,17,12]]', output: '[12]' },
    { input: 'matrix = [[7,8],[1,2]]', output: '[7]' },
  ],
  constraints: ['`1 <= m, n <= 50`', '`1 <= matrix[i][j] <= 10^5`', 'All elements are distinct.'],

  approaches: [
    {
      id: 'brute-force',
      name: 'Check Every Cell',
      time: { value: 'O(m·n·(m+n))', note: 'For each cell, scan its row and its column.', rank: 2 },
      space: { value: 'O(1)', note: 'Besides the output.' },
      strength: 'A direct translation of the definition.',
      bestFor: 'A correctness oracle.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Test the definition on each cell: is it its row’s minimum and its column’s maximum?',
          steps: [
            'For each cell `(r, c)` with value `v`:',
            'check `v == min(row r)`;',
            'check `v == max(column c)`;',
            'if both hold, add `v` to the answer.',
          ],
          proTip: 'Start from the definition, then ask which work is **repeated**. Here every cell in a row recomputes the same row minimum, which is the clue for the next approach.',
          pitfall: 'Recomputing `min(row)` and `max(column)` inside the innermost loop makes it cubic. Fine for 50 × 50, but it is the first thing an interviewer will poke at.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[[7,8],[1,2]]`.',
          columns: ['cell', 'value', 'row min?', 'col max?', 'lucky'],
          rows: [
            { note: '7 is the smaller of row 0 and the larger of column 0.', cells: ['(0,0)', '7', 'yes', 'yes', '✓'], highlight: [4] },
            { note: '8 is not its row’s minimum.', cells: ['(0,1)', '8', 'no', 'yes', ''] },
            { note: '1 is the minimum of row 1 but not the maximum of column 0.', cells: ['(1,0)', '1', 'yes', 'no', ''] },
            { note: '2 is neither. Answer: **[7]**.', cells: ['(1,1)', '2', 'no', 'no', ''] },
          ],
          pseudocode: code`
            for each cell (r, c) with value v
                if v = min(matrix[r]) and v = max(column c): output v
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> luckyNumbers(vector<vector<int>>& matrix) {
                      int m = matrix.size(), n = matrix[0].size();
                      vector<int> result;
                      for (int r = 0; r < m; r++)
                          for (int c = 0; c < n; c++) {
                              int v = matrix[r][c];
                              bool rowMin = true, colMax = true;
                              for (int k = 0; k < n; k++) if (matrix[r][k] < v) rowMin = false;
                              for (int k = 0; k < m; k++) if (matrix[k][c] > v) colMax = false;
                              if (rowMin && colMax) result.push_back(v);
                          }
                      return result;
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<Integer> luckyNumbers(int[][] matrix) {
                      int m = matrix.length, n = matrix[0].length;
                      List<Integer> result = new ArrayList<>();
                      for (int r = 0; r < m; r++)
                          for (int c = 0; c < n; c++) {
                              int v = matrix[r][c];
                              boolean rowMin = true, colMax = true;
                              for (int k = 0; k < n; k++) if (matrix[r][k] < v) rowMin = false;
                              for (int k = 0; k < m; k++) if (matrix[k][c] > v) colMax = false;
                              if (rowMin && colMax) result.add(v);
                          }
                      return result;
                  }
              }
            `,
            javascript: code`
              var luckyNumbers = function (matrix) {
                const result = [];
                matrix.forEach((row, r) =>
                  row.forEach((v, c) => {
                    const rowMin = row.every((x) => x >= v);
                    const colMax = matrix.every((other) => other[c] <= v);
                    if (rowMin && colMax) result.push(v);
                  }),
                );
                return result;
              };
            `,
          },
          correctness: 'Every cell is tested directly against the definition, so the output contains exactly the lucky numbers.',
          edgeCases: ['A 1 × 1 matrix: its only value is lucky.', 'A single row: the row minimum is also its column’s maximum.', 'No lucky number: return an empty list.'],
        },
      ],
    },
    {
      id: 'row-min-col-max',
      name: 'Row Minima ∩ Column Maxima',
      badges: ['TOP PICK'],
      recommended: true,
      time: { value: 'O(m·n)', note: 'One pass for row minima, one for column maxima.', rank: 4 },
      space: { value: 'O(m+n)', note: 'Two small sets.' },
      strength: 'Linear in the matrix size and only a few lines.',
      bestFor: 'Interviews: precompute, then intersect.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Compute every row’s minimum and every column’s maximum once. Because values are distinct, a value in both sets is a lucky number.',
          steps: [
            'Collect `rowMins = {min(row) for each row}`.',
            'Collect `colMaxes = {max(column) for each column}`.',
            'Return the intersection.',
            'Distinctness means a shared value is one cell that is both its row’s minimum and its column’s maximum.',
          ],
          proTip: '**Precompute aggregates per row and per column.** It turns "check each cell against its row and column" from O(m·n·(m+n)) into O(m·n); Difference Between Ones and Zeros uses the same move.',
          pitfall: 'Without distinct values, intersecting by **value** could match a row minimum and a column maximum in different cells. Here distinctness saves you; otherwise compare positions.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 2.',
          columns: ['set', 'values'],
          rows: [
            { note: 'The minimum of each row.', cells: ['rowMins', '{1, 3, 12}'], highlight: [1] },
            { note: 'The maximum of each column.', cells: ['colMaxes', '{15, 16, 17, 12}'], highlight: [1] },
            { note: 'Only 12 is in both. Answer: **[12]**.', cells: ['∩', '{12}'], highlight: [1] },
          ],
          pseudocode: code`
            rowMins ← { min(row) for each row }
            colMaxes ← { max(col) for each column }
            return rowMins ∩ colMaxes
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> luckyNumbers(vector<vector<int>>& matrix) {
                      int m = matrix.size(), n = matrix[0].size();
                      unordered_set<int> rowMins;
                      for (auto& row : matrix) rowMins.insert(*min_element(row.begin(), row.end()));
                      vector<int> result;
                      for (int c = 0; c < n; c++) {
                          int best = matrix[0][c];
                          for (int r = 1; r < m; r++) best = max(best, matrix[r][c]);
                          if (rowMins.count(best)) result.push_back(best);
                      }
                      return result;
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<Integer> luckyNumbers(int[][] matrix) {
                      int m = matrix.length, n = matrix[0].length;
                      Set<Integer> rowMins = new HashSet<>();
                      for (int[] row : matrix) rowMins.add(Arrays.stream(row).min().getAsInt());
                      List<Integer> result = new ArrayList<>();
                      for (int c = 0; c < n; c++) {
                          int best = matrix[0][c];
                          for (int r = 1; r < m; r++) best = Math.max(best, matrix[r][c]);
                          if (rowMins.contains(best)) result.add(best);
                      }
                      return result;
                  }
              }
            `,
            javascript: code`
              var luckyNumbers = function (matrix) {
                const rowMins = new Set(matrix.map((row) => Math.min(...row)));
                const result = [];
                for (let c = 0; c < matrix[0].length; c++) {
                  const best = Math.max(...matrix.map((row) => row[c]));
                  if (rowMins.has(best)) result.push(best);
                }
                return result;
              };
            `,
          },
          correctness: 'A value in both sets is the minimum of some row and the maximum of some column. Values are distinct, so it sits in one cell, which must lie in both that row and that column. Conversely, every lucky number lands in both sets.',
          edgeCases: ['At most one lucky number can exist, but returning a list keeps the code general.', 'Values are distinct, so value-based sets are safe.', '1 × n and m × 1 matrices work without special cases.'],
        },
      ],
    },
    {
      id: 'single-candidate',
      name: 'Max of Row Minima',
      badges: ['O(1) SPACE'],
      mostOptimal: true,
      time: { value: 'O(m·n)', note: 'Two passes over the matrix.', rank: 4 },
      space: { value: 'O(1)', note: 'Two running numbers.' },
      strength: 'Proves there is at most one lucky number and finds it with no extra memory.',
      bestFor: 'Follow-ups, and as a neat exchange-argument proof.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The only possible lucky number is `max over rows of (row min)`. It is lucky exactly when it equals `min over columns of (column max)`.',
          steps: [
            'Let `A = max(min(row) for each row)`.',
            'Let `B = min(max(column) for each column)`.',
            'For any matrix, `A <= B`: a row minimum is at most the cell it shares with any column, which is at most that column’s maximum.',
            'A lucky number `L` makes both `A >= L` and `B <= L` hold, so `A = B = L`. Return `[A]` if `A == B`, else `[]`.',
          ],
          proTip: '**Max-min ≤ min-max.** This little inequality (from game theory’s minimax) shows up whenever a problem asks for a value extreme in two directions at once.',
          pitfall: 'Assuming the answer can hold several numbers. Two lucky numbers in different rows and columns would contradict each other, so there is at most one.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1 and on a matrix with no lucky number.',
          columns: ['matrix', 'A = max row min', 'B = min col max', 'answer'],
          rows: [
            { note: 'Row minima are 3, 9 and 15; column maxima are 15, 16 and 17.', cells: ['[[3,7,8],[9,11,13],[15,16,17]]', '15', '15', '[15]'], highlight: [3] },
            { note: 'Row minima 3, 1, 2 give A = 3. Column maxima 7, 6 give B = 6. `3 ≠ 6`.', cells: ['[[3,6],[7,1],[5,2]]', '3', '6', '[]'], highlight: [3] },
          ],
          pseudocode: code`
            A ← max over rows of min(row)
            B ← min over columns of max(column)
            return [A] if A = B else []
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> luckyNumbers(vector<vector<int>>& matrix) {
                      int m = matrix.size(), n = matrix[0].size();
                      int bestRowMin = INT_MIN, smallestColMax = INT_MAX;
                      for (auto& row : matrix) bestRowMin = max(bestRowMin, *min_element(row.begin(), row.end()));
                      for (int c = 0; c < n; c++) {
                          int colMax = INT_MIN;
                          for (int r = 0; r < m; r++) colMax = max(colMax, matrix[r][c]);
                          smallestColMax = min(smallestColMax, colMax);
                      }
                      if (bestRowMin == smallestColMax) return {bestRowMin};
                      return {};
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<Integer> luckyNumbers(int[][] matrix) {
                      int m = matrix.length, n = matrix[0].length;
                      int bestRowMin = Integer.MIN_VALUE, smallestColMax = Integer.MAX_VALUE;
                      for (int[] row : matrix) {
                          int rowMin = Integer.MAX_VALUE;
                          for (int v : row) rowMin = Math.min(rowMin, v);
                          bestRowMin = Math.max(bestRowMin, rowMin);
                      }
                      for (int c = 0; c < n; c++) {
                          int colMax = Integer.MIN_VALUE;
                          for (int r = 0; r < m; r++) colMax = Math.max(colMax, matrix[r][c]);
                          smallestColMax = Math.min(smallestColMax, colMax);
                      }
                      List<Integer> result = new ArrayList<>();
                      if (bestRowMin == smallestColMax) result.add(bestRowMin);
                      return result;
                  }
              }
            `,
            javascript: code`
              var luckyNumbers = function (matrix) {
                let bestRowMin = -Infinity, smallestColMax = Infinity;
                for (const row of matrix) bestRowMin = Math.max(bestRowMin, Math.min(...row));
                for (let c = 0; c < matrix[0].length; c++) {
                  let colMax = -Infinity;
                  for (const row of matrix) colMax = Math.max(colMax, row[c]);
                  smallestColMax = Math.min(smallestColMax, colMax);
                }
                return bestRowMin === smallestColMax ? [bestRowMin] : [];
              };
            `,
          },
          correctness: 'If `A == B`, the row achieving `A` and the column achieving `B` meet in a cell `x` with `A ≤ x ≤ B`, so `x = A` is that row’s minimum and that column’s maximum: a lucky number. If a lucky number `L` exists, then `A ≥ L ≥ B ≥ A`, which forces `A == B == L`.',
          edgeCases: ['A 1 × 1 matrix: `A = B` = the value.', 'Equal `A` and `B` with distinct values point to a single cell.', 'No temporary arrays: only two running numbers.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'row-min-col-max',
      headline: 'Precompute row minima and column maxima',
      body: 'Two linear passes and a set intersection are easy to write and easy to justify. The max-min = min-max trick is a great follow-up that also proves there is at most one answer.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for per-row and per-column aggregates', body: 'Compute each row and column statistic once, then test cells in O(1).' },
      { kind: 'optimize', title: 'Optimize with max-min ≤ min-max', body: 'Two running numbers are enough, and the inequality proves uniqueness.' },
      { kind: 'avoid', title: 'Avoid rescanning per cell', body: 'Recomputing row and column extremes for each cell is cubic.' },
      { kind: 'watch', title: 'Watch the distinctness promise', body: 'Value-based set tricks rely on every value being unique.' },
    ],
  },
});
