/**
 * Loads every problem file and Python solution from disk (Node side) and runs
 * the shared Zod + cross-file checks. Used by `npm run validate`,
 * `npm run check:compile` and the Vite problem-index plugin.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildProblems, type BuildResult, type ProblemModule } from '../src/lib/problemCore';

export { toSummary } from '../src/lib/schema';

export interface LoadedContent extends BuildResult {
  files: string[];
  modules: ProblemModule[];
  pythonSources: Record<string, string>;
}

export async function loadContent(root: string): Promise<LoadedContent> {
  const problemDir = path.join(root, 'src/content/problems');
  const files = fs.readdirSync(problemDir).filter((f) => f.endsWith('.ts')).sort();
  const modules = await Promise.all(
    files.map(async (f) => {
      const mod = (await import(pathToFileURL(path.join(problemDir, f)).href)) as { default?: unknown };
      return { file: `src/content/problems/${f}`, data: mod.default };
    }),
  );
  const pyDir = path.join(root, 'solutions/python');
  const pythonSources: Record<string, string> = Object.fromEntries(
    fs
      .readdirSync(pyDir)
      .filter((f) => f.endsWith('.py'))
      .map((f) => [f.replace(/\.py$/, ''), fs.readFileSync(path.join(pyDir, f), 'utf8')]),
  );
  return { files, modules, pythonSources, ...buildProblems(modules, pythonSources) };
}
