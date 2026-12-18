import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 26,
  slug: 'add-two-numbers',
  title: 'Add Two Numbers',
  leetcodeNumber: 2,
  leetcodeUrl: leetcodeUrl('add-two-numbers'),
  difficulty: 'Medium',
  topics: ['linked-list', 'math', 'recursion'],
  primaryTopic: 'linked-list',

  statement: md`
    Two non-negative integers are stored as linked lists, one digit per node, with the **least significant digit first**. Add them and return the sum as a linked list in the same format.

    Neither number has leading zeros, except the number 0 itself.
  `,
  examples: [
    { input: 'l1 = [2,4,3], l2 = [5,6,4]', output: '[7,0,8]', explanation: '342 + 465 = 807.' },
    { input: 'l1 = [0], l2 = [0]', output: '[0]' },
    { input: 'l1 = [9,9,9,9,9,9,9], l2 = [9,9,9,9]', output: '[8,9,9,9,0,0,0,1]' },
  ],
  constraints: ['Each list has between `1` and `100` nodes', '`0 <= Node.val <= 9`'],

  approaches: [
    {
      id: 'iterative-carry',
      name: 'Column Addition with Carry',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(max(m, n))', note: 'One step per digit of the longer number (plus one for a final carry).', rank: 4 },
      space: { value: 'O(1)', note: 'Besides the output list.' },
      strength: 'Grade-school addition that works on numbers of any length.',
      bestFor: 'Interviews: the canonical answer.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The lists are already in the order you add digits by hand: ones first. Walk both together, add the digits plus the carry, and append `sum % 10`.',
          steps: [
            'Start from a dummy node with `carry = 0`.',
            'While either list has nodes **or** `carry > 0`: `total = carry + d1 + d2`, using 0 for an exhausted list.',
            'Append a node with `total % 10`; set `carry = total / 10`.',
            'Return `dummy.next`.',
          ],
          proTip: '**Big-integer arithmetic is digit loops plus a carry.** Add Strings, Multiply Strings and Plus One all use this same loop.',
          pitfall: 'Stopping when both lists end, which drops the final carry: `5 + 5` would come out as `[0]` instead of `[0,1]`. Keep looping while `carry` is non-zero.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[2,4,3] + [5,6,4]`.',
          columns: ['d1', 'd2', 'carry in', 'total', 'digit', 'carry out'],
          rows: [
            { note: 'Ones column.', cells: ['2', '5', '0', '7', '7', '0'], highlight: [4] },
            { note: 'Tens column overflows.', cells: ['4', '6', '0', '10', '0', '1'], highlight: [4, 5] },
            { note: 'Hundreds column absorbs the carry. Result **[7,0,8]**.', cells: ['3', '4', '1', '8', '8', '0'], highlight: [4] },
          ],
          pseudocode: code`
            dummy ← node;  tail ← dummy;  carry ← 0
            while l1 or l2 or carry
                total ← carry + (l1?.val or 0) + (l2?.val or 0)
                tail.next ← node(total mod 10);  tail ← tail.next
                carry ← total / 10
                advance l1, l2
            return dummy.next
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
                      ListNode dummy;
                      ListNode* tail = &dummy;
                      int carry = 0;
                      while (l1 || l2 || carry) {
                          int total = carry + (l1 ? l1->val : 0) + (l2 ? l2->val : 0);
                          carry = total / 10;
                          tail->next = new ListNode(total % 10);
                          tail = tail->next;
                          if (l1) l1 = l1->next;
                          if (l2) l2 = l2->next;
                      }
                      return dummy.next;
                  }
              };
            `,
            java: code`
              class Solution {
                  public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
                      ListNode dummy = new ListNode();
                      ListNode tail = dummy;
                      int carry = 0;
                      while (l1 != null || l2 != null || carry != 0) {
                          int total = carry + (l1 != null ? l1.val : 0) + (l2 != null ? l2.val : 0);
                          carry = total / 10;
                          tail.next = new ListNode(total % 10);
                          tail = tail.next;
                          if (l1 != null) l1 = l1.next;
                          if (l2 != null) l2 = l2.next;
                      }
                      return dummy.next;
                  }
              }
            `,
            javascript: code`
              var addTwoNumbers = function (l1, l2) {
                const dummy = new ListNode();
                let tail = dummy, carry = 0;
                while (l1 || l2 || carry) {
                  const total = carry + (l1 ? l1.val : 0) + (l2 ? l2.val : 0);
                  carry = Math.floor(total / 10);
                  tail.next = new ListNode(total % 10);
                  tail = tail.next;
                  if (l1) l1 = l1.next;
                  if (l2) l2 = l2.next;
                }
                return dummy.next;
              };
            `,
          },
          correctness: 'At each position the output digit and carry satisfy `digit + 10·carryOut = d1 + d2 + carryIn`, which is exactly column addition. Looping until both lists and the carry are exhausted emits every digit of the sum.',
          edgeCases: ['Different lengths: missing digits count as 0.', 'A final carry adds one more node (`999 + 1`).', 'Up to 100 digits: converting to `long` overflows, so never convert.'],
        },
      ],
    },
    {
      id: 'recursive-carry',
      name: 'Recursive Carry',
      time: { value: 'O(max(m, n))', note: 'One call per output digit.', rank: 4 },
      space: { value: 'O(max(m, n))', note: 'Recursion depth equals the number of digits.' },
      strength: 'Expresses "this digit, then the rest with the carry" directly.',
      bestFor: 'Practising recursion that threads state through calls.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The sum list is one digit followed by the sum of the remaining digits **plus the carry**, so pass the carry down as an argument.',
          steps: [
            'Base case: both lists empty and `carry == 0` gives `null`.',
            '`total = carry + d1 + d2`; create a node with `total % 10`.',
            'Its `next` is the recursive sum of the two tails with carry `total / 10`.',
          ],
          proTip: '**Thread state through recursion as a parameter.** Carries, running sums and depth counters all work the same way, and it keeps the function pure.',
          pitfall: 'Forgetting `carry` in the base case: if both lists are empty but `carry == 1`, you still need one more node.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[5] + [5]`.',
          columns: ['call', 'd1 + d2 + carry', 'node', 'carry passed'],
          rows: [
            { note: 'Ones column.', cells: ['1', '5 + 5 + 0 = 10', '0', '1'], highlight: [2, 3] },
            { note: 'Both lists are empty but the carry is 1.', cells: ['2', '0 + 0 + 1 = 1', '1', '0'], highlight: [2] },
            { note: 'The base case returns null. Result **[0,1]**.', cells: ['3', '–', '∅', '–'] },
          ],
          pseudocode: code`
            add(l1, l2, carry = 0):
                if not l1 and not l2 and carry = 0: return null
                total ← carry + (l1?.val or 0) + (l2?.val or 0)
                node ← node(total mod 10)
                node.next ← add(l1?.next, l2?.next, total / 10)
                return node
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  ListNode* addTwoNumbers(ListNode* l1, ListNode* l2, int carry = 0) {
                      if (!l1 && !l2 && !carry) return nullptr;
                      int total = carry + (l1 ? l1->val : 0) + (l2 ? l2->val : 0);
                      ListNode* node = new ListNode(total % 10);
                      node->next = addTwoNumbers(l1 ? l1->next : nullptr, l2 ? l2->next : nullptr, total / 10);
                      return node;
                  }
              };
            `,
            java: code`
              class Solution {
                  public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
                      return add(l1, l2, 0);
                  }

                  private ListNode add(ListNode l1, ListNode l2, int carry) {
                      if (l1 == null && l2 == null && carry == 0) return null;
                      int total = carry + (l1 != null ? l1.val : 0) + (l2 != null ? l2.val : 0);
                      ListNode node = new ListNode(total % 10);
                      node.next = add(l1 != null ? l1.next : null, l2 != null ? l2.next : null, total / 10);
                      return node;
                  }
              }
            `,
            javascript: code`
              var addTwoNumbers = function (l1, l2, carry = 0) {
                if (!l1 && !l2 && !carry) return null;
                const total = carry + (l1 ? l1.val : 0) + (l2 ? l2.val : 0);
                const node = new ListNode(total % 10);
                node.next = addTwoNumbers(l1 ? l1.next : null, l2 ? l2.next : null, Math.floor(total / 10));
                return node;
              };
            `,
          },
          correctness: 'Each call produces the correct current digit and hands the right carry to the next, so by induction the returned list is the full sum.',
          edgeCases: ['At most 101 recursion levels here, which is safe.', 'Java needs a helper because the given signature has no `carry` parameter.', 'C++ and JS can use a default argument.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'iterative-carry',
      headline: 'Column addition on a list',
      body: 'Least-significant digits come first, which is exactly the order you add by hand. One loop with a dummy head and a carry handles different lengths and the final carry.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for the carry loop', body: 'It is the template for every digit-by-digit arithmetic problem.' },
      { kind: 'optimize', title: 'Optimize nothing else', body: 'O(max(m, n)) is the size of the answer; you cannot do better.' },
      { kind: 'avoid', title: 'Avoid converting to integers', body: '100-digit numbers overflow every fixed-width type.' },
      { kind: 'watch', title: 'Watch the final carry', body: 'Loop while `l1 || l2 || carry` so `999 + 1` gets its leading 1.' },
    ],
  },
});
