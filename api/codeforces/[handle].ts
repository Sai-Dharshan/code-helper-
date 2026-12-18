// GET /api/codeforces/:handle → normalised Codeforces profile (see server/platforms/codeforces.ts)
import { handleProfileRequest } from '../../server/handler.js';
import { fetchCodeforces } from '../../server/platforms/codeforces.js';

export function GET(request: Request): Promise<Response> {
  return handleProfileRequest('codeforces', request, fetchCodeforces);
}
