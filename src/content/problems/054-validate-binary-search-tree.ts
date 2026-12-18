import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 54,
  slug: 'validate-binary-search-tree',
  title: 'Validate Binary Search Tree',
  leetcodeNumber: 98,
  leetcodeUrl: leetcodeUrl('validate-binary-search-tree'),
  difficulty: 'Medium',
  topics: ['binary-search-tree', 'tree', 'dfs'],
  primaryTopic: 'binary-search-tree',

  statement: md`
    Given the \`root\` of a binary tree, decide whether it is a **valid binary search tree**:

    - every value in a node’s **left subtree** is **strictly less** than the node’s value;
    - every value in its **right subtree** is **strictly greater**;
    - both subtrees are themselves valid BSTs.
  `,
  examples: [
    { input: 'root = [2,1,3]', output: 'true' },
    { input: 'root = [5,1,4,null,null,3,6]', output: 'false', explanation: '4 is in the right subtree of 5 but is smaller than 5.' },
  ],
  constraints: ['The tree has between `1` and `10^4` nodes', '`-2^31 <= Node.val <= 2^31 - 1`'],

  approaches: [
    {
      id: 'subtree-extremes',
      name: 'Check Each Node Against Its Subtrees',
      time: { value: 'O(n^2)', note: 'Each node scans its whole subtree (worst case on a chain).' },
      space: { value: 'O(n)', note: 'Collected subtree values.' },
      strength: 'A literal reading of the definition, which makes it a reliable oracle.',
      bestFor: 'Understanding why "compare with children only" is wrong.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The rule is about **entire** subtrees, not just children. So for each node, check the maximum of its left subtree and the minimum of its right subtree, then recurse.',
          steps: [
            'If the left subtree exists, its maximum must be `< node.val`.',
            'If the right subtree exists, its minimum must be `> node.val`.',
            'Recursively validate both subtrees.',
          ],
          proTip: '**Write the definition-following solution first** when a problem has a famous trap. It shows you exactly which shortcut is wrong.',
          pitfall: 'Comparing each node only with its direct children. `[5,4,6,null,null,3,7]` passes that test, but 3 sits in 5’s right subtree.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[5,4,6,null,null,3,7]`.',
          columns: ['node', 'max(left)', 'min(right)', 'ok?'],
          rows: [
            { note: '3 lies in the right subtree but is less than 5: **false**.', cells: ['5', '4', '3', 'no'], highlight: [2, 3] },
          ],
          pseudocode: code`
            valid(node):
                if node is null: return true
                if node.left and max(values(node.left)) ≥ node.val: return false
                if node.right and min(values(node.right)) ≤ node.val: return false
                return valid(node.left) and valid(node.right)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
                  void collect(TreeNode* node, vector<long long>& out) {
                      if (!node) return;
                      collect(node->left, out);
                      out.push_back(node->val);
                      collect(node->right, out);
                  }
              public:
                  bool isValidBST(TreeNode* root) {
                      if (!root) return true;
                      vector<long long> left, right;
                      collect(root->left, left);
                      collect(root->right, right);
                      if (!left.empty() && *max_element(left.begin(), left.end()) >= root->val) return false;
                      if (!right.empty() && *min_element(right.begin(), right.end()) <= root->val) return false;
                      return isValidBST(root->left) && isValidBST(root->right);
                  }
              };
            `,
            java: code`
              class Solution {
                  public boolean isValidBST(TreeNode root) {
                      if (root == null) return true;
                      List<Integer> left = new ArrayList<>(), right = new ArrayList<>();
                      collect(root.left, left);
                      collect(root.right, right);
                      if (!left.isEmpty() && Collections.max(left) >= root.val) return false;
                      if (!right.isEmpty() && Collections.min(right) <= root.val) return false;
                      return isValidBST(root.left) && isValidBST(root.right);
                  }

                  private void collect(TreeNode node, List<Integer> out) {
                      if (node == null) return;
                      collect(node.left, out);
                      out.add(node.val);
                      collect(node.right, out);
                  }
              }
            `,
            javascript: code`
              var isValidBST = function (root) {
                const values = (node) => (node ? [...values(node.left), node.val, ...values(node.right)] : []);
                if (!root) return true;
                const left = values(root.left), right = values(root.right);
                if (left.length && Math.max(...left) >= root.val) return false;
                if (right.length && Math.min(...right) <= root.val) return false;
                return isValidBST(root.left) && isValidBST(root.right);
              };
            `,
          },
          correctness: 'It checks the definition directly at every node: the whole left subtree is smaller, the whole right subtree is larger, and both subtrees recursively satisfy the same rule.',
          edgeCases: ['Equal values are invalid (strict inequalities).', 'Quadratic on skewed trees.', 'Spreading 10⁴ values into `Math.max` can hit JS argument limits.'],
        },
      ],
    },
    {
      id: 'inorder-increasing',
      name: 'In-Order Must Strictly Increase',
      time: { value: 'O(n)', note: 'One traversal.' },
      space: { value: 'O(h)', note: 'The explicit stack.' },
      strength: 'Reduces the problem to "is a sequence strictly increasing?".',
      bestFor: 'When you already have an in-order iterator.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'A tree is a valid BST exactly when its in-order traversal is **strictly increasing**. Traverse in order and compare each value with the previous one.',
          steps: [
            'Iterative in-order traversal with a stack.',
            'Keep `prev`, the last value visited.',
            'If a value is `<= prev`, return `false`.',
            'Finish the traversal and return `true`.',
          ],
          proTip: '**Characterise a structure by a traversal.** "BST ⇔ in-order is sorted" turns a tree property into a one-dimensional check.',
          pitfall: 'Initialising `prev` to `INT_MIN`. A tree containing `-2³¹` then fails wrongly. Use null (or a 64-bit sentinel) for "no previous value".',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[5,1,4,null,null,3,6]`.',
          columns: ['visit', 'prev', 'increasing?'],
          rows: [
            { note: 'The first value.', cells: ['1', '–', 'yes'] },
            { note: '5 > 1.', cells: ['5', '1', 'yes'] },
            { note: '3 < 5: **false**.', cells: ['3', '5', 'no'], highlight: [2] },
          ],
          pseudocode: code`
            prev ← none
            for v in in-order(root)
                if prev ≠ none and v ≤ prev: return false
                prev ← v
            return true
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  bool isValidBST(TreeNode* root) {
                      stack<TreeNode*> st;
                      TreeNode* node = root;
                      bool hasPrev = false;
                      long long prev = 0;
                      while (node || !st.empty()) {
                          while (node) { st.push(node); node = node->left; }
                          node = st.top();
                          st.pop();
                          if (hasPrev && node->val <= prev) return false;
                          prev = node->val;
                          hasPrev = true;
                          node = node->right;
                      }
                      return true;
                  }
              };
            `,
            java: code`
              class Solution {
                  public boolean isValidBST(TreeNode root) {
                      Deque<TreeNode> stack = new ArrayDeque<>();
                      TreeNode node = root;
                      Integer prev = null;
                      while (node != null || !stack.isEmpty()) {
                          while (node != null) { stack.push(node); node = node.left; }
                          node = stack.pop();
                          if (prev != null && node.val <= prev) return false;
                          prev = node.val;
                          node = node.right;
                      }
                      return true;
                  }
              }
            `,
            javascript: code`
              var isValidBST = function (root) {
                const stack = [];
                let node = root, prev = null;
                while (node || stack.length) {
                  while (node) { stack.push(node); node = node.left; }
                  node = stack.pop();
                  if (prev !== null && node.val <= prev) return false;
                  prev = node.val;
                  node = node.right;
                }
                return true;
              };
            `,
          },
          correctness: 'For any binary tree, the in-order sequence is strictly increasing if and only if every node is greater than everything in its left subtree and smaller than everything in its right subtree, which is the BST definition.',
          edgeCases: ['Duplicates fail through `<=`.', 'Extreme values work because `prev` starts as "none".', 'Exits early at the first violation.'],
        },
      ],
    },
    {
      id: 'min-max-bounds',
      name: 'Pass Down (low, high) Bounds',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Each node is checked once.' },
      space: { value: 'O(h)', note: 'Recursion depth.' },
      strength: 'Each node knows the exact open interval it must lie in.',
      bestFor: 'Interviews: the clearest O(n) proof of validity.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Each node must fall inside an open interval `(low, high)` set by its ancestors. Going left tightens `high` to the node’s value; going right tightens `low`.',
          steps: [
            '`valid(node, low, high)`: null is valid.',
            'If `node.val <= low` or `node.val >= high`, return `false`.',
            'Recurse: `valid(node.left, low, node.val)` and `valid(node.right, node.val, high)`.',
            'Start with `(−∞, +∞)`, using null bounds or 64-bit sentinels.',
          ],
          proTip: '**Push constraints down the tree.** When validity depends on ancestors, pass the accumulated constraint as parameters. It replaces repeated subtree scans with O(1) checks.',
          pitfall: 'Using `INT_MIN`/`INT_MAX` as the initial bounds. Nodes holding those exact values are then rejected. Use null, `long`, or ±∞.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[5,4,6,null,null,3,7]`.',
          columns: ['node', 'interval', 'inside?'],
          rows: [
            { note: 'The root may be anything.', cells: ['5', '(−∞, +∞)', 'yes'] },
            { note: 'Left of 5, so below 5.', cells: ['4', '(−∞, 5)', 'yes'] },
            { note: 'Right of 5, so above 5.', cells: ['6', '(5, +∞)', 'yes'] },
            { note: '3 is not greater than 5: **false**.', cells: ['3', '(5, 6)', 'no'], highlight: [2] },
          ],
          pseudocode: code`
            valid(node, low, high):
                if node is null: return true
                if (low ≠ none and node.val ≤ low) or (high ≠ none and node.val ≥ high): return false
                return valid(node.left, low, node.val) and valid(node.right, node.val, high)
            return valid(root, none, none)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
                  bool valid(TreeNode* node, long long low, long long high) {
                      if (!node) return true;
                      if (node->val <= low || node->val >= high) return false;
                      return valid(node->left, low, node->val) && valid(node->right, node->val, high);
                  }
              public:
                  bool isValidBST(TreeNode* root) {
                      return valid(root, LLONG_MIN, LLONG_MAX); // wider than any int value
                  }
              };
            `,
            java: code`
              class Solution {
                  public boolean isValidBST(TreeNode root) {
                      return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);
                  }

                  private boolean valid(TreeNode node, long low, long high) {
                      if (node == null) return true;
                      if (node.val <= low || node.val >= high) return false;
                      return valid(node.left, low, node.val) && valid(node.right, node.val, high);
                  }
              }
            `,
            javascript: code`
              var isValidBST = function (root) {
                const valid = (node, low, high) => {
                  if (!node) return true;
                  if (node.val <= low || node.val >= high) return false;
                  return valid(node.left, low, node.val) && valid(node.right, node.val, high);
                };
                return valid(root, -Infinity, Infinity);
              };
            `,
          },
          correctness: 'By induction from the root: a node’s interval is exactly the set of values its ancestors allow, given which side of each ancestor it lies on. A tree is a BST if and only if every node lies strictly inside its interval.',
          edgeCases: ['Values at `±2³¹` are fine with 64-bit or infinite bounds.', 'Equal values violate the strict inequality.', 'A single node is always valid.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'min-max-bounds',
      headline: 'Carry the allowed range down',
      body: 'Each node must lie in an open interval inherited from its ancestors. Passing `(low, high)` down gives an O(n) check that sidesteps the "compare with children only" trap. The in-order check is an equally strong alternative.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for bounds or in-order', body: 'Both are O(n); pick the one you can explain clearly.' },
      { kind: 'optimize', title: 'Optimize by early exit', body: 'Return `false` at the first violation instead of finishing the traversal.' },
      { kind: 'avoid', title: 'Avoid parent/child-only checks', body: 'The rule covers entire subtrees; grandchildren can break it.' },
      { kind: 'watch', title: 'Watch extreme values', body: 'Do not use `INT_MIN`/`INT_MAX` as sentinels; the tree can contain them.' },
    ],
  },
});
