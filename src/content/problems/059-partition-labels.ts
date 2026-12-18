import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 59,
  slug: 'partition-labels',
  title: 'Partition Labels',
  leetcodeNumber: 763,
  leetcodeUrl: leetcodeUrl('partition-labels'),
  difficulty: 'Medium',
  topics: ['greedy', 'hash-table', 'two-pointers', 'string'],
  primaryTopic: 'greedy',

  statement: md`
    Split the string \`s\` into **as many parts as possible** so that each letter appears in **at most one** part. The parts, joined in order, must give back \`s\`.

    Return the sizes of the parts, in order.
  `,
  examples: [
    { input: 's = "ababcbacadefegdehijhklij"', output: '[9,7,8]', explanation: 'The parts are "ababcbaca", "defegde" and "hijhklij".' },
    { input: 's = "eccbbbbdec"', output: '[10]', explanation: 'e appears at both ends, so everything is one part.' },
  ],
  constraints: ['`1 <= s.length <= 500`', '`s` contains lowercase English letters'],

  approaches: [
    {
      id: 'rescan-last',
      name: 'Grow Each Part by Rescanning',
      time: { value: 'O(n^2)', note: 'Each letter looks up its last position with a full scan.' },
      space: { value: 'O(1)', note: 'Besides the output.' },
      strength: 'Shows the core idea (a part must reach its letters’ last copies) without precomputation.',
      bestFor: 'Deriving the greedy; a simple oracle.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'A part that contains a letter must extend to that letter’s **last** occurrence. Start a part, and keep pushing its end to the last occurrence of every letter inside it.',
          steps: [
            'Start a part at `start`, with `end = last index of s[start]`.',
            'Walk `i` from `start` to `end`, setting `end = max(end, last index of s[i])` (found with a scan).',
            'When `i` passes `end`, the part is closed: record `end - start + 1`.',
            'Start the next part at `end + 1`.',
          ],
          proTip: '**Closing a window when its constraints are satisfied** is the greedy behind interval merging, too. Each letter is effectively an interval `[first, last]`.',
          pitfall: 'Ending the part at the first letter’s last occurrence without checking the letters inside it: in `"abab"` the `b` forces the part to grow.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace the first part of Example 1.',
          columns: ['i', 'letter', 'last occurrence', 'end'],
          rows: [
            { note: '`a` last appears at 8.', cells: ['0', 'a', '8', '8'], highlight: [3] },
            { note: '`b` (5) and `c` (7) stay inside.', cells: ['1–7', 'b, c', '5, 7', '8'] },
            { note: '`i = 8 = end`: close the part, size **9**.', cells: ['8', 'a', '8', '8'], highlight: [3] },
          ],
          pseudocode: code`
            start ← 0
            while start < n
                end ← lastIndex(s[start]);  i ← start
                while i ≤ end: end ← max(end, lastIndex(s[i]));  i++
                record end - start + 1;  start ← end + 1
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> partitionLabels(string s) {
                      vector<int> sizes;
                      int start = 0, n = s.size();
                      while (start < n) {
                          int end = s.rfind(s[start]);
                          for (int i = start; i <= end; i++) end = max(end, (int)s.rfind(s[i]));
                          sizes.push_back(end - start + 1);
                          start = end + 1;
                      }
                      return sizes;
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<Integer> partitionLabels(String s) {
                      List<Integer> sizes = new ArrayList<>();
                      int start = 0, n = s.length();
                      while (start < n) {
                          int end = s.lastIndexOf(s.charAt(start));
                          for (int i = start; i <= end; i++) end = Math.max(end, s.lastIndexOf(s.charAt(i)));
                          sizes.add(end - start + 1);
                          start = end + 1;
                      }
                      return sizes;
                  }
              }
            `,
            javascript: code`
              var partitionLabels = function (s) {
                const sizes = [];
                let start = 0;
                while (start < s.length) {
                  let end = s.lastIndexOf(s[start]);
                  for (let i = start; i <= end; i++) end = Math.max(end, s.lastIndexOf(s[i]));
                  sizes.push(end - start + 1);
                  start = end + 1;
                }
                return sizes;
              };
            `,
          },
          correctness: 'Each part ends at the smallest index that covers the last occurrence of every letter it contains, so no letter crosses into another part, and closing any earlier would split a letter. Ending each part as early as possible gives the maximum number of parts.',
          edgeCases: ['Every letter distinct: all parts have size 1.', 'One letter at both ends: a single part.', 'O(n²) is fine for n ≤ 500, but avoidable.'],
        },
      ],
    },
    {
      id: 'last-occurrence',
      name: 'Precompute Last Occurrences',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'One pass to record last positions, one to partition.' },
      space: { value: 'O(1)', note: '26 entries.' },
      strength: 'The same greedy with O(1) lookups: a single linear sweep.',
      bestFor: 'Interviews: the expected solution.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Record each letter’s last index first. Then sweep once, stretching `end` to `last[s[i]]`. When `i == end`, nothing inside the part appears later, so cut there.',
          steps: [
            '`last[ch] = i` for every index; later positions overwrite earlier ones.',
            'Sweep with `start = 0`, `end = 0`: `end = max(end, last[s[i]])`.',
            'If `i == end`, record `end - start + 1` and set `start = i + 1`.',
          ],
          proTip: '**Precompute "last seen" for O(1) lookups.** First/last occurrence tables turn many string greedies (partition labels, smallest subsequence, remove duplicate letters) into one sweep.',
          pitfall: 'Comparing `i == last[s[i]]` instead of `i == end`. The current letter may end here while an earlier letter in the same part still appears later.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `"abacdc"` (last: a→2, b→1, c→5, d→4).',
          columns: ['i', 'letter', 'end', 'cut?', 'sizes'],
          rows: [
            { note: '`a` ends at 2.', cells: ['0', 'a', '2', 'no', '[]'] },
            { note: '`b` ends sooner.', cells: ['1', 'b', '2', 'no', '[]'] },
            { note: 'Cut after index 2.', cells: ['2', 'a', '2', 'yes', '[3]'], highlight: [3, 4] },
            { note: '`c` ends at 5.', cells: ['3', 'c', '5', 'no', '[3]'] },
            { note: '`d` ends at 4, inside.', cells: ['4', 'd', '5', 'no', '[3]'] },
            { note: 'Cut at the end: **[3,3]**.', cells: ['5', 'c', '5', 'yes', '[3,3]'], highlight: [3, 4] },
          ],
          pseudocode: code`
            last[ch] ← final index of ch, for each ch
            start ← end ← 0
            for i, ch in enumerate(s)
                end ← max(end, last[ch])
                if i = end: record end - start + 1;  start ← i + 1
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> partitionLabels(string s) {
                      int last[26];
                      for (int i = 0; i < (int)s.size(); i++) last[s[i] - 'a'] = i;
                      vector<int> sizes;
                      int start = 0, end = 0;
                      for (int i = 0; i < (int)s.size(); i++) {
                          end = max(end, last[s[i] - 'a']);
                          if (i == end) {
                              sizes.push_back(end - start + 1);
                              start = i + 1;
                          }
                      }
                      return sizes;
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<Integer> partitionLabels(String s) {
                      int[] last = new int[26];
                      for (int i = 0; i < s.length(); i++) last[s.charAt(i) - 'a'] = i;
                      List<Integer> sizes = new ArrayList<>();
                      int start = 0, end = 0;
                      for (int i = 0; i < s.length(); i++) {
                          end = Math.max(end, last[s.charAt(i) - 'a']);
                          if (i == end) {
                              sizes.add(end - start + 1);
                              start = i + 1;
                          }
                      }
                      return sizes;
                  }
              }
            `,
            javascript: code`
              var partitionLabels = function (s) {
                const last = {};
                for (let i = 0; i < s.length; i++) last[s[i]] = i;
                const sizes = [];
                let start = 0, end = 0;
                for (let i = 0; i < s.length; i++) {
                  end = Math.max(end, last[s[i]]);
                  if (i === end) {
                    sizes.push(end - start + 1);
                    start = i + 1;
                  }
                }
                return sizes;
              };
            `,
          },
          correctness: '`end` is always the furthest last occurrence among letters seen since `start`. When `i == end`, every letter of the current part has appeared for the last time, so cutting is safe, and it is the earliest safe cut, which maximises the number of parts.',
          edgeCases: ['A single character gives `[1]`.', 'The final cut always happens at `i = n − 1`.', 'Only 26 letters, so the table is constant size.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'last-occurrence',
      headline: 'Stretch to the last occurrence, cut when caught up',
      body: 'Each letter forces its part to reach that letter’s last index. Precomputing the last positions turns the greedy into one O(n) sweep: extend `end`, and cut as soon as `i` reaches it.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for a last-index table', body: '26 entries give O(1) lookups and make the greedy linear.' },
      { kind: 'optimize', title: 'Optimize by precomputing', body: 'Replacing repeated `lastIndexOf` scans with a table removes the O(n²).' },
      { kind: 'avoid', title: 'Avoid cutting on the current letter alone', body: 'Cut only when `i` reaches the part’s overall `end`.' },
      { kind: 'watch', title: 'Watch it as intervals', body: 'Each letter is an interval `[first, last]`; the parts are the merged intervals.' },
    ],
  },
});
