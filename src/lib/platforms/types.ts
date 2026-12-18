import type { PlatformId } from './meta';

/**
 * The normalised profile every `/api/<platform>/<username>` endpoint returns.
 * Missing values are `null` (the card shows "—"); `warnings` lists what could
 * not be read, so a partial profile is still useful.
 */
interface ProfileBase<P extends PlatformId, S> {
  platform: P;
  username: string;
  profileUrl: string;
  avatar?: string;
  stats: S;
  /** Submissions per UTC day, `YYYY-MM-DD` → count. */
  calendar?: Record<string, number>;
  /** ISO time the upstream data was read. */
  fetchedAt: string;
  warnings: string[];
}

export interface DifficultySplit {
  easy: number;
  medium: number;
  hard: number;
}

export interface TagCount {
  tag: string;
  solved: number;
}

export interface LeetCodeStats {
  solved: number | null;
  solvedByDifficulty: DifficultySplit | null;
  /** Problems on LeetCode per difficulty (for coverage). */
  totalByDifficulty: DifficultySplit | null;
  /** Accepted submissions / all submissions, 0–1. */
  acceptanceRate: number | null;
  contestRating: number | null;
  contestGlobalRank: number | null;
  contestsAttended: number | null;
  /** Contest standing as a "top x%" figure. */
  contestTopPercent: number | null;
  tags: TagCount[];
}

export interface CodeChefStats {
  solved: number | null;
  rating: number | null;
  highestRating: number | null;
  stars: number | null;
  globalRank: number | null;
  countryRank: number | null;
  country: string | null;
  contestsAttended: number | null;
}

export interface CodeforcesStats {
  rating: number | null;
  maxRating: number | null;
  /** e.g. "specialist"; null when unrated. */
  rank: string | null;
  maxRank: string | null;
  /** Unique problems with an accepted submission. */
  solved: number | null;
  /** Accepted submissions / all submissions, 0–1. */
  acceptanceRate: number | null;
  contestsAttended: number | null;
  /** Solved problems per difficulty band (≤1200, 1300–1900, ≥2000). */
  solvedByDifficulty: DifficultySplit | null;
  tags: TagCount[];
}

export type LeetCodeProfile = ProfileBase<'leetcode', LeetCodeStats>;
export type CodeChefProfile = ProfileBase<'codechef', CodeChefStats>;
export type CodeforcesProfile = ProfileBase<'codeforces', CodeforcesStats>;
export type PlatformProfile = LeetCodeProfile | CodeChefProfile | CodeforcesProfile;

export type ProfileFor<P extends PlatformId> = Extract<PlatformProfile, { platform: P }>;

export const API_ERROR_CODES = ['BAD_USERNAME', 'USER_NOT_FOUND', 'UPSTREAM_DOWN', 'RATE_LIMITED', 'PARSE_CHANGED'] as const;
export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export interface ApiErrorBody {
  error: { code: ApiErrorCode; message: string };
}
