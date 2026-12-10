# Tree Traversals — Pre, In, Post, and Level Order

> **One-line summary:** The four ways to visit every node in a tree. Which one you pick depends on what you're computing — order of visits matters.

## 1. What is it? (Plain English)

Given a tree, you want to visit every node exactly once. Because trees branch, you have choices about the order in which children are visited relative to their parent. Four canonical orders cover 99% of cases:

- **Pre-order:** node -> left -> right (visit parent BEFORE children).
- **In-order:** left -> node -> right (BST -> sorted output).
- **Post-order:** left -> right -> node (visit parent AFTER children).
- **Level-order (BFS):** all nodes at depth 0, then all at depth 1, then depth 2, ...

The first three are **DFS** variants; the fourth is **BFS**.

## 2. Why does it exist? (The problem it solves)

- **Pre-order** — cloning a tree, serializing structure, evaluating expressions where the operator comes first (prefix notation).
- **In-order** — extracting sorted order from a BST.
- **Post-order** — deleting a tree (free children before parent), evaluating expressions bottom-up, computing subtree properties (heights, sums).
- **Level-order** — shortest path in an unweighted tree, printing per level, "closest ancestor at level k" problems.

The traversal choice is not aesthetic — it's usually forced by the problem. E.g., serializing a tree with pre-order + null markers gives a unique string; you can't do that with in-order alone.

## 3. How it works (Intuition + example)

![Tree traversal orderings](assets/diagrams/tree-traversals.svg)

Consider:
```
       1
      / \
     2   3
    / \   \
   4   5   6
```

- **Pre-order:** 1, 2, 4, 5, 3, 6
- **In-order:** 4, 2, 5, 1, 3, 6
- **Post-order:** 4, 5, 2, 6, 3, 1
- **Level-order:** 1, 2, 3, 4, 5, 6

All DFS variants use the call stack (implicitly via recursion) or an explicit stack. BFS uses a **queue**.

**Time complexity for all four: O(n).** Each node visited exactly once.
**Space:** DFS uses O(h) (call stack), BFS uses O(w) where w is max width (up to n/2 for a balanced tree's bottom level).

## 4. Core operations & complexity

| Traversal | Time | Space | Uses |
|---|---|---|---|
| Pre-order (recursive) | O(n) | O(h) | Serialize, clone, prefix expression eval. |
| In-order (recursive) | O(n) | O(h) | BST -> sorted; kth smallest. |
| Post-order (recursive) | O(n) | O(h) | Bottom-up computations (height, sum, delete). |
| Level-order (BFS) | O(n) | O(w) | Shortest path, level-by-level output. |
| Morris traversal (in-order) | O(n) | O(1) | When O(1) space is required. |

## 5. Implementation in JavaScript / TypeScript

```typescript
type Tree<T> = { value: T; left: Tree<T> | null; right: Tree<T> | null } | null;

// -- Recursive DFS
export function preOrder<T>(root: Tree<T>, out: T[] = []): T[] {
  if (!root) return out;
  out.push(root.value);
  preOrder(root.left, out);
  preOrder(root.right, out);
  return out;
}

export function inOrder<T>(root: Tree<T>, out: T[] = []): T[] {
  if (!root) return out;
  inOrder(root.left, out);
  out.push(root.value);
  inOrder(root.right, out);
  return out;
}

export function postOrder<T>(root: Tree<T>, out: T[] = []): T[] {
  if (!root) return out;
  postOrder(root.left, out);
  postOrder(root.right, out);
  out.push(root.value);
  return out;
}

// -- Iterative DFS (with an explicit stack — avoids call-stack overflow on huge trees)
export function inOrderIterative<T>(root: Tree<T>): T[] {
  const out: T[] = [];
  const st: NonNullable<Tree<T>>[] = [];
  let cur = root;
  while (cur || st.length) {
    while (cur) { st.push(cur); cur = cur.left; }
    cur = st.pop()!;
    out.push(cur.value);
    cur = cur.right;
  }
  return out;
}

// -- BFS with a queue
export function levelOrder<T>(root: Tree<T>): T[][] {
  const res: T[][] = [];
  if (!root) return res;
  const q: NonNullable<Tree<T>>[] = [root];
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

// -- Morris in-order (O(1) space, temporarily rewires the tree)
export function morrisInOrder<T>(root: Tree<T>): T[] {
  const out: T[] = [];
  let cur = root;
  while (cur) {
    if (!cur.left) {
      out.push(cur.value);
      cur = cur.right;
    } else {
      // Find the in-order predecessor
      let pred = cur.left;
      while (pred.right && pred.right !== cur) pred = pred.right;
      if (!pred.right) {
        pred.right = cur;   // create the thread
        cur = cur.left;
      } else {
        pred.right = null;  // remove the thread
        out.push(cur.value);
        cur = cur.right;
      }
    }
  }
  return out;
}
```

## 6. Pros and Cons

**Pros**
- **Simple, universal.** Every tree problem starts with picking a traversal.
- **Recursive versions are 3-4 lines each.**
- **BFS gives you level-by-level access** — required for problems that need it.

**Cons**
- **Recursive DFS depth = tree height** — overflow risk on deep trees. Use iterative.
- **BFS uses O(w) queue** — for a balanced tree of depth 20, the bottom level has ~1M nodes.
- **Morris is O(1) space but modifies pointers mid-traversal** — not thread-safe, hard to read.

## 7. Where it's used in the real world

- **Every filesystem walker** (`find`, `du`, `rsync`) — DFS.
- **CSS selector matching in browsers** — DFS over DOM.
- **JSX / template rendering** — pre-order DFS.
- **Query optimization** — post-order in cost-based planners (compute child costs first).
- **Copying/cloning objects** — recursive pre-order.
- **Garbage collection mark phase** — DFS or BFS from roots.
- **Chess AI (minimax with alpha-beta pruning)** — DFS.
- **Search engines** — BFS is used for shortest-hop-from-seed URL crawling.
- **React's fiber commit** — tree walk in a specific order.

## 8. Common variations / related topics

- **N-ary tree traversal** — same algorithms, `children[]` instead of `left/right`.
- **Bidirectional BFS** — search from both ends toward the middle; halves the work.
- **Iterative deepening DFS** — DFS with growing depth limits; combines DFS's low memory with BFS's shortest-path guarantee.
- [Graph BFS / DFS](../03-graphs/02-bfs-dfs.md) — same algorithms, needs a `visited` set to handle cycles.

## 9. Interview patterns this unlocks

- **Level-order output / zigzag / right-side view** — BFS variants.
- **Serialize / deserialize** — pre-order with null markers.
- **Compute-then-return DFS** — height, diameter, LCA, max path sum.
- **Iterative in-order over BST** — Kth smallest, next successor.
- **BFS on 2D grid** — flood fill, shortest path in maze, rotting oranges (treat grid as implicit graph).

## 10. Curated problems (10)

### 10.1 Binary Tree Inorder Traversal — LeetCode 94 — Easy
Both recursive and iterative versions above.

### 10.2 Binary Tree Level Order Traversal — LeetCode 102 — Medium
See `levelOrder` above.

### 10.3 Binary Tree Zigzag Level Order — LeetCode 103 — Medium
Alternate left-to-right and right-to-left per level.
```typescript
function zigzag(root: Tree<number>): number[][] {
  const res: number[][] = [];
  if (!root) return res;
  const q: NonNullable<Tree<number>>[] = [root]; let head = 0, lr = true;
  while (head < q.length) {
    const size = q.length - head, level: number[] = [];
    for (let i = 0; i < size; i++) {
      const n = q[head++];
      lr ? level.push(n.value) : level.unshift(n.value);
      if (n.left) q.push(n.left);
      if (n.right) q.push(n.right);
    }
    res.push(level); lr = !lr;
  }
  return res;
}
```

### 10.4 Binary Tree Right Side View — LeetCode 199 — Medium
BFS, record the last node of each level.

### 10.5 Construct Binary Tree from Pre-order and In-order — LeetCode 105 — Medium
Pre-order[0] is root; find it in In-order to split left/right subtrees; recurse.
```typescript
function buildTree(pre: number[], ino: number[]): Tree<number> {
  const indexOf = new Map<number, number>();
  ino.forEach((v, i) => indexOf.set(v, i));
  let p = 0;
  const build = (lo: number, hi: number): Tree<number> => {
    if (lo > hi) return null;
    const rootVal = pre[p++];
    const mid = indexOf.get(rootVal)!;
    const left = build(lo, mid - 1);
    const right = build(mid + 1, hi);
    return { value: rootVal, left, right };
  };
  return build(0, ino.length - 1);
}
```

### 10.6 Populating Next Right Pointers — LeetCode 116 — Medium
BFS to link siblings, or O(1) space using already-linked parent level.

### 10.7 Path Sum II — LeetCode 113 — Medium
All root-to-leaf paths summing to target. DFS with a path stack (backtrack).

### 10.8 Sum Root to Leaf Numbers — LeetCode 129 — Medium
Each path = a number (root's digit is most significant). DFS with running number.

### 10.9 Vertical Order Traversal — LeetCode 314/987 — Medium/Hard
BFS with column offsets; sort per column.

### 10.10 Boundary of Binary Tree — LeetCode 545 — Medium
Left boundary top-to-bottom, then all leaves, then right boundary bottom-to-top. Combines multiple traversals.

## 11. Quick-recall cheat sheet

- **DFS uses stack (implicit via recursion or explicit).** BFS uses a queue.
- **Pre = node-first, In = node-middle, Post = node-last.**
- **In-order on a BST = sorted output.**
- **Post-order for bottom-up computations** (heights, sums, deletion).
- **BFS for level-by-level, shortest path in unweighted tree, or "closest ancestor" problems.**
- **Serialize with pre-order + null markers.** Reconstruct trees from (pre + in) or (post + in) — NOT from (pre + post) alone.
- **Morris = O(1) space in-order, at the cost of temporarily mutating pointers.**
- **Deep trees -> iterative** to avoid call-stack overflow.
