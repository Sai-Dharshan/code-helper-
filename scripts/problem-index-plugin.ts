/**
 * Vite plugin: `virtual:problem-index`.
 *
 * Lists and the drawer only need each problem's title, difficulty and topics,
 * but the content files also hold the full guided hints and four languages of
 * code. This plugin loads every content file in Node (through tsx), validates
 * it with the same Zod schema and cross-checks as `npm run validate`, and
 * emits a small array of summaries. Full content is then lazy-loaded per
 * problem, so the first page load stays small.
 *
 * Adding a problem is still one content file: the index is derived, never edited.
 */
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Plugin } from 'vite';

const ID = 'virtual:problem-index';
const RESOLVED = `\0${ID}`;

export function problemIndexPlugin(): Plugin {
  let root = process.cwd();
  return {
    name: 'dsa-atlas:problem-index',
    configResolved(config) {
      root = config.root;
    },
    resolveId(id) {
      return id === ID ? RESOLVED : undefined;
    },
    async load(id) {
      if (id !== RESOLVED) return undefined;
      // tsx gives each call a fresh module graph, so edits are always picked up
      const { tsImport } = await import('tsx/esm/api');
      const loader = (await tsImport(pathToFileURL(path.join(root, 'scripts/content.ts')).href, import.meta.url)) as typeof import('./content');
      const content = await loader.loadContent(root);
      if (content.errors.length) {
        this.error(`Invalid problem content (run \`npm run validate\`):\n  - ${content.errors.join('\n  - ')}`);
      }
      return `export default ${JSON.stringify(content.problems.map(loader.toSummary))};`;
    },
    configureServer(server) {
      const watched = [path.join(root, 'src/content/problems'), path.join(root, 'solutions/python')];
      server.watcher.add(watched);
      const refresh = (file: string) => {
        if (!watched.some((dir) => file.startsWith(dir))) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('change', refresh);
      server.watcher.on('add', refresh);
      server.watcher.on('unlink', refresh);
    },
  };
}
