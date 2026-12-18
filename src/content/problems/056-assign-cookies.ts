import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 56,
  slug: 'assign-cookies',
  title: 'Assign Cookies',
  leetcodeNumber: 455,
  leetcodeUrl: leetcodeUrl('assign-cookies'),
  difficulty: 'Easy',
  topics: ['greedy', 'sorting', 'two-pointers'],
  primaryTopic: 'greedy',

  statement: md`
    Child \`i\` has a greed factor \`g[i]\`: the smallest cookie that will make them content. Cookie \`j\` has size \`s[j]\`. Each child gets **at most one** cookie, and child \`i\` is content if they get a cookie with \`s[j] >= g[i]\`.

    Return the **maximum number of content children**.
  `,
  examples: [
    { input: 'g = [1,2,3], s = [1,1]', output: '1', explanation: 'Both cookies have size 1, so only the child with greed 1 can be content.' },
    { input: 'g = [1,2], s = [1,2,3]', output: '2' },
  ],
  constraints: ['`1 <= g.length <= 3 * 10^4`', '`0 <= s.length <= 3 * 10^4`', '`1 <= g[i], s[j] <= 2^31 - 1`'],

  approaches: [
    {
      id: 'smallest-fit-scan',
      name: 'Smallest Fitting Cookie per Child',
      time: { value: 'O(n·m)', note: 'For each child, scan the sorted cookies.', rank: 3 },
      space: { value: 'O(m)', note: 'Used flags for the cookies.' },
      strength: 'Spells out the greedy choice: give each child the smallest cookie that works.',
      bestFor: 'Explaining why the greedy choice is safe.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Serve the least greedy child first, and give them the **smallest** cookie that satisfies them. Bigger cookies stay available for greedier children.',
          steps: [
            'Sort the children by greed and the cookies by size.',
            'For each child, scan for the first unused cookie with `size >= greed`.',
            'Mark it as used and count the child.',
          ],
          proTip: '**Greedy by exchange argument.** If an optimal answer gives this child a bigger cookie, swapping in the smallest fitting cookie never hurts. Proving that one swap is how you justify a greedy rule.',
          pitfall: 'Serving the greediest child first with the biggest cookie can waste a big cookie on a child a smaller one would have satisfied. Process in a consistent sorted order.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `g = [1,2], s = [1,2,3]`.',
          columns: ['child greed', 'cookie given', 'content'],
          rows: [
            { note: 'The smallest cookie, 1, fits.', cells: ['1', '1', '1'], highlight: [1] },
            { note: 'The next unused cookie that fits is 2. Answer **2**.', cells: ['2', '2', '2'], highlight: [1] },
          ],
          pseudocode: code`
            sort g, sort s;  used ← all false;  content ← 0
            for greed in g
                for j in 0 .. m-1
                    if not used[j] and s[j] ≥ greed: used[j] ← true;  content++;  break
            return content
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int findContentChildren(vector<int>& g, vector<int>& s) {
                      sort(g.begin(), g.end());
                      sort(s.begin(), s.end());
                      vector<bool> used(s.size(), false);
                      int content = 0;
                      for (int greed : g)
                          for (int j = 0; j < (int)s.size(); j++)
                              if (!used[j] && s[j] >= greed) { used[j] = true; content++; break; }
                      return content;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int findContentChildren(int[] g, int[] s) {
                      Arrays.sort(g);
                      Arrays.sort(s);
                      boolean[] used = new boolean[s.length];
                      int content = 0;
                      for (int greed : g)
                          for (int j = 0; j < s.length; j++)
                              if (!used[j] && s[j] >= greed) { used[j] = true; content++; break; }
                      return content;
                  }
              }
            `,
            javascript: code`
              var findContentChildren = function (g, s) {
                const kids = [...g].sort((a, b) => a - b), cookies = [...s].sort((a, b) => a - b);
                const used = new Array(cookies.length).fill(false);
                let content = 0;
                for (const greed of kids)
                  for (let j = 0; j < cookies.length; j++)
                    if (!used[j] && cookies[j] >= greed) { used[j] = true; content++; break; }
                return content;
              };
            `,
          },
          correctness: 'Exchange argument: take an optimal assignment and the least greedy child. Replacing their cookie with the smallest fitting one, swapping if another child had it, keeps everyone content. Repeating this child by child turns the optimal assignment into the greedy one, so greedy is optimal.',
          edgeCases: ['No cookies: 0.', 'Cookies all too small: 0.', 'O(n·m) is about 9·10⁸ at the limits, which is too slow.'],
        },
      ],
    },
    {
      id: 'two-pointers',
      name: 'Sort Both, Two Pointers',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n log n + m log m)', note: 'Sorting dominates; the matching pass is linear.', rank: 3 },
      space: { value: 'O(1)', note: 'Besides sorting in place.' },
      strength: 'The same greedy idea, in one linear pass after sorting.',
      bestFor: 'Interviews: the canonical greedy-with-sorting answer.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'With both lists sorted, walk the cookies from smallest to largest. Each cookie either satisfies the least greedy child still waiting, or it is too small for everyone left and gets skipped.',
          steps: [
            'Sort `g` and `s`.',
            'Pointer `child = 0`. For each cookie `size` in sorted order:',
            'if `size >= g[child]`, the child is content: `child++`.',
            'Return `child`, the number of content children.',
          ],
          proTip: '**Sort, then match with two pointers.** "Pair items from two lists under a threshold" (boats, workers and jobs, cookies) is usually sorting plus a linear sweep.',
          pitfall: 'Advancing the child pointer when the cookie is too small. The cookie is what should be skipped; the child is still waiting.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `g = [1,2,3], s = [1,1]`.',
          columns: ['cookie', 'waiting greed', 'fits?', 'content'],
          rows: [
            { note: 'Satisfies greed 1.', cells: ['1', '1', 'yes', '1'], highlight: [3] },
            { note: 'Too small for greed 2: skip it.', cells: ['1', '2', 'no', '1'] },
            { note: 'Out of cookies. Answer **1**.', cells: ['–', '–', '–', '1'] },
          ],
          pseudocode: code`
            sort g, sort s;  child ← 0
            for size in s
                if child < len(g) and size ≥ g[child]: child++
            return child
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int findContentChildren(vector<int>& g, vector<int>& s) {
                      sort(g.begin(), g.end());
                      sort(s.begin(), s.end());
                      int child = 0;
                      for (int size : s)
                          if (child < (int)g.size() && size >= g[child]) child++;
                      return child;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int findContentChildren(int[] g, int[] s) {
                      Arrays.sort(g);
                      Arrays.sort(s);
                      int child = 0;
                      for (int size : s)
                          if (child < g.length && size >= g[child]) child++;
                      return child;
                  }
              }
            `,
            javascript: code`
              var findContentChildren = function (g, s) {
                const kids = [...g].sort((a, b) => a - b), cookies = [...s].sort((a, b) => a - b);
                let child = 0;
                for (const size of cookies) if (child < kids.length && size >= kids[child]) child++;
                return child;
              };
            `,
          },
          correctness: 'A cookie too small for the least greedy waiting child is too small for every waiting child, so skipping it loses nothing. A cookie that fits is the smallest fitting one for that child (all smaller cookies were too small or used), which is exactly the greedy choice proven optimal above.',
          edgeCases: ['More cookies than children: stop counting once every child is content.', 'Duplicate greeds and sizes are handled naturally.', 'JS needs numeric sort comparators.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'two-pointers',
      headline: 'Smallest cookie that works',
      body: 'Sort both lists, then hand each cookie to the least greedy child it can satisfy. An exchange argument proves that wasting nothing on easy children is optimal.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for sort + two pointers', body: 'Threshold matching between two lists is a linear sweep once both are sorted.' },
      { kind: 'optimize', title: 'Optimize the matching pass', body: 'Replace the inner scan with a second pointer: O(n·m) becomes linear after sorting.' },
      { kind: 'avoid', title: 'Avoid big cookies for small greeds', body: 'Always use the smallest cookie that fits.' },
      { kind: 'watch', title: 'Watch which pointer moves', body: 'A too-small cookie is skipped; the child keeps waiting.' },
    ],
  },
});
