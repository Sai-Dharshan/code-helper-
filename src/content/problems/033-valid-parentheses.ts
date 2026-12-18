import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 33,
  slug: 'valid-parentheses',
  title: 'Valid Parentheses',
  leetcodeNumber: 20,
  leetcodeUrl: leetcodeUrl('valid-parentheses'),
  difficulty: 'Easy',
  topics: ['stack', 'string'],
  primaryTopic: 'stack',

  statement: md`
    Given a string \`s\` made only of \`()[]{}\`, decide whether it is **valid**:

    - every opening bracket is closed by a bracket of the **same type**;
    - brackets close in the **correct order** (the most recently opened closes first);
    - every closing bracket has a matching opener.
  `,
  examples: [
    { input: 's = "()"', output: 'true' },
    { input: 's = "()[]{}"', output: 'true' },
    { input: 's = "(]"', output: 'false' },
    { input: 's = "([])"', output: 'true' },
  ],
  constraints: ['`1 <= s.length <= 10^4`', '`s` contains only `()[]{}`'],

  approaches: [
    {
      id: 'repeated-removal',
      name: 'Delete Matching Pairs Until Stuck',
      time: { value: 'O(n^2)', note: 'Up to n/2 rounds, each rebuilding the string.' },
      space: { value: 'O(n)', note: 'The shrinking copies of the string.' },
      strength: 'No stack: a valid string always contains an adjacent matching pair.',
      bestFor: 'Building intuition; also a simple oracle.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'A valid string always has an **innermost** pair like `()`, `[]` or `{}` somewhere. Keep deleting such pairs; the string was valid exactly when nothing is left.',
          steps: [
            'Repeat: replace every `"()"`, `"[]"` and `"{}"` with `""`.',
            'Stop when a round changes nothing.',
            'Return whether the string is empty.',
          ],
          proTip: '**Reduce to a normal form.** If a local rewrite never changes the answer, apply it until nothing changes and check the result. It is a handy way to reason about bracket and stack problems.',
          pitfall: 'Stopping after one round: `"([])"` needs two rounds, first removing `[]` and then `()`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `"{[()]}"`.',
          columns: ['round', 'string after'],
          rows: [
            { note: 'Remove `()`.', cells: ['1', '{[]}'], highlight: [1] },
            { note: 'Remove `[]`.', cells: ['2', '{}'], highlight: [1] },
            { note: 'Remove `{}`: empty, so **true**.', cells: ['3', '""'], highlight: [1] },
          ],
          pseudocode: code`
            repeat
                previous ← s
                s ← s without "()", "[]", "{}"
            until s = previous
            return s is empty
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  bool isValid(string s) {
                      string previous;
                      while (previous != s) {
                          previous = s;
                          for (string pair : {"()", "[]", "{}"}) {
                              size_t at;
                              while ((at = s.find(pair)) != string::npos) s.erase(at, 2);
                          }
                      }
                      return s.empty();
                  }
              };
            `,
            java: code`
              class Solution {
                  public boolean isValid(String s) {
                      String previous = null;
                      while (!s.equals(previous)) {
                          previous = s;
                          s = s.replace("()", "").replace("[]", "").replace("{}", "");
                      }
                      return s.isEmpty();
                  }
              }
            `,
            javascript: code`
              var isValid = function (s) {
                let previous = null;
                while (s !== previous) {
                  previous = s;
                  s = s.replaceAll('()', '').replaceAll('[]', '').replaceAll('{}', '');
                }
                return s === '';
              };
            `,
          },
          correctness: 'Removing an adjacent matching pair never changes validity. Every non-empty valid string contains such a pair, so a valid string shrinks to empty. An invalid one gets stuck at a non-empty string.',
          edgeCases: ['Odd length always ends non-empty.', '`"([)]"` gets stuck immediately: no adjacent pair.', 'Quadratic in the worst case (deep nesting).'],
        },
      ],
    },
    {
      id: 'stack',
      name: 'Stack of Open Brackets',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'One push or pop per character.' },
      space: { value: 'O(n)', note: 'The stack of unmatched openers.' },
      strength: 'Exactly models "the most recently opened bracket closes first".',
      bestFor: 'Interviews: the textbook stack problem.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: '"Most recent opener must close first" is last-in, first-out, so push openers and pop when you meet a closer.',
          steps: [
            'Map each closer to its opener: `")" → "("`, `"]" → "["`, `"}" → "{"`.',
            'Push every opener.',
            'For a closer: if the stack is empty or its top is not the matching opener, return `false`; otherwise pop.',
            'At the end, the string is valid only if the stack is empty.',
          ],
          proTip: '**Nesting means a stack.** Parsers, undo histories, HTML tag matching and calculators all lean on this one idea.',
          pitfall: 'Returning `true` at the end without checking that the stack is empty, which accepts `"(("`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `"([)]"`.',
          columns: ['char', 'action', 'stack'],
          rows: [
            { note: 'Opener.', cells: ['(', 'push', '('] },
            { note: 'Opener.', cells: ['[', 'push', '( ['] },
            { note: '`)` needs `(` on top, but the top is `[`: return **false**.', cells: [')', 'mismatch', '( ['], highlight: [1] },
          ],
          pseudocode: code`
            match ← { ')':'(', ']':'[', '}':'{' }
            stack ← []
            for ch in s
                if ch is a closer
                    if stack empty or pop(stack) ≠ match[ch]: return false
                else push(stack, ch)
            return stack is empty
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  bool isValid(string s) {
                      unordered_map<char, char> match = {{')', '('}, {']', '['}, {'}', '{'}};
                      vector<char> st;
                      for (char ch : s) {
                          if (match.count(ch)) {
                              if (st.empty() || st.back() != match[ch]) return false;
                              st.pop_back();
                          } else {
                              st.push_back(ch);
                          }
                      }
                      return st.empty();
                  }
              };
            `,
            java: code`
              class Solution {
                  public boolean isValid(String s) {
                      Map<Character, Character> match = Map.of(')', '(', ']', '[', '}', '{');
                      Deque<Character> stack = new ArrayDeque<>();
                      for (char ch : s.toCharArray()) {
                          if (match.containsKey(ch)) {
                              if (stack.isEmpty() || !stack.pop().equals(match.get(ch))) return false;
                          } else {
                              stack.push(ch);
                          }
                      }
                      return stack.isEmpty();
                  }
              }
            `,
            javascript: code`
              var isValid = function (s) {
                const match = { ')': '(', ']': '[', '}': '{' };
                const stack = [];
                for (const ch of s) {
                  if (ch in match) {
                    if (stack.pop() !== match[ch]) return false; // pop() on [] is undefined
                  } else {
                    stack.push(ch);
                  }
                }
                return stack.length === 0;
              };
            `,
          },
          correctness: 'The stack holds exactly the currently unclosed openers, most recent on top. A closer is legal only if it matches that top. When the scan ends, every opener must have been closed, so the stack must be empty.',
          edgeCases: ['A leading closer: the stack is empty, so `false`.', 'Leftover openers: the stack is non-empty, so `false`.', 'Odd length can be rejected immediately as an optional shortcut.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'stack',
      headline: 'The canonical stack problem',
      body: 'Push openers, pop and compare on closers, and require an empty stack at the end. The repeated-removal trick is a cute way to see why the answer is all about innermost pairs.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for a stack', body: 'Last-opened, first-closed is LIFO by definition.' },
      { kind: 'optimize', title: 'Optimize with an odd-length check', body: 'An odd number of characters can never be balanced, so return `false` right away.' },
      { kind: 'avoid', title: 'Avoid three separate counters', body: 'Counting each bracket type accepts `"([)]"`; order matters, not just counts.' },
      { kind: 'watch', title: 'Watch the final check', body: 'Leftover openers (`"(("`) must make the answer `false`.' },
    ],
  },
});
