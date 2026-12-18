/**
 * CodeChef: fetch the public profile page server-side and parse it
 * (see codechefParser.ts). No community wrapper APIs are used.
 */
import { PLATFORMS } from '../../src/lib/platforms/meta.js';
import type { CodeChefProfile } from '../../src/lib/platforms/types.js';
import { PlatformError, recentCalendar, upstream, type Deps } from '../http.js';
import { parseCodeChefProfile } from './codechefParser.js';

export async function fetchCodeChef(username: string, deps: Deps): Promise<CodeChefProfile> {
  const url = PLATFORMS.codechef.profileUrl(username);
  const res = await upstream(deps, 'CodeChef', url, {
    redirect: 'manual',
    headers: { Accept: 'text/html,application/xhtml+xml' },
  });

  // CodeChef answers an unknown username with a redirect away from /users/…
  if (res.status >= 300 && res.status < 400) {
    const location = res.headers.get('location') ?? '';
    if (!/\/users\//i.test(location)) throw new PlatformError('USER_NOT_FOUND', 'User not found on CodeChef.');
    throw new PlatformError('UPSTREAM_DOWN', 'CodeChef redirected the profile page unexpectedly.');
  }
  if (res.status === 404) throw new PlatformError('USER_NOT_FOUND', 'User not found on CodeChef.');
  if (!res.ok) throw new PlatformError('UPSTREAM_DOWN', `CodeChef refused the request (${res.status}).`);

  const parsed = parseCodeChefProfile(await res.text());
  const { stats } = parsed;
  const anything = stats.rating !== null || stats.solved !== null || stats.globalRank !== null || stats.countryRank !== null;
  if (!anything) {
    throw new PlatformError('PARSE_CHANGED', parsed.isProfile ? 'The CodeChef profile page changed and could not be read.' : 'CodeChef did not return a profile page.');
  }

  return {
    platform: 'codechef',
    username,
    profileUrl: url,
    ...(parsed.avatar ? { avatar: parsed.avatar } : {}),
    stats,
    ...(parsed.calendar ? { calendar: recentCalendar(parsed.calendar, deps.now()) } : {}),
    fetchedAt: deps.now().toISOString(),
    warnings: parsed.warnings,
  };
}
