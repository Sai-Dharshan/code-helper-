/**
 * Shared plumbing for the stats endpoints: the upstream fetch (8 s timeout,
 * status → error code), the error type, and injectable dependencies so tests
 * never touch the network or wait for real.
 */
import type { ApiErrorCode } from '../src/lib/platforms/types.js';

export class PlatformError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'PlatformError';
  }
}

export interface Deps {
  fetch: typeof fetch;
  sleep: (ms: number) => Promise<void>;
  now: () => Date;
  timeoutMs: number;
}

export const defaultDeps: Deps = {
  fetch: (...args) => fetch(...args),
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now: () => new Date(),
  timeoutMs: 8_000,
};

/** A plain, honest client name: no contact details, no browser impersonation. */
export const USER_AGENT = 'Mozilla/5.0 (compatible; DSA-Atlas-stats/1.0)';

/**
 * Fetch one upstream URL. Network failures and timeouts become UPSTREAM_DOWN,
 * 429 becomes RATE_LIMITED, 5xx becomes UPSTREAM_DOWN. Other statuses are
 * returned so each platform can read its own error bodies.
 */
export async function upstream(deps: Deps, site: string, url: string, init: RequestInit = {}): Promise<Response> {
  let res: Response;
  try {
    res = await deps.fetch(url, {
      ...init,
      headers: { 'User-Agent': USER_AGENT, Accept: '*/*', ...init.headers },
      signal: AbortSignal.timeout(deps.timeoutMs),
    });
  } catch (e) {
    const timedOut = e instanceof Error && (e.name === 'TimeoutError' || e.name === 'AbortError');
    throw new PlatformError('UPSTREAM_DOWN', timedOut ? `${site} did not answer within ${deps.timeoutMs / 1000} s.` : `${site} could not be reached.`);
  }
  if (res.status === 429) throw new PlatformError('RATE_LIMITED', `${site} is rate-limiting requests. Try again in a minute.`);
  if (res.status >= 500) throw new PlatformError('UPSTREAM_DOWN', `${site} answered with an error (${res.status}).`);
  return res;
}

/** UTC calendar day of a unix time in seconds. */
export function utcDay(epochSeconds: number): string {
  return new Date(epochSeconds * 1000).toISOString().slice(0, 10);
}

/** Keep only the last `days` days of a calendar (payloads stay small). */
export function recentCalendar(calendar: Record<string, number>, now: Date, days = 366): Record<string, number> {
  const cutoff = new Date(now.getTime() - days * 86_400_000).toISOString().slice(0, 10);
  const out: Record<string, number> = {};
  for (const day of Object.keys(calendar).sort()) if (day >= cutoff && calendar[day] > 0) out[day] = calendar[day];
  return out;
}

export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
export const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
