/**
 * The one request handler behind every `/api/<platform>/<username>` route.
 *
 * The username is checked against the platform's strict pattern before any
 * upstream request, and only fixed platform URLs are ever fetched, so the
 * endpoint cannot be used as an open proxy.
 */
import { PLATFORMS, type PlatformId } from '../src/lib/platforms/meta.js';
import type { ApiErrorBody, ApiErrorCode, PlatformProfile } from '../src/lib/platforms/types.js';
import { defaultDeps, PlatformError, type Deps } from './http.js';

export type Fetcher = (username: string, deps: Deps) => Promise<PlatformProfile>;

/** CDN cache for good answers: fresh for 6 h, served stale for a day while revalidating. */
export const SUCCESS_CACHE = 's-maxage=21600, stale-while-revalidate=86400';

const STATUS: Record<ApiErrorCode, number> = {
  BAD_USERNAME: 400,
  USER_NOT_FOUND: 404,
  RATE_LIMITED: 429,
  UPSTREAM_DOWN: 502,
  PARSE_CHANGED: 502,
};

function json(status: number, body: unknown, cacheControl: string, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cacheControl, ...extra },
  });
}

export function errorResponse(code: ApiErrorCode, message: string): Response {
  const body: ApiErrorBody = { error: { code, message } };
  const cache = code === 'USER_NOT_FOUND' ? 's-maxage=3600' : 'no-store';
  return json(STATUS[code], body, cache, code === 'RATE_LIMITED' ? { 'Retry-After': '60' } : {});
}

/**
 * The username from `/api/<platform>/<username>`. Vercel may hand the function
 * its internal rewrite instead (`/api/codeforces/[handle]?handle=tourist`), so a
 * `[param]` placeholder segment means "read the query parameter".
 */
export function usernameFromUrl(url: string): string | null {
  const u = new URL(url);
  const segment = u.pathname.split('/').filter(Boolean).pop();
  if (!segment) return null;
  let decoded: string;
  try {
    decoded = decodeURIComponent(segment);
  } catch {
    return null;
  }
  const placeholder = decoded.match(/^\[(\w+)\]$/);
  return placeholder ? u.searchParams.get(placeholder[1]) : decoded;
}

export async function handleProfileRequest(platform: PlatformId, request: Request, fetcher: Fetcher, deps: Deps = defaultDeps): Promise<Response> {
  const meta = PLATFORMS[platform];
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  const username = usernameFromUrl(request.url);
  if (!username || !meta.usernamePattern.test(username)) {
    return errorResponse('BAD_USERNAME', `${meta.name} usernames are ${meta.usernameHint}.`);
  }
  try {
    const profile = await fetcher(username, deps);
    return json(200, profile, SUCCESS_CACHE);
  } catch (e) {
    if (e instanceof PlatformError) return errorResponse(e.code, e.message);
    // anything else means the upstream answer had a shape we didn't expect
    return errorResponse('PARSE_CHANGED', `${meta.name} answered in an unexpected format.`);
  }
}
