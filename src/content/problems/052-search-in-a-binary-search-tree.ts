import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 52,
  slug: 'search-in-a-binary-search-tree',
  title: 'Search in a Binary Search Tree',
  leetcodeNumber: 700,
  leetcodeUrl: leetcodeUrl('search-in-a-binary-search-tree'),
  difficulty: 'Easy',
  topics: ['binary-search-tree', 'tree'],
  primaryTopic: 'binary-search-tree',

  statement: md`
    Given the \`root\` of a binary search tree and a value \`val\`, find the node whose value equals \`val\` and return the **subtree rooted at that node**. If there is no such node, return \`null\`.
  `,
  examples: [
    { input: 'root = [4,2,7,1,3], val = 2', output: '[2,1,3]' },
    { input: 'root = [4,2,7,1,3], val = 5', output: '[]' },
  ],
  constraints: ['The tree has between `1` and `5000` nodes', '`1 <= Node.val, val <= 10^7`', '`root` is a valid BST'],

  approaches: [
    {
      id: 'recursive',
      name: 'Recursive Descent',
      time: { value: 'O(h)', note: 'One step down per level.' },
      space: { value: 'O(h)', note: 'Recursion depth.' },
      strength: 'Two lines, mirroring the BST definition.',
      bestFor: 'Readability.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Compare with the root: equal means found; smaller means it can only be in the left subtree; larger means only the right one.',
          steps: ['If `root` is null or `root.val == val`, return `root`.', 'Otherwise recurse into `root.left` if `val < root.val`, else into `root.right`.'],
          proTip: '**A BST is binary search on a tree.** Each comparison discards one whole subtree, so a balanced tree gives O(log n).',
          pitfall: 'Searching both subtrees (O(n)). It ignores the BST ordering entirely.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[4,2,7,1,3]`, `val = 2`.',
          columns: ['node', 'compare', 'go'],
          rows: [
            { note: 'Go left.', cells: ['4', '2 < 4', 'left'] },
            { note: 'Found: return the subtree **[2,1,3]**.', cells: ['2', '2 = 2', 'return'], highlight: [2] },
          ],
          pseudocode: code`
            search(node, val):
                if node is null or node.val = val: return node
                return search(node.left if val < node.val else node.right, val)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  TreeNode* searchBST(TreeNode* root, int val) {
                      if (!root || root->val == val) return root;
                      return searchBST(val < root->val ? root->left : root->right, val);
                  }
              };
            `,
            java: code`
              class Solution {
                  public TreeNode searchBST(TreeNode root, int val) {
                      if (root == null || root.val == val) return root;
                      return searchBST(val < root.val ? root.left : root.right, val);
                  }
              }
            `,
            javascript: code`
              var searchBST = function (root, val) {
                if (!root || root.val === val) return root;
                return searchBST(val < root.val ? root.left : root.right, val);
              };
            `,
          },
          correctness: 'In a BST, every value in the left subtree is smaller and every value in the right subtree is larger, so the target can only be on the side the comparison picks.',
          edgeCases: ['Not found: the search falls off a leaf and returns null.', 'The target at the root returns the whole tree.', 'A skewed tree makes `h = n`.'],
        },
      ],
    },
    {
      id: 'iterative',
      name: 'Iterative Descent',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(h)', note: 'One step down per level.' },
      space: { value: 'O(1)', note: 'A single pointer.' },
      strength: 'The same logic with no call stack.',
      bestFor: 'Interviews and production; safe on deep, skewed trees.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The recursion is tail-recursive, so it becomes a loop: move a pointer left or right until you find the value or fall off.',
          steps: ['Start `node = root`.', 'While `node` is non-null and `node.val != val`, move left or right.', 'Return `node` (found or null).'],
          proTip: '**Tail recursion → loop.** When the recursive call is the last thing a function does, replace it with a pointer update and save the stack.',
          pitfall: 'Writing `while node.val != val` without the null check crashes when the value is absent.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[4,2,7,1,3]`, `val = 5`.',
          columns: ['node', 'compare', 'move'],
          rows: [
            { note: 'Go right.', cells: ['4', '5 > 4', 'right'] },
            { note: '7 has no left child.', cells: ['7', '5 < 7', 'left'] },
            { note: 'Fell off the tree: return **null**.', cells: ['null', '–', 'stop'], highlight: [2] },
          ],
          pseudocode: code`
            node ← root
            while node and node.val ≠ val
                node ← node.left if val < node.val else node.right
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
                  TreeNode* searchBST(TreeNode* root, int val) {
                      TreeNode* node = root;
                      while (node && node->val != val) node = val < node->val ? node->left : node->right;
                      return node;
                  }
              };
            `,
            java: code`
              class Solution {
                  public TreeNode searchBST(TreeNode root, int val) {
                      TreeNode node = root;
                      while (node != null && node.val != val) node = val < node.val ? node.left : node.right;
                      return node;
                  }
              }
            `,
            javascript: code`
              var searchBST = function (root, val) {
                let node = root;
                while (node && node.val !== val) node = val < node.val ? node.left : node.right;
                return node;
              };
            `,
          },
          correctness: 'Same argument as the recursion: each step discards the subtree that cannot contain `val`. The loop ends on the matching node, or on null once the path runs out.',
          edgeCases: ['Returns the node itself, so its subtree comes along.', 'O(1) memory even on a 5000-node chain.', 'Values are unique in a BST, so there is at most one match.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'iterative',
      headline: 'Walk down, one comparison per level',
      body: 'The BST ordering tells you which subtree can hold the value. A simple loop follows that path in O(h) time and O(1) space.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for the BST ordering', body: 'One comparison per level discards a whole subtree.' },
      { kind: 'optimize', title: 'Optimize recursion into a loop', body: 'Tail recursion becomes a pointer walk with O(1) memory.' },
      { kind: 'avoid', title: 'Avoid full traversals', body: 'DFS over both subtrees is O(n) and ignores the ordering.' },
      { kind: 'watch', title: 'Watch null checks', body: 'Check the node before reading `node.val`.' },
    ],
  },
});
