import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 37,
  slug: 'min-stack',
  title: 'Min Stack',
  leetcodeNumber: 155,
  leetcodeUrl: leetcodeUrl('min-stack'),
  difficulty: 'Medium',
  topics: ['stack', 'design'],
  primaryTopic: 'stack',

  statement: md`
    Design a stack that also reports its minimum element. Implement the \`MinStack\` class:

    - \`MinStack()\` creates an empty stack.
    - \`push(val)\` pushes \`val\`.
    - \`pop()\` removes the top element.
    - \`top()\` returns the top element.
    - \`getMin()\` returns the smallest element currently in the stack.

    **Every operation must run in O(1) time.** \`pop\`, \`top\` and \`getMin\` are only called on a non-empty stack.
  `,
  examples: [
    {
      input: 'ops = ["MinStack","push","push","push","getMin","pop","top","getMin"]\nargs = [[],[-2],[0],[-3],[],[],[],[]]',
      output: '[null,null,null,null,-3,null,0,-2]',
      explanation: 'After pushing -2, 0 and -3 the minimum is -3. Popping -3 leaves 0 on top and -2 as the minimum.',
    },
  ],
  constraints: ['`-2^31 <= val <= 2^31 - 1`', 'At most `3 * 10^4` calls in total'],

  approaches: [
    {
      id: 'scan-on-get-min',
      name: 'Scan on getMin',
      time: { value: 'O(n)', note: 'getMin scans the whole stack; the other operations are O(1).' },
      space: { value: 'O(n)', note: 'The stack itself.' },
      strength: 'Trivial to write, and clearly correct.',
      bestFor: 'A baseline that shows why the O(1) requirement is the real problem.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Use a plain list as the stack and compute the minimum by scanning whenever it is asked for.',
          steps: ['`push`, `pop` and `top` map directly to list operations.', '`getMin` returns `min(items)`, an O(n) scan.'],
          proTip: '**Name the bottleneck.** Here only `getMin` is slow, so the fix is to make the minimum available in O(1) at every moment, by storing it as you go.',
          pitfall: 'Caching a single `min` variable. After popping the current minimum you no longer know what the previous minimum was.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on the example.',
          columns: ['op', 'stack', 'returns'],
          rows: [
            { note: 'Three pushes.', cells: ['push -2, 0, -3', '-2 0 -3', '–'] },
            { note: 'Scan all three.', cells: ['getMin', '-2 0 -3', '-3'], highlight: [2] },
            { note: 'Remove the top.', cells: ['pop', '-2 0', '–'] },
            { note: 'Read the top.', cells: ['top', '-2 0', '0'], highlight: [2] },
            { note: 'Scan again.', cells: ['getMin', '-2 0', '-2'], highlight: [2] },
          ],
          pseudocode: code`
            push(v): items.append(v)
            pop():   items.pop()
            top():   return items[-1]
            getMin(): return min(items)        ▹ O(n)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class MinStack {
                  vector<int> items;
              public:
                  MinStack() {}
                  void push(int val) { items.push_back(val); }
                  void pop() { items.pop_back(); }
                  int top() { return items.back(); }
                  int getMin() { return *min_element(items.begin(), items.end()); }
              };
            `,
            java: code`
              class MinStack {
                  private final List<Integer> items = new ArrayList<>();

                  public MinStack() {}

                  public void push(int val) { items.add(val); }

                  public void pop() { items.remove(items.size() - 1); }

                  public int top() { return items.get(items.size() - 1); }

                  public int getMin() { return Collections.min(items); }
              }
            `,
            javascript: code`
              class MinStack {
                constructor() {
                  this.items = [];
                }
                push(val) {
                  this.items.push(val);
                }
                pop() {
                  this.items.pop();
                }
                top() {
                  return this.items[this.items.length - 1];
                }
                getMin() {
                  return Math.min(...this.items);
                }
              }
            `,
          },
          correctness: '`getMin` looks at every element, so it is correct; it just isn’t O(1).',
          edgeCases: ['Duplicates are naturally handled.', '`Math.min(...items)` can overflow the JS call stack for very large stacks.', 'Fails the O(1) requirement; use it only as an oracle.'],
        },
      ],
    },
    {
      id: 'pair-stack',
      name: 'Store (Value, Min So Far) Pairs',
      badges: ['TOP PICK'],
      recommended: true,
      time: { value: 'O(1)', note: 'Every operation touches only the top.' },
      space: { value: 'O(n)', note: 'Two numbers per element.' },
      strength: 'The simplest O(1) design: each entry remembers the minimum below it.',
      bestFor: 'Interviews: it is hard to get wrong.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'The minimum only depends on what is below the top, which never changes while that element sits there. So store "the minimum up to here" alongside every value.',
          steps: [
            '`push(v)`: store `(v, min(v, minOfTop))`, or `(v, v)` if the stack is empty.',
            '`pop()`: drop the top pair.',
            '`top()`: return the top pair’s value.',
            '`getMin()`: return the top pair’s stored minimum.',
          ],
          proTip: '**Snapshot the aggregate at push time.** Any aggregate over "everything below me" (min, max, count of something) can be stored per entry, so popping restores the previous answer for free.',
          pitfall: 'Recomputing the minimum after `pop` by scanning. That is O(n) again; the stored pair below already knows it.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on the example.',
          columns: ['op', 'stack (value, min)', 'returns'],
          rows: [
            { note: 'The first element is its own minimum.', cells: ['push -2', '(-2,-2)', '–'] },
            { note: 'The minimum stays -2.', cells: ['push 0', '(-2,-2) (0,-2)', '–'] },
            { note: 'A new minimum.', cells: ['push -3', '(-2,-2) (0,-2) (-3,-3)', '–'], highlight: [1] },
            { note: 'Read the top’s minimum.', cells: ['getMin', 'same', '-3'], highlight: [2] },
            { note: 'Popping reveals the old minimum.', cells: ['pop', '(-2,-2) (0,-2)', '–'] },
            { note: 'O(1), no scan.', cells: ['getMin', 'same', '-2'], highlight: [2] },
          ],
          pseudocode: code`
            push(v): items.append((v, v if empty else min(v, items[-1].min)))
            pop():   items.pop()
            top():   return items[-1].value
            getMin(): return items[-1].min
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class MinStack {
                  vector<pair<int, int>> items; // (value, min so far)
              public:
                  MinStack() {}
                  void push(int val) {
                      int m = items.empty() ? val : min(val, items.back().second);
                      items.push_back({val, m});
                  }
                  void pop() { items.pop_back(); }
                  int top() { return items.back().first; }
                  int getMin() { return items.back().second; }
              };
            `,
            java: code`
              class MinStack {
                  private final Deque<int[]> items = new ArrayDeque<>(); // {value, min so far}

                  public MinStack() {}

                  public void push(int val) {
                      int m = items.isEmpty() ? val : Math.min(val, items.peek()[1]);
                      items.push(new int[] {val, m});
                  }

                  public void pop() { items.pop(); }

                  public int top() { return items.peek()[0]; }

                  public int getMin() { return items.peek()[1]; }
              }
            `,
            javascript: code`
              class MinStack {
                constructor() {
                  this.items = []; // [value, min so far]
                }
                push(val) {
                  const m = this.items.length ? Math.min(val, this.items[this.items.length - 1][1]) : val;
                  this.items.push([val, m]);
                }
                pop() {
                  this.items.pop();
                }
                top() {
                  return this.items[this.items.length - 1][0];
                }
                getMin() {
                  return this.items[this.items.length - 1][1];
                }
              }
            `,
          },
          correctness: 'Invariant: each entry’s stored minimum equals the minimum of that entry and everything below it. Push maintains it from the entry below; pop removes only the top, leaving the invariant intact for the rest.',
          edgeCases: ['Duplicate minimums: each entry stores its own copy, so popping one keeps the other.', 'Extreme values such as `±2^31` need no special care.', 'Twice the memory of a plain stack.'],
        },
      ],
    },
    {
      id: 'two-stacks',
      name: 'Main Stack + Minimum Stack',
      badges: ['LEAN MEMORY'],
      mostOptimal: true,
      time: { value: 'O(1)', note: 'Every operation is a constant number of stack operations.' },
      space: { value: 'O(n)', note: 'The worst case matches pairs; typically far less, since only new minimums are stored.' },
      strength: 'Stores a minimum only when it changes, which saves memory when minimums are rare.',
      bestFor: 'Follow-ups about memory, and long streams with few new minimums.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Keep a second stack holding only the values that were a **new minimum (or tied it)** when pushed. Its top is always the current minimum.',
          steps: [
            '`push(v)`: push onto `items`; if `mins` is empty or `v <= mins.top`, also push onto `mins`.',
            '`pop()`: pop from `items`; if the popped value equals `mins.top`, pop `mins` too.',
            '`top()`: `items.top`. `getMin()`: `mins.top`.',
          ],
          proTip: '**Store only the changes.** A second structure that records when the aggregate changes is the same idea behind monotonic queues and the "max stack" family.',
          pitfall: 'Using `<` instead of `<=` when pushing to `mins`. With duplicate minimums, popping one copy then removes the only record of the minimum, and `getMin` returns the wrong value.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace with duplicates: push 1, 1, 2, then pop twice.',
          columns: ['op', 'items', 'mins', 'getMin'],
          rows: [
            { note: 'A new minimum.', cells: ['push 1', '1', '1', '1'] },
            { note: 'A tie is also pushed (`<=`).', cells: ['push 1', '1 1', '1 1', '1'], highlight: [2] },
            { note: 'Not a new minimum.', cells: ['push 2', '1 1 2', '1 1', '1'] },
            { note: 'Popping 2 leaves `mins` alone.', cells: ['pop', '1 1', '1 1', '1'] },
            { note: 'Popping 1 pops one copy; the other copy keeps the minimum correct.', cells: ['pop', '1', '1', '1'], highlight: [2, 3] },
          ],
          pseudocode: code`
            push(v): items.push(v);  if mins empty or v ≤ mins.top: mins.push(v)
            pop():   if items.pop() = mins.top: mins.pop()
            top():   return items.top
            getMin(): return mins.top
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class MinStack {
                  vector<int> items, mins;
              public:
                  MinStack() {}
                  void push(int val) {
                      items.push_back(val);
                      if (mins.empty() || val <= mins.back()) mins.push_back(val);
                  }
                  void pop() {
                      if (items.back() == mins.back()) mins.pop_back();
                      items.pop_back();
                  }
                  int top() { return items.back(); }
                  int getMin() { return mins.back(); }
              };
            `,
            java: code`
              class MinStack {
                  private final Deque<Integer> items = new ArrayDeque<>();
                  private final Deque<Integer> mins = new ArrayDeque<>();

                  public MinStack() {}

                  public void push(int val) {
                      items.push(val);
                      if (mins.isEmpty() || val <= mins.peek()) mins.push(val);
                  }

                  public void pop() {
                      if (items.pop().equals(mins.peek())) mins.pop(); // equals, not ==, for Integer
                  }

                  public int top() { return items.peek(); }

                  public int getMin() { return mins.peek(); }
              }
            `,
            javascript: code`
              class MinStack {
                constructor() {
                  this.items = [];
                  this.mins = [];
                }
                push(val) {
                  this.items.push(val);
                  if (!this.mins.length || val <= this.mins[this.mins.length - 1]) this.mins.push(val);
                }
                pop() {
                  if (this.items.pop() === this.mins[this.mins.length - 1]) this.mins.pop();
                }
                top() {
                  return this.items[this.items.length - 1];
                }
                getMin() {
                  return this.mins[this.mins.length - 1];
                }
              }
            `,
          },
          correctness: 'Invariant: `mins` lists, from bottom to top, the successive minimums of `items` (with ties repeated), so its top is the current minimum. Pushing a value `≤` the top adds a new record. Popping that same value removes its record, revealing the previous minimum.',
          edgeCases: ['Ties must use `<=` on push.', 'In Java, compare boxed `Integer`s with `equals`; `==` breaks outside −128…127.', 'When minimums are rare, `mins` stays tiny.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'pair-stack',
      headline: 'Store the minimum with every entry',
      body: 'Pairing each value with "the minimum so far" makes every operation O(1) and is almost impossible to get wrong. The two-stack variant saves memory, but its `<=` tie rule and the Java `equals` trap are classic bugs.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for per-entry snapshots', body: 'Store the aggregate at push time, and pop restores the previous one for free.' },
      { kind: 'optimize', title: 'Optimize memory with a min stack', body: 'Record only new minimums when memory matters.' },
      { kind: 'avoid', title: 'Avoid a single cached min', body: 'After popping the minimum you cannot recover the previous one.' },
      { kind: 'watch', title: 'Watch duplicates and boxing', body: 'Push ties to `mins` with `<=`, and in Java compare `Integer` values with `equals`.' },
    ],
  },
});
