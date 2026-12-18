import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 19,
  slug: 'to-lower-case',
  title: 'To Lower Case',
  leetcodeNumber: 709,
  leetcodeUrl: leetcodeUrl('to-lower-case'),
  difficulty: 'Easy',
  topics: ['string'],
  primaryTopic: 'string',

  statement: md`
    Given a string \`s\`, return it with every **uppercase letter replaced by its lowercase** form. All other characters stay as they are.
  `,
  examples: [
    { input: 's = "Hello"', output: '"hello"' },
    { input: 's = "here"', output: '"here"' },
    { input: 's = "LOVELY"', output: '"lovely"' },
  ],
  constraints: ['`1 <= s.length <= 100`', '`s` contains printable ASCII characters'],

  approaches: [
    {
      id: 'built-in',
      name: 'Built-in lower()',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'One pass over the string.' },
      space: { value: 'O(n)', note: 'The new string.' },
      strength: 'Correct, readable and Unicode-aware.',
      bestFor: 'Every real program.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Every language ships a lowercase function; use it.',
          steps: ['Return `s.lower()` (Python), `s.toLowerCase()` (Java and JS), or `tolower` per character (C++).'],
          proTip: '**Prefer library calls for well-defined transforms.** They handle edge cases such as locales and Unicode that a hand-written version usually ignores.',
          pitfall: 'Java’s `toLowerCase()` with no argument uses the default locale. On a Turkish system `"I"` becomes a dotless `"ı"`. Pass `Locale.ROOT` when the input is meant to be ASCII.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on the examples.',
          columns: ['input', 'output'],
          rows: [
            { note: 'Only the H changes.', cells: ['Hello', 'hello'], highlight: [1] },
            { note: 'Already lowercase: unchanged.', cells: ['here', 'here'] },
            { note: 'Every letter changes.', cells: ['LOVELY', 'lovely'], highlight: [1] },
          ],
          pseudocode: code`
            return lowercase(s)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string toLowerCase(string s) {
                      for (char& ch : s) ch = tolower((unsigned char)ch);
                      return s;
                  }
              };
            `,
            java: code`
              class Solution {
                  public String toLowerCase(String s) {
                      return s.toLowerCase(Locale.ROOT);
                  }
              }
            `,
            javascript: code`
              var toLowerCase = function (s) {
                return s.toLowerCase();
              };
            `,
          },
          correctness: 'The library function maps exactly the uppercase letters to lowercase and leaves everything else untouched.',
          edgeCases: ['Non-letters (`@`, `[`, digits) are unchanged.', 'In C++, cast to `unsigned char` before calling `tolower`.', 'Use `Locale.ROOT` in Java for ASCII input.'],
        },
      ],
    },
    {
      id: 'ascii-offset',
      name: 'ASCII Offset',
      time: { value: 'O(n)', note: 'One pass over the string.' },
      space: { value: 'O(n)', note: 'The output characters.' },
      strength: 'Shows exactly how ASCII letters are laid out.',
      bestFor: 'When the interviewer says "without the built-in".',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'In ASCII, `\'a\' - \'A\' == 32`, so adding 32 to a character in `A–Z` gives its lowercase twin.',
          steps: [
            'Walk the string character by character.',
            'If the character is between `\'A\'` and `\'Z\'`, add 32.',
            'Otherwise copy it unchanged.',
          ],
          proTip: '**ASCII bit trick:** upper and lower case differ only in bit 5 (value 32). `ch | 32` lowercases a letter and `ch & ~32` uppercases it, but only apply it to letters.',
          pitfall: 'Applying `| 32` to every character. It changes `@` into `` ` `` and `[` into `{`, because those also sit next to the letters in the ASCII table.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `"@Zz["`.',
          columns: ['char', 'code', 'in A–Z?', 'result'],
          rows: [
            { note: '64 is just below `A` (65).', cells: ['@', '64', 'no', '@'] },
            { note: '`90 + 32 = 122`.', cells: ['Z', '90', 'yes', 'z'], highlight: [3] },
            { note: 'Already lowercase.', cells: ['z', '122', 'no', 'z'] },
            { note: '91 is just above `Z`.', cells: ['[', '91', 'no', '['] },
          ],
          pseudocode: code`
            for each ch in s
                if 'A' ≤ ch ≤ 'Z': ch ← ch + 32
                append ch
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string toLowerCase(string s) {
                      for (char& ch : s)
                          if (ch >= 'A' && ch <= 'Z') ch += 32;
                      return s;
                  }
              };
            `,
            java: code`
              class Solution {
                  public String toLowerCase(String s) {
                      char[] chars = s.toCharArray();
                      for (int i = 0; i < chars.length; i++)
                          if (chars[i] >= 'A' && chars[i] <= 'Z') chars[i] += 32;
                      return new String(chars);
                  }
              }
            `,
            javascript: code`
              var toLowerCase = function (s) {
                let out = '';
                for (const ch of s) {
                  const code = ch.charCodeAt(0);
                  out += code >= 65 && code <= 90 ? String.fromCharCode(code + 32) : ch;
                }
                return out;
              };
            `,
          },
          correctness: 'ASCII places `A–Z` at 65–90 and `a–z` at 97–122, so `+32` maps each uppercase letter onto its lowercase partner and touches nothing else.',
          edgeCases: ['Characters just outside the range (`@`, `[`) must be left alone.', 'Digits and spaces are unchanged.', 'Only ASCII: Unicode letters need the library.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'built-in',
      headline: 'Use the library',
      body: 'Lowercasing is solved; the built-in is correct and clear. If asked to do it by hand, the `+32` ASCII offset with a range check is the whole answer.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for lower() first', body: 'It is the idiomatic choice and handles more than ASCII.' },
      { kind: 'optimize', title: 'Optimize nothing', body: 'Both approaches are a single linear pass; there is nothing to gain.' },
      { kind: 'avoid', title: 'Avoid blanket bit tricks', body: '`ch | 32` on non-letters corrupts `@`, `[`, `^` and friends.' },
      { kind: 'watch', title: 'Watch locales in Java', body: 'Use `toLowerCase(Locale.ROOT)` for machine strings.' },
    ],
  },
});
