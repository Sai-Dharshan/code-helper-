import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 38,
  slug: 'next-greater-element-i',
  title: 'Next Greater Element I',
  leetcodeNumber: 496,
  leetcodeUrl: leetcodeUrl('next-greater-element-i'),
  difficulty: 'Easy',
  topics: ['monotonic-stack', 'stack', 'hash-table', 'array'],
  primaryTopic: 'monotonic-stack',

  statement: md`
    You are given two arrays of **distinct** integers, \`nums1\` and \`nums2\`, where every element of \`nums1\` also appears in \`nums2\`.

    For each \`x\` in \`nums1\`, find where \`x\` sits in \`nums2\`, and return the **first element to its right that is greater** than \`x\`, or \`-1\` if there is none.
  `,
  examples: [
    { input: 'nums1 = [4,1,2], nums2 = [1,3,4,2]', output: '[-1,3,-1]', explanation: 'Nothing greater follows 4; 3 follows 1; nothing greater follows 2.' },
    { input: 'nums1 = [2,4], nums2 = [1,2,3,4]', output: '[3,-1]' },
  ],
  constraints: ['`1 <= nums1.length <= nums2.length <= 1000`', '`0 <= nums1[i], nums2[i] <= 10^4`', 'All values in each array are distinct', 'Every value of `nums1` appears in `nums2`'],

  approaches: [
    {
      id: 'brute-force',
      name: 'Find, Then Scan Right',
      time: { value: 'O(m·n)', note: 'For each query, locate it and scan the rest of nums2.', rank: 3 },
      space: { value: 'O(1)', note: 'Besides the output.' },
      strength: 'A direct translation of the definition.',
      bestFor: 'A first answer and a test oracle.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'For each query, find it in `nums2`, then walk right until you meet something bigger.',
          steps: [
            'For each `x` in `nums1`, let `j` be its index in `nums2`.',
            'Scan `nums2[j+1:]` for the first `y > x`.',
            'Record `y`, or `-1` if the scan ends without one.',
          ],
          proTip: 'When many queries ask "next greater" over the **same** array, precompute the answer for every element once. That is the leap to the stack solution.',
          pitfall: 'Scanning from the start of `nums2` instead of from `x`’s position. "Next greater" only looks to the right.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1.',
          columns: ['x', 'index in nums2', 'scanned', 'answer'],
          rows: [
            { note: 'Only 2 follows 4.', cells: ['4', '2', '2', '-1'], highlight: [3] },
            { note: '3 is right after 1.', cells: ['1', '0', '3', '3'], highlight: [3] },
            { note: '2 is last.', cells: ['2', '3', '–', '-1'], highlight: [3] },
          ],
          pseudocode: code`
            for x in nums1
                j ← index of x in nums2
                answer ← first y in nums2[j+1:] with y > x, else -1
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> nextGreaterElement(vector<int>& nums1, vector<int>& nums2) {
                      vector<int> answer;
                      for (int x : nums1) {
                          int j = find(nums2.begin(), nums2.end(), x) - nums2.begin();
                          int greater = -1;
                          for (int k = j + 1; k < (int)nums2.size(); k++)
                              if (nums2[k] > x) { greater = nums2[k]; break; }
                          answer.push_back(greater);
                      }
                      return answer;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[] nextGreaterElement(int[] nums1, int[] nums2) {
                      int[] answer = new int[nums1.length];
                      for (int i = 0; i < nums1.length; i++) {
                          int j = 0;
                          while (nums2[j] != nums1[i]) j++;
                          answer[i] = -1;
                          for (int k = j + 1; k < nums2.length; k++)
                              if (nums2[k] > nums1[i]) { answer[i] = nums2[k]; break; }
                      }
                      return answer;
                  }
              }
            `,
            javascript: code`
              var nextGreaterElement = function (nums1, nums2) {
                return nums1.map((x) => {
                  const j = nums2.indexOf(x);
                  const found = nums2.slice(j + 1).find((y) => y > x);
                  return found === undefined ? -1 : found;
                });
              };
            `,
          },
          correctness: 'For each query the scan visits, in order, every element to the right of `x` in `nums2` and stops at the first greater one: the definition.',
          edgeCases: ['The last element of `nums2` always gets `-1`.', 'A decreasing `nums2` gives all `-1`.', 'Distinct values make the index lookup unambiguous.'],
        },
      ],
    },
    {
      id: 'monotonic-stack',
      name: 'Monotonic Stack + Hash Map',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(m + n)', note: 'One stack pass over nums2, then a lookup per query.' },
      space: { value: 'O(n)', note: 'The stack and the answer map.' },
      strength: 'Precomputes every next-greater answer in one pass.',
      bestFor: 'Interviews: the template for Next Greater Element II, Daily Temperatures and more.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Walk `nums2` once with a stack of values still **waiting** for a greater element. When a bigger value arrives, it is the answer for every smaller value it pops.',
          steps: [
            'For each `y` in `nums2`: while the stack top is `< y`, pop it and record `nextGreater[top] = y`.',
            'Push `y`; it now waits for its own answer.',
            'Anything left on the stack has no greater element.',
            'Answer each query with `nextGreater.get(x, -1)`.',
          ],
          proTip: '**The "waiting room" stack.** Elements wait until something resolves them; the stack stays monotonic (here decreasing). Recognise this pattern for any "next greater, smaller, warmer, taller" question.',
          pitfall: 'Building the map only for values in `nums1` while scanning. It works, but it complicates the code; computing every answer is just as fast.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `nums2 = [1,3,4,2]`.',
          columns: ['y', 'popped → answer', 'stack after'],
          rows: [
            { note: '1 starts waiting.', cells: ['1', '–', '1'] },
            { note: '3 resolves 1.', cells: ['3', '1 → 3', '3'], highlight: [1] },
            { note: '4 resolves 3.', cells: ['4', '3 → 4', '4'], highlight: [1] },
            { note: '2 is smaller, so it waits. 4 and 2 never get an answer (−1).', cells: ['2', '–', '4 2'] },
          ],
          pseudocode: code`
            nextGreater ← {};  stack ← []
            for y in nums2
                while stack and top < y: nextGreater[pop()] ← y
                push y
            return [nextGreater.get(x, -1) for x in nums1]
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> nextGreaterElement(vector<int>& nums1, vector<int>& nums2) {
                      unordered_map<int, int> nextGreater;
                      vector<int> st;
                      for (int y : nums2) {
                          while (!st.empty() && st.back() < y) {
                              nextGreater[st.back()] = y;
                              st.pop_back();
                          }
                          st.push_back(y);
                      }
                      vector<int> answer;
                      for (int x : nums1) answer.push_back(nextGreater.count(x) ? nextGreater[x] : -1);
                      return answer;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[] nextGreaterElement(int[] nums1, int[] nums2) {
                      Map<Integer, Integer> nextGreater = new HashMap<>();
                      Deque<Integer> stack = new ArrayDeque<>();
                      for (int y : nums2) {
                          while (!stack.isEmpty() && stack.peek() < y) nextGreater.put(stack.pop(), y);
                          stack.push(y);
                      }
                      int[] answer = new int[nums1.length];
                      for (int i = 0; i < nums1.length; i++) answer[i] = nextGreater.getOrDefault(nums1[i], -1);
                      return answer;
                  }
              }
            `,
            javascript: code`
              var nextGreaterElement = function (nums1, nums2) {
                const nextGreater = new Map();
                const stack = [];
                for (const y of nums2) {
                  while (stack.length && stack[stack.length - 1] < y) nextGreater.set(stack.pop(), y);
                  stack.push(y);
                }
                return nums1.map((x) => nextGreater.get(x) ?? -1);
              };
            `,
          },
          correctness: 'The stack is always decreasing, so when `y` arrives every popped value is smaller than `y` and had nothing greater between it and `y` (otherwise it would have been popped earlier). So `y` is its next greater element. Values never popped have none.',
          edgeCases: ['Distinct values make value-keyed maps safe.', 'Each value is pushed and popped at most once: O(n).', 'Queries for values left on the stack return `-1`.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'monotonic-stack',
      headline: 'The waiting-room stack',
      body: 'One pass over `nums2` with a decreasing stack resolves every next-greater query, and a map answers each question in O(1). Learn this once and a whole family of problems becomes routine.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for a monotonic stack', body: 'Any "next greater/smaller to the right" question is a stack pass.' },
      { kind: 'optimize', title: 'Optimize with precomputation', body: 'Answer every element once, then look up queries in O(1).' },
      { kind: 'avoid', title: 'Avoid rescanning per query', body: 'O(m·n) is fine here, but it does not scale to the follow-ups.' },
      { kind: 'watch', title: 'Watch the stack direction', body: 'Pop while the top is **smaller** than the incoming value; the stack stays decreasing.' },
    ],
  },
});
