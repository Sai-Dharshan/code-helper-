import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 39,
  slug: 'evaluate-reverse-polish-notation',
  title: 'Evaluate Reverse Polish Notation',
  leetcodeNumber: 150,
  leetcodeUrl: leetcodeUrl('evaluate-reverse-polish-notation'),
  difficulty: 'Medium',
  topics: ['stack', 'math', 'array'],
  primaryTopic: 'stack',

  statement: md`
    \`tokens\` is an arithmetic expression in **Reverse Polish Notation** (postfix): each operator follows its two operands, so \`["2","1","+","3","*"]\` means \`(2 + 1) × 3\`.

    The operators are \`+\`, \`-\`, \`*\` and \`/\`, and the operands are integers. Division **truncates toward zero**. The expression is always valid, no division by zero occurs, and every intermediate result fits in a 32-bit integer. Return the value of the expression.
  `,
  examples: [
    { input: 'tokens = ["2","1","+","3","*"]', output: '9', explanation: '(2 + 1) × 3 = 9.' },
    { input: 'tokens = ["4","13","5","/","+"]', output: '6', explanation: '4 + (13 / 5) = 4 + 2 = 6.' },
    { input: 'tokens = ["10","6","9","3","+","-11","*","/","*","17","+","5","+"]', output: '22' },
  ],
  constraints: ['`1 <= tokens.length <= 10^4`', '`tokens[i]` is an operator or an integer in `[-200, 200]`'],

  approaches: [
    {
      id: 'stack',
      name: 'Operand Stack',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'One push or one pop-pop-push per token.' },
      space: { value: 'O(n)', note: 'The stack of pending operands.' },
      strength: 'The natural evaluator: postfix was designed for a stack.',
      bestFor: 'Interviews and real calculators.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Push numbers. When an operator arrives, its two operands are the top two stack items: pop them, apply the operator, and push the result.',
          steps: [
            'For a number: push it.',
            'For an operator: `b = pop()`, then `a = pop()`. The **top** item is the **right** operand.',
            'Push `a op b`, truncating division toward zero.',
            'At the end the stack holds exactly the answer.',
          ],
          proTip: '**Postfix needs no parentheses and no precedence rules**, and that is why compilers convert infix to postfix (shunting-yard) before evaluating. A stack is all the machinery needed.',
          pitfall: 'Popping operands in the wrong order. `["3","10","-"]` is `3 − 10 = −7`, not `7`. Also, `-7 // 2` in Python is `-4`; truncation toward zero gives `-3`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `["4","13","5","/","+"]`.',
          columns: ['token', 'action', 'stack'],
          rows: [
            { note: 'Push numbers.', cells: ['4 13 5', 'push', '4 13 5'] },
            { note: '`13 / 5 = 2` (truncated).', cells: ['/', 'pop 5, 13 → 2', '4 2'], highlight: [2] },
            { note: '`4 + 2`. Answer **6**.', cells: ['+', 'pop 2, 4 → 6', '6'], highlight: [2] },
          ],
          pseudocode: code`
            stack ← []
            for t in tokens
                if t is an operator
                    b ← pop();  a ← pop()
                    push(apply(t, a, b))        ▹ "/" truncates toward zero
                else push(int(t))
            return pop()
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  int evalRPN(vector<string>& tokens) {
                      vector<long long> st;
                      for (const string& t : tokens) {
                          if (t == "+" || t == "-" || t == "*" || t == "/") {
                              long long b = st.back(); st.pop_back();
                              long long a = st.back(); st.pop_back();
                              if (t == "+") st.push_back(a + b);
                              else if (t == "-") st.push_back(a - b);
                              else if (t == "*") st.push_back(a * b);
                              else st.push_back(a / b); // C++ division truncates toward zero
                          } else st.push_back(stoll(t));
                      }
                      return st.back();
                  }
              };
            `,
            java: code`
              class Solution {
                  public int evalRPN(String[] tokens) {
                      Deque<Integer> stack = new ArrayDeque<>();
                      for (String t : tokens) {
                          switch (t) {
                              case "+" -> stack.push(stack.pop() + stack.pop());
                              case "*" -> stack.push(stack.pop() * stack.pop());
                              case "-" -> { int b = stack.pop(), a = stack.pop(); stack.push(a - b); }
                              case "/" -> { int b = stack.pop(), a = stack.pop(); stack.push(a / b); }
                              default -> stack.push(Integer.parseInt(t));
                          }
                      }
                      return stack.pop();
                  }
              }
            `,
            javascript: code`
              var evalRPN = function (tokens) {
                const stack = [];
                const ops = {
                  '+': (a, b) => a + b,
                  '-': (a, b) => a - b,
                  '*': (a, b) => a * b,
                  '/': (a, b) => Math.trunc(a / b),
                };
                for (const t of tokens) {
                  if (t in ops) {
                    const b = stack.pop(), a = stack.pop();
                    stack.push(ops[t](a, b));
                  } else stack.push(Number(t));
                }
                return stack.pop();
              };
            `,
          },
          correctness: 'Invariant: the stack holds the values of the complete sub-expressions read so far, in order. An operator in valid postfix applies to the last two complete sub-expressions, which are exactly the top two items.',
          edgeCases: ['A single number: returned directly.', 'Negative numbers like `"-11"` are operands, not operators, so compare whole tokens.', 'Division truncates toward zero: use `Math.trunc` in JS and `int(a / b)` in Python.'],
        },
      ],
    },
    {
      id: 'recursion',
      name: 'Recursive Evaluation from the End',
      time: { value: 'O(n)', note: 'Each token is evaluated once.' },
      space: { value: 'O(n)', note: 'Recursion depth up to the expression’s height.' },
      strength: 'Shows that postfix is an expression tree read bottom-up.',
      bestFor: 'Understanding the tree behind the notation.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Read from the **end**: the last token is the root. If it is an operator, the expression just before it is its right operand, and the one before that is its left operand.',
          steps: [
            'Keep a cursor starting past the last token.',
            '`evaluate()`: step the cursor back one and read the token.',
            'A number returns itself.',
            'An operator evaluates the right operand first (`b = evaluate()`), then the left (`a = evaluate()`), and combines them.',
          ],
          proTip: '**Postfix = post-order traversal of the expression tree.** Reading it backwards walks the tree root, right, left, which makes recursion natural.',
          pitfall: 'Evaluating the left operand first. Reading backwards, the expression immediately before an operator is its **right** operand.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `["2","1","+","3","*"]`.',
          columns: ['call reads', 'needs', 'returns'],
          rows: [
            { note: 'The root.', cells: ['*', 'right, then left', '…'] },
            { note: 'Right operand of `*`.', cells: ['3', '–', '3'], highlight: [2] },
            { note: 'Left operand of `*` is a sub-expression.', cells: ['+', 'right, then left', '…'] },
            { note: '`+` reads 1 (right), then 2 (left).', cells: ['1, 2', '–', '3'], highlight: [2] },
            { note: '`3 * 3`. Answer **9**.', cells: ['*', '–', '9'], highlight: [2] },
          ],
          pseudocode: code`
            pos ← len(tokens)
            evaluate():
                pos ← pos - 1;  t ← tokens[pos]
                if t is a number: return t
                b ← evaluate()      ▹ right operand comes first when reading backwards
                a ← evaluate()
                return apply(t, a, b)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
                  int pos;
                  long long evaluate(vector<string>& tokens) {
                      const string& t = tokens[--pos];
                      if (t != "+" && t != "-" && t != "*" && t != "/") return stoll(t);
                      long long b = evaluate(tokens);
                      long long a = evaluate(tokens);
                      if (t == "+") return a + b;
                      if (t == "-") return a - b;
                      if (t == "*") return a * b;
                      return a / b;
                  }
              public:
                  int evalRPN(vector<string>& tokens) {
                      pos = tokens.size();
                      return evaluate(tokens);
                  }
              };
            `,
            java: code`
              class Solution {
                  private int pos;

                  public int evalRPN(String[] tokens) {
                      pos = tokens.length;
                      return evaluate(tokens);
                  }

                  private int evaluate(String[] tokens) {
                      String t = tokens[--pos];
                      if (!t.equals("+") && !t.equals("-") && !t.equals("*") && !t.equals("/")) return Integer.parseInt(t);
                      int b = evaluate(tokens);
                      int a = evaluate(tokens);
                      return switch (t) {
                          case "+" -> a + b;
                          case "-" -> a - b;
                          case "*" -> a * b;
                          default -> a / b;
                      };
                  }
              }
            `,
            javascript: code`
              var evalRPN = function (tokens) {
                let pos = tokens.length;
                const evaluate = () => {
                  const t = tokens[--pos];
                  if (!['+', '-', '*', '/'].includes(t)) return Number(t);
                  const b = evaluate();
                  const a = evaluate();
                  if (t === '+') return a + b;
                  if (t === '-') return a - b;
                  if (t === '*') return a * b;
                  return Math.trunc(a / b);
                };
                return evaluate();
              };
            `,
          },
          correctness: 'In valid postfix, the tokens before an operator end with its right operand’s expression, preceded by its left operand’s. Evaluating them recursively in that order rebuilds the expression tree and returns its value.',
          edgeCases: ['Recursion depth equals the tree height; a long chain such as `1 2 + 3 + 4 + …` is n/2 deep.', 'A shared cursor keeps the calls in sync.', 'The same truncation rules as the stack version apply.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'stack',
      headline: 'Postfix was made for a stack',
      body: 'Push operands, and on an operator pop two, combine, and push. It is linear and the textbook answer. The recursive version is a nice way to see the expression tree hiding in the notation.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for an operand stack', body: 'Postfix evaluation is exactly "pop two, push one".' },
      { kind: 'optimize', title: 'Optimize nothing else', body: 'O(n) time and stack are already optimal: every token must be read.' },
      { kind: 'avoid', title: 'Avoid floor division', body: 'Python’s `//` and `Math.floor` round negatives the wrong way; truncate toward zero.' },
      { kind: 'watch', title: 'Watch operand order', body: 'For `-` and `/`, the first pop is the **right** operand.' },
    ],
  },
});
