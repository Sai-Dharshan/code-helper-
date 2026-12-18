import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 55,
  slug: 'binary-tree-inorder-traversal',
  title: 'Binary Tree Inorder Traversal',
  leetcodeNumber: 94,
  leetcodeUrl: leetcodeUrl('binary-tree-inorder-traversal'),
  difficulty: 'Easy',
  topics: ['tree', 'dfs', 'stack'],
  primaryTopic: 'tree',

  statement: md`
    Given the \`root\` of a binary tree, return its node values in **in-order**: the left subtree, then the node, then the right subtree.

    **Follow-up:** the recursive solution is trivial; can you do it iteratively?
  `,
  examples: [
    { input: 'root = [1,null,2,3]', output: '[1,3,2]' },
    { input: 'root = [1,2,3,4,5,null,8,null,null,6,7,9]', output: '[4,2,6,5,7,1,3,9,8]' },
    { input: 'root = []', output: '[]' },
    { input: 'root = [1]', output: '[1]' },
  ],
  constraints: ['The tree has between `0` and `100` nodes', '`-100 <= Node.val <= 100`'],

  approaches: [
    {
      id: 'recursive',
      name: 'Recursive',
      time: { value: 'O(n)', note: 'Each node is visited once.' },
      space: { value: 'O(h)', note: 'Recursion depth.' },
      strength: 'Three lines that mirror the definition.',
      bestFor: 'Readability, and as a reference for the iterative versions.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The definition is recursive, so the code can be too: visit left, record the node, visit right.',
          steps: ['`visit(node)`: if null, return.', '`visit(node.left)`, append `node.val`, `visit(node.right)`.'],
          proTip: '**Pre-, in- and post-order differ only in where you "record".** Moving one line before, between or after the recursive calls switches between them.',
          pitfall: 'Returning new lists at each level and concatenating them makes it O(n²) on skewed trees. Append to one shared list instead.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,null,2,3]`.',
          columns: ['call', 'action', 'output'],
          rows: [
            { note: 'The left child of 1 is null.', cells: ['visit(1)', 'record 1', '[1]'], highlight: [2] },
            { note: 'Go right to 2, then to its left child 3.', cells: ['visit(3)', 'record 3', '[1,3]'], highlight: [2] },
            { note: 'Back at 2.', cells: ['visit(2)', 'record 2', '[1,3,2]'], highlight: [2] },
          ],
          pseudocode: code`
            visit(node):
                if node is null: return
                visit(node.left);  out.append(node.val);  visit(node.right)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
                  void visit(TreeNode* node, vector<int>& out) {
                      if (!node) return;
                      visit(node->left, out);
                      out.push_back(node->val);
                      visit(node->right, out);
                  }
              public:
                  vector<int> inorderTraversal(TreeNode* root) {
                      vector<int> out;
                      visit(root, out);
                      return out;
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<Integer> inorderTraversal(TreeNode root) {
                      List<Integer> out = new ArrayList<>();
                      visit(root, out);
                      return out;
                  }

                  private void visit(TreeNode node, List<Integer> out) {
                      if (node == null) return;
                      visit(node.left, out);
                      out.add(node.val);
                      visit(node.right, out);
                  }
              }
            `,
            javascript: code`
              var inorderTraversal = function (root) {
                const out = [];
                const visit = (node) => {
                  if (!node) return;
                  visit(node.left);
                  out.push(node.val);
                  visit(node.right);
                };
                visit(root);
                return out;
              };
            `,
          },
          correctness: 'Directly implements the recursive definition of in-order.',
          edgeCases: ['An empty tree gives `[]`.', 'Depth ≤ 100 here, which is safe.', 'Use one shared output list.'],
        },
      ],
    },
    {
      id: 'iterative-stack',
      name: 'Iterative with a Stack',
      badges: ['TOP PICK'],
      recommended: true,
      time: { value: 'O(n)', note: 'Each node is pushed and popped once.' },
      space: { value: 'O(h)', note: 'The explicit stack.' },
      strength: 'Answers the follow-up, and is the basis of BST iterators.',
      bestFor: 'Interviews: the standard iterative traversal.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Simulate the call stack: push the whole left spine, pop a node and record it, then move to its right child and repeat.',
          steps: [
            'While `node` exists, push it and go left.',
            'Pop the top: record its value.',
            'Set `node` to its right child.',
            'Repeat while the stack is non-empty or `node` is non-null.',
          ],
          proTip: '**"Push left spine, pop, go right"** is the in-order iterator. Kth Smallest, Validate BST and BST Iterator all reuse this loop.',
          pitfall: 'Looping only `while stack:`. After popping the last node, its right subtree may still be unvisited, so `node != null` must also keep the loop going.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,null,2,3]`.',
          columns: ['action', 'stack', 'output'],
          rows: [
            { note: '1 has no left child.', cells: ['push 1', '1', '[]'] },
            { note: 'Pop 1, then go right to 2.', cells: ['pop 1', '–', '[1]'], highlight: [2] },
            { note: 'Push the spine 2 → 3.', cells: ['push 2, 3', '2 3', '[1]'] },
            { note: '3 has no children.', cells: ['pop 3', '2', '[1,3]'], highlight: [2] },
            { note: 'Then 2. Done.', cells: ['pop 2', '–', '[1,3,2]'], highlight: [2] },
          ],
          pseudocode: code`
            stack ← [];  node ← root
            while node or stack
                while node: push node;  node ← node.left
                node ← pop();  out.append(node.val)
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
                  vector<int> inorderTraversal(TreeNode* root) {
                      vector<int> out;
                      stack<TreeNode*> st;
                      TreeNode* node = root;
                      while (node || !st.empty()) {
                          while (node) { st.push(node); node = node->left; }
                          node = st.top();
                          st.pop();
                          out.push_back(node->val);
                          node = node->right;
                      }
                      return out;
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<Integer> inorderTraversal(TreeNode root) {
                      List<Integer> out = new ArrayList<>();
                      Deque<TreeNode> stack = new ArrayDeque<>();
                      TreeNode node = root;
                      while (node != null || !stack.isEmpty()) {
                          while (node != null) { stack.push(node); node = node.left; }
                          node = stack.pop();
                          out.add(node.val);
                          node = node.right;
                      }
                      return out;
                  }
              }
            `,
            javascript: code`
              var inorderTraversal = function (root) {
                const out = [], stack = [];
                let node = root;
                while (node || stack.length) {
                  while (node) { stack.push(node); node = node.left; }
                  node = stack.pop();
                  out.push(node.val);
                  node = node.right;
                }
                return out;
              };
            `,
          },
          correctness: 'The stack holds exactly the ancestors whose left subtrees are being processed. A node is popped only after its whole left subtree is done, and its right subtree is handled next. That is the in-order sequence.',
          edgeCases: ['An empty tree: the loop never runs.', 'A left-skewed tree pushes everything first.', 'A right-skewed tree keeps at most one node on the stack.'],
        },
      ],
    },
    {
      id: 'morris',
      name: 'Morris Traversal (Threaded)',
      badges: ['O(1) SPACE'],
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Each edge is walked at most a few times.' },
      space: { value: 'O(1)', note: 'No stack: temporary threads in the tree replace it.' },
      strength: 'Constant extra space, and the tree is restored afterwards.',
      bestFor: 'Memory-constrained follow-ups; a great "wow" answer.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Before descending left, make the **rightmost node of the left subtree** (the in-order predecessor) point back to the current node. That temporary "thread" replaces the stack. When you come back along it, remove it.',
          steps: [
            'If `node.left` is null: record `node` and go right.',
            'Otherwise find the predecessor: the rightmost node of `node.left`.',
            'If its right pointer is null, set it to `node` (the thread) and go left.',
            'If it already points to `node`, you are returning: remove the thread, record `node` and go right.',
          ],
          proTip: '**Borrow unused pointers as temporary storage.** Null right pointers of leaves are free real estate; threaded trees and Morris traversal trade a little time for zero extra memory.',
          pitfall: 'Forgetting to remove the thread on the second visit leaves the tree corrupted with cycles, and every later traversal loops forever.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[2,1,3]`.',
          columns: ['node', 'predecessor', 'action', 'output'],
          rows: [
            { note: 'First visit to 2: add the thread `1.right → 2`.', cells: ['2', '1', 'thread, go left', '[]'] },
            { note: '1 has no left child.', cells: ['1', '–', 'record, follow thread', '[1]'], highlight: [3] },
            { note: 'Back at 2 through the thread: remove it.', cells: ['2', '1 (threaded)', 'unthread, record, go right', '[1,2]'], highlight: [3] },
            { note: '3 has no left child.', cells: ['3', '–', 'record', '[1,2,3]'], highlight: [3] },
          ],
          pseudocode: code`
            node ← root
            while node
                if node.left is null: out.append(node.val);  node ← node.right
                else
                    pred ← rightmost node of node.left (stopping if it points to node)
                    if pred.right is null: pred.right ← node;  node ← node.left
                    else: pred.right ← null;  out.append(node.val);  node ← node.right
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> inorderTraversal(TreeNode* root) {
                      vector<int> out;
                      TreeNode* node = root;
                      while (node) {
                          if (!node->left) {
                              out.push_back(node->val);
                              node = node->right;
                              continue;
                          }
                          TreeNode* pred = node->left;
                          while (pred->right && pred->right != node) pred = pred->right;
                          if (!pred->right) {
                              pred->right = node; // thread
                              node = node->left;
                          } else {
                              pred->right = nullptr; // unthread
                              out.push_back(node->val);
                              node = node->right;
                          }
                      }
                      return out;
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<Integer> inorderTraversal(TreeNode root) {
                      List<Integer> out = new ArrayList<>();
                      TreeNode node = root;
                      while (node != null) {
                          if (node.left == null) {
                              out.add(node.val);
                              node = node.right;
                              continue;
                          }
                          TreeNode pred = node.left;
                          while (pred.right != null && pred.right != node) pred = pred.right;
                          if (pred.right == null) {
                              pred.right = node;
                              node = node.left;
                          } else {
                              pred.right = null;
                              out.add(node.val);
                              node = node.right;
                          }
                      }
                      return out;
                  }
              }
            `,
            javascript: code`
              var inorderTraversal = function (root) {
                const out = [];
                let node = root;
                while (node) {
                  if (!node.left) {
                    out.push(node.val);
                    node = node.right;
                    continue;
                  }
                  let pred = node.left;
                  while (pred.right && pred.right !== node) pred = pred.right;
                  if (!pred.right) {
                    pred.right = node;
                    node = node.left;
                  } else {
                    pred.right = null;
                    out.push(node.val);
                    node = node.right;
                  }
                }
                return out;
              };
            `,
          },
          correctness: 'The thread from each node’s in-order predecessor returns control to that node right after its left subtree finishes, which is exactly where in-order records it. Every thread is created once and removed once, so the tree ends unchanged.',
          edgeCases: ['Nodes without a left child are recorded immediately.', 'Compare pointers by identity (`pred.right == node`), not by value.', 'The tests check that the tree is restored after traversal.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'iterative-stack',
      headline: 'Push the left spine, pop, go right',
      body: 'The stack-based loop answers the iterative follow-up and is the template for every BST iterator. Morris traversal gets to O(1) space with temporary threads, a great follow-up if you can explain the restoration.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for the stack loop', body: 'It is the reusable in-order iterator.' },
      { kind: 'optimize', title: 'Optimize to O(1) with Morris', body: 'Threads through the predecessor replace the stack.' },
      { kind: 'avoid', title: 'Avoid list concatenation in recursion', body: 'Returning and merging lists per call costs O(n²) on skewed trees.' },
      { kind: 'watch', title: 'Watch the loop condition', body: 'Continue while `node` **or** the stack is non-empty.' },
    ],
  },
});
