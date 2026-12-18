/**
 * LeetCode through its public GraphQL endpoint (the one its own profile page
 * uses). One POST returns the profile, solved counts, submission calendar,
 * per-tag counts and contest ranking.
 */
import { PLATFORMS } from '../../src/lib/platforms/meta.js';
import type { DifficultySplit, LeetCodeProfile, TagCount } from '../../src/lib/platforms/types.js';
import { isRecord, num, PlatformError, recentCalendar, upstream, utcDay, type Deps } from '../http.js';

export const GRAPHQL_URL = 'https://leetcode.com/graphql';

export const PROFILE_QUERY = `
query dsaAtlasProfile($username: String!) {
  allQuestionsCount { difficulty count }
  matchedUser(username: $username) {
    username
    profile { ranking userAvatar }
    submitStats { acSubmissionNum { difficulty count submissions } totalSubmissionNum { difficulty count submissions } }
    submissionCalendar
    tagProblemCounts {
      advanced { tagName tagSlug problemsSolved }
      intermediate { tagName tagSlug problemsSolved }
      fundamental { tagName tagSlug problemsSolved }
    }
  }
  userContestRanking(username: $username) { attendedContestsCount rating globalRanking topPercentage }
}`;

type Row = { difficulty?: string; count?: number; submissions?: number };
const rows = (v: unknown): Row[] => (Array.isArray(v) ? (v.filter(isRecord) as Row[]) : []);
const pick = (list: Row[], difficulty: string) => list.find((r) => r.difficulty === difficulty);

function split(list: Row[]): DifficultySplit | null {
  const [e, m, h] = ['Easy', 'Medium', 'Hard'].map((d) => num(pick(list, d)?.count));
  return e === null || m === null || h === null ? null : { easy: e, medium: m, hard: h };
}

export async function fetchLeetCode(username: string, deps: Deps): Promise<LeetCodeProfile> {
  const res = await upstream(deps, 'LeetCode', GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com', Accept: 'application/json' },
    body: JSON.stringify({ query: PROFILE_QUERY, variables: { username } }),
  });
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new PlatformError(res.ok ? 'PARSE_CHANGED' : 'UPSTREAM_DOWN', `LeetCode answered ${res.status} without JSON.`);
  }
  const data = isRecord(body) && isRecord(body.data) ? body.data : null;
  const errors = isRecord(body) && Array.isArray(body.errors) ? body.errors : [];
  const user = data && isRecord(data.matchedUser) ? data.matchedUser : null;

  if (!user) {
    const notFound = errors.some((e) => isRecord(e) && /does not exist|not found/i.test(String(e.message)));
    if (notFound || (data && data.matchedUser === null)) throw new PlatformError('USER_NOT_FOUND', 'User not found on LeetCode.');
    if (!res.ok) throw new PlatformError('UPSTREAM_DOWN', `LeetCode refused the request (${res.status}).`);
    throw new PlatformError('PARSE_CHANGED', 'LeetCode answered in an unexpected format.');
  }

  const warnings: string[] = [];
  const submit = isRecord(user.submitStats) ? user.submitStats : null;
  const ac = rows(submit?.acSubmissionNum);
  const total = rows(submit?.totalSubmissionNum);
  const solved = num(pick(ac, 'All')?.count);
  if (solved === null) warnings.push('Solved counts were missing from the LeetCode answer.');

  const acSubs = num(pick(ac, 'All')?.submissions);
  const allSubs = num(pick(total, 'All')?.submissions);
  const acceptanceRate = acSubs !== null && allSubs ? acSubs / allSubs : null;

  const contest = data && isRecord(data.userContestRanking) ? data.userContestRanking : null;
  const attended = num(contest?.attendedContestsCount);
  const hasContests = attended !== null && attended > 0;

  const tags: TagCount[] = [];
  if (isRecord(user.tagProblemCounts)) {
    for (const level of ['fundamental', 'intermediate', 'advanced']) {
      for (const t of rows(user.tagProblemCounts[level]) as unknown as { tagName?: string; problemsSolved?: number }[]) {
        if (typeof t.tagName === 'string' && typeof t.problemsSolved === 'number' && t.problemsSolved > 0) tags.push({ tag: t.tagName, solved: t.problemsSolved });
      }
    }
    tags.sort((a, b) => b.solved - a.solved || a.tag.localeCompare(b.tag));
  } else {
    warnings.push('Per-topic counts were missing from the LeetCode answer.');
  }

  let calendar: Record<string, number> | undefined;
  if (typeof user.submissionCalendar === 'string') {
    try {
      const raw = JSON.parse(user.submissionCalendar) as Record<string, number>;
      const days: Record<string, number> = {};
      for (const [secs, n] of Object.entries(raw)) {
        if (Number.isFinite(+secs) && typeof n === 'number') days[utcDay(+secs)] = (days[utcDay(+secs)] ?? 0) + n;
      }
      calendar = recentCalendar(days, deps.now());
    } catch {
      warnings.push('The submission calendar could not be read.');
    }
  }

  const profile = isRecord(user.profile) ? user.profile : null;
  const avatar = typeof profile?.userAvatar === 'string' ? profile.userAvatar : undefined;
  const name = typeof user.username === 'string' ? user.username : username;
  const rating = num(contest?.rating);

  return {
    platform: 'leetcode',
    username: name,
    profileUrl: PLATFORMS.leetcode.profileUrl(name),
    ...(avatar ? { avatar } : {}),
    stats: {
      solved,
      solvedByDifficulty: split(ac),
      totalByDifficulty: split(rows(data?.allQuestionsCount)),
      acceptanceRate,
      contestRating: hasContests && rating !== null ? Math.round(rating) : null,
      contestGlobalRank: hasContests ? num(contest?.globalRanking) : null,
      contestsAttended: attended,
      contestTopPercent: hasContests ? num(contest?.topPercentage) : null,
      tags,
    },
    ...(calendar ? { calendar } : {}),
    fetchedAt: deps.now().toISOString(),
    warnings,
  };
}
