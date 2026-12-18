import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 31,
  slug: 'linked-list-cycle',
  title: 'Linked List Cycle',
  leetcodeNumber: 141,
  leetcodeUrl: leetcodeUrl('linked-list-cycle'),
  difficulty: 'Easy',
  topics: ['linked-list', 'two-pointers', 'hash-table'],
  primaryTopic: 'linked-list',

  statement: md`
    Given \`head\`, return \`true\` if the linked list contains a **cycle**: some node can be reached again by following \`next\` pointers.

    In the examples, \`pos\` is the index of the node that the tail links back to (\`-1\` for no cycle). \`pos\` is only used to build the input; your function receives only \`head\`. **Follow-up:** can you use O(1) memory?
  `,
  examples: [
    { input: 'head = [3,2,0,-4], pos = 1', output: 'true', explanation: 'The tail links back to the node with value 2.' },
    { input: 'head = [1,2], pos = 0', output: 'true' },
    { input: 'head = [1], pos = -1', output: 'false' },
  ],
  constraints: ['The list has between `0` and `10^4` nodes', '`-10^5 <= Node.val <= 10^5`', '`pos` is `-1` or a valid index'],

  approaches: [
    {
      id: 'hash-set',
      name: 'Remember Visited Nodes',
      time: { value: 'O(n)', note: 'Each node is visited at most once.' },
      space: { value: 'O(n)', note: 'A set of node references.' },
      strength: 'Direct: a cycle means you meet a node twice.',
      bestFor: 'A first answer; it also tells you **which** node starts the cycle.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Walk the list and record every node (by identity) in a set. Seeing a node again proves a cycle; reaching `null` proves there is none.',
          steps: [
            'Start with an empty set `seen`.',
            'For each node: if it is already in `seen`, return `true`; otherwise add it.',
            'If you reach `null`, return `false`.',
          ],
          proTip: '**Hash by identity, not value.** Node values may repeat; the node object (its pointer) is what identifies it.',
          pitfall: 'Storing values instead of nodes: `[1,1,1]` without a cycle would then be reported as cyclic.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[3,2,0,-4]` with the tail linking to node 2.',
          columns: ['visit', 'node', 'already seen?'],
          rows: [
            { note: 'First visit to 3.', cells: ['1', '3', 'no'] },
            { note: 'First visit to 2.', cells: ['2', '2', 'no'] },
            { note: 'First visit to 0.', cells: ['3', '0', 'no'] },
            { note: 'First visit to -4.', cells: ['4', '-4', 'no'] },
            { note: 'The tail leads back to node 2: return **true**.', cells: ['5', '2', 'yes'], highlight: [2] },
          ],
          pseudocode: code`
            seen ← {}
            for node in list
                if node ∈ seen: return true
                seen.add(node)
            return false
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  bool hasCycle(ListNode* head) {
                      unordered_set<ListNode*> seen;
                      for (ListNode* n = head; n; n = n->next) {
                          if (seen.count(n)) return true;
                          seen.insert(n);
                      }
                      return false;
                  }
              };
            `,
            java: code`
              class Solution {
                  public boolean hasCycle(ListNode head) {
                      Set<ListNode> seen = new HashSet<>();
                      for (ListNode n = head; n != null; n = n.next) {
                          if (!seen.add(n)) return true;
                      }
                      return false;
                  }
              }
            `,
            javascript: code`
              var hasCycle = function (head) {
                const seen = new Set();
                for (let n = head; n; n = n.next) {
                  if (seen.has(n)) return true;
                  seen.add(n);
                }
                return false;
              };
            `,
          },
          correctness: 'A list without a cycle visits distinct nodes until `null`. A list with a cycle must re-enter a node it has already visited, and the set detects the first such revisit.',
          edgeCases: ['An empty list: `false`.', 'A single node pointing to itself: `true` on the second visit.', 'Repeated values without a cycle: `false`.'],
        },
      ],
    },
    {
      id: 'floyd',
      name: 'Floyd’s Tortoise and Hare',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'The hare catches the tortoise within one lap of the cycle.' },
      space: { value: 'O(1)', note: 'Two pointers.' },
      strength: 'Answers the O(1)-memory follow-up with the classic algorithm.',
      bestFor: 'Interviews: it is the expected answer.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Move `slow` one step and `fast` two steps. Without a cycle, `fast` hits `null`. With one, both end up circling, and `fast` gains one node per step until it lands on `slow`.',
          steps: [
            'Start both at `head`.',
            'While `fast` and `fast.next` exist: advance `slow` by 1 and `fast` by 2.',
            'If `slow == fast` (same node), return `true`.',
            'If the loop ends, return `false`.',
          ],
          proTip: '**A relative speed of 1 guarantees a meeting.** Inside the cycle the gap shrinks by exactly one node per step, so it cannot jump over 0. The same algorithm can then find the cycle’s start (Linked List Cycle II).',
          pitfall: 'Checking `slow == fast` **before** moving. They both start at `head`, so it returns `true` immediately for every list.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[3,2,0,-4]` with the tail linking to 2.',
          columns: ['step', 'slow', 'fast', 'meet?'],
          rows: [
            { note: 'Start.', cells: ['0', '3', '3', '–'] },
            { note: 'slow +1, fast +2.', cells: ['1', '2', '0', 'no'] },
            { note: '`fast` goes `-4 → 2`.', cells: ['2', '0', '2', 'no'] },
            { note: '`fast` goes `0 → -4`. Same node: **true**.', cells: ['3', '-4', '-4', 'yes'], highlight: [3] },
          ],
          pseudocode: code`
            slow ← fast ← head
            while fast and fast.next
                slow ← slow.next
                fast ← fast.next.next
                if slow = fast: return true
            return false
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  bool hasCycle(ListNode* head) {
                      ListNode *slow = head, *fast = head;
                      while (fast && fast->next) {
                          slow = slow->next;
                          fast = fast->next->next;
                          if (slow == fast) return true;
                      }
                      return false;
                  }
              };
            `,
            java: code`
              class Solution {
                  public boolean hasCycle(ListNode head) {
                      ListNode slow = head, fast = head;
                      while (fast != null && fast.next != null) {
                          slow = slow.next;
                          fast = fast.next.next;
                          if (slow == fast) return true;
                      }
                      return false;
                  }
              }
            `,
            javascript: code`
              var hasCycle = function (head) {
                let slow = head, fast = head;
                while (fast && fast.next) {
                  slow = slow.next;
                  fast = fast.next.next;
                  if (slow === fast) return true;
                }
                return false;
              };
            `,
          },
          correctness: 'Without a cycle, `fast` reaches `null` after about `n/2` steps. With a cycle of length `L`, once both pointers are inside it, the distance from `fast` to `slow` drops by 1 per step modulo `L`, so they meet within `L` steps.',
          edgeCases: ['Empty list: the loop never runs.', 'A self-loop on a single node: they meet after one step.', 'Compare node identity (`==` on references), never values.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'floyd',
      headline: 'Tortoise and hare',
      body: 'Two pointers at different speeds detect a cycle in O(n) time and O(1) space. Mention the hash set as the intuitive starting point, and Floyd’s second phase for finding where the cycle begins.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for fast/slow pointers', body: 'Cycle detection, middle finding and k-th from the end are all runner problems.' },
      { kind: 'optimize', title: 'Optimize memory to O(1)', body: 'Floyd replaces the visited set with a second pointer.' },
      { kind: 'avoid', title: 'Avoid value-based visited sets', body: 'Repeated values are not cycles; track node identity.' },
      { kind: 'watch', title: 'Watch the meeting check', body: 'Move first, then compare; both pointers start at the head.' },
    ],
  },
});
