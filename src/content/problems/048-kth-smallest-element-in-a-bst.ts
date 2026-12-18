import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 48,
  slug: 'kth-smallest-element-in-a-bst',
  title: 'Kth Smallest Element in a BST',
  leetcodeNumber: 230,
  leetcodeUrl: leetcodeUrl('kth-smallest-element-in-a-bst'),
  difficulty: 'Medium',
  topics: ['binary-search-tree', 'tree', 'dfs'],
  primaryTopic: 'binary-search-tree',

  statement: md`
    Given the \`root\` of a binary search tree and an integer \`k\`, return the \`k\`-th smallest value in the tree, counting from 1.

    **Follow-up:** if the tree is modified often and you need the k-th smallest frequently, how would you optimise?
  `,
  examples: [
    { input: 'root = [3,1,4,null,2], k = 1', output: '1' },
    { input: 'root = [5,3,6,2,4,null,null,1], k = 3', output: '3' },
  ],
  constraints: ['The tree has `n` nodes, `1 <= k <= n <= 10^4`', '`0 <= Node.val <= 10^4`'],

  approaches: [
    {
      id: 'inorder-list',
      name: 'In-Order into a List',
      time: { value: 'O(n)', note: 'Visit every node.' },
      space: { value: 'O(n)', note: 'The list of values.' },
      strength: 'Uses the core BST fact directly: in-order traversal is sorted.',
      bestFor: 'A first answer; also handy if you will ask for many different k.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'An in-order traversal (left, node, right) of a BST visits values in ascending order. Collect them and take index `k − 1`.',
          steps: ['Run a recursive in-order traversal, appending each value.', 'Return `values[k - 1]`.'],
          proTip: '**In-order = sorted for BSTs.** Validate BST, kth smallest, convert to a sorted list and BST iterators all start from this fact.',
          pitfall: 'Using pre-order or level order. Only in-order gives sorted output.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 2 with `k = 3`.',
          columns: ['step', 'value'],
          rows: [
            { note: 'In-order traversal.', cells: ['values', '1 2 3 4 5 6'], highlight: [1] },
            { note: 'Index `k − 1 = 2`.', cells: ['answer', '3'], highlight: [1] },
          ],
          pseudocode: code`
            values ← in-order(root)
            return values[k-1]
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
                  void inorder(TreeNode* node, vector<int>& values) {
                      if (!node) return;
                      inorder(node->left, values);
                      values.push_back(node->val);
                      inorder(node->right, values);
                  }
              public:
                  int kthSmallest(TreeNode* root, int k) {
                      vector<int> values;
                      inorder(root, values);
                      return values[k - 1];
                  }
              };
            `,
            java: code`
              class Solution {
                  public int kthSmallest(TreeNode root, int k) {
                      List<Integer> values = new ArrayList<>();
                      inorder(root, values);
                      return values.get(k - 1);
                  }

                  private void inorder(TreeNode node, List<Integer> values) {
                      if (node == null) return;
                      inorder(node.left, values);
                      values.add(node.val);
                      inorder(node.right, values);
                  }
              }
            `,
            javascript: code`
              var kthSmallest = function (root, k) {
                const values = [];
                const inorder = (node) => {
                  if (!node) return;
                  inorder(node.left);
                  values.push(node.val);
                  inorder(node.right);
                };
                inorder(root);
                return values[k - 1];
              };
            `,
          },
          correctness: 'The BST property puts every left-subtree value below the node and every right-subtree value above it, so the in-order sequence is sorted and its `(k−1)`-th entry is the k-th smallest.',
          edgeCases: ['`k = 1` is the leftmost node.', '`k = n` is the rightmost node.', 'Deep, skewed trees make recursion deep: up to `10^4` frames.'],
        },
      ],
    },
    {
      id: 'iterative-early-stop',
      name: 'Iterative In-Order, Stop at k',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(h + k)', note: 'Descend the left spine, then visit k nodes.' },
      space: { value: 'O(h)', note: 'The explicit stack holds one path.' },
      strength: 'Stops as soon as the answer is known, and has no recursion limits.',
      bestFor: 'Interviews: it shows you know the iterative traversal.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Run the in-order traversal with an explicit stack and count the nodes as you pop them. The k-th pop is the answer, so there is no need to visit the rest.',
          steps: [
            'Push the left spine: while `node`, push it and go `node.left`.',
            'Pop a node and decrement `k`; if `k == 0`, return its value.',
            'Continue with `node = node.right`.',
          ],
          proTip: '**Iterators beat full traversals.** Stack-based in-order is the BST iterator pattern: `next()` costs O(1) amortised and memory is O(h). It also answers the follow-up, together with storing subtree sizes in each node for O(h) queries on a changing tree.',
          pitfall: 'Decrementing `k` when pushing instead of when popping. Pushing happens in reverse (root first), so the count comes out wrong.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 2 with `k = 3`.',
          columns: ['action', 'stack', 'popped', 'k left'],
          rows: [
            { note: 'Push the left spine 5 → 3 → 2 → 1.', cells: ['push spine', '5 3 2 1', '–', '3'] },
            { note: 'The smallest value.', cells: ['pop', '5 3 2', '1', '2'], highlight: [2, 3] },
            { note: 'Next in order.', cells: ['pop', '5 3', '2', '1'], highlight: [2, 3] },
            { note: '`k` hits 0: return **3**.', cells: ['pop', '5', '3', '0'], highlight: [2, 3] },
          ],
          pseudocode: code`
            stack ← [];  node ← root
            loop
                while node: push node;  node ← node.left
                node ← pop();  k ← k - 1
                if k = 0: return node.val
                node ← node.right
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int kthSmallest(TreeNode* root, int k) {
                      stack<TreeNode*> st;
                      TreeNode* node = root;
                      while (true) {
                          while (node) { st.push(node); node = node->left; }
                          node = st.top();
                          st.pop();
                          if (--k == 0) return node->val;
                          node = node->right;
                      }
                  }
              };
            `,
            java: code`
              class Solution {
                  public int kthSmallest(TreeNode root, int k) {
                      Deque<TreeNode> stack = new ArrayDeque<>();
                      TreeNode node = root;
                      while (true) {
                          while (node != null) { stack.push(node); node = node.left; }
                          node = stack.pop();
                          if (--k == 0) return node.val;
                          node = node.right;
                      }
                  }
              }
            `,
            javascript: code`
              var kthSmallest = function (root, k) {
                const stack = [];
                let node = root;
                while (true) {
                  while (node) { stack.push(node); node = node.left; }
                  node = stack.pop();
                  if (--k === 0) return node.val;
                  node = node.right;
                }
              };
            `,
          },
          correctness: 'The stack-driven loop pops nodes in exactly in-order (ascending) order, so the k-th pop is the k-th smallest value. `k ≤ n` guarantees it happens before the stack empties.',
          edgeCases: ['`k = 1`: the first pop after the left spine.', 'A right-skewed tree: the stack never holds more than one node.', 'No recursion, so no stack overflow on deep trees.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'iterative-early-stop',
      headline: 'In-order, but stop at k',
      body: 'In-order traversal is sorted for a BST, and the iterative version can stop after k pops. For the follow-up, store subtree sizes in each node to answer in O(h) even as the tree changes.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for in-order traversal', body: 'It is the defining "sorted view" of a BST.' },
      { kind: 'optimize', title: 'Optimize with early exit', body: 'Visit only `h + k` nodes instead of the whole tree.' },
      { kind: 'avoid', title: 'Avoid sorting collected values', body: 'In-order already produces them sorted, so an extra sort is wasted O(n log n).' },
      { kind: 'watch', title: 'Watch 1-based k', body: 'The k-th smallest is index `k − 1` in a 0-based list.' },
    ],
  },
});
