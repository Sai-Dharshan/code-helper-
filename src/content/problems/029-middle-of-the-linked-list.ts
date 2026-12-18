import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 29,
  slug: 'middle-of-the-linked-list',
  title: 'Middle of the Linked List',
  leetcodeNumber: 876,
  leetcodeUrl: leetcodeUrl('middle-of-the-linked-list'),
  difficulty: 'Easy',
  topics: ['linked-list', 'two-pointers'],
  primaryTopic: 'linked-list',

  statement: md`
    Given the \`head\` of a singly linked list, return its **middle node**. If the list has two middle nodes, return the **second** one.
  `,
  examples: [
    { input: 'head = [1,2,3,4,5]', output: '[3,4,5]', explanation: 'The middle node is 3; the output shows the list from that node on.' },
    { input: 'head = [1,2,3,4,5,6]', output: '[4,5,6]', explanation: 'Both 3 and 4 are middles; return the second.' },
  ],
  constraints: ['The list has between `1` and `100` nodes', '`1 <= Node.val <= 100`'],

  approaches: [
    {
      id: 'count-then-walk',
      name: 'Count, Then Walk Halfway',
      time: { value: 'O(n)', note: 'One full pass plus half a pass.' },
      space: { value: 'O(1)', note: 'A counter and a pointer.' },
      strength: 'Obvious and easy to check.',
      bestFor: 'A first answer; it also works when you need the length for other reasons.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Count the nodes, then walk `n / 2` steps from the head. Integer division automatically gives the **second** middle for even `n`.',
          steps: ['Count `n`.', 'Start at `head` and advance `n // 2` times.', 'Return that node.'],
          proTip: '**Two passes are still O(n).** Start with the simple version, then ask whether one pass is possible. That question leads to fast/slow pointers.',
          pitfall: 'Walking `(n - 1) / 2` steps returns the **first** middle for even `n`, but this problem wants the second.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on both examples.',
          columns: ['list', 'n', 'steps n // 2', 'middle'],
          rows: [
            { note: 'Odd length.', cells: ['1 2 3 4 5', '5', '2', '3'], highlight: [3] },
            { note: 'Even length: the second middle.', cells: ['1 2 3 4 5 6', '6', '3', '4'], highlight: [3] },
          ],
          pseudocode: code`
            n ← length(head)
            node ← head
            repeat n / 2 times: node ← node.next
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
                  ListNode* middleNode(ListNode* head) {
                      int n = 0;
                      for (ListNode* p = head; p; p = p->next) n++;
                      ListNode* node = head;
                      for (int i = 0; i < n / 2; i++) node = node->next;
                      return node;
                  }
              };
            `,
            java: code`
              class Solution {
                  public ListNode middleNode(ListNode head) {
                      int n = 0;
                      for (ListNode p = head; p != null; p = p.next) n++;
                      ListNode node = head;
                      for (int i = 0; i < n / 2; i++) node = node.next;
                      return node;
                  }
              }
            `,
            javascript: code`
              var middleNode = function (head) {
                let n = 0;
                for (let p = head; p; p = p.next) n++;
                let node = head;
                for (let i = 0; i < Math.floor(n / 2); i++) node = node.next;
                return node;
              };
            `,
          },
          correctness: 'The middle node is at 0-based index `⌊n/2⌋`, which is the second middle when `n` is even, and the walk stops exactly there.',
          edgeCases: ['n = 1: zero steps; return the head.', 'n = 2: one step; return the second node.', 'JS needs `Math.floor` for `n / 2`.'],
        },
      ],
    },
    {
      id: 'fast-slow',
      name: 'Fast and Slow Pointers',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Single pass; fast covers the list, slow covers half.' },
      space: { value: 'O(1)', note: 'Two pointers.' },
      strength: 'One pass, no counting: the canonical two-pointer trick.',
      bestFor: 'Interviews; it is a building block for many list problems.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Move `slow` one step and `fast` two steps at a time. When `fast` runs off the end, `slow` has gone half as far: the middle.',
          steps: [
            'Start both `slow` and `fast` at `head`.',
            'While `fast` and `fast.next` exist: `slow = slow.next`, `fast = fast.next.next`.',
            'Return `slow`.',
          ],
          proTip: '**Runner technique.** Pointers moving at different speeds find middles, detect cycles and locate the k-th node from the end, all in one pass.',
          pitfall: 'Using `while fast.next and fast.next.next` here returns the **first** middle for even lengths. That version is useful elsewhere (Reorder List), but not for this problem.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,3,4,5,6]`.',
          columns: ['step', 'slow', 'fast'],
          rows: [
            { note: 'Start.', cells: ['0', '1', '1'] },
            { note: 'slow +1, fast +2.', cells: ['1', '2', '3'], highlight: [1, 2] },
            { note: 'Again.', cells: ['2', '3', '5'], highlight: [1, 2] },
            { note: '`fast` steps past the tail (null): stop. `slow = 4`.', cells: ['3', '4', 'null'], highlight: [1] },
          ],
          pseudocode: code`
            slow ← fast ← head
            while fast and fast.next
                slow ← slow.next
                fast ← fast.next.next
            return slow
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  ListNode* middleNode(ListNode* head) {
                      ListNode *slow = head, *fast = head;
                      while (fast && fast->next) {
                          slow = slow->next;
                          fast = fast->next->next;
                      }
                      return slow;
                  }
              };
            `,
            java: code`
              class Solution {
                  public ListNode middleNode(ListNode head) {
                      ListNode slow = head, fast = head;
                      while (fast != null && fast.next != null) {
                          slow = slow.next;
                          fast = fast.next.next;
                      }
                      return slow;
                  }
              }
            `,
            javascript: code`
              var middleNode = function (head) {
                let slow = head, fast = head;
                while (fast && fast.next) {
                  slow = slow.next;
                  fast = fast.next.next;
                }
                return slow;
              };
            `,
          },
          correctness: 'After `t` rounds, `slow` is at index `t` and `fast` at index `2t`. The loop stops at the first `t` where `2t ≥ n − 1`, which is `t = ⌊n/2⌋` for both parities, the second middle.',
          edgeCases: ['n = 1: the loop never runs.', 'Even `n`: `fast` ends as null.', 'Odd `n`: `fast` ends on the tail.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'fast-slow',
      headline: 'Two speeds, one pass',
      body: 'Fast and slow pointers find the middle without counting. The exact loop condition decides whether you get the first or the second middle, so learn both variants.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for fast/slow', body: 'It is the standard one-pass way to find positions relative to the end.' },
      { kind: 'optimize', title: 'Optimize to a single pass', body: 'Counting first is fine, but the runner avoids the second walk.' },
      { kind: 'avoid', title: 'Avoid storing nodes in an array', body: 'It works, but O(n) memory is unnecessary.' },
      { kind: 'watch', title: 'Watch which middle you return', body: '`fast && fast.next` gives the second middle; `fast.next && fast.next.next` gives the first.' },
    ],
  },
});
