import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 12,
  slug: 'three-equal-parts',
  title: 'Three Equal Parts',
  leetcodeNumber: 927,
  leetcodeUrl: leetcodeUrl('three-equal-parts'),
  difficulty: 'Hard',
  topics: ['array', 'math'],
  primaryTopic: 'array',

  statement: md`
    You are given an array \`arr\` of 0s and 1s. Cut it into **three non-empty consecutive parts** so that all three, read as binary numbers, have the **same value**.

    Return \`[i, j]\` with \`i + 1 < j\`, where the parts are \`arr[0..i]\`, \`arr[i+1..j-1]\` and \`arr[j..]\`. Leading zeros are allowed, so \`[0,1,1]\` and \`[1,1]\` both mean 3. If no such cut exists, return \`[-1, -1]\`.
  `,
  examples: [
    { input: 'arr = [1,0,1,0,1]', output: '[0,3]', explanation: 'The parts are [1], [0,1] and [0,1], all equal to 1.' },
    { input: 'arr = [1,1,0,1,1]', output: '[-1,-1]', explanation: 'Four 1s cannot be shared equally between three parts.' },
    { input: 'arr = [1,1,0,0,1]', output: '[0,2]', explanation: 'The parts are [1], [1] and [0,0,1].' },
  ],
  constraints: ['`3 <= arr.length <= 3 * 10^4`', '`arr[i]` is `0` or `1`'],

  approaches: [
    {
      id: 'brute-force',
      name: 'Try Every Cut',
      time: { value: 'O(n^3)', note: 'O(n²) pairs of cuts, O(n) to evaluate each.' },
      space: { value: 'O(1)', note: 'Values are built on the fly (big integers in Python).' },
      strength: 'Follows the definition directly, with no cleverness to get wrong.',
      bestFor: 'A test oracle on short arrays.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Try every pair of cut points `(i, j)` and compare the three binary values.',
          steps: [
            'If there are no 1s, every cut gives `0 = 0 = 0`; return `[0, n - 1]`.',
            'For each `i` in `0 … n-3` and `j` in `i+2 … n-1`:',
            'evaluate the three parts as binary numbers;',
            'if they are equal, return `[i, j]`; if nothing works, return `[-1, -1]`.',
          ],
          proTip: 'A brute force that **defines** correctness is the best partner for a clever O(n) solution. Run both on random arrays and compare.',
          pitfall: 'Evaluating parts in 64-bit ints. With 30 000 bits the values overflow almost immediately; real solutions compare bit **patterns**, not numbers.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `arr = [1,0,1,0,1]`.',
          columns: ['i', 'j', 'parts', 'values', 'equal?'],
          rows: [
            { note: 'Second part `[0]` is 0.', cells: ['0', '2', '1 | 0 | 101', '1, 0, 5', 'no'] },
            { note: 'The first cut that works: return **[0, 3]**.', cells: ['0', '3', '1 | 01 | 01', '1, 1, 1', 'yes'], highlight: [3, 4] },
          ],
          pseudocode: code`
            if no 1s: return [0, n-1]
            for i in 0 .. n-3
                for j in i+2 .. n-1
                    if val(arr[0..i]) = val(arr[i+1..j-1]) = val(arr[j..]): return [i, j]
            return [-1, -1]
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  // compares binary strings by value: strip leading zeros, then compare text
                  static string norm(const vector<int>& a, int lo, int hi) {
                      while (lo < hi && a[lo] == 0) lo++;
                      string s;
                      for (int k = lo; k < hi; k++) s += char('0' + a[k]);
                      return s;
                  }
                  vector<int> threeEqualParts(vector<int>& arr) {
                      int n = arr.size();
                      if (count(arr.begin(), arr.end(), 1) == 0) return {0, n - 1};
                      for (int i = 0; i < n - 2; i++)
                          for (int j = i + 2; j < n; j++) {
                              string a = norm(arr, 0, i + 1), b = norm(arr, i + 1, j), c = norm(arr, j, n);
                              if (a == b && b == c) return {i, j};
                          }
                      return {-1, -1};
                  }
              };
            `,
            java: code`
              class Solution {
                  private String norm(int[] a, int lo, int hi) {
                      while (lo < hi && a[lo] == 0) lo++;
                      StringBuilder sb = new StringBuilder();
                      for (int k = lo; k < hi; k++) sb.append(a[k]);
                      return sb.toString();
                  }

                  public int[] threeEqualParts(int[] arr) {
                      int n = arr.length;
                      if (Arrays.stream(arr).sum() == 0) return new int[] {0, n - 1};
                      for (int i = 0; i < n - 2; i++)
                          for (int j = i + 2; j < n; j++) {
                              String a = norm(arr, 0, i + 1), b = norm(arr, i + 1, j), c = norm(arr, j, n);
                              if (a.equals(b) && b.equals(c)) return new int[] {i, j};
                          }
                      return new int[] {-1, -1};
                  }
              }
            `,
            javascript: code`
              var threeEqualParts = function (arr) {
                const n = arr.length;
                if (!arr.includes(1)) return [0, n - 1];
                const norm = (lo, hi) => arr.slice(lo, hi).join('').replace(/^0+/, '');
                for (let i = 0; i < n - 2; i++)
                  for (let j = i + 2; j < n; j++) {
                    const a = norm(0, i + 1), b = norm(i + 1, j), c = norm(j, n);
                    if (a === b && b === c) return [i, j];
                  }
                return [-1, -1];
              };
            `,
          },
          correctness: 'Two binary strings have the same value exactly when they match after stripping leading zeros, so comparing normalised strings is comparing values. Every legal cut is tried.',
          edgeCases: ['All zeros: any cut works; return `[0, n - 1]`.', 'Comparing strings avoids overflow entirely.', 'Cubic time: only for short arrays.'],
        },
      ],
    },
    {
      id: 'align-ones',
      name: 'Split the Ones into Thirds',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'One pass to locate the parts, one to compare them.' },
      space: { value: 'O(1)', note: 'Three indexes.' },
      strength: 'Linear, and the "third part fixes the pattern" observation makes it short.',
      bestFor: 'Interviews: it is the intended Hard-level insight.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Equal values need equal numbers of 1s, so each part holds a third of them. The last part runs to the end of the array, so its pattern, **including its trailing zeros**, is fixed. Check the other two parts match it.',
          steps: [
            'Count the 1s. Zero 1s: return `[0, n - 1]`. Not divisible by 3: return `[-1, -1]`.',
            'Let `k = ones / 3` and find the index of the first 1 of each part: the 1st, (k+1)-th and (2k+1)-th one.',
            'Walk `a`, `b`, `c` forward together from those starts while `c < n` and the three bits agree.',
            'If `c` reaches `n`, the third part is fully matched: return `[a - 1, b]`. Otherwise return `[-1, -1]`.',
          ],
          proTip: '**Let the most constrained piece decide.** The last part cannot grow or shrink at its end, so it dictates the pattern and everything else is a comparison. Look for the "anchored" piece in partition problems.',
          pitfall: 'Comparing only the stretches between first and last 1. Trailing zeros matter (`10` ≠ `1`), and only the third part tells you how many there must be.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `arr = [1,0,0,1,0,0,1,0,0]`.',
          columns: ['step', 'a', 'b', 'c', 'bits'],
          rows: [
            { note: 'Three 1s, so `k = 1`. Each part starts at one of them.', cells: ['starts', '0', '3', '6', '1 1 1'], highlight: [1, 2, 3] },
            { note: 'Trailing zeros match.', cells: ['1', '1', '4', '7', '0 0 0'] },
            { note: 'Still matching.', cells: ['2', '2', '5', '8', '0 0 0'] },
            { note: '`c = 9 = n`: the whole pattern `100` matched. Return **[2, 6]**.', cells: ['end', '3', '6', '9', '–'], highlight: [1, 2, 3] },
          ],
          pseudocode: code`
            ones ← count of 1s
            if ones = 0: return [0, n-1]
            if ones mod 3 ≠ 0: return [-1, -1]
            a, b, c ← indexes of the 1st, (k+1)th, (2k+1)th one   (k = ones/3)
            while c < n and arr[a] = arr[b] = arr[c]: a++, b++, c++
            return [a-1, b] if c = n else [-1, -1]
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> threeEqualParts(vector<int>& arr) {
                      int n = arr.size();
                      int ones = count(arr.begin(), arr.end(), 1);
                      if (ones == 0) return {0, n - 1};
                      if (ones % 3 != 0) return {-1, -1};
                      int k = ones / 3, seen = 0;
                      vector<int> starts;
                      for (int i = 0; i < n; i++) {
                          if (arr[i] == 1) {
                              if (seen % k == 0) starts.push_back(i);
                              seen++;
                          }
                      }
                      int a = starts[0], b = starts[1], c = starts[2];
                      while (c < n && arr[a] == arr[b] && arr[b] == arr[c]) { a++; b++; c++; }
                      if (c == n) return {a - 1, b};
                      return {-1, -1};
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[] threeEqualParts(int[] arr) {
                      int n = arr.length;
                      int ones = 0;
                      for (int bit : arr) ones += bit;
                      if (ones == 0) return new int[] {0, n - 1};
                      if (ones % 3 != 0) return new int[] {-1, -1};
                      int k = ones / 3, seen = 0;
                      int[] starts = new int[3];
                      int found = 0;
                      for (int i = 0; i < n; i++) {
                          if (arr[i] == 1) {
                              if (seen % k == 0) starts[found++] = i;
                              seen++;
                          }
                      }
                      int a = starts[0], b = starts[1], c = starts[2];
                      while (c < n && arr[a] == arr[b] && arr[b] == arr[c]) { a++; b++; c++; }
                      return c == n ? new int[] {a - 1, b} : new int[] {-1, -1};
                  }
              }
            `,
            javascript: code`
              var threeEqualParts = function (arr) {
                const n = arr.length;
                const ones = arr.reduce((s, bit) => s + bit, 0);
                if (ones === 0) return [0, n - 1];
                if (ones % 3 !== 0) return [-1, -1];
                const k = ones / 3;
                const starts = [];
                let seen = 0;
                for (let i = 0; i < n; i++) {
                  if (arr[i] === 1) {
                    if (seen % k === 0) starts.push(i);
                    seen++;
                  }
                }
                let [a, b, c] = starts;
                while (c < n && arr[a] === arr[b] && arr[b] === arr[c]) { a++; b++; c++; }
                return c === n ? [a - 1, b] : [-1, -1];
              };
            `,
          },
          correctness: 'Each part must hold `k` ones, and leading zeros do not change a value, so each part can start at its first 1. The third part ends at `n`, so its pattern is `arr[c..n-1]`. The other parts must repeat that pattern exactly from their own first 1. The walk checks this bit by bit and, on success, ends the first part at `a - 1` and starts the third at `b`.',
          edgeCases: ['All zeros: `[0, n - 1]`.', 'The ones count is not a multiple of 3: impossible.', 'Too many trailing zeros in the third part to fit the others: the walk breaks early.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'align-ones',
      headline: 'Count the ones, trust the last part',
      body: 'Equal values force equal numbers of 1s, and the last part pins down the trailing zeros. With those two facts a Hard problem becomes one linear comparison.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for invariants like "equal ones"', body: 'Before searching cut points, find what every valid answer must share.' },
      { kind: 'optimize', title: 'Optimize by anchoring the end', body: 'The third part’s trailing zeros are non-negotiable; build the comparison around them.' },
      { kind: 'avoid', title: 'Avoid converting to integers', body: '30 000 bits overflow every fixed-width type. Compare bit patterns instead.' },
      { kind: 'watch', title: 'Watch the all-zero case', body: 'Zero ones is valid (0 = 0 = 0), not impossible. Return any legal cut such as `[0, n - 1]`.' },
    ],
  },
});
