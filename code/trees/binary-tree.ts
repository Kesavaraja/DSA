// Reference implementations for the Binary Trees + Traversals chapters.

export class TreeNode<T> {
  constructor(
    public value: T,
    public left: TreeNode<T> | null = null,
    public right: TreeNode<T> | null = null,
  ) {}
}

export function sampleTree(): TreeNode<number> {
  const n4 = new TreeNode(4);
  const n5 = new TreeNode(5);
  const n6 = new TreeNode(6);
  const n2 = new TreeNode(2, n4, n5);
  const n3 = new TreeNode(3, null, n6);
  return new TreeNode(1, n2, n3);
}

export function height<T>(node: TreeNode<T> | null): number {
  if (!node) return -1;
  return 1 + Math.max(height(node.left), height(node.right));
}

export function size<T>(node: TreeNode<T> | null): number {
  if (!node) return 0;
  return 1 + size(node.left) + size(node.right);
}

// Traversals
export function preOrder<T>(root: TreeNode<T> | null, out: T[] = []): T[] {
  if (!root) return out;
  out.push(root.value);
  preOrder(root.left, out);
  preOrder(root.right, out);
  return out;
}

export function inOrder<T>(root: TreeNode<T> | null, out: T[] = []): T[] {
  if (!root) return out;
  inOrder(root.left, out);
  out.push(root.value);
  inOrder(root.right, out);
  return out;
}

export function postOrder<T>(root: TreeNode<T> | null, out: T[] = []): T[] {
  if (!root) return out;
  postOrder(root.left, out);
  postOrder(root.right, out);
  out.push(root.value);
  return out;
}

export function inOrderIterative<T>(root: TreeNode<T> | null): T[] {
  const out: T[] = [];
  const st: TreeNode<T>[] = [];
  let cur = root;
  while (cur || st.length) {
    while (cur) { st.push(cur); cur = cur.left; }
    cur = st.pop() as TreeNode<T>;
    out.push(cur.value);
    cur = cur.right;
  }
  return out;
}

export function levelOrder<T>(root: TreeNode<T> | null): T[][] {
  const res: T[][] = [];
  if (!root) return res;
  const q: TreeNode<T>[] = [root];
  let head = 0;
  while (head < q.length) {
    const size = q.length - head;
    const level: T[] = [];
    for (let i = 0; i < size; i++) {
      const n = q[head++];
      level.push(n.value);
      if (n.left) q.push(n.left);
      if (n.right) q.push(n.right);
    }
    res.push(level);
  }
  return res;
}

// Interview problems
export function maxDepth<T>(root: TreeNode<T> | null): number {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}

export function isSameTree<T>(a: TreeNode<T> | null, b: TreeNode<T> | null): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.value === b.value && isSameTree(a.left, b.left) && isSameTree(a.right, b.right);
}

export function invertTree<T>(root: TreeNode<T> | null): TreeNode<T> | null {
  if (!root) return null;
  const l = invertTree(root.right);
  const r = invertTree(root.left);
  root.left = l;
  root.right = r;
  return root;
}

export function isSymmetric<T>(root: TreeNode<T> | null): boolean {
  const mirror = (a: TreeNode<T> | null, b: TreeNode<T> | null): boolean => {
    if (!a && !b) return true;
    if (!a || !b) return false;
    return a.value === b.value && mirror(a.left, b.right) && mirror(a.right, b.left);
  };
  return mirror(root?.left ?? null, root?.right ?? null);
}

export function diameterOfBinaryTree<T>(root: TreeNode<T> | null): number {
  let best = 0;
  const depth = (n: TreeNode<T> | null): number => {
    if (!n) return 0;
    const L = depth(n.left);
    const R = depth(n.right);
    if (L + R > best) best = L + R;
    return 1 + Math.max(L, R);
  };
  depth(root);
  return best;
}

export function hasPathSum(root: TreeNode<number> | null, targetSum: number): boolean {
  if (!root) return false;
  if (!root.left && !root.right) return root.value === targetSum;
  const remain = targetSum - root.value;
  return hasPathSum(root.left, remain) || hasPathSum(root.right, remain);
}

export function serialize(root: TreeNode<number> | null): string {
  const out: string[] = [];
  const dfs = (n: TreeNode<number> | null): void => {
    if (!n) { out.push("#"); return; }
    out.push(String(n.value));
    dfs(n.left);
    dfs(n.right);
  };
  dfs(root);
  return out.join(",");
}

export function deserialize(s: string): TreeNode<number> | null {
  const tokens = s.split(",");
  let i = 0;
  const build = (): TreeNode<number> | null => {
    const t = tokens[i++];
    if (t === "#") return null;
    const node = new TreeNode<number>(Number(t));
    node.left = build();
    node.right = build();
    return node;
  };
  return build();
}
