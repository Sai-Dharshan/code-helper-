import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 34,
  slug: 'asteroid-collision',
  title: 'Asteroid Collision',
  leetcodeNumber: 735,
  leetcodeUrl: leetcodeUrl('asteroid-collision'),
  difficulty: 'Medium',
  topics: ['stack', 'array', 'simulation'],
  primaryTopic: 'stack',

  statement: md`
    \`asteroids\` lists asteroids in a row. The absolute value is the size; the sign is the direction (**positive** moves right, **negative** moves left). All move at the same speed.

    When two asteroids meet, the smaller one explodes; if they are the same size, **both** explode. Asteroids moving in the same direction never meet. Return the asteroids that remain after every collision.
  `,
  examples: [
    { input: 'asteroids = [5,10,-5]', output: '[5,10]', explanation: '10 and -5 collide, and 10 survives.' },
    { input: 'asteroids = [8,-8]', output: '[]', explanation: 'Equal sizes: both explode.' },
    { input: 'asteroids = [10,2,-5]', output: '[10]', explanation: '-5 destroys 2, then 10 destroys -5.' },
    { input: 'asteroids = [3,5,-6,2,-1,4]', output: '[-6,2,4]' },
  ],
  constraints: ['`2 <= asteroids.length <= 10^4`', '`-1000 <= asteroids[i] <= 1000`', '`asteroids[i] != 0`'],

  approaches: [
    {
      id: 'simulate-pairs',
      name: 'Resolve One Collision at a Time',
      time: { value: 'O(n^2)', note: 'Up to n collisions, each found by rescanning the row.' },
      space: { value: 'O(n)', note: 'A working copy of the row.' },
      strength: 'Mirrors the physics directly: find a colliding pair, resolve it, repeat.',
      bestFor: 'Understanding the rules, and as a test oracle.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Only an adjacent pair `(right-mover, left-mover)` can collide. Find one, resolve it, and rescan until none remain.',
          steps: [
            'Scan for the first `i` with `rocks[i] > 0 > rocks[i+1]`.',
            'Remove the smaller one, or both if they are the same size.',
            'Restart the scan; stop when a full scan finds no colliding pair.',
          ],
          proTip: '**Find the only interacting pattern.** Here only `→ ←` meets. `← →` and same-direction pairs never interact, which is what makes the stack solution possible.',
          pitfall: 'Treating `[-2, 3]` (← →) as a collision. Those two are flying apart.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[10,2,-5]`.',
          columns: ['round', 'pair', 'result', 'row'],
          rows: [
            { note: '2 meets -5.', cells: ['1', '(2, -5)', '-5 wins', '10 -5'], highlight: [2] },
            { note: '10 meets -5.', cells: ['2', '(10, -5)', '10 wins', '10'], highlight: [2] },
            { note: 'No more → ← pairs.', cells: ['3', '–', 'stable', '10'] },
          ],
          pseudocode: code`
            repeat
                find first i with rocks[i] > 0 > rocks[i+1]
                if none: break
                remove the smaller of the pair (both if equal)
            return rocks
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> asteroidCollision(vector<int>& asteroids) {
                      vector<int> rocks = asteroids;
                      bool changed = true;
                      while (changed) {
                          changed = false;
                          for (int i = 0; i + 1 < (int)rocks.size(); i++) {
                              int a = rocks[i], b = rocks[i + 1];
                              if (a > 0 && b < 0) {
                                  if (a > -b) rocks.erase(rocks.begin() + i + 1);
                                  else if (a < -b) rocks.erase(rocks.begin() + i);
                                  else rocks.erase(rocks.begin() + i, rocks.begin() + i + 2);
                                  changed = true;
                                  break;
                              }
                          }
                      }
                      return rocks;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[] asteroidCollision(int[] asteroids) {
                      List<Integer> rocks = new ArrayList<>();
                      for (int a : asteroids) rocks.add(a);
                      boolean changed = true;
                      while (changed) {
                          changed = false;
                          for (int i = 0; i + 1 < rocks.size(); i++) {
                              int a = rocks.get(i), b = rocks.get(i + 1);
                              if (a > 0 && b < 0) {
                                  if (a > -b) rocks.remove(i + 1);
                                  else if (a < -b) rocks.remove(i);
                                  else { rocks.remove(i + 1); rocks.remove(i); }
                                  changed = true;
                                  break;
                              }
                          }
                      }
                      return rocks.stream().mapToInt(Integer::intValue).toArray();
                  }
              }
            `,
            javascript: code`
              var asteroidCollision = function (asteroids) {
                let rocks = [...asteroids];
                let changed = true;
                while (changed) {
                  changed = false;
                  for (let i = 0; i + 1 < rocks.length; i++) {
                    const a = rocks[i], b = rocks[i + 1];
                    if (a > 0 && b < 0) {
                      if (a > -b) rocks.splice(i + 1, 1);
                      else if (a < -b) rocks.splice(i, 1);
                      else rocks.splice(i, 2);
                      changed = true;
                      break;
                    }
                  }
                }
                return rocks;
              };
            `,
          },
          correctness: 'Each collision happens between the nearest right-mover and left-mover, which are always adjacent in the current row. Resolving them in any order gives the same survivors, so repeating until no `→ ←` pair is left yields the final state.',
          edgeCases: ['No collisions at all: returned unchanged.', 'Equal sizes remove both.', 'Removing from the middle of an array is O(n), which makes this O(n²).'],
        },
      ],
    },
    {
      id: 'stack',
      name: 'Stack of Survivors',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(n)', note: 'Each asteroid is pushed and popped at most once.' },
      space: { value: 'O(n)', note: 'The stack (which is also the answer).' },
      strength: 'Processes asteroids left to right; the stack is always a stable, collision-free row.',
      bestFor: 'Interviews: a classic stack simulation.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Keep the survivors so far on a stack. A new left-mover can only hit right-movers on top of the stack, so resolve those collisions one by one until it dies or the way is clear.',
          steps: [
            'For each asteroid `rock`, assume it is `alive`.',
            'While `rock < 0` and the top of the stack is positive:',
            'if the top is smaller, pop it and keep going; if equal, pop it and `rock` dies; if larger, `rock` dies.',
            'If `rock` is still alive, push it. The stack is the answer.',
          ],
          proTip: '**A stack holds a stable prefix.** When a new item can only interact with the most recent survivors, and possibly wipe out several, a stack simulation is O(n) amortised.',
          pitfall: 'Resolving only one collision per incoming asteroid: `[1, 2, 3, -10]` needs `-10` to destroy all three.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `[3,5,-6,2,-1,4]`.',
          columns: ['rock', 'collisions', 'stack after'],
          rows: [
            { note: 'Right-movers are pushed.', cells: ['3, 5', '–', '3 5'] },
            { note: '-6 destroys 5, then 3.', cells: ['-6', '5 ✗, 3 ✗', '-6'], highlight: [1, 2] },
            { note: 'A left-mover at the bottom never collides again.', cells: ['2', '–', '-6 2'] },
            { note: '2 beats -1.', cells: ['-1', '-1 ✗', '-6 2'], highlight: [1] },
            { note: 'Push 4. Answer **[-6,2,4]**.', cells: ['4', '–', '-6 2 4'] },
          ],
          pseudocode: code`
            stack ← []
            for rock in asteroids
                alive ← true
                while alive and rock < 0 and stack and top > 0
                    if top < -rock: pop
                    else if top = -rock: pop;  alive ← false
                    else: alive ← false
                if alive: push rock
            return stack
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  vector<int> asteroidCollision(vector<int>& asteroids) {
                      vector<int> st;
                      for (int rock : asteroids) {
                          bool alive = true;
                          while (alive && rock < 0 && !st.empty() && st.back() > 0) {
                              if (st.back() < -rock) st.pop_back();
                              else if (st.back() == -rock) { st.pop_back(); alive = false; }
                              else alive = false;
                          }
                          if (alive) st.push_back(rock);
                      }
                      return st;
                  }
              };
            `,
            java: code`
              class Solution {
                  public int[] asteroidCollision(int[] asteroids) {
                      Deque<Integer> stack = new ArrayDeque<>();
                      for (int rock : asteroids) {
                          boolean alive = true;
                          while (alive && rock < 0 && !stack.isEmpty() && stack.peekLast() > 0) {
                              if (stack.peekLast() < -rock) stack.pollLast();
                              else if (stack.peekLast() == -rock) { stack.pollLast(); alive = false; }
                              else alive = false;
                          }
                          if (alive) stack.addLast(rock);
                      }
                      return stack.stream().mapToInt(Integer::intValue).toArray();
                  }
              }
            `,
            javascript: code`
              var asteroidCollision = function (asteroids) {
                const stack = [];
                for (const rock of asteroids) {
                  let alive = true;
                  while (alive && rock < 0 && stack.length && stack[stack.length - 1] > 0) {
                    const top = stack[stack.length - 1];
                    if (top < -rock) stack.pop();
                    else if (top === -rock) { stack.pop(); alive = false; }
                    else alive = false;
                  }
                  if (alive) stack.push(rock);
                }
                return stack;
              };
            `,
          },
          correctness: 'Invariant: the stack is the final state of the prefix processed so far, so it has no `→ ←` adjacent pair. A new right-mover cannot collide with anything yet. A new left-mover collides only with the right-movers on top, nearest first, which is exactly what the loop resolves.',
          edgeCases: ['Left-movers at the bottom of the stack are permanent.', 'Equal sizes pop the top and drop the incoming asteroid.', 'The Java version uses the deque’s tail as the top so the output order is preserved.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'stack',
      headline: 'Survivors on a stack',
      body: 'Each new asteroid can only hit the most recent right-movers, which are on top of the stack. Popping until it dies or passes gives O(n) total work, and the stack is the answer.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for a stack simulation', body: 'Interactions with the most recent items only? Keep them on a stack.' },
      { kind: 'optimize', title: 'Optimize with amortisation', body: 'Each asteroid is popped at most once, so the nested loop is O(n) in total.' },
      { kind: 'avoid', title: 'Avoid rescanning the array', body: 'Repeatedly searching for colliding pairs is O(n²).' },
      { kind: 'watch', title: 'Watch direction pairs', body: 'Only `+` followed by `−` collide; `−` then `+` fly apart.' },
    ],
  },
});
