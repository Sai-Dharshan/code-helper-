import { defineProblem, leetcodeUrl } from '../../lib/schema';
import { code, md } from '../../lib/text';

export default defineProblem({
  order: 18,
  slug: 'day-of-the-week',
  title: 'Day of the Week',
  leetcodeNumber: 1185,
  leetcodeUrl: leetcodeUrl('day-of-the-week'),
  difficulty: 'Easy',
  topics: ['math'],
  primaryTopic: 'math',

  statement: md`
    Given a valid date as \`day\`, \`month\` and \`year\`, return its day of the week: one of \`"Sunday"\`, \`"Monday"\`, \`"Tuesday"\`, \`"Wednesday"\`, \`"Thursday"\`, \`"Friday"\`, \`"Saturday"\`.

    The date is always between 1971 and 2100.
  `,
  examples: [
    { input: 'day = 31, month = 8, year = 2019', output: '"Saturday"' },
    { input: 'day = 18, month = 7, year = 1999', output: '"Sunday"' },
    { input: 'day = 15, month = 8, year = 1993', output: '"Sunday"' },
  ],
  constraints: ['The date is a valid date between 1971 and 2100.'],

  approaches: [
    {
      id: 'count-days',
      name: 'Count Days from a Known Date',
      badges: ['TOP PICK'],
      recommended: true,
      time: { value: 'O(Y)', note: 'One step per year since 1971 (at most 130) plus 12 months.' },
      space: { value: 'O(1)', note: 'A day counter and two small tables.' },
      strength: 'Needs only the leap-year rule and an anchor date, both easy to defend.',
      bestFor: 'Interviews: nothing to memorise beyond "1 Jan 1971 was a Friday".',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Pick an anchor whose weekday you know (1 Jan 1971 was a Friday), count the days from it, and take the count mod 7.',
          steps: [
            'Add 365 or 366 for each full year from 1971 to `year - 1`.',
            'Add the lengths of the full months before `month`, with 29 for February in a leap year.',
            'Add `day - 1`.',
            'Friday is index 5 in `[Sunday … Saturday]`, so the answer is `names[(5 + days) % 7]`.',
          ],
          proTip: '**Anchor and offset.** Many date and calendar problems reduce to "days since a known reference" plus modular arithmetic.',
          pitfall: 'Writing the leap rule as just `year % 4 == 0`. Since 2100 falls in range and is **not** a leap year, that bug shows up in the tests.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `31 August 2019`.',
          columns: ['part', 'days added', 'running total'],
          rows: [
            { note: '48 years, 12 of them leap years (1972 … 2016).', cells: ['1971–2018', '17532', '17532'], highlight: [2] },
            { note: 'January to July 2019 (2019 is not a leap year).', cells: ['Jan–Jul', '212', '17744'], highlight: [2] },
            { note: '`day - 1`.', cells: ['day', '30', '17774'], highlight: [2] },
            { note: '`(5 + 17774) % 7 = 6`, which is **Saturday**.', cells: ['mod 7', '–', '6'], highlight: [2] },
          ],
          pseudocode: code`
            days ← 0
            for y in 1971 .. year-1: days ← days + (366 if leap(y) else 365)
            for m in 1 .. month-1:   days ← days + monthLength(m, year)
            days ← days + day - 1
            return NAMES[(5 + days) mod 7]       ▹ 1971-01-01 was a Friday
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string dayOfTheWeek(int day, int month, int year) {
                      static const string names[] = {"Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"};
                      static const int monthDays[] = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
                      auto isLeap = [](int y) { return y % 4 == 0 && (y % 100 != 0 || y % 400 == 0); };
                      int days = 0;
                      for (int y = 1971; y < year; y++) days += isLeap(y) ? 366 : 365;
                      for (int m = 1; m < month; m++) days += (m == 2 && isLeap(year)) ? 29 : monthDays[m - 1];
                      days += day - 1;
                      return names[(5 + days) % 7];
                  }
              };
            `,
            java: code`
              class Solution {
                  public String dayOfTheWeek(int day, int month, int year) {
                      String[] names = {"Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"};
                      int[] monthDays = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
                      int days = 0;
                      for (int y = 1971; y < year; y++) days += isLeap(y) ? 366 : 365;
                      for (int m = 1; m < month; m++) days += (m == 2 && isLeap(year)) ? 29 : monthDays[m - 1];
                      days += day - 1;
                      return names[(5 + days) % 7];
                  }

                  private boolean isLeap(int y) {
                      return y % 4 == 0 && (y % 100 != 0 || y % 400 == 0);
                  }
              }
            `,
            javascript: code`
              var dayOfTheWeek = function (day, month, year) {
                const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                const monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
                const isLeap = (y) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
                let days = 0;
                for (let y = 1971; y < year; y++) days += isLeap(y) ? 366 : 365;
                for (let m = 1; m < month; m++) days += m === 2 && isLeap(year) ? 29 : monthDays[m - 1];
                days += day - 1;
                return names[(5 + days) % 7];
              };
            `,
          },
          correctness: 'The weekday moves forward by one for each day that passes, so the weekday of any date is the anchor’s weekday shifted by the number of days in between, mod 7. The year and month loops count those days exactly under the Gregorian leap-year rule.',
          edgeCases: ['1 Jan 1971 itself: 0 days, so Friday.', '2000 **is** a leap year (divisible by 400).', '2100 is **not** a leap year (divisible by 100 but not by 400).'],
        },
      ],
    },
    {
      id: 'sakamoto',
      name: 'Sakamoto’s Formula',
      badges: ['O(1) TIME'],
      mostOptimal: true,
      time: { value: 'O(1)', note: 'A fixed number of operations for any date.' },
      space: { value: 'O(1)', note: 'A 12-entry offset table.' },
      strength: 'Constant time for any Gregorian date, with no anchor and no loops.',
      bestFor: 'When dates span centuries, or you are asked for O(1).',
      hints: [
        {
          kind: 'intuition',
          title: 'Intuition',
          idea: 'Count leap days in closed form (`y/4 − y/100 + y/400`) and look up each month’s offset in a small table. Treating January and February as months of the previous year moves the leap day to the end of the year.',
          steps: [
            'Offsets for Jan … Dec: `[0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4]`.',
            'If `month < 3`, use `year - 1`, so the leap day falls at the end of the "year".',
            'Compute `(y + y/4 - y/100 + y/400 + offset[month-1] + day) % 7`.',
            'The result indexes `[Sunday, Monday, …, Saturday]`.',
          ],
          proTip: '**Shift the year so the irregular part comes last.** Starting the year in March puts February’s variable length at the end, which keeps the formulas clean. Zeller’s congruence uses the same trick.',
          pitfall: 'Forgetting the January/February adjustment. Every date in those months then comes out one day off in leap years.',
        },
        {
          kind: 'walkthrough',
          title: 'Dry run',
          exampleLabel: 'Trace on `31 August 2019`.',
          columns: ['term', 'value'],
          rows: [
            { note: 'August is month 8, so no year adjustment.', cells: ['y', '2019'] },
            { note: 'Leap-day corrections.', cells: ['y/4 − y/100 + y/400', '504 − 20 + 5 = 489'], highlight: [1] },
            { note: 'Table offset for August.', cells: ['offset[7]', '1'], highlight: [1] },
            { note: '`(2019 + 489 + 1 + 31) % 7 = 2540 % 7 = 6`, which is **Saturday**.', cells: ['sum mod 7', '6'], highlight: [1] },
          ],
          pseudocode: code`
            t ← [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4]
            if month < 3: year ← year - 1
            return NAMES[(year + year/4 - year/100 + year/400 + t[month-1] + day) mod 7]
          `,
        },
        {
          kind: 'code',
          title: 'Code',
          code: {
            cpp: code`
              class Solution {
              public:
                  string dayOfTheWeek(int day, int month, int year) {
                      static const string names[] = {"Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"};
                      static const int offsets[] = {0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4};
                      if (month < 3) year -= 1;
                      return names[(year + year / 4 - year / 100 + year / 400 + offsets[month - 1] + day) % 7];
                  }
              };
            `,
            java: code`
              class Solution {
                  public String dayOfTheWeek(int day, int month, int year) {
                      String[] names = {"Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"};
                      int[] offsets = {0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4};
                      if (month < 3) year -= 1;
                      return names[(year + year / 4 - year / 100 + year / 400 + offsets[month - 1] + day) % 7];
                  }
              }
            `,
            javascript: code`
              var dayOfTheWeek = function (day, month, year) {
                const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                const offsets = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
                if (month < 3) year -= 1;
                const y = year;
                return names[(y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + offsets[month - 1] + day) % 7];
              };
            `,
          },
          correctness: 'Each ordinary year shifts weekdays by 1 (365 ≡ 1 mod 7) and each leap year by 2, which accounts for `y + y/4 − y/100 + y/400`. The table holds each month’s cumulative shift within a year that starts in March. The formula has been checked against every date in range in the tests.',
          edgeCases: ['January and February use the previous year.', 'JavaScript needs `Math.floor` for integer division.', 'The sum is always positive for these years, so `%` is safe.'],
        },
      ],
    },
  ],

  comparison: {
    editorsPick: {
      approachId: 'count-days',
      headline: 'Count from an anchor date',
      body: 'Counting days from a known Friday is easy to derive under pressure and fast enough for a 130-year window. Mention Sakamoto’s formula as the O(1) alternative.',
    },
    tips: [
      { kind: 'prefer', title: 'Reach for anchor + mod 7', body: 'Any weekday question is "days since a known weekday, mod 7".' },
      { kind: 'optimize', title: 'Optimize with closed-form leap counts', body: '`y/4 − y/100 + y/400` replaces the year loop.' },
      { kind: 'avoid', title: 'Avoid date libraries in interviews', body: 'They are correct, but they skip exactly what is being tested.' },
      { kind: 'watch', title: 'Watch the century rule', body: '1900 and 2100 are not leap years; 2000 is.' },
    ],
  },
});
