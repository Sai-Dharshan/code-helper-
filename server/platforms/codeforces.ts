/**
 * Codeforces through its official API: user.info, user.rating, user.status,
 * called one after another with a 2 s gap (the API allows ~1 call every 2 s).
 * A failed rating or status call still returns the profile, with a warning.
 */
import { PLATFORMS } from '../../src/lib/platforms/meta.js';
import type { CodeforcesProfile, DifficultySplit, TagCount } from '../../src/lib/platforms/types.js';
import { isRecord, num, PlatformError, recentCalendar, upstream, utcDay, type Deps } from '../http.js';

const API = 'https://codeforces.com/api/';
export const CALL_GAP_MS = 2_000;

async function call(deps: Deps, method: string, params: Record<string, string>): Promise<unknown> {
  const res = await upstream(deps, 'Codeforces', `${API}${method}?${new URLSearchParams(params)}`, {
    headers: { Accept: 'application/json' },
  });
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new PlatformError(res.ok ? 'PARSE_CHANGED' : 'UPSTREAM_DOWN', `Codeforces ${method} did not return JSON (${res.status}).`);
  }
  if (isRecord(body) && body.status === 'FAILED') {
    const comment = String(body.comment ?? '');
    if (/not found/i.test(comment)) throw new PlatformError('USER_NOT_FOUND', 'User not found on Codeforces.');
    if (/limit exceeded/i.test(comment)) throw new PlatformError('RATE_LIMITED', 'Codeforces is rate-limiting requests. Try again in a minute.');
    throw new PlatformError('UPSTREAM_DOWN', `Codeforces ${method} failed: ${comment || 'no reason given'}.`);
  }
  if (!isRecord(body) || body.status !== 'OK' || !('result' in body)) {
    throw new PlatformError('PARSE_CHANGED', `Codeforces ${method} answered in an unexpected format.`);
  }
  return body.result;
}

interface Submission {
  contestId?: number;
  creationTimeSeconds?: number;
  verdict?: string;
  problem?: { contestId?: number; problemsetName?: string; index?: string; rating?: number; tags?: string[] };
}

/** Rating bands for the difficulty split: ≤1200 easy, 1300–1900 medium, ≥2000 hard. */
function band(rating: number): keyof DifficultySplit {
  return rating <= 1200 ? 'easy' : rating < 2000 ? 'medium' : 'hard';
}

export function summariseSubmissions(subs: Submission[], now: Date) {
  const solved = new Map<string, Submission['problem']>();
  const calendar: Record<string, number> = {};
  let judged = 0;
  let accepted = 0;
  for (const s of subs) {
    if (typeof s.creationTimeSeconds === 'number') {
      const day = utcDay(s.creationTimeSeconds);
      calendar[day] = (calendar[day] ?? 0) + 1;
    }
    if (!s.verdict || s.verdict === 'TESTING') continue;
    judged++;
    if (s.verdict !== 'OK' || !s.problem?.index) continue;
    accepted++;
    const key = `${s.problem.contestId ?? s.contestId ?? s.problem.problemsetName ?? '?'}-${s.problem.index}`;
    if (!solved.has(key)) solved.set(key, s.problem);
  }

  const split: DifficultySplit = { easy: 0, medium: 0, hard: 0 };
  const tagCounts = new Map<string, number>();
  for (const p of solved.values()) {
    if (typeof p?.rating === 'number') split[band(p.rating)]++;
    for (const tag of p?.tags ?? []) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  }
  const tags: TagCount[] = [...tagCounts].map(([tag, n]) => ({ tag, solved: n })).sort((a, b) => b.solved - a.solved || a.tag.localeCompare(b.tag));

  return {
    solved: solved.size,
    acceptanceRate: judged ? accepted / judged : null,
    solvedByDifficulty: split,
    tags,
    calendar: recentCalendar(calendar, now),
  };
}

export async function fetchCodeforces(handle: string, deps: Deps): Promise<CodeforcesProfile> {
  const warnings: string[] = [];

  const infoList = await call(deps, 'user.info', { handles: handle });
  const info = Array.isArray(infoList) ? infoList[0] : undefined;
  if (!isRecord(info) || typeof info.handle !== 'string') throw new PlatformError('USER_NOT_FOUND', 'User not found on Codeforces.');

  await deps.sleep(CALL_GAP_MS);
  let contestsAttended: number | null = null;
  try {
    const history = await call(deps, 'user.rating', { handle: info.handle });
    contestsAttended = Array.isArray(history) ? history.length : null;
    if (contestsAttended === null) warnings.push('Contest history had an unexpected format.');
  } catch (e) {
    warnings.push(`Contest history unavailable: ${(e as Error).message}`);
  }

  await deps.sleep(CALL_GAP_MS);
  let summary: ReturnType<typeof summariseSubmissions> | null = null;
  try {
    const subs = await call(deps, 'user.status', { handle: info.handle, from: '1', count: '10000' });
    if (Array.isArray(subs)) summary = summariseSubmissions(subs as Submission[], deps.now());
    else warnings.push('Submissions had an unexpected format.');
  } catch (e) {
    warnings.push(`Submissions unavailable: ${(e as Error).message}`);
  }

  const avatar = typeof info.titlePhoto === 'string' ? info.titlePhoto : typeof info.avatar === 'string' ? info.avatar : undefined;
  return {
    platform: 'codeforces',
    username: info.handle,
    profileUrl: PLATFORMS.codeforces.profileUrl(info.handle),
    ...(avatar ? { avatar: avatar.startsWith('//') ? `https:${avatar}` : avatar } : {}),
    stats: {
      rating: num(info.rating),
      maxRating: num(info.maxRating),
      rank: typeof info.rank === 'string' ? info.rank : null,
      maxRank: typeof info.maxRank === 'string' ? info.maxRank : null,
      solved: summary?.solved ?? null,
      acceptanceRate: summary?.acceptanceRate ?? null,
      contestsAttended,
      solvedByDifficulty: summary?.solvedByDifficulty ?? null,
      tags: summary?.tags ?? [],
    },
    ...(summary ? { calendar: summary.calendar } : {}),
    fetchedAt: deps.now().toISOString(),
    warnings,
  };
}
