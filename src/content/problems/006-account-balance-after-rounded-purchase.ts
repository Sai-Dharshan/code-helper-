import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 6,
  slug: 'account-balance-after-rounded-purchase',
  title: 'Account Balance After Rounded Purchase',
  leetcodeNumber: 2806,
  leetcodeUrl: leetcodeUrl('account-balance-after-rounded-purchase'),
  difficulty: 'Easy',
  topics: ['math'],
  primaryTopic: 'math',

  statement: md`
    Your account starts with **100** dollars. You buy something that costs \`purchaseAmount\` dollars, but the shop rounds the price to the **nearest multiple of 10** before charging you. When the price sits exactly halfway between two multiples, it rounds **up**.

    Return your balance after paying the rounded amount. \`0\` counts as a multiple of 10.
  `,
  examples: [
    { input: 'purchaseAmount = 9', output: '90', explanation: '9 rounds to 10, leaving 100 - 10 = 90.' },
    { input: 'purchaseAmount = 15', output: '80', explanation: '15 is halfway between 10 and 20, so it rounds up to 20.' },
  ],
  constraints: ['`0 <= purchaseAmount <= 100`'],

  approaches: [
    {
      id: 'check-neighbours',
      name: 'Check Both Neighbours',
      time: { value: 'O(1)', note: 'Two candidates, one comparison.' },
      space: { value: 'O(1)', note: 'A couple of integers.' },
      strength: 'Spells out the rounding rule exactly as it is stated, tie included.',
      bestFor: 'Explaining the rule, or rounding schemes without a neat formula.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The answer is one of the two multiples of 10 around the price. Measure the distance to each and pick the closer, preferring the larger on a tie.',
          steps: [
            '`lower = purchaseAmount // 10 * 10` and `upper = lower + 10`.',
            'If `purchaseAmount - lower < upper - purchaseAmount`, round down to `lower`.',
            'Otherwise (closer to `upper`, or a tie) round up to `upper`.',
            'Return `100 - rounded`.',
          ],
          proTip: '**Make the tie-breaker explicit.** Writing strict `<` for "round down" puts every tie on the "up" side, which is exactly what the statement asks for.',
          pitfall: 'Using `<=` instead of `<`, which makes 15 round down to 10 and returns 90 instead of 80.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `purchaseAmount = 15`, then 14 and 100.',
          columns: ['amount', 'lower', 'upper', 'rounded', 'balance'],
          rows: [
            { note: '5 away from each side: a tie, so round up.', cells: ['15', '10', '20', '20', '80'], highlight: [3, 4] },
            { note: '4 below versus 6 above: round down.', cells: ['14', '10', '20', '10', '90'], highlight: [3, 4] },
            { note: 'Already a multiple: distance 0 to `lower`.', cells: ['100', '100', '110', '100', '0'], highlight: [3, 4] },
          ],
          pseudocode: code`
            lower ← (amount / 10) · 10
            upper ← lower + 10
            rounded ← lower if amount - lower < upper - amount else upper
            return 100 - rounded
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int accountBalanceAfterPurchase(int purchaseAmount) {
                      int lower = purchaseAmount / 10 * 10, upper = lower + 10;
                      int rounded = purchaseAmount - lower < upper - purchaseAmount ? lower : upper;
                      return 100 - rounded;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int accountBalanceAfterPurchase(int purchaseAmount) {
                      int lower = purchaseAmount / 10 * 10, upper = lower + 10;
                      int rounded = purchaseAmount - lower < upper - purchaseAmount ? lower : upper;
                      return 100 - rounded;
                  }
              }
            `,
            javascript: code`
              var accountBalanceAfterPurchase = function (purchaseAmount) {
                const lower = Math.floor(purchaseAmount / 10) * 10, upper = lower + 10;
                const rounded = purchaseAmount - lower < upper - purchaseAmount ? lower : upper;
                return 100 - rounded;
              };
            `,
          },
          correctness: 'The nearest multiple of 10 is always `lower` or `upper`. Strict `<` chooses `lower` only when it is strictly closer, so ties go to `upper` as required.',
          edgeCases: ['`0` is a multiple of 10, so the balance stays 100.', '`100` rounds to itself, so the balance is 0.', '`95` ties and rounds up to 100.'],
        },
      ],
    },
    {
      id: 'add-five',
      name: 'Add Five, Then Floor',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(1)', note: 'One addition and one integer division.' },
      space: { value: 'O(1)', note: 'No extra storage.' },
      strength: 'A one-liner that bakes in round-half-up.',
      bestFor: 'Interviews and production code.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Rounding half up to a multiple of `m` is `floor((x + m/2) / m) * m`. With `m = 10` that is `(x + 5) // 10 * 10`.',
          steps: [
            'Add half the step: `purchaseAmount + 5`.',
            'Floor-divide by 10 and multiply back: `(purchaseAmount + 5) // 10 * 10`.',
            'Return `100 -` that.',
          ],
          proTip: '**Round-half-up is "add half, then floor".** The same trick rounds to any step size, and with `+ m - 1` instead of `+ m/2` it becomes the ceiling.',
          pitfall: 'Using a language’s `round()` on `x / 10`. Python rounds halves to the nearest **even** number (`round(1.5)` and `round(2.5)` are both 2), so 25 would round to 20 instead of 30.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on both examples plus a tie.',
          columns: ['amount', '+ 5', '// 10 · 10', 'balance'],
          rows: [
            { note: 'Example 1.', cells: ['9', '14', '10', '90'], highlight: [2, 3] },
            { note: 'Example 2: the tie lands exactly on 20.', cells: ['15', '20', '20', '80'], highlight: [2, 3] },
            { note: '`24 + 5 = 29` still floors to 20.', cells: ['24', '29', '20', '80'], highlight: [2, 3] },
          ],
          pseudocode: code`
            return 100 - ((amount + 5) / 10) · 10
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int accountBalanceAfterPurchase(int purchaseAmount) {
                      return 100 - (purchaseAmount + 5) / 10 * 10;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int accountBalanceAfterPurchase(int purchaseAmount) {
                      return 100 - (purchaseAmount + 5) / 10 * 10;
                  }
              }
            `,
            javascript: code`
              var accountBalanceAfterPurchase = function (purchaseAmount) {
                return 100 - Math.floor((purchaseAmount + 5) / 10) * 10;
              };
            `,
          },
          correctness: 'Write `x = 10q + r` with `0 ≤ r ≤ 9`. Adding 5 carries into the next ten exactly when `r ≥ 5`, which is exactly when `x` rounds up, ties included.',
          edgeCases: ['`95 + 5 = 100`: the balance is exactly 0.', 'The input is non-negative, so floor and truncation agree.', 'JavaScript needs `Math.floor` for integer division.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'add-five',
      headline: 'Add half, then floor',
      body: 'Round-half-up to a multiple of 10 is `(x + 5) // 10 * 10`. It is shorter than comparing neighbours and handles the tie with no special case.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for integer arithmetic', body: 'Integer division rounds predictably; floats and `round()` do not.' },
      { kind: 'optimize', title: 'Optimize to one expression', body: 'There is nothing to loop over. Both approaches are O(1); prefer the one with no branches.' },
      { kind: 'avoid', title: 'Avoid banker’s rounding', body: 'Python’s `round(2.5) == 2`. It rounds halves to even, not up.' },
      { kind: 'watch', title: 'Watch the tie at 5', body: '15 → 20, 25 → 30 and 95 → 100. Ties always go **up** here.' },
    ],
  },
});
