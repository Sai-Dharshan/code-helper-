import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 50,
  slug: 'diameter-of-binary-tree',
  title: 'Diameter of Binary Tree',
  leetcodeNumber: 543,
  leetcodeUrl: leetcodeUrl('diameter-of-binary-tree'),
  difficulty: 'Easy',
  topics: ['tree', 'dfs'],
  primaryTopic: 'tree',

  statement: md`
    The **diameter** of a binary tree is the number of **edges** on the longest path between any two nodes. The path does not have to pass through the root.

    Given the \`root\`, return the diameter.
  `,
  examples: [
    { input: 'root = [1,2,3,4,5]', output: '3', explanation: 'The path 4 → 2 → 1 → 3 (or 5 → 2 → 1 → 3) has 3 edges.' },
    { input: 'root = [1,2]', output: '1' },
  ],
  constraints: ['The tree has between `1` and `10^4` nodes', '`-100 <= Node.val <= 100`'],

  approaches: [
    {
      id: 'height-per-node',
      name: 'Recompute Heights at Every Node',
      time: { value: 'O(n^2)', note: 'Each node recomputes heights of its subtrees (worst case on a chain).' },
      space: { value: 'O(h)', note: 'Recursion depth.' },
      strength: 'Follows the definition: the best path either goes through the root or lives in one subtree.',
      bestFor: 'Explaining the recurrence before optimising it.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The longest path either bends at the root, with length `height(left) + height(right)`, or lies entirely in the left or the right subtree. Take the best of the three.',
          steps: [
            '`height(node)` = number of nodes on the longest downward path (0 for null).',
            'Through the root: `height(root.left) + height(root.right)` edges.',
            'Recurse: `diameter(root.left)` and `diameter(root.right)`.',
            'Return the maximum of the three.',
          ],
          proTip: '**Every path has a highest node where it bends.** Splitting by that top node is the key to all "longest/maximum path in a tree" problems.',
          pitfall: 'Assuming the path passes through the root. In `[1,2,null,3,4,…]` the longest path can sit entirely in the left subtree.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,3,4,5]`.',
          columns: ['node', 'height(left)', 'height(right)', 'through node'],
          rows: [
            { note: 'Leaves contribute 0.', cells: ['4, 5, 3', '0', '0', '0'] },
            { note: 'Bend at 2: 4 → 2 → 5.', cells: ['2', '1', '1', '2'] },
            { note: 'Bend at 1: 4 → 2 → 1 → 3. Maximum **3**.', cells: ['1', '2', '1', '3'], highlight: [3] },
          ],
          pseudocode: code`
            diameter(node):
                if node is null: return 0
                through ← height(node.left) + height(node.right)
                return max(through, diameter(node.left), diameter(node.right))
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
                  int height(TreeNode* node) {
                      return node ? 1 + max(height(node->left), height(node->right)) : 0;
                  }
              public:
                  int diameterOfBinaryTree(TreeNode* root) {
                      if (!root) return 0;
                      int through = height(root->left) + height(root->right);
                      return max({through, diameterOfBinaryTree(root->left), diameterOfBinaryTree(root->right)});
                  }
              };
            `,
            java: code`
              class Solution {
                  public int diameterOfBinaryTree(TreeNode root) {
                      if (root == null) return 0;
                      int through = height(root.left) + height(root.right);
                      return Math.max(through, Math.max(diameterOfBinaryTree(root.left), diameterOfBinaryTree(root.right)));
                  }

                  private int height(TreeNode node) {
                      return node == null ? 0 : 1 + Math.max(height(node.left), height(node.right));
                  }
              }
            `,
            javascript: code`
              var diameterOfBinaryTree = function (root) {
                const height = (node) => (node ? 1 + Math.max(height(node.left), height(node.right)) : 0);
                if (!root) return 0;
                const through = height(root.left) + height(root.right);
                return Math.max(through, diameterOfBinaryTree(root.left), diameterOfBinaryTree(root.right));
              };
            `,
          },
          correctness: 'Any longest path has a unique highest node; its length is the sum of the two child heights at that node. The recursion considers every node as that highest point.',
          edgeCases: ['A single node: 0 edges.', 'A chain: O(n²) height recomputations.', 'Diameter counts edges, which is why the sum of heights (in nodes) works out.'],
        },
      ],
    },
    {
      id: 'single-dfs',
      name: 'One Post-Order Pass',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Each node’s height is computed once.' },
      space: { value: 'O(h)', note: 'Recursion depth.' },
      strength: 'Computes heights bottom-up and updates the answer along the way.',
      bestFor: 'Interviews: the canonical "return one thing, track another" DFS.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'One post-order DFS can do both jobs: **return** the node’s height to its parent, and **update** a global best with `left + right`, the longest path bending here.',
          steps: [
            '`height(node)`: null gives 0.',
            'Compute `left = height(node.left)` and `right = height(node.right)`.',
            'Update `best = max(best, left + right)`.',
            'Return `1 + max(left, right)`. The answer is `best`.',
          ],
          proTip: '**Return what the parent needs, record what the answer needs.** Binary Tree Maximum Path Sum, Longest Univalue Path and balanced-tree checks all use this two-channel DFS.',
          pitfall: 'Returning `left + right` (the path) instead of `1 + max(left, right)` (the height). A path cannot fork twice, so only one branch extends upward.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,3,4,5]` (post-order).',
          columns: ['node', 'left', 'right', 'best', 'returns'],
          rows: [
            { note: 'A leaf.', cells: ['4', '0', '0', '0', '1'] },
            { note: 'A leaf.', cells: ['5', '0', '0', '0', '1'] },
            { note: 'Bend at 2.', cells: ['2', '1', '1', '2', '2'], highlight: [3] },
            { note: 'A leaf.', cells: ['3', '0', '0', '2', '1'] },
            { note: 'Bend at 1: **3**.', cells: ['1', '2', '1', '3', '3'], highlight: [3] },
          ],
          pseudocode: code`
            best ← 0
            height(node):
                if node is null: return 0
                l ← height(node.left);  r ← height(node.right)
                best ← max(best, l + r)
                return 1 + max(l, r)
            height(root);  return best
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
                  int best = 0;
                  int height(TreeNode* node) {
                      if (!node) return 0;
                      int l = height(node->left), r = height(node->right);
                      best = max(best, l + r);
                      return 1 + max(l, r);
                  }
              public:
                  int diameterOfBinaryTree(TreeNode* root) {
                      best = 0;
                      height(root);
                      return best;
                  }
              };
            `,
            java: code`
              class Solution {
                  private int best;

                  public int diameterOfBinaryTree(TreeNode root) {
                      best = 0;
                      height(root);
                      return best;
                  }

                  private int height(TreeNode node) {
                      if (node == null) return 0;
                      int l = height(node.left), r = height(node.right);
                      best = Math.max(best, l + r);
                      return 1 + Math.max(l, r);
                  }
              }
            `,
            javascript: code`
              var diameterOfBinaryTree = function (root) {
                let best = 0;
                const height = (node) => {
                  if (!node) return 0;
                  const l = height(node.left), r = height(node.right);
                  best = Math.max(best, l + r);
                  return 1 + Math.max(l, r);
                };
                height(root);
                return best;
              };
            `,
          },
          correctness: 'Every node is visited once with the true heights of its subtrees, so `left + right` is the longest path whose highest node is that node. The maximum over all nodes is the diameter.',
          edgeCases: ['A single node: `best` stays 0.', 'Reset `best` per call when the solution object is reused (C++/Java fields).', 'A 10⁴-node chain gives 10⁴ recursion levels; switch to an iterative post-order if the stack is limited.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'single-dfs',
      headline: 'Return the height, record the path',
      body: 'One post-order pass returns each subtree’s height to its parent while recording `left + right` as a candidate diameter. It is linear, and the pattern unlocks a whole family of tree-path problems.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for the two-channel DFS', body: 'Return a height, update a global best.' },
      { kind: 'optimize', title: 'Optimize away recomputation', body: 'Computing heights inside the main recursion turns O(n²) into O(n).' },
      { kind: 'avoid', title: 'Avoid assuming the root', body: 'The longest path can live entirely inside one subtree.' },
      { kind: 'watch', title: 'Watch edges versus nodes', body: 'The diameter counts edges: `l + r` with heights counted in nodes gives exactly that.' },
    ],
  },
});
