import { describe, expect, it } from 'vitest';
import { dayKey, points, streaks } from './streaks';
import { firstName, initials, parseSettings } from './settings';

describe('points', () => {
  it('weights Easy 10, Medium 20, Hard 40', () => {
    expect(points([])).toBe(0);
    expect(points([{ difficulty: 'Easy' }, { difficulty: 'Medium' }, { difficulty: 'Hard' }, { difficulty: 'Hard' }])).toBe(110);
  });
});

describe('streaks', () => {
  const today = new Date(2026, 11, 18); // 18 Dec 2026, local time
  const log = (...days: string[]) => Object.fromEntries(days.map((d) => [d, 1]));

  it('is zero without activity', () => {
    expect(streaks({}, today)).toEqual({ current: 0, max: 0 });
  });
  it('counts back from today', () => {
    expect(streaks(log('2026-12-16', '2026-12-17', '2026-12-18'), today)).toEqual({ current: 3, max: 3 });
  });
  it('stays alive if the last activity was yesterday', () => {
    expect(streaks(log('2026-12-16', '2026-12-17'), today)).toEqual({ current: 2, max: 2 });
  });
  it('breaks after a missed day but keeps the max', () => {
    expect(streaks(log('2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-16'), today)).toEqual({ current: 0, max: 4 });
  });
  it('handles month and year boundaries', () => {
    expect(streaks(log('2026-11-30', '2026-12-01'), new Date(2026, 11, 1)).current).toBe(2);
    expect(streaks(log('2025-12-31', '2026-01-01'), new Date(2026, 0, 1)).max).toBe(2);
  });
  it('ignores zero counts and malformed keys', () => {
    expect(streaks({ '2026-12-18': 0, nonsense: 5 }, today)).toEqual({ current: 0, max: 0 });
  });
  it('formats local day keys', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('settings helpers', () => {
  it('builds initials and first names', () => {
    expect(initials('Sai Dharshan V')).toBe('SD');
    expect(initials('  ada ')).toBe('A');
    expect(initials('')).toBe('?');
    expect(firstName('Sai Dharshan V')).toBe('Sai');
  });
  it('drops accounts with invalid usernames when reading storage', () => {
    const s = parseSettings({ v: 1, displayName: 'X', accounts: { leetcode: { username: 'ok_name' }, codeforces: { username: 'bad name!' } } });
    expect(s?.accounts.leetcode?.username).toBe('ok_name');
    expect(s?.accounts.codeforces).toBeUndefined();
    expect(parseSettings({ v: 2 })).toBeNull();
  });
});
