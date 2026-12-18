import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 36,
  slug: 'largest-rectangle-in-histogram',
  title: 'Largest Rectangle in Histogram',
  leetcodeNumber: 84,
  leetcodeUrl: leetcodeUrl('largest-rectangle-in-histogram'),
  difficulty: 'Hard',
  topics: ['monotonic-stack', 'stack', 'array'],
  primaryTopic: 'monotonic-stack',

  statement: md`
    \`heights[i]\` is the height of bar \`i\` in a histogram where every bar has width 1. Return the **area of the largest rectangle** that fits entirely inside the histogram.
  `,
  examples: [
    { input: 'heights = [2,1,5,6,2,3]', output: '10', explanation: 'The bars of height 5 and 6 support a 5 × 2 rectangle.' },
    { input: 'heights = [2,4]', output: '4' },
  ],
  constraints: ['`1 <= heights.length <= 10^5`', '`0 <= heights[i] <= 10^4`'],

  approaches: [
    {
      id: 'brute-force',
      name: 'Every Pair of Edges',
      time: { value: 'O(n^2)', note: 'All left edges times all right edges, with a running minimum.' },
      space: { value: 'O(1)', note: 'A couple of variables.' },
      strength: 'Easy to trust: a rectangle is limited by its shortest bar.',
      bestFor: 'Small inputs and as an oracle.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Fix the left edge, extend the right edge one bar at a time, and keep the minimum height seen. That minimum times the width is the best rectangle for that span.',
          steps: [
            'For each `left`, set `lowest = heights[left]`.',
            'For each `right >= left`: `lowest = min(lowest, heights[right])`.',
            'Update `best = max(best, lowest * (right - left + 1))`.',
          ],
          proTip: '**Carry the running minimum while extending a range.** It turns the O(n³) "min over every subarray" into O(n²), a typical first optimisation.',
          pitfall: 'Recomputing `min(heights[left..right])` from scratch for each pair, which is O(n³).',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace with `left = 2` on `[2,1,5,6,2,3]`.',
          columns: ['right', 'lowest', 'width', 'area'],
          rows: [
            { note: 'Just the 5.', cells: ['2', '5', '1', '5'] },
            { note: '5 and 6 together: the best so far.', cells: ['3', '5', '2', '10'], highlight: [3] },
            { note: 'The 2 drags the height down.', cells: ['4', '2', '3', '6'] },
            { note: 'Wider, but still height 2.', cells: ['5', '2', '4', '8'] },
          ],
          pseudocode: code`
            best ← 0
            for left in 0 .. n-1
                lowest ← ∞
                for right in left .. n-1
                    lowest ← min(lowest, h[right])
                    best ← max(best, lowest · (right - left + 1))
            return best
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int largestRectangleArea(vector<int>& heights) {
                      int n = heights.size(), best = 0;
                      for (int left = 0; left < n; left++) {
                          int lowest = heights[left];
                          for (int right = left; right < n; right++) {
                              lowest = min(lowest, heights[right]);
                              best = max(best, lowest * (right - left + 1));
                          }
                      }
                      return best;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int largestRectangleArea(int[] heights) {
                      int n = heights.length, best = 0;
                      for (int left = 0; left < n; left++) {
                          int lowest = heights[left];
                          for (int right = left; right < n; right++) {
                              lowest = Math.min(lowest, heights[right]);
                              best = Math.max(best, lowest * (right - left + 1));
                          }
                      }
                      return best;
                  }
              }
            `,
            javascript: code`
              var largestRectangleArea = function (heights) {
                let best = 0;
                for (let left = 0; left < heights.length; left++) {
                  let lowest = heights[left];
                  for (let right = left; right < heights.length; right++) {
                    lowest = Math.min(lowest, heights[right]);
                    best = Math.max(best, lowest * (right - left + 1));
                  }
                }
                return best;
              };
            `,
          },
          correctness: 'The largest rectangle spans some range `[left, right]` and has height equal to that range’s minimum. Every range is tried, with its minimum maintained exactly.',
          edgeCases: ['A single bar: its own height.', 'Zero-height bars give area 0 for any range containing them.', 'The maximum area is `10^4 · 10^5 = 10^9`, which fits in a 32-bit int.'],
        },
      ],
    },
    {
      id: 'nearest-smaller',
      name: 'Nearest Smaller on Each Side',
      time: { value: 'O(n)', note: 'Two monotonic-stack passes plus one combine pass.' },
      space: { value: 'O(n)', note: 'Two boundary arrays and a stack.' },
      strength: 'Each bar’s widest rectangle is spelled out explicitly.',
      bestFor: 'Learning the idea before compressing it into one pass.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'For each bar, the widest rectangle **at exactly that height** stretches until the nearest shorter bar on each side. Find those boundaries with two monotonic-stack sweeps.',
          steps: [
            '`left[i]` is the index of the nearest bar to the left with height `< heights[i]` (or −1).',
            '`right[i]` is the same to the right (or `n`).',
            'Both come from a stack of indexes with increasing heights: pop while the top is `>=` the current bar.',
            'The answer is `max(heights[i] * (right[i] - left[i] - 1))`.',
          ],
          proTip: '**"Nearest smaller element" is a reusable primitive.** Histograms, maximal rectangles in matrices, and the sum of subarray minimums are all built on these two arrays.',
          pitfall: 'Using `>` instead of `>=` on **both** sides with equal heights can make widths too narrow on one side. Here that is fine because some bar of the run still sees the full width, but be deliberate about ties.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[2,1,5,6,2,3]`.',
          columns: ['i', 'height', 'left', 'right', 'area'],
          rows: [
            { note: 'Blocked by the 1 on its right.', cells: ['0', '2', '-1', '1', '2'] },
            { note: 'The shortest bar spans everything.', cells: ['1', '1', '-1', '6', '6'] },
            { note: 'Bounded by the 1 and the 2.', cells: ['2', '5', '1', '4', '10'], highlight: [4] },
            { note: 'Only itself.', cells: ['3', '6', '2', '4', '6'] },
            { note: 'Spans indexes 2–5.', cells: ['4', '2', '1', '6', '8'] },
            { note: 'Maximum: **10**.', cells: ['5', '3', '4', '6', '3'] },
          ],
          pseudocode: code`
            left[i] ← nearest index < i with h < h[i], else -1     (stack sweep →)
            right[i] ← nearest index > i with h < h[i], else n     (stack sweep ←)
            return max over i of h[i] · (right[i] - left[i] - 1)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int largestRectangleArea(vector<int>& heights) {
                      int n = heights.size();
                      vector<int> left(n), right(n), st;
                      for (int i = 0; i < n; i++) {
                          while (!st.empty() && heights[st.back()] >= heights[i]) st.pop_back();
                          left[i] = st.empty() ? -1 : st.back();
                          st.push_back(i);
                      }
                      st.clear();
                      for (int i = n - 1; i >= 0; i--) {
                          while (!st.empty() && heights[st.back()] >= heights[i]) st.pop_back();
                          right[i] = st.empty() ? n : st.back();
                          st.push_back(i);
                      }
                      int best = 0;
                      for (int i = 0; i < n; i++) best = max(best, heights[i] * (right[i] - left[i] - 1));
                      return best;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int largestRectangleArea(int[] heights) {
                      int n = heights.length;
                      int[] left = new int[n], right = new int[n];
                      Deque<Integer> st = new ArrayDeque<>();
                      for (int i = 0; i < n; i++) {
                          while (!st.isEmpty() && heights[st.peek()] >= heights[i]) st.pop();
                          left[i] = st.isEmpty() ? -1 : st.peek();
                          st.push(i);
                      }
                      st.clear();
                      for (int i = n - 1; i >= 0; i--) {
                          while (!st.isEmpty() && heights[st.peek()] >= heights[i]) st.pop();
                          right[i] = st.isEmpty() ? n : st.peek();
                          st.push(i);
                      }
                      int best = 0;
                      for (int i = 0; i < n; i++) best = Math.max(best, heights[i] * (right[i] - left[i] - 1));
                      return best;
                  }
              }
            `,
            javascript: code`
              var largestRectangleArea = function (heights) {
                const n = heights.length;
                const left = new Array(n), right = new Array(n);
                let st = [];
                for (let i = 0; i < n; i++) {
                  while (st.length && heights[st[st.length - 1]] >= heights[i]) st.pop();
                  left[i] = st.length ? st[st.length - 1] : -1;
                  st.push(i);
                }
                st = [];
                for (let i = n - 1; i >= 0; i--) {
                  while (st.length && heights[st[st.length - 1]] >= heights[i]) st.pop();
                  right[i] = st.length ? st[st.length - 1] : n;
                  st.push(i);
                }
                let best = 0;
                for (let i = 0; i < n; i++) best = Math.max(best, heights[i] * (right[i] - left[i] - 1));
                return best;
              };
            `,
          },
          correctness: 'The optimal rectangle has the height of some bar `i` (its shortest bar), and can extend until a strictly shorter bar on each side. That width is `right[i] − left[i] − 1`, so the maximum over all `i` includes the optimum.',
          edgeCases: ['A strictly increasing histogram: every `right` is `n`.', 'Equal heights: at least one bar of the run gets the full width.', 'All zeros: the answer is 0.'],
        },
      ],
    },
    {
      id: 'monotonic-stack',
      name: 'Single-Pass Monotonic Stack',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Each index is pushed and popped once.' },
      space: { value: 'O(n)', note: 'The stack.' },
      strength: 'One sweep: a bar’s right boundary is the moment it gets popped.',
      bestFor: 'Interviews: the classic Hard-level stack answer.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Keep a stack of indexes with **increasing** heights. When a shorter bar arrives, each taller bar it pops has just found its right boundary, and its left boundary is the new top of the stack.',
          steps: [
            'Start the stack with a sentinel `-1` (a virtual wall on the left).',
            'Walk `i` over the heights plus a final `0`, so every bar gets popped at the end.',
            'While the top bar is `>= heights[i]`: pop it as `h`, then width = `i - stack.top - 1`, area = `h * width`.',
            'Push `i`. Track the maximum area.',
          ],
          proTip: '**Sentinels remove edge cases.** A `-1` at the bottom and a `0` at the end mean the stack never runs dry and every bar is always flushed. Look for sentinels whenever boundaries cause special-casing.',
          pitfall: 'Computing the width as `i - poppedIndex` instead of `i - newTop - 1`. The rectangle extends left past the popped index, all the way to the next smaller bar.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[2,1,5,6,2,3]` with a trailing `0`.',
          columns: ['i', 'h[i]', 'popped (height × width)', 'stack after'],
          rows: [
            { note: 'Push.', cells: ['0', '2', '–', '-1 0'] },
            { note: '1 < 2: pop 2, width `1-(-1)-1 = 1`.', cells: ['1', '1', '2×1 = 2', '-1 1'], highlight: [2] },
            { note: 'Increasing: push both.', cells: ['2, 3', '5, 6', '–', '-1 1 2 3'] },
            { note: 'Pop 6 (width 1), then 5 (width `4-1-1 = 2`).', cells: ['4', '2', '6×1, 5×2 = 10', '-1 1 4'], highlight: [2] },
            { note: 'Push 3.', cells: ['5', '3', '–', '-1 1 4 5'] },
            { note: 'The sentinel 0 flushes 3, 2 and 1. Maximum **10**.', cells: ['6', '0', '3×1, 2×4, 1×6', '-1 6'], highlight: [2] },
          ],
          pseudocode: code`
            stack ← [-1];  best ← 0
            for i, h in enumerate(heights + [0])
                while top ≠ -1 and heights[top] ≥ h
                    height ← heights[pop()]
                    best ← max(best, height · (i - top - 1))
                push i
            return best
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int largestRectangleArea(vector<int>& heights) {
                      int n = heights.size(), best = 0;
                      vector<int> st = {-1};
                      for (int i = 0; i <= n; i++) {
                          int h = i == n ? 0 : heights[i];
                          while (st.back() != -1 && heights[st.back()] >= h) {
                              int height = heights[st.back()];
                              st.pop_back();
                              best = max(best, height * (i - st.back() - 1));
                          }
                          st.push_back(i);
                      }
                      return best;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int largestRectangleArea(int[] heights) {
                      int n = heights.length, best = 0;
                      Deque<Integer> st = new ArrayDeque<>();
                      st.push(-1);
                      for (int i = 0; i <= n; i++) {
                          int h = i == n ? 0 : heights[i];
                          while (st.peek() != -1 && heights[st.peek()] >= h) {
                              int height = heights[st.pop()];
                              best = Math.max(best, height * (i - st.peek() - 1));
                          }
                          st.push(i);
                      }
                      return best;
                  }
              }
            `,
            javascript: code`
              var largestRectangleArea = function (heights) {
                const n = heights.length;
                const st = [-1];
                let best = 0;
                for (let i = 0; i <= n; i++) {
                  const h = i === n ? 0 : heights[i];
                  while (st[st.length - 1] !== -1 && heights[st[st.length - 1]] >= h) {
                    const height = heights[st.pop()];
                    best = Math.max(best, height * (i - st[st.length - 1] - 1));
                  }
                  st.push(i);
                }
                return best;
              };
            `,
          },
          correctness: 'When bar `j` is popped at `i`, `i` is the first index to its right with a height `≤ heights[j]`, and the new top is the nearest index to its left with a smaller height. So the area computed is the widest rectangle of height `heights[j]`. Every bar is popped exactly once, so every candidate is considered.',
          edgeCases: ['The `-1` sentinel never gets popped, since it is checked explicitly.', 'The trailing `0` flushes every remaining bar.', 'Equal heights pop each other; the last one popped gets the full width.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'monotonic-stack',
      headline: 'Pop means "right boundary found"',
      body: 'An increasing stack with sentinels computes every bar’s widest rectangle in one O(n) sweep. If the single pass feels magical, derive it from the two nearest-smaller arrays first.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for the increasing stack', body: 'The bottleneck height of a rectangle is the nearest-smaller-element problem in disguise.' },
      { kind: 'optimize', title: 'Optimize with sentinels', body: 'A `-1` at the bottom and a `0` at the end remove all empty-stack checks.' },
      { kind: 'avoid', title: 'Avoid O(n²) at 10⁵ bars', body: 'Ten billion operations will time out; the stack is required.' },
      { kind: 'watch', title: 'Watch the width formula', body: 'The width is `i − newTop − 1`, measured from the bar **below** the popped one, not from the popped bar itself.' },
    ],
  },
});
