import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 23,
  slug: 'thousand-separator',
  title: 'Thousand Separator',
  leetcodeNumber: 1556,
  leetcodeUrl: leetcodeUrl('thousand-separator'),
  difficulty: 'Easy',
  topics: ['string'],
  primaryTopic: 'string',

  statement: md`
    Given a non-negative integer \`n\`, return it as a string with a **dot** (\`.\`) between every group of three digits, counting from the right.
  `,
  examples: [
    { input: 'n = 987', output: '"987"' },
    { input: 'n = 1234', output: '"1.234"' },
  ],
  constraints: ['`0 <= n <= 2^31 - 1`'],

  approaches: [
    {
      id: 'from-the-right',
      name: 'Group Digits from the Right',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(log n)', note: 'One step per digit (at most 10).' },
      space: { value: 'O(log n)', note: 'The output string.' },
      strength: 'Shows the counting logic explicitly, with no library formatting.',
      bestFor: 'Interviews, where the grouping rule is the point.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Groups are counted from the **right**, so walk the digits from the end and insert a dot before every third digit.',
          steps: [
            'Convert `n` to a string of digits.',
            'Walk it right to left with a counter `i` (0, 1, 2, …).',
            'Before appending the `i`-th digit, add `"."` if `i > 0` and `i % 3 == 0`.',
            'Reverse the built string at the end.',
          ],
          proTip: '**Process from the end that anchors the pattern.** Here the right end fixes the groups; walking from the left would mean computing the length of the first group (`len % 3`) up front.',
          pitfall: 'Counting groups from the left: `1234` becomes `123.4` instead of `1.234`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `n = 1234567`.',
          columns: ['i', 'digit', 'dot first?', 'built (reversed)'],
          rows: [
            { note: 'The first three digits from the right.', cells: ['0–2', '7 6 5', 'no', '765'] },
            { note: '`i = 3`: insert a dot.', cells: ['3', '4', 'yes', '765.4'], highlight: [2] },
            { note: 'Two more digits, no dot yet.', cells: ['4–5', '3 2', 'no', '765.432'] },
            { note: '`i = 6`: another dot. Reverse to get **1.234.567**.', cells: ['6', '1', 'yes', '765.432.1'], highlight: [2] },
          ],
          pseudocode: code`
            digits ← str(n);  out ← []
            for i, ch in enumerate(reverse(digits))
                if i > 0 and i mod 3 = 0: out.append('.')
                out.append(ch)
            return reverse(out)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string thousandSeparator(int n) {
                      string digits = to_string(n), out;
                      for (int i = 0; i < (int)digits.size(); i++) {
                          if (i > 0 && i % 3 == 0) out += '.';
                          out += digits[digits.size() - 1 - i];
                      }
                      std::reverse(out.begin(), out.end());
                      return out;
                  }
              };
            `,
            java: code`
              class Solution {
                  public String thousandSeparator(int n) {
                      String digits = String.valueOf(n);
                      StringBuilder out = new StringBuilder();
                      for (int i = 0; i < digits.length(); i++) {
                          if (i > 0 && i % 3 == 0) out.append('.');
                          out.append(digits.charAt(digits.length() - 1 - i));
                      }
                      return out.reverse().toString();
                  }
              }
            `,
            javascript: code`
              var thousandSeparator = function (n) {
                const digits = String(n);
                const out = [];
                for (let i = 0; i < digits.length; i++) {
                  if (i > 0 && i % 3 === 0) out.push('.');
                  out.push(digits[digits.length - 1 - i]);
                }
                return out.reverse().join('');
              };
            `,
          },
          correctness: 'Counting from the right, a dot goes in front of digit positions 3, 6, 9, …, which is exactly every boundary between groups of three.',
          edgeCases: ['`n = 0` gives `"0"` with no dots.', 'Exactly three digits: no dot.', 'Six digits: one dot in the middle, `"123.456"`.'],
        },
      ],
    },
    {
      id: 'built-in-format',
      name: 'Format, Then Swap Separators',
      time: { value: 'O(log n)', note: 'Formatting is linear in the digit count.' },
      space: { value: 'O(log n)', note: 'The formatted string.' },
      strength: 'One line using the language’s grouping formatter.',
      bestFor: 'Production code, where the locale-aware formatter is already tested.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Most languages can already group thousands with commas. Format the number that way, then replace `,` with `.`.',
          steps: [
            'Python: `f"{n:,}"`. Java: `String.format("%,d", n)`. JS: `n.toLocaleString("en-US")`.',
            'Replace every `,` with `.`.',
          ],
          proTip: '**Pin the locale.** Grouping formatters follow the system locale unless told otherwise (a German locale already uses dots), so always pass an explicit one.',
          pitfall: 'Calling `toLocaleString()` without a locale. On some machines it groups with spaces or dots already, and the test results then depend on the computer.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `n = 2147483647`.',
          columns: ['step', 'value'],
          rows: [
            { note: 'Comma grouping.', cells: ['format', '2,147,483,647'], highlight: [1] },
            { note: 'Swap the separator.', cells: ['replace', '2.147.483.647'], highlight: [1] },
          ],
          pseudocode: code`
            return replace(formatWithCommas(n), ",", ".")
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string thousandSeparator(int n) {
                      // C++ has no simple built-in grouping, so insert from the right on the string
                      string s = to_string(n);
                      for (int i = (int)s.size() - 3; i > 0; i -= 3) s.insert(i, ".");
                      return s;
                  }
              };
            `,
            java: code`
              class Solution {
                  public String thousandSeparator(int n) {
                      return String.format(Locale.ROOT, "%,d", n).replace(',', '.');
                  }
              }
            `,
            javascript: code`
              var thousandSeparator = function (n) {
                return n.toLocaleString('en-US').replace(/,/g, '.');
              };
            `,
          },
          correctness: 'The formatter places separators between groups of three counted from the right, which is exactly the required grouping; replacing the separator character does not move it.',
          edgeCases: ['`0` formats as `"0"`.', 'C++ inserts from the right, every 3 positions.', 'Always pass `Locale.ROOT` or `"en-US"` explicitly.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'from-the-right',
      headline: 'Count from the right',
      body: 'Walking the digits from the end and inserting a dot every third digit shows you understand the rule. The formatter one-liner is fine in production as long as the locale is pinned.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for right-to-left grouping', body: 'The right end fixes the groups; the left group can be 1, 2 or 3 digits long.' },
      { kind: 'optimize', title: 'Optimize nothing', body: 'At most 10 digits: both approaches are effectively constant time.' },
      { kind: 'avoid', title: 'Avoid locale-dependent defaults', body: '`toLocaleString()` without arguments changes with the machine.' },
      { kind: 'watch', title: 'Watch small numbers', body: '0 and numbers below 1000 must have **no** separator.' },
    ],
  },
});
