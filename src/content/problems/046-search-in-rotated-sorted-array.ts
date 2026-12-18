import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 46,
  slug: 'search-in-rotated-sorted-array',
  title: 'Search in Rotated Sorted Array',
  leetcodeNumber: 33,
  leetcodeUrl: leetcodeUrl('search-in-rotated-sorted-array'),
  difficulty: 'Medium',
  topics: ['binary-search', 'array'],
  primaryTopic: 'binary-search',

  statement: md`
    An ascending array of **distinct** integers has been rotated at an unknown pivot. For example, \`[0,1,2,4,5,6,7]\` might have become \`[4,5,6,7,0,1,2]\`.

    Given the rotated array \`nums\` and a \`target\`, return the target’s index, or \`-1\` if it is not present. The solution must run in \`O(log n)\` time.
  `,
  examples: [
    { input: 'nums = [4,5,6,7,0,1,2], target = 0', output: '4' },
    { input: 'nums = [4,5,6,7,0,1,2], target = 3', output: '-1' },
    { input: 'nums = [1], target = 0', output: '-1' },
  ],
  constraints: ['`1 <= nums.length <= 5000`', '`-10^4 <= nums[i], target <= 10^4`', 'All values are distinct', '`nums` is an ascending array, possibly rotated'],

  approaches: [
    {
      id: 'linear-scan',
      name: 'Linear Scan',
      time: { value: 'O(n)', note: 'Check every element.' },
      space: { value: 'O(1)', note: 'One index.' },
      strength: 'Ignores the structure entirely, which makes it a perfect oracle.',
      bestFor: 'Testing the binary searches.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Search every element. It is correct, but it wastes the "almost sorted" structure that makes O(log n) possible.',
          steps: ['For each index, compare with `target`.', 'Return the index on a match, or `-1`.'],
          proTip: 'A rotated sorted array is **two sorted runs**. Any time you see sorted pieces, ask how to locate the right piece in O(log n).',
          pitfall: 'Submitting it: the problem explicitly requires O(log n).',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[4,5,6,7,0,1,2]`, `target = 0`.',
          columns: ['i', 'nums[i]', 'match?'],
          rows: [
            { note: 'No match.', cells: ['0–3', '4 5 6 7', 'no'] },
            { note: 'Found at **4**.', cells: ['4', '0', 'yes'], highlight: [2] },
          ],
          pseudocode: code`
            for i in 0 .. n-1: if nums[i] = target: return i
            return -1
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int search(vector<int>& nums, int target) {
                      for (int i = 0; i < (int)nums.size(); i++) if (nums[i] == target) return i;
                      return -1;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int search(int[] nums, int target) {
                      for (int i = 0; i < nums.length; i++) if (nums[i] == target) return i;
                      return -1;
                  }
              }
            `,
            javascript: code`
              var search = function (nums, target) {
                return nums.indexOf(target);
              };
            `,
          },
          correctness: 'Every element is compared with the target.',
          edgeCases: ['Not present: `-1`.', 'Values are distinct, so the index is unique.', 'Too slow for the stated requirement.'],
        },
      ],
    },
    {
      id: 'pivot-then-search',
      name: 'Find the Pivot, Then Binary Search',
      time: { value: 'O(log n)', note: 'Two binary searches.' },
      space: { value: 'O(1)', note: 'A few indexes.' },
      strength: 'Splits the problem into two standard binary searches.',
      bestFor: 'When you also need the rotation point, as in Find Minimum in Rotated Sorted Array.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'First binary-search for the smallest element (the rotation point). Then the target can only be in one of the two sorted runs, so binary-search that run.',
          steps: [
            'Find the pivot: while `lo < hi`, if `nums[mid] > nums[hi]` the minimum is right of mid (`lo = mid + 1`); otherwise `hi = mid`.',
            'If `nums[pivot] <= target <= nums[n-1]`, search `[pivot, n-1]`; otherwise search `[0, pivot-1]`.',
            'Run an ordinary binary search on that run.',
          ],
          proTip: '**Compare with the right end to find a rotation.** `nums[mid] > nums[hi]` means the drop is to the right of mid. It is the cleanest test for "which side holds the minimum".',
          pitfall: 'Comparing `nums[mid]` with `nums[lo]` to find the minimum. In an unrotated array that test sends you the wrong way.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[4,5,6,7,0,1,2]`, `target = 0`.',
          columns: ['phase', 'lo', 'hi', 'mid', 'decision'],
          rows: [
            { note: '7 > 2, so the minimum is to the right.', cells: ['pivot', '0', '6', '3', 'lo = 4'] },
            { note: '1 ≤ 2.', cells: ['pivot', '4', '6', '5', 'hi = 5'] },
            { note: '0 ≤ 1. The pivot is at 4.', cells: ['pivot', '4', '5', '4', 'hi = 4'], highlight: [4] },
            { note: '`0 ≤ 0 ≤ 2`: search the right run.', cells: ['search', '4', '6', '5', '1 > 0: hi = 4'] },
            { note: 'Found at **4**.', cells: ['search', '4', '4', '4', 'match'], highlight: [4] },
          ],
          pseudocode: code`
            lo ← 0;  hi ← n-1
            while lo < hi
                mid ← (lo+hi)/2
                if nums[mid] > nums[hi]: lo ← mid+1 else hi ← mid
            pivot ← lo
            [lo, hi] ← [pivot, n-1] if nums[pivot] ≤ target ≤ nums[n-1] else [0, pivot-1]
            ordinary binary search for target in [lo, hi]
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int search(vector<int>& nums, int target) {
                      int n = nums.size(), lo = 0, hi = n - 1;
                      while (lo < hi) {
                          int mid = lo + (hi - lo) / 2;
                          if (nums[mid] > nums[hi]) lo = mid + 1;
                          else hi = mid;
                      }
                      int pivot = lo;
                      if (nums[pivot] <= target && target <= nums[n - 1]) { lo = pivot; hi = n - 1; }
                      else { lo = 0; hi = pivot - 1; }
                      while (lo <= hi) {
                          int mid = lo + (hi - lo) / 2;
                          if (nums[mid] == target) return mid;
                          if (nums[mid] < target) lo = mid + 1;
                          else hi = mid - 1;
                      }
                      return -1;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int search(int[] nums, int target) {
                      int n = nums.length, lo = 0, hi = n - 1;
                      while (lo < hi) {
                          int mid = lo + (hi - lo) / 2;
                          if (nums[mid] > nums[hi]) lo = mid + 1;
                          else hi = mid;
                      }
                      int pivot = lo;
                      if (nums[pivot] <= target && target <= nums[n - 1]) { lo = pivot; hi = n - 1; }
                      else { lo = 0; hi = pivot - 1; }
                      while (lo <= hi) {
                          int mid = lo + (hi - lo) / 2;
                          if (nums[mid] == target) return mid;
                          if (nums[mid] < target) lo = mid + 1;
                          else hi = mid - 1;
                      }
                      return -1;
                  }
              }
            `,
            javascript: code`
              var search = function (nums, target) {
                const n = nums.length;
                let lo = 0, hi = n - 1;
                while (lo < hi) {
                  const mid = (lo + hi) >> 1;
                  if (nums[mid] > nums[hi]) lo = mid + 1;
                  else hi = mid;
                }
                const pivot = lo;
                if (nums[pivot] <= target && target <= nums[n - 1]) { lo = pivot; hi = n - 1; }
                else { lo = 0; hi = pivot - 1; }
                while (lo <= hi) {
                  const mid = (lo + hi) >> 1;
                  if (nums[mid] === target) return mid;
                  if (nums[mid] < target) lo = mid + 1;
                  else hi = mid - 1;
                }
                return -1;
              };
            `,
          },
          correctness: 'The pivot search keeps the minimum inside `[lo, hi]`: if `nums[mid] > nums[hi]`, the drop lies right of mid. The two runs `[0, pivot)` and `[pivot, n)` are each sorted, and the range check picks the only run that could contain the target.',
          edgeCases: ['Not rotated: the pivot is 0, and the right run is the whole array.', 'A target smaller than everything: the left run is empty (`hi = -1`), so the loop is skipped.', 'Single element: the pivot is 0.'],
        },
      ],
    },
    {
      id: 'one-pass-binary',
      name: 'One-Pass Binary Search',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(log n)', note: 'A single binary search.' },
      space: { value: 'O(1)', note: 'Two indexes.' },
      strength: 'One loop: at every step, at least one half is sorted, and you can tell which.',
      bestFor: 'Interviews: the canonical answer.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Split at `mid`. At least one half, `[lo, mid]` or `[mid, hi]`, is sorted. Check whether the target falls in that sorted half’s range; if so, go there, otherwise go to the other half.',
          steps: [
            'If `nums[mid] == target`, return `mid`.',
            'If `nums[lo] <= nums[mid]`, the left half is sorted: go left if `nums[lo] <= target < nums[mid]`, else right.',
            'Otherwise the right half is sorted: go right if `nums[mid] < target <= nums[hi]`, else left.',
            'Return `-1` when the range is empty.',
          ],
          proTip: '**Find the half you can reason about.** When the data is only partly ordered, look for the piece whose order you can prove, and decide using it alone.',
          pitfall: 'Using `<` instead of `<=` in `nums[lo] <= nums[mid]`. When `lo == mid` (two elements left), the left half is a single element and counts as sorted.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[4,5,6,7,0,1,2]`, `target = 0`.',
          columns: ['lo', 'hi', 'mid', 'sorted half', 'target in it?', 'move'],
          rows: [
            { note: '`4 ≤ 7`: the left half `[4..7]` is sorted, and 0 is not in it.', cells: ['0', '6', '3', 'left 4–7', 'no', 'lo = 4'], highlight: [5] },
            { note: '`0 ≤ 1`: the left half `[0..1]` is sorted, and 0 is in it.', cells: ['4', '6', '5', 'left 0–1', 'yes', 'hi = 4'], highlight: [5] },
            { note: '`nums[4] == 0`: return **4**.', cells: ['4', '4', '4', '–', '–', 'found'], highlight: [5] },
          ],
          pseudocode: code`
            lo ← 0;  hi ← n-1
            while lo ≤ hi
                mid ← (lo+hi)/2
                if nums[mid] = target: return mid
                if nums[lo] ≤ nums[mid]                       ▹ left half sorted
                    if nums[lo] ≤ target < nums[mid]: hi ← mid-1 else lo ← mid+1
                else                                          ▹ right half sorted
                    if nums[mid] < target ≤ nums[hi]: lo ← mid+1 else hi ← mid-1
            return -1
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int search(vector<int>& nums, int target) {
                      int lo = 0, hi = nums.size() - 1;
                      while (lo <= hi) {
                          int mid = lo + (hi - lo) / 2;
                          if (nums[mid] == target) return mid;
                          if (nums[lo] <= nums[mid]) {
                              if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                              else lo = mid + 1;
                          } else {
                              if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                              else hi = mid - 1;
                          }
                      }
                      return -1;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int search(int[] nums, int target) {
                      int lo = 0, hi = nums.length - 1;
                      while (lo <= hi) {
                          int mid = lo + (hi - lo) / 2;
                          if (nums[mid] == target) return mid;
                          if (nums[lo] <= nums[mid]) {
                              if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                              else lo = mid + 1;
                          } else {
                              if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                              else hi = mid - 1;
                          }
                      }
                      return -1;
                  }
              }
            `,
            javascript: code`
              var search = function (nums, target) {
                let lo = 0, hi = nums.length - 1;
                while (lo <= hi) {
                  const mid = (lo + hi) >> 1;
                  if (nums[mid] === target) return mid;
                  if (nums[lo] <= nums[mid]) {
                    if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                    else lo = mid + 1;
                  } else {
                    if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                    else hi = mid - 1;
                  }
                }
                return -1;
              };
            `,
          },
          correctness: 'A rotated sorted range split at `mid` always has a sorted half, identified by comparing its endpoints. If the target lies within the sorted half’s value range it can only be there; otherwise it can only be in the other half. Either way, half the range is discarded.',
          edgeCases: ['`lo == mid` (two elements): `<=` treats the single-element left half as sorted.', 'An unrotated array behaves like plain binary search.', 'Values are distinct; with duplicates (Search II) this test breaks down.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'one-pass-binary',
      headline: 'One half is always sorted',
      body: 'At every split, one side is in order and you can test whether the target belongs there, so it is a single binary search. Finding the pivot first is a good alternative if the one-pass conditions feel slippery.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for "which half is sorted?"', body: 'Compare `nums[lo]` with `nums[mid]` to find the ordered half, then range-check the target.' },
      { kind: 'optimize', title: 'Optimize to one loop', body: 'You do not need the pivot explicitly; one search suffices.' },
      { kind: 'avoid', title: 'Avoid linear scans', body: 'O(n) violates the stated requirement.' },
      { kind: 'watch', title: 'Watch the boundary inequalities', body: 'Use `nums[lo] <= nums[mid]` and half-open target checks (`<= … <`); off-by-one errors here are the classic bug.' },
    ],
  },
});
