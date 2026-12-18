# DSA Atlas

A study site for LeetCode-style problems, plus a dashboard for your coding-platform stats.

- **63 problems**, each with the statement on the left and, on the right, guided hints for 2–3
  approaches (intuition → walkthrough → code in Python, C++, Java and JavaScript) and a
  side-by-side comparison. Browse by topic, search, filter, bookmark and mark problems solved.
- **Dashboard**: points and streaks from your practice here, live stats from your LeetCode,
  CodeChef and Codeforces accounts (public usernames only, no sign-in), and a performance
  radar built from both.
- No accounts and no database: progress and settings stay in the visitor's browser.
- **Light, dark and system themes**: the sun/moon button in the top bar, Settings → Appearance,
  or `Shift + D`. Every colour is a token in `src/index.css` (`:root` for light, `.dark` for dark).

Rename the site in `src/config.ts` (`SITE_NAME`).

![Dashboard](docs/screenshots/dashboard/14-dashboard-full-1440.png)

## Requirements

- **Node.js 22.12 or newer** (`.nvmrc` pins 22). Building alone works on 20.19+, but the test
  runner needs 22.12+.
- For the solution checks only: **Python 3.10+** with `pip install pytest`, and optionally
  `g++` and `javac` for `npm run check:compile`.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173. The dev server also answers `/api/*` with the same code that runs on
Vercel (`scripts/api-dev-plugin.ts`), so the dashboard's live stats work locally too. Those
requests go from your machine to LeetCode, CodeChef and Codeforces.

## Check

```bash
npm run validate       # every problem file: schema + cross-checks
npm test               # Vitest: unit tests, every JavaScript solution, the stats endpoints (mocked network)
npm run pytest         # every Python solution, edge cases, randomized brute-vs-optimal cross-checks
npm run check:compile  # g++ / javac compile every C++ and Java snippet
npm run verify         # all of the above + typecheck
```

## Build

```bash
npm run build
```

This validates the content, typechecks, builds into `dist/`, and fails if the JavaScript needed
for the first page load grows past 120 kB gzipped (`scripts/check-bundle.ts`).

`npm run preview` serves `dist/` locally. It has no `/api`, so the dashboard cards show
"Live stats aren't available on this deployment" there; use `npm run dev` for those.

## Deploy

### Vercel (recommended: everything works, including live stats)

The `/api` folder holds three Vercel serverless functions. They run on the free (Hobby) plan,
and need **no API keys, secrets or environment variables**.

1. Push this repository to GitHub, GitLab or Bitbucket.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected settings: framework **Vite**, build command `npm run build`, output
   directory `dist`. Leave environment variables empty.
4. Click **Deploy**.

Or from a terminal:

```bash
npx vercel          # first run links the project and makes a preview deploy
```

```bash
npx vercel --prod   # production deploy
```

`vercel.json` does two things: every path except `/api/...` falls back to `index.html`, so deep
links like `/problems/candy?approach=two-pass&hint=2` work, and the stats functions may run for
up to 30 s (Codeforces asks for 2 s between API calls).

**After the first deploy**, check:

- A deep link such as `/problems/candy?tab=compare` loads directly.
- `/api/codeforces/tourist` returns JSON with `"platform": "codeforces"`.
- `/api/codeforces/no_such_user_xyz` returns `404` with `USER_NOT_FOUND`.
- On `/dashboard`, connect your own accounts with **Connect → Check → Save**.
- On the CodeChef card, look for a small warning icon. It means part of CodeChef's page could
  not be read; see [Troubleshooting](#troubleshooting).

### Netlify (study site only)

`netlify.toml` and `public/_redirects` set the build command and the SPA fallback, so the
problem pages, topics, progress and settings all work. Netlify does not run the `/api` folder,
so the dashboard cards say "Live stats aren't available on this deployment"; points, streaks
and the radar's site-based axes still work. Steps: **Add new site → Import an existing project**,
pick the repository, and deploy with the settings from `netlify.toml`.

## Add a problem

See [ADDING_PROBLEMS.md](./ADDING_PROBLEMS.md). In short:

```bash
npm run new-problem
```

Fill in the four generated files (content, Python solutions, test cases, pytest file), then run
`npm run verify`. You never edit an index: new files are picked up automatically.

## Dashboard and stats

- **Connecting** an account stores only the public username. **Check** in the connect dialog
  calls `/api/<platform>/<username>` and previews the stats before you save.
- **Where data lives**: in the visitor's localStorage under `dsa-atlas:v1` (progress),
  `dsa-atlas:v1:settings` (name, usernames, sidebar) and `dsa-atlas:v1:platform-cache` (last
  stats). Settings → Your progress exports, imports or resets the progress.
- **Freshness**: the browser shows its saved copy instantly and refreshes it in the background
  after 6 hours; the refresh button fetches again right away. Vercel's CDN also caches each
  answer for 6 hours, so the platforms are asked at most that often per username.
- **The browser never calls the platforms.** Only our `/api` does, and only after the username
  passes a strict pattern, so the endpoints cannot fetch arbitrary URLs.
- **Performance radar**: five 0–100 axes with documented formulas in `src/lib/performance.ts`
  (hover or focus an axis on the dashboard to see its numbers and formula).

How each endpoint reads its platform, the error codes, and the test fixtures are described in
[server/README.md](./server/README.md).

## Troubleshooting

- **CodeChef shows "—" or a warning icon.** CodeChef has no public API, so its profile page is
  parsed, and the page can change. Every selector is in `SELECTORS` at the top of
  `server/platforms/codechefParser.ts`; update it, save a copy of a real profile page as
  `server/fixtures/codechef/profile.html`, and run `npm test`.
- **"… is rate-limiting requests."** Codeforces and LeetCode limit how often they answer. Wait a
  minute and press refresh; cached stats stay on screen meanwhile.
- **`npm test` fails to start** with an engine or syntax error: use Node 22.12+ (`nvm use`).
- **Build fails with "initial bundle is over budget".** Something large was imported into the
  first page load. Load it lazily (see how `PerformanceChart` and `ProblemPage` are imported).

## Layout

```
api/                          Vercel functions: /api/leetcode, /api/codechef, /api/codeforces
server/                       their shared handler, one fetcher per platform, fixtures and tests
src/content/topics.ts         topic registry
src/content/problems/*.ts     one file per problem (auto-discovered)
src/pages/                    Dashboard, Problems, Problem, Topics, Settings, 404
src/components/shell/         sidebar and top bar
src/components/               problem page parts, platform cards, connect dialog, radar chart
src/lib/                      schema, loader, progress and settings stores, streaks, performance
src/lib/platforms/            platform names and username rules, profile types, the stats client
solutions/python/<slug>.py    Python solutions: the single source for the site's Python code
solutions/cases/<slug>.json   test cases shared by pytest and Vitest
solutions/tests/              pytest files + shared list/tree builders
scripts/                      validate, new-problem, compile-check, bundle budget, Vite plugins
```
