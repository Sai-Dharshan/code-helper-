import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 62,
  slug: 'task-scheduler',
  title: 'Task Scheduler',
  leetcodeNumber: 621,
  leetcodeUrl: leetcodeUrl('task-scheduler'),
  difficulty: 'Medium',
  topics: ['greedy', 'heap', 'hash-table'],
  primaryTopic: 'greedy',

  statement: md`
    A CPU must run \`tasks\`, where each task is a letter \`A\`–\`Z\` and takes one time unit. In each unit the CPU either runs one task or sits **idle**. Two runs of the **same** letter must be at least \`n\` units apart.

    Tasks can run in any order. Return the **minimum** number of time units needed to finish them all.
  `,
  examples: [
    { input: 'tasks = ["A","A","A","B","B","B"], n = 2', output: '8', explanation: 'A B idle A B idle A B.' },
    { input: 'tasks = ["A","C","A","B","D","B"], n = 1', output: '6', explanation: 'A B C A D B, with no idle time needed.' },
    { input: 'tasks = ["A","A","A","B","B","B"], n = 3', output: '10', explanation: 'A B idle idle A B idle idle A B.' },
  ],
  constraints: ['`1 <= tasks.length <= 10^4`', '`tasks[i]` is an uppercase English letter', '`0 <= n <= 100`'],

  approaches: [
    {
      id: 'heap-simulation',
      name: 'Simulate with a Max-Heap and a Cooldown Queue',
      time: { value: 'O(T log 26)', note: 'One heap operation per time unit T (at most 26 task types).', rank: 4 },
      space: { value: 'O(26)', note: 'The heap and cooldown queue hold at most 26 entries.' },
      strength: 'Builds an actual schedule, which also works if you must output it.',
      bestFor: 'Variants that ask for the schedule itself, or have extra rules.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Each time unit, run the available task with the **most** copies left. A task just run waits in a cooldown queue for `n` units before it can return to the heap.',
          steps: [
            'Put the counts into a max-heap.',
            'Each time unit: if the heap is non-empty, pop the largest count, run it, and if copies remain, queue it with `readyAt = time + n`.',
            'Move any queued task whose `readyAt == time` back into the heap.',
            'Stop when both the heap and the queue are empty; the elapsed time is the answer.',
          ],
          proTip: '**Most-remaining-first** is the greedy rule for cooldown and rearrangement problems (Reorganize String, Rearrange String k Apart). A heap plus a waiting queue implements it.',
          pitfall: 'Picking tasks alphabetically or round-robin. The most frequent task is the bottleneck; delay it and you add idle slots at the end.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `AAABBB`, `n = 2`.',
          columns: ['time', 'run', 'heap after', 'cooling'],
          rows: [
            { note: 'Both have 3; pick A.', cells: ['1', 'A', 'B:3', 'A:2 @3'] },
            { note: 'Run B.', cells: ['2', 'B', '–', 'A:2 @3, B:2 @4'] },
            { note: 'Heap empty: idle. A returns at the end of time 3.', cells: ['3', 'idle', 'A:2', 'B:2 @4'], highlight: [1] },
            { note: 'The pattern repeats: A B idle A B. Total **8**.', cells: ['4–8', 'A B idle A B', '–', '–'] },
          ],
          pseudocode: code`
            heap ← max-heap of counts;  cooling ← queue;  time ← 0
            while heap or cooling
                time++
                if heap: c ← pop;  if c - 1 > 0: cooling.push((time + n, c - 1))
                if cooling.front.readyAt = time: heap.push(cooling.pop().count)
            return time
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int leastInterval(vector<char>& tasks, int n) {
                      int counts[26] = {0};
                      for (char t : tasks) counts[t - 'A']++;
                      priority_queue<int> heap;
                      for (int c : counts) if (c) heap.push(c);
                      queue<pair<int, int>> cooling; // (readyAt, remaining)
                      int time = 0;
                      while (!heap.empty() || !cooling.empty()) {
                          time++;
                          if (!heap.empty()) {
                              int c = heap.top() - 1;
                              heap.pop();
                              if (c) cooling.push({time + n, c});
                          }
                          if (!cooling.empty() && cooling.front().first == time) {
                              heap.push(cooling.front().second);
                              cooling.pop();
                          }
                      }
                      return time;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int leastInterval(char[] tasks, int n) {
                      int[] counts = new int[26];
                      for (char t : tasks) counts[t - 'A']++;
                      PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
                      for (int c : counts) if (c > 0) heap.offer(c);
                      Deque<int[]> cooling = new ArrayDeque<>(); // {readyAt, remaining}
                      int time = 0;
                      while (!heap.isEmpty() || !cooling.isEmpty()) {
                          time++;
                          if (!heap.isEmpty()) {
                              int c = heap.poll() - 1;
                              if (c > 0) cooling.offer(new int[] {time + n, c});
                          }
                          if (!cooling.isEmpty() && cooling.peek()[0] == time) heap.offer(cooling.poll()[1]);
                      }
                      return time;
                  }
              }
            `,
            javascript: code`
              var leastInterval = function (tasks, n) {
                const counts = new Map();
                for (const t of tasks) counts.set(t, (counts.get(t) ?? 0) + 1);
                const heap = [...counts.values()]; // at most 26 entries: sorting is fine
                const cooling = []; // [readyAt, remaining]
                let time = 0;
                while (heap.length || cooling.length) {
                  time++;
                  if (heap.length) {
                    heap.sort((a, b) => b - a);
                    const c = heap.shift() - 1;
                    if (c > 0) cooling.push([time + n, c]);
                  }
                  if (cooling.length && cooling[0][0] === time) heap.push(cooling.shift()[1]);
                }
                return time;
              };
            `,
          },
          correctness: 'Running the task with the most copies left never makes things worse. Any schedule that runs a smaller task instead can swap the two without breaking cooldowns, and it reduces the largest remaining count, which is what forces idle time. The cooldown queue enforces the `n` gap exactly.',
          edgeCases: ['`n = 0`: no cooling, so the time is just `len(tasks)`.', 'A single task type: `(count − 1)·(n + 1) + 1`.', 'The JS version sorts a ≤ 26-element array in place of a heap.'],
        },
      ],
    },
    {
      id: 'frame-formula',
      name: 'Count the Frames',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(T)', note: 'Count the tasks, then use the formula.', rank: 4 },
      space: { value: 'O(1)', note: '26 counters.' },
      strength: 'Turns scheduling into arithmetic: the most frequent task fixes the skeleton.',
      bestFor: 'Interviews: a short derivation with a crisp answer.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Lay out the most frequent task (`top` copies) as a skeleton: `top − 1` frames of length `n + 1`, then a final partial frame with every task that ties for the top count. The other tasks fill the idle gaps.',
          steps: [
            'Count each letter; `top` = the highest count, `tied` = how many letters have it.',
            'Skeleton length: `(top - 1) * (n + 1) + tied`.',
            'If there are more tasks than idle slots to fill, no idling is needed at all, and the answer is `len(tasks)`.',
            'Return `max(skeleton, len(tasks))`.',
          ],
          proTip: '**Find the bottleneck and build around it.** When one resource dominates, its constraints set a lower bound, and you then check whether the rest fit into the gaps.',
          pitfall: 'Forgetting `max(…, len(tasks))`. With many distinct tasks the skeleton underestimates: `AABBCCDE` with `n = 1` needs 8 units, not `(2−1)·2 + 3 = 5`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on the three examples.',
          columns: ['tasks, n', 'top', 'tied', 'skeleton', 'answer'],
          rows: [
            { note: '`(3−1)·3 + 2 = 8`.', cells: ['AAABBB, 2', '3', '2', '8', '8'], highlight: [4] },
            { note: 'The skeleton is `(2−1)·2 + 2 = 4`, but there are 6 tasks.', cells: ['ACABDB, 1', '2', '2', '4', '6'], highlight: [4] },
            { note: '`(3−1)·4 + 2 = 10`.', cells: ['AAABBB, 3', '3', '2', '10', '10'], highlight: [4] },
          ],
          pseudocode: code`
            top ← max count;  tied ← number of letters with count = top
            return max((top - 1)·(n + 1) + tied, len(tasks))
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int leastInterval(vector<char>& tasks, int n) {
                      int counts[26] = {0};
                      for (char t : tasks) counts[t - 'A']++;
                      int top = *max_element(counts, counts + 26);
                      int tied = count(counts, counts + 26, top);
                      return max((top - 1) * (n + 1) + tied, (int)tasks.size());
                  }
              };
            `,
            java: code`
              class Solution {
                  public int leastInterval(char[] tasks, int n) {
                      int[] counts = new int[26];
                      for (char t : tasks) counts[t - 'A']++;
                      int top = 0, tied = 0;
                      for (int c : counts) {
                          if (c > top) { top = c; tied = 1; }
                          else if (c == top) tied++;
                      }
                      return Math.max((top - 1) * (n + 1) + tied, tasks.length);
                  }
              }
            `,
            javascript: code`
              var leastInterval = function (tasks, n) {
                const counts = new Map();
                for (const t of tasks) counts.set(t, (counts.get(t) ?? 0) + 1);
                const values = [...counts.values()];
                const top = Math.max(...values);
                const tied = values.filter((c) => c === top).length;
                return Math.max((top - 1) * (n + 1) + tied, tasks.length);
              };
            `,
          },
          correctness: 'Lower bounds: the most frequent letter needs `top − 1` gaps of `n` between its runs, plus the `tied` letters that finish in the last frame, and the CPU needs at least one unit per task. The greedy schedule achieves the larger of the two, so it is the minimum.',
          edgeCases: ['`n = 0`: the skeleton is `top − 1 + tied ≤ len(tasks)`, so the answer is `len(tasks)`.', 'Every letter tied: the skeleton still has the right length.', 'Up to 10⁴ tasks: the counts fit easily.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'frame-formula',
      headline: 'The most frequent task sets the frame',
      body: 'Lay the most frequent task out with `n` gaps, count the frames, and take the max with the number of tasks. It is O(T) arithmetic. Keep the heap simulation for variants that need the actual schedule.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for the bottleneck formula', body: '`max((top − 1)(n + 1) + tied, len(tasks))` answers the counting question directly.' },
      { kind: 'optimize', title: 'Optimize away the simulation', body: 'You need the length, not the schedule, so skip the heap.' },
      { kind: 'avoid', title: 'Avoid round-robin scheduling', body: 'Ignoring frequencies leaves idle slots at the end.' },
      { kind: 'watch', title: 'Watch ties for the top count', body: 'Every letter tied for the maximum adds one to the last frame.' },
    ],
  },
});
