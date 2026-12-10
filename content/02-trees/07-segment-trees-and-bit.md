# Segment Trees & Fenwick (Binary Indexed) Trees — Range Queries in O(log n)

> **One-line summary:** Both structures answer "query some function over an index range" and "update a single element" in O(log n). Segment tree = flexible + heavier. Fenwick tree (BIT) = tiny + fast, but only for invertible ops like sum/xor.

## 1. What is it? (Plain English)

You have an array of numbers. You need to repeatedly:
- Compute `sum(l..r)` (or min, max, gcd, ...) over an index range.
- Update a single element or a range.

Naive: `sum(l..r)` is O(n). Prefix sums make sum O(1) but updates O(n). We need both to be O(log n).

**Segment tree** — a balanced binary tree where each node stores the aggregate of a range. Root covers `[0, n)`. Children split the range in half. Update touches one leaf and its log-n ancestors. Query touches at most 2 * log-n nodes.

**Fenwick tree (Binary Indexed Tree, BIT)** — a much smaller structure specialized for prefix aggregates of invertible operations (sum, xor, but NOT min/max). Uses clever bit tricks on the index instead of an explicit tree. Half the memory of a segment tree, ~2x faster in practice.

## 2. Why does it exist? (The problem it solves)

- Real-time analytics — sum of clicks in the last N minutes, top-K in a window.
- Competitive programming — range sum/min/max under updates.
- Databases — some analytical engines (kd-trees, R-trees) use similar range-decomposition ideas.
- 2D imaging — 2D BIT for "sum of pixels in a rectangle".

Without these, a mix of many queries and many updates on the same array degenerates to O(n) per op.

## 3. How it works (Intuition)

### Segment tree

For array `[1, 3, 5, 7, 9, 11]`:
```
                [0..5] sum=36
              /              \
        [0..2] sum=9      [3..5] sum=27
        /       \          /       \
    [0..1]=4  [2..2]=5  [3..4]=16  [5..5]=11
    /   \                /   \
  [0]=1 [1]=3         [3]=7 [4]=9
```

**Query `sum(1..4)`:** recursively descend; if a node's range is fully inside `[1..4]`, return its stored value; if fully outside, return 0; else recurse into both children.
**Update `arr[2] = 6`:** find the leaf for index 2, update; walk back to root updating each ancestor's aggregate.

Storage: safe to allocate `4 * n` slots.

### Fenwick tree (BIT)

Uses the array itself. Every index `i` maintains the aggregate of a specific power-of-2-length range ending at `i`. To move to the next relevant index during update or query, use `i & -i` (the lowest set bit).

- **`update(i, delta)`:** `while i <= n: bit[i] += delta; i += i & -i`
- **`prefixSum(i)`:** `while i > 0: sum += bit[i]; i -= i & -i`
- **`rangeSum(l, r)` = `prefixSum(r) - prefixSum(l - 1)`**

Two lines of loop per op. Both O(log n). Elegant.

## 4. Core operations & complexity

| Op | Segment tree | Fenwick tree | Notes |
|---|---|---|---|
| Build | O(n) | O(n) | |
| Point update | O(log n) | O(log n) | |
| Range query | O(log n) | O(log n) | Fenwick only handles prefix-style. |
| Range update + point query | O(log n) | O(log n) | With lazy propagation for segtree; delta-BIT for Fenwick. |
| Range update + range query | O(log n) | O(log n) | Segtree with lazy propagation; two-BIT trick for Fenwick. |
| Space | ~4n | n | Fenwick wins. |
| Operations supported | Any associative | Invertible only (sum, xor) | Segtree far more flexible. |

## 5. Implementation in JavaScript / TypeScript

### Fenwick tree (sum)

```typescript
export class FenwickTree {
  private bit: number[];
  private n: number;
  constructor(size: number) { this.n = size; this.bit = new Array(size + 1).fill(0); }

  update(i: number, delta: number): void {          // 1-indexed
    for (++i; i <= this.n; i += i & -i) this.bit[i] += delta;
  }

  private prefix(i: number): number {                // sum of arr[0..i]
    let s = 0;
    for (++i; i > 0; i -= i & -i) s += this.bit[i];
    return s;
  }

  rangeSum(l: number, r: number): number {           // inclusive
    return this.prefix(r) - (l > 0 ? this.prefix(l - 1) : 0);
  }
}
```

### Segment tree (recursive, min/max/sum by parameterizing)

```typescript
export class SegmentTree {
  private tree: number[];
  private n: number;
  constructor(arr: number[], private op: (a: number, b: number) => number, private identity = 0) {
    this.n = arr.length;
    this.tree = new Array(4 * this.n).fill(identity);
    if (this.n) this.build(arr, 1, 0, this.n - 1);
  }

  private build(a: number[], node: number, lo: number, hi: number): void {
    if (lo === hi) { this.tree[node] = a[lo]; return; }
    const mid = (lo + hi) >> 1;
    this.build(a, node * 2, lo, mid);
    this.build(a, node * 2 + 1, mid + 1, hi);
    this.tree[node] = this.op(this.tree[node * 2], this.tree[node * 2 + 1]);
  }

  update(i: number, value: number): void { this.updateRec(1, 0, this.n - 1, i, value); }
  private updateRec(node: number, lo: number, hi: number, i: number, v: number): void {
    if (lo === hi) { this.tree[node] = v; return; }
    const mid = (lo + hi) >> 1;
    if (i <= mid) this.updateRec(node * 2, lo, mid, i, v);
    else this.updateRec(node * 2 + 1, mid + 1, hi, i, v);
    this.tree[node] = this.op(this.tree[node * 2], this.tree[node * 2 + 1]);
  }

  query(l: number, r: number): number { return this.queryRec(1, 0, this.n - 1, l, r); }
  private queryRec(node: number, lo: number, hi: number, l: number, r: number): number {
    if (r < lo || hi < l) return this.identity;
    if (l <= lo && hi <= r) return this.tree[node];
    const mid = (lo + hi) >> 1;
    return this.op(this.queryRec(node * 2, lo, mid, l, r), this.queryRec(node * 2 + 1, mid + 1, hi, l, r));
  }
}
```

## 6. Pros and Cons

**Pros**
- **O(log n) for both queries and updates** on the same array.
- **Segment tree handles any associative op** — sum, min, max, gcd, xor, matrix product.
- **Fenwick tree is tiny, fast, and half the memory.**

**Cons**
- **Segment tree is heavy** — 4n memory, verbose implementation, easy to fenceposts errors.
- **Fenwick tree only works for invertible ops.**
- **Lazy propagation for range updates on segment trees is fiddly** — famous interview stumper.
- **Rarely needed outside competitive programming and specific analytics workloads.**

**When to reach for it:**
- Interviews at competitive-programming-heavy shops (Google, Meta, some quant firms).
- Any real-time analytics / dashboarding backend.
- Ranking/scoring systems that need fast rank + update.

## 7. Where it's used in the real world

- **Range analytics dashboards** — time-windowed aggregates.
- **Databases** — index structures like R-trees / kd-trees share DNA.
- **Game engines** — collision broad-phase with interval trees / segment trees.
- **Image processing** — 2D BIT for rectangular sum queries.
- **Financial systems** — order books, VWAP calculations.
- **Bioinformatics** — range-max queries on suffix arrays.
- **Competitive programming** — ubiquitous.

## 8. Common variations / related structures

- **Segment tree with lazy propagation** — supports range updates in O(log n).
- **Persistent segment tree** — historical versions; used for online offline range problems.
- **2D segment tree / 2D BIT** — for rectangles.
- **Sparse table** — O(1) range min/max query, but no updates. Precompute O(n log n).
- **Merge sort tree** — segment tree storing sorted arrays per node; range k-th smallest.
- **Wavelet tree** — advanced range k-th and range count.

## 9. Interview patterns this unlocks

- **Range sum / min / max queries with updates** — pick BIT for sums, segtree for min/max.
- **Count inversions** — BIT with coordinate compression.
- **Range assignment / range add + range query** — lazy segment tree.
- **Interval scheduling / calendar overlap** — segment tree of counts.
- **Kth-order statistics online** — merge sort tree or wavelet tree.

## 10. Curated problems (7)

### 10.1 Range Sum Query — Mutable — LeetCode 307 — Medium
Classic BIT or segment tree.

### 10.2 Count of Smaller Numbers After Self — LeetCode 315 — Hard
BIT with coordinate compression, iterate right-to-left.

### 10.3 Range Sum Query 2D — Mutable — LeetCode 308 — Hard
2D BIT.

### 10.4 The Skyline Problem — LeetCode 218 — Hard
Segment tree of active heights; or ordered multiset.

### 10.5 Reverse Pairs — LeetCode 493 — Hard
Merge sort or BIT with coordinate compression.

### 10.6 Falling Squares — LeetCode 699 — Hard
Segment tree with lazy propagation.

### 10.7 Longest Increasing Subsequence Count via BIT — variant
BIT indexed by value tracking both count and length.

## 11. Quick-recall cheat sheet

- **Segment tree** — flexible, any associative op, ~4n memory, O(log n) update/query. Lazy propagation for range updates.
- **Fenwick (BIT)** — sum/xor only, `n` memory, O(log n) both ways. `i & -i` is the trick.
- **Pick BIT when you can** (sums, prefix aggregates); pick segtree when you need min/max/gcd or range updates.
- **Both are O(log n).** For static arrays with range-min queries, a sparse table is O(1) query — better.
- **Coordinate compression** turns "values up to 10^9" into "0..n-1" so BIT/segtree indexes work.
- **Interview red flags — reach for these when:** you see phrases like "range sum with updates", "count inversions", "kth-order-online", "meeting rooms IV", "sliding window with complex aggregate".
- **Rarely appear outside competitive programming or interview-heavy shops** — but when they do, alternatives are usually O(n) per op.
