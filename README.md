# DSA Atlas

A study site for LeetCode-style problems. Each problem page shows the statement on the left and,
on the right, guided step-by-step hints for several approaches plus a side-by-side comparison.
Rename the site in `src/config.ts` (`SITE_NAME`).

## Run

```bash
npm install
npm run dev          # http://localhost:5173
```

## Check

```bash
npm run validate     # Zod schema + cross-checks for every problem file
npm test             # Vitest: lib unit tests + every JavaScript solution against the shared cases
npm run pytest       # pytest: every Python solution, edge cases, randomized cross-checks
npm run check:compile  # g++ / javac compile-check of every C++ and Java snippet
npm run verify       # all of the above + typecheck
```

## Build and deploy

```bash
npm run build        # validate → typecheck → vite build into dist/
```

`dist/` is a static site. `vercel.json`, `netlify.toml` and `public/_redirects` add the SPA fallback,
so deep links like `/problems/candy?approach=two-pass&hint=2` work on Vercel or Netlify with no extra configuration.

## Add a problem

See [ADDING_PROBLEMS.md](./ADDING_PROBLEMS.md). In short: run `npm run new-problem`, fill in the
generated files, then run the checks.

## Layout

```
src/content/topics.ts        topic registry
src/content/problems/*.ts    one file per problem (auto-discovered)
src/lib/                     schema, loader, complexity ranks, progress (localStorage), search
solutions/python/<slug>.py   Python solutions: the single source for the site's Python code
solutions/cases/<slug>.json  test cases shared by pytest and Vitest
solutions/tests/             pytest files + shared list/tree builders
scripts/                     validate, new-problem, compile-check
```
