# Prefix Sums & Difference Arrays — O(1) Range Aggregates

> **One-line summary:** Precompute cumulative sums so any range sum takes O(1) instead of O(n). The difference-array trick is the inverse — supports fast range updates.

## 1. What is it? (Plain English)

Given an array, you'll be asked for `sum(l..r)` many times. Naive: sum each time in O(n). With a **prefix-sum** array `P` where `P[i] = a[0] + a[1] + ... + a[i-1]`, the answer becomes `P[r+1] - P[l]` — O(1).

Precomputation: O(n). Query: O(1). If you have Q queries, total is O(n + Q) instead of O(n * Q).

**Difference array** is the flip: instead of fast queries + slow updates, we support fast RANGE updates + slow (one-time-at-the-end) queries. `diff[l] += val; diff[r+1] -= val;` and reconstruct by prefix-summing at the end. Useful when you have Q range updates and only need the final array.

## 2. Why does it exist? (The problem it solves)

Range aggregate queries are everywhere:
- Sum of values in a time window.
- Number of events in a date range.
- Count of characters in a string range.
- Grid regions ("sum of subrectangle").
- Streaming analytics.

Without prefix sums you'd redo work. With prefix sums, the answer is one subtraction.

## 3. How it works (Intuition)

![Prefix sum](assets/diagrams/prefix-sum.svg)

### 1D prefix sum

For `a = [3, 1, 4, 1, 5, 9]`:
```
P[0] = 0
P[1] = 3
P[2] = 4
P[3] = 8
P[4] = 9
P[5] = 14
P[6] = 23
```
`sum(l, r)` (inclusive) = `P[r+1] - P[l]`.

Example: `sum(1, 3) = 1 + 4 + 1 = 6 = P[4] - P[1] = 9 - 3`.

### 2D prefix sum (subrectangle sum)

```
P[r+1][c+1] = P[r][c+1] + P[r+1][c] - P[r][c] + a[r][c]
sum(r1..r2, c1..c2) = P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1]
```

Inclusion-exclusion.

### Difference array (range updates)

Given empty array `a` of length n, to "add +v to `a[l..r]`":
```
diff[l] += v
diff[r+1] -= v
```
After all updates, reconstruct `a[i] = diff[0] + diff[1] + ... + diff[i]` in one pass.

### Prefix XOR / other associative ops

Same trick works for XOR (invertible), min/max — but for min/max the "subtract" doesn't work; use a sparse table or segment tree.

## 4. Core operations & complexity

| Operation | Time | Space |
|---|---|---|
| Build 1D prefix sum | O(n) | O(n) |
| Range sum query | O(1) | O(1) |
| Build 2D prefix sum | O(R * C) | O(R * C) |
| Subrectangle sum query | O(1) | O(1) |
| Difference-array range update | O(1) per update | O(n) |
| Reconstruct after diff updates | O(n) | O(1) |
| Prefix sum + hash map for "subarray sum equals k" | O(n) time, O(n) space | |

## 5. Implementation in JavaScript / TypeScript

```typescript
// 1D prefix sum with O(1) range queries.
export class PrefixSum {
  private p: number[];
  constructor(a: number[]) {
    this.p = new Array(a.length + 1).fill(0);
    for (let i = 0; i < a.length; i++) this.p[i + 1] = this.p[i] + a[i];
  }
  rangeSum(l: number, r: number): number { return this.p[r + 1] - this.p[l]; }
}

// 2D prefix sum with O(1) subrectangle queries.
export class PrefixSum2D {
  private p: number[][];
  constructor(matrix: number[][]) {
    const R = matrix.length, C = R ? matrix[0].length : 0;
    this.p = Array.from({ length: R + 1 }, () => new Array(C + 1).fill(0));
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++)
      this.p[r + 1][c + 1] = this.p[r][c + 1] + this.p[r + 1][c] - this.p[r][c] + matrix[r][c];
  }
  sumRegion(r1: number, c1: number, r2: number, c2: number): number {
    return this.p[r2 + 1][c2 + 1] - this.p[r1][c2 + 1] - this.p[r2 + 1][c1] + this.p[r1][c1];
  }
}

// Difference array — batch range updates in O(1) each.
export class DifferenceArray {
  private diff: number[];
  constructor(n: number) { this.diff = new Array(n + 1).fill(0); }
  rangeAdd(l: number, r: number, v: number): void {
    this.diff[l] += v;
    if (r + 1 < this.diff.length) this.diff[r + 1] -= v;
  }
  build(): number[] {
    const out: number[] = [];
    let running = 0;
    for (let i = 0; i < this.diff.length - 1; i++) { running += this.diff[i]; out.push(running); }
    return out;
  }
}

// Subarray sum equals K — the combo trick with hash map.
export function subarraySum(nums: number[], k: number): number {
  const count = new Map<number, number>([[0, 1]]);
  let sum = 0, res = 0;
  for (const n of nums) {
    sum += n;
    res += count.get(sum - k) ?? 0;
    count.set(sum, (count.get(sum) ?? 0) + 1);
  }
  return res;
}
```

## 6. Pros and Cons

**Pros**
- **O(1) range queries after O(n) preprocessing.**
- **Cache-friendly** — just arrays.
- **Composable** — prefix sums + hash maps + sliding window solve many hard problems.

**Cons**
- **Only works for invertible operations** (sum, xor, count). Not for min/max — use sparse tables or segment trees.
- **Array must be static** (or you rebuild on every update). Dynamic updates need [Fenwick or segment tree](../02-trees/07-segment-trees-and-bit.md).
- **2D grows O(R * C)** in memory.

## 7. Where it's used in the real world

- **Analytics dashboards** — precomputed time-series aggregates.
- **Image processing** — integral image (2D prefix sum); powers Viola-Jones face detection.
- **Video encoders** — cumulative statistics per macroblock.
- **Databases** — some columnar stores precompute running totals for OLAP queries.
- **Games** — heatmap queries.
- **Financial systems** — cumulative return / drawdown computations.

## 8. Common variations / related topics

- **Prefix XOR** — for XOR range queries.
- **Prefix product** (careful with zeros).
- **Prefix count of chars** — for range character queries in strings.
- **Sparse table** — O(1) range min/max after O(n log n) preprocessing; static arrays only.
- **Fenwick tree** — supports dynamic updates too, at O(log n) per op.
- [Segment tree](../02-trees/07-segment-trees-and-bit.md) — general-purpose; supports any associative op with updates.

## 9. Interview patterns this unlocks

- **Range sum queries on static arrays** — 1D or 2D.
- **Subarray sum equals K** — prefix sum + hash map.
- **Contiguous array with equal 0s and 1s** — treat 0 as -1; prefix sum + hash map.
- **Range XOR** — count of subarrays with XOR = target.
- **Range updates via difference array** — Corporate Flight Bookings, Car Pooling.

## 10. Curated problems (10)

### 10.1 Range Sum Query — Immutable — LeetCode 303 — Easy
Direct 1D prefix sum.

### 10.2 Range Sum Query 2D — Immutable — LeetCode 304 — Medium
Direct 2D prefix sum.

### 10.3 Subarray Sum Equals K — LeetCode 560 — Medium
Prefix sum + hash map — classic.

### 10.4 Continuous Subarray Sum — LeetCode 523 — Medium
Prefix sum modulo K + hash map of remainders.

### 10.5 Contiguous Array — LeetCode 525 — Medium
Longest subarray with equal 0s and 1s: treat 0 as -1, prefix sum + hash map.

### 10.6 Number of Nice Subarrays — LeetCode 1248 — Medium
Prefix count of odd numbers + at-most-K trick.

### 10.7 Corporate Flight Bookings — LeetCode 1109 — Medium
Difference array — range updates, one final query.

### 10.8 Car Pooling — LeetCode 1094 — Medium
Difference array on time axis.

### 10.9 Range Addition — LeetCode 370 — Medium
Direct difference-array application.

### 10.10 Product of Array Except Self — LeetCode 238 — Medium
Prefix product from left + suffix product from right.

## 11. Quick-recall cheat sheet

- **Prefix sum: `P[i+1] = P[i] + a[i]`. Range sum `[l, r]` = `P[r+1] - P[l]`.**
- **O(n) build, O(1) query.**
- **2D prefix sum uses inclusion-exclusion.**
- **Difference array** — flip: O(1) range updates, O(n) final build.
- **Prefix sum + hash map** solves "subarray with sum == K", "contiguous with count property".
- **XOR is invertible** — prefix XOR works the same as prefix sum.
- **Min/max are NOT invertible** — use sparse tables or segment trees.
- **Interview move:** any problem asking for "sum over a subarray / subrectangle" screams prefix sum.
