/**
 * Vite dev-server middleware: answers `/api/<platform>/<username>` with the same
 * handlers Vercel deploys from `api/`, so `npm run dev` works without `vercel dev`.
 * Production never uses this file.
 */
import type { Plugin } from 'vite';

const ROUTES: Record<string, string> = {
  leetcode: '/api/leetcode/[username].ts',
  codechef: '/api/codechef/[username].ts',
  codeforces: '/api/codeforces/[handle].ts',
};

export function apiDevPlugin(): Plugin {
  return {
    name: 'dsa-atlas:api-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const match = req.url?.match(/^\/api\/([a-z]+)\/[^/?#]*/);
        const file = match && ROUTES[match[1]];
        if (!file) return next();
        try {
          const mod = (await server.ssrLoadModule(file)) as { GET: (r: Request) => Promise<Response> };
          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
          const response = await mod.GET(new Request(`http://${req.headers.host ?? 'localhost'}${req.url}`, { method: req.method, headers }));
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (e) {
          next(e);
        }
      });
    },
  };
}
