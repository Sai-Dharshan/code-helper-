import { z } from 'zod';
import { CODE_LANGS, DIFFICULTIES, type CodeLang } from './constants';

export { CODE_LANGS, DIFFICULTIES, type CodeLang };

/* ------------------------------------------------------------------ */
/*  Primitives                                                         */
/* ------------------------------------------------------------------ */

export const DifficultySchema = z.enum(DIFFICULTIES);
export type Difficulty = z.infer<typeof DifficultySchema>;

const text = z.string().trim().min(1, 'must not be empty');
const kebab = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be kebab-case (a-z, 0-9 and single hyphens)');

export const ComplexitySchema = z.object({
  /** e.g. 'O(n^2)', 'O(n log n)', 'O(m·n)'. Rendered with superscripts. */
  value: text,
  /** One short reason, e.g. "Single pass through the array." */
  note: text,
  /** Optional override for the 1–5 bar rank in the Compare view. */
  rank: z.number().int().min(1).max(5).optional(),
});
export type Complexity = z.infer<typeof ComplexitySchema>;

/* ------------------------------------------------------------------ */
/*  Hints                                                              */
/* ------------------------------------------------------------------ */

export const IntuitionHintSchema = z.object({
  kind: z.literal('intuition'),
  title: text,
  /** One-line idea (markdown). */
  idea: text,
  /** "How it works" steps (markdown each). */
  steps: z.array(text).min(1),
  /** Transferable pattern (markdown). */
  proTip: text,
  /** A real bug people write (markdown). */
  pitfall: text,
});

export const WalkthroughHintSchema = z.object({
  kind: z.literal('walkthrough'),
  title: text,
  /** e.g. "Trace on `ratings = [1, 0, 2]`" (markdown). */
  exampleLabel: text,
  columns: z.array(text).min(1),
  rows: z
    .array(
      z.object({
        /** What happens on this step (markdown). */
        note: text,
        cells: z.array(z.string()),
        /** Indexes into `cells` that changed on this step. */
        highlight: z.array(z.number().int().min(0)).optional(),
      }),
    )
    .min(1),
  pseudocode: text,
});

export const CodeSchema = z.object({
  /**
   * Optional: when omitted (recommended) the loader fills it from the
   * matching `# @approach <id>` region in solutions/python/<slug>.py.
   * When present it must match that region exactly (checked by validate).
   */
  python: z.string().optional(),
  cpp: text,
  java: text,
  javascript: text,
});

export const CodeHintSchema = z.object({
  kind: z.literal('code'),
  title: text,
  code: CodeSchema,
  /** "Why this is correct" (markdown). */
  correctness: text,
  edgeCases: z.array(text).min(1),
});

export const HintSchema = z.discriminatedUnion('kind', [
  IntuitionHintSchema,
  WalkthroughHintSchema,
  CodeHintSchema,
]);
export type IntuitionHint = z.infer<typeof IntuitionHintSchema>;
export type WalkthroughHint = z.infer<typeof WalkthroughHintSchema>;
export type CodeHintInput = z.infer<typeof CodeHintSchema>;
export type HintInput = z.infer<typeof HintSchema>;

/* ------------------------------------------------------------------ */
/*  Approaches & comparison                                            */
/* ------------------------------------------------------------------ */

export const ApproachSchema = z.object({
  id: kebab,
  name: text,
  badges: z.array(text).optional(),
  recommended: z.boolean().optional(),
  mostOptimal: z.boolean().optional(),
  time: ComplexitySchema,
  space: ComplexitySchema,
  strength: text,
  bestFor: text,
  hints: z.array(HintSchema).min(1),
});
export type ApproachInput = z.infer<typeof ApproachSchema>;

export const TIP_KINDS = ['prefer', 'optimize', 'avoid', 'watch'] as const;
export type TipKind = (typeof TIP_KINDS)[number];

export const ComparisonSchema = z.object({
  editorsPick: z.object({ headline: text, body: text, approachId: kebab }),
  tips: z
    .array(z.object({ kind: z.enum(TIP_KINDS), title: text, body: text }))
    .length(4, 'needs exactly 4 tips (prefer, optimize, avoid, watch)'),
});

/* ------------------------------------------------------------------ */
/*  Problems                                                           */
/* ------------------------------------------------------------------ */

export const ProblemMetaSchema = z.object({
  order: z.number().int().positive(),
  slug: kebab,
  title: text,
  leetcodeNumber: z.number().int().positive().optional(),
  leetcodeUrl: z
    .string()
    .regex(/^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/, 'must look like https://leetcode.com/problems/<slug>/'),
  difficulty: DifficultySchema,
  /** Topic ids from src/content/topics.ts, primary first. */
  topics: z.array(kebab).min(1),
  /** Used for group-by-topic. Must be one of `topics`. */
  primaryTopic: kebab,
});
export type ProblemMeta = z.infer<typeof ProblemMetaSchema>;

/** A placeholder entry: shows in lists and the drawer, content comes later. */
export const StubProblemSchema = ProblemMetaSchema.extend({ stub: z.literal(true) });
export type StubProblemInput = z.infer<typeof StubProblemSchema>;

export const FullProblemSchema = ProblemMetaSchema.extend({
  stub: z.literal(false).optional(),
  /** Markdown, written in our own words. */
  statement: text,
  examples: z
    .array(z.object({ input: text, output: text, explanation: z.string().optional() }))
    .min(1),
  constraints: z.array(text).min(1),
  approaches: z.array(ApproachSchema).min(2).max(4),
  comparison: ComparisonSchema,
});
export type FullProblemInput = z.infer<typeof FullProblemSchema>;

export type ProblemFileInput = StubProblemInput | FullProblemInput;

/** Parse either a stub or a full problem. */
export function parseProblemFile(raw: unknown) {
  const isStub = typeof raw === 'object' && raw !== null && (raw as { stub?: unknown }).stub === true;
  return isStub ? StubProblemSchema.safeParse(raw) : FullProblemSchema.safeParse(raw);
}

/* ------------------------------------------------------------------ */
/*  Loaded (runtime) types: python code is always filled in            */
/* ------------------------------------------------------------------ */


export type CodeHint = Omit<CodeHintInput, 'code'> & { code: Record<CodeLang, string> };
export type Hint = IntuitionHint | WalkthroughHint | CodeHint;
export type Approach = Omit<ApproachInput, 'hints'> & { hints: Hint[] };

export type FullProblem = Omit<FullProblemInput, 'approaches' | 'stub'> & {
  isStub: false;
  approaches: Approach[];
};
export type StubProblem = Omit<StubProblemInput, 'stub'> & { isStub: true };
export type Problem = FullProblem | StubProblem;

/** What lists, the drawer and topic pages need: meta plus a few counts. */
export type ProblemSummary = ProblemMeta & { isStub: boolean; hintCount: number; approachCount: number };

export function toSummary(p: Problem): ProblemSummary {
  const { order, slug, title, leetcodeNumber, leetcodeUrl, difficulty, topics, primaryTopic } = p;
  return {
    order,
    slug,
    title,
    ...(leetcodeNumber !== undefined ? { leetcodeNumber } : {}),
    leetcodeUrl,
    difficulty,
    topics,
    primaryTopic,
    isStub: p.isStub,
    hintCount: p.isStub ? 0 : p.approaches.reduce((n, a) => n + a.hints.length, 0),
    approachCount: p.isStub ? 0 : p.approaches.length,
  };
}

/* ------------------------------------------------------------------ */
/*  Authoring helpers (identity functions that give type-checking)     */
/* ------------------------------------------------------------------ */

export function defineProblem(p: FullProblemInput): FullProblemInput {
  return p;
}

export function defineStub(p: Omit<StubProblemInput, 'stub'>): StubProblemInput {
  return { ...p, stub: true };
}

export function leetcodeUrl(slug: string): string {
  return `https://leetcode.com/problems/${slug}/`;
}
