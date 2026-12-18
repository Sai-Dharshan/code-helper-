import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 43,
  slug: 'intersection-of-two-arrays',
  title: 'Intersection of Two Arrays',
  leetcodeNumber: 349,
  leetcodeUrl: leetcodeUrl('intersection-of-two-arrays'),
  difficulty: 'Easy',
  topics: ['hash-table', 'sorting', 'two-pointers', 'binary-search'],
  primaryTopic: 'hash-table',

  statement: md`
    Given two integer arrays \`nums1\` and \`nums2\`, return the values that appear in **both**. Each value appears **once** in the result, and the result can be in any order.
  `,
  examples: [
    { input: 'nums1 = [1,2,2,1], nums2 = [2,2]', output: '[2]' },
    { input: 'nums1 = [4,9,5], nums2 = [9,4,9,8,4]', output: '[9,4]', explanation: '[4,9] is also accepted.' },
  ],
  constraints: ['`1 <= nums1.length, nums2.length <= 1000`', '`0 <= nums1[i], nums2[i] <= 1000`'],

  approaches: [
    {
      id: 'brute-force',
      name: 'Nested Membership Checks',
      time: { value: 'O(m·n)', note: 'Each element of nums1 scans nums2.', rank: 3 },
      space: { value: 'O(1)', note: 'Besides the output.' },
      strength: 'No extra data structures.',
      bestFor: 'Tiny arrays and as an oracle.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'For each value in `nums1`, check whether it is in `nums2` and not already in the result.',
          steps: ['Loop over `nums1`.', 'If `x` is in `nums2` (linear scan) and not yet in `result`, append it.'],
          proTip: '**Membership tests drive the cost.** Turning "is x in this list?" from O(n) into O(1) with a hash set is the most common speed-up in array problems.',
          pitfall: 'Forgetting to de-duplicate: `[1,2,2,1]` and `[2,2]` would give `[2,2]`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 1.',
          columns: ['x', 'in nums2?', 'already in result?', 'result'],
          rows: [
            { note: '1 is not in nums2.', cells: ['1', 'no', '–', '[]'] },
            { note: 'Add 2.', cells: ['2', 'yes', 'no', '[2]'], highlight: [3] },
            { note: 'A duplicate: skip it.', cells: ['2', 'yes', 'yes', '[2]'] },
            { note: 'Still not in nums2. Answer **[2]**.', cells: ['1', 'no', '–', '[2]'] },
          ],
          pseudocode: code`
            result ← []
            for x in nums1
                if x in nums2 and x not in result: result.append(x)
            return result
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> intersection(vector<int>& nums1, vector<int>& nums2) {
                      vector<int> result;
                      for (int x : nums1) {
                          bool inB = find(nums2.begin(), nums2.end(), x) != nums2.end();
                          bool seen = find(result.begin(), result.end(), x) != result.end();
                          if (inB && !seen) result.push_back(x);
                      }
                      return result;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[] intersection(int[] nums1, int[] nums2) {
                      List<Integer> result = new ArrayList<>();
                      for (int x : nums1) {
                          boolean inB = false;
                          for (int y : nums2) if (y == x) { inB = true; break; }
                          if (inB && !result.contains(x)) result.add(x);
                      }
                      return result.stream().mapToInt(Integer::intValue).toArray();
                  }
              }
            `,
            javascript: code`
              var intersection = function (nums1, nums2) {
                const result = [];
                for (const x of nums1) if (nums2.includes(x) && !result.includes(x)) result.push(x);
                return result;
              };
            `,
          },
          correctness: 'A value is added exactly when it occurs in both arrays, and only the first time it is seen.',
          edgeCases: ['No common values: `[]`.', 'Heavy duplicates are reduced to one copy.', 'O(m·n) is fine for 1000 × 1000.'],
        },
      ],
    },
    {
      id: 'hash-sets',
      name: 'Set Intersection',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(m + n)', note: 'Build a set, then probe it.' },
      space: { value: 'O(m + n)', note: 'The sets.' },
      strength: 'Linear, and de-duplication comes for free.',
      bestFor: 'Interviews and production.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Sets give O(1) membership checks and automatically remove duplicates. Intersect them.',
          steps: ['Build `set1` from `nums1`.', 'Collect each `y` in `nums2` that is in `set1`, into a result set.', 'Return the result as a list.'],
          proTip: '**Sets answer "unique and common" questions.** Union, intersection and difference are one call each in most languages.',
          pitfall: 'Removing from the probe set while iterating over it, which some languages reject. Build a separate result set instead.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on Example 2.',
          columns: ['step', 'value'],
          rows: [
            { note: 'Duplicates vanish.', cells: ['set(nums1)', '{4, 9, 5}'] },
            { note: 'Duplicates vanish.', cells: ['set(nums2)', '{9, 4, 8}'] },
            { note: 'Common to both.', cells: ['∩', '{9, 4}'], highlight: [1] },
          ],
          pseudocode: code`
            return list(set(nums1) ∩ set(nums2))
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> intersection(vector<int>& nums1, vector<int>& nums2) {
                      unordered_set<int> a(nums1.begin(), nums1.end()), common;
                      for (int y : nums2) if (a.count(y)) common.insert(y);
                      return vector<int>(common.begin(), common.end());
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[] intersection(int[] nums1, int[] nums2) {
                      Set<Integer> a = new HashSet<>();
                      for (int x : nums1) a.add(x);
                      Set<Integer> common = new HashSet<>();
                      for (int y : nums2) if (a.contains(y)) common.add(y);
                      return common.stream().mapToInt(Integer::intValue).toArray();
                  }
              }
            `,
            javascript: code`
              var intersection = function (nums1, nums2) {
                const a = new Set(nums1);
                return [...new Set(nums2.filter((y) => a.has(y)))];
              };
            `,
          },
          correctness: 'Values that occur in both arrays are exactly the members of both sets, and set semantics guarantee each appears once.',
          edgeCases: ['The output order follows the set; any order is accepted.', 'Build the set from the smaller array to save memory.', 'Values are small (≤ 1000), so a boolean array also works.'],
        },
      ],
    },
    {
      id: 'sort-two-pointers',
      name: 'Sort Both, Walk Together',
      badges: ['LOW MEMORY'],
      time: { value: 'O(m log m + n log n)', note: 'Sorting dominates; the walk is linear.', rank: 3 },
      space: { value: 'O(1)', note: 'Extra space beyond the sort and the output.' },
      strength: 'No hash sets; the output comes out sorted for free.',
      bestFor: 'Pre-sorted inputs, or when hashing is unavailable or too costly.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Once both arrays are sorted, advance whichever pointer points at the smaller value; equal values are common elements.',
          steps: [
            'Sort both arrays.',
            'If `a[i] < b[j]`, then `i++`; if `a[i] > b[j]`, then `j++`.',
            'If they are equal, append the value unless it equals the last appended, then advance both.',
          ],
          proTip: '**Sorted inputs → two pointers.** Merge, intersect and difference of sorted lists all walk two pointers in lock-step, with no extra memory.',
          pitfall: 'Advancing only one pointer on a match. The same pair keeps matching, which risks an infinite loop.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[4,5,9]` and `[4,4,8,9,9]` (Example 2 sorted).',
          columns: ['a[i]', 'b[j]', 'action', 'result'],
          rows: [
            { note: 'Equal: take 4.', cells: ['4', '4', 'take, i++, j++', '[4]'], highlight: [3] },
            { note: '5 > 4.', cells: ['5', '4', 'j++', '[4]'] },
            { note: '5 < 8.', cells: ['5', '8', 'i++', '[4]'] },
            { note: '9 > 8.', cells: ['9', '8', 'j++', '[4]'] },
            { note: 'Equal: take 9. `a` is exhausted.', cells: ['9', '9', 'take', '[4, 9]'], highlight: [3] },
          ],
          pseudocode: code`
            sort a, b;  i ← j ← 0;  result ← []
            while i < len(a) and j < len(b)
                if a[i] < b[j]: i++
                else if a[i] > b[j]: j++
                else
                    if result empty or last(result) ≠ a[i]: append a[i]
                    i++;  j++
            return result
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> intersection(vector<int>& nums1, vector<int>& nums2) {
                      sort(nums1.begin(), nums1.end());
                      sort(nums2.begin(), nums2.end());
                      vector<int> result;
                      int i = 0, j = 0;
                      while (i < (int)nums1.size() && j < (int)nums2.size()) {
                          if (nums1[i] < nums2[j]) i++;
                          else if (nums1[i] > nums2[j]) j++;
                          else {
                              if (result.empty() || result.back() != nums1[i]) result.push_back(nums1[i]);
                              i++;
                              j++;
                          }
                      }
                      return result;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[] intersection(int[] nums1, int[] nums2) {
                      Arrays.sort(nums1);
                      Arrays.sort(nums2);
                      List<Integer> result = new ArrayList<>();
                      int i = 0, j = 0;
                      while (i < nums1.length && j < nums2.length) {
                          if (nums1[i] < nums2[j]) i++;
                          else if (nums1[i] > nums2[j]) j++;
                          else {
                              if (result.isEmpty() || result.get(result.size() - 1) != nums1[i]) result.add(nums1[i]);
                              i++;
                              j++;
                          }
                      }
                      return result.stream().mapToInt(Integer::intValue).toArray();
                  }
              }
            `,
            javascript: code`
              var intersection = function (nums1, nums2) {
                const a = [...nums1].sort((x, y) => x - y), b = [...nums2].sort((x, y) => x - y);
                const result = [];
                let i = 0, j = 0;
                while (i < a.length && j < b.length) {
                  if (a[i] < b[j]) i++;
                  else if (a[i] > b[j]) j++;
                  else {
                    if (result[result.length - 1] !== a[i]) result.push(a[i]);
                    i++;
                    j++;
                  }
                }
                return result;
              };
            `,
          },
          correctness: 'In sorted order, the smaller of `a[i]` and `b[j]` cannot appear in the other array at or after the current pointer, so skipping it is safe. Equal values are common, and comparing with the last appended value removes duplicates.',
          edgeCases: ['JS needs a numeric comparator for `sort`.', 'The result comes out sorted.', 'Java’s `result.get(...) != nums1[i]` unboxes the `Integer`, so it compares values correctly.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'hash-sets',
      headline: 'Intersect two sets',
      body: 'Sets turn membership into O(1) and handle duplicates automatically, giving linear time in a couple of lines. Mention sort-plus-two-pointers when memory is tight or the inputs are already sorted.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for hash sets', body: '"Unique values in common" is a set intersection.' },
      { kind: 'optimize', title: 'Optimize memory with sorting', body: 'Two pointers over sorted arrays need no hash table.' },
      { kind: 'avoid', title: 'Avoid list membership in loops', body: '`x in list` is O(n), and inside a loop it becomes O(n²).' },
      { kind: 'watch', title: 'Watch duplicates', body: 'Each common value must appear exactly once in the output.' },
    ],
  },
});
