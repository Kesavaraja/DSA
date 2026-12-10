// Reference implementations for the BST chapter.

export class BSTNode<T> {
  constructor(
    public value: T,
    public left: BSTNode<T> | null = null,
    public right: BSTNode<T> | null = null,
  ) {}
}

export class BST<T> {
  private root: BSTNode<T> | null = null;
  private cmp: (a: T, b: T) => number;

  constructor(compare?: (a: T, b: T) => number) {
    this.cmp = compare ?? ((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }

  insert(value: T): void {
    const insertInto = (node: BSTNode<T> | null): BSTNode<T> => {
      if (!node) return new BSTNode(value);
      const c = this.cmp(value, node.value);
      if (c < 0) node.left = insertInto(node.left);
      else if (c > 0) node.right = insertInto(node.right);
      return node;
    };
    this.root = insertInto(this.root);
  }

  contains(value: T): boolean {
    let cur = this.root;
    while (cur) {
      const c = this.cmp(value, cur.value);
      if (c === 0) return true;
      cur = c < 0 ? cur.left : cur.right;
    }
    return false;
  }

  min(): T | undefined {
    let cur = this.root;
    if (!cur) return undefined;
    while (cur.left) cur = cur.left;
    return cur.value;
  }

  max(): T | undefined {
    let cur = this.root;
    if (!cur) return undefined;
    while (cur.right) cur = cur.right;
    return cur.value;
  }

  delete(value: T): void {
    const del = (node: BSTNode<T> | null, v: T): BSTNode<T> | null => {
      if (!node) return null;
      const c = this.cmp(v, node.value);
      if (c < 0) { node.left = del(node.left, v); return node; }
      if (c > 0) { node.right = del(node.right, v); return node; }
      // c === 0: this is the node to delete
      if (!node.left) return node.right;
      if (!node.right) return node.left;
      // two children: replace with in-order successor
      let succ = node.right;
      while (succ.left) succ = succ.left;
      node.value = succ.value;
      node.right = del(node.right, succ.value);
      return node;
    };
    this.root = del(this.root, value);
  }

  inOrder(): T[] {
    const res: T[] = [];
    const walk = (n: BSTNode<T> | null): void => {
      if (!n) return;
      walk(n.left);
      res.push(n.value);
      walk(n.right);
    };
    walk(this.root);
    return res;
  }
}

// Interview problems
export function isValidBST(root: BSTNode<number> | null): boolean {
  const walk = (n: BSTNode<number> | null, lo: number, hi: number): boolean => {
    if (!n) return true;
    if (n.value <= lo || n.value >= hi) return false;
    return walk(n.left, lo, n.value) && walk(n.right, n.value, hi);
  };
  return walk(root, -Infinity, Infinity);
}

export function kthSmallest(root: BSTNode<number> | null, k: number): number {
  const st: BSTNode<number>[] = [];
  let cur = root;
  while (cur || st.length) {
    while (cur) { st.push(cur); cur = cur.left; }
    cur = st.pop() as BSTNode<number>;
    if (--k === 0) return cur.value;
    cur = cur.right;
  }
  throw new Error("k out of range");
}

export function lcaBST(root: BSTNode<number>, p: number, q: number): BSTNode<number> {
  let cur: BSTNode<number> | null = root;
  while (cur) {
    if (p < cur.value && q < cur.value) cur = cur.left;
    else if (p > cur.value && q > cur.value) cur = cur.right;
    else return cur;
  }
  throw new Error("unreachable");
}

export function sortedArrayToBST(nums: number[]): BSTNode<number> | null {
  const build = (lo: number, hi: number): BSTNode<number> | null => {
    if (lo > hi) return null;
    const mid = (lo + hi) >>> 1;
    return new BSTNode(nums[mid], build(lo, mid - 1), build(mid + 1, hi));
  };
  return build(0, nums.length - 1);
}
