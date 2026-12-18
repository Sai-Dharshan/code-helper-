import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 35,
  slug: 'decode-string',
  title: 'Decode String',
  leetcodeNumber: 394,
  leetcodeUrl: leetcodeUrl('decode-string'),
  difficulty: 'Medium',
  topics: ['stack', 'string', 'recursion'],
  primaryTopic: 'stack',

  statement: md`
    Decode a string where \`k[text]\` means "\`text\` repeated \`k\` times". Groups can be **nested**, and \`k\` is a positive integer that may have several digits.

    The input is always well formed: brackets are balanced, every \`[\` is preceded by a number, and digits appear only as repeat counts.
  `,
  examples: [
    { input: 's = "3[a]2[bc]"', output: '"aaabcbc"' },
    { input: 's = "3[a2[c]]"', output: '"accaccacc"', explanation: 'The inner group gives `acc`, repeated 3 times.' },
    { input: 's = "2[abc]3[cd]ef"', output: '"abcabccdcdcdef"' },
  ],
  constraints: ['`1 <= s.length <= 30`', '`s` contains lowercase letters, digits and `[]`', '`1 <= k <= 300`', 'The output is at most `10^5` characters'],

  approaches: [
    {
      id: 'stack',
      name: 'Stack of (Prefix, Count)',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(L)', note: 'Proportional to the length L of the decoded output.' },
      space: { value: 'O(L)', note: 'The stack and the partial strings.' },
      strength: 'One left-to-right pass; each `]` closes exactly one saved context.',
      bestFor: 'Interviews: the standard iterative answer.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'On `[`, save what you have built so far and the repeat count, then start a fresh string. On `]`, repeat the fresh string and glue it back onto the saved one.',
          steps: [
            'Keep `current` (the text being built) and `count` (the number being read).',
            'Digit: `count = count * 10 + digit`.',
            '`[`: push `(current, count)`, then reset `current = ""` and `count = 0`.',
            '`]`: pop `(before, k)`, then `current = before + current * k`.',
            'Letter: append it to `current`.',
          ],
          proTip: '**Save the context on "open", restore it on "close".** Nested structures (brackets, calculators, directory paths) all become "push the context, start fresh, pop and combine".',
          pitfall: 'Reading only one digit for the count: `10[a]` would give `0` repeats of `a` after a stray `1`. Build the number across consecutive digits.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `"3[a2[c]]"`.',
          columns: ['char', 'action', 'stack', 'current'],
          rows: [
            { note: 'Read the count.', cells: ['3', 'count = 3', '–', '""'] },
            { note: 'Save ("", 3).', cells: ['[', 'push', '("",3)', '""'], highlight: [2] },
            { note: 'Append a letter.', cells: ['a', 'append', '("",3)', 'a'] },
            { note: 'Read 2, then save ("a", 2).', cells: ['2 [', 'push', '("",3) ("a",2)', '""'], highlight: [2] },
            { note: 'Append a letter.', cells: ['c', 'append', '("",3) ("a",2)', 'c'] },
            { note: '`"a" + "c"·2`.', cells: [']', 'pop', '("",3)', 'acc'], highlight: [3] },
            { note: '`"" + "acc"·3`.', cells: [']', 'pop', '–', 'accaccacc'], highlight: [3] },
          ],
          pseudocode: code`
            stack ← [];  current ← "";  count ← 0
            for ch in s
                if digit: count ← count·10 + ch
                else if ch = '[': push (current, count);  current ← "";  count ← 0
                else if ch = ']': (before, k) ← pop;  current ← before + current·k
                else: current ← current + ch
            return current
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string decodeString(string s) {
                      vector<pair<string, int>> st;
                      string current;
                      int count = 0;
                      for (char ch : s) {
                          if (isdigit(ch)) count = count * 10 + (ch - '0');
                          else if (ch == '[') {
                              st.push_back({current, count});
                              current.clear();
                              count = 0;
                          } else if (ch == ']') {
                              auto [before, k] = st.back();
                              st.pop_back();
                              string repeated;
                              for (int i = 0; i < k; i++) repeated += current;
                              current = before + repeated;
                          } else current += ch;
                      }
                      return current;
                  }
              };
            `,
            java: code`
              class Solution {
                  public String decodeString(String s) {
                      Deque<StringBuilder> texts = new ArrayDeque<>();
                      Deque<Integer> counts = new ArrayDeque<>();
                      StringBuilder current = new StringBuilder();
                      int count = 0;
                      for (char ch : s.toCharArray()) {
                          if (Character.isDigit(ch)) count = count * 10 + (ch - '0');
                          else if (ch == '[') {
                              texts.push(current);
                              counts.push(count);
                              current = new StringBuilder();
                              count = 0;
                          } else if (ch == ']') {
                              StringBuilder before = texts.pop();
                              before.append(current.toString().repeat(counts.pop()));
                              current = before;
                          } else current.append(ch);
                      }
                      return current.toString();
                  }
              }
            `,
            javascript: code`
              var decodeString = function (s) {
                const stack = [];
                let current = '', count = 0;
                for (const ch of s) {
                  if (ch >= '0' && ch <= '9') count = count * 10 + Number(ch);
                  else if (ch === '[') {
                    stack.push([current, count]);
                    current = '';
                    count = 0;
                  } else if (ch === ']') {
                    const [before, k] = stack.pop();
                    current = before + current.repeat(k);
                  } else current += ch;
                }
                return current;
              };
            `,
          },
          correctness: 'Each `[` pushes the text built at the outer level, and the matching `]` pops it, so every group is repeated exactly `k` times and inserted where it appeared. Inner groups are fully decoded before their enclosing `]` is reached.',
          edgeCases: ['No brackets: the input is returned as is.', 'Multi-digit counts such as `100[a]`.', 'Text after a group (`a2[b]c`) is appended to the restored `current`.'],
        },
      ],
    },
    {
      id: 'recursion',
      name: 'Recursive Descent',
      time: { value: 'O(L)', note: 'Each output character is produced once (plus repetition copies).' },
      space: { value: 'O(L)', note: 'Recursion depth equals the nesting depth, plus the output.' },
      strength: 'The code mirrors the grammar: a string is letters and `k[string]` groups.',
      bestFor: 'Parser-style thinking; easy to extend to richer grammars.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Write `parse(i)`, which decodes from index `i` until it hits a `]` or the end and returns the decoded text and where it stopped. A number means "parse the inside of the brackets and repeat it".',
          steps: [
            'Loop while `s[i]` is not `]` and `i` is in range.',
            'Letter: append it and advance.',
            'Digit: read the full number `k`, call `parse(i + 1)` to skip the `[`, repeat the result `k` times, then skip the `]`.',
            'Return `(text, i)` so the caller knows where to continue.',
          ],
          proTip: '**Recursive descent = one function per grammar rule.** Returning "where I stopped" alongside the result is how hand-written parsers share a single cursor.',
          pitfall: 'Forgetting to skip the closing `]` after the recursive call, so the outer loop stops one level too early.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `"2[abc]3[cd]ef"`.',
          columns: ['call', 'reads', 'returns'],
          rows: [
            { note: 'Top-level `parse(0)` sees `2[`.', cells: ['parse(2)', 'abc until ]', '"abc", 5'], highlight: [2] },
            { note: 'Repeat twice and skip `]`.', cells: ['top', '"abcabc"', '–'] },
            { note: 'Sees `3[`.', cells: ['parse(8)', 'cd until ]', '"cd", 10'], highlight: [2] },
            { note: 'Append `cdcdcd`, then `ef`; the end of the string stops it.', cells: ['top', '"abcabccdcdcdef"', 'done'], highlight: [1] },
          ],
          pseudocode: code`
            parse(i):
                out ← ""
                while i < n and s[i] ≠ ']'
                    if s[i] is a digit
                        read k;  (inner, i) ← parse(i+1)   ▹ skip '['
                        out ← out + inner·k;  i ← i + 1     ▹ skip ']'
                    else out ← out + s[i];  i ← i + 1
                return (out, i)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
                  int i = 0;
                  string parse(const string& s) {
                      string out;
                      while (i < (int)s.size() && s[i] != ']') {
                          if (isdigit(s[i])) {
                              int k = 0;
                              while (isdigit(s[i])) k = k * 10 + (s[i++] - '0');
                              i++; // skip '['
                              string inner = parse(s);
                              i++; // skip ']'
                              while (k--) out += inner;
                          } else out += s[i++];
                      }
                      return out;
                  }
              public:
                  string decodeString(string s) {
                      i = 0;
                      return parse(s);
                  }
              };
            `,
            java: code`
              class Solution {
                  private int i;

                  public String decodeString(String s) {
                      i = 0;
                      return parse(s);
                  }

                  private String parse(String s) {
                      StringBuilder out = new StringBuilder();
                      while (i < s.length() && s.charAt(i) != ']') {
                          if (Character.isDigit(s.charAt(i))) {
                              int k = 0;
                              while (Character.isDigit(s.charAt(i))) k = k * 10 + (s.charAt(i++) - '0');
                              i++; // skip '['
                              String inner = parse(s);
                              i++; // skip ']'
                              out.append(inner.repeat(k));
                          } else out.append(s.charAt(i++));
                      }
                      return out.toString();
                  }
              }
            `,
            javascript: code`
              var decodeString = function (s) {
                let i = 0;
                const parse = () => {
                  let out = '';
                  while (i < s.length && s[i] !== ']') {
                    if (s[i] >= '0' && s[i] <= '9') {
                      let k = 0;
                      while (s[i] >= '0' && s[i] <= '9') k = k * 10 + Number(s[i++]);
                      i++; // skip '['
                      const inner = parse();
                      i++; // skip ']'
                      out += inner.repeat(k);
                    } else out += s[i++];
                  }
                  return out;
                };
                return parse();
              };
            `,
          },
          correctness: 'By induction on nesting depth: `parse` decodes a bracket-free run directly, and for `k[...]` it relies on the recursive call to decode the inside correctly before repeating it.',
          edgeCases: ['A shared cursor (a field or closure) keeps every level in sync.', 'The top level stops at the end of the string; inner levels stop at `]`.', 'Depth is at most 15 here (30 characters), so the stack is safe.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'stack',
      headline: 'Push the context, pop and repeat',
      body: 'A stack of (prefix, count) pairs handles any nesting in one pass. The recursive parser is equally correct and maps one-to-one onto the grammar, so pick whichever you can explain more clearly.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for save/restore on brackets', body: 'Push the outer state on `[` and combine on `]`.' },
      { kind: 'optimize', title: 'Optimize string building', body: 'Use `StringBuilder` or arrays and `repeat`; repeated `+` in a loop can go quadratic in Java.' },
      { kind: 'avoid', title: 'Avoid single-digit counts', body: '`12[a]` means twelve, so accumulate digits.' },
      { kind: 'watch', title: 'Watch text after a group', body: '`a2[b]c` must keep both the `a` before and the `c` after.' },
    ],
  },
});
