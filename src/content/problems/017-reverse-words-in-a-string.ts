import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 17,
  slug: 'reverse-words-in-a-string',
  title: 'Reverse Words in a String',
  leetcodeNumber: 151,
  leetcodeUrl: leetcodeUrl('reverse-words-in-a-string'),
  difficulty: 'Medium',
  topics: ['string', 'two-pointers'],
  primaryTopic: 'string',

  statement: md`
    Given a string \`s\`, return its **words in reverse order**, joined by single spaces. A word is a maximal run of non-space characters.

    \`s\` may have leading or trailing spaces and several spaces between words; the result must have none of these. **Follow-up:** if strings are mutable in your language, can you do it with O(1) extra space?
  `,
  examples: [
    { input: 's = "the sky is blue"', output: '"blue is sky the"' },
    { input: 's = "  hello world  "', output: '"world hello"', explanation: 'Leading and trailing spaces are dropped.' },
    { input: 's = "a good   example"', output: '"example good a"', explanation: 'Runs of spaces become a single space.' },
  ],
  constraints: ['`1 <= s.length <= 10^4`', '`s` contains letters, digits and spaces', '`s` has at least one word'],

  approaches: [
    {
      id: 'split-reverse',
      name: 'Split, Reverse, Join',
      badges: ['TOP PICK'],
      recommended: true,
      time: { value: 'O(n)', note: 'Each character is copied a constant number of times.' },
      space: { value: 'O(n)', note: 'The list of words.' },
      strength: 'One line in most languages, and whitespace handling comes for free.',
      bestFor: 'Interviews (as the opener) and production code.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Let the standard library find the words, then reverse the list and join it with single spaces.',
          steps: [
            'Split on whitespace and drop empty pieces. Python’s `split()` with no argument does both.',
            'Reverse the list of words.',
            'Join with `" "`.',
          ],
          proTip: '**Know your split semantics.** `s.split()` collapses runs of whitespace; `s.split(" ")` keeps empty strings. Java’s `split("\\s+")` needs a `trim()` first or it yields a leading empty word.',
          pitfall: 'Splitting on a single space. `"a  b".split(" ")` gives `["a", "", "b"]`, and the empty strings turn into double spaces in the output.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `s = "  hello world  "`.',
          columns: ['step', 'value'],
          rows: [
            { note: 'Whitespace split drops the empty pieces.', cells: ['split', '["hello", "world"]'], highlight: [1] },
            { note: 'Reverse.', cells: ['reverse', '["world", "hello"]'], highlight: [1] },
            { note: 'Join with single spaces.', cells: ['join', '"world hello"'], highlight: [1] },
          ],
          pseudocode: code`
            words ← split s on runs of spaces, dropping empty pieces
            return join(reverse(words), " ")
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string reverseWords(string s) {
                      istringstream in(s); // >> skips any amount of whitespace
                      vector<string> words;
                      string word;
                      while (in >> word) words.push_back(word);
                      std::reverse(words.begin(), words.end());
                      string result;
                      for (int i = 0; i < (int)words.size(); i++) result += (i ? " " : "") + words[i];
                      return result;
                  }
              };
            `,
            java: code`
              class Solution {
                  public String reverseWords(String s) {
                      List<String> words = Arrays.asList(s.trim().split("\\s+"));
                      Collections.reverse(words);
                      return String.join(" ", words);
                  }
              }
            `,
            javascript: code`
              var reverseWords = function (s) {
                return s.trim().split(/\s+/).reverse().join(' ');
              };
            `,
          },
          correctness: 'The split yields exactly the words in their original order. Reversing the list and joining with one space produces the required format.',
          edgeCases: ['Leading and trailing spaces: `trim()` first in Java and JS.', 'A single word comes back unchanged.', 'Words keep their own letters; only their order changes.'],
        },
      ],
    },
    {
      id: 'scan-from-end',
      name: 'Scan Words from the End',
      time: { value: 'O(n)', note: 'Each character is visited once.' },
      space: { value: 'O(n)', note: 'The output being built.' },
      strength: 'Parses the words by hand, so no library split is needed.',
      bestFor: 'When the interviewer bans `split`.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Walk from the right end. Skip spaces, then mark the end of a word and walk to its start. Words appear in exactly the order you want to output them.',
          steps: [
            'Start with `i = n - 1`.',
            'Skip spaces while `s[i] == " "`. If `i < 0`, stop.',
            'Remember `end = i`, then move `i` left past the word’s letters.',
            'Append `s[i+1 .. end]` to the output; repeat.',
          ],
          proTip: '**Scan in the order you want to emit.** Reading from the right outputs words already reversed, so no second pass is needed.',
          pitfall: 'Forgetting the bounds check in the inner loops (`i >= 0 && s[i] != " "`). The first word ends at index 0 and the scan walks off the front of the string.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `s = "a good   example"`.',
          columns: ['word found', 'span', 'output so far'],
          rows: [
            { note: 'Rightmost word.', cells: ['example', '9–15', 'example'], highlight: [2] },
            { note: 'Skip three spaces, then read “good”.', cells: ['good', '2–5', 'example good'], highlight: [2] },
            { note: 'Skip one space, then read “a”; `i` falls to −1.', cells: ['a', '0–0', 'example good a'], highlight: [2] },
          ],
          pseudocode: code`
            i ← n - 1;  words ← []
            loop
                while i ≥ 0 and s[i] = ' ': i--
                if i < 0: break
                end ← i
                while i ≥ 0 and s[i] ≠ ' ': i--
                words.append(s[i+1 .. end])
            return join(words, " ")
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string reverseWords(string s) {
                      string result;
                      int i = s.size() - 1;
                      while (i >= 0) {
                          while (i >= 0 && s[i] == ' ') i--;
                          if (i < 0) break;
                          int end = i;
                          while (i >= 0 && s[i] != ' ') i--;
                          if (!result.empty()) result += ' ';
                          result += s.substr(i + 1, end - i);
                      }
                      return result;
                  }
              };
            `,
            java: code`
              class Solution {
                  public String reverseWords(String s) {
                      StringBuilder result = new StringBuilder();
                      int i = s.length() - 1;
                      while (i >= 0) {
                          while (i >= 0 && s.charAt(i) == ' ') i--;
                          if (i < 0) break;
                          int end = i;
                          while (i >= 0 && s.charAt(i) != ' ') i--;
                          if (result.length() > 0) result.append(' ');
                          result.append(s, i + 1, end + 1);
                      }
                      return result.toString();
                  }
              }
            `,
            javascript: code`
              var reverseWords = function (s) {
                const words = [];
                let i = s.length - 1;
                while (i >= 0) {
                  while (i >= 0 && s[i] === ' ') i--;
                  if (i < 0) break;
                  const end = i;
                  while (i >= 0 && s[i] !== ' ') i--;
                  words.push(s.slice(i + 1, end + 1));
                }
                return words.join(' ');
              };
            `,
          },
          correctness: 'Each outer iteration consumes one run of spaces and then exactly one word, moving right to left, so the words are emitted in reverse order with no empty words.',
          edgeCases: ['Trailing spaces are skipped first.', 'Leading spaces end the loop through `i < 0`.', 'Add a separator only between words, never before the first.'],
        },
      ],
    },
    {
      id: 'reverse-twice',
      name: 'Reverse Twice In Place',
      badges: ['O(1) SPACE'],
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Compact, reverse all, reverse each word: three linear passes.' },
      space: { value: 'O(1)', note: 'In place for mutable strings (C++); O(n) in Python and JS, whose strings are immutable.' },
      strength: 'Answers the O(1)-space follow-up with a classic trick.',
      bestFor: 'The follow-up, and C/C++ interviews.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Reversing the whole string puts the words in the right order but spells each one backwards. Reverse each word again to fix the spelling.',
          steps: [
            'Compact in place: copy words left with a write pointer, putting one space between words, then truncate.',
            'Reverse the entire string: `"the sky"` becomes `"yks eht"`.',
            'Reverse each word back: `"sky the"`.',
            'Only two pointers and swaps are needed.',
          ],
          proTip: '**Reverse twice to rotate or reorder blocks.** Reversing the whole sequence, then each block, reorders blocks while keeping their contents intact. Rotate Array uses the same trick.',
          pitfall: 'Reversing before compacting. The extra spaces travel with the string, so leading spaces become trailing ones and still have to be cleaned up afterwards.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `s = "  the sky "`.',
          columns: ['stage', 'string'],
          rows: [
            { note: 'Compact the spaces.', cells: ['compact', '"the sky"'], highlight: [1] },
            { note: 'Reverse everything.', cells: ['reverse all', '"yks eht"'], highlight: [1] },
            { note: 'Reverse each word back.', cells: ['reverse words', '"sky the"'], highlight: [1] },
          ],
          pseudocode: code`
            compact s: single spaces between words, none at the ends
            reverse(s, 0, len-1)
            for each word [start, end): reverse(s, start, end-1)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string reverseWords(string s) {
                      int write = 0, n = s.size();
                      for (int read = 0; read < n;) {
                          if (s[read] == ' ') { read++; continue; }
                          if (write > 0) s[write++] = ' ';
                          while (read < n && s[read] != ' ') s[write++] = s[read++];
                      }
                      s.resize(write);
                      std::reverse(s.begin(), s.end());
                      for (int start = 0, end = 0; end <= (int)s.size(); end++) {
                          if (end == (int)s.size() || s[end] == ' ') {
                              std::reverse(s.begin() + start, s.begin() + end);
                              start = end + 1;
                          }
                      }
                      return s;
                  }
              };
            `,
            java: code`
              class Solution {
                  public String reverseWords(String s) {
                      char[] a = s.toCharArray();
                      int write = 0, n = a.length;
                      for (int read = 0; read < n;) {
                          if (a[read] == ' ') { read++; continue; }
                          if (write > 0) a[write++] = ' ';
                          while (read < n && a[read] != ' ') a[write++] = a[read++];
                      }
                      reverse(a, 0, write - 1);
                      for (int start = 0, end = 0; end <= write; end++) {
                          if (end == write || a[end] == ' ') {
                              reverse(a, start, end - 1);
                              start = end + 1;
                          }
                      }
                      return new String(a, 0, write);
                  }

                  private void reverse(char[] a, int lo, int hi) {
                      while (lo < hi) {
                          char t = a[lo];
                          a[lo++] = a[hi];
                          a[hi--] = t;
                      }
                  }
              }
            `,
            javascript: code`
              var reverseWords = function (s) {
                const a = s.split('');
                let write = 0;
                for (let read = 0; read < a.length; ) {
                  if (a[read] === ' ') { read++; continue; }
                  if (write > 0) a[write++] = ' ';
                  while (read < a.length && a[read] !== ' ') a[write++] = a[read++];
                }
                a.length = write;
                const reverse = (lo, hi) => {
                  for (; lo < hi; lo++, hi--) [a[lo], a[hi]] = [a[hi], a[lo]];
                };
                reverse(0, a.length - 1);
                for (let start = 0, end = 0; end <= a.length; end++) {
                  if (end === a.length || a[end] === ' ') {
                    reverse(start, end - 1);
                    start = end + 1;
                  }
                }
                return a.join('');
              };
            `,
          },
          correctness: 'After compaction the string is `w1 w2 … wk` with single spaces. Reversing it gives `rev(wk) … rev(w1)`, and reversing each block restores every word’s spelling while keeping the reversed order.',
          edgeCases: ['The write pointer never passes the read pointer, so compaction is safe in place.', 'A single word is reversed twice, so it ends up unchanged.', 'The word loop runs to `end == length` to catch the last word.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'split-reverse',
      headline: 'Split, reverse, join, then talk about O(1)',
      body: 'Lead with the one-liner; it is correct and idiomatic. When the follow-up asks for O(1) space, the compact-then-reverse-twice trick is the answer they are looking for.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for whitespace-aware split', body: '`split()` with no argument (Python) or `trim().split(/\\s+/)` (JS, Java) handles every spacing case.' },
      { kind: 'optimize', title: 'Optimize with reverse-twice', body: 'Reverse the whole string, then each word: O(1) extra space for mutable strings.' },
      { kind: 'avoid', title: 'Avoid split(" ")', body: 'Splitting on a single space keeps empty strings, which produce double spaces in the output.' },
      { kind: 'watch', title: 'Watch the boundaries', body: 'Leading, trailing and repeated spaces are what the hidden tests check.' },
    ],
  },
});
