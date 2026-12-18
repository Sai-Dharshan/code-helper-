import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 16,
  slug: 'equal-row-and-column-pairs',
  title: 'Equal Row and Column Pairs',
  leetcodeNumber: 2352,
  leetcodeUrl: leetcodeUrl('equal-row-and-column-pairs'),
  difficulty: 'Medium',
  topics: ['matrix', 'hash-table', 'array'],
  primaryTopic: 'matrix',

  statement: md`
    Given an \`n × n\` integer matrix \`grid\`, count the pairs \`(r, c)\` where **row** \`r\` and **column** \`c\` contain the same values in the same order (the row read left to right, the column read top to bottom).
  `,
  examples: [
    { input: 'grid = [[3,2,1],[1,7,6],[2,7,7]]', output: '1', explanation: 'Row 2 and column 1 are both [2,7,7].' },
    { input: 'grid = [[3,1,2,2],[1,4,4,5],[2,4,2,2],[2,4,2,2]]', output: '3', explanation: 'Row 0 matches column 0, and rows 2 and 3 both match column 2.' },
  ],
  constraints: ['`n == grid.length == grid[i].length`', '`1 <= n <= 200`', '`1 <= grid[i][j] <= 10^5`'],

  approaches: [
    {
      id: 'brute-force',
      name: 'Compare Every Row with Every Column',
      time: { value: 'O(n^3)', note: 'n² pairs, up to n comparisons each.' },
      space: { value: 'O(1)', note: 'No extra storage.' },
      strength: 'No extra memory and no hashing.',
      bestFor: 'Tiny matrices, or as an oracle.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Check every (row, column) pair element by element.',
          steps: [
            'For each row `r` and column `c`:',
            'compare `grid[r][k]` with `grid[k][c]` for `k = 0 … n-1`, stopping at the first mismatch;',
            'if all `n` match, count the pair.',
          ],
          proTip: '**Early exit** keeps the average case fast. Random rows and columns usually differ at the first element, even though the worst case stays cubic.',
          pitfall: 'Comparing `grid[r][k]` with `grid[c][k]` (row with row). The column is indexed `grid[k][c]`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace the matching pair in Example 1.',
          columns: ['pair', 'row', 'column', 'match?'],
          rows: [
            { note: 'They differ at the first element.', cells: ['(0, 0)', '3 2 1', '3 1 2', 'no'] },
            { note: '`[2,7,7]` both ways.', cells: ['(2, 1)', '2 7 7', '2 7 7', 'yes'], highlight: [3] },
            { note: 'All other pairs differ. Answer **1**.', cells: ['others', '…', '…', 'no'] },
          ],
          pseudocode: code`
            count ← 0
            for r, c in 0 .. n-1
                if grid[r][k] = grid[k][c] for every k: count ← count + 1
            return count
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int equalPairs(vector<vector<int>>& grid) {
                      int n = grid.size(), count = 0;
                      for (int r = 0; r < n; r++)
                          for (int c = 0; c < n; c++) {
                              int k = 0;
                              while (k < n && grid[r][k] == grid[k][c]) k++;
                              if (k == n) count++;
                          }
                      return count;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int equalPairs(int[][] grid) {
                      int n = grid.length, count = 0;
                      for (int r = 0; r < n; r++)
                          for (int c = 0; c < n; c++) {
                              int k = 0;
                              while (k < n && grid[r][k] == grid[k][c]) k++;
                              if (k == n) count++;
                          }
                      return count;
                  }
              }
            `,
            javascript: code`
              var equalPairs = function (grid) {
                const n = grid.length;
                let count = 0;
                for (let r = 0; r < n; r++)
                  for (let c = 0; c < n; c++) {
                    let k = 0;
                    while (k < n && grid[r][k] === grid[k][c]) k++;
                    if (k === n) count++;
                  }
                return count;
              };
            `,
          },
          correctness: 'Every (row, column) pair is checked element by element, and only full matches are counted.',
          edgeCases: ['`n = 1`: the single row equals the single column.', 'Duplicate rows each count separately.', 'A symmetric matrix gives `n` pairs (row i equals column i).'],
        },
      ],
    },
    {
      id: 'hash-rows',
      name: 'Hash Rows, Look Up Columns',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n^2)', note: 'Build n row keys, then look up n column keys, each of length n.', rank: 4 },
      space: { value: 'O(n^2)', note: 'The hashed row keys.', rank: 2 },
      strength: 'Quadratic, which is linear in the input size, using a standard counting map.',
      bestFor: 'Interviews: "count matching pairs" plus a hash map is a classic.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Count each distinct row in a hash map (rows as tuple or string keys). Then for each column, add the count of rows equal to it.',
          steps: [
            'Build `rowCount[key(row)] += 1` for every row.',
            'For each column `c`, build the same kind of key from `grid[0][c] … grid[n-1][c]`.',
            'Add `rowCount[key(column)]` to the answer.',
            'Duplicate rows are handled by the counts: two equal rows match a column twice.',
          ],
          proTip: '**Pair counting = frequency map + lookup.** "How many (x, y) with x ≡ y" is almost always: count one side, then look up the other. Two Sum and anagram groups use the same idea.',
          pitfall: 'Joining numbers without a separator: `[1, 11]` and `[11, 1]` both become `"111"`. Use tuples, or a delimiter such as `","`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 2.',
          columns: ['step', 'key', 'rowCount / matches', 'answer'],
          rows: [
            { note: 'Rows 2 and 3 are identical.', cells: ['count rows', '3,1,2,2 · 1,4,4,5 · 2,4,2,2', '{…: 1, …: 1, 2,4,2,2: 2}', '0'], highlight: [2] },
            { note: 'Column 0 equals row 0.', cells: ['col 0', '3,1,2,2', '1', '1'], highlight: [3] },
            { note: 'No row matches column 1.', cells: ['col 1', '1,4,4,4', '0', '1'] },
            { note: 'Column 2 matches two rows.', cells: ['col 2', '2,4,2,2', '2', '3'], highlight: [3] },
            { note: 'No match. Final answer **3**.', cells: ['col 3', '2,5,2,2', '0', '3'] },
          ],
          pseudocode: code`
            rowCount ← map
            for each row: rowCount[key(row)] += 1
            answer ← Σ over columns c of rowCount[key(column c)]
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int equalPairs(vector<vector<int>>& grid) {
                      int n = grid.size();
                      map<vector<int>, int> rowCount;
                      for (auto& row : grid) rowCount[row]++;
                      int answer = 0;
                      for (int c = 0; c < n; c++) {
                          vector<int> col(n);
                          for (int r = 0; r < n; r++) col[r] = grid[r][c];
                          auto it = rowCount.find(col);
                          if (it != rowCount.end()) answer += it->second;
                      }
                      return answer;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int equalPairs(int[][] grid) {
                      int n = grid.length;
                      Map<String, Integer> rowCount = new HashMap<>();
                      for (int[] row : grid) rowCount.merge(Arrays.toString(row), 1, Integer::sum);
                      int answer = 0;
                      for (int c = 0; c < n; c++) {
                          int[] col = new int[n];
                          for (int r = 0; r < n; r++) col[r] = grid[r][c];
                          answer += rowCount.getOrDefault(Arrays.toString(col), 0);
                      }
                      return answer;
                  }
              }
            `,
            javascript: code`
              var equalPairs = function (grid) {
                const n = grid.length;
                const rowCount = new Map();
                for (const row of grid) {
                  const key = row.join(',');
                  rowCount.set(key, (rowCount.get(key) ?? 0) + 1);
                }
                let answer = 0;
                for (let c = 0; c < n; c++) {
                  const key = grid.map((row) => row[c]).join(',');
                  answer += rowCount.get(key) ?? 0;
                }
                return answer;
              };
            `,
          },
          correctness: 'Each column contributes exactly the number of rows with an identical key, which is the number of pairs it forms. Equal keys mean equal sequences: tuples compare element by element, and delimited strings cannot run two numbers together.',
          edgeCases: ['Duplicate rows multiply the matches.', 'Keys need a separator, or tuple or vector keys.', 'C++ uses an ordered `map` because `vector` has no default hash; `O(n log n)` comparisons is fine for `n ≤ 200`.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'hash-rows',
      headline: 'Count rows, look up columns',
      body: 'A frequency map of row keys turns n² comparisons of length n into 2n hashes of length n. Duplicate rows come for free from the counts.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for a frequency map', body: 'Counting matching pairs between two collections = count one side, look up the other.' },
      { kind: 'optimize', title: 'Optimize keys, not loops', body: 'Tuples or delimited strings are O(n) to build. That is unavoidable, but you only build 2n of them.' },
      { kind: 'avoid', title: 'Avoid ambiguous keys', body: '`"1" + "11"` equals `"11" + "1"`. Always use a separator.' },
      { kind: 'watch', title: 'Watch duplicates', body: 'Two identical rows matching one column count as **two** pairs.' },
    ],
  },
});
