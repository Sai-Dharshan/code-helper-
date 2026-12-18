/* JS mirrors of the node classes LeetCode predefines, plus builders. */
export function ListNode(this: any, val?: number, next?: any) {
  this.val = val === undefined ? 0 : val;
  this.next = next === undefined ? null : next;
}
export function TreeNode(this: any, val?: number, left?: any, right?: any) {
  this.val = val === undefined ? 0 : val;
  this.left = left === undefined ? null : left;
  this.right = right === undefined ? null : right;
}
export function _Node(this: any, val?: number, next?: any, random?: any) {
  this.val = val === undefined ? 0 : val;
  this.next = next === undefined ? null : next;
  this.random = random === undefined ? null : random;
}
type Ctor = new (...a: any[]) => any;
const L = ListNode as unknown as Ctor;
const T = TreeNode as unknown as Ctor;
const R = _Node as unknown as Ctor;

export function buildList(values: number[]): any {
  const dummy = new L(0);
  let tail = dummy;
  for (const v of values) tail = tail.next = new L(v);
  return dummy.next;
}
export function toArray(head: any, limit = 100_000): number[] {
  const out: number[] = [];
  for (let n = head; n; n = n.next) {
    out.push(n.val);
    if (out.length > limit) throw new Error('list too long: cycle?');
  }
  return out;
}
export function buildCycle([values, pos]: [number[], number]): any {
  const head = buildList(values);
  if (pos < 0 || !head) return head;
  const nodes: any[] = [];
  for (let n = head; n; n = n.next) nodes.push(n);
  nodes[nodes.length - 1].next = nodes[pos];
  return head;
}
export function buildRandomList(pairs: [number, number | null][]): any {
  const nodes = pairs.map(([v]) => new R(v));
  pairs.forEach(([, r], i) => {
    nodes[i].next = nodes[i + 1] ?? null;
    nodes[i].random = r === null ? null : nodes[r];
  });
  return nodes[0] ?? null;
}
export function randomListToPairs(head: any): [number, number | null][] {
  const nodes: any[] = [];
  for (let n = head; n; n = n.next) nodes.push(n);
  return nodes.map((n) => [n.val, n.random ? nodes.indexOf(n.random) : null]);
}
export function buildTree(values: (number | null)[]): any {
  if (!values.length || values[0] === null) return null;
  const root = new T(values[0]);
  const queue = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift();
    for (const side of ['left', 'right']) {
      if (i >= values.length) break;
      const v = values[i++];
      if (v !== null) queue.push((node[side] = new T(v)));
    }
  }
  return root;
}
export function treeToList(root: any): (number | null)[] {
  const out: (number | null)[] = [];
  const queue = [root];
  while (queue.length) {
    const n = queue.shift();
    if (!n) {
      out.push(null);
      continue;
    }
    out.push(n.val);
    queue.push(n.left, n.right);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

export function toJs(kind: string | undefined, v: any): any {
  switch (kind) {
    case 'list': return buildList(v);
    case 'tree': return buildTree(v);
    case 'cycle': return buildCycle(v);
    case 'random-list': return buildRandomList(v);
    default: return v;
  }
}
export function fromJs(kind: string | undefined, v: any): any {
  switch (kind) {
    case 'list': return toArray(v);
    case 'tree': return treeToList(v);
    case 'random-list': return randomListToPairs(v);
    case 'tree-inorder': {
      const out: number[] = [];
      const walk = (n: any): void => {
        if (!n) return;
        walk(n.left);
        out.push(n.val);
        walk(n.right);
      };
      walk(v);
      return out;
    }
    default: return v === undefined ? null : v;
  }
}
