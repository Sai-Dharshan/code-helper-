import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 1,
  slug: 'number-of-burgers-with-no-waste-of-ingredients',
  title: 'Number of Burgers with No Waste of Ingredients',
  leetcodeNumber: 1276,
  leetcodeUrl: leetcodeUrl('number-of-burgers-with-no-waste-of-ingredients'),
  difficulty: 'Medium',
  topics: ['math'],
  primaryTopic: 'math',

  statement: md`
    You have \`tomatoSlices\` tomato slices and \`cheeseSlices\` cheese slices. Two burgers are on the menu:

    - **Jumbo**: 4 tomato slices and 1 cheese slice.
    - **Small**: 2 tomato slices and 1 cheese slice.

    Return \`[jumbo, small]\` so that every slice of both ingredients is used with nothing left over. If no such split exists, return \`[]\`.
  `,
  examples: [
    { input: 'tomatoSlices = 16, cheeseSlices = 7', output: '[1,6]', explanation: '1 jumbo and 6 small burgers use 4 + 12 = 16 tomato slices and 1 + 6 = 7 cheese slices.' },
    { input: 'tomatoSlices = 17, cheeseSlices = 4', output: '[]', explanation: 'Every burger uses an even number of tomato slices, so 17 can never be used up.' },
    { input: 'tomatoSlices = 4, cheeseSlices = 17', output: '[]', explanation: '17 burgers need at least 34 tomato slices, far more than 4.' },
  ],
  constraints: ['`0 <= tomatoSlices, cheeseSlices <= 10^7`'],

  approaches: [
    {
      id: 'brute-force',
      name: 'Try Every Jumbo Count',
      time: { value: 'O(c)', note: 'One check per possible jumbo count, up to the number of cheese slices.' },
      space: { value: 'O(1)', note: 'Only two counters.' },
      strength: 'Needs no algebra: just try every split of the cheese.',
      bestFor: 'A first answer, or a test oracle for the formula.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Each burger uses exactly one cheese slice, so the cheese fixes the total number of burgers. Try every split of that total into jumbo and small.',
          steps: [
            'Loop `jumbo` from `0` to `cheeseSlices`.',
            'The rest of the cheese makes small burgers: `small = cheeseSlices - jumbo`.',
            'If `4 * jumbo + 2 * small == tomatoSlices`, return `[jumbo, small]`.',
            'If no split works, return `[]`.',
          ],
          proTip: '**Use one constraint to remove a variable.** Once `jumbo + small` is fixed, only one unknown is left to search over.',
          pitfall: 'Looping over both `jumbo` and `small` independently. That is O(c²) and also invites splits that waste cheese.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `tomatoSlices = 16, cheeseSlices = 7`.',
          columns: ['jumbo', 'small', 'tomato used', 'match?'],
          rows: [
            { note: 'All 7 burgers small: 14 tomato slices, 2 short.', cells: ['0', '7', '14', 'no'] },
            { note: 'Swapping one small for a jumbo adds exactly 2 tomato slices.', cells: ['1', '6', '16', 'yes'], highlight: [2, 3] },
            { note: 'Return `[1, 6]`.', cells: ['1', '6', '16', '✓'] },
          ],
          pseudocode: code`
            for jumbo in 0 .. C
                small ← C - jumbo
                if 4·jumbo + 2·small = T
                    return [jumbo, small]
            return []
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> numOfBurgers(int tomatoSlices, int cheeseSlices) {
                      for (int jumbo = 0; jumbo <= cheeseSlices; jumbo++) {
                          long long small = cheeseSlices - jumbo;
                          if (4LL * jumbo + 2 * small == tomatoSlices) return {jumbo, (int)small};
                      }
                      return {};
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<Integer> numOfBurgers(int tomatoSlices, int cheeseSlices) {
                      for (int jumbo = 0; jumbo <= cheeseSlices; jumbo++) {
                          long small = cheeseSlices - jumbo;
                          if (4L * jumbo + 2 * small == tomatoSlices) return Arrays.asList(jumbo, (int) small);
                      }
                      return new ArrayList<>();
                  }
              }
            `,
            javascript: code`
              var numOfBurgers = function (tomatoSlices, cheeseSlices) {
                for (let jumbo = 0; jumbo <= cheeseSlices; jumbo++) {
                  const small = cheeseSlices - jumbo;
                  if (4 * jumbo + 2 * small === tomatoSlices) return [jumbo, small];
                }
                return [];
              };
            `,
          },
          correctness: 'Every valid answer uses exactly `cheeseSlices` burgers, so it appears among the splits tried. The loop checks the tomato count for each split, so it returns only a valid answer.',
          edgeCases: [
            '`0, 0`: zero of each burger, so return `[0, 0]`, not `[]`.',
            'An odd tomato count never works.',
            'Use 64-bit maths in C++/Java: `4 * jumbo` can approach `4·10^7`, which still fits, but the habit is good.',
          ],
        },
      ],
    },
    {
      id: 'linear-system',
      name: 'Solve the Linear System',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(1)', note: 'A few arithmetic operations.' },
      space: { value: 'O(1)', note: 'No extra storage.' },
      strength: 'Constant time, and the conditions for "impossible" fall straight out of the algebra.',
      bestFor: 'Interviews: it shows you can turn a word problem into equations.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Two unknowns and two equations: `4j + 2s = T` (tomato) and `j + s = C` (cheese). Solve them directly.',
          steps: [
            'Subtract twice the cheese equation from the tomato equation: `2j = T - 2C`.',
            'So `j = (T - 2C) / 2` and `s = C - j`.',
            'Reject the answer if `T - 2C` is negative or odd (no whole number of jumbos).',
            'Reject it if `s` comes out negative (too few cheese slices for that many jumbos).',
            'Otherwise return `[j, s]`.',
          ],
          proTip: '**Counting problems with fixed "recipes" are linear systems.** Write one equation per ingredient, solve, then check the solution is non-negative and whole.',
          pitfall: 'Forgetting the feasibility checks. The formula always produces numbers; they only count as burgers when they are **whole and non-negative**.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1 (`T = 16, C = 7`) and Example 2 (`T = 17, C = 4`).',
          columns: ['T', 'C', 'T − 2C', 'jumbo', 'small', 'result'],
          rows: [
            { note: '`16 - 14 = 2` is even and non-negative.', cells: ['16', '7', '2', '–', '–', '–'], highlight: [2] },
            { note: '`jumbo = 2 / 2 = 1`, `small = 7 - 1 = 6`, both non-negative.', cells: ['16', '7', '2', '1', '6', '[1,6]'], highlight: [3, 4, 5] },
            { note: '`17 - 8 = 9` is odd: half a jumbo burger is not allowed.', cells: ['17', '4', '9', '–', '–', '[]'], highlight: [2, 5] },
          ],
          pseudocode: code`
            diff ← T - 2C
            if diff < 0 or diff is odd: return []
            jumbo ← diff / 2
            small ← C - jumbo
            return [jumbo, small] if small ≥ 0 else []
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> numOfBurgers(int tomatoSlices, int cheeseSlices) {
                      int diff = tomatoSlices - 2 * cheeseSlices;
                      if (diff < 0 || diff % 2 != 0) return {};
                      int jumbo = diff / 2;
                      int small = cheeseSlices - jumbo;
                      if (small < 0) return {};
                      return {jumbo, small};
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<Integer> numOfBurgers(int tomatoSlices, int cheeseSlices) {
                      int diff = tomatoSlices - 2 * cheeseSlices;
                      if (diff < 0 || diff % 2 != 0) return new ArrayList<>();
                      int jumbo = diff / 2;
                      int small = cheeseSlices - jumbo;
                      if (small < 0) return new ArrayList<>();
                      return Arrays.asList(jumbo, small);
                  }
              }
            `,
            javascript: code`
              var numOfBurgers = function (tomatoSlices, cheeseSlices) {
                const diff = tomatoSlices - 2 * cheeseSlices;
                if (diff < 0 || diff % 2 !== 0) return [];
                const jumbo = diff / 2;
                const small = cheeseSlices - jumbo;
                return small >= 0 ? [jumbo, small] : [];
              };
            `,
          },
          correctness: 'The two equations have exactly one real solution. A valid answer exists only if that solution is made of non-negative integers, which is exactly what the three checks test.',
          edgeCases: [
            '`T = 2C`: all small burgers, `[0, C]`.',
            '`T = 4C`: all jumbo burgers, `[C, 0]`.',
            '`T > 4C`: `small` goes negative, so return `[]`.',
          ],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'linear-system',
      headline: 'Two equations, two unknowns',
      body: 'Writing one equation per ingredient turns the problem into a constant-time formula. The only subtle part is rejecting answers that are negative or fractional.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for the algebra first', body: 'Fixed recipes plus exact totals is a linear system. Solve it on paper before you code.' },
      { kind: 'optimize', title: 'Optimize by removing a variable', body: 'Even the brute force only needs one loop, because the cheese count fixes `jumbo + small`.' },
      { kind: 'avoid', title: 'Avoid double loops', body: 'Searching both counts independently is O(c²) and times out at `10^7` slices.' },
      { kind: 'watch', title: 'Watch parity and sign', body: 'An odd `T - 2C` or a negative `small` both mean **no answer**, even though the formula still returns numbers.' },
    ],
  },
});
