import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 5,
  slug: 'factorial-trailing-zeroes',
  title: 'Factorial Trailing Zeroes',
  leetcodeNumber: 172,
  leetcodeUrl: leetcodeUrl('factorial-trailing-zeroes'),
  difficulty: 'Medium',
  topics: ['math'],
  primaryTopic: 'math',

  statement: md`
    Given an integer \`n\`, return how many zeros \`n!\` ends with.

    Recall that \`n! = n × (n - 1) × … × 2 × 1\`. **Follow-up:** can you do it in logarithmic time?
  `,
  examples: [
    { input: 'n = 3', output: '0', explanation: '3! = 6 has no trailing zero.' },
    { input: 'n = 5', output: '1', explanation: '5! = 120 has one trailing zero.' },
    { input: 'n = 0', output: '0', explanation: '0! = 1.' },
  ],
  constraints: ['`0 <= n <= 10^4`'],

  approaches: [
    {
      id: 'count-each',
      name: 'Count Fives in Every Factor',
      time: { value: 'O(n)', note: 'Visit each multiple of 5 up to n; the extra divisions add up to O(n).' },
      space: { value: 'O(1)', note: 'One counter.' },
      strength: 'Works directly from the "count the fives" insight without the extra trick.',
      bestFor: 'A first step, and as an oracle for the log-time formula.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'A trailing zero is a factor of 10 = 2 × 5. Twos are plentiful, so count the factors of 5 among `1 … n`.',
          steps: [
            'Never compute `n!` itself: it has over 35 000 digits at `n = 10^4`.',
            'Loop over the multiples of 5: `5, 10, 15, …, n`.',
            'For each one, divide by 5 while possible, adding 1 per division.',
            'The total is the number of trailing zeros.',
          ],
          proTip: '**Count the limiting factor.** Trailing zeros, "how many pairs", "how many teams": the answer is set by the scarcest ingredient (here, 5s).',
          pitfall: 'Computing `n!` in a 64-bit integer. It overflows at `n = 21`, and the zeros you count afterwards are meaningless.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `n = 25`.',
          columns: ['factor', 'fives in it', 'running total'],
          rows: [
            { note: 'Each of 5, 10, 15 and 20 has a single 5.', cells: ['5, 10, 15, 20', '1 each', '4'], highlight: [2] },
            { note: '`25 = 5 × 5` contributes **two** fives.', cells: ['25', '2', '6'], highlight: [1, 2] },
            { note: '25! ends in **6** zeros.', cells: ['–', '–', '6'] },
          ],
          pseudocode: code`
            count ← 0
            for i in 5, 10, 15, … ≤ n
                while i mod 5 = 0
                    count ← count + 1;  i ← i / 5
            return count
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int trailingZeroes(int n) {
                      int count = 0;
                      for (int i = 5; i <= n; i += 5) {
                          for (int k = i; k % 5 == 0; k /= 5) count++;
                      }
                      return count;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int trailingZeroes(int n) {
                      int count = 0;
                      for (int i = 5; i <= n; i += 5) {
                          for (int k = i; k % 5 == 0; k /= 5) count++;
                      }
                      return count;
                  }
              }
            `,
            javascript: code`
              var trailingZeroes = function (n) {
                let count = 0;
                for (let i = 5; i <= n; i += 5) {
                  for (let k = i; k % 5 === 0; k /= 5) count++;
                }
                return count;
              };
            `,
          },
          correctness: 'The exponent of 5 in `n!` is the sum of the exponents of 5 in each factor, and there are always at least as many 2s. So the number of 10s, which is the number of trailing zeros, equals that sum.',
          edgeCases: ['`n < 5`: no multiple of 5, so the answer is `0`.', 'Powers of 5 (25, 125, …) add more than one.', '`n = 0`: `0! = 1`, so the answer is `0`.'],
        },
      ],
    },
    {
      id: 'powers-of-five',
      name: 'Divide by Powers of Five',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(log n)', note: 'One division per power of 5 up to n.' },
      space: { value: 'O(1)', note: 'One counter.' },
      strength: 'Logarithmic and only three lines: the expected answer.',
      bestFor: 'Interviews, especially when the log-time follow-up is asked.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Count the fives column by column: `⌊n/5⌋` numbers give one five, `⌊n/25⌋` of them give a second, `⌊n/125⌋` a third, and so on.',
          steps: [
            'Multiples of 5 contribute at least one five: `n / 5` of them.',
            'Multiples of 25 contribute one **more**: `n / 25`.',
            'Keep adding `n / 125`, `n / 625`, … until the quotient is 0.',
            'Neat trick: repeatedly do `n //= 5; count += n`.',
          ],
          proTip: '**Legendre’s formula**: the exponent of a prime `p` in `n!` is `Σ ⌊n / p^k⌋`. It answers "how many times does p divide n!" in O(log n).',
          pitfall: 'Writing the loop as `for (p = 5; p <= n; p *= 5)`: `p` overflows a 32-bit int for large `n`. Dividing `n` instead avoids overflow entirely.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `n = 100`.',
          columns: ['n after //= 5', 'what it counts', 'count'],
          rows: [
            { note: 'Twenty multiples of 5 below 100.', cells: ['20', 'multiples of 5', '20'], highlight: [2] },
            { note: 'Four of them (25, 50, 75, 100) are multiples of 25.', cells: ['4', 'multiples of 25', '24'], highlight: [2] },
            { note: 'No multiples of 125: stop at **24**.', cells: ['0', 'multiples of 125', '24'] },
          ],
          pseudocode: code`
            count ← 0
            while n > 0
                n ← n / 5
                count ← count + n
            return count
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int trailingZeroes(int n) {
                      int count = 0;
                      while (n > 0) {
                          n /= 5;
                          count += n;
                      }
                      return count;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int trailingZeroes(int n) {
                      int count = 0;
                      while (n > 0) {
                          n /= 5;
                          count += n;
                      }
                      return count;
                  }
              }
            `,
            javascript: code`
              var trailingZeroes = function (n) {
                let count = 0;
                while (n > 0) {
                  n = Math.floor(n / 5);
                  count += n;
                }
                return count;
              };
            `,
          },
          correctness: 'A number with exactly `k` factors of 5 is a multiple of `5, 25, …, 5^k`, so it is counted once in each of the first `k` quotients. That is exactly `k` times, the same total as the brute force.',
          edgeCases: ['`n = 10^4` gives `2000 + 400 + 80 + 16 + 3 = 2499`.', '`n < 5`: the first quotient is 0.', 'JavaScript needs `Math.floor`; plain `/` gives a fraction.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'powers-of-five',
      headline: 'Count fives with Legendre’s formula',
      body: 'Recognising that zeros come from pairs of 2 and 5, and that 5s are scarcer, is the whole problem. The divide-by-five loop then gives log-time in three lines.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for prime-exponent counting', body: 'Trailing zeros of `n!` in any base reduce to counting the scarcest prime factor.' },
      { kind: 'optimize', title: 'Optimize by dividing n', body: '`n //= 5` each round is O(log n) and cannot overflow.' },
      { kind: 'avoid', title: 'Avoid computing n!', body: 'It overflows at 21 and is huge even as a big integer.' },
      { kind: 'watch', title: 'Watch higher powers of 5', body: '25, 125 and 625 contribute extra fives. Forgetting them gives 20 instead of 24 for `n = 100`.' },
    ],
  },
});
