declare module 'virtual:problem-index' {
  import type { ProblemSummary } from './lib/schema';

  const summaries: ProblemSummary[];
  export default summaries;
}
