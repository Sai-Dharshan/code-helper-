import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, fetchProfile, isProfile, parseCache, timeAgo } from './client';

const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8' };

const profile = {
  platform: 'codeforces',
  username: 'Example_User',
  profileUrl: 'https://codeforces.com/profile/Example_User',
  stats: { rating: 1543 },
  fetchedAt: '2026-12-18T09:00:00.000Z',
  warnings: [],
};

describe('profile cache', () => {
  it('keeps valid entries and drops malformed ones', () => {
    const parsed = parseCache({
      v: 1,
      entries: {
        codeforces: { username: 'Example_User', savedAt: 1, profile },
        leetcode: { username: 'x', savedAt: 1, profile: { ...profile, platform: 'codeforces' } }, // wrong platform
        codechef: { username: 'x', savedAt: 'yesterday', profile },
      },
    });
    expect(Object.keys(parsed!.entries)).toEqual(['codeforces']);
    expect(parseCache({ v: 2, entries: {} })).toBeNull();
    expect(isProfile({ ...profile, warnings: undefined }, 'codeforces')).toBe(false);
  });
});

describe('fetchProfile', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('calls only our own /api route', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(profile), { status: 200, headers: JSON_HEADERS }));
    vi.stubGlobal('fetch', fetchMock);
    const p = await fetchProfile('codeforces', 'Example_User');
    expect(p.stats).toEqual({ rating: 1543 });
    expect(fetchMock).toHaveBeenCalledWith('/api/codeforces/Example_User', expect.anything());
  });

  it('turns error bodies into ApiErrors with their code', async () => {
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ error: { code: 'USER_NOT_FOUND', message: 'User not found on Codeforces.' } }), { status: 404, headers: JSON_HEADERS }));
    await expect(fetchProfile('codeforces', 'nobody')).rejects.toMatchObject({ code: 'USER_NOT_FOUND', message: 'User not found on Codeforces.' });

    vi.stubGlobal('fetch', async () => new Response('<html>502 Bad Gateway</html>', { status: 502 }));
    await expect(fetchProfile('codeforces', 'x')).rejects.toMatchObject({ code: 'UPSTREAM_DOWN' });

    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ platform: 'leetcode' }), { status: 200, headers: JSON_HEADERS }));
    await expect(fetchProfile('codeforces', 'x')).rejects.toBeInstanceOf(ApiError);

    // static-only host: /api falls through to index.html
    vi.stubGlobal('fetch', async () => new Response('<!doctype html><html></html>', { status: 200, headers: { 'content-type': 'text/html' } }));
    await expect(fetchProfile('codeforces', 'x')).rejects.toThrow("Live stats aren't available on this deployment");

    vi.stubGlobal('fetch', async () => Promise.reject(new TypeError('Failed to fetch')));
    await expect(fetchProfile('codeforces', 'x')).rejects.toMatchObject({ code: 'UPSTREAM_DOWN' });
  });
});

describe('timeAgo', () => {
  const now = Date.parse('2026-12-18T12:00:00Z');
  it.each([
    ['2026-12-18T11:59:45Z', 'just now'],
    ['2026-12-18T11:55:00Z', '5 min ago'],
    ['2026-12-18T09:00:00Z', '3h ago'],
    ['2026-12-16T12:00:00Z', '2d ago'],
  ])('%s → %s', (iso, label) => expect(timeAgo(iso, now)).toBe(label));
});
