import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 32,
  slug: 'number-of-visible-people-in-a-queue',
  title: 'Number of Visible People in a Queue',
  leetcodeNumber: 1944,
  leetcodeUrl: leetcodeUrl('number-of-visible-people-in-a-queue'),
  difficulty: 'Hard',
  topics: ['monotonic-stack', 'stack', 'array'],
  primaryTopic: 'monotonic-stack',

  statement: md`
    \`n\` people stand in a queue facing right, and \`heights[i]\` is the height of person \`i\`. All heights are **distinct**.

    Person \`i\` can **see** person \`j > i\` if everyone standing between them is shorter than **both** of them. Return an array \`answer\` where \`answer[i]\` is the number of people person \`i\` can see to their right.
  `,
  examples: [
    { input: 'heights = [10,6,8,5,11,9]', output: '[3,1,2,1,1,0]', explanation: 'Person 0 sees 6, 8 and 11. Person 5 has nobody to the right.' },
    { input: 'heights = [5,1,2,3,10]', output: '[4,1,1,1,0]' },
  ],
  constraints: ['`1 <= n <= 10^5`', '`1 <= heights[i] <= 10^5`', 'All heights are distinct'],

  approaches: [
    {
      id: 'brute-force',
      name: 'Scan Right from Each Person',
      time: { value: 'O(n^2)', note: 'Each person may scan everyone to their right.' },
      space: { value: 'O(1)', note: 'Besides the answer array.' },
      strength: 'A direct reading of the visibility rule, with an early stop.',
      bestFor: 'Small inputs and as a test oracle.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'From each person, look right while tracking the tallest person seen so far. Someone is visible if they are taller than everyone in between; the first person taller than you blocks the rest.',
          steps: [
            'For each `i`, start with `tallestBetween = 0`.',
            'For each `j > i`: if `heights[j] > tallestBetween`, count `j` as visible.',
            'Update `tallestBetween = max(tallestBetween, heights[j])`.',
            'If `heights[j] > heights[i]`, stop: nobody beyond `j` is visible to `i`.',
          ],
          proTip: '**A "both endpoints taller than everything between" condition** is the fingerprint of monotonic-stack problems. Seeing it in a brute force is your cue to look for one.',
          pitfall: 'Comparing `heights[j]` only with `heights[i]`. A shorter person hidden behind a taller one in between would wrongly be counted.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace for person 0 in `[10,6,8,5,11,9]`.',
          columns: ['j', 'height', 'tallest between', 'visible?', 'stop?'],
          rows: [
            { note: 'Nobody in between.', cells: ['1', '6', '0', 'yes', 'no'], highlight: [3] },
            { note: '8 is taller than 6.', cells: ['2', '8', '6', 'yes', 'no'], highlight: [3] },
            { note: 'Hidden behind 8.', cells: ['3', '5', '8', 'no', 'no'] },
            { note: '11 is taller than 10, so stop. `answer[0] = 3`.', cells: ['4', '11', '8', 'yes', 'yes'], highlight: [3, 4] },
          ],
          pseudocode: code`
            for i in 0 .. n-1
                tallest ← 0
                for j in i+1 .. n-1
                    if h[j] > tallest: answer[i]++
                    tallest ← max(tallest, h[j])
                    if h[j] > h[i]: break
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> canSeePersonsCount(vector<int>& heights) {
                      int n = heights.size();
                      vector<int> answer(n, 0);
                      for (int i = 0; i < n; i++) {
                          int tallest = 0;
                          for (int j = i + 1; j < n; j++) {
                              if (heights[j] > tallest) answer[i]++;
                              tallest = max(tallest, heights[j]);
                              if (heights[j] > heights[i]) break;
                          }
                      }
                      return answer;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[] canSeePersonsCount(int[] heights) {
                      int n = heights.length;
                      int[] answer = new int[n];
                      for (int i = 0; i < n; i++) {
                          int tallest = 0;
                          for (int j = i + 1; j < n; j++) {
                              if (heights[j] > tallest) answer[i]++;
                              tallest = Math.max(tallest, heights[j]);
                              if (heights[j] > heights[i]) break;
                          }
                      }
                      return answer;
                  }
              }
            `,
            javascript: code`
              var canSeePersonsCount = function (heights) {
                const n = heights.length;
                const answer = new Array(n).fill(0);
                for (let i = 0; i < n; i++) {
                  let tallest = 0;
                  for (let j = i + 1; j < n; j++) {
                    if (heights[j] > tallest) answer[i]++;
                    tallest = Math.max(tallest, heights[j]);
                    if (heights[j] > heights[i]) break;
                  }
                }
                return answer;
              };
            `,
          },
          correctness: '`j` is visible exactly when everyone between is shorter than both `i` and `j`. Before the stop, everyone between is shorter than `i`, so only `heights[j] > tallestBetween` remains to check. After the first person taller than `i`, every later person is blocked by them.',
          edgeCases: ['The last person sees nobody.', 'A strictly increasing queue: everyone sees exactly one person.', 'Worst case is a decreasing queue followed by a tall person: O(n²).'],
        },
      ],
    },
    {
      id: 'monotonic-stack',
      name: 'Monotonic Stack from the Right',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Each person is pushed and popped at most once.' },
      space: { value: 'O(n)', note: 'The stack.' },
      strength: 'Linear, and every pop corresponds to exactly one visible person.',
      bestFor: 'Interviews: the intended Hard solution.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Process people right to left, keeping a stack of heights that are still **potentially visible**, decreasing from bottom to top. Person `i` sees every shorter person they pop, plus the first taller one left on the stack.',
          steps: [
            'Walk `i` from `n - 1` down to `0`.',
            'While the top of the stack is shorter than `heights[i]`: pop it and count it. `i` sees them, and they are now hidden from everyone further left.',
            'If the stack is still non-empty, its top is the first taller person: count 1 more.',
            'Push `heights[i]`.',
          ],
          proTip: '**Pop = resolved, stack = still undecided.** In next-greater-element problems, each pop is the moment an element’s fate is settled, so the counting happens there. That is what makes it O(n).',
          pitfall: 'Forgetting the "+1 for the taller person left on the stack". `i` can see the first person taller than them, but that person is never popped by `i`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[10,6,8,5,11,9]`, right to left.',
          columns: ['i', 'height', 'popped', 'taller left?', 'answer[i]', 'stack after'],
          rows: [
            { note: 'Empty stack.', cells: ['5', '9', '–', 'no', '0', '9'] },
            { note: 'Pop 9 (seen).', cells: ['4', '11', '9', 'no', '1', '11'], highlight: [2, 4] },
            { note: 'Sees 11.', cells: ['3', '5', '–', '11', '1', '11 5'], highlight: [4] },
            { note: 'Pop 5; then sees 11.', cells: ['2', '8', '5', '11', '2', '11 8'], highlight: [2, 4] },
            { note: 'Sees 8.', cells: ['1', '6', '–', '8', '1', '11 8 6'], highlight: [4] },
            { note: 'Pop 6 and 8; then sees 11.', cells: ['0', '10', '6, 8', '11', '3', '11 10'], highlight: [2, 4] },
          ],
          pseudocode: code`
            stack ← []
            for i from n-1 down to 0
                while stack and top(stack) < h[i]
                    pop(stack);  answer[i]++
                if stack: answer[i]++
                push(stack, h[i])
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> canSeePersonsCount(vector<int>& heights) {
                      int n = heights.size();
                      vector<int> answer(n, 0), st;
                      for (int i = n - 1; i >= 0; i--) {
                          while (!st.empty() && st.back() < heights[i]) {
                              st.pop_back();
                              answer[i]++;
                          }
                          if (!st.empty()) answer[i]++;
                          st.push_back(heights[i]);
                      }
                      return answer;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[] canSeePersonsCount(int[] heights) {
                      int n = heights.length;
                      int[] answer = new int[n];
                      Deque<Integer> stack = new ArrayDeque<>();
                      for (int i = n - 1; i >= 0; i--) {
                          while (!stack.isEmpty() && stack.peek() < heights[i]) {
                              stack.pop();
                              answer[i]++;
                          }
                          if (!stack.isEmpty()) answer[i]++;
                          stack.push(heights[i]);
                      }
                      return answer;
                  }
              }
            `,
            javascript: code`
              var canSeePersonsCount = function (heights) {
                const n = heights.length;
                const answer = new Array(n).fill(0);
                const stack = [];
                for (let i = n - 1; i >= 0; i--) {
                  while (stack.length && stack[stack.length - 1] < heights[i]) {
                    stack.pop();
                    answer[i]++;
                  }
                  if (stack.length) answer[i]++;
                  stack.push(heights[i]);
                }
                return answer;
              };
            `,
          },
          correctness: 'The stack holds, in order, the people that someone further left could still see: a decreasing sequence. Person `i` sees exactly the stacked people shorter than them (each is taller than everyone between) plus the first taller one. The shorter ones are now hidden behind `i`, so popping them is safe.',
          edgeCases: ['Distinct heights mean no ties to decide.', 'Each element is pushed once and popped at most once.', 'A single person returns `[0]`.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'monotonic-stack',
      headline: 'Count on every pop',
      body: 'A decreasing stack scanned from the right settles each person’s visibility exactly once. Count the pops, add one for the taller person left on the stack, and the whole thing is O(n).',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for a monotonic stack', body: '"Taller than everything in between" means next-greater structure: use a stack.' },
      { kind: 'optimize', title: 'Optimize by counting pops', body: 'Every pop is one visible pair, so the total work is O(n).' },
      { kind: 'avoid', title: 'Avoid rescanning per person', body: 'The O(n²) scan times out at `n = 10^5`.' },
      { kind: 'watch', title: 'Watch the extra +1', body: 'The first taller person is visible but stays on the stack; count them separately.' },
    ],
  },
});
