# Binary Trees — Hierarchy with Two Children Per Node

> **One-line summary:** A binary tree is a hierarchical structure where each node has up to two children. Trees model everything with a parent-child relationship — file systems, HTML, ASTs, decision trees — and are the foundation for BSTs, heaps, tries, and dozens of other structures.

## 1. What is it? (Plain English)

Imagine a family tree, but each person has at most two direct children. The topmost person is the **root**. Each person is a **node**. Nodes with no children are **leaves**. The number of edges from the root to a node is that node's **depth**; the number of edges from a node to its deepest descendant leaf is its **height**.

Trees are recursive by nature: every subtree is itself a tree.

Key vocabulary:
- **Root** — the top node.
- **Child / parent / sibling** — obvious meanings.
- **Leaf** — node with zero children.
- **Depth** — root has depth 0; each level down adds 1.
- **Height** — leaves have height 0; height of a node is `1 + max(height(left), height(right))`.
- **Balanced tree** — height is O(log n).
- **Unbalanced / skewed** — height can be O(n); degenerates into a linked list.

## 2. Why does it exist? (The problem it solves)

Hierarchy is everywhere. File systems, DOM trees, HTML, JSON, ASTs, class inheritance, org charts, decision trees, game states. Trees give us:
- A natural way to represent parent-child relationships.
- Recursive algorithms that map 1-to-1 onto the data.
- With the right constraints (BST, balanced, heap), **O(log n)** search / insert / delete on n items — dramatically better than O(n) linear scans, only slightly worse than O(1) hash lookup, and unlike hash tables, ordered.

## 3. How it works (Intuition)

![Sample binary tree](assets/diagrams/binary-tree.svg)

**Node structure:**
```typescript
class TreeNode<T> {
  value: T;
  left: TreeNode<T> | null;
  right: TreeNode<T> | null;
}
```

**Example tree:**
```
          1
         / \
        2   3
       / \   \
      4   5   6
```
Root = 1. Node 2's children are 4 and 5. Node 3 has only a right child (6). Leaves = 4, 5, 6.

**Complete vs. full vs. perfect:**
- **Full** — every node has 0 or 2 children (no "only child" nodes).
- **Complete** — every level filled except possibly the last, which fills left-to-right. This is what heaps use.
- **Perfect** — every internal node has 2 children AND every leaf is at the same depth. Has exactly `2^h - 1` nodes.

**Balanced vs. unbalanced** matters enormously — an unbalanced binary tree of n nodes can have height n (a linked list), turning "O(log n)" operations into O(n). Self-balancing variants (AVL, Red-Black) rearrange after every insert/delete to guarantee O(log n) height. Covered in [Balanced Trees](./04-balanced-trees.md).

## 4. Core operations & complexity

For a general binary tree (no ordering constraint), all lookups are O(n) worst case — you have to check every node. The magic happens when we add structure ([BSTs](./02-bst.md), [heaps](./05-heaps-priority-queues.md), [tries](./06-tries.md)).

| Operation | Time | Space | Notes |
|---|---|---|---|
| Traverse (DFS/BFS) | O(n) | O(h) recursion, O(w) BFS | h = height, w = max width. |
| Search for value | O(n) | O(h) | No ordering to guide search. |
| Insert (arbitrary spot) | O(n) or O(1) | O(1) | Depends on where you insert. |
| Delete a node | O(n) to find + O(1) rewire | O(h) | |
| Compute height | O(n) | O(h) | |
| Serialize / deserialize | O(n) | O(n) | |

## 5. Implementation in JavaScript / TypeScript

```typescript
export class TreeNode<T> {
  constructor(
    public value: T,
    public left: TreeNode<T> | null = null,
    public right: TreeNode<T> | null = null,
  ) {}
}

// Build the example tree above.
export function sampleTree(): TreeNode<number> {
  const n4 = new TreeNode(4);
  const n5 = new TreeNode(5);
  const n6 = new TreeNode(6);
  const n2 = new TreeNode(2, n4, n5);
  const n3 = new TreeNode(3, null, n6);
  return new TreeNode(1, n2, n3);
}

// Height (max depth from this node to any leaf).
export function height<T>(node: TreeNode<T> | null): number {
  if (!node) return -1;                       // convention: null has height -1, so leaf has height 0
  return 1 + Math.max(height(node.left), height(node.right));
}

// Node count.
export function size<T>(node: TreeNode<T> | null): number {
  if (!node) return 0;
  return 1 + size(node.left) + size(node.right);
}

// Check if a value exists somewhere.
export function contains<T>(node: TreeNode<T> | null, target: T): boolean {
  if (!node) return false;
  if (node.value === target) return true;
  return contains(node.left, target) || contains(node.right, target);
}
```

## 6. Pros and Cons

**Pros**
- **Natural fit for hierarchical data.**
- **Enable O(log n) operations** when combined with ordering (BST) or balancing (AVL, RB).
- **Recursive algorithms are short and clear** — often 5–10 lines for a full traversal.
- **Composable.** Every subtree is a tree; solutions naturally recurse.

**Cons**
- **A plain unbalanced binary tree is essentially a linked list in the worst case** — O(n) height.
- **Pointer chasing = cache misses.** Arrays and heap-in-array structures win in cache-heavy loops.
- **Serialization is nontrivial** compared to arrays — you must encode structure, not just values.
- **Recursion depth can blow the stack** on very deep trees (e.g., 10^6 nodes) — use iterative traversal or explicit stacks.

## 7. Where it's used in the real world

- **File systems** — every directory is a node; files are leaves.
- **DOM** — HTML is a tree; browsers walk the DOM to render pages.
- **Abstract Syntax Trees (ASTs)** — every compiler, linter, formatter, transpiler.
- **JSON / XML documents** — trees of objects and arrays.
- **Expression trees** — how calculators and query engines represent formulas.
- **Decision trees** in ML — random forests are ensembles of decision trees.
- **Game AI** — minimax over game-state trees for chess, checkers, Go.
- **Router tables** — many use binary tries for CIDR prefix matching.
- **Databases** — B+ Trees for indexes ([B-Trees](./08-b-trees.md)).
- **UI component trees** — React, Vue, Angular internally maintain trees; React's reconciler diffs them.

## 8. Common variations / related structures

- [Binary Search Tree (BST)](./02-bst.md) — left < node < right; ordered.
- [AVL, Red-Black trees](./04-balanced-trees.md) — self-balancing BSTs.
- [Heap](./05-heaps-priority-queues.md) — complete binary tree with heap property.
- [Trie](./06-tries.md) — n-ary tree for string prefixes.
- [Segment tree / Fenwick tree](./07-segment-trees-and-bit.md) — range-query trees.
- [B-Tree / B+ Tree](./08-b-trees.md) — high-branching trees for disk-friendly indexes.
- **N-ary tree** — each node can have any number of children.

## 9. Interview patterns this unlocks

- **Tree DFS** (pre / in / post order) — see [Traversals](./03-traversals.md).
- **Tree BFS** (level order) — with a queue.
- **Divide-and-conquer on trees** — solve left subtree, right subtree, combine.
- **DFS with return value** — max depth, diameter, LCA, balanced check.
- **Serialization** — encode/decode trees to strings.

## 10. Curated problems (10)

### 10.1 Maximum Depth of Binary Tree — LeetCode 104 — Easy
```typescript
function maxDepth(root: TreeNode<any> | null): number {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}
```
**Complexity:** O(n).

### 10.2 Same Tree — LeetCode 100 — Easy
```typescript
function isSameTree(a: TreeNode<any> | null, b: TreeNode<any> | null): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.value === b.value && isSameTree(a.left, b.left) && isSameTree(a.right, b.right);
}
```

### 10.3 Invert Binary Tree — LeetCode 226 — Easy
```typescript
function invertTree(root: TreeNode<any> | null): TreeNode<any> | null {
  if (!root) return null;
  [root.left, root.right] = [invertTree(root.right), invertTree(root.left)];
  return root;
}
```

### 10.4 Symmetric Tree — LeetCode 101 — Easy
Check if tree is a mirror of itself.
```typescript
function isSymmetric(root: TreeNode<any> | null): boolean {
  const mirror = (a: TreeNode<any> | null, b: TreeNode<any> | null): boolean => {
    if (!a && !b) return true;
    if (!a || !b) return false;
    return a.value === b.value && mirror(a.left, b.right) && mirror(a.right, b.left);
  };
  return mirror(root?.left ?? null, root?.right ?? null);
}
```

### 10.5 Diameter of Binary Tree — LeetCode 543 — Easy
Longest path between any two nodes (edges).
**Approach:** at each node, diameter through it = leftHeight + rightHeight. Track global max while computing height.
```typescript
function diameterOfBinaryTree(root: TreeNode<any> | null): number {
  let best = 0;
  const depth = (n: TreeNode<any> | null): number => {
    if (!n) return 0;
    const L = depth(n.left), R = depth(n.right);
    if (L + R > best) best = L + R;
    return 1 + Math.max(L, R);
  };
  depth(root);
  return best;
}
```

### 10.6 Balanced Binary Tree — LeetCode 110 — Easy
Return true if for every node, left/right heights differ by at most 1.
**Approach:** post-order — return -1 if unbalanced, else return height.

### 10.7 Path Sum — LeetCode 112 — Easy
Any root-to-leaf path sums to `targetSum`?
```typescript
function hasPathSum(root: TreeNode<number> | null, targetSum: number): boolean {
  if (!root) return false;
  if (!root.left && !root.right) return root.value === targetSum;
  const remain = targetSum - root.value;
  return hasPathSum(root.left, remain) || hasPathSum(root.right, remain);
}
```

### 10.8 Lowest Common Ancestor of Binary Tree — LeetCode 236 — Medium
```typescript
function lowestCommonAncestor(
  root: TreeNode<number> | null, p: TreeNode<number>, q: TreeNode<number>
): TreeNode<number> | null {
  if (!root || root === p || root === q) return root;
  const L = lowestCommonAncestor(root.left, p, q);
  const R = lowestCommonAncestor(root.right, p, q);
  return L && R ? root : (L ?? R);
}
```

### 10.9 Serialize and Deserialize Binary Tree — LeetCode 297 — Hard
Pre-order with null markers.
```typescript
function serialize(root: TreeNode<number> | null): string {
  const out: string[] = [];
  const dfs = (n: TreeNode<number> | null) => {
    if (!n) { out.push("#"); return; }
    out.push(String(n.value)); dfs(n.left); dfs(n.right);
  };
  dfs(root);
  return out.join(",");
}
function deserialize(s: string): TreeNode<number> | null {
  const tokens = s.split(",");
  let i = 0;
  const build = (): TreeNode<number> | null => {
    const t = tokens[i++];
    if (t === "#") return null;
    const node = new TreeNode<number>(Number(t));
    node.left = build(); node.right = build();
    return node;
  };
  return build();
}
```

### 10.10 Binary Tree Maximum Path Sum — LeetCode 124 — Hard
Highest-sum path between any two nodes.
**Approach:** at each node, path-through = node + max(0, leftGain) + max(0, rightGain); track global max; return node + best single side.

## 11. Quick-recall cheat sheet

- **Node = value + left + right.** Every subtree is itself a tree; recurse.
- **Height = O(log n) if balanced, O(n) if skewed.** All complexity claims implicitly assume balanced.
- **Traversals: pre / in / post order (DFS)**, and **level order (BFS)**. See [Traversals](./03-traversals.md).
- **Two-return-value pattern** — `dfs(node)` returns something (usually height) while updating a global answer. Powers diameter, max path sum, LCA-variants.
- **Recursion is natural; iteration needs an explicit stack.** Stack depth ~= tree height — beware very deep trees.
- **A plain binary tree offers no O(log n) guarantees.** You need ordering (BST) or balancing (AVL/RB) for that.
