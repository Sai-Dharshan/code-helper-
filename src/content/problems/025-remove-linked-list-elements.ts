import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 25,
  slug: 'remove-linked-list-elements',
  title: 'Remove Linked List Elements',
  leetcodeNumber: 203,
  leetcodeUrl: leetcodeUrl('remove-linked-list-elements'),
  difficulty: 'Easy',
  topics: ['linked-list', 'recursion'],
  primaryTopic: 'linked-list',

  statement: md`
    Given the \`head\` of a linked list and an integer \`val\`, remove **every** node whose value equals \`val\`, and return the new head.
  `,
  examples: [
    { input: 'head = [1,2,6,3,4,5,6], val = 6', output: '[1,2,3,4,5]' },
    { input: 'head = [], val = 1', output: '[]' },
    { input: 'head = [7,7,7,7], val = 7', output: '[]', explanation: 'Every node is removed, including the head.' },
  ],
  constraints: ['The list has between `0` and `10^4` nodes', '`1 <= Node.val <= 50`', '`0 <= val <= 50`'],

  approaches: [
    {
      id: 'dummy-head',
      name: 'Dummy Head',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'One pass.' },
      space: { value: 'O(1)', note: 'One extra node and one pointer.' },
      strength: 'One uniform rule for every node, including the head.',
      bestFor: 'Interviews and any list deletion.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Put a dummy node in front of the head so that **every** real node has a predecessor. Then deleting the head is no different from deleting any other node.',
          steps: [
            'Create `dummy` with `dummy.next = head`, and set `prev = dummy`.',
            'While `prev.next` exists: if `prev.next.val == val`, unlink it (`prev.next = prev.next.next`).',
            'Otherwise advance `prev`.',
            'Return `dummy.next`.',
          ],
          proTip: '**Dummy (sentinel) nodes remove head special-cases.** Merge Lists, Partition List and Remove N-th From End all become simpler with one.',
          pitfall: 'Advancing `prev` right after a deletion. With consecutive matches (`2 → 2`), the second one is skipped and survives.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,2,3]` with `val = 2`.',
          columns: ['prev', 'prev.next', 'action', 'list'],
          rows: [
            { note: 'Keep 1 and move on.', cells: ['dummy', '1', 'advance', '1 2 2 3'] },
            { note: 'Unlink the first 2; stay at 1.', cells: ['1', '2', 'unlink', '1 2 3'], highlight: [2] },
            { note: 'Unlink the second 2; stay at 1.', cells: ['1', '2', 'unlink', '1 3'], highlight: [2] },
            { note: 'Keep 3. Done: **[1,3]**.', cells: ['1', '3', 'advance', '1 3'] },
          ],
          pseudocode: code`
            dummy.next ← head;  prev ← dummy
            while prev.next
                if prev.next.val = val: prev.next ← prev.next.next
                else: prev ← prev.next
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
                  ListNode* removeElements(ListNode* head, int val) {
                      ListNode dummy(0, head);
                      ListNode* prev = &dummy;
                      while (prev->next) {
                          if (prev->next->val == val) {
                              ListNode* doomed = prev->next;
                              prev->next = doomed->next;
                              delete doomed; // optional: free removed nodes in C++
                          } else {
                              prev = prev->next;
                          }
                      }
                      return dummy.next;
                  }
              };
            `,
            java: code`
              class Solution {
                  public ListNode removeElements(ListNode head, int val) {
                      ListNode dummy = new ListNode(0, head);
                      ListNode prev = dummy;
                      while (prev.next != null) {
                          if (prev.next.val == val) prev.next = prev.next.next;
                          else prev = prev.next;
                      }
                      return dummy.next;
                  }
              }
            `,
            javascript: code`
              var removeElements = function (head, val) {
                const dummy = new ListNode(0, head);
                let prev = dummy;
                while (prev.next) {
                  if (prev.next.val === val) prev.next = prev.next.next;
                  else prev = prev.next;
                }
                return dummy.next;
              };
            `,
          },
          correctness: 'Invariant: every node up to and including `prev` is kept and has a value other than `val`. Each step either removes a matching `prev.next` or confirms it and advances, so when the loop ends every remaining node is valid.',
          edgeCases: ['An empty list returns `null`.', 'All nodes match: `dummy.next` becomes `null`.', 'Matches at the head and tail are handled by the same rule.'],
        },
      ],
    },
    {
      id: 'recursion',
      name: 'Recursive Filter',
      time: { value: 'O(n)', note: 'One call per node.' },
      space: { value: 'O(n)', note: 'The call stack, n frames deep.' },
      strength: 'Three lines; reads as "clean the rest, then decide about me".',
      bestFor: 'Practising recursion on lists; risky for very long lists.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Clean the tail first, then decide whether the current node stays: return it (pointing at the cleaned tail) or return the cleaned tail itself.',
          steps: [
            'Base case: an empty list stays empty.',
            '`head.next = removeElements(head.next, val)`.',
            'Return `head.next` if `head.val == val`, else `head`.',
          ],
          proTip: '**Trust the recursive call.** Assume it already returns a correct cleaned list; then you only need to handle one node. The same mindset solves Merge Two Lists and Swap Pairs.',
          pitfall: 'Stack depth: `10^4` nodes means `10^4` frames, which can overflow default stacks (Python’s limit is about 1000). Prefer the iterative version in production.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[6,1,6]` with `val = 6`, unwinding from the tail.',
          columns: ['call on', 'cleaned rest', 'keep head?', 'returns'],
          rows: [
            { note: 'Base case.', cells: ['∅', '–', '–', '∅'] },
            { note: 'The last 6 is removed.', cells: ['6', '∅', 'no', '∅'], highlight: [3] },
            { note: '1 stays.', cells: ['1 → 6', '∅', 'yes', '1'], highlight: [3] },
            { note: 'The first 6 is removed. Result **[1]**.', cells: ['6 → 1 → 6', '1', 'no', '1'], highlight: [3] },
          ],
          pseudocode: code`
            remove(head):
                if head is null: return null
                head.next ← remove(head.next)
                return head.next if head.val = val else head
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  ListNode* removeElements(ListNode* head, int val) {
                      if (!head) return nullptr;
                      head->next = removeElements(head->next, val);
                      return head->val == val ? head->next : head;
                  }
              };
            `,
            java: code`
              class Solution {
                  public ListNode removeElements(ListNode head, int val) {
                      if (head == null) return null;
                      head.next = removeElements(head.next, val);
                      return head.val == val ? head.next : head;
                  }
              }
            `,
            javascript: code`
              var removeElements = function (head, val) {
                if (!head) return null;
                head.next = removeElements(head.next, val);
                return head.val === val ? head.next : head;
              };
            `,
          },
          correctness: 'By induction on the list length: the recursive call returns the correctly filtered tail, and the current node is then either kept in front of it or dropped.',
          edgeCases: ['Empty input hits the base case immediately.', 'Deep recursion can overflow the stack on long lists.', 'Removed nodes are unlinked but not freed in C++ (fine for LeetCode).'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'dummy-head',
      headline: 'A dummy node makes the head ordinary',
      body: 'With a sentinel in front, one loop handles every case, including removing the head or every node. The recursive version is elegant but uses O(n) stack.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for a dummy head', body: 'Any time the head might change, start from a sentinel.' },
      { kind: 'optimize', title: 'Optimize stack usage', body: 'Iterate instead of recursing for long lists: O(1) versus O(n) memory.' },
      { kind: 'avoid', title: 'Avoid advancing after a delete', body: 'Stay on `prev` so a run of matching nodes is removed completely.' },
      { kind: 'watch', title: 'Watch all-match lists', body: '`[7,7,7]` with `val = 7` must return an empty list.' },
    ],
  },
});
