import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 28,
  slug: 'copy-list-with-random-pointer',
  title: 'Copy List with Random Pointer',
  leetcodeNumber: 138,
  leetcodeUrl: leetcodeUrl('copy-list-with-random-pointer'),
  difficulty: 'Medium',
  topics: ['linked-list', 'hash-table'],
  primaryTopic: 'linked-list',

  statement: md`
    Each node of a linked list has a \`next\` pointer and a \`random\` pointer, which can point to **any** node in the list or be \`null\`.

    Return a **deep copy**: brand-new nodes with the same values, whose \`next\` and \`random\` pointers point to the corresponding **new** nodes. No pointer in the copy may refer to an original node, and the original list must be left unchanged.

    Lists are written as \`[val, randomIndex]\` pairs, with \`null\` for no random pointer.
  `,
  examples: [
    { input: 'head = [[7,null],[13,0],[11,4],[10,2],[1,0]]', output: '[[7,null],[13,0],[11,4],[10,2],[1,0]]' },
    { input: 'head = [[1,1],[2,1]]', output: '[[1,1],[2,1]]' },
    { input: 'head = [[3,null],[3,0],[3,null]]', output: '[[3,null],[3,0],[3,null]]' },
  ],
  constraints: ['`0 <= n <= 1000`', '`-10^4 <= Node.val <= 10^4`', '`Node.random` is `null` or points to a node in the list'],

  approaches: [
    {
      id: 'hash-map',
      name: 'Old-to-New Hash Map',
      badges: ['TOP PICK'],
      recommended: true,
      time: { value: 'O(n)', note: 'Two passes, with O(1) map operations.' },
      space: { value: 'O(n)', note: 'One map entry per node.' },
      strength: 'Simple and robust: the map answers "what is the copy of X?".',
      bestFor: 'Interviews: the expected first answer.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The difficulty is that a `random` pointer can point **forward** to a node not yet copied. So create every copy first, then wire the pointers through an `original → copy` map.',
          steps: [
            'Pass 1: for each original node, `copy[node] = new Node(node.val)`.',
            'Pass 2: `copy[node].next = copy[node.next]` and `copy[node].random = copy[node.random]`.',
            'Map `null → null` so missing pointers need no special case.',
            'Return `copy[head]`.',
          ],
          proTip: '**Graph cloning = create, then wire.** Copying any structure with arbitrary pointers (Clone Graph, deep-copying object graphs) uses the same two-phase map.',
          pitfall: 'Copying `random` in a single pass while the target does not exist yet. Either a pointer is left null or a second copy of the same node gets created.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[[1,1],[2,1]]` (A = node 0, B = node 1).',
          columns: ['pass', 'node', 'map / wiring'],
          rows: [
            { note: 'Create the copies.', cells: ['1', 'A, B', "A→A', B→B'"], highlight: [2] },
            { note: 'A’s random points forward to B.', cells: ['2', 'A', "A'.next = B', A'.random = B'"], highlight: [2] },
            { note: 'B’s random points to itself.', cells: ['2', 'B', "B'.next = null, B'.random = B'"], highlight: [2] },
          ],
          pseudocode: code`
            copy ← {null: null}
            for node in list: copy[node] ← Node(node.val)
            for node in list
                copy[node].next ← copy[node.next]
                copy[node].random ← copy[node.random]
            return copy[head]
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  Node* copyRandomList(Node* head) {
                      unordered_map<Node*, Node*> copy{{nullptr, nullptr}};
                      for (Node* n = head; n; n = n->next) copy[n] = new Node(n->val);
                      for (Node* n = head; n; n = n->next) {
                          copy[n]->next = copy[n->next];
                          copy[n]->random = copy[n->random];
                      }
                      return copy[head];
                  }
              };
            `,
            java: code`
              class Solution {
                  public Node copyRandomList(Node head) {
                      Map<Node, Node> copy = new HashMap<>();
                      copy.put(null, null);
                      for (Node n = head; n != null; n = n.next) copy.put(n, new Node(n.val));
                      for (Node n = head; n != null; n = n.next) {
                          copy.get(n).next = copy.get(n.next);
                          copy.get(n).random = copy.get(n.random);
                      }
                      return copy.get(head);
                  }
              }
            `,
            javascript: code`
              var copyRandomList = function (head) {
                const copy = new Map([[null, null]]);
                for (let n = head; n; n = n.next) copy.set(n, new _Node(n.val, null, null));
                for (let n = head; n; n = n.next) {
                  copy.get(n).next = copy.get(n.next);
                  copy.get(n).random = copy.get(n.random);
                }
                return copy.get(head);
              };
            `,
          },
          correctness: 'Every original node gets exactly one copy in pass 1. Pass 2 maps each pointer through the same table, so every pointer in the copy lands on the copy of the original target, never on an original.',
          edgeCases: ['An empty list: `copy[null]` is `null`.', 'A node whose random points to itself.', 'Duplicate values are fine: the map is keyed by node identity, not value.'],
        },
      ],
    },
    {
      id: 'interleave',
      name: 'Interleave Copies in the List',
      badges: ['O(1) SPACE'],
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Three linear passes.' },
      space: { value: 'O(1)', note: 'No map: the list itself stores the old→new link.' },
      strength: 'Removes the hash map by putting each copy right after its original.',
      bestFor: 'The O(1)-space follow-up.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Insert each copy right after its original: `A → A\' → B → B\' → …`. Then the copy of any node `X` is simply `X.next`, which replaces the map.',
          steps: [
            'Pass 1: after each node `X`, insert a new node `X\'` with the same value.',
            'Pass 2: `X\'.random = X.random ? X.random.next : null`.',
            'Pass 3: unzip, restoring `X.next = X\'.next` and setting `X\'.next = X\'.next.next`.',
            'Return the first copy, which was `head.next`.',
          ],
          proTip: '**Use the data structure itself as the lookup table.** Interleaving, marking with sign bits and in-place index tricks all trade a hash map for clever placement.',
          pitfall: 'Skipping the unzip, or doing it wrong. The original list must be left **unchanged**, so every original `next` has to be restored exactly.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[[7,null],[13,0]]` (A = 7, B = 13).',
          columns: ['pass', 'list / pointers'],
          rows: [
            { note: 'Weave the copies in.', cells: ['1', "A → A' → B → B'"], highlight: [1] },
            { note: '`B.random = A`, so `B\'.random = A.next = A\'`.', cells: ['2', "A'.random = null, B'.random = A'"], highlight: [1] },
            { note: 'Separate the two lists.', cells: ['3', "A → B   and   A' → B'"], highlight: [1] },
          ],
          pseudocode: code`
            for X in list: insert X' = Node(X.val) after X
            for X in originals: X'.random ← X.random?.next
            for X in originals: X'.next ← X'.next?.next;  X.next ← X.next.next  (unzip)
            return head'
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  Node* copyRandomList(Node* head) {
                      if (!head) return nullptr;
                      for (Node* n = head; n; n = n->next->next) {
                          Node* copy = new Node(n->val);
                          copy->next = n->next;
                          n->next = copy;
                      }
                      for (Node* n = head; n; n = n->next->next)
                          n->next->random = n->random ? n->random->next : nullptr;
                      Node* copyHead = head->next;
                      for (Node* n = head; n; n = n->next) {
                          Node* copy = n->next;
                          n->next = copy->next;
                          copy->next = copy->next ? copy->next->next : nullptr;
                      }
                      return copyHead;
                  }
              };
            `,
            java: code`
              class Solution {
                  public Node copyRandomList(Node head) {
                      if (head == null) return null;
                      for (Node n = head; n != null; n = n.next.next) {
                          Node copy = new Node(n.val);
                          copy.next = n.next;
                          n.next = copy;
                      }
                      for (Node n = head; n != null; n = n.next.next)
                          n.next.random = n.random != null ? n.random.next : null;
                      Node copyHead = head.next;
                      for (Node n = head; n != null; n = n.next) {
                          Node copy = n.next;
                          n.next = copy.next;
                          copy.next = copy.next != null ? copy.next.next : null;
                      }
                      return copyHead;
                  }
              }
            `,
            javascript: code`
              var copyRandomList = function (head) {
                if (!head) return null;
                for (let n = head; n; n = n.next.next) n.next = new _Node(n.val, n.next, null);
                for (let n = head; n; n = n.next.next) n.next.random = n.random ? n.random.next : null;
                const copyHead = head.next;
                for (let n = head; n; n = n.next) {
                  const copy = n.next;
                  n.next = copy.next;
                  copy.next = copy.next ? copy.next.next : null;
                }
                return copyHead;
              };
            `,
          },
          correctness: 'After pass 1, `X.next` is `X\'` for every original `X`, so `X.random.next` is the copy of `X.random`, which is exactly what pass 2 assigns. Pass 3 restores every original `next` and links the copies to each other.',
          edgeCases: ['An empty list returns null right away.', 'The last copy’s `next` must become null during the unzip.', 'Random pointers to self or to the tail work unchanged.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'hash-map',
      headline: 'Map originals to copies',
      body: 'Create every copy first, then wire `next` and `random` through the map. It is clear and O(n). The interleaving trick is the classic O(1)-space follow-up.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for create-then-wire', body: 'Two passes with a map handle forward-pointing random links without special cases.' },
      { kind: 'optimize', title: 'Optimize by interleaving', body: 'Putting `X\'` right after `X` makes `X.next` the lookup, so no map is needed.' },
      { kind: 'avoid', title: 'Avoid keying by value', body: 'Values repeat (`[[3,null],[3,0],[3,null]]`); key by node identity.' },
      { kind: 'watch', title: 'Watch the original list', body: 'The interleave method must restore every original `next` pointer.' },
    ],
  },
});
