# Sorting Algorithms — A Complete Guide

> **One-line summary:** Sorting is the most-studied problem in CS. Learn ~9 algorithms; understand which one V8 / Java / Python actually use (all Timsort-variants); memorize when to pick each.

## 1. What is it? (Plain English)

Rearrange a list into ascending (or descending) order. Trivially useful — sorted data unlocks binary search, allows merge-based joins, enables O(n) top-k, and makes almost every follow-up algorithm faster.

Two big families:
- **Comparison-based sorts** — decide order by comparing pairs. Bounded by O(n log n).
- **Non-comparison sorts** — exploit properties of the values (integer range, radix, bucket) to get O(n) or O(n + k).

## 2. Why does it exist? (The problem it solves)

Because sorting is so common, it has been ruthlessly optimized. Real language runtimes use hybrid algorithms tuned over decades. Every serious codebase relies on `.sort()` behavior; every complexity discussion assumes you know why quicksort beats mergesort in practice and vice versa.

## 3. How each one works (Intuition)

### Bubble sort — O(n^2)

Walk the array; swap adjacent out-of-order pairs; repeat until no swaps. Educational only. Never use.

### Selection sort — O(n^2)

Find the min, swap into position 0. Find min of the rest, swap into position 1. Etc. Simple; fewer writes than most O(n^2) sorts.

### Insertion sort — O(n^2), O(n) on nearly-sorted

Take each element and slide it left until it's in place — like sorting a hand of cards. **Fast on small / nearly-sorted inputs.** Used inside every real-world sort for small subarrays.

### Merge sort — O(n log n), stable, O(n) extra space

Divide array in halves, recursively sort each, merge. Deterministic O(n log n), always. Great for external sort (data larger than memory).

### Quicksort — O(n log n) average, O(n^2) worst, in-place

Pick a pivot, partition into `< pivot` and `>= pivot`, recurse. Fast in practice; cache-friendly. Bad pivot choice on adversarial data gives O(n^2) — mitigated by median-of-three or randomized pivots (Introsort switches to heapsort at deep recursion).

### Heapsort — O(n log n) always, in-place, not stable

Build a max-heap; repeatedly extract-max to the end. Predictable worst case; poor cache behavior.

### Counting sort — O(n + k)

For integers in a small range `[0, k]`, count occurrences then reconstruct. O(n + k) time and space. Not comparison-based.

### Radix sort — O(d * (n + k))

Sort by digit, least-significant-first. Uses counting sort per digit. O(n) for fixed-width integer keys.

### Bucket sort — O(n) average

Distribute into K buckets by value range, sort each, concatenate. Works when inputs are roughly uniformly distributed.

### Timsort — O(n log n), O(n) on nearly-sorted, stable

The real-world champion. Detects existing "runs" (already-sorted segments), merges them with mergesort, uses insertion sort for tiny runs. Used by Python's `sorted()`, Java's `Arrays.sort(Object[])`, Android, and (in V8's TurboFan) JavaScript's `Array.sort` since 2018.

## 4. Core operations & complexity

| Algorithm | Best | Average | Worst | Space | Stable? | Notes |
|---|---|---|---|---|---|---|
| Bubble | O(n) | O(n^2) | O(n^2) | O(1) | Yes | Educational only. |
| Selection | O(n^2) | O(n^2) | O(n^2) | O(1) | No | Few writes; used when write cost > compare. |
| Insertion | O(n) | O(n^2) | O(n^2) | O(1) | Yes | Fast on small/nearly-sorted. |
| Merge | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes | Deterministic; external sort. |
| Quick | O(n log n) | O(n log n) | O(n^2) | O(log n) stack | No | Fastest average; in-place. |
| Heap | O(n log n) | O(n log n) | O(n log n) | O(1) | No | Worst-case guarantee; poor cache. |
| Counting | O(n + k) | O(n + k) | O(n + k) | O(n + k) | Yes | Integer range known and small. |
| Radix | O(d(n + k)) | O(d(n + k)) | O(d(n + k)) | O(n + k) | Yes | Fixed-width integer keys. |
| Bucket | O(n + k) | O(n + k) | O(n^2) | O(n + k) | Yes | Uniformly-distributed inputs. |
| Timsort | O(n) | O(n log n) | O(n log n) | O(n) | Yes | Real-world champion. |

**Stable** = elements with equal keys keep their relative order — matters when sorting by one field of a compound record.

## 5. Implementation in JavaScript / TypeScript

```typescript
// Insertion sort — the "learn this cold" O(n^2) sort.
export function insertionSort<T>(a: T[], cmp = (x: T, y: T) => (x < y ? -1 : x > y ? 1 : 0)): T[] {
  for (let i = 1; i < a.length; i++) {
    const cur = a[i]; let j = i - 1;
    while (j >= 0 && cmp(a[j], cur) > 0) { a[j + 1] = a[j]; j--; }
    a[j + 1] = cur;
  }
  return a;
}

// Merge sort — the "reliable O(n log n)" sort.
export function mergeSort<T>(a: T[], cmp = (x: T, y: T) => (x < y ? -1 : x > y ? 1 : 0)): T[] {
  if (a.length <= 1) return a;
  const mid = a.length >> 1;
  const left = mergeSort(a.slice(0, mid), cmp);
  const right = mergeSort(a.slice(mid), cmp);
  const merged: T[] = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length)
    merged.push(cmp(left[i], right[j]) <= 0 ? left[i++] : right[j++]);
  return merged.concat(left.slice(i)).concat(right.slice(j));
}

// Quicksort — the "fast in practice" in-place sort.
export function quickSort<T>(a: T[], lo = 0, hi = a.length - 1, cmp = (x: T, y: T) => (x < y ? -1 : x > y ? 1 : 0)): T[] {
  if (lo >= hi) return a;
  // Median-of-three pivot to avoid worst case on sorted input.
  const mid = (lo + hi) >> 1;
  const pivot = a[mid];
  let i = lo, j = hi;
  while (i <= j) {
    while (cmp(a[i], pivot) < 0) i++;
    while (cmp(a[j], pivot) > 0) j--;
    if (i <= j) { [a[i], a[j]] = [a[j], a[i]]; i++; j--; }
  }
  quickSort(a, lo, j, cmp);
  quickSort(a, i, hi, cmp);
  return a;
}

// Counting sort — for integers in [0, k].
export function countingSort(a: number[], k: number): number[] {
  const count = new Array(k + 1).fill(0);
  for (const x of a) count[x]++;
  const out: number[] = [];
  for (let v = 0; v <= k; v++) for (let i = 0; i < count[v]; i++) out.push(v);
  return out;
}

// In production JavaScript, you almost always want:
// arr.sort((a, b) => a - b);   // O(n log n), Timsort in V8 since 2018, stable.
```

## 6. Pros and Cons

**Comparison sorts** are limited to Omega(n log n) — a theoretical proof. Non-comparison sorts (counting, radix, bucket) can beat this by exploiting extra info about the values.

**When to pick what:**
- **Default:** call `arr.sort` — it's Timsort in modern JS, and near-optimal.
- **You need O(1) extra memory:** quicksort or heapsort (heapsort has the worst-case guarantee).
- **Data is nearly sorted:** Timsort or insertion sort.
- **Data is on disk / larger than RAM:** external merge sort.
- **Values are integers in a small range:** counting sort or bucket sort.
- **Strings / fixed-width integer keys:** radix sort.
- **Worst-case matters (real-time systems, adversarial input):** heapsort or Introsort.

## 7. Where it's used in the real world

- **`Array.prototype.sort` in modern V8** — Timsort.
- **Python's `sorted()` and `list.sort()`** — Timsort (this is where Timsort was invented in 2002).
- **Java's `Arrays.sort(Object[])`** — Timsort. `Arrays.sort(int[])` uses dual-pivot quicksort.
- **C++ `std::sort`** — Introsort (quicksort + heapsort + insertion sort hybrid).
- **Rust's default sort** — Timsort variant.
- **PostgreSQL sort** — external merge sort for large sorts; quicksort in-memory.
- **BigQuery / Spark** — variants of external merge sort / radix sort.
- **Databases' `ORDER BY`** — quicksort or merge sort depending on size.
- **Search engines** — radix sort for indexing.

## 8. Common variations / related topics

- **Introsort** — quicksort that switches to heapsort when recursion depth exceeds 2 * log(n); C++ `std::sort` uses this.
- **Dual-pivot quicksort** — Java's `Arrays.sort(int[])`; ~10% faster than classic quicksort.
- **In-place merge sort** — advanced; usually more trouble than it's worth.
- **External merge sort** — for data on disk; merges sorted runs in K-way passes.
- **Parallel sorts** — TeraSort, PSRS; used in Hadoop and Spark.
- **Sorting networks** — hardware-implementable comparison networks.

## 9. Interview patterns this unlocks

- **Custom comparator** — sort by multiple fields, sort by frequency, sort intervals by start.
- **Sort + two-pointer / sliding window** — 3Sum, meeting rooms, merge intervals.
- **Counting sort trick** — Sort colors (LeetCode 75), bucket-sort variations.
- **Radix sort application** — Maximum gap (LeetCode 164).
- **Merge k sorted lists** — heap-based selection, essentially merge phase of merge sort.
- **Sort by custom key** — Largest number (LeetCode 179).

## 10. Curated problems (10)

### 10.1 Sort an Array — LeetCode 912 — Medium
Rewrite `Array.sort` from scratch; usually quicksort or merge sort.

### 10.2 Merge Intervals — LeetCode 56 — Medium
Sort by start; merge overlapping.

### 10.3 Meeting Rooms II — LeetCode 253 — Medium
Sort + heap (see Heap chapter).

### 10.4 Sort Colors (Dutch National Flag) — LeetCode 75 — Medium
Three-way partitioning; single pass; O(1) extra.
```typescript
function sortColors(nums: number[]): void {
  let lo = 0, mid = 0, hi = nums.length - 1;
  while (mid <= hi) {
    if (nums[mid] === 0) { [nums[lo++], nums[mid++]] = [nums[mid], nums[lo]]; }
    else if (nums[mid] === 2) { [nums[mid], nums[hi--]] = [nums[hi], nums[mid]]; }
    else mid++;
  }
}
```

### 10.5 Largest Number — LeetCode 179 — Medium
Sort strings by concat comparison: `(a + b) > (b + a)`.

### 10.6 K Closest Points to Origin — LeetCode 973 — Medium
Sort or heap or quickselect.

### 10.7 Maximum Gap — LeetCode 164 — Hard
Sort in O(n) with radix sort or bucket sort.

### 10.8 Kth Largest Element — LeetCode 215 — Medium
Quickselect (O(n) average) or heap (O(n log k)).

### 10.9 Wiggle Sort II — LeetCode 324 — Medium
Sort + interleave halves.

### 10.10 Count of Smaller Numbers After Self — LeetCode 315 — Hard
Merge sort with an inversion counter, or Fenwick tree.

## 11. Quick-recall cheat sheet

- **`arr.sort((a, b) => a - b)`** is Timsort in V8 — O(n log n), stable, near-optimal. Use it.
- **Insertion sort** for tiny (n < ~20) or nearly-sorted arrays. Used inside every real sort.
- **Merge sort** for guaranteed O(n log n), stable, or external sort.
- **Quicksort** for fast in-place; median-of-three pivot to avoid O(n^2).
- **Heapsort** for worst-case guarantee with O(1) extra space.
- **Counting / radix / bucket** for integers in small ranges — can hit O(n).
- **Sort is often the setup**, not the answer. "Sort + two pointers" or "sort + greedy" solves many otherwise-hard problems.
- **Stability matters** when sorting compound records — Timsort is stable, quicksort/heapsort are not.
- **Interview move:** on any array problem, ask yourself first: "would sorting help?" Often yes.
