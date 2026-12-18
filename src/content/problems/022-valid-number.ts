import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 22,
  slug: 'valid-number',
  title: 'Valid Number',
  leetcodeNumber: 65,
  leetcodeUrl: leetcodeUrl('valid-number'),
  difficulty: 'Hard',
  topics: ['string'],
  primaryTopic: 'string',

  statement: md`
    Given a string \`s\`, return \`true\` if it is a **valid number**.

    A valid number is an **integer or a decimal**, optionally followed by an **exponent**:

    - An **integer** is an optional sign (\`+\` or \`-\`) followed by one or more digits.
    - A **decimal** is an optional sign followed by digits and a dot, where there is at least one digit before **or** after the dot: \`"4."\`, \`"-.9"\` and \`"3.14"\` are decimals.
    - An **exponent** is \`e\` or \`E\` followed by an **integer**.

    So \`"2"\`, \`"0089"\`, \`"-0.1"\`, \`"2e10"\`, \`"-90E3"\` and \`"+6e-1"\` are valid; \`"abc"\`, \`"1e"\`, \`"e3"\`, \`"99e2.5"\` and \`"--6"\` are not.
  `,
  examples: [
    { input: 's = "0"', output: 'true' },
    { input: 's = "e"', output: 'false' },
    { input: 's = "."', output: 'false', explanation: 'A dot needs at least one digit on one side.' },
  ],
  constraints: ['`1 <= s.length <= 20`', '`s` contains only English letters, digits, `+`, `-` and `.`'],

  approaches: [
    {
      id: 'regex',
      name: 'Regular Expression',
      time: { value: 'O(n)', note: 'One regex match over the string.' },
      space: { value: 'O(1)', note: 'A fixed compiled pattern.' },
      strength: 'The grammar fits in one line, which reads almost like the statement.',
      bestFor: 'Quick validation, and as an oracle for the hand-written versions.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Turn the grammar into a regex: `sign? (digits . digits? | . digits | digits) (e sign? digits)?`, and require a **full** match.',
          steps: [
            'Mantissa: `[+-]?(\\d+\\.?\\d*|\\.\\d+)`. Either digits with an optional dot and decimals, or a dot followed by digits.',
            'Exponent: `([eE][+-]?\\d+)?`.',
            'Anchor both ends (`fullmatch`, or `^…$`).',
          ],
          proTip: '**Write the grammar first, then encode it.** Splitting the problem into "mantissa" and "exponent" pieces is what keeps the regex, the flag scan and the DFA all short.',
          pitfall: 'Using `search` or an unanchored `match`: `"1a"` would pass because `"1"` matches at the start.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Try the pattern on a few strings.',
          columns: ['input', 'mantissa part', 'exponent part', 'valid'],
          rows: [
            { note: 'Digits, a dot, then nothing: allowed.', cells: ['4.', '4.', '–', 'true'], highlight: [3] },
            { note: 'A dot, then digits: allowed.', cells: ['-.9', '-.9', '–', 'true'], highlight: [3] },
            { note: 'The exponent must be an integer, so `2.5` fails.', cells: ['99e2.5', '99', 'e2 then .5 left over', 'false'], highlight: [3] },
            { note: 'Neither branch matches a lone dot.', cells: ['.', 'no match', '–', 'false'], highlight: [3] },
          ],
          pseudocode: code`
            return fullmatch([+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?, s)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  bool isNumber(string s) {
                      static const regex number(R"re([+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?)re");
                      return regex_match(s, number);
                  }
              };
            `,
            java: code`
              class Solution {
                  public boolean isNumber(String s) {
                      return s.matches("[+-]?(\\d+\\.?\\d*|\\.\\d+)([eE][+-]?\\d+)?");
                  }
              }
            `,
            javascript: code`
              var isNumber = function (s) {
                return /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s);
              };
            `,
          },
          correctness: 'The pattern is a direct transcription of the grammar: an optional sign, a mantissa with at least one digit around an optional dot, and an optional exponent that is an integer. A full match accepts exactly the valid strings.',
          edgeCases: ['Java’s `matches` and C++’s `regex_match` are already anchored.', 'In JS add `^…$` yourself.', 'Do not try `parseFloat`/`Double.parseDouble`: they accept `"Infinity"`, `"NaN"`, hex and trailing junk.'],
        },
      ],
    },
    {
      id: 'flags',
      name: 'Single Pass with Flags',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'One pass over the string.' },
      space: { value: 'O(1)', note: 'Three booleans.' },
      strength: 'No regex engine; every rule is an explicit, testable check.',
      bestFor: 'Interviews: easy to explain one character class at a time.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Scan once and remember three facts: have we seen a digit (in the current section), a dot, an exponent? Each character class has one simple rule.',
          steps: [
            '**Digit**: set `seenDigit = true`.',
            '**Sign**: allowed only at index 0 or right after `e/E`.',
            '**e/E**: needs a digit before it and no earlier exponent. Set `seenExp`, and reset `seenDigit = false` because the exponent needs its own digits.',
            '**Dot**: allowed only once, and never after the exponent.',
            'Any other character fails. At the end, return `seenDigit`.',
          ],
          proTip: '**Reset state at section boundaries.** Clearing `seenDigit` at `e` makes the same final check (`return seenDigit`) validate both the mantissa and the exponent.',
          pitfall: 'Forgetting to reset `seenDigit` after `e`, so `"1e"` is accepted because the mantissa’s digit is still counted.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `s = "+6e-1"`.',
          columns: ['char', 'rule', 'seenDigit', 'seenDot', 'seenExp'],
          rows: [
            { note: 'A sign at index 0 is fine.', cells: ['+', 'sign at start', 'F', 'F', 'F'] },
            { note: 'A digit.', cells: ['6', 'digit', 'T', 'F', 'F'], highlight: [2] },
            { note: 'Exponent after a digit; reset `seenDigit`.', cells: ['e', 'exponent', 'F', 'F', 'T'], highlight: [2, 4] },
            { note: 'A sign right after `e` is fine.', cells: ['-', 'sign after e', 'F', 'F', 'T'] },
            { note: 'The exponent gets its digit; the end of the string returns **true**.', cells: ['1', 'digit', 'T', 'F', 'T'], highlight: [2] },
          ],
          pseudocode: code`
            digit ← dot ← exp ← false
            for i, ch in s
                if ch is digit: digit ← true
                else if ch in "+-": if i > 0 and s[i-1] ∉ "eE": return false
                else if ch in "eE": if exp or not digit: return false;  exp ← true;  digit ← false
                else if ch = '.': if dot or exp: return false;  dot ← true
                else return false
            return digit
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  bool isNumber(string s) {
                      bool digit = false, dot = false, exp = false;
                      for (int i = 0; i < (int)s.size(); i++) {
                          char ch = s[i];
                          if (isdigit(ch)) digit = true;
                          else if (ch == '+' || ch == '-') {
                              if (i > 0 && s[i - 1] != 'e' && s[i - 1] != 'E') return false;
                          } else if (ch == 'e' || ch == 'E') {
                              if (exp || !digit) return false;
                              exp = true;
                              digit = false;
                          } else if (ch == '.') {
                              if (dot || exp) return false;
                              dot = true;
                          } else return false;
                      }
                      return digit;
                  }
              };
            `,
            java: code`
              class Solution {
                  public boolean isNumber(String s) {
                      boolean digit = false, dot = false, exp = false;
                      for (int i = 0; i < s.length(); i++) {
                          char ch = s.charAt(i);
                          if (Character.isDigit(ch)) digit = true;
                          else if (ch == '+' || ch == '-') {
                              if (i > 0 && s.charAt(i - 1) != 'e' && s.charAt(i - 1) != 'E') return false;
                          } else if (ch == 'e' || ch == 'E') {
                              if (exp || !digit) return false;
                              exp = true;
                              digit = false;
                          } else if (ch == '.') {
                              if (dot || exp) return false;
                              dot = true;
                          } else return false;
                      }
                      return digit;
                  }
              }
            `,
            javascript: code`
              var isNumber = function (s) {
                let digit = false, dot = false, exp = false;
                for (let i = 0; i < s.length; i++) {
                  const ch = s[i];
                  if (ch >= '0' && ch <= '9') digit = true;
                  else if (ch === '+' || ch === '-') {
                    if (i > 0 && s[i - 1] !== 'e' && s[i - 1] !== 'E') return false;
                  } else if (ch === 'e' || ch === 'E') {
                    if (exp || !digit) return false;
                    exp = true;
                    digit = false;
                  } else if (ch === '.') {
                    if (dot || exp) return false;
                    dot = true;
                  } else return false;
                }
                return digit;
              };
            `,
          },
          correctness: 'Each rule rejects exactly one way of breaking the grammar: a misplaced sign, an exponent without a mantissa or repeated, a second dot or a dot in the exponent, or a foreign character. The final `digit` check enforces "at least one digit" in whichever section came last.',
          edgeCases: ['`"."` and `"+."`: no digit, so false.', '`".e1"`: `e` arrives with no digit, so false.', '`"4."` and `".5"`: one digit on either side of the dot is enough.'],
        },
      ],
    },
    {
      id: 'dfa',
      name: 'Finite State Machine',
      time: { value: 'O(n)', note: 'One transition per character.' },
      space: { value: 'O(1)', note: 'A fixed transition table.' },
      strength: 'Makes every legal prefix an explicit state, so the grammar is fully visible.',
      bestFor: 'Parsers, and grammars likely to grow (hex, underscores, …).',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Model "what have I read so far?" as states, with one transition per character class. The string is valid if it ends in an accepting state.',
          steps: [
            'States: `start`, `sign`, `int`, `dot` (a dot with no digits yet), `frac`, `exp`, `exp_sign`, `exp_int`.',
            'Classify each char as `digit`, `sign`, `dot`, `exp` or `other`.',
            'Follow the transition; a missing transition rejects immediately.',
            'Accept if the final state is `int`, `frac` or `exp_int`.',
          ],
          proTip: '**Every regex is a DFA.** Drawing the states by hand is the most reliable way to handle grammar questions, and it extends easily when the grammar changes.',
          pitfall: 'Making `dot` accepting. A string that ends right after a lone dot (`"."`, `"+."`) has no digits.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `s = "-.9e2"`.',
          columns: ['char', 'class', 'state'],
          rows: [
            { note: 'Leading sign.', cells: ['-', 'sign', 'sign'] },
            { note: 'A dot with no digits yet.', cells: ['.', 'dot', 'dot'] },
            { note: 'Digits after the dot.', cells: ['9', 'digit', 'frac'], highlight: [2] },
            { note: 'The exponent starts.', cells: ['e', 'exp', 'exp'] },
            { note: '`exp_int` is accepting, so **true**.', cells: ['2', 'digit', 'exp_int'], highlight: [2] },
          ],
          pseudocode: code`
            T ← transition table (see Intuition)
            state ← start
            for ch in s
                state ← T[state][class(ch)]
                if state undefined: return false
            return state ∈ {int, frac, exp_int}
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  bool isNumber(string s) {
                      // states: 0 start, 1 sign, 2 int, 3 dot, 4 frac, 5 exp, 6 exp_sign, 7 exp_int
                      // classes: 0 digit, 1 sign, 2 dot, 3 exp
                      static const int T[8][4] = {
                          {2, 1, 3, -1}, {2, -1, 3, -1}, {2, -1, 4, 5}, {4, -1, -1, -1},
                          {4, -1, -1, 5}, {7, 6, -1, -1}, {7, -1, -1, -1}, {7, -1, -1, -1}};
                      int state = 0;
                      for (char ch : s) {
                          int cls = isdigit(ch) ? 0 : (ch == '+' || ch == '-') ? 1 : ch == '.' ? 2 : (ch == 'e' || ch == 'E') ? 3 : -1;
                          if (cls < 0) return false;
                          state = T[state][cls];
                          if (state < 0) return false;
                      }
                      return state == 2 || state == 4 || state == 7;
                  }
              };
            `,
            java: code`
              class Solution {
                  // states: 0 start, 1 sign, 2 int, 3 dot, 4 frac, 5 exp, 6 exp_sign, 7 exp_int
                  // classes: 0 digit, 1 sign, 2 dot, 3 exp
                  private static final int[][] T = {
                      {2, 1, 3, -1}, {2, -1, 3, -1}, {2, -1, 4, 5}, {4, -1, -1, -1},
                      {4, -1, -1, 5}, {7, 6, -1, -1}, {7, -1, -1, -1}, {7, -1, -1, -1}};

                  public boolean isNumber(String s) {
                      int state = 0;
                      for (char ch : s.toCharArray()) {
                          int cls = Character.isDigit(ch) ? 0 : (ch == '+' || ch == '-') ? 1 : ch == '.' ? 2 : (ch == 'e' || ch == 'E') ? 3 : -1;
                          if (cls < 0) return false;
                          state = T[state][cls];
                          if (state < 0) return false;
                      }
                      return state == 2 || state == 4 || state == 7;
                  }
              }
            `,
            javascript: code`
              var isNumber = function (s) {
                const T = {
                  start: { digit: 'int', sign: 'sign', dot: 'dot' },
                  sign: { digit: 'int', dot: 'dot' },
                  int: { digit: 'int', dot: 'frac', exp: 'exp' },
                  dot: { digit: 'frac' },
                  frac: { digit: 'frac', exp: 'exp' },
                  exp: { digit: 'expInt', sign: 'expSign' },
                  expSign: { digit: 'expInt' },
                  expInt: { digit: 'expInt' },
                };
                const kind = (ch) =>
                  ch >= '0' && ch <= '9' ? 'digit' : ch === '+' || ch === '-' ? 'sign' : ch === '.' ? 'dot' : ch === 'e' || ch === 'E' ? 'exp' : 'other';
                let state = 'start';
                for (const ch of s) {
                  state = T[state][kind(ch)];
                  if (!state) return false;
                }
                return state === 'int' || state === 'frac' || state === 'expInt';
              };
            `,
          },
          correctness: 'Each state stands for a class of valid prefixes, and the transitions add exactly the characters the grammar allows next. Accepting states are the prefixes that are already complete numbers.',
          edgeCases: ['Any unexpected character has no transition and rejects.', '`int` accepts `"4."`-style input by moving to `frac` on a dot.', 'The tables are static: build them once, not per call.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'flags',
      headline: 'Three flags, five rules',
      body: 'The flag scan is short, fast and explainable one character class at a time, which is ideal for a whiteboard. Draw the DFA if the interviewer wants rigour, and keep the regex as your test oracle.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for a grammar first', body: 'Write mantissa and exponent rules before coding; all three approaches follow from them.' },
      { kind: 'optimize', title: 'Optimize clarity, not speed', body: 'All approaches are O(n) on at most 20 characters. Pick the one you can defend.' },
      { kind: 'avoid', title: 'Avoid float parsers', body: '`parseFloat("1a") === 1` and `Double.parseDouble("NaN")` succeed. They implement a different grammar.' },
      { kind: 'watch', title: 'Watch the tricky cases', body: '`"."`, `"4."`, `".e1"`, `"1e"`, `"+e"` and `"e3"` catch most bugs.' },
    ],
  },
});
