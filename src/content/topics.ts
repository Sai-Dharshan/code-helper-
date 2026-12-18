/**
 * Topic registry. Adding a topic = adding one entry here.
 * Topics with no problems are hidden from filters automatically, so it is
 * fine (and encouraged) to register topics before the first problem uses them.
 */
export interface Topic {
  id: string;
  label: string;
  description: string;
  /** Hex colour used for chips, dots and topic cards. */
  color: string;
}

export const TOPICS: readonly Topic[] = [
  { id: 'math', label: 'Math', description: 'Formulas, digit tricks and arithmetic reasoning instead of brute iteration.', color: '#6366F1' },
  { id: 'number-theory', label: 'Number Theory', description: 'Primes, divisibility, sieves and modular arithmetic.', color: '#8B5CF6' },
  { id: 'array', label: 'Array', description: 'Indexing, scanning and in-place manipulation of sequences.', color: '#0EA5E9' },
  { id: 'matrix', label: 'Matrix', description: '2-D grids: layers, transposes, rotations and neighbourhood scans.', color: '#14B8A6' },
  { id: 'simulation', label: 'Simulation', description: 'Follow the rules step by step, carefully and without shortcuts.', color: '#64748B' },
  { id: 'string', label: 'String', description: 'Parsing, building and transforming text character by character.', color: '#EC4899' },
  { id: 'hash-table', label: 'Hash Table', description: 'Constant-time lookups to trade memory for speed.', color: '#F97316' },
  { id: 'two-pointers', label: 'Two Pointers', description: 'Two indices moving toward or after each other to avoid nested loops.', color: '#06B6D4' },
  { id: 'sliding-window', label: 'Sliding Window', description: 'A window that grows and shrinks over a contiguous range.', color: '#0891B2' },
  { id: 'prefix-sum', label: 'Prefix Sum', description: 'Precomputed running totals that answer range queries in O(1).', color: '#0D9488' },
  { id: 'linked-list', label: 'Linked List', description: 'Pointer rewiring, dummy heads, fast and slow runners.', color: '#22C55E' },
  { id: 'stack', label: 'Stack', description: 'Last-in, first-out: matching, undo and nested structure.', color: '#A855F7' },
  { id: 'monotonic-stack', label: 'Monotonic Stack', description: 'A stack kept sorted to find the next greater or smaller element.', color: '#7C3AED' },
  { id: 'queue', label: 'Queue', description: 'First-in, first-out processing, often level by level.', color: '#3B82F6' },
  { id: 'heap', label: 'Heap', description: 'Priority queues for repeatedly taking the best remaining item.', color: '#E11D48' },
  { id: 'binary-search', label: 'Binary Search', description: 'Halve the search space each step on a monotonic condition.', color: '#2563EB' },
  { id: 'sorting', label: 'Sorting', description: 'Order the data first so the rest becomes a linear scan.', color: '#D97706' },
  { id: 'bit-manipulation', label: 'Bit Manipulation', description: 'XOR, masks and shifts for compact constant-space tricks.', color: '#475569' },
  { id: 'tree', label: 'Tree', description: 'Recursive structure: traversals, heights and paths.', color: '#16A34A' },
  { id: 'binary-search-tree', label: 'Binary Search Tree', description: 'Ordered trees where in-order traversal is sorted.', color: '#15803D' },
  { id: 'bfs', label: 'BFS', description: 'Breadth-first search: explore level by level with a queue.', color: '#0284C7' },
  { id: 'dfs', label: 'DFS', description: 'Depth-first search: go deep, then backtrack.', color: '#4F46E5' },
  { id: 'recursion', label: 'Recursion', description: 'Solve a problem in terms of a smaller copy of itself.', color: '#9333EA' },
  { id: 'greedy', label: 'Greedy', description: 'Take the locally best choice and prove it never hurts.', color: '#F59E0B' },
  { id: 'intervals', label: 'Intervals', description: 'Sort by start, then merge, split or count overlaps.', color: '#EA580C' },
  { id: 'design', label: 'Design', description: 'Build a data structure with a required API and complexity.', color: '#78716C' },
  { id: 'graph', label: 'Graph', description: 'Nodes and edges: connectivity, shortest paths and ordering.', color: '#059669' },
  { id: 'dynamic-programming', label: 'Dynamic Programming', description: 'Overlapping subproblems solved once and reused.', color: '#DC2626' },
  { id: 'backtracking', label: 'Backtracking', description: 'Build candidates step by step and undo dead ends.', color: '#BE185D' },
  { id: 'trie', label: 'Trie', description: 'Prefix trees for fast word and prefix lookups.', color: '#65A30D' },
  { id: 'union-find', label: 'Union Find', description: 'Disjoint sets that merge groups and answer "same group?" fast.', color: '#0F766E' },
];

export const TOPIC_BY_ID: ReadonlyMap<string, Topic> = new Map(TOPICS.map((t) => [t.id, t]));

export function getTopic(id: string): Topic {
  return TOPIC_BY_ID.get(id) ?? { id, label: id, description: '', color: '#78716C' };
}
