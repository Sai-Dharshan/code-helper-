import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { GET as codechefRoute } from '../api/codechef/[username]';
import { GET as codeforcesRoute } from '../api/codeforces/[handle]';
import { GET as leetcodeRoute } from '../api/leetcode/[username]';
import { handleProfileRequest, SUCCESS_CACHE } from './handler';
import { PlatformError, type Deps } from './http';
import { fetchCodeChef } from './platforms/codechef';
import { parseCodeChefProfile, starsForRating } from './platforms/codechefParser';
import { CALL_GAP_MS, fetchCodeforces } from './platforms/codeforces';
import { fetchLeetCode, GRAPHQL_URL } from './platforms/leetcode';

const FIX = path.join(__dirname, 'fixtures');
const text = (f: string) => readFileSync(path.join(FIX, f), 'utf8');
const json = (f: string) => JSON.parse(text(f));
const NOW = new Date('2026-12-18T12:00:00Z');

type Route = (url: string, init: RequestInit) => Response | Promise<Response>;

/** Deps with a scripted fetch; records every call and every sleep. */
function mockDeps(route: Route) {
  const calls: { url: string; init: RequestInit }[] = [];
  const events: string[] = [];
  const deps: Deps = {
    fetch: vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
      const url = String(input);
      calls.push({ url, init });
      events.push(`fetch ${new URL(url).pathname}`);
      return route(url, init);
    }) as unknown as typeof fetch,
    sleep: vi.fn(async (ms: number) => {
      events.push(`sleep ${ms}`);
    }),
    now: () => NOW,
    timeoutMs: 8_000,
  };
  return { deps, calls, events };
}

const res = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers });

async function codeOf(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    if (e instanceof PlatformError) return e.code;
    throw e;
  }
  return 'no error';
}

/* ------------------------------------------------------------------ */
describe('Codeforces', () => {
  const ok: Route = (url) => {
    const method = new URL(url).pathname.split('/').pop()!;
    return res(json(`codeforces/${method}.json`));
  };

  it('normalises user.info + user.rating + user.status', async () => {
    const { deps } = mockDeps(ok);
    const p = await fetchCodeforces('example_user', deps);
    expect(p.platform).toBe('codeforces');
    expect(p.username).toBe('Example_User'); // canonical case from the API
    expect(p.profileUrl).toBe('https://codeforces.com/profile/Example_User');
    expect(p.stats).toMatchObject({ rating: 1543, maxRating: 1611, rank: 'specialist', maxRank: 'expert', contestsAttended: 5 });
    // unique contestId+index with verdict OK: 1900A (twice), 1900B, 1850D, 1850E, 1700C, 1000A
    expect(p.stats.solved).toBe(6);
    // 7 accepted of 9 judged (TESTING is not judged yet)
    expect(p.stats.acceptanceRate).toBeCloseTo(7 / 9);
    expect(p.stats.solvedByDifficulty).toEqual({ easy: 2, medium: 2, hard: 1 }); // 1700C is unrated
    expect(p.stats.tags.slice(0, 2)).toEqual([
      { tag: 'greedy', solved: 2 },
      { tag: 'math', solved: 2 },
    ]);
    expect(p.calendar?.['2026-12-16']).toBe(2);
    expect(p.calendar?.['2026-12-17']).toBe(1); // TESTING still counts as activity
    expect(p.calendar?.['2023-03-05']).toBeUndefined(); // older than a year
    expect(p.fetchedAt).toBe(NOW.toISOString());
    expect(p.warnings).toEqual([]);
  });

  it('calls the three methods one after another with a 2 s gap', async () => {
    const { deps, calls, events } = mockDeps(ok);
    await fetchCodeforces('example_user', deps);
    expect(events).toEqual([
      'fetch /api/user.info',
      `sleep ${CALL_GAP_MS}`,
      'fetch /api/user.rating',
      `sleep ${CALL_GAP_MS}`,
      'fetch /api/user.status',
    ]);
    expect(CALL_GAP_MS).toBe(2000);
    expect(calls[0].url).toBe('https://codeforces.com/api/user.info?handles=example_user');
    expect(calls[2].url).toContain('handle=Example_User');
  });

  it('maps "status": "FAILED" to USER_NOT_FOUND and RATE_LIMITED', async () => {
    expect(await codeOf(fetchCodeforces('no_such_user_42', mockDeps(() => res(json('codeforces/not-found.json'), 400)).deps))).toBe('USER_NOT_FOUND');
    expect(await codeOf(fetchCodeforces('example_user', mockDeps(() => res(json('codeforces/limit-exceeded.json'), 503)).deps))).toBe('UPSTREAM_DOWN');
    expect(await codeOf(fetchCodeforces('example_user', mockDeps(() => res(json('codeforces/limit-exceeded.json'), 400)).deps))).toBe('RATE_LIMITED');
  });

  it('keeps the profile with a warning when a later call fails', async () => {
    const { deps } = mockDeps((url, init) => (url.includes('user.status') ? res(json('codeforces/limit-exceeded.json'), 400) : ok(url, init)));
    const p = await fetchCodeforces('example_user', deps);
    expect(p.stats.rating).toBe(1543);
    expect(p.stats.solved).toBeNull();
    expect(p.calendar).toBeUndefined();
    expect(p.warnings).toEqual(['Submissions unavailable: Codeforces is rate-limiting requests. Try again in a minute.']);
  });

  it('reports network failures, timeouts and odd answers', async () => {
    const down = mockDeps(() => {
      throw new TypeError('fetch failed');
    });
    expect(await codeOf(fetchCodeforces('example_user', down.deps))).toBe('UPSTREAM_DOWN');

    const slow = mockDeps(() => {
      throw new DOMException('The operation was aborted due to timeout', 'TimeoutError');
    });
    await expect(fetchCodeforces('example_user', slow.deps)).rejects.toThrow('did not answer within 8 s');

    expect(await codeOf(fetchCodeforces('example_user', mockDeps(() => res('<html>maintenance</html>')).deps))).toBe('PARSE_CHANGED');
    expect(await codeOf(fetchCodeforces('example_user', mockDeps(() => res({ status: 'OK' })).deps))).toBe('PARSE_CHANGED');
  });

  it('passes an 8 s timeout signal to every request', async () => {
    const { deps, calls } = mockDeps(ok);
    await fetchCodeforces('example_user', deps);
    expect(calls.every((c) => c.init.signal instanceof AbortSignal)).toBe(true);
  });
});

/* ------------------------------------------------------------------ */
describe('LeetCode', () => {
  it('POSTs one GraphQL query with JSON content type and a leetcode.com Referer', async () => {
    const { deps, calls } = mockDeps(() => res(json('leetcode/profile.json')));
    await fetchLeetCode('example_user', deps);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(GRAPHQL_URL);
    expect(calls[0].init.method).toBe('POST');
    const headers = calls[0].init.headers as Record<string, string>;
    expect(headers['Content-Type']).toBe('application/json');
    expect(headers.Referer).toBe('https://leetcode.com');
    const body = JSON.parse(String(calls[0].init.body));
    expect(body.variables).toEqual({ username: 'example_user' });
    for (const field of ['matchedUser', 'submitStats', 'submissionCalendar', 'tagProblemCounts', 'userContestRanking']) {
      expect(body.query).toContain(field);
    }
  });

  it('normalises the profile', async () => {
    const p = await fetchLeetCode('example_user', mockDeps(() => res(json('leetcode/profile.json'))).deps);
    expect(p.profileUrl).toBe('https://leetcode.com/u/example_user/');
    expect(p.avatar).toContain('assets.leetcode.com');
    expect(p.stats).toMatchObject({
      solved: 412,
      solvedByDifficulty: { easy: 160, medium: 215, hard: 37 },
      totalByDifficulty: { easy: 850, medium: 1780, hard: 770 },
      contestRating: 1687,
      contestGlobalRank: 98765,
      contestsAttended: 14,
      contestTopPercent: 15.2,
    });
    expect(p.stats.acceptanceRate).toBeCloseTo(980 / 1600);
    expect(p.stats.tags.map((t) => t.tag)).toEqual(['Array', 'String', 'Hash Table', 'Dynamic Programming', 'Greedy']); // Trie has 0
    expect(p.calendar).toEqual({ '2026-11-02': 3, '2026-12-15': 1, '2026-12-17': 5, '2026-12-18': 2 }); // 2025-06-01 is too old
    expect(p.warnings).toEqual([]);
  });

  it('treats a missing contest ranking as "no contests", not an error', async () => {
    const body = json('leetcode/profile.json');
    body.data.userContestRanking = null;
    const p = await fetchLeetCode('example_user', mockDeps(() => res(body)).deps);
    expect(p.stats).toMatchObject({ contestRating: null, contestGlobalRank: null, contestTopPercent: null, solved: 412 });
    expect(p.warnings).toEqual([]);
  });

  it('returns partial data with warnings when fields go missing', async () => {
    const body = json('leetcode/profile.json');
    delete body.data.matchedUser.submitStats;
    delete body.data.matchedUser.tagProblemCounts;
    const p = await fetchLeetCode('example_user', mockDeps(() => res(body)).deps);
    expect(p.stats.solved).toBeNull();
    expect(p.stats.contestRating).toBe(1687);
    expect(p.warnings).toHaveLength(2);
  });

  it('maps errors', async () => {
    expect(await codeOf(fetchLeetCode('nobody', mockDeps(() => res(json('leetcode/not-found.json'))).deps))).toBe('USER_NOT_FOUND');
    expect(await codeOf(fetchLeetCode('x', mockDeps(() => res('Too many', 429)).deps))).toBe('RATE_LIMITED');
    expect(await codeOf(fetchLeetCode('x', mockDeps(() => res('<html>Just a moment…</html>', 403)).deps))).toBe('UPSTREAM_DOWN');
    expect(await codeOf(fetchLeetCode('x', mockDeps(() => res({ data: { something: 'else' } })).deps))).toBe('PARSE_CHANGED');
  });
});

/* ------------------------------------------------------------------ */
describe('CodeChef', () => {
  const page = text('codechef/profile.html');

  it('parses the saved profile page', () => {
    const p = parseCodeChefProfile(page);
    expect(p.isProfile).toBe(true);
    expect(p.stats).toEqual({
      solved: 152,
      rating: 1473,
      highestRating: 1520,
      stars: 2,
      globalRank: 23456,
      countryRank: 21034,
      country: 'India',
      contestsAttended: 24,
    });
    expect(p.avatar).toBe('https://www.codechef.com/sites/default/files/uploads/pictures/example.png');
    expect(p.calendar).toEqual({ '2026-12-17': 4, '2026-12-03': 1, '2025-05-01': 2 });
    expect(p.warnings).toEqual([]);
  });

  it('fetches the public profile page and trims the calendar', async () => {
    const { deps, calls } = mockDeps(() => res(page, 200, { 'content-type': 'text/html' }));
    const p = await fetchCodeChef('example_user', deps);
    expect(calls[0].url).toBe('https://www.codechef.com/users/example_user');
    expect(calls[0].init.redirect).toBe('manual');
    expect(p.calendar).toEqual({ '2026-12-03': 1, '2026-12-17': 4 });
    expect(p.stats.rating).toBe(1473);
  });

  it('degrades to partial data + warnings when parts of the page change', () => {
    const changed = page
      .replace(/<div class="rating-ranks">[\s\S]*?<\/div>/, '')
      .replace('Total Problems Solved: 152', 'Problems: 152')
      .replace('class="rating"', 'class="badge"');
    const p = parseCodeChefProfile(changed);
    expect(p.stats.rating).toBe(1473);
    expect(p.stats.stars).toBe(2); // derived from the rating when the badge is gone
    expect(p.stats.globalRank).toBeNull();
    expect(p.stats.solved).toBeNull();
    expect(p.warnings).toEqual(['Ranks not found on the CodeChef page.', 'Problems solved not found on the CodeChef page.']);
  });

  it('reads "Inactive" ranks as missing without a warning', () => {
    const inactive = page.replace('<strong>23,456</strong>', '<strong>Inactive</strong>');
    const p = parseCodeChefProfile(inactive);
    expect(p.stats.globalRank).toBeNull();
    expect(p.stats.countryRank).toBe(21034);
    expect(p.warnings).toEqual([]);
  });

  it('maps unknown users, refusals and unreadable pages', async () => {
    expect(await codeOf(fetchCodeChef('nobody', mockDeps(() => res('', 302, { location: 'https://www.codechef.com/' })).deps))).toBe('USER_NOT_FOUND');
    expect(await codeOf(fetchCodeChef('nobody', mockDeps(() => res('Not found', 404)).deps))).toBe('USER_NOT_FOUND');
    expect(await codeOf(fetchCodeChef('x', mockDeps(() => res('Forbidden', 403)).deps))).toBe('UPSTREAM_DOWN');
    expect(await codeOf(fetchCodeChef('x', mockDeps(() => res('<html><body>Down for maintenance</body></html>')).deps))).toBe('PARSE_CHANGED');
  });

  it('star bands', () => {
    expect([1000, 1399, 1400, 1599, 1600, 1800, 2000, 2199, 2200, 2499, 2500, 3000].map(starsForRating)).toEqual([1, 1, 2, 2, 3, 4, 5, 5, 6, 6, 7, 7]);
  });
});

/* ------------------------------------------------------------------ */
describe('request handler', () => {
  const profile = { platform: 'codeforces', username: 'tourist' } as never;

  it('rejects anything but a strict username before fetching (no open proxy)', async () => {
    const fetcher = vi.fn();
    for (const bad of ['..%2Fetc', 'a%20b', 'http%3A%2F%2Fevil.example', 'ab', 'x'.repeat(40), '%E0%A4%A']) {
      const r = await handleProfileRequest('codeforces', new Request(`https://site.example/api/codeforces/${bad}`), fetcher);
      expect(r.status, bad).toBe(400);
      expect((await r.json()).error.code).toBe('BAD_USERNAME');
    }
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('answers with the profile and CDN cache headers', async () => {
    const fetcher = vi.fn(async () => profile);
    const r = await handleProfileRequest('codeforces', new Request('https://site.example/api/codeforces/tou%5Frist'), fetcher);
    expect(r.status).toBe(200);
    expect(r.headers.get('cache-control')).toBe(SUCCESS_CACHE);
    expect(SUCCESS_CACHE).toBe('s-maxage=21600, stale-while-revalidate=86400');
    expect(await r.json()).toEqual(profile);
    expect(fetcher).toHaveBeenCalledWith('tou_rist', expect.anything());
  });

  it('maps errors to statuses', async () => {
    const fail = (e: unknown) => handleProfileRequest('leetcode', new Request('https://site.example/api/leetcode/someone'), async () => Promise.reject(e));
    const nf = await fail(new PlatformError('USER_NOT_FOUND', 'User not found on LeetCode.'));
    expect(nf.status).toBe(404);
    expect(await nf.json()).toEqual({ error: { code: 'USER_NOT_FOUND', message: 'User not found on LeetCode.' } });
    const rl = await fail(new PlatformError('RATE_LIMITED', 'slow down'));
    expect([rl.status, rl.headers.get('retry-after'), rl.headers.get('cache-control')]).toEqual([429, '60', 'no-store']);
    expect((await fail(new PlatformError('UPSTREAM_DOWN', 'down'))).status).toBe(502);
    const odd = await fail(new TypeError("Cannot read properties of undefined (reading 'x')"));
    expect([odd.status, (await odd.json()).error.code]).toEqual([502, 'PARSE_CHANGED']);
  });

  it("reads the username from Vercel's rewritten form too", async () => {
    const fetcher = vi.fn(async () => profile);
    for (const url of ['https://x.vercel.app/api/codeforces/tourist', 'https://x.vercel.app/api/codeforces/%5Bhandle%5D?handle=tourist', 'https://x.vercel.app/api/codeforces/[handle]?handle=tourist']) {
      expect((await handleProfileRequest('codeforces', new Request(url), fetcher)).status, url).toBe(200);
    }
    expect(fetcher.mock.calls.map((c) => (c as unknown[])[0])).toEqual(['tourist', 'tourist', 'tourist']);
    const missing = await handleProfileRequest('codeforces', new Request('https://x.vercel.app/api/codeforces/[handle]'), fetcher);
    expect(missing.status).toBe(400);
  });

  it('only answers GET and HEAD', async () => {
    const r = await handleProfileRequest('codechef', new Request('https://site.example/api/codechef/someone', { method: 'POST' }), vi.fn());
    expect(r.status).toBe(405);
  });

  it('wires each /api route to its platform', async () => {
    for (const [id, GET] of [['leetcode', leetcodeRoute], ['codechef', codechefRoute], ['codeforces', codeforcesRoute]] as const) {
      const r = await GET(new Request(`https://site.example/api/${id}/bad%20name`));
      expect(r.status, id).toBe(400);
      expect((await r.json()).error.message).toMatch(new RegExp(`^${id}`, 'i'));
    }
  });
});
