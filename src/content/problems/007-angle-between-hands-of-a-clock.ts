import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 7,
  slug: 'angle-between-hands-of-a-clock',
  title: 'Angle Between Hands of a Clock',
  leetcodeNumber: 1344,
  leetcodeUrl: leetcodeUrl('angle-between-hands-of-a-clock'),
  difficulty: 'Medium',
  topics: ['math'],
  primaryTopic: 'math',

  statement: md`
    Given a time as \`hour\` and \`minutes\`, return the **smaller** angle, in degrees, between the hour hand and the minute hand of an analogue clock.

    The hour hand moves continuously, so at 3:30 it sits halfway between the 3 and the 4. Answers within \`10^-5\` of the true value are accepted.
  `,
  examples: [
    { input: 'hour = 12, minutes = 30', output: '165' },
    { input: 'hour = 3, minutes = 30', output: '75' },
    { input: 'hour = 3, minutes = 15', output: '7.5' },
  ],
  constraints: ['`1 <= hour <= 12`', '`0 <= minutes <= 59`'],

  approaches: [
    {
      id: 'simulate',
      name: 'Simulate Minute by Minute',
      time: { value: 'O(60·h + m)', note: 'One step per minute since 12:00, at most 719.' },
      space: { value: 'O(1)', note: 'Two angles.' },
      strength: 'Makes the hands’ speeds concrete: 6° and 0.5° per minute.',
      bestFor: 'Building intuition before deriving the formula.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Start both hands at 12:00 and advance them one minute at a time: the minute hand by 6°, the hour hand by 0.5°.',
          steps: [
            'The minute hand covers 360° in 60 minutes, so it moves **6° per minute**.',
            'The hour hand covers 30° in 60 minutes, so it moves **0.5° per minute**.',
            'Advance both for `(hour % 12) * 60 + minutes` minutes, wrapping the minute hand at 360°.',
            'Let `diff = |hour - minute|`; the answer is `min(diff, 360 - diff)`.',
          ],
          proTip: '**Convert everything to a common rate.** Many clock, race and gear problems become simple once each moving part has a speed in the same units.',
          pitfall: 'Returning `diff` directly. At 1:57 the raw difference is 283.5°, but the smaller angle is `360 - 283.5 = 76.5°`.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `3:15` (195 minutes after 12:00).',
          columns: ['minutes elapsed', 'hour hand', 'minute hand', 'diff'],
          rows: [
            { note: 'At 12:00 both hands point up.', cells: ['0', '0', '0', '0'] },
            { note: 'At 3:00 the hour hand reaches 90°; the minute hand has wrapped back to 0°.', cells: ['180', '90', '0', '90'], highlight: [1, 2] },
            { note: '15 more minutes: hour hand `+7.5°`, minute hand `+90°`.', cells: ['195', '97.5', '90', '7.5'], highlight: [1, 2, 3] },
          ],
          pseudocode: code`
            hourHand ← 0;  minuteHand ← 0
            repeat (hour mod 12)·60 + minutes times
                minuteHand ← (minuteHand + 6) mod 360
                hourHand ← hourHand + 0.5
            diff ← |hourHand - minuteHand|
            return min(diff, 360 - diff)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  double angleClock(int hour, int minutes) {
                      double hourHand = 0, minuteHand = 0;
                      for (int t = 0; t < (hour % 12) * 60 + minutes; t++) {
                          minuteHand = fmod(minuteHand + 6, 360);
                          hourHand += 0.5;
                      }
                      double diff = fabs(hourHand - minuteHand);
                      return min(diff, 360 - diff);
                  }
              };
            `,
            java: code`
              class Solution {
                  public double angleClock(int hour, int minutes) {
                      double hourHand = 0, minuteHand = 0;
                      for (int t = 0; t < (hour % 12) * 60 + minutes; t++) {
                          minuteHand = (minuteHand + 6) % 360;
                          hourHand += 0.5;
                      }
                      double diff = Math.abs(hourHand - minuteHand);
                      return Math.min(diff, 360 - diff);
                  }
              }
            `,
            javascript: code`
              var angleClock = function (hour, minutes) {
                let hourHand = 0, minuteHand = 0;
                for (let t = 0; t < (hour % 12) * 60 + minutes; t++) {
                  minuteHand = (minuteHand + 6) % 360;
                  hourHand += 0.5;
                }
                const diff = Math.abs(hourHand - minuteHand);
                return Math.min(diff, 360 - diff);
              };
            `,
          },
          correctness: 'Each step adds exactly the angle each hand turns in one minute, so after `t` steps both angles are exact. Multiples of 0.5 and 6 are exact in floating point, so no error builds up.',
          edgeCases: ['`hour = 12` must count as 0, hence `% 12`.', 'An angle of exactly 180° stays 180.', 'Matching hands (12:00) give 0.'],
        },
      ],
    },
    {
      id: 'formula',
      name: 'Direct Formula',
      badges: ['TOP PICK'],
      recommended: true,
      mostOptimal: true,
      time: { value: 'O(1)', note: 'A handful of arithmetic operations.' },
      space: { value: 'O(1)', note: 'No extra storage.' },
      strength: 'Constant time, with the speeds turned straight into positions.',
      bestFor: 'Interviews and production code.',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Turn each hand’s speed into a position: `minute = 6·m` and `hour = 30·(h mod 12) + 0.5·m`.',
          steps: [
            '`minuteAngle = 6 * minutes`.',
            '`hourAngle = 30 * (hour % 12) + 0.5 * minutes`: the minutes nudge the hour hand forward.',
            '`diff = |hourAngle - minuteAngle|`.',
            'Return `min(diff, 360 - diff)`.',
          ],
          proTip: '**Smallest angle on a circle = min(d, 360 − d).** The same "wrap-around distance" shows up for circular arrays and clock arithmetic in general.',
          pitfall: 'Forgetting the `0.5 * minutes` term on the hour hand. At 3:30 that gives 90° instead of the correct 75°.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on all three examples.',
          columns: ['time', 'hour angle', 'minute angle', 'diff', 'answer'],
          rows: [
            { note: '12 counts as 0; a 195° gap is the reflex side.', cells: ['12:30', '15', '180', '165', '165'], highlight: [4] },
            { note: 'The hour hand is halfway to 4.', cells: ['3:30', '105', '180', '75', '75'], highlight: [1, 4] },
            { note: 'Fractional answer.', cells: ['3:15', '97.5', '90', '7.5', '7.5'], highlight: [4] },
          ],
          pseudocode: code`
            hourAngle ← 30·(hour mod 12) + 0.5·minutes
            minuteAngle ← 6·minutes
            diff ← |hourAngle - minuteAngle|
            return min(diff, 360 - diff)
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  double angleClock(int hour, int minutes) {
                      double hourAngle = 30.0 * (hour % 12) + 0.5 * minutes;
                      double minuteAngle = 6.0 * minutes;
                      double diff = fabs(hourAngle - minuteAngle);
                      return min(diff, 360 - diff);
                  }
              };
            `,
            java: code`
              class Solution {
                  public double angleClock(int hour, int minutes) {
                      double hourAngle = 30.0 * (hour % 12) + 0.5 * minutes;
                      double minuteAngle = 6.0 * minutes;
                      double diff = Math.abs(hourAngle - minuteAngle);
                      return Math.min(diff, 360 - diff);
                  }
              }
            `,
            javascript: code`
              var angleClock = function (hour, minutes) {
                const hourAngle = 30 * (hour % 12) + 0.5 * minutes;
                const minuteAngle = 6 * minutes;
                const diff = Math.abs(hourAngle - minuteAngle);
                return Math.min(diff, 360 - diff);
              };
            `,
          },
          correctness: 'Both formulas give the exact positions of the hands measured clockwise from 12. The two arcs between the hands add up to 360°, and the answer is the shorter one.',
          edgeCases: ['Both angles are already below 360°, so no extra `mod` is needed.', 'Use floating point for the 0.5° steps; integer division would drop them.', 'Every answer is a multiple of 0.5, so it is exact in floating point.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'formula',
      headline: 'Two positions and a wrap-around',
      body: 'Write down where each hand is, subtract, and take the shorter arc. The simulation is a good way to discover the 6° and 0.5° rates, not something to submit.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for rates first', body: '6° and 0.5° per minute turn the problem into two linear functions of time.' },
      { kind: 'optimize', title: 'Optimize by removing the loop', body: 'Anything you would simulate at a constant rate can be computed directly.' },
      { kind: 'avoid', title: 'Avoid integer division', body: '`minutes / 2` in integer maths loses the half degree that the answers depend on.' },
      { kind: 'watch', title: 'Watch the reflex angle', body: 'Return `min(diff, 360 - diff)`, never the raw difference.' },
    ],
  },
});
