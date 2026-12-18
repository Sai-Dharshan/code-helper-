# Stats endpoints

`GET /api/<platform>/<username>` returns one normalised profile
(`src/lib/platforms/types.ts`) for the dashboard cards. The browser only ever
calls these routes; they call the platforms.

| Route | Source |
| --- | --- |
| `/api/leetcode/:username` | `POST https://leetcode.com/graphql` (one query) |
| `/api/codeforces/:handle` | official API: `user.info`, `user.rating`, `user.status`, 2 s apart |
| `/api/codechef/:username` | the public profile page, parsed with cheerio |

- `api/` holds the three Vercel functions; each is two lines that hand over to
  `server/handler.ts`.
- The handler checks the username against the platform's strict pattern
  (`src/lib/platforms/meta.ts`) **before** any request, so it is not an open
  proxy: only fixed platform URLs are ever fetched.
- Upstream requests time out after 8 s. Errors come back as
  `{ "error": { "code", "message" } }` with one of `BAD_USERNAME` (400),
  `USER_NOT_FOUND` (404), `RATE_LIMITED` (429), `UPSTREAM_DOWN` (502),
  `PARSE_CHANGED` (502).
- Good answers carry `Cache-Control: s-maxage=21600, stale-while-revalidate=86400`,
  so Vercel's CDN serves repeat requests for 6 h. The browser also keeps a copy
  in localStorage and refreshes it in the background after 6 h.
- No API keys or paid services are involved.

## Local development

`npm run dev` serves `/api/*` through `scripts/api-dev-plugin.ts`, using the
same handlers. `vercel dev` works too.

## Tests and fixtures

`server/platforms.test.ts` runs every fetcher against saved answers in
`server/fixtures/` with the network mocked out (no real requests, no real
waiting).

The Codeforces and LeetCode fixtures follow each API's documented response
format with a made-up user. **The CodeChef fixture was reconstructed** from the
page's known structure, because the build environment could not reach
codechef.com. Replace `fixtures/codechef/profile.html` with a saved copy of a
real profile page when you can, and rerun `npm test`.

## When CodeChef changes its page

Every selector and text pattern is in `SELECTORS` at the top of
`server/platforms/codechefParser.ts`. Each field is read on its own: a field
that can't be found becomes `null` plus a message in `warnings` (shown as a
small warning icon on the card), and the endpoint only fails with
`PARSE_CHANGED` when nothing at all can be read.
