import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 2,
  slug: 'add-two-integers',
  title: 'Add Two Integers',
  leetcodeNumber: 2235,
  leetcodeUrl: leetcodeUrl('add-two-integers'),
  difficulty: 'Easy',
  topics: ['math'],
  primaryTopic: 'math',

  statement: md`
    Given two integers \`num1\` and \`num2\`, return their **sum**.
  `,
  examples: [
    { input: 'num1 = 12, num2 = 5', output: '17', explanation: '12 + 5 = 17.' },
    { input: 'num1 = -10, num2 = 4', output: '-6', explanation: '-10 + 4 = -6.' },
  ],
  constraints: ['`-100 <= num1, num2 <= 100`'],

  approaches: [
    {
      id: 'operator',
      name: 'Built-in Addition',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(1)', note: 'One machine addition.' },
      space: { value: 'O(1)', note: 'No extra storage.' },
      strength: 'Clear and correct, and as fast as it gets.',
      bestFor: 'Any real submission.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The language already adds integers correctly, including negatives, so use `+`.',
          steps: ['Return `num1 + num2`.'],
          proTip: '**Read the constraints before reaching for tricks.** With values in `[-100, 100]`, overflow is impossible and the simplest code is the best code.',
          pitfall: 'Over-engineering a warm-up problem. Interviewers sometimes use it to see whether you notice that nothing clever is needed.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on both examples.',
          columns: ['num1', 'num2', 'num1 + num2'],
          rows: [
            { note: 'Example 1.', cells: ['12', '5', '17'], highlight: [2] },
            { note: 'Example 2: a negative operand needs no special handling.', cells: ['-10', '4', '-6'], highlight: [2] },
          ],
          pseudocode: code`
            return num1 + num2
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int sum(int num1, int num2) {
                      return num1 + num2;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int sum(int num1, int num2) {
                      return num1 + num2;
                  }
              }
            `,
            javascript: code`
              var sum = function (num1, num2) {
                return num1 + num2;
              };
            `,
          },
          correctness: 'Integer addition is exact for every pair in the allowed range.',
          edgeCases: ['Both at the minimum: `-100 + -100 = -200`.', 'Opposites cancel to `0`.', 'Zero plus zero.'],
        },
      ],
    },
    {
      id: 'bitwise',
      name: 'Bitwise Carry Loop',
      time: { value: 'O(1)', note: 'At most 32 rounds, one per bit of carry.' },
      space: { value: 'O(1)', note: 'Two working variables.' },
      strength: 'Shows how hardware adds: XOR for the sum bits, AND-and-shift for the carries.',
      bestFor: 'The follow-up "add without using + or -".',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'XOR adds bits without carrying, and AND finds the positions that do carry. Repeat until no carry is left.',
          steps: [
            '`a ^ b` is the sum with every carry dropped.',
            '`(a & b) << 1` is exactly the carries, moved one bit left to where they land.',
            'Set `a` to the partial sum and `b` to the carries, and repeat while `b != 0`.',
            'In two’s complement the same loop handles negative numbers.',
          ],
          proTip: '**Half-adder decomposition**: sum = XOR, carry = AND shifted left. The same identity underlies "Sum of Two Integers" and binary-string addition.',
          pitfall: 'In Python, integers are unbounded, so a negative carry never shifts out and the loop runs forever. Mask to 32 bits and convert back at the end.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `12 + 5` in binary.',
          columns: ['a', 'b', 'a ^ b', '(a & b) << 1'],
          rows: [
            { note: 'Bit 2 is set in both, so it carries into bit 3.', cells: ['01100', '00101', '01001', '01000'], highlight: [2, 3] },
            { note: 'Bit 3 is set in both, so it carries into bit 4.', cells: ['01001', '01000', '00001', '10000'], highlight: [2, 3] },
            { note: 'No overlap, so no carry: the answer is `10001₂ = 17`.', cells: ['00001', '10000', '10001', '00000'], highlight: [2] },
          ],
          pseudocode: code`
            while b ≠ 0
                carry ← (a AND b) << 1
                a ← a XOR b
                b ← carry
            return a
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int sum(int num1, int num2) {
                      // unsigned avoids undefined behaviour when shifting negative values
                      unsigned a = num1, b = num2;
                      while (b != 0) {
                          unsigned carry = (a & b) << 1;
                          a ^= b;
                          b = carry;
                      }
                      return (int)a;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int sum(int num1, int num2) {
                      int a = num1, b = num2;
                      while (b != 0) {
                          int carry = (a & b) << 1;
                          a ^= b;
                          b = carry;
                      }
                      return a;
                  }
              }
            `,
            javascript: code`
              var sum = function (num1, num2) {
                let a = num1, b = num2;
                while (b !== 0) {
                  const carry = (a & b) << 1; // bitwise ops work on 32-bit ints
                  a ^= b;
                  b = carry;
                }
                return a;
              };
            `,
          },
          correctness: 'Each round keeps `a + b` unchanged: `a ^ b` plus the carries equals `a + b`. The carry moves left every round, so after at most 32 rounds it falls off and `b` is 0.',
          edgeCases: [
            'Negative inputs: two’s complement makes the same loop work.',
            'Python needs a 32-bit mask, and `~(a ^ mask)` to turn the result back into a negative number.',
            'Zero carry on the first round (no shared bits) returns immediately.',
          ],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'operator',
      headline: 'Just add them',
      body: 'Built-in addition is correct for every allowed input and costs nothing. Keep the bitwise loop ready for the "no + operator" follow-up.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for `+` first', body: 'The constraints rule out overflow, so there is nothing to guard against.' },
      { kind: 'optimize', title: 'Optimize only when asked', body: 'The carry loop is the same O(1); it is a knowledge check, not a speed-up.' },
      { kind: 'avoid', title: 'Avoid unmasked Python bit tricks', body: 'Unbounded integers turn a negative carry into an infinite loop.' },
      { kind: 'watch', title: 'Watch shifting negatives in C++', body: 'Left-shifting a negative `int` is undefined before C++20. Use `unsigned`.' },
    ],
  },
});
