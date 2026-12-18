import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 27,
  slug: 'rotate-list',
  title: 'Rotate List',
  leetcodeNumber: 61,
  leetcodeUrl: leetcodeUrl('rotate-list'),
  difficulty: 'Medium',
  topics: ['linked-list', 'two-pointers'],
  primaryTopic: 'linked-list',

  statement: md`
    Given the \`head\` of a linked list, rotate the list to the **right** by \`k\` places: the last \`k\` nodes move to the front, keeping their order. Return the new head.
  `,
  examples: [
    { input: 'head = [1,2,3,4,5], k = 2', output: '[4,5,1,2,3]' },
    { input: 'head = [0,1,2], k = 4', output: '[2,0,1]', explanation: 'Rotating 3 places brings the list back to the start, so 4 places equals 1.' },
  ],
  constraints: ['The list has between `0` and `500` nodes', '`-100 <= Node.val <= 100`', '`0 <= k <= 2 * 10^9`'],

  approaches: [
    {
      id: 'one-step-at-a-time',
      name: 'Move the Tail to the Front, k mod n Times',
      time: { value: 'O(n^2)', note: 'Up to n−1 single rotations, each walking to the tail.' },
      space: { value: 'O(1)', note: 'A few pointers.' },
      strength: 'Each step is a tiny, obviously correct relinking.',
      bestFor: 'Seeing why reducing `k mod n` matters; a test oracle.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'A single right rotation moves the tail to the front. Do that `k mod n` times; rotating by `n` is the identity, so that is all you ever need.',
          steps: [
            'Count `n`. If `n <= 1`, return the head unchanged.',
            'Repeat `k % n` times: walk to the tail, remembering the node before it.',
            'Detach the tail (`prev.next = null`), point it at `head`, and make it the new `head`.',
          ],
          proTip: '**Reduce cyclic shifts modulo the length.** `k` can be 2·10⁹, but only `k mod n` matters for any rotation of n items.',
          pitfall: 'Looping `k` times without the modulo: two billion iterations times out, even though the answer only needs fewer than 500.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,3,4,5]`, `k = 2`.',
          columns: ['rotation', 'tail moved', 'list'],
          rows: [
            { note: '`k % 5 = 2` rotations are needed.', cells: ['0', '–', '1 2 3 4 5'] },
            { note: 'Move 5 to the front.', cells: ['1', '5', '5 1 2 3 4'], highlight: [2] },
            { note: 'Move 4 to the front. Done.', cells: ['2', '4', '4 5 1 2 3'], highlight: [2] },
          ],
          pseudocode: code`
            n ← length(head);  if n ≤ 1: return head
            repeat k mod n times
                walk to tail, keeping prev
                prev.next ← null;  tail.next ← head;  head ← tail
            return head
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  ListNode* rotateRight(ListNode* head, int k) {
                      if (!head || !head->next) return head;
                      int n = 0;
                      for (ListNode* p = head; p; p = p->next) n++;
                      for (int r = 0; r < k % n; r++) {
                          ListNode *prev = nullptr, *tail = head;
                          while (tail->next) { prev = tail; tail = tail->next; }
                          prev->next = nullptr;
                          tail->next = head;
                          head = tail;
                      }
                      return head;
                  }
              };
            `,
            java: code`
              class Solution {
                  public ListNode rotateRight(ListNode head, int k) {
                      if (head == null || head.next == null) return head;
                      int n = 0;
                      for (ListNode p = head; p != null; p = p.next) n++;
                      for (int r = 0; r < k % n; r++) {
                          ListNode prev = null, tail = head;
                          while (tail.next != null) { prev = tail; tail = tail.next; }
                          prev.next = null;
                          tail.next = head;
                          head = tail;
                      }
                      return head;
                  }
              }
            `,
            javascript: code`
              var rotateRight = function (head, k) {
                if (!head || !head.next) return head;
                let n = 0;
                for (let p = head; p; p = p.next) n++;
                for (let r = 0; r < k % n; r++) {
                  let prev = null, tail = head;
                  while (tail.next) { prev = tail; tail = tail.next; }
                  prev.next = null;
                  tail.next = head;
                  head = tail;
                }
                return head;
              };
            `,
          },
          correctness: 'Each round is one right rotation, and doing `k mod n` of them is the same as doing `k`, because `n` rotations restore the list.',
          edgeCases: ['An empty or single-node list is returned as is.', '`k` a multiple of `n`: zero rounds.', 'Huge `k`: the modulo keeps it fast.'],
        },
      ],
    },
    {
      id: 'close-the-ring',
      name: 'Close the Ring, Cut Once',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'One pass to count and find the tail, one partial walk to the cut.' },
      space: { value: 'O(1)', note: 'A few pointers.' },
      strength: 'Turns the rotation into "pick a new head on a cycle".',
      bestFor: 'Interviews: a single, clean relinking.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Join the tail to the head to make a ring. Rotating right by `k` just means starting the ring at a different node: cut after node `n - k` (1-based).',
          steps: [
            'Walk to the tail, counting `n`. Set `k %= n`; if `k == 0`, return `head`.',
            'Close the ring: `tail.next = head`.',
            'Walk `n - k - 1` steps from `head` to reach the new tail.',
            '`newHead = newTail.next`; cut with `newTail.next = null`; return `newHead`.',
          ],
          proTip: '**Make it circular, then choose a new start.** Rotations of arrays, lists and strings are all "same cycle, different starting point".',
          pitfall: 'Walking `n - k` steps instead of `n - k - 1`. You land on the new **head** instead of the new **tail**, and cut in the wrong place.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,3,4,5]`, `k = 2`.',
          columns: ['step', 'state'],
          rows: [
            { note: 'Count the nodes and find the tail.', cells: ['n, tail, k%n', '5, node 5, 2'] },
            { note: 'Close the ring.', cells: ['ring', '1 2 3 4 5 ↺'], highlight: [1] },
            { note: '`n - k - 1 = 2` steps from 1 reach node 3.', cells: ['new tail', '3'], highlight: [1] },
            { note: 'Cut after 3.', cells: ['result', '4 5 1 2 3'], highlight: [1] },
          ],
          pseudocode: code`
            if head is null or head.next is null: return head
            n ← 1;  tail ← head
            while tail.next: tail ← tail.next;  n++
            k ← k mod n;  if k = 0: return head
            tail.next ← head
            newTail ← head advanced n-k-1 times
            newHead ← newTail.next;  newTail.next ← null
            return newHead
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  ListNode* rotateRight(ListNode* head, int k) {
                      if (!head || !head->next) return head;
                      int n = 1;
                      ListNode* tail = head;
                      while (tail->next) { tail = tail->next; n++; }
                      k %= n;
                      if (k == 0) return head;
                      tail->next = head;
                      ListNode* newTail = head;
                      for (int i = 0; i < n - k - 1; i++) newTail = newTail->next;
                      ListNode* newHead = newTail->next;
                      newTail->next = nullptr;
                      return newHead;
                  }
              };
            `,
            java: code`
              class Solution {
                  public ListNode rotateRight(ListNode head, int k) {
                      if (head == null || head.next == null) return head;
                      int n = 1;
                      ListNode tail = head;
                      while (tail.next != null) { tail = tail.next; n++; }
                      k %= n;
                      if (k == 0) return head;
                      tail.next = head;
                      ListNode newTail = head;
                      for (int i = 0; i < n - k - 1; i++) newTail = newTail.next;
                      ListNode newHead = newTail.next;
                      newTail.next = null;
                      return newHead;
                  }
              }
            `,
            javascript: code`
              var rotateRight = function (head, k) {
                if (!head || !head.next) return head;
                let n = 1, tail = head;
                while (tail.next) { tail = tail.next; n++; }
                k %= n;
                if (k === 0) return head;
                tail.next = head;
                let newTail = head;
                for (let i = 0; i < n - k - 1; i++) newTail = newTail.next;
                const newHead = newTail.next;
                newTail.next = null;
                return newHead;
              };
            `,
          },
          correctness: 'After rotating right by `k`, the old node at position `n − k` (0-based) is first and the node before it is last. Closing the ring keeps the cyclic order, so cutting after position `n − k − 1` yields exactly that list.',
          edgeCases: ['`k % n == 0`: return early, so no cycle is ever left behind.', 'Two nodes with odd `k`: they swap.', 'Count from 1 because you start at the head.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'close-the-ring',
      headline: 'Close the ring, cut once',
      body: 'Count, take `k mod n`, link the tail to the head, and cut in one place. It is O(n) with a single relink, and the ring picture makes it easy to explain.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for the ring', body: 'Rotations are "same cycle, new start".' },
      { kind: 'optimize', title: 'Optimize with k mod n', body: 'Reduce `k` first; it can be 2·10⁹ while `n ≤ 500`.' },
      { kind: 'avoid', title: 'Avoid k separate rotations', body: 'Even with the modulo, one-at-a-time is O(n²).' },
      { kind: 'watch', title: 'Watch the off-by-one', body: 'The new tail is `n − k − 1` steps from the head, not `n − k`.' },
    ],
  },
});
