// GET /api/codechef/:username → normalised CodeChef profile (see server/platforms/codechef.ts)
import { handleProfileRequest } from '../../server/handler.js';
import { fetchCodeChef } from '../../server/platforms/codechef.js';

export function GET(request: Request): Promise<Response> {
  return handleProfileRequest('codechef', request, fetchCodeChef);
}
