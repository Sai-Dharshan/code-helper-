import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 60,
  slug: 'merge-intervals',
  title: 'Merge Intervals',
  leetcodeNumber: 56,
  leetcodeUrl: leetcodeUrl('merge-intervals'),
  difficulty: 'Medium',
  topics: ['intervals', 'sorting', 'array'],
  primaryTopic: 'intervals',

  statement: md`
    Given a list of intervals \`[start, end]\`, merge every group of **overlapping** intervals and return the non-overlapping intervals that cover the same points, sorted by start.

    Intervals that only touch (such as \`[1,4]\` and \`[4,5]\`) count as overlapping.
  `,
  examples: [
    { input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]' },
    { input: 'intervals = [[1,4],[4,5]]', output: '[[1,5]]' },
    { input: 'intervals = [[4,7],[1,4]]', output: '[[1,7]]', explanation: 'The input is not necessarily sorted.' },
  ],
  constraints: ['`1 <= intervals.length <= 10^4`', '`0 <= start <= end <= 10^4`'],

  approaches: [
    {
      id: 'repeat-merge',
      name: 'Merge Any Overlapping Pair Until None Remain',
      time: { value: 'O(n^3)', note: 'Up to n merges, each found by an O(n²) pair search.' },
      space: { value: 'O(n)', note: 'A working copy of the intervals.' },
      strength: 'Needs no ordering insight: just keep merging.',
      bestFor: 'A test oracle for the sweep.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Find any two intervals that overlap, replace them with their union, and repeat until no pair overlaps. Sort the survivors at the end.',
          steps: [
            'Two intervals overlap if `a.start <= b.end` and `b.start <= a.end`.',
            'Replace an overlapping pair with `[min(starts), max(ends)]`.',
            'Repeat until a full pass finds no overlapping pair; return the result sorted.',
          ],
          proTip: '**Pairwise overlap test:** `a.start ≤ b.end and b.start ≤ a.end`. Memorise it: every interval problem uses it.',
          pitfall: 'Stopping after one pass. A merge can create a bigger interval that now overlaps something already checked.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[[1,3],[8,10],[2,6]]`.',
          columns: ['round', 'pair merged', 'intervals'],
          rows: [
            { note: '[1,3] and [2,6] overlap.', cells: ['1', '[1,3] + [2,6]', '[1,6] [8,10]'], highlight: [2] },
            { note: 'Nothing else overlaps; sort the result.', cells: ['2', '–', '[1,6] [8,10]'] },
          ],
          pseudocode: code`
            repeat
                find i < j with intervals[i], intervals[j] overlapping
                if none: break
                replace them with [min starts, max ends]
            return sorted(intervals)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<vector<int>> merge(vector<vector<int>>& intervals) {
                      vector<vector<int>> items = intervals;
                      bool merged = true;
                      while (merged) {
                          merged = false;
                          for (int i = 0; i < (int)items.size() && !merged; i++)
                              for (int j = i + 1; j < (int)items.size(); j++)
                                  if (items[i][0] <= items[j][1] && items[j][0] <= items[i][1]) {
                                      items[i] = {min(items[i][0], items[j][0]), max(items[i][1], items[j][1])};
                                      items.erase(items.begin() + j);
                                      merged = true;
                                      break;
                                  }
                      }
                      sort(items.begin(), items.end());
                      return items;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[][] merge(int[][] intervals) {
                      List<int[]> items = new ArrayList<>();
                      for (int[] iv : intervals) items.add(iv.clone());
                      boolean merged = true;
                      while (merged) {
                          merged = false;
                          outer:
                          for (int i = 0; i < items.size(); i++)
                              for (int j = i + 1; j < items.size(); j++) {
                                  int[] a = items.get(i), b = items.get(j);
                                  if (a[0] <= b[1] && b[0] <= a[1]) {
                                      items.set(i, new int[] {Math.min(a[0], b[0]), Math.max(a[1], b[1])});
                                      items.remove(j);
                                      merged = true;
                                      break outer;
                                  }
                              }
                      }
                      items.sort((x, y) -> x[0] - y[0]);
                      return items.toArray(new int[0][]);
                  }
              }
            `,
            javascript: code`
              var merge = function (intervals) {
                const items = intervals.map((iv) => [...iv]);
                let merged = true;
                while (merged) {
                  merged = false;
                  outer: for (let i = 0; i < items.length; i++)
                    for (let j = i + 1; j < items.length; j++) {
                      const [a, b] = [items[i], items[j]];
                      if (a[0] <= b[1] && b[0] <= a[1]) {
                        items[i] = [Math.min(a[0], b[0]), Math.max(a[1], b[1])];
                        items.splice(j, 1);
                        merged = true;
                        break outer;
                      }
                    }
                }
                return items.sort((x, y) => x[0] - y[0]);
              };
            `,
          },
          correctness: 'Each merge replaces two overlapping intervals with their union, which covers exactly the same points. It stops only when no two intervals overlap, which is the required output.',
          edgeCases: ['Touching intervals merge (`<=`).', 'A contained interval merges into the larger one.', 'Cubic time: only for small inputs.'],
        },
      ],
    },
    {
      id: 'sort-and-sweep',
      name: 'Sort by Start, Then Sweep',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n log n)', note: 'Sorting dominates; the sweep is linear.' },
      space: { value: 'O(n)', note: 'The output (plus sort space).' },
      strength: 'After sorting, an interval can only overlap the block you are currently building.',
      bestFor: 'Interviews: the template for every interval problem.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Sort by start. Then each interval either overlaps the **last merged block** (extend its end) or starts after it (open a new block). Nothing further back can overlap it.',
          steps: [
            'Sort the intervals by start.',
            'For each `[start, end]`: if `start <= last.end`, set `last.end = max(last.end, end)`.',
            'Otherwise append `[start, end]` as a new block.',
            'Return the blocks.',
          ],
          proTip: '**Sort intervals by start, then sweep.** Insert Interval, Meeting Rooms, Non-overlapping Intervals and Minimum Arrows all follow from this one move.',
          pitfall: 'Setting `last.end = end` instead of `max(last.end, end)`. A contained interval such as `[2,3]` inside `[1,10]` would shrink the block.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1 (already sorted).',
          columns: ['interval', 'overlaps last?', 'merged'],
          rows: [
            { note: 'The first block.', cells: ['[1,3]', '–', '[1,3]'] },
            { note: '`2 <= 3`: extend to 6.', cells: ['[2,6]', 'yes', '[1,6]'], highlight: [2] },
            { note: '`8 > 6`: a new block.', cells: ['[8,10]', 'no', '[1,6] [8,10]'], highlight: [2] },
            { note: 'A new block.', cells: ['[15,18]', 'no', '[1,6] [8,10] [15,18]'], highlight: [2] },
          ],
          pseudocode: code`
            sort intervals by start
            merged ← []
            for [s, e] in intervals
                if merged and s ≤ last(merged).end: last(merged).end ← max(last(merged).end, e)
                else merged.append([s, e])
            return merged
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<vector<int>> merge(vector<vector<int>>& intervals) {
                      sort(intervals.begin(), intervals.end());
                      vector<vector<int>> merged;
                      for (auto& iv : intervals) {
                          if (!merged.empty() && iv[0] <= merged.back()[1])
                              merged.back()[1] = max(merged.back()[1], iv[1]);
                          else
                              merged.push_back(iv);
                      }
                      return merged;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[][] merge(int[][] intervals) {
                      Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
                      List<int[]> merged = new ArrayList<>();
                      for (int[] iv : intervals) {
                          if (!merged.isEmpty() && iv[0] <= merged.get(merged.size() - 1)[1])
                              merged.get(merged.size() - 1)[1] = Math.max(merged.get(merged.size() - 1)[1], iv[1]);
                          else
                              merged.add(new int[] {iv[0], iv[1]});
                      }
                      return merged.toArray(new int[0][]);
                  }
              }
            `,
            javascript: code`
              var merge = function (intervals) {
                const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
                const merged = [];
                for (const [s, e] of sorted) {
                  const last = merged[merged.length - 1];
                  if (last && s <= last[1]) last[1] = Math.max(last[1], e);
                  else merged.push([s, e]);
                }
                return merged;
              };
            `,
          },
          correctness: 'After sorting, every earlier block ends before the current block starts. So a new interval (whose start is at least the current block’s start) can only overlap the current block. Extending or opening a block keeps the output non-overlapping and covering exactly the input points.',
          edgeCases: ['Touching intervals merge because of `<=`.', 'Contained intervals need `max` for the end.', 'Copy the intervals in Java and JS if the caller must not see mutations.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'sort-and-sweep',
      headline: 'Sort by start, extend or open',
      body: 'Once the intervals are sorted, only the last merged block can overlap the next interval, so one linear sweep finishes the job. This is the template behind nearly every interval problem.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for sort-then-sweep', body: 'Sorting by start turns pairwise overlap checks into a single comparison with the last block.' },
      { kind: 'optimize', title: 'Optimize from cubic to n log n', body: 'Repeated pairwise merging is O(n³); sorting first fixes that.' },
      { kind: 'avoid', title: 'Avoid overwriting the end', body: 'Use `max(last.end, end)`, because intervals can be contained in one another.' },
      { kind: 'watch', title: 'Watch touching intervals', body: '`[1,4]` and `[4,5]` overlap here, so compare with `<=`, not `<`.' },
    ],
  },
});
