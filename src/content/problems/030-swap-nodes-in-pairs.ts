import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 30,
  slug: 'swap-nodes-in-pairs',
  title: 'Swap Nodes in Pairs',
  leetcodeNumber: 24,
  leetcodeUrl: leetcodeUrl('swap-nodes-in-pairs'),
  difficulty: 'Medium',
  topics: ['linked-list', 'recursion'],
  primaryTopic: 'linked-list',

  statement: md`
    Given a linked list, swap every two adjacent nodes and return the new head. Swap the **nodes themselves** by relinking them; do not just swap their values. If the list has an odd number of nodes, the last one stays where it is.
  `,
  examples: [
    { input: 'head = [1,2,3,4]', output: '[2,1,4,3]' },
    { input: 'head = []', output: '[]' },
    { input: 'head = [1]', output: '[1]' },
    { input: 'head = [1,2,3]', output: '[2,1,3]' },
  ],
  constraints: ['The list has between `0` and `100` nodes', '`0 <= Node.val <= 100`'],

  approaches: [
    {
      id: 'recursion',
      name: 'Recursive Pair Swap',
      time: { value: 'O(n)', note: 'One call per pair.' },
      space: { value: 'O(n)', note: 'Recursion depth n/2.' },
      strength: 'Three lines: swap the first pair, recurse on the rest.',
      bestFor: 'Seeing the problem’s self-similar structure.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Swap the first two nodes and attach the already-swapped rest of the list after them.',
          steps: [
            'Base case: fewer than two nodes, so return `head` unchanged.',
            'Let `second = head.next`.',
            '`head.next = swapPairs(second.next)`: the old first node now points to the swapped remainder.',
            '`second.next = head`; return `second` as the new head.',
          ],
          proTip: '**Peel off a constant-size chunk, recurse on the rest.** Reverse in k-Groups, Merge Two Lists and many tree problems share this shape.',
          pitfall: 'Setting `second.next = head` **before** saving `second.next`. The rest of the list is then lost.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,3,4]`, unwinding from the deepest call.',
          columns: ['call on', 'swapped rest', 'returns'],
          rows: [
            { note: 'Base case: no nodes left.', cells: ['∅', '–', '∅'] },
            { note: '`3.next = ∅`, `4.next = 3`.', cells: ['3 4', '∅', '4 3'], highlight: [2] },
            { note: '`1.next = 4 3`, `2.next = 1`.', cells: ['1 2 3 4', '4 3', '2 1 4 3'], highlight: [2] },
          ],
          pseudocode: code`
            swap(head):
                if head is null or head.next is null: return head
                second ← head.next
                head.next ← swap(second.next)
                second.next ← head
                return second
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  ListNode* swapPairs(ListNode* head) {
                      if (!head || !head->next) return head;
                      ListNode* second = head->next;
                      head->next = swapPairs(second->next);
                      second->next = head;
                      return second;
                  }
              };
            `,
            java: code`
              class Solution {
                  public ListNode swapPairs(ListNode head) {
                      if (head == null || head.next == null) return head;
                      ListNode second = head.next;
                      head.next = swapPairs(second.next);
                      second.next = head;
                      return second;
                  }
              }
            `,
            javascript: code`
              var swapPairs = function (head) {
                if (!head || !head.next) return head;
                const second = head.next;
                head.next = swapPairs(second.next);
                second.next = head;
                return second;
              };
            `,
          },
          correctness: 'By induction: the recursive call returns the correctly swapped list after the first pair. Putting `second` first and `head` second, followed by that list, swaps the first pair too.',
          edgeCases: ['Empty and single-node lists hit the base case.', 'Odd length: the last node is returned unchanged by the base case.', 'At most 50 levels deep here, which is safe.'],
        },
      ],
    },
    {
      id: 'iterative-dummy',
      name: 'Iterative with a Dummy Head',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'One pass, three relinks per pair.' },
      space: { value: 'O(1)', note: 'A dummy node and a few pointers.' },
      strength: 'Constant space and an explicit, checkable three-step relink.',
      bestFor: 'Interviews: precise pointer manipulation.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Keep `prev` just before the next pair `first → second`. Three pointer updates swap the pair, then `prev` jumps to `first`, which is now the pair’s tail.',
          steps: [
            'Start from `dummy → head` with `prev = dummy`.',
            'While `prev.next` and `prev.next.next` exist: `first = prev.next`, `second = first.next`.',
            '`first.next = second.next`, then `second.next = first`, then `prev.next = second`.',
            'Set `prev = first`; return `dummy.next`.',
          ],
          proTip: '**Draw the boxes and number the arrows.** For pointer surgery, write each assignment in an order where nothing you still need is overwritten. The order here is "outer link, inner link, incoming link".',
          pitfall: 'Forgetting `prev.next = second`. The previous pair keeps pointing at `first`, and `second` drops out of the list.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,3,4]`.',
          columns: ['prev', 'first', 'second', 'list after'],
          rows: [
            { note: 'Swap the first pair.', cells: ['dummy', '1', '2', '2 1 3 4'], highlight: [3] },
            { note: '`prev` moves to 1; swap the next pair.', cells: ['1', '3', '4', '2 1 4 3'], highlight: [3] },
            { note: 'No full pair left after 3. Done.', cells: ['3', '–', '–', '2 1 4 3'] },
          ],
          pseudocode: code`
            dummy.next ← head;  prev ← dummy
            while prev.next and prev.next.next
                first ← prev.next;  second ← first.next
                first.next ← second.next
                second.next ← first
                prev.next ← second
                prev ← first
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
                  ListNode* swapPairs(ListNode* head) {
                      ListNode dummy(0, head);
                      ListNode* prev = &dummy;
                      while (prev->next && prev->next->next) {
                          ListNode* first = prev->next;
                          ListNode* second = first->next;
                          first->next = second->next;
                          second->next = first;
                          prev->next = second;
                          prev = first;
                      }
                      return dummy.next;
                  }
              };
            `,
            java: code`
              class Solution {
                  public ListNode swapPairs(ListNode head) {
                      ListNode dummy = new ListNode(0, head);
                      ListNode prev = dummy;
                      while (prev.next != null && prev.next.next != null) {
                          ListNode first = prev.next;
                          ListNode second = first.next;
                          first.next = second.next;
                          second.next = first;
                          prev.next = second;
                          prev = first;
                      }
                      return dummy.next;
                  }
              }
            `,
            javascript: code`
              var swapPairs = function (head) {
                const dummy = new ListNode(0, head);
                let prev = dummy;
                while (prev.next && prev.next.next) {
                  const first = prev.next;
                  const second = first.next;
                  first.next = second.next;
                  second.next = first;
                  prev.next = second;
                  prev = first;
                }
                return dummy.next;
              };
            `,
          },
          correctness: 'Each iteration turns `prev → first → second → rest` into `prev → second → first → rest` without losing `rest`, then moves `prev` to the end of the swapped pair. Pairs are processed left to right until fewer than two nodes remain.',
          edgeCases: ['Empty list: the loop never runs, so `dummy.next` is null.', 'Odd length: the last node stays attached through `first.next = second.next`.', 'The dummy handles the change of head.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'iterative-dummy',
      headline: 'Three relinks per pair',
      body: 'A dummy head plus a fixed three-assignment swap gives O(1) space and precise pointer handling, which is what interviewers want to see. The recursive version is a lovely two-line explanation.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for a dummy head', body: 'The head changes, so start from a sentinel.' },
      { kind: 'optimize', title: 'Optimize stack to O(1)', body: 'Iterate instead of recursing to drop the O(n) call stack.' },
      { kind: 'avoid', title: 'Avoid swapping values', body: 'The problem forbids it, and it would not work for real payloads anyway.' },
      { kind: 'watch', title: 'Watch assignment order', body: 'Save `second.next` (via `first.next`) before pointing `second` back at `first`.' },
    ],
  },
});
