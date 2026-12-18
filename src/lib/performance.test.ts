import { describe, expect, it } from 'vitest';
import {
  AXES,
  accuracy,
  computePerformance,
  consistency,
  coverage,
  difficulty,
  isEmpty,
  normaliseTopic,
  scaleRating,
  speed,
  type PerformanceInput,
} from './performance';
import type { CodeChefProfile, CodeforcesProfile, LeetCodeProfile } from './platforms/types';

const base = { profileUrl: '', fetchedAt: '2026-12-18T12:00:00Z', warnings: [] };

// Same numbers as the server fixtures
const leetcode: LeetCodeProfile = {
  ...base,
  platform: 'leetcode',
  username: 'example_user',
  stats: {
    solved: 412,
    solvedByDifficulty: { easy: 160, medium: 215, hard: 37 },
    totalByDifficulty: { easy: 850, medium: 1780, hard: 770 },
    acceptanceRate: 980 / 1600,
    contestRating: 1687,
    contestGlobalRank: 98765,
    contestsAttended: 14,
    contestTopPercent: 15.2,
    tags: [
      { tag: 'Array', solved: 250 },
      { tag: 'String', solved: 120 },
      { tag: 'Hash Table', solved: 97 },
      { tag: 'Dynamic Programming', solved: 58 },
      { tag: 'Greedy', solved: 41 },
    ],
  },
  calendar: { '2026-11-25': 1, '2026-12-17': 5, '2026-12-18': 2 },
};
const codeforces: CodeforcesProfile = {
  ...base,
  platform: 'codeforces',
  username: 'Example_User',
  stats: {
    rating: 1543,
    maxRating: 1611,
    rank: 'specialist',
    maxRank: 'expert',
    solved: 6,
    acceptanceRate: 7 / 9,
    contestsAttended: 5,
    solvedByDifficulty: { easy: 2, medium: 2, hard: 1 },
    tags: ['greedy', 'math', 'implementation', 'sortings', 'dp', 'graphs', 'dfs and similar', 'brute force'].map((tag) => ({ tag, solved: 1 })),
  },
  calendar: { '2026-12-01': 1 },
};
const codechef: CodeChefProfile = {
  ...base,
  platform: 'codechef',
  username: 'example_user',
  stats: { solved: 152, rating: 1473, highestRating: 1520, stars: 2, globalRank: 23456, countryRank: 21034, country: 'India', contestsAttended: 24 },
};

const today = new Date(2026, 11, 18, 12); // local time, like the site's activity log
const empty: PerformanceInput = { site: { solved: [], activity: {} }, today };
const full: PerformanceInput = {
  leetcode,
  codeforces,
  codechef,
  site: {
    solved: [{ difficulty: 'Hard', topics: ['Greedy', 'Array'] }],
    activity: { '2026-12-18': 1, '2026-12-10': 2, '2026-11-01': 1 },
  },
  today,
};

describe('performance axes', () => {
  it('Accuracy: accepted share, weighted by problems solved on each platform', () => {
    // (0.6125 × 412 + 0.7778 × 6) / 418 = 0.6149
    expect(accuracy(full)).toEqual({ value: 61, detail: '61% accepted (LeetCode 61%, Codeforces 78%)' });
    expect(accuracy({ ...empty, codeforces }).value).toBe(78);
    expect(accuracy({ ...empty, codechef }).value).toBeNull(); // CodeChef has no submission totals
  });

  it('Speed: best scaled contest rating', () => {
    expect(scaleRating('leetcode', 1687)).toBe(41); // (1687 − 1200) / 1200
    expect(scaleRating('codeforces', 1543)).toBe(46); // (1543 − 800) / 1600
    expect(scaleRating('codechef', 1473)).toBe(32); // (1473 − 1000) / 1500
    expect([scaleRating('codeforces', 500), scaleRating('codeforces', 3000)]).toEqual([0, 100]);
    expect(speed(full)).toEqual({ value: 46, detail: 'Best: Codeforces rating 1543' });
    const noContests = { ...leetcode, stats: { ...leetcode.stats, contestRating: null } };
    expect(speed({ ...empty, leetcode: noContests }).value).toBeNull();
  });

  it('Coverage: distinct topics across platforms and this site, out of 25', () => {
    // 5 LeetCode tags + 7 new Codeforces tags (greedy repeats); site topics repeat
    expect(coverage(full)).toEqual({ value: 48, detail: '12 topics of 25' });
    expect(coverage({ ...empty, site: { solved: [{ difficulty: 'Easy', topics: ['Math'] }], activity: {} } })).toEqual({ value: 4, detail: '1 topic of 25' });
    expect(normaliseTopic('Hash-Table')).toBe(normaliseTopic('hash table'));
    expect(normaliseTopic('Bit Manipulation & Math')).toBe('bit manipulation and math');
  });

  it('Difficulty: (½ Medium + Hard) / all solved', () => {
    // easy 162, medium 217, hard 39 → (108.5 + 39) / 418
    expect(difficulty(full)).toEqual({ value: 35, detail: '162 easy · 217 medium · 39 hard' });
    const allHard = { ...empty, site: { solved: [{ difficulty: 'Hard' as const, topics: [] }], activity: {} } };
    expect(difficulty(allHard).value).toBe(100);
  });

  it('Consistency: active days in the last 30, from every calendar', () => {
    // 12-18, 12-17, 12-10, 12-01, 11-25 (11-01 is outside the window)
    expect(consistency(full)).toEqual({ value: 17, detail: 'Active 5 of the last 30 days' });
    expect(consistency({ ...empty, site: { solved: [], activity: { '2026-10-01': 3 } } })).toEqual({ value: 0, detail: 'Active 0 of the last 30 days' });
  });

  it('every axis is null with no data, and the chart knows it', () => {
    const p = computePerformance(empty);
    expect(AXES.map((a) => p[a.id].value)).toEqual([null, null, null, null, null]);
    expect(isEmpty(p)).toBe(true);
    expect(isEmpty(computePerformance(full))).toBe(false);
  });

  it('every axis has a label, a help line and a formula', () => {
    expect(AXES.map((a) => a.label)).toEqual(['Accuracy', 'Speed', 'Coverage', 'Difficulty', 'Consistency']);
    for (const a of AXES) expect(a.help.length > 10 && a.formula.length > 10).toBe(true);
  });
});
