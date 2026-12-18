import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 57,
  slug: 'lemonade-change',
  title: 'Lemonade Change',
  leetcodeNumber: 860,
  leetcodeUrl: leetcodeUrl('lemonade-change'),
  difficulty: 'Easy',
  topics: ['greedy', 'array'],
  primaryTopic: 'greedy',

  statement: md`
    Lemonade costs \`$5\`. Customers queue up and each pays with one \`$5\`, \`$10\` or \`$20\` bill, given in order by \`bills\`. You start with **no money** and must give every customer exact change from the bills you have collected so far.

    Return \`true\` if you can give every customer correct change.
  `,
  examples: [
    { input: 'bills = [5,5,5,10,20]', output: 'true', explanation: 'The $10 gets a $5 back; the $20 gets $10 + $5 back.' },
    { input: 'bills = [5,5,10,10,20]', output: 'false', explanation: 'By the $20, you hold two $10s and no $5, so you cannot make $15.' },
  ],
  constraints: ['`1 <= bills.length <= 10^5`', '`bills[i]` is `5`, `10` or `20`'],

  approaches: [
    {
      id: 'register-list',
      name: 'Cash Register, Largest Bills First',
      time: { value: 'O(n^2 log n)', note: 'The register is re-sorted for every customer.', rank: 2 },
      space: { value: 'O(n)', note: 'Every bill in the register.' },
      strength: 'Models a literal till: give change from the largest bills that fit.',
      bestFor: 'Seeing why "largest bill first" is the right greedy rule.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Keep every bill you receive. To make change, take the largest bills that still fit the remaining amount. Fail if you cannot reach 0.',
          steps: [
            'For each customer, `change = bill - 5`.',
            'Sort the register in descending order; take each bill `<= change`, subtracting it.',
            'If `change > 0` remains, return `false`.',
            'Otherwise keep the untaken bills and add the customer’s bill.',
          ],
          proTip: '**Largest-first works for "canonical" coin systems.** With denominations 5 and 10, spending the 10 first keeps the flexible 5s available.',
          pitfall: 'Paying a $20 with three $5s while you also hold a $10. You burn the bills you will need for future $10 customers.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[5,5,10,10,20]`.',
          columns: ['bill', 'change', 'given', 'register after'],
          rows: [
            { note: 'Two $5s with no change needed.', cells: ['5, 5', '0', '–', '5 5'] },
            { note: 'Give a $5 back.', cells: ['10', '5', '5', '5 10'], highlight: [2] },
            { note: 'The last $5 goes.', cells: ['10', '5', '5', '10 10'], highlight: [2] },
            { note: '$15 needed: take one $10, but the second $10 is too big, so $5 is still owed. **false**.', cells: ['20', '15', '10 (5 short)', 'fail'], highlight: [3] },
          ],
          pseudocode: code`
            register ← []
            for bill in bills
                change ← bill - 5
                for b in register sorted descending
                    if b ≤ change: change -= b;  remove b
                if change > 0: return false
                register.add(bill)
            return true
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  bool lemonadeChange(vector<int>& bills) {
                      vector<int> reg;
                      for (int bill : bills) {
                          int change = bill - 5;
                          sort(reg.rbegin(), reg.rend());
                          vector<int> kept;
                          for (int b : reg) {
                              if (b <= change) change -= b;
                              else kept.push_back(b);
                          }
                          if (change) return false;
                          kept.push_back(bill);
                          reg = kept;
                      }
                      return true;
                  }
              };
            `,
            java: code`
              class Solution {
                  public boolean lemonadeChange(int[] bills) {
                      List<Integer> reg = new ArrayList<>();
                      for (int bill : bills) {
                          int change = bill - 5;
                          reg.sort(Collections.reverseOrder());
                          List<Integer> kept = new ArrayList<>();
                          for (int b : reg) {
                              if (b <= change) change -= b;
                              else kept.add(b);
                          }
                          if (change != 0) return false;
                          kept.add(bill);
                          reg = kept;
                      }
                      return true;
                  }
              }
            `,
            javascript: code`
              var lemonadeChange = function (bills) {
                let reg = [];
                for (const bill of bills) {
                  let change = bill - 5;
                  reg.sort((a, b) => b - a);
                  const kept = [];
                  for (const b of reg) {
                    if (b <= change) change -= b;
                    else kept.push(b);
                  }
                  if (change) return false;
                  kept.push(bill);
                  reg = kept;
                }
                return true;
              };
            `,
          },
          correctness: 'With $5 and $10 bills, taking the largest fitting bill first is optimal: any successful change for $15 that uses three $5s while a $10 is available can swap two $5s for the $10.',
          edgeCases: ['The first customer paying $10 or $20 fails immediately.', '$20 bills are never useful as change.', 'Re-sorting each time is slow; only the counts matter.'],
        },
      ],
    },
    {
      id: 'counters',
      name: 'Count $5 and $10 Bills',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Constant work per customer.' },
      space: { value: 'O(1)', note: 'Two counters.' },
      strength: 'Only two numbers matter, and the greedy rule is one `if`.',
      bestFor: 'Interviews: crisp greedy reasoning.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Only $5s and $10s can ever be change, so count them. For a $20, prefer giving $10 + $5 over three $5s, because $5s are the more flexible bill.',
          steps: [
            '$5: `fives++`.',
            '$10: needs one $5. If `fives == 0`, fail; else `fives--`, `tens++`.',
            '$20: if `tens > 0 and fives > 0`, use one of each; else if `fives >= 3`, use three; else fail.',
            'Return `true` once every customer is served.',
          ],
          proTip: '**Spend the least flexible resource first.** A $10 can only pay for $20 customers, but a $5 can pay for both kinds, so keep the $5s.',
          pitfall: 'Checking `fives >= 3` before `tens and fives` for a $20. That spends $5s you will need, and fails on inputs like `[5,5,10,20,5,5,5,5,5,5,5,5,5,10,…]`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[5,5,5,10,20]`.',
          columns: ['bill', 'action', 'fives', 'tens'],
          rows: [
            { note: 'Three $5s.', cells: ['5 ×3', 'keep', '3', '0'] },
            { note: 'Give one $5.', cells: ['10', 'give 5', '2', '1'], highlight: [2, 3] },
            { note: 'Give $10 + $5. Everyone was served: **true**.', cells: ['20', 'give 10 + 5', '1', '0'], highlight: [2, 3] },
          ],
          pseudocode: code`
            fives ← tens ← 0
            for bill in bills
                if bill = 5: fives++
                else if bill = 10: if fives = 0: return false;  fives--;  tens++
                else if tens > 0 and fives > 0: tens--;  fives--
                else if fives ≥ 3: fives -= 3
                else: return false
            return true
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  bool lemonadeChange(vector<int>& bills) {
                      int fives = 0, tens = 0;
                      for (int bill : bills) {
                          if (bill == 5) fives++;
                          else if (bill == 10) {
                              if (!fives) return false;
                              fives--;
                              tens++;
                          } else if (tens && fives) { tens--; fives--; }
                          else if (fives >= 3) fives -= 3;
                          else return false;
                      }
                      return true;
                  }
              };
            `,
            java: code`
              class Solution {
                  public boolean lemonadeChange(int[] bills) {
                      int fives = 0, tens = 0;
                      for (int bill : bills) {
                          if (bill == 5) fives++;
                          else if (bill == 10) {
                              if (fives == 0) return false;
                              fives--;
                              tens++;
                          } else if (tens > 0 && fives > 0) { tens--; fives--; }
                          else if (fives >= 3) fives -= 3;
                          else return false;
                      }
                      return true;
                  }
              }
            `,
            javascript: code`
              var lemonadeChange = function (bills) {
                let fives = 0, tens = 0;
                for (const bill of bills) {
                  if (bill === 5) fives++;
                  else if (bill === 10) {
                    if (!fives) return false;
                    fives--;
                    tens++;
                  } else if (tens && fives) { tens--; fives--; }
                  else if (fives >= 3) fives -= 3;
                  else return false;
                }
                return true;
              };
            `,
          },
          correctness: 'For a $10 there is only one way to give change. For a $20, both options give $15, but `10 + 5` leaves at least as many $5s as `5 + 5 + 5` while removing a $10, which can only ever serve a $20. So choosing it never makes a later customer fail when the other choice would succeed.',
          edgeCases: ['The first bill being $10 or $20 fails immediately.', '$20 bills are never kept: they cannot be change.', 'Long runs of $5s simply accumulate.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'counters',
      headline: 'Two counters and one greedy rule',
      body: 'Only $5s and $10s matter. For a $20, spend the less flexible $10 first. That single preference is the whole algorithm, and it runs in O(n) time and O(1) space.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for counters', body: 'When only a few kinds of item matter, count them instead of storing them.' },
      { kind: 'optimize', title: 'Optimize by keeping $5s', body: 'Always try `10 + 5` before `5 + 5 + 5` for a $20.' },
      { kind: 'avoid', title: 'Avoid spending $5s eagerly', body: 'They are the only change for $10 customers.' },
      { kind: 'watch', title: 'Watch the order of checks', body: 'The `tens > 0 && fives > 0` branch must come before `fives >= 3`.' },
    ],
  },
});
