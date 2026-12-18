import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 51,
  slug: 'binary-tree-right-side-view',
  title: 'Binary Tree Right Side View',
  leetcodeNumber: 199,
  leetcodeUrl: leetcodeUrl('binary-tree-right-side-view'),
  difficulty: 'Medium',
  topics: ['tree', 'bfs', 'dfs', 'queue'],
  primaryTopic: 'tree',

  statement: md`
    Imagine standing to the **right** of a binary tree. Return the values of the nodes you can see, from top to bottom: at each depth, that is the **rightmost** node.
  `,
  examples: [
    { input: 'root = [1,2,3,null,5,null,4]', output: '[1,3,4]' },
    { input: 'root = [1,2,3,4,null,null,null,5]', output: '[1,3,4,5]', explanation: 'At depths 2 and 3 the only nodes are on the left, so they are visible.' },
    { input: 'root = [1,null,3]', output: '[1,3]' },
    { input: 'root = []', output: '[]' },
  ],
  constraints: ['The tree has between `0` and `100` nodes', '`-100 <= Node.val <= 100`'],

  approaches: [
    {
      id: 'bfs-last-of-level',
      name: 'BFS, Keep the Last of Each Level',
      badges: ['TOP PICK'],
      recommended: true,
      time: { value: 'O(n)', note: 'Every node is visited once.' },
      space: { value: 'O(w)', note: 'The queue holds one level.' },
      strength: 'Direct: the view is "the last node of each level".',
      bestFor: 'Interviews: a small twist on level-order traversal.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Do a level-order traversal; the last node popped in each level is the one visible from the right.',
          steps: [
            'Start a queue with the root (return `[]` if it is null).',
            'For each level, pop `size` nodes, enqueuing their children left then right.',
            'Record the node popped at index `size - 1`.',
          ],
          proTip: '**Reuse traversals with a tiny filter.** Right view, left view, level maximums and averages are all level-order with a different per-level reduction.',
          pitfall: 'Following only `right` pointers from the root. When the right branch is shorter, deeper left nodes become visible (Example 2).',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,3,4,null,null,null,5]`.',
          columns: ['level', 'nodes', 'last', 'view'],
          rows: [
            { note: 'The root.', cells: ['0', '1', '1', '[1]'] },
            { note: '3 hides 2.', cells: ['1', '2 3', '3', '[1,3]'], highlight: [2] },
            { note: 'Only the left side reaches this deep.', cells: ['2', '4', '4', '[1,3,4]'], highlight: [2] },
            { note: 'Still only the left side.', cells: ['3', '5', '5', '[1,3,4,5]'], highlight: [2] },
          ],
          pseudocode: code`
            queue ← [root];  view ← []
            while queue
                size ← len(queue)
                for i in 0 .. size-1
                    node ← dequeue
                    if i = size-1: view.append(node.val)
                    enqueue children (left, then right)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> rightSideView(TreeNode* root) {
                      vector<int> view;
                      if (!root) return view;
                      queue<TreeNode*> q;
                      q.push(root);
                      while (!q.empty()) {
                          int size = q.size();
                          for (int i = 0; i < size; i++) {
                              TreeNode* node = q.front();
                              q.pop();
                              if (i == size - 1) view.push_back(node->val);
                              if (node->left) q.push(node->left);
                              if (node->right) q.push(node->right);
                          }
                      }
                      return view;
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<Integer> rightSideView(TreeNode root) {
                      List<Integer> view = new ArrayList<>();
                      if (root == null) return view;
                      Deque<TreeNode> queue = new ArrayDeque<>();
                      queue.offer(root);
                      while (!queue.isEmpty()) {
                          int size = queue.size();
                          for (int i = 0; i < size; i++) {
                              TreeNode node = queue.poll();
                              if (i == size - 1) view.add(node.val);
                              if (node.left != null) queue.offer(node.left);
                              if (node.right != null) queue.offer(node.right);
                          }
                      }
                      return view;
                  }
              }
            `,
            javascript: code`
              var rightSideView = function (root) {
                const view = [];
                let level = root ? [root] : [];
                while (level.length) {
                  view.push(level[level.length - 1].val);
                  const next = [];
                  for (const node of level) {
                    if (node.left) next.push(node.left);
                    if (node.right) next.push(node.right);
                  }
                  level = next;
                }
                return view;
              };
            `,
          },
          correctness: 'Each level is processed left to right, so its last node is the rightmost at that depth, which is exactly what is visible from the right.',
          edgeCases: ['An empty tree gives `[]`.', 'A left-only chain: every node is visible.', 'Enqueue left before right so "last" means rightmost.'],
        },
      ],
    },
    {
      id: 'dfs-right-first',
      name: 'DFS, Right Child First',
      badges: ['O(h) SPACE'],
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Every node is visited once.' },
      space: { value: 'O(h)', note: 'Recursion depth only.' },
      strength: 'No queue: the first node reached at each depth is the visible one.',
      bestFor: 'Wide trees where O(w) queues are large; recursive-style answers.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Traverse right subtrees before left ones, carrying the depth. The **first** node you reach at a new depth is the rightmost one there.',
          steps: [
            '`dfs(node, depth)`: if null, return.',
            'If `depth == len(view)`, this depth is new: append `node.val`.',
            'Recurse right with `depth + 1`, then left with `depth + 1`.',
          ],
          proTip: '**Visit order decides "first seen".** Choosing right-first versus left-first DFS gives the right or left view for free; the depth check filters out later visits.',
          pitfall: 'Going left first while keeping "first seen at depth" gives the **left** side view.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[1,2,3,null,5,null,4]`.',
          columns: ['visit', 'depth', 'new depth?', 'view'],
          rows: [
            { note: 'The root.', cells: ['1', '0', 'yes', '[1]'], highlight: [3] },
            { note: 'Right child first.', cells: ['3', '1', 'yes', '[1,3]'], highlight: [3] },
            { note: 'Right subtree, depth 2.', cells: ['4', '2', 'yes', '[1,3,4]'], highlight: [3] },
            { note: 'Depth 1 is already filled.', cells: ['2', '1', 'no', '[1,3,4]'] },
            { note: 'Depth 2 is already filled.', cells: ['5', '2', 'no', '[1,3,4]'] },
          ],
          pseudocode: code`
            dfs(node, depth):
                if node is null: return
                if depth = len(view): view.append(node.val)
                dfs(node.right, depth+1)
                dfs(node.left, depth+1)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
                  void dfs(TreeNode* node, int depth, vector<int>& view) {
                      if (!node) return;
                      if (depth == (int)view.size()) view.push_back(node->val);
                      dfs(node->right, depth + 1, view);
                      dfs(node->left, depth + 1, view);
                  }
              public:
                  vector<int> rightSideView(TreeNode* root) {
                      vector<int> view;
                      dfs(root, 0, view);
                      return view;
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<Integer> rightSideView(TreeNode root) {
                      List<Integer> view = new ArrayList<>();
                      dfs(root, 0, view);
                      return view;
                  }

                  private void dfs(TreeNode node, int depth, List<Integer> view) {
                      if (node == null) return;
                      if (depth == view.size()) view.add(node.val);
                      dfs(node.right, depth + 1, view);
                      dfs(node.left, depth + 1, view);
                  }
              }
            `,
            javascript: code`
              var rightSideView = function (root) {
                const view = [];
                const dfs = (node, depth) => {
                  if (!node) return;
                  if (depth === view.length) view.push(node.val);
                  dfs(node.right, depth + 1);
                  dfs(node.left, depth + 1);
                };
                dfs(root, 0);
                return view;
              };
            `,
          },
          correctness: 'In a right-first pre-order traversal, the first node visited at each depth is the rightmost at that depth: every node to its right at that depth would be visited earlier. Appending only when the depth is new keeps exactly those nodes.',
          edgeCases: ['An empty tree gives `[]`.', 'A deeper left subtree adds its nodes once the right side runs out.', 'Recursion depth ≤ 100 here.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'bfs-last-of-level',
      headline: 'Last node of each level',
      body: 'Level-order traversal makes "rightmost per depth" literal. The right-first DFS is an elegant O(h)-space alternative where the first node seen at each depth wins.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for BFS by level', body: 'Per-depth questions map directly onto level-order traversal.' },
      { kind: 'optimize', title: 'Optimize memory with DFS', body: 'Right-first DFS needs only O(h) memory.' },
      { kind: 'avoid', title: 'Avoid walking only right pointers', body: 'A deeper left branch can still be visible.' },
      { kind: 'watch', title: 'Watch child order', body: 'In BFS enqueue left then right, and in DFS recurse right first. Mixing them up gives the left view.' },
    ],
  },
});
