/** Static facts about the three coding platforms (no network code here). */
export type PlatformId = 'leetcode' | 'codechef' | 'codeforces';

export interface PlatformMeta {
  id: PlatformId;
  name: string;
  /** Brand accent: the card's top border and icon colour (same in both themes). */
  color: string;
  tint: string;
  profileUrl: (username: string) => string;
  /** Strict username rule: anything else is rejected before any request is made. */
  usernamePattern: RegExp;
  usernameHint: string;
  /** What the card shows once connected (used for the "not connected" blurb too). */
  statsBlurb: string;
  /** The three numbers in the card's stats panel, left to right. */
  statLabels: readonly [string, string, string];
}

export const PLATFORMS: Record<PlatformId, PlatformMeta> = {
  leetcode: {
    id: 'leetcode',
    name: 'LeetCode',
    color: '#F97316',
    tint: 'var(--tint-leetcode)',
    profileUrl: (u) => `https://leetcode.com/u/${encodeURIComponent(u)}/`,
    usernamePattern: /^[A-Za-z0-9_-]{1,30}$/,
    usernameHint: '1–30 letters, digits, "_" or "-"',
    statsBlurb: 'solved count, contest rating and global rank',
    statLabels: ['Solved', 'Contest rating', 'Global rank'],
  },
  codechef: {
    id: 'codechef',
    name: 'CodeChef',
    color: '#A855F7',
    tint: 'var(--tint-codechef)',
    profileUrl: (u) => `https://www.codechef.com/users/${encodeURIComponent(u)}`,
    usernamePattern: /^[A-Za-z0-9_]{1,20}$/,
    usernameHint: '1–20 letters, digits or "_"',
    statsBlurb: 'solved count, star rating and ranks',
    statLabels: ['Solved', 'Country rank', 'Global rank'],
  },
  codeforces: {
    id: 'codeforces',
    name: 'Codeforces',
    color: '#3B82F6',
    tint: 'var(--tint-codeforces)',
    profileUrl: (u) => `https://codeforces.com/profile/${encodeURIComponent(u)}`,
    usernamePattern: /^[A-Za-z0-9_.-]{3,24}$/,
    usernameHint: '3–24 letters, digits, "_", "." or "-"',
    statsBlurb: 'rating, max rating and problems solved',
    statLabels: ['Rating', 'Max rating', 'Solved'],
  },
};

export const PLATFORM_ORDER: readonly PlatformId[] = ['leetcode', 'codechef', 'codeforces'];
