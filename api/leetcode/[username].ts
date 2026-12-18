// GET /api/leetcode/:username → normalised LeetCode profile (see server/platforms/leetcode.ts)
import { handleProfileRequest } from '../../server/handler.js';
import { fetchLeetCode } from '../../server/platforms/leetcode.js';

export function GET(request: Request): Promise<Response> {
  return handleProfileRequest('leetcode', request, fetchLeetCode);
}
