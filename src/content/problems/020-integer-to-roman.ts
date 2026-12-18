import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 20,
  slug: 'integer-to-roman',
  title: 'Integer to Roman',
  leetcodeNumber: 12,
  leetcodeUrl: leetcodeUrl('integer-to-roman'),
  difficulty: 'Medium',
  topics: ['string', 'math', 'hash-table'],
  primaryTopic: 'string',

  statement: md`
    Convert an integer to a Roman numeral. The symbols are \`I = 1\`, \`V = 5\`, \`X = 10\`, \`L = 50\`, \`C = 100\`, \`D = 500\` and \`M = 1000\`.

    Write the largest values first. A 4 or a 9 in any decimal place uses **subtractive form**: \`IV = 4\`, \`IX = 9\`, \`XL = 40\`, \`XC = 90\`, \`CD = 400\`, \`CM = 900\`. Only \`I\`, \`X\`, \`C\` and \`M\` may repeat, at most three times in a row.
  `,
  examples: [
    { input: 'num = 3749', output: '"MMMDCCXLIX"', explanation: '3000 = MMM, 700 = DCC, 40 = XL, 9 = IX.' },
    { input: 'num = 58', output: '"LVIII"', explanation: '50 = L, 8 = VIII.' },
    { input: 'num = 1994', output: '"MCMXCIV"', explanation: '1000 = M, 900 = CM, 90 = XC, 4 = IV.' },
  ],
  constraints: ['`1 <= num <= 3999`'],

  approaches: [
    {
      id: 'greedy-table',
      name: 'Greedy over a Value Table',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(1)', note: '13 table entries; the output has at most 15 characters.' },
      space: { value: 'O(1)', note: 'A fixed table.' },
      strength: 'Treats the subtractive pairs as ordinary symbols, so the rules reduce to one greedy loop.',
      bestFor: 'Interviews: the table makes the logic obvious.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Put the six subtractive pairs into the symbol table alongside the seven letters. Then repeatedly take the largest value that still fits.',
          steps: [
            'Table, largest first: `1000 M, 900 CM, 500 D, 400 CD, 100 C, 90 XC, 50 L, 40 XL, 10 X, 9 IX, 5 V, 4 IV, 1 I`.',
            'For each `(value, symbol)`, append the symbol `num // value` times.',
            'Set `num %= value` and move to the next entry.',
            'Stop once `num` reaches 0.',
          ],
          proTip: '**Promote special cases to table entries.** Adding `CM`, `CD`, … as their own "coins" removes every subtractive `if`. Greedy works because this coin system is canonical.',
          pitfall: 'Leaving the subtractive pairs out of the table produces `IIII` and `VIIII`, which are not valid numerals.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `num = 1994`.',
          columns: ['value', 'symbol', 'count', 'num after', 'output'],
          rows: [
            { note: 'One thousand.', cells: ['1000', 'M', '1', '994', 'M'], highlight: [4] },
            { note: '900 fits once.', cells: ['900', 'CM', '1', '94', 'MCM'], highlight: [4] },
            { note: 'Skip 500, 400 and 100; 90 fits.', cells: ['90', 'XC', '1', '4', 'MCMXC'], highlight: [4] },
            { note: 'Skip down to 4.', cells: ['4', 'IV', '1', '0', 'MCMXCIV'], highlight: [4] },
          ],
          pseudocode: code`
            table ← [(1000,"M"), (900,"CM"), …, (4,"IV"), (1,"I")]
            out ← ""
            for (value, symbol) in table
                out ← out + symbol × (num / value)
                num ← num mod value
            return out
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string intToRoman(int num) {
                      static const vector<pair<int, string>> table = {
                          {1000, "M"}, {900, "CM"}, {500, "D"}, {400, "CD"}, {100, "C"}, {90, "XC"},
                          {50, "L"}, {40, "XL"}, {10, "X"}, {9, "IX"}, {5, "V"}, {4, "IV"}, {1, "I"}};
                      string out;
                      for (auto& [value, symbol] : table)
                          while (num >= value) {
                              out += symbol;
                              num -= value;
                          }
                      return out;
                  }
              };
            `,
            java: code`
              class Solution {
                  public String intToRoman(int num) {
                      int[] values = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
                      String[] symbols = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};
                      StringBuilder out = new StringBuilder();
                      for (int i = 0; i < values.length; i++)
                          while (num >= values[i]) {
                              out.append(symbols[i]);
                              num -= values[i];
                          }
                      return out.toString();
                  }
              }
            `,
            javascript: code`
              var intToRoman = function (num) {
                const table = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
                  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
                let out = '';
                for (const [value, symbol] of table)
                  while (num >= value) {
                    out += symbol;
                    num -= value;
                  }
                return out;
              };
            `,
          },
          correctness: 'Each decimal digit `d` in a place is written as the largest table entries that fit: `d = 9` and `d = 4` use the subtractive entry, `5–8` use the five-symbol plus repeats, and `1–3` repeat the unit. That is exactly the standard form, and greedy reproduces it because every table value is a single "digit pattern".',
          edgeCases: ['`3999 = MMMCMXCIX`, the longest numeral in range.', 'Round numbers such as 2000 produce no trailing symbols.', 'The repeat loop runs at most 3 times per entry.'],
        },
      ],
    },
    {
      id: 'digit-lookup',
      name: 'Lookup per Decimal Place',
      time: { value: 'O(1)', note: 'Four lookups and a concatenation.' },
      space: { value: 'O(1)', note: 'Four small fixed tables.' },
      strength: 'No loops at all: each decimal digit maps to a fixed string.',
      bestFor: 'Showing that Roman numerals are a per-digit encoding.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Roman numerals encode each decimal digit separately. Precompute the 10 encodings for the ones, tens and hundreds, plus 4 for the thousands, and concatenate.',
          steps: [
            '`thousands = ["", "M", "MM", "MMM"]`.',
            '`hundreds = ["", "C", …, "CM"]`, `tens = ["", "X", …, "XC"]`, `ones = ["", "I", …, "IX"]`.',
            'Pick each table entry using the matching digit of `num`.',
            'Concatenate thousands + hundreds + tens + ones.',
          ],
          proTip: '**Positional systems decompose by digit.** If each place is encoded independently, a lookup per place beats any arithmetic loop.',
          pitfall: 'Mixing up the digit extraction: the hundreds digit is `num // 100 % 10`, not `num // 100`, which would be 19 for 1994.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `num = 3749`.',
          columns: ['place', 'digit', 'lookup'],
          rows: [
            { note: '`3749 // 1000`.', cells: ['thousands', '3', 'MMM'], highlight: [2] },
            { note: '`3749 // 100 % 10`.', cells: ['hundreds', '7', 'DCC'], highlight: [2] },
            { note: '`3749 // 10 % 10`.', cells: ['tens', '4', 'XL'], highlight: [2] },
            { note: '`3749 % 10`. Joined: **MMMDCCXLIX**.', cells: ['ones', '9', 'IX'], highlight: [2] },
          ],
          pseudocode: code`
            return TH[num/1000] + H[num/100 mod 10] + T[num/10 mod 10] + O[num mod 10]
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string intToRoman(int num) {
                      static const string th[] = {"", "M", "MM", "MMM"};
                      static const string h[] = {"", "C", "CC", "CCC", "CD", "D", "DC", "DCC", "DCCC", "CM"};
                      static const string t[] = {"", "X", "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC"};
                      static const string o[] = {"", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"};
                      return th[num / 1000] + h[num / 100 % 10] + t[num / 10 % 10] + o[num % 10];
                  }
              };
            `,
            java: code`
              class Solution {
                  public String intToRoman(int num) {
                      String[] th = {"", "M", "MM", "MMM"};
                      String[] h = {"", "C", "CC", "CCC", "CD", "D", "DC", "DCC", "DCCC", "CM"};
                      String[] t = {"", "X", "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC"};
                      String[] o = {"", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"};
                      return th[num / 1000] + h[num / 100 % 10] + t[num / 10 % 10] + o[num % 10];
                  }
              }
            `,
            javascript: code`
              var intToRoman = function (num) {
                const th = ['', 'M', 'MM', 'MMM'];
                const h = ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM'];
                const t = ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC'];
                const o = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
                return th[Math.floor(num / 1000)] + h[Math.floor(num / 100) % 10] + t[Math.floor(num / 10) % 10] + o[num % 10];
              };
            `,
          },
          correctness: 'Each table lists the standard Roman form of digits 0–9 in its place, and a numeral is those four parts concatenated from largest to smallest.',
          edgeCases: ['Zeros map to `""`, so `2000 → "MM"`.', '`num < 4000`, so the thousands table needs only 4 entries.', 'JavaScript needs `Math.floor` for the integer divisions.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'greedy-table',
      headline: 'Greedy with subtractive pairs in the table',
      body: 'Adding CM, CD, XC, XL, IX and IV as their own entries turns the rules into a single greedy loop, which is easy to write and explain. The per-digit lookup is a neat loop-free alternative.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for a value table', body: 'Ordered (value, symbol) pairs drive the whole conversion.' },
      { kind: 'optimize', title: 'Optimize with per-digit lookups', body: 'Four table lookups replace the loop entirely.' },
      { kind: 'avoid', title: 'Avoid special-case if chains', body: 'Branching on "is this digit 4 or 9?" is longer and more error-prone than a table.' },
      { kind: 'watch', title: 'Watch the table order', body: 'Entries must be in strictly decreasing order, or greedy picks the wrong symbol.' },
    ],
  },
});
