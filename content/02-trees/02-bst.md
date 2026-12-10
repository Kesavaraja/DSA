# Binary Search Trees — Ordered Trees with O(log n) Search

> **One-line summary:** A BST is a binary tree with a rule: for every node, everything in its left subtree is smaller, everything in its right subtree is larger. This ordering turns search into log n — provided the tree stays balanced.

## 1. What is it? (Plain English)

Take a binary tree. Now impose one rule: **at every node, all values in the left subtree are less than the node's value, and all values in the right subtree are greater.** That's a Binary Search Tree.

Because of this rule, searching a BST works like binary search: at each node you compare your target to the current value and either go left or right, halving the remaining tree with each step. Insert and delete work the same way — find the right spot in O(log n) and splice.

**The critical caveat:** the O(log n) claim only holds if the tree is balanced. A BST built by inserting `1, 2, 3, 4, 5` in order becomes a right-only chain — height n, worst case O(n) for everything. Real production code uses **self-balancing BSTs** (AVL, Red-Black) that rebalance after every modification.

## 2. Why does it exist? (The problem it solves)

You need to:
1. Keep a dynamic set of ordered items.
2. Support `insert`, `delete`, `search` in O(log n).
3. Also support **ordered operations** hash tables can't do: successor, predecessor, min, max, range queries, in-order traversal.

Hash tables give you O(1) but only for exact-key lookup. Sorted arrays give you O(log n) search but O(n) insert. A balanced BST gives you O(log n) for everything, including ordered operations.

## 3. How it works (Intuition)

![BST search path](assets/diagrams/bst-search.svg)

Example BST:
```
         50
        /  \
      30    70
      / \   / \
    20  40 60  80
```

**Search 40:** start at 50, 40 < 50 -> go left to 30, 40 > 30 -> go right to 40. Found. 3 steps for 7 nodes.

**Insert 45:** search for 45 (falls between 40 and 50); it becomes the right child of 40.

**Delete a node** — three cases:
1. **Leaf** — just remove it.
2. **One child** — replace node with its only child.
3. **Two children** — find its **in-order successor** (leftmost node of right subtree), copy its value into the node being deleted, then remove the successor (which now has at most one child).

**In-order traversal** of a BST visits nodes in **sorted order**. This is often the point — you get O(n) sorted iteration for free.

## 4. Core operations & complexity

| Operation | Balanced | Unbalanced (worst) | Notes |
|---|---|---|---|
| search | O(log n) | O(n) | |
| insert | O(log n) | O(n) | |
| delete | O(log n) | O(n) | Two-child case is the trickiest. |
| min / max | O(log n) | O(n) | Follow left / right pointers to the end. |
| successor / predecessor | O(log n) | O(n) | |
| in-order traversal | O(n) | O(n) | Returns sorted order. |
| range query [lo, hi] | O(log n + k) | O(n) | k = items in range. |

## 5. Implementation in JavaScript / TypeScript

```typescript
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
      // ignore duplicates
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
    const del = (node: BSTNode<T> | null): BSTNode<T> | null => {
      if (!node) return null;
      const c = this.cmp(value, node.value);
      if (c < 0) node.left = del(node.left);
      else if (c > 0) node.right = del(node.right);
      else {
        // node is the one to delete
        if (!node.left) return node.right;
        if (!node.right) return node.left;
        // two children: replace with in-order successor
        let succ = node.right;
        while (succ.left) succ = succ.left;
        node.value = succ.value;
        node.right = del(node.right); // deletes the successor value
      }
      return node;
    };
    this.root = del(this.root);
  }

  inOrder(): T[] {
    const res: T[] = [];
    const walk = (n: BSTNode<T> | null) => {
      if (!n) return;
      walk(n.left); res.push(n.value); walk(n.right);
    };
    walk(this.root);
    return res;
  }
}
```

## 6. Pros and Cons

**Pros**
- **O(log n) insert / delete / search when balanced.**
- **Ordered.** In-order traversal is sorted; supports predecessor/successor/range queries. Hash tables cannot do these.
- **Straightforward implementation** (compared to red-black or B-trees).

**Cons**
- **Degenerates to O(n) if not balanced.** Sequential inserts of sorted data are catastrophic. Fix: use AVL, Red-Black, Treap, or Skip List — or shuffle input first.
- **Pointer-heavy — cache unfriendly.** For pure key-value workloads, hash tables are faster.
- **Delete is the trickiest part** — three cases and easy to get wrong.
- **JavaScript has no built-in BST.** You import a library or write one.

## 7. Where it's used in the real world

- **In-memory sorted sets** — Java `TreeMap`/`TreeSet`, C++ `std::map`/`std::set`, Python `sortedcontainers.SortedList`. All are balanced BSTs (typically Red-Black).
- **Databases** — Postgres index B-Trees are BST-family; MongoDB uses B-Trees.
- **Interval scheduling** — augmented BSTs (interval trees) find overlapping events in O(log n).
- **Operating systems** — Linux CFS scheduler uses a Red-Black tree of runnable processes keyed by virtual runtime.
- **Autocomplete range queries** — "give me all words between 'ann' and 'apple'" — a BST or [trie](./06-tries.md).
- **Order statistics** — augmented BST answers "give me the kth smallest" in O(log n).

## 8. Common variations / related structures

- [AVL trees, Red-Black trees](./04-balanced-trees.md) — self-balancing BSTs (what production actually uses).
- **Treap** — randomized BST; simpler than RB, expected O(log n).
- **Splay tree** — self-adjusting, moves recently accessed items to the root.
- **Order-statistic tree** — augmented BST with subtree sizes; supports "kth element" in O(log n).
- [Skip list](../08-advanced/01-skip-lists.md) — different structure with the same big-O; Redis uses this instead of a BST for sorted sets.
- **B-Tree / B+ Tree** — high branching factor; disk-friendly (see [B-Trees](./08-b-trees.md)).

## 9. Interview patterns this unlocks

- **Validate BST** — the classic "verify with min/max bounds" recursion.
- **Kth smallest / largest** — in-order traversal with a counter, or Morris traversal (O(1) space).
- **Lowest Common Ancestor in a BST** — trivial with the ordering (walk down until the split point).
- **Range queries** — iterative in-order with pruning.
- **Convert sorted array to balanced BST** — recursive midpoint construction.

## 10. Curated problems (10)

### 10.1 Validate BST — LeetCode 98 — Medium
Check if a tree satisfies the BST property.
**Pitfall:** just comparing `left.value < node.value < right.value` locally is wrong — you must carry min/max bounds down.
```typescript
function isValidBST(root: BSTNode<number> | null): boolean {
  const walk = (n: BSTNode<number> | null, lo: number, hi: number): boolean => {
    if (!n) return true;
    if (n.value <= lo || n.value >= hi) return false;
    return walk(n.left, lo, n.value) && walk(n.right, n.value, hi);
  };
  return walk(root, -Infinity, Infinity);
}
```

### 10.2 Kth Smallest Element in a BST — LeetCode 230 — Medium
In-order traversal, stop at kth.
```typescript
function kthSmallest(root: BSTNode<number> | null, k: number): number {
  const st: BSTNode<number>[] = [];
  let cur = root;
  while (cur || st.length) {
    while (cur) { st.push(cur); cur = cur.left; }
    cur = st.pop()!;
    if (--k === 0) return cur.value;
    cur = cur.right;
  }
  throw new Error("k out of range");
}
```

### 10.3 Lowest Common Ancestor of a BST — LeetCode 235 — Medium
```typescript
function lca(root: BSTNode<number>, p: number, q: number): BSTNode<number> {
  let cur: BSTNode<number> | null = root;
  while (cur) {
    if (p < cur.value && q < cur.value) cur = cur.left;
    else if (p > cur.value && q > cur.value) cur = cur.right;
    else return cur;
  }
  throw new Error("unreachable");
}
```

### 10.4 Convert Sorted Array to BST — LeetCode 108 — Easy
Take midpoint as root; recurse on halves.
```typescript
function sortedArrayToBST(nums: number[]): BSTNode<number> | null {
  const build = (lo: number, hi: number): BSTNode<number> | null => {
    if (lo > hi) return null;
    const mid = (lo + hi) >>> 1;
    return new BSTNode(nums[mid], build(lo, mid - 1), build(mid + 1, hi));
  };
  return build(0, nums.length - 1);
}
```

### 10.5 Insert into a BST — LeetCode 701 — Medium
### 10.6 Delete Node in a BST — LeetCode 450 — Medium
Both covered by the class implementation above.

### 10.7 Recover BST — LeetCode 99 — Medium
Two nodes were swapped; restore. In-order traversal reveals two anomalies; swap them.

### 10.8 Range Sum of BST — LeetCode 938 — Easy
Prune with BST property: skip left if node.value <= lo, skip right if node.value >= hi.

### 10.9 Trim a BST — LeetCode 669 — Medium
Similar pruning approach.

### 10.10 Two Sum IV — Input is a BST — LeetCode 653 — Easy
Two techniques: BFS + hash set (O(n) space), or two-pointer using in-order + reverse-in-order iterators (O(h) space).

## 11. Quick-recall cheat sheet

- **Rule:** left subtree < node < right subtree (recursively).
- **Search / insert / delete** all follow the same descend-by-comparison pattern.
- **In-order traversal = sorted order** — the property that makes BSTs useful.
- **Balanced -> O(log n). Unbalanced (sorted-input) -> O(n).** Real code uses self-balancing variants.
- **Delete-with-two-children** = replace with in-order successor, then delete successor.
- **Validation** requires carrying min/max bounds — local `left.val < node.val < right.val` isn't enough.
- **Choose over hash tables** when you need ordering: sorted iteration, range queries, successor/predecessor, kth-smallest.
