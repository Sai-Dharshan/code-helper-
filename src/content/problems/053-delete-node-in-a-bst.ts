import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 53,
  slug: 'delete-node-in-a-bst',
  title: 'Delete Node in a BST',
  leetcodeNumber: 450,
  leetcodeUrl: leetcodeUrl('delete-node-in-a-bst'),
  difficulty: 'Medium',
  topics: ['binary-search-tree', 'tree'],
  primaryTopic: 'binary-search-tree',

  statement: md`
    Given the \`root\` of a binary search tree and a \`key\`, delete the node with value \`key\` (if present) and return the root of the resulting tree, which must still be a valid BST.

    Several resulting shapes are valid; any of them is accepted. **Follow-up:** do it in \`O(h)\` time, where \`h\` is the tree’s height.
  `,
  examples: [
    { input: 'root = [5,3,6,2,4,null,7], key = 3', output: '[5,4,6,2,null,null,7]', explanation: '[5,2,6,null,4,null,7] is also valid.' },
    { input: 'root = [5,3,6,2,4,null,7], key = 0', output: '[5,3,6,2,4,null,7]', explanation: 'The key is not in the tree.' },
    { input: 'root = [], key = 0', output: '[]' },
  ],
  constraints: ['The tree has between `0` and `10^4` nodes', 'Node values are unique', '`-10^5 <= Node.val, key <= 10^5`'],

  approaches: [
    {
      id: 'rebuild-from-inorder',
      name: 'Rebuild from the Sorted Values',
      time: { value: 'O(n)', note: 'Collect every value, then rebuild.' },
      space: { value: 'O(n)', note: 'The list of values (and a whole new tree).' },
      strength: 'Cannot get the BST property wrong: the new tree is built from sorted values.',
      bestFor: 'A correctness oracle; it also rebalances the tree.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'A BST is defined by its sorted values. Collect them in order without the key, then rebuild a balanced BST by picking the middle value as the root, recursively.',
          steps: [
            'In-order traversal, skipping `key`, gives a sorted list.',
            '`build(lo, hi)`: the root is `values[mid]`, the left subtree is `build(lo, mid-1)`, the right is `build(mid+1, hi)`.',
            'Return the new root.',
          ],
          proTip: '**Sorted array → balanced BST by taking middles.** The same recursion converts sorted arrays or lists into height-balanced trees.',
          pitfall: 'It answers the question but ignores the O(h) follow-up and throws away the original nodes. Treat it as a reference, not the target.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[5,3,6,2,4,null,7]`, `key = 3`.',
          columns: ['step', 'value'],
          rows: [
            { note: 'In-order traversal without 3.', cells: ['values', '2 4 5 6 7'], highlight: [1] },
            { note: 'Middle 5 becomes the root, and so on recursively.', cells: ['rebuilt', '[5,2,6,null,4,null,7]'], highlight: [1] },
          ],
          pseudocode: code`
            values ← in-order(root) without key
            build(lo, hi):
                if lo > hi: return null
                mid ← (lo+hi)/2
                return Node(values[mid], build(lo, mid-1), build(mid+1, hi))
            return build(0, len(values)-1)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
                  vector<int> values;
                  void collect(TreeNode* node, int key) {
                      if (!node) return;
                      collect(node->left, key);
                      if (node->val != key) values.push_back(node->val);
                      collect(node->right, key);
                  }
                  TreeNode* build(int lo, int hi) {
                      if (lo > hi) return nullptr;
                      int mid = lo + (hi - lo) / 2;
                      return new TreeNode(values[mid], build(lo, mid - 1), build(mid + 1, hi));
                  }
              public:
                  TreeNode* deleteNode(TreeNode* root, int key) {
                      values.clear();
                      collect(root, key);
                      return build(0, (int)values.size() - 1);
                  }
              };
            `,
            java: code`
              class Solution {
                  private final List<Integer> values = new ArrayList<>();

                  public TreeNode deleteNode(TreeNode root, int key) {
                      values.clear();
                      collect(root, key);
                      return build(0, values.size() - 1);
                  }

                  private void collect(TreeNode node, int key) {
                      if (node == null) return;
                      collect(node.left, key);
                      if (node.val != key) values.add(node.val);
                      collect(node.right, key);
                  }

                  private TreeNode build(int lo, int hi) {
                      if (lo > hi) return null;
                      int mid = lo + (hi - lo) / 2;
                      return new TreeNode(values.get(mid), build(lo, mid - 1), build(mid + 1, hi));
                  }
              }
            `,
            javascript: code`
              var deleteNode = function (root, key) {
                const values = [];
                const collect = (node) => {
                  if (!node) return;
                  collect(node.left);
                  if (node.val !== key) values.push(node.val);
                  collect(node.right);
                };
                const build = (lo, hi) => {
                  if (lo > hi) return null;
                  const mid = (lo + hi) >> 1;
                  return new TreeNode(values[mid], build(lo, mid - 1), build(mid + 1, hi));
                };
                collect(root);
                return build(0, values.length - 1);
              };
            `,
          },
          correctness: 'Building from a sorted list puts smaller values left and larger values right at every node, so the result is a BST holding exactly the original values minus the key.',
          edgeCases: ['Key absent: the same values are rebuilt (possibly in a different shape).', 'Empty tree: an empty list gives null.', 'Allocates n new nodes.'],
        },
      ],
    },
    {
      id: 'recursive-successor',
      name: 'Recursive Delete with In-Order Successor',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(h)', note: 'One root-to-node path, plus a walk down to the successor.' },
      space: { value: 'O(h)', note: 'Recursion depth.' },
      strength: 'Touches only one path and keeps all the other nodes as they are.',
      bestFor: 'Interviews: the textbook BST deletion.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Find the node by BST search. Leaves and one-child nodes are easy to splice out. A node with two children takes its **in-order successor’s** value (the smallest value in its right subtree), and then that successor is deleted from the right subtree.',
          steps: [
            'If `key < root.val`, recurse left; if `key > root.val`, recurse right, re-linking the returned subtree.',
            'Found with no left child: return `root.right`. With no right child: return `root.left`.',
            'Two children: walk to the leftmost node of `root.right` (the successor) and copy its value into `root`.',
            'Delete the successor’s value from `root.right` (it has no left child, so that is an easy case). Return `root`.',
          ],
          proTip: '**Reduce the hard case to an easy one.** Swapping in the successor (or predecessor) turns "delete a node with two children" into "delete a node with at most one child".',
          pitfall: 'Forgetting to assign the recursive result back (`root.left = deleteNode(root.left, key)`). The deletion happens in a subtree that is then thrown away.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[5,3,6,2,4,null,7]`, deleting the root `5`.',
          columns: ['step', 'detail', 'tree'],
          rows: [
            { note: 'Found at the root; it has two children.', cells: ['find', '5 has 2 children', '[5,3,6,2,4,null,7]'] },
            { note: 'The leftmost node of the right subtree is 6.', cells: ['successor', '6', '–'], highlight: [1] },
            { note: 'Copy 6 into the root.', cells: ['copy', 'root.val = 6', '[6,3,6,2,4,null,7]'], highlight: [2] },
            { note: 'Delete the old 6 (it has only a right child, 7).', cells: ['delete 6 on the right', 'splice → 7', '[6,3,7,2,4]'], highlight: [2] },
          ],
          pseudocode: code`
            delete(root, key):
                if root is null: return null
                if key < root.val: root.left ← delete(root.left, key)
                else if key > root.val: root.right ← delete(root.right, key)
                else
                    if root.left is null: return root.right
                    if root.right is null: return root.left
                    s ← leftmost(root.right)
                    root.val ← s.val
                    root.right ← delete(root.right, s.val)
                return root
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  TreeNode* deleteNode(TreeNode* root, int key) {
                      if (!root) return nullptr;
                      if (key < root->val) root->left = deleteNode(root->left, key);
                      else if (key > root->val) root->right = deleteNode(root->right, key);
                      else {
                          if (!root->left) return root->right;
                          if (!root->right) return root->left;
                          TreeNode* successor = root->right;
                          while (successor->left) successor = successor->left;
                          root->val = successor->val;
                          root->right = deleteNode(root->right, successor->val);
                      }
                      return root;
                  }
              };
            `,
            java: code`
              class Solution {
                  public TreeNode deleteNode(TreeNode root, int key) {
                      if (root == null) return null;
                      if (key < root.val) root.left = deleteNode(root.left, key);
                      else if (key > root.val) root.right = deleteNode(root.right, key);
                      else {
                          if (root.left == null) return root.right;
                          if (root.right == null) return root.left;
                          TreeNode successor = root.right;
                          while (successor.left != null) successor = successor.left;
                          root.val = successor.val;
                          root.right = deleteNode(root.right, successor.val);
                      }
                      return root;
                  }
              }
            `,
            javascript: code`
              var deleteNode = function (root, key) {
                if (!root) return null;
                if (key < root.val) root.left = deleteNode(root.left, key);
                else if (key > root.val) root.right = deleteNode(root.right, key);
                else {
                  if (!root.left) return root.right;
                  if (!root.right) return root.left;
                  let successor = root.right;
                  while (successor.left) successor = successor.left;
                  root.val = successor.val;
                  root.right = deleteNode(root.right, successor.val);
                }
                return root;
              };
            `,
          },
          correctness: 'Splicing out a node with at most one child keeps the order, because its single subtree already lies within the node’s allowed range. With two children, the successor is the smallest value greater than the node, so it fits that position. Deleting its original copy then hits the easy case.',
          edgeCases: ['Key absent: the search reaches null and nothing changes.', 'Deleting the root returns the new root.', 'The successor never has a left child, so its deletion is the one-child case.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'recursive-successor',
      headline: 'Three cases, one recursion',
      body: 'Leaf, one child or two children: swap in the in-order successor for the last case and recurse. It is O(h) and keeps every other node as it was. Rebuilding from sorted values is a handy oracle, but it rewrites the entire tree.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for the successor swap', body: 'It reduces the two-child case to the easy one-child case.' },
      { kind: 'optimize', title: 'Optimize to O(h)', body: 'Only one root-to-leaf path is touched; avoid whole-tree work.' },
      { kind: 'avoid', title: 'Avoid lost re-links', body: 'Always assign `root.left`/`root.right` from the recursive call.' },
      { kind: 'watch', title: 'Watch multiple valid answers', body: 'Successor and predecessor both work; tests should check BST validity and values, not one exact shape.' },
    ],
  },
});
