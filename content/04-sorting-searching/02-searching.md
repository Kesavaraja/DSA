# Searching — Linear, Binary, and Binary-Search-on-Answer

> **One-line summary:** Linear search is O(n); binary search is O(log n) on sorted data; **binary-search-on-answer** is the interview superpower — reformulate a problem as "find the smallest / largest X for which some condition is true" and binary-search over X.

## 1. What is it? (Plain English)

Three tiers:

- **Linear search** — walk from index 0 checking each element. Works on anything. O(n).
- **Binary search** — array must be sorted. Repeatedly halve the search range. O(log n).
- **Binary search on answer** — the array isn't the thing you binary-search. You binary-search over the *answer space* (e.g., "smallest capacity that lets you finish in D days"). Requires the answer space to be **monotonic** with respect to the feasibility predicate.

## 2. Why does it exist? (The problem it solves)

Half of the interview problems tagged "medium" or "hard" reduce to one of:
- Binary search on a sorted array (or a "logically sorted" structure like a BST).
- Binary search on the answer (Aggressive Cows, Split Array Largest Sum, Koko Eating Bananas, Median of Two Sorted Arrays).

Knowing binary search cold — including all the boundary-condition edge cases — is essential.

## 3. How it works (Intuition)

### Linear search
```typescript
for (let i = 0; i < arr.length; i++) if (arr[i] === target) return i;
return -1;
```

### Binary search (classic)
```
lo = 0, hi = n - 1
while lo <= hi:
  mid = (lo + hi) / 2
  if arr[mid] == target: return mid
  if arr[mid] < target: lo = mid + 1
  else: hi = mid - 1
return -1
```

**The catch:** off-by-one bugs are famous. Templates like the ones below reduce mistakes.

### Binary search on answer — the meta-pattern

Given: a predicate `feasible(x)` that is **monotonic** — false for x < some threshold, true for x >= it (or vice versa). Task: find the threshold.

```
lo = min possible answer
hi = max possible answer
while lo < hi:
  mid = (lo + hi) / 2
  if feasible(mid): hi = mid
  else: lo = mid + 1
return lo
```

Example: "Ship packages in D days; min ship capacity?" The predicate `canShipWithCapacity(c)` is monotonic — bigger capacity always makes it easier. Binary search over `c`. Predicate check is O(n); overall O(n log(sum_of_weights)).

## 4. Core operations & complexity

| Task | Time | Space | Notes |
|---|---|---|---|
| Linear search | O(n) | O(1) | Works on any collection. |
| Binary search on sorted array | O(log n) | O(1) | Requires random access and sortedness. |
| Binary search on BST | O(log n) balanced, O(n) worst | O(1) iterative | |
| Binary search on answer | O(log(range) * predicate cost) | O(1) | The reformulation is the hard part. |
| Ternary search (unimodal function) | O(log n) | O(1) | For extrema of a peak-shaped function. |
| Exponential search | O(log n) | O(1) | Unbounded / infinite arrays. |
| Interpolation search | O(log log n) avg on uniform, O(n) worst | O(1) | Uniformly distributed keys only. |

## 5. Implementation in JavaScript / TypeScript

```typescript
// Classic binary search: is target in the sorted array?
export function binarySearch(a: number[], target: number): number {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (a[mid] === target) return mid;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

// Lower bound: first index i with a[i] >= target.
export function lowerBound(a: number[], target: number): number {
  let lo = 0, hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo; // could be a.length (target > all)
}

// Upper bound: first index i with a[i] > target.
export function upperBound(a: number[], target: number): number {
  let lo = 0, hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (a[mid] <= target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

// Binary search on answer — the reusable skeleton.
export function bsOnAnswer(
  minX: number, maxX: number, feasible: (x: number) => boolean
): number {
  let lo = minX, hi = maxX;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (feasible(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
```

## 6. Pros and Cons

**Pros of binary search**
- **O(log n) is exponentially better than O(n)** for large arrays. 30 steps on a billion-element array.
- **Constant space.**
- **Powers a huge class of "find the smallest / largest X such that Y" problems** via the on-answer technique.

**Cons**
- **Requires sorted / monotonic structure.** If you have to sort first, you're back to O(n log n).
- **Off-by-one errors are legion.** Use lower_bound / upper_bound templates.
- **Not cache-friendly** on huge arrays — jumps around memory. Locality-friendly variants (Eytzinger layout) exist but are exotic.

## 7. Where it's used in the real world

- **Database B-Tree lookups** — binary search inside each node.
- **Compilers** — symbol table lookups (often hash, but binary search over sorted arrays too).
- **Version-control blame / bisect** — `git bisect` is binary search over commits.
- **Rate limiters and quota systems** — binary search over sorted timestamps.
- **Load balancing** — pick the least-loaded server via binary search on cumulative load.
- **Hyperparameter tuning** — bisection method.
- **Numerical root finding** — bisection (analog of binary search on real numbers).
- **Autocomplete backends** — binary search over sorted suggestion lists.

## 8. Common variations / related topics

- **Ternary search** — for functions with one peak (unimodal). Split into thirds instead of halves.
- **Golden-section search** — like ternary, but with fewer function evaluations. Numerical optimization.
- **Exponential (galloping) search** — for unbounded / infinite arrays; double the range until you overshoot, then binary search.
- **Interpolation search** — uses value distribution to guess mid; O(log log n) on uniform keys.
- **Fractional cascading** — advanced technique for repeated searches across multiple sorted structures.

## 9. Interview patterns this unlocks

- **Search in a rotated sorted array** — modified binary search.
- **Find peak / valley** — binary search using slope.
- **Search a 2D matrix (sorted rows/columns)** — treat as 1D or two binary searches.
- **Binary search on answer** — Koko eats bananas, capacity to ship, split array largest sum, minimize max distance to gas station.
- **Median of two sorted arrays** — advanced binary search (O(log(min(n, m)))).
- **First bad version / API-limited search** — the pattern the whole family is named after.

## 10. Curated problems (10)

### 10.1 Binary Search — LeetCode 704 — Easy
Vanilla binary search.

### 10.2 Search in Rotated Sorted Array — LeetCode 33 — Medium
Two-step: figure out which half is sorted, decide where target could be, recurse.
```typescript
function search(nums: number[], target: number): number {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}
```

### 10.3 Find Peak Element — LeetCode 162 — Medium
Binary search using the slope direction.

### 10.4 First Bad Version — LeetCode 278 — Easy
Canonical bsOnAnswer skeleton.

### 10.5 Koko Eating Bananas — LeetCode 875 — Medium
Binary search on eating speed. Feasibility: `sum(ceil(pile/speed)) <= H`.
```typescript
function minEatingSpeed(piles: number[], h: number): number {
  const feasible = (k: number) => piles.reduce((s, p) => s + Math.ceil(p / k), 0) <= h;
  let lo = 1, hi = Math.max(...piles);
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (feasible(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
```

### 10.6 Capacity To Ship Packages Within D Days — LeetCode 1011 — Medium
Same shape; predicate = "can be shipped in D days with capacity c".

### 10.7 Split Array Largest Sum — LeetCode 410 — Hard
Binary search on the maximum subarray sum.

### 10.8 Median of Two Sorted Arrays — LeetCode 4 — Hard
Advanced binary search over partition of the smaller array; O(log(min(n, m))).

### 10.9 Find Minimum in Rotated Sorted Array — LeetCode 153 — Medium
Binary search using `nums[mid]` vs `nums[hi]` comparison.

### 10.10 Search a 2D Matrix — LeetCode 74 — Medium
Treat the matrix as a flattened 1D sorted array and binary search.

## 11. Quick-recall cheat sheet

- **Binary search on sorted arrays: O(log n).** Watch off-by-one — pick a template and stick to it.
- **lower_bound / upper_bound** are the reusable templates; `binarySearch(target)` is just `lower_bound(target)` with an equality check.
- **Binary search on answer** — reformulate as "find smallest X such that predicate(X) is true"; predicate must be monotonic.
- **The magic prompt:** "if I gave you the answer, could you verify it faster than solving from scratch?" -> often bsOnAnswer.
- **Real-world:** git bisect, B-Tree node search, rate limiter timestamps, autocomplete.
- **Not all sorted arrays warrant binary search** — for n < ~50, linear is faster (constant factors).
- **`(lo + hi) >> 1` in JS** avoids overflow (JS numbers are 53-bit so it usually doesn't matter, but the habit is good).
