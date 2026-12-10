# Balanced Trees — AVL, Red-Black, and the Guarantee of O(log n)

> **One-line summary:** Self-balancing BSTs rearrange themselves after every insert/delete to keep height ~= log n. AVL is stricter (faster reads), Red-Black is looser (faster writes). Every production sorted-map you've ever used is one of these.

## 1. What is it? (Plain English)

A plain BST can degenerate into a linked list — insert `1, 2, 3, 4, 5` and you get a right-only chain of height 5, killing all your O(log n) promises. A **self-balancing BST** watches its own shape and rebalances after every insert/delete via **rotations** — tiny local pointer surgeries that preserve the BST property while shrinking the height.

Two dominant flavors in the wild:

- **AVL tree** — the strict one. After every op, for every node, `|height(left) - height(right)| <= 1`. Rebalances aggressively; result: shorter tree, faster searches.
- **Red-Black tree** — the pragmatic one. Nodes colored red/black; rules ensure the longest path is at most twice the shortest. Fewer rotations per op; result: slightly taller tree but much faster inserts/deletes. This is what `std::map`, `TreeMap`, Linux CFS scheduler, and epoll use.

Both give you **O(log n) worst case** for search, insert, and delete.

## 2. Why does it exist? (The problem it solves)

Software needs a data structure with **guaranteed** logarithmic behavior on:
- insert
- delete
- search
- min / max
- successor / predecessor
- in-order iteration (sorted output)
- range queries

Hash tables give O(1) but no ordering. Sorted arrays give O(log n) search but O(n) insert. Plain BSTs are fast on average but explode on adversarial input. Balanced BSTs are the only structure that satisfies all constraints simultaneously.

## 3. How it works (Intuition)

![AVL right rotation](assets/diagrams/avl-rotation.svg)

### Rotations — the atomic rebalancing op

Given:
```
   x
  / \
 A   y
    / \
   B   C
```

A **left rotation on x** produces:
```
     y
    / \
   x   C
  / \
 A   B
```

The BST property is preserved (all of A < x < B < y < C). The tree got shorter on the right side.

Right rotation is the mirror.

Rebalancing an insertion involves at most one or two rotations — O(1) local work. That's the whole trick: an operation stays O(log n) because we walk the log-n path back to root, rotating at most twice along the way.

### AVL trees

Every node stores its subtree height. After insert/delete, walk back up; if any node's balance factor (`height(left) - height(right)`) is outside `{-1, 0, 1}`, rotate. Four cases: LL, LR, RR, RL (based on where the imbalance came from).

### Red-Black trees

Every node is colored red or black. Rules:
1. Root is black.
2. Red nodes have black children.
3. Every root-to-leaf path passes through the same number of black nodes (black-height).

These rules imply the longest path is at most twice the shortest, so height <= 2 * log(n+1). Insert/delete may violate the rules; fix via a mix of recoloring and rotations. More complex to implement than AVL but does fewer rotations on average, favoring write-heavy workloads.

## 4. Core operations & complexity

| Operation | AVL | Red-Black | Notes |
|---|---|---|---|
| search | O(log n) | O(log n) | AVL slightly faster (shorter tree). |
| insert | O(log n) | O(log n) | RB does fewer rotations. |
| delete | O(log n) | O(log n) | RB does fewer rotations. |
| in-order iterate | O(n) | O(n) | |
| min / max | O(log n) | O(log n) | |
| successor / predecessor | O(log n) | O(log n) | |
| range query | O(log n + k) | O(log n + k) | k = items in range. |
| space | O(n) | O(n) | RB stores 1 extra bit per node (color). AVL stores an int (height / balance factor). |

## 5. Implementation in JavaScript / TypeScript

Full AVL trees are ~150 lines with delete; Red-Black is ~250. For interviews you almost never need to code the rotations from scratch — you need to know they exist, understand the guarantees, and reach for a library. Here's a minimal insertion-only AVL to show the mechanics:

```typescript
class AVLNode {
  constructor(
    public value: number,
    public left: AVLNode | null = null,
    public right: AVLNode | null = null,
    public height: number = 1,
  ) {}
}

const h = (n: AVLNode | null): number => (n ? n.height : 0);
const bf = (n: AVLNode): number => h(n.left) - h(n.right);
const update = (n: AVLNode): void => { n.height = 1 + Math.max(h(n.left), h(n.right)); };

function rotateRight(y: AVLNode): AVLNode {
  const x = y.left!, T2 = x.right;
  x.right = y; y.left = T2;
  update(y); update(x);
  return x;
}
function rotateLeft(x: AVLNode): AVLNode {
  const y = x.right!, T2 = y.left;
  y.left = x; x.right = T2;
  update(x); update(y);
  return y;
}

export function avlInsert(root: AVLNode | null, value: number): AVLNode {
  if (!root) return new AVLNode(value);
  if (value < root.value) root.left = avlInsert(root.left, value);
  else if (value > root.value) root.right = avlInsert(root.right, value);
  else return root;

  update(root);
  const b = bf(root);
  // LL
  if (b > 1 && value < root.left!.value) return rotateRight(root);
  // RR
  if (b < -1 && value > root.right!.value) return rotateLeft(root);
  // LR
  if (b > 1 && value > root.left!.value) { root.left = rotateLeft(root.left!); return rotateRight(root); }
  // RL
  if (b < -1 && value < root.right!.value) { root.right = rotateRight(root.right!); return rotateLeft(root); }
  return root;
}
```

In real code use a library — `sorted-btree`, `functional-red-black-tree`, or Immutable.js's `OrderedMap`.

## 6. Pros and Cons

**Pros**
- **Guaranteed O(log n)** for the full suite of ordered operations.
- **Sorted iteration for free** — O(n).
- **Predictable latency** — no worst-case O(n) surprises like a plain BST or a bad hash table.
- **The bedrock of every language's sorted-map.**

**Cons**
- **Complex to implement.** Rotations, color rules, delete cases (Red-Black delete is famously fiddly). Not fun to write in an interview.
- **Higher constant factors** than hash tables. If you don't need ordering, a hash table is faster.
- **Pointer-heavy** — cache-unfriendly compared to arrays.
- **Not thread-safe** without additional locking (concurrent variants exist but are much harder).

**When to reach for one:**
- You need ordered operations (successor, predecessor, range, kth).
- Worst-case latency matters (adversarial or unknown input distribution).
- You want a persistent (immutable) map — persistent RB-trees exist (Clojure, Scala, Immutable.js).

## 7. Where it's used in the real world

- **`std::map` / `std::set` (C++), Java `TreeMap` / `TreeSet`, .NET `SortedDictionary`** — Red-Black tree.
- **Linux CFS (Completely Fair Scheduler)** — RB tree keyed by process vruntime.
- **Linux epoll / kernel data structures** — RB trees galore.
- **Immutable.js, Clojure, Scala** — persistent (path-copying) RB trees for immutable sorted maps.
- **PostgreSQL indexes for `<>` and range predicates** — B-Trees (higher-arity relative).
- **Nginx timers** — RB tree keyed by expiration.

## 8. Common variations / related structures

- **AA tree** — simpler RB variant, easier to code.
- **Treap** — randomized BST; expected O(log n); much simpler code.
- **Splay tree** — self-adjusting; moves accessed items toward root; amortized O(log n).
- **Weight-balanced tree** — balance by subtree size instead of height.
- [Skip list](../08-advanced/01-skip-lists.md) — probabilistic alternative with the same big-O; Redis uses this over RB for sorted sets.
- **B-Tree / B+ Tree** — high-arity balanced tree for disk-friendly indexes.
- **2-3 tree, 2-3-4 tree** — precursors of RB tree.

## 9. Interview patterns this unlocks

You rarely code a balanced tree in an interview, but you should:
1. **Name-drop them** when the problem asks for a sorted map / ordered operations with worst-case guarantees. Interviewers want to hear "AVL or Red-Black would give O(log n)".
2. **Use them as a black box** — Java's `TreeMap`, JS via a library — when a problem screams for sorted ordering.
3. **Understand the tradeoffs** — hash map vs. sorted map — for design questions.

## 10. Curated problems (5)

The problems here mostly exercise conceptual understanding rather than requiring you to write a balanced tree from scratch.

### 10.1 Design a Data Structure with Insert/Delete/GetRandom in O(1) — LeetCode 380
Not a BST question — but a good chance to explain why we DIDN'T use a BST (BST would be O(log n) — hash + array is O(1)).

### 10.2 Sliding Window Median — LeetCode 480 — Hard
Two heaps or a balanced BST tracking the current window; get median in O(1) (heaps) or O(log n) (BST) with O(log n) update.

### 10.3 Count of Range Sum — LeetCode 327 — Hard
Balanced BST of prefix sums, or Fenwick tree.

### 10.4 My Calendar II / III — LeetCode 731 / 732 — Medium/Hard
Interval trees (augmented balanced BSTs) or segment trees answer overlap counts.

### 10.5 Data Stream as Disjoint Intervals — LeetCode 352 — Hard
Balanced BST keyed by interval start; merge neighbors on insert.

## 11. Quick-recall cheat sheet

- **AVL** = strict (|balance| <= 1), shorter tree, faster reads, more rotations on writes.
- **Red-Black** = looser (path <= 2x shortest), taller tree, fewer rotations, faster writes.
- **Both guarantee O(log n)** for search / insert / delete / min / max / successor / predecessor / range.
- **Rotations preserve BST property** and are the building block of all rebalancing.
- **What real code uses:** `std::map`, Java `TreeMap`, Linux CFS = Red-Black. `sorted-btree` in JS = B+ Tree (related family).
- **When to pick:** you need ordered operations with worst-case guarantees, or you need a persistent immutable sorted map.
- **Don't write one in an interview unless asked** — name-drop, explain the tradeoff, and use a library.
