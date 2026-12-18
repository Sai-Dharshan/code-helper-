import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 3,
  slug: 'reverse-integer',
  title: 'Reverse Integer',
  leetcodeNumber: 7,
  leetcodeUrl: leetcodeUrl('reverse-integer'),
  difficulty: 'Medium',
  topics: ['math'],
  primaryTopic: 'math',

  statement: md`
    Given a signed 32-bit integer \`x\`, return \`x\` with its digits in reverse order, keeping the sign. If the reversed value falls outside the signed 32-bit range \`[-2^31, 2^31 - 1]\`, return \`0\`.

    Assume the environment cannot store 64-bit integers, so you cannot simply compute the result in a wider type and check it afterwards.
  `,
  examples: [
    { input: 'x = 123', output: '321' },
    { input: 'x = -123', output: '-321', explanation: 'The sign stays in front.' },
    { input: 'x = 120', output: '21', explanation: 'The trailing zero becomes a leading zero, which disappears.' },
  ],
  constraints: ['`-2^31 <= x <= 2^31 - 1`'],

  approaches: [
    {
      id: 'string-reversal',
      name: 'String Reversal',
      time: { value: 'O(log x)', note: 'One step per digit; there are at most 10.' },
      space: { value: 'O(log x)', note: 'A string holding the digits.' },
      strength: 'Very short and hard to get wrong.',
      bestFor: 'Quick scripts, and as a test oracle (it breaks the no-64-bit rule).',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Turn the absolute value into a string, reverse it, parse it back, restore the sign, then range-check.',
          steps: [
            'Remember the sign, then take `abs(x)`.',
            'Reverse the decimal string; leading zeros vanish when you parse it.',
            'Multiply by the sign.',
            'Return `0` if the result is outside `[-2^31, 2^31 - 1]`.',
          ],
          proTip: 'Keeping a slow but obviously-correct version around as an **oracle** makes it cheap to test the tricky one.',
          pitfall: 'Parsing the reversed string into a 32-bit `int` throws or wraps on overflow. This approach quietly needs a 64-bit type, which the problem forbids.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `x = -120`.',
          columns: ['step', 'value'],
          rows: [
            { note: 'Split off the sign.', cells: ['sign, |x|', '-1, 120'] },
            { note: 'Reverse the digits as text.', cells: ['reversed', '"021"'], highlight: [1] },
            { note: 'Parsing drops the leading zero.', cells: ['parsed', '21'], highlight: [1] },
            { note: 'Restore the sign; it is in range.', cells: ['result', '-21'], highlight: [1] },
          ],
          pseudocode: code`
            sign ← -1 if x < 0 else 1
            r ← sign · parse(reverse(str(|x|)))
            return r if -2³¹ ≤ r ≤ 2³¹-1 else 0
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int reverse(int x) {
                      string s = to_string(x);
                      bool negative = s[0] == '-';
                      if (negative) s = s.substr(1);
                      std::reverse(s.begin(), s.end());
                      long long r = stoll(s); // needs 64 bits: fine for an oracle
                      if (negative) r = -r;
                      if (r < INT_MIN || r > INT_MAX) return 0;
                      return (int)r;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int reverse(int x) {
                      String digits = new StringBuilder(String.valueOf(Math.abs((long) x))).reverse().toString();
                      long r = Long.parseLong(digits); // needs 64 bits: fine for an oracle
                      if (x < 0) r = -r;
                      if (r < Integer.MIN_VALUE || r > Integer.MAX_VALUE) return 0;
                      return (int) r;
                  }
              }
            `,
            javascript: code`
              var reverse = function (x) {
                const r = Math.sign(x) * Number(String(Math.abs(x)).split('').reverse().join(''));
                return r < -(2 ** 31) || r > 2 ** 31 - 1 ? 0 : r;
              };
            `,
          },
          correctness: 'Reversing the decimal string is reversing the digits. The final range check returns `0` for exactly the values that do not fit in 32 bits.',
          edgeCases: [
            '`INT_MIN`: `abs` overflows a 32-bit int, so widen it first (Java casts to `long`).',
            'Trailing zeros (`120`) become leading zeros and vanish.',
            'Inside a member called `reverse`, C++ must call `std::reverse` explicitly.',
          ],
        },
      ],
    },
    {
      id: 'digit-math',
      name: 'Pop and Push Digits',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(log x)', note: 'One loop iteration per digit.' },
      space: { value: 'O(1)', note: 'Just the running result.' },
      strength: 'Honours the 32-bit limit by detecting overflow before it happens.',
      bestFor: 'Interviews: the overflow guard is the real question.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Pop the last digit with `% 10`, push it onto the result with `* 10 +`, and check for overflow **before** each push.',
          steps: [
            '`digit = x % 10`, then `x /= 10` (truncating toward zero).',
            'Before computing `result * 10 + digit`, check it cannot pass `INT_MAX` (or `INT_MIN`).',
            'For positives: overflow if `result > INT_MAX / 10`, or `result == INT_MAX / 10` and `digit > 7`.',
            'For negatives, mirror it with `INT_MIN / 10` and `digit < -8`.',
            'Otherwise push the digit; stop when `x == 0`.',
          ],
          proTip: '**Guard before you multiply.** Rearrange `a·10 + d > MAX` into `a > (MAX - d) / 10` so the check itself cannot overflow. The same trick appears in atoi.',
          pitfall: 'Checking for overflow **after** `result * 10 + digit`. By then a 32-bit value has already wrapped around, so the check sees garbage.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `x = 1534236469`, whose reverse (9 646 324 351) overflows.',
          columns: ['x after pop', 'digit', 'result before', 'safe?', 'result after'],
          rows: [
            { note: 'Pop 9.', cells: ['153423646', '9', '0', 'yes', '9'], highlight: [4] },
            { note: 'Keep popping while the result is small…', cells: ['…', '…', '…', 'yes', '964632435'], highlight: [4] },
            { note: '`964632435 > 214748364` (`INT_MAX / 10`), so pushing the last digit would overflow. Return **0**.', cells: ['0', '1', '964632435', 'no', '0'], highlight: [3, 4] },
          ],
          pseudocode: code`
            result ← 0
            while x ≠ 0
                digit ← x mod 10        (keeps the sign of x)
                x ← x / 10              (truncate toward zero)
                if result > MAX/10 or (result = MAX/10 and digit > 7): return 0
                if result < MIN/10 or (result = MIN/10 and digit < -8): return 0
                result ← result · 10 + digit
            return result
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int reverse(int x) {
                      int result = 0;
                      while (x != 0) {
                          int digit = x % 10; // keeps the sign of x
                          x /= 10;
                          if (result > INT_MAX / 10 || (result == INT_MAX / 10 && digit > 7)) return 0;
                          if (result < INT_MIN / 10 || (result == INT_MIN / 10 && digit < -8)) return 0;
                          result = result * 10 + digit;
                      }
                      return result;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int reverse(int x) {
                      int result = 0;
                      while (x != 0) {
                          int digit = x % 10; // keeps the sign of x
                          x /= 10;
                          if (result > Integer.MAX_VALUE / 10 || (result == Integer.MAX_VALUE / 10 && digit > 7)) return 0;
                          if (result < Integer.MIN_VALUE / 10 || (result == Integer.MIN_VALUE / 10 && digit < -8)) return 0;
                          result = result * 10 + digit;
                      }
                      return result;
                  }
              }
            `,
            javascript: code`
              var reverse = function (x) {
                const MAX = 2147483647, MIN = -2147483648;
                let result = 0;
                while (x !== 0) {
                  const digit = x % 10; // keeps the sign of x
                  x = Math.trunc(x / 10);
                  if (result > Math.trunc(MAX / 10) || (result === Math.trunc(MAX / 10) && digit > 7)) return 0;
                  if (result < Math.trunc(MIN / 10) || (result === Math.trunc(MIN / 10) && digit < -8)) return 0;
                  result = result * 10 + digit;
                }
                return result;
              };
            `,
          },
          correctness: 'Each iteration moves the last digit of `x` to the end of `result`, so the digits come out reversed. The guard runs before every push and returns `0` exactly when the next value would leave the 32-bit range, so nothing ever wraps around.',
          edgeCases: [
            '`x = 0` skips the loop and returns `0`.',
            'Python’s `%` rounds toward negative infinity, so the Python version works on `abs(x)` and restores the sign at the end.',
            '`INT_MIN` reversed is `-8463847412`, which overflows, so return `0`.',
          ],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'digit-math',
      headline: 'The overflow guard is the problem',
      body: 'Reversing digits is easy. What is being tested is spotting overflow **before** it happens without a wider type, and the pop/push loop with a pre-check does exactly that.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for pop and push', body: '`% 10` and `/ 10` reverse digits in O(1) space, in any language.' },
      { kind: 'optimize', title: 'Optimize the check, not the loop', body: 'There are at most 10 digits; all the care goes into the comparison against `INT_MAX / 10`.' },
      { kind: 'avoid', title: 'Avoid post-hoc overflow checks', body: 'Once a 32-bit multiply overflows, the evidence is gone.' },
      { kind: 'watch', title: 'Watch negative modulo', body: 'C++, Java and JS keep the sign in `x % 10`; Python does not. Know which one you are writing.' },
    ],
  },
});
