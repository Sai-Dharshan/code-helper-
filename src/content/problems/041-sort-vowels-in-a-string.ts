import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 41,
  slug: 'sort-vowels-in-a-string',
  title: 'Sort Vowels in a String',
  leetcodeNumber: 2785,
  leetcodeUrl: leetcodeUrl('sort-vowels-in-a-string'),
  difficulty: 'Medium',
  topics: ['sorting', 'string'],
  primaryTopic: 'sorting',

  statement: md`
    Given a string \`s\`, return a new string where every **consonant stays in its position** and the **vowels** are rearranged into **non-decreasing ASCII order** in the positions where vowels were.

    Vowels are \`a, e, i, o, u\` in either case. In ASCII every uppercase letter comes before every lowercase letter.
  `,
  examples: [
    { input: 's = "lEetcOde"', output: '"lEOtcede"', explanation: 'The vowels E, e, O, e sort to E, O, e, e (uppercase first).' },
    { input: 's = "lYmpH"', output: '"lYmpH"', explanation: 'There are no vowels.' },
  ],
  constraints: ['`1 <= s.length <= 10^5`', '`s` contains only English letters'],

  approaches: [
    {
      id: 'collect-and-sort',
      name: 'Collect, Sort, Put Back',
      badges: ['TOP PICK'],
      recommended: true,
      time: { value: 'O(n log n)', note: 'Sorting up to n vowels.' },
      space: { value: 'O(n)', note: 'The extracted vowels and the output.' },
      strength: 'Short, obviously correct, and uses the standard sort.',
      bestFor: 'Interviews and production.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Pull the vowels out, sort them, then walk the string again, replacing each vowel position with the next sorted vowel.',
          steps: [
            'Collect every vowel from `s`.',
            'Sort them; default character order is ASCII, which puts uppercase first.',
            'Rebuild: keep consonants, and fill vowel slots from the sorted list in order.',
          ],
          proTip: '**Sort a subsequence in place by "extract, sort, re-insert".** The slot positions stay fixed; only the values move. The same trick sorts only the even indexes, only the negatives, and so on.',
          pitfall: 'Sorting case-insensitively. The problem wants ASCII order, so `"aA"` becomes `"Aa"`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `"lEetcOde"`.',
          columns: ['step', 'value'],
          rows: [
            { note: 'Vowels in order of appearance.', cells: ['collected', 'E e O e'] },
            { note: 'ASCII sort: `E (69) < O (79) < e (101)`.', cells: ['sorted', 'E O e e'], highlight: [1] },
            { note: 'Refill slots 1, 2, 5 and 7.', cells: ['result', 'lEOtcede'], highlight: [1] },
          ],
          pseudocode: code`
            vowels ← sorted(ch for ch in s if ch is a vowel)
            k ← 0
            for each position i in s
                if s[i] is a vowel: out[i] ← vowels[k];  k++
                else: out[i] ← s[i]
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string sortVowels(string s) {
                      auto isVowel = [](char c) { return string("aeiouAEIOU").find(c) != string::npos; };
                      string vowels;
                      for (char c : s) if (isVowel(c)) vowels += c;
                      sort(vowels.begin(), vowels.end());
                      int k = 0;
                      for (char& c : s) if (isVowel(c)) c = vowels[k++];
                      return s;
                  }
              };
            `,
            java: code`
              class Solution {
                  public String sortVowels(String s) {
                      String vowelSet = "aeiouAEIOU";
                      StringBuilder vowels = new StringBuilder();
                      for (char c : s.toCharArray()) if (vowelSet.indexOf(c) >= 0) vowels.append(c);
                      char[] sorted = vowels.toString().toCharArray();
                      Arrays.sort(sorted);
                      char[] out = s.toCharArray();
                      int k = 0;
                      for (int i = 0; i < out.length; i++) if (vowelSet.indexOf(out[i]) >= 0) out[i] = sorted[k++];
                      return new String(out);
                  }
              }
            `,
            javascript: code`
              var sortVowels = function (s) {
                const isVowel = (c) => 'aeiouAEIOU'.includes(c);
                const vowels = [...s].filter(isVowel).sort(); // default sort compares UTF-16 code units
                let k = 0;
                return [...s].map((c) => (isVowel(c) ? vowels[k++] : c)).join('');
              };
            `,
          },
          correctness: 'Consonants are copied unchanged, and the vowel positions receive exactly the original vowels in sorted order, which is the definition.',
          edgeCases: ['No vowels: the string is unchanged.', 'Uppercase vowels sort before all lowercase ones.', 'Strings are immutable in Java and JS, so build a new one.'],
        },
      ],
    },
    {
      id: 'counting-sort',
      name: 'Counting Sort over 10 Vowels',
      badges: ['O(n) TIME'],
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Two passes; the alphabet of vowels is fixed at 10.' },
      space: { value: 'O(n)', note: 'The output (counts are O(1)).' },
      strength: 'Linear time: only 10 distinct values ever need sorting.',
      bestFor: 'Large inputs, and as a counting-sort exercise.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'There are only 10 possible vowels. Count how many of each appear, then hand them out in ASCII order (`A E I O U a e i o u`) as you meet vowel slots.',
          steps: [
            'Count each vowel’s occurrences.',
            'Walk the string with a pointer `k` into the ordered vowel list `"AEIOUaeiou"`.',
            'At a vowel slot, advance `k` past vowels with count 0, write `order[k]`, and decrement its count.',
            'Copy consonants as they are.',
          ],
          proTip: '**Small value range → counting sort.** When the values come from a tiny fixed set (letters, digits, colours), counting beats comparison sorting: O(n + k) instead of O(n log n).',
          pitfall: 'Ordering the vowel list as `"aeiouAEIOU"`. ASCII puts uppercase first, so the order must be `"AEIOUaeiou"`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `"lEetcOde"`.',
          columns: ['slot', 'char', 'next vowel to place', 'output so far'],
          rows: [
            { note: 'The counts are `E:1, O:1, e:2`.', cells: ['0', 'l', '–', 'l'] },
            { note: 'The first vowel in ASCII order is E.', cells: ['1', 'E', 'E', 'lE'], highlight: [2] },
            { note: 'E is used up; the next is O.', cells: ['2', 'e', 'O', 'lEO'], highlight: [2] },
            { note: 'O is used up; place e.', cells: ['5', 'O', 'e', 'lEOtce'], highlight: [2] },
            { note: 'The last e. Done.', cells: ['7', 'e', 'e', 'lEOtcede'], highlight: [2] },
          ],
          pseudocode: code`
            order ← "AEIOUaeiou";  count ← occurrences of each vowel in s
            k ← 0
            for each ch in s
                if ch is a vowel
                    while count[order[k]] = 0: k++
                    output order[k];  count[order[k]]--
                else output ch
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string sortVowels(string s) {
                      const string order = "AEIOUaeiou";
                      int count[128] = {0};
                      for (char c : s) count[(int)c]++;
                      int k = 0;
                      for (char& c : s) {
                          if (order.find(c) == string::npos) continue;
                          while (count[(int)order[k]] == 0) k++;
                          c = order[k];
                          count[(int)order[k]]--;
                      }
                      return s;
                  }
              };
            `,
            java: code`
              class Solution {
                  public String sortVowels(String s) {
                      String order = "AEIOUaeiou";
                      int[] count = new int[128];
                      for (char c : s.toCharArray()) count[c]++;
                      char[] out = s.toCharArray();
                      int k = 0;
                      for (int i = 0; i < out.length; i++) {
                          if (order.indexOf(out[i]) < 0) continue;
                          while (count[order.charAt(k)] == 0) k++;
                          out[i] = order.charAt(k);
                          count[order.charAt(k)]--;
                      }
                      return new String(out);
                  }
              }
            `,
            javascript: code`
              var sortVowels = function (s) {
                const order = 'AEIOUaeiou';
                const count = {};
                for (const c of s) count[c] = (count[c] ?? 0) + 1;
                let k = 0;
                let out = '';
                for (const c of s) {
                  if (!order.includes(c)) { out += c; continue; }
                  while (!count[order[k]]) k++;
                  out += order[k];
                  count[order[k]]--;
                }
                return out;
              };
            `,
          },
          correctness: 'The vowel slots are filled left to right with all copies of `A`, then `E`, …, then `u`, which is exactly the vowels in sorted ASCII order.',
          edgeCases: ['The pointer `k` only moves forward: O(10) total skipping.', 'Counting all letters (array of 128) is fine; only vowel counts are read.', 'No vowels: every character takes the consonant branch.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'collect-and-sort',
      headline: 'Extract, sort, re-insert',
      body: 'Pulling the vowels out, sorting them and putting them back is short and clearly correct. Since there are only 10 vowel values, counting sort makes it linear if asked.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for extract/sort/re-insert', body: 'Sorting a subset of positions keeps the slots and moves only the values.' },
      { kind: 'optimize', title: 'Optimize with counting sort', body: 'Ten possible values means O(n) with ten counters.' },
      { kind: 'avoid', title: 'Avoid case-insensitive comparisons', body: 'ASCII order is required: uppercase before lowercase.' },
      { kind: 'watch', title: 'Watch which letters are vowels', body: 'Exactly `aeiouAEIOU`; `y` is a consonant here.' },
    ],
  },
});
