/**
 * npm run check:compile
 *
 * Compile-checks every C++ and Java snippet (syntax + types) with g++ and javac.
 * Each snippet is wrapped with the headers/imports LeetCode provides and the
 * shared node classes (ListNode, TreeNode, Node). If a compiler is missing the
 * script says so and exits non-zero unless --allow-missing is passed.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildProblems } from '../src/lib/problemCore';
import type { FullProblem } from '../src/lib/schema';

const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, '.compile-check');
const allowMissing = process.argv.includes('--allow-missing');

const has = (cmd: string) => spawnSync(cmd, ['--version'], { stdio: 'ignore' }).status === 0;

const CPP_PRELUDE = `#include <bits/stdc++.h>
using namespace std;
struct ListNode { int val; ListNode *next; ListNode() : val(0), next(nullptr) {} ListNode(int x) : val(x), next(nullptr) {} ListNode(int x, ListNode *n) : val(x), next(n) {} };
struct TreeNode { int val; TreeNode *left; TreeNode *right; TreeNode() : val(0), left(nullptr), right(nullptr) {} TreeNode(int x) : val(x), left(nullptr), right(nullptr) {} TreeNode(int x, TreeNode *l, TreeNode *r) : val(x), left(l), right(r) {} };
class Node { public: int val; Node* next; Node* random; Node(int v) : val(v), next(nullptr), random(nullptr) {} };
`;

const JAVA_PRELUDE = (pkg: string) => `package ${pkg};
import java.util.*;
import java.util.function.*;
import java.util.stream.*;
class ListNode { int val; ListNode next; ListNode() {} ListNode(int val) { this.val = val; } ListNode(int val, ListNode next) { this.val = val; this.next = next; } }
class TreeNode { int val; TreeNode left; TreeNode right; TreeNode() {} TreeNode(int val) { this.val = val; } TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; } }
class Node { int val; Node next; Node random; Node(int val) { this.val = val; } }
`;

async function loadFullProblems(): Promise<FullProblem[]> {
  const dir = path.join(root, 'src/content/problems');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.ts')).sort();
  const modules = await Promise.all(
    files.map(async (f) => ({
      file: `src/content/problems/${f}`,
      data: ((await import(pathToFileURL(path.join(dir, f)).href)) as { default?: unknown }).default,
    })),
  );
  const pyDir = path.join(root, 'solutions/python');
  const python = Object.fromEntries(
    fs.readdirSync(pyDir).filter((f) => f.endsWith('.py')).map((f) => [f.slice(0, -3), fs.readFileSync(path.join(pyDir, f), 'utf8')]),
  );
  const { problems, errors } = buildProblems(modules, python);
  if (errors.length) {
    console.error('Content is invalid; run `npm run validate` first.');
    process.exit(1);
  }
  return problems.filter((p): p is FullProblem => !p.isStub);
}

const problems = await loadFullProblems();
const snippets = problems.flatMap((p) =>
  p.approaches.flatMap((a) =>
    a.hints.flatMap((h) => (h.kind === 'code' ? [{ slug: p.slug, approach: a.id, code: h.code }] : [])),
  ),
);

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const failures: string[] = [];
const missing: string[] = [];

// ---------------- C++ ----------------
if (has('g++')) {
  for (const s of snippets) {
    const file = path.join(outDir, `${s.slug}__${s.approach}.cpp`);
    fs.writeFileSync(file, `${CPP_PRELUDE}\n${s.code.cpp}\n`);
    const r = spawnSync('g++', ['-std=c++17', '-fsyntax-only', '-Wall', file], { encoding: 'utf8' });
    if (r.status !== 0) failures.push(`C++ ${s.slug} / ${s.approach}\n${r.stderr}`);
  }
  console.log(`g++: checked ${snippets.length} C++ snippet(s)`);
} else {
  missing.push('g++');
}

// ---------------- Java ----------------
if (has('javac') || spawnSync('javac', ['-version'], { stdio: 'ignore' }).status === 0) {
  const javaFiles: string[] = [];
  for (const s of snippets) {
    const pkg = `p_${s.slug}_${s.approach}`.replace(/-/g, '_');
    const dir = path.join(outDir, 'java', pkg);
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, 'Snippet.java');
    fs.writeFileSync(file, `${JAVA_PRELUDE(pkg)}\n${s.code.java}\n`);
    javaFiles.push(file);
  }
  if (javaFiles.length) {
    try {
      execFileSync('javac', ['-d', path.join(outDir, 'java-out'), '-Xlint:none', ...javaFiles], { encoding: 'utf8', stdio: 'pipe' });
    } catch (e) {
      failures.push(`Java\n${(e as { stderr?: string }).stderr ?? String(e)}`);
    }
  }
  console.log(`javac: checked ${javaFiles.length} Java snippet(s)`);
} else {
  missing.push('javac');
}

if (missing.length) {
  console.warn(`\n⚠ Not compile-checked: ${missing.join(' and ')} not installed.`);
  if (!allowMissing) process.exitCode = 1;
}
if (failures.length) {
  console.error(`\n✗ ${failures.length} compile failure(s):\n`);
  failures.forEach((f) => console.error(f));
  process.exit(1);
}
if (!missing.length) console.log('✓ all C++ and Java snippets compile');
fs.rmSync(outDir, { recursive: true, force: true });
