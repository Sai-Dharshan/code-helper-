import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 24,
  slug: 'reorder-list',
  title: 'Reorder List',
  leetcodeNumber: 143,
  leetcodeUrl: leetcodeUrl('reorder-list'),
  difficulty: 'Medium',
  topics: ['linked-list', 'two-pointers', 'stack', 'recursion'],
  primaryTopic: 'linked-list',

  statement: md`
    Given the head of a singly linked list \`L0 → L1 → … → Ln-1 → Ln\`, reorder it **in place** to

    \`L0 → Ln → L1 → Ln-1 → L2 → Ln-2 → …\`

    Relink the existing nodes; do not change any node’s value.
  `,
  examples: [
    { input: 'head = [1,2,3,4]', output: '[1,4,2,3]' },
    { input: 'head = [1,2,3,4,5]', output: '[1,5,2,4,3]' },
  ],
  constraints: ['The list has between `1` and `5 * 10^4` nodes', '`1 <= Node.val <= 1000`'],

  approaches: [
    {
      id: 'array-two-pointers',
      name: 'Nodes in an Array',
      time: { value: 'O(n)', note: 'One pass to collect, one to relink.' },
      space: { value: 'O(n)', note: 'An array of node references.' },
      strength: 'Random access makes front/back pairing trivial.',
      bestFor: 'A first correct version you can write without pointer gymnastics.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Linked lists lack random access, so copy the node **references** into an array. Then two indexes walking inward produce the order front, back, front, back, ….',
          steps: [
            'Collect every node into `nodes`.',
            'Set `i = 0`, `j = n - 1`. While `i < j`: link `nodes[i] → nodes[j]`, then `i++`.',
            'If `i == j`, stop; otherwise link `nodes[j] → nodes[i]` and `j--`.',
            'Finally set `nodes[i].next = None`, so the last node in the new order ends the list.',
          ],
          proTip: '**Trade memory for random access.** When pointer logic gets hairy, an O(n) array of references is a legitimate first step, and the target for optimising later.',
          pitfall: 'Forgetting the final `next = None`. The old link from the middle node survives and the list loops back on itself.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,3,4,5]` (`nodes` indexed 0–4).',
          columns: ['i', 'j', 'link made', 'chain so far'],
          rows: [
            { note: 'Front to back.', cells: ['0', '4', '1 → 5', '1 5'], highlight: [2] },
            { note: 'Back to the next front.', cells: ['1', '4', '5 → 2', '1 5 2'], highlight: [2] },
            { note: 'Front to back again.', cells: ['1', '3', '2 → 4', '1 5 2 4'], highlight: [2] },
            { note: 'Back to the next front.', cells: ['2', '3', '4 → 3', '1 5 2 4 3'], highlight: [2] },
            { note: '`i == j`: 3 is the new tail, so `3.next = None`.', cells: ['2', '2', '3 → ∅', '1 5 2 4 3'], highlight: [2] },
          ],
          pseudocode: code`
            nodes ← all nodes in order
            i ← 0;  j ← n-1
            while i < j
                nodes[i].next ← nodes[j];  i++
                if i = j: break
                nodes[j].next ← nodes[i];  j--
            nodes[i].next ← null
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  void reorderList(ListNode* head) {
                      vector<ListNode*> nodes;
                      for (ListNode* n = head; n; n = n->next) nodes.push_back(n);
                      int i = 0, j = nodes.size() - 1;
                      while (i < j) {
                          nodes[i]->next = nodes[j];
                          if (++i == j) break;
                          nodes[j]->next = nodes[i];
                          j--;
                      }
                      if (!nodes.empty()) nodes[i]->next = nullptr;
                  }
              };
            `,
            java: code`
              class Solution {
                  public void reorderList(ListNode head) {
                      List<ListNode> nodes = new ArrayList<>();
                      for (ListNode n = head; n != null; n = n.next) nodes.add(n);
                      int i = 0, j = nodes.size() - 1;
                      while (i < j) {
                          nodes.get(i).next = nodes.get(j);
                          if (++i == j) break;
                          nodes.get(j).next = nodes.get(i);
                          j--;
                      }
                      if (!nodes.isEmpty()) nodes.get(i).next = null;
                  }
              }
            `,
            javascript: code`
              var reorderList = function (head) {
                const nodes = [];
                for (let n = head; n; n = n.next) nodes.push(n);
                let i = 0, j = nodes.length - 1;
                while (i < j) {
                  nodes[i].next = nodes[j];
                  if (++i === j) break;
                  nodes[j].next = nodes[i];
                  j--;
                }
                if (nodes.length) nodes[i].next = null;
              };
            `,
          },
          correctness: 'The links follow the index order 0, n−1, 1, n−2, …, which is the required order, and the last node visited, where the indexes meet, is cut off as the tail.',
          edgeCases: ['A single node: no links change; `next` stays null.', 'Two nodes: the order is unchanged.', 'Even and odd lengths both end where `i == j`.'],
        },
      ],
    },
    {
      id: 'stack-weave',
      name: 'Stack the Nodes, Weave from the Back',
      time: { value: 'O(n)', note: 'Push every node, then pop half of them.' },
      space: { value: 'O(n)', note: 'The stack.' },
      strength: 'A stack hands you the tail nodes in exactly the order you need them.',
      bestFor: 'Practising stacks as "reversed iterators".',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Push every node onto a stack, so pops give the list back to front. Walk from the head and slot a popped node after each of the first ⌊n/2⌋ nodes.',
          steps: [
            'Push all nodes onto `stack`.',
            'Repeat `n / 2` times: `last = stack.pop()`; insert `last` between `node` and `node.next`.',
            'Advance `node` to the original `node.next`.',
            'Terminate the list at the node you stop on.',
          ],
          proTip: '**A stack is a reverse iterator.** Whenever you need "the k-th node from the end" over and over, popping from a stack gives it to you in O(1).',
          pitfall: 'Weaving all `n` popped nodes instead of `n / 2`. The second half then gets inserted twice and the list turns into a cycle.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,3,4]` (stack top is 4).',
          columns: ['round', 'node', 'popped', 'list'],
          rows: [
            { note: 'Insert 4 after 1.', cells: ['1', '1', '4', '1 4 2 3 (4)'], highlight: [2] },
            { note: 'Insert 3 after 2.', cells: ['2', '2', '3', '1 4 2 3'], highlight: [2] },
            { note: 'Stop on 3 and set `3.next = None`.', cells: ['end', '3', '–', '1 4 2 3'] },
          ],
          pseudocode: code`
            stack ← all nodes
            node ← head
            repeat len(stack)/2 times
                last ← stack.pop()
                next ← node.next
                node.next ← last;  last.next ← next
                node ← next
            node.next ← null
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  void reorderList(ListNode* head) {
                      stack<ListNode*> st;
                      for (ListNode* n = head; n; n = n->next) st.push(n);
                      int rounds = st.size() / 2;
                      ListNode* node = head;
                      while (rounds--) {
                          ListNode* last = st.top();
                          st.pop();
                          ListNode* next = node->next;
                          node->next = last;
                          last->next = next;
                          node = next;
                      }
                      if (node) node->next = nullptr;
                  }
              };
            `,
            java: code`
              class Solution {
                  public void reorderList(ListNode head) {
                      Deque<ListNode> stack = new ArrayDeque<>();
                      for (ListNode n = head; n != null; n = n.next) stack.push(n);
                      int rounds = stack.size() / 2;
                      ListNode node = head;
                      while (rounds-- > 0) {
                          ListNode last = stack.pop();
                          ListNode next = node.next;
                          node.next = last;
                          last.next = next;
                          node = next;
                      }
                      if (node != null) node.next = null;
                  }
              }
            `,
            javascript: code`
              var reorderList = function (head) {
                const stack = [];
                for (let n = head; n; n = n.next) stack.push(n);
                let rounds = Math.floor(stack.length / 2);
                let node = head;
                while (rounds-- > 0) {
                  const last = stack.pop();
                  const next = node.next;
                  node.next = last;
                  last.next = next;
                  node = next;
                }
                if (node) node.next = null;
              };
            `,
          },
          correctness: 'Round `k` puts the `k`-th node from the end right after the `k`-th node from the start. After `⌊n/2⌋` rounds every back-half node has been placed, and the node where we stop is the new tail.',
          edgeCases: ['n = 1: zero rounds; the head becomes the tail.', 'Odd n: the middle node ends the list.', 'Even n: the last popped node is followed by the node we stop on.'],
        },
      ],
    },
    {
      id: 'reverse-and-merge',
      name: 'Split, Reverse, Merge',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Three linear passes.' },
      space: { value: 'O(1)', note: 'Only a few pointers.' },
      strength: 'O(1) extra space by combining three classic linked-list moves.',
      bestFor: 'Interviews: it tests middle-finding, reversal and merging at once.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The target order interleaves the first half with the **reversed** second half. So find the middle, reverse the back half in place, then zip the two lists.',
          steps: [
            'Find the end of the first half with slow/fast pointers (`fast` moves two steps).',
            'Detach the second half (`slow.next = None`) and reverse it.',
            'Merge alternately: `first → second → first.next → second.next → …`.',
            'Stop when the reversed half runs out.',
          ],
          proTip: '**Compose known primitives.** Find-middle, reverse and merge each take five lines; many "hard" linked-list problems (palindrome list, reorder, k-group reverse) are just two or three of them glued together.',
          pitfall: 'Not cutting the list at the middle (`slow.next = None`). The first half still points into the reversed half and the merge builds a cycle.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,3,4,5]`.',
          columns: ['stage', 'first half', 'second half', 'result'],
          rows: [
            { note: '`slow` stops at 3; cut after it.', cells: ['split', '1 2 3', '4 5', '–'], highlight: [1, 2] },
            { note: 'Reverse the back half in place.', cells: ['reverse', '1 2 3', '5 4', '–'], highlight: [2] },
            { note: 'Alternate the two halves.', cells: ['merge', '–', '–', '1 5 2 4 3'], highlight: [3] },
          ],
          pseudocode: code`
            slow ← fast ← head
            while fast.next and fast.next.next: slow ← slow.next;  fast ← fast.next.next
            second ← reverse(slow.next);  slow.next ← null
            first ← head
            while second
                f, s ← first.next, second.next
                first.next ← second;  second.next ← f
                first, second ← f, s
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  void reorderList(ListNode* head) {
                      if (!head || !head->next) return;
                      ListNode *slow = head, *fast = head;
                      while (fast->next && fast->next->next) {
                          slow = slow->next;
                          fast = fast->next->next;
                      }
                      ListNode *prev = nullptr, *cur = slow->next;
                      slow->next = nullptr;
                      while (cur) {
                          ListNode* next = cur->next;
                          cur->next = prev;
                          prev = cur;
                          cur = next;
                      }
                      ListNode *first = head, *second = prev;
                      while (second) {
                          ListNode *f = first->next, *s = second->next;
                          first->next = second;
                          second->next = f;
                          first = f;
                          second = s;
                      }
                  }
              };
            `,
            java: code`
              class Solution {
                  public void reorderList(ListNode head) {
                      if (head == null || head.next == null) return;
                      ListNode slow = head, fast = head;
                      while (fast.next != null && fast.next.next != null) {
                          slow = slow.next;
                          fast = fast.next.next;
                      }
                      ListNode prev = null, cur = slow.next;
                      slow.next = null;
                      while (cur != null) {
                          ListNode next = cur.next;
                          cur.next = prev;
                          prev = cur;
                          cur = next;
                      }
                      ListNode first = head, second = prev;
                      while (second != null) {
                          ListNode f = first.next, s = second.next;
                          first.next = second;
                          second.next = f;
                          first = f;
                          second = s;
                      }
                  }
              }
            `,
            javascript: code`
              var reorderList = function (head) {
                if (!head || !head.next) return;
                let slow = head, fast = head;
                while (fast.next && fast.next.next) {
                  slow = slow.next;
                  fast = fast.next.next;
                }
                let prev = null, cur = slow.next;
                slow.next = null;
                while (cur) {
                  const next = cur.next;
                  cur.next = prev;
                  prev = cur;
                  cur = next;
                }
                let first = head, second = prev;
                while (second) {
                  const f = first.next, s = second.next;
                  first.next = second;
                  second.next = f;
                  first = f;
                  second = s;
                }
              };
            `,
          },
          correctness: 'The first half holds `L0 … L⌈n/2⌉-1` and the reversed second half holds `Ln, Ln-1, …`. Alternating them gives `L0, Ln, L1, Ln-1, …`. The first half is never shorter, so the merge ends with the first half’s last node, whose `next` is already null from the cut.',
          edgeCases: ['n ≤ 2: return early; nothing changes.', 'With `fast.next && fast.next.next`, `slow` stops at the end of the **first** half.', 'All nodes are reused, so no allocations.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'reverse-and-merge',
      headline: 'Middle, reverse, merge',
      body: 'Three primitives you should know by heart combine into an O(1)-space answer. Mention the array version first if you need a safe starting point, then optimise.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for split–reverse–merge', body: 'It is the canonical O(1)-space pattern for "front and back interleaved" list problems.' },
      { kind: 'optimize', title: 'Optimize away the array', body: 'Reversing the back half gives you back-to-front order without O(n) memory.' },
      { kind: 'avoid', title: 'Avoid creating new nodes', body: 'The problem asks you to relink nodes. Copying values defeats the purpose.' },
      { kind: 'watch', title: 'Watch the cut at the middle', body: 'Forgetting `slow.next = null` leaves a link into the reversed half and creates a cycle.' },
    ],
  },
});
