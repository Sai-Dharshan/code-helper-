import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 49,
  slug: 'binary-tree-level-order-traversal',
  title: 'Binary Tree Level Order Traversal',
  leetcodeNumber: 102,
  leetcodeUrl: leetcodeUrl('binary-tree-level-order-traversal'),
  difficulty: 'Medium',
  topics: ['tree', 'bfs', 'queue'],
  primaryTopic: 'tree',

  statement: md`
    Given the \`root\` of a binary tree, return its node values **level by level**: one list per depth, top to bottom, with each level read left to right.
  `,
  examples: [
    { input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[9,20],[15,7]]' },
    { input: 'root = [1]', output: '[[1]]' },
    { input: 'root = []', output: '[]' },
  ],
  constraints: ['The tree has between `0` and `2000` nodes', '`-1000 <= Node.val <= 1000`'],

  approaches: [
    {
      id: 'bfs-queue',
      name: 'BFS, One Level per Round',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Each node is enqueued and dequeued once.' },
      space: { value: 'O(w)', note: 'The queue holds at most one level (w = maximum width).' },
      strength: 'The natural fit: a queue processes nodes in exactly level order.',
      bestFor: 'Interviews, and every "by level" tree question.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'A queue visits nodes first-in, first-out, so children are processed after everything on the current level. Record the queue size at the start of each round: that is exactly one level.',
          steps: [
            'If `root` is null, return `[]`; otherwise start the queue with `root`.',
            'While the queue is non-empty: `size = len(queue)`.',
            'Pop `size` nodes, recording their values and pushing their children.',
            'Append that round’s values as one level.',
          ],
          proTip: '**Snapshot the queue length to separate levels.** The same trick gives the right side view, zigzag order, level averages and minimum depth.',
          pitfall: 'Using `len(queue)` inside the loop condition while you keep pushing children. The level then bleeds into the next one.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[3,9,20,null,null,15,7]`.',
          columns: ['round', 'queue at start', 'level', 'queue at end'],
          rows: [
            { note: 'The root level.', cells: ['1', '3', '[3]', '9 20'], highlight: [2] },
            { note: '9 has no children.', cells: ['2', '9 20', '[9, 20]', '15 7'], highlight: [2] },
            { note: 'Leaves.', cells: ['3', '15 7', '[15, 7]', '–'], highlight: [2] },
          ],
          pseudocode: code`
            if root is null: return []
            queue ← [root];  levels ← []
            while queue
                level ← []
                repeat len(queue) times
                    node ← dequeue;  level.append(node.val)
                    enqueue node.left, node.right if present
                levels.append(level)
            return levels
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<vector<int>> levelOrder(TreeNode* root) {
                      vector<vector<int>> levels;
                      if (!root) return levels;
                      queue<TreeNode*> q;
                      q.push(root);
                      while (!q.empty()) {
                          int size = q.size();
                          vector<int> level;
                          while (size--) {
                              TreeNode* node = q.front();
                              q.pop();
                              level.push_back(node->val);
                              if (node->left) q.push(node->left);
                              if (node->right) q.push(node->right);
                          }
                          levels.push_back(level);
                      }
                      return levels;
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<List<Integer>> levelOrder(TreeNode root) {
                      List<List<Integer>> levels = new ArrayList<>();
                      if (root == null) return levels;
                      Deque<TreeNode> queue = new ArrayDeque<>();
                      queue.offer(root);
                      while (!queue.isEmpty()) {
                          int size = queue.size();
                          List<Integer> level = new ArrayList<>();
                          for (int i = 0; i < size; i++) {
                              TreeNode node = queue.poll();
                              level.add(node.val);
                              if (node.left != null) queue.offer(node.left);
                              if (node.right != null) queue.offer(node.right);
                          }
                          levels.add(level);
                      }
                      return levels;
                  }
              }
            `,
            javascript: code`
              var levelOrder = function (root) {
                if (!root) return [];
                const levels = [];
                let queue = [root];
                while (queue.length) {
                  const next = [];
                  levels.push(queue.map((node) => node.val));
                  for (const node of queue) {
                    if (node.left) next.push(node.left);
                    if (node.right) next.push(node.right);
                  }
                  queue = next; // swapping arrays avoids O(n) Array.shift()
                }
                return levels;
              };
            `,
          },
          correctness: 'Induction on depth: at the start of round `d` the queue holds exactly the nodes at depth `d`, left to right. Processing them in order enqueues exactly the depth `d+1` nodes, left to right.',
          edgeCases: ['An empty tree returns `[]`, not `[[]]`.', 'In JS, avoid `Array.shift()` in a loop (O(n) each); swap level arrays instead.', 'Skewed trees give levels of size 1.'],
        },
      ],
    },
    {
      id: 'dfs-depth',
      name: 'DFS with a Depth Index',
      time: { value: 'O(n)', note: 'Each node is visited once.' },
      space: { value: 'O(h)', note: 'Recursion depth (plus the output).' },
      strength: 'No queue: each node files itself under its depth.',
      bestFor: 'When recursion is more natural, or the tree is very wide.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Traverse depth-first but pass the depth along. Append each value to `levels[depth]`. Visiting left before right keeps each level in left-to-right order.',
          steps: [
            '`dfs(node, depth)`: if `node` is null, return.',
            'If `depth == len(levels)`, this is the first node at that depth, so add an empty list.',
            'Append `node.val` to `levels[depth]`.',
            'Recurse on the left child, then the right, with `depth + 1`.',
          ],
          proTip: '**Group by a key you carry down.** Passing the depth (or a column index) through DFS lets you rebuild level, vertical or diagonal orders without BFS.',
          pitfall: 'Recursing right before left produces each level in right-to-left order.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[3,9,20,null,null,15,7]`.',
          columns: ['visit', 'depth', 'levels'],
          rows: [
            { note: 'A new level 0.', cells: ['3', '0', '[[3]]'], highlight: [2] },
            { note: 'A new level 1.', cells: ['9', '1', '[[3],[9]]'], highlight: [2] },
            { note: 'Back up to 20.', cells: ['20', '1', '[[3],[9,20]]'], highlight: [2] },
            { note: 'A new level 2.', cells: ['15', '2', '[[3],[9,20],[15]]'], highlight: [2] },
            { note: 'Done.', cells: ['7', '2', '[[3],[9,20],[15,7]]'], highlight: [2] },
          ],
          pseudocode: code`
            dfs(node, depth):
                if node is null: return
                if depth = len(levels): levels.append([])
                levels[depth].append(node.val)
                dfs(node.left, depth+1);  dfs(node.right, depth+1)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
                  void dfs(TreeNode* node, int depth, vector<vector<int>>& levels) {
                      if (!node) return;
                      if (depth == (int)levels.size()) levels.push_back({});
                      levels[depth].push_back(node->val);
                      dfs(node->left, depth + 1, levels);
                      dfs(node->right, depth + 1, levels);
                  }
              public:
                  vector<vector<int>> levelOrder(TreeNode* root) {
                      vector<vector<int>> levels;
                      dfs(root, 0, levels);
                      return levels;
                  }
              };
            `,
            java: code`
              class Solution {
                  public List<List<Integer>> levelOrder(TreeNode root) {
                      List<List<Integer>> levels = new ArrayList<>();
                      dfs(root, 0, levels);
                      return levels;
                  }

                  private void dfs(TreeNode node, int depth, List<List<Integer>> levels) {
                      if (node == null) return;
                      if (depth == levels.size()) levels.add(new ArrayList<>());
                      levels.get(depth).add(node.val);
                      dfs(node.left, depth + 1, levels);
                      dfs(node.right, depth + 1, levels);
                  }
              }
            `,
            javascript: code`
              var levelOrder = function (root) {
                const levels = [];
                const dfs = (node, depth) => {
                  if (!node) return;
                  if (depth === levels.length) levels.push([]);
                  levels[depth].push(node.val);
                  dfs(node.left, depth + 1);
                  dfs(node.right, depth + 1);
                };
                dfs(root, 0);
                return levels;
              };
            `,
          },
          correctness: 'Each node lands in the list for its depth. Pre-order with left before right visits same-depth nodes from left to right, so each list is in the right order.',
          edgeCases: ['An empty tree leaves `levels` empty.', 'Depth up to 2000 on a skewed tree is fine for most stacks.', 'Levels are created the first time a depth is reached.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'bfs-queue',
      headline: 'BFS with a level-size snapshot',
      body: 'A queue visits nodes in level order by construction. Snapshotting its size at the start of each round splits the output into levels. DFS with a depth index is an equally valid alternative.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for BFS', body: 'Anything "per level" is breadth-first by nature.' },
      { kind: 'optimize', title: 'Optimize memory with DFS', body: 'DFS uses O(h) extra memory, which beats BFS’s O(w) on wide, shallow trees.' },
      { kind: 'avoid', title: 'Avoid Array.shift() in JS', body: 'It is O(n) per call; swap level arrays or use an index pointer.' },
      { kind: 'watch', title: 'Watch the level boundary', body: 'Fix the level size before popping, or the levels merge.' },
    ],
  },
});
