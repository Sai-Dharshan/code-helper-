/**
 * Runtime constants shared by the app shell. Kept free of Zod so that the
 * list pages don't pull the schema validator into the main bundle; the
 * validator is loaded together with a problem's content.
 */
export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export type CodeLang = 'python' | 'cpp' | 'java' | 'javascript';
export const CODE_LANGS: readonly CodeLang[] = ['python', 'cpp', 'java', 'javascript'];
