# Divide and Conquer — Split, Solve, Combine

> **One-line summary:** Break the problem in half (or into a few smaller parts), solve each recursively, and combine the results. Merge sort, quicksort, binary search, FFT — all D&C.

## 1. What is it? (Plain English)

Three steps, always:
1. **Divide** the problem into smaller sub-problems of the same shape.
2. **Conquer** each sub-problem by solving it recursively.
3. **Combine** the sub-solutions into an answer for the original.

Base case ends the recursion.

The magic: if divide costs O(f(n)) and combine costs O(g(n)), then the total work is often O(n log n) or O(n) depending on the recurrence — much better than the O(n^2) brute force.

## 2. Why does it exist? (The problem it solves)

Certain problems have a natural recursive structure where sub-problems overlap little. In those cases D&C brings the complexity down dramatically — sorting (n^2 -> n log n), closest pair (n^2 -> n log n), matrix multiplication (n^3 -> n^log2(7) via Strassen), FFT (n^2 -> n log n), Karatsuba multiplication (n^2 -> n^1.58).

## 3. How it works (Intuition + master theorem)

**Master theorem** for recurrences of the form `T(n) = a * T(n/b) + O(n^d)`:

- If `d > log_b(a)` -> O(n^d)
- If `d = log_b(a)` -> O(n^d * log n)
- If `d < log_b(a)` -> O(n^(log_b a))

Examples:
- Merge sort: `T(n) = 2 T(n/2) + O(n)` -> case 2 -> O(n log n).
- Binary search: `T(n) = T(n/2) + O(1)` -> case 2 -> O(log n).
- Strassen matrix multiply: `T(n) = 7 T(n/2) + O(n^2)` -> case 3 -> O(n^log2(7)) ~ O(n^2.807).
- Naive matrix multiply divided into 8 subproblems: `T(n) = 8 T(n/2) + O(n^2)` -> O(n^3) — no improvement.

## 4. Core operations & complexity

| Algorithm | Recurrence | Complexity |
|---|---|---|
| Merge sort | T(n) = 2 T(n/2) + O(n) | O(n log n) |
| Quicksort (balanced) | T(n) = 2 T(n/2) + O(n) | O(n log n) |
| Binary search | T(n) = T(n/2) + O(1) | O(log n) |
| Ternary search | T(n) = T(n/3) + O(1) | O(log n) |
| Karatsuba multiplication | T(n) = 3 T(n/2) + O(n) | O(n^1.585) |
| Strassen matrix multiply | T(n) = 7 T(n/2) + O(n^2) | O(n^2.807) |
| Closest pair of points | T(n) = 2 T(n/2) + O(n) | O(n log n) |
| FFT | T(n) = 2 T(n/2) + O(n) | O(n log n) |

## 5. Implementation in JavaScript / TypeScript

Divide-and-conquer implementations you've already seen in this book:
- [Merge sort](../04-sorting-searching/01-sorting.md)
- [Quicksort](../04-sorting-searching/01-sorting.md)
- [Binary search](../04-sorting-searching/02-searching.md)

Here's a classic new one — the maximum-subarray problem via D&C (Kadane's is faster but D&C is instructive):

```typescript
// Maximum subarray via divide and conquer — O(n log n).
export function maxSubarrayDC(a: number[]): number {
  const helper = (lo: number, hi: number): number => {
    if (lo === hi) return a[lo];
    const mid = (lo + hi) >> 1;
    const leftMax = helper(lo, mid);
    const rightMax = helper(mid + 1, hi);
    // Max crossing the midpoint
    let leftSum = -Infinity, s = 0;
    for (let i = mid; i >= lo; i--) { s += a[i]; if (s > leftSum) leftSum = s; }
    let rightSum = -Infinity; s = 0;
    for (let i = mid + 1; i <= hi; i++) { s += a[i]; if (s > rightSum) rightSum = s; }
    return Math.max(leftMax, rightMax, leftSum + rightSum);
  };
  return helper(0, a.length - 1);
}
```

## 6. Pros and Cons

**Pros**
- **Turns brute-force O(n^2) into O(n log n)** for many problems.
- **Naturally parallelizable** — sub-problems are independent.
- **Elegant, recursive code** that matches the mathematical formulation.

**Cons**
- **Overhead of recursion.** For small n, iterative solutions win.
- **Extra memory for merge steps.** Merge sort is O(n) extra memory.
- **Not always faster than iterative alternatives.** Kadane's O(n) beats D&C max-subarray O(n log n).
- **Requires that combine is cheap.** If combining is O(n^2), you gain nothing.

## 7. Where it's used in the real world

- **Every serious sort routine** (merge / quick / intro / Timsort).
- **NumPy / Fortran matmul** — Strassen or later variants.
- **FFT** — signal processing, audio compression (MP3), image compression (JPEG).
- **Video encoders** — motion estimation uses hierarchical (D&C) search.
- **Databases' merge joins.**
- **Distributed systems** — MapReduce is D&C at scale.
- **Fast integer multiplication** in libraries handling arbitrary-precision numbers (GMP, Python's `int`).

## 8. Common variations / related topics

- [Recursion](../00-foundations/03-recursion.md) — the mechanism D&C uses.
- [Dynamic programming](../06-paradigms/02-dynamic-programming.md) — recursion + memoization; solves overlapping-subproblem problems that pure D&C can't.
- **Parallel D&C** — Fork/Join framework in Java, Rayon in Rust.
- **Randomized D&C** — quickselect, randomized quicksort.
- **Cache-oblivious algorithms** — D&C that automatically achieves cache efficiency at any level.

## 9. Interview patterns this unlocks

- **Merge / split** style problems.
- **Count inversions** — merge sort with counter.
- **Median of two sorted arrays** — advanced binary search / D&C.
- **Closest pair of points** — geometry via D&C.
- **Skyline problem** — divide by x-coordinate.

## 10. Curated problems (7)

### 10.1 Merge Sort (implement) — Classic
Foundation of every other D&C sort question.

### 10.2 Count Inversions — Classic (variant of LeetCode 493)
Merge sort with a counter: each cross-pair where left > right contributes to inversion count.

### 10.3 Merge k Sorted Lists — LeetCode 23 — Hard
Divide into pairs, merge each, recurse. O(N log k).

### 10.4 Skyline Problem — LeetCode 218 — Hard
Split buildings in half, recurse, merge two skylines.

### 10.5 Closest Pair of Points — Classic
D&C on x-sorted points; combine considers only points within `d` of the midline.

### 10.6 Median of Two Sorted Arrays — LeetCode 4 — Hard
Binary search on the smaller array's partition; treat as a D&C.

### 10.7 Powerful Integers / pow(x, n) — LeetCode 50 — Medium
`x^n = (x^(n/2))^2` — classic D&C reducing to O(log n).

## 11. Quick-recall cheat sheet

- **Divide + Conquer + Combine.** Base case ends recursion.
- **Master theorem** solves most recurrences: `T(n) = a T(n/b) + O(n^d)`.
- **O(n log n)** is the common outcome (merge sort, quicksort, closest pair, FFT).
- **O(log n)** when only one sub-problem is solved (binary search, powering).
- **D&C shines when subproblems don't overlap.** For overlapping subproblems, use DP (memoized recursion).
- **Parallelizable** naturally — MapReduce, Fork/Join.
- **Iterative alternatives sometimes win** — Kadane's O(n) beats D&C O(n log n) for max subarray.
