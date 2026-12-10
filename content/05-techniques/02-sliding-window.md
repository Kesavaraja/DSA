# Sliding Window — O(n) for "Subarray / Substring with Some Property"

> **One-line summary:** Maintain a contiguous window `[l, r]` that grows on the right and shrinks on the left, along with a lightweight running summary (sum, count, hash map). Turns most "find the best/all subarray/substring with property X" problems from O(n^2) into O(n).

## 1. What is it? (Plain English)

Imagine dragging a fixed or elastic-sized frame across an array or string. As the frame moves right by one, you **add** the new right element to your running summary; as the frame's left edge moves right, you **subtract** the departing element. You touch each element at most twice — once entering, once leaving — so the algorithm is O(n).

Two flavors:
- **Fixed-size window** — window is always size K. Slide it by one; add new right, remove old left.
- **Variable-size window** — window grows / shrinks based on a condition ("shrink while sum > target"). Both pointers only move right.

## 2. Why does it exist? (The problem it solves)

Brute-force "check every subarray" is O(n^2) or O(n^3). Sliding window reuses work: the current summary already reflects the previous window; you just adjust for the entering and leaving element in O(1). O(n) total.

Typical problems:
- Longest substring without repeating characters.
- Minimum window substring containing all characters of T.
- Max sum subarray of size K.
- Longest subarray with sum <= target.
- Count of subarrays with exactly K distinct elements.
- Permutation in string.

## 3. How it works (Intuition + template)

![Sliding window](assets/diagrams/sliding-window.svg)

### Fixed-size window (size K)

```
1. Compute the summary for indices [0, K-1].
2. For r in K..n-1:
   a. Add arr[r] to summary.
   b. Remove arr[r - K] from summary.
   c. Update global answer with the current summary.
```

### Variable-size window (shrink until valid)

```
l = 0
for r in 0..n-1:
  add arr[r] to summary
  while summary is INVALID:
    remove arr[l] from summary
    l++
  # window [l, r] is now VALID
  update answer using (r - l + 1) or similar
```

The critical detail: the `while` loop is what makes it O(n). Even though it can execute multiple times per outer iteration, in total `l` only advances n times. Amortized O(n).

### Variable-size window (shrink while valid, take best just-INVALID position)

Some problems flip this — "shrink while valid, record max just before shrinking." Same skeleton, different bookkeeping.

## 4. Core operations & complexity

| Task | Time | Space |
|---|---|---|
| Fixed-size window (sum, max, etc.) | O(n) | O(1) |
| Variable window with counter | O(n) | O(alphabet or elements in window) |
| Sliding window maximum (with deque) | O(n) | O(k) |
| Longest substring with at most K distinct chars | O(n) | O(K) |
| Minimum window substring | O(n) | O(alphabet) |

## 5. Implementation in JavaScript / TypeScript

```typescript
// Fixed-size window: max sum of any K-length subarray.
export function maxSumK(a: number[], k: number): number {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += a[i];
  let best = sum;
  for (let r = k; r < a.length; r++) {
    sum += a[r] - a[r - k];
    best = Math.max(best, sum);
  }
  return best;
}

// Variable-size window: longest substring with no repeated char.
export function longestUniqueSubstring(s: string): number {
  const seen = new Set<string>();
  let l = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    while (seen.has(s[r])) seen.delete(s[l++]);
    seen.add(s[r]);
    best = Math.max(best, r - l + 1);
  }
  return best;
}

// Variable-size window: longest subarray with sum <= target.
export function longestSubarraySumLE(a: number[], target: number): number {
  let l = 0, sum = 0, best = 0;
  for (let r = 0; r < a.length; r++) {
    sum += a[r];
    while (sum > target) { sum -= a[l++]; }
    best = Math.max(best, r - l + 1);
  }
  return best;
}

// Fixed-size window with a hash-map: count anagrams of p in s.
export function findAnagrams(s: string, p: string): number[] {
  const need = new Map<string, number>(), have = new Map<string, number>();
  for (const c of p) need.set(c, (need.get(c) ?? 0) + 1);
  let matches = 0, required = need.size;
  const res: number[] = [];
  for (let r = 0; r < s.length; r++) {
    const c = s[r];
    if (need.has(c)) {
      have.set(c, (have.get(c) ?? 0) + 1);
      if (have.get(c) === need.get(c)) matches++;
    }
    if (r >= p.length) {
      const oldC = s[r - p.length];
      if (need.has(oldC)) {
        if (have.get(oldC) === need.get(oldC)) matches--;
        have.set(oldC, have.get(oldC)! - 1);
      }
    }
    if (matches === required) res.push(r - p.length + 1);
  }
  return res;
}
```

## 6. Pros and Cons

**Pros**
- **O(n) on problems that seem to require O(n^2).**
- **Constant extra space** for most numerical variants.
- **Reads naturally** once you have the template internalized.

**Cons**
- **Only works when the property is "monotonic" as the window grows or shrinks** — adding an element only makes things "more" or "less" of the property. Non-monotonic properties (e.g., "unique count == K exactly") often need clever reformulation like "count(at most K) - count(at most K-1)".
- **Edge cases** — empty windows, k > n, all-same characters.
- **Hash-map bookkeeping** for character-count windows is error-prone.

## 7. Where it's used in the real world

- **Networking** — TCP's sliding window flow control is literally this pattern (over time).
- **Real-time analytics** — "count events in the last N seconds" is a sliding time window.
- **Rate limiting** — sliding-window counters.
- **Log processing** — window aggregations in Splunk, Datadog, Elasticsearch's `window` aggregations.
- **Streaming platforms** — Flink and Spark Structured Streaming expose sliding-window operators directly.
- **Video/audio processing** — moving-average filters.
- **Anomaly detection** — z-score over a sliding window.

## 8. Common variations / related topics

- [Two pointers](./01-two-pointers.md) — sliding window is a specialization.
- **Deque-based sliding window** — for sliding-window max/min in O(n).
- **Prefix sums** — related tool; sometimes used together with sliding window.
- **At most K vs exactly K** — count(exactly K) = count(at most K) - count(at most K-1). Classic reduction.

## 9. Interview patterns this unlocks

- Any "longest / shortest subarray or substring with property X" -> sliding window (variable size).
- Any "sum / max / min / count of size-K subarrays" -> sliding window (fixed size).
- Any "smallest window containing all of T" -> sliding window + counters.
- **This is the single most-tested interview pattern for arrays and strings.**

## 10. Curated problems (10)

### 10.1 Best Time to Buy and Sell Stock — LeetCode 121 — Easy
Not strictly a window, but the "min so far" pattern is a length-1 window shortcut.

### 10.2 Maximum Average Subarray I — LeetCode 643 — Easy
Fixed size K, sum.

### 10.3 Longest Substring Without Repeating Characters — LeetCode 3 — Medium
Variable window, `Set` of chars.

### 10.4 Minimum Window Substring — LeetCode 76 — Hard
Variable window with counters; the canonical problem.

### 10.5 Longest Repeating Character Replacement — LeetCode 424 — Medium
Variable window; track max freq; window is valid iff `windowSize - maxFreq <= k`.

### 10.6 Sliding Window Maximum — LeetCode 239 — Hard
Deque of decreasing values.

### 10.7 Permutation in String — LeetCode 567 — Medium
Fixed-size window with counters.

### 10.8 Find All Anagrams in a String — LeetCode 438 — Medium
Same as 567 but return all positions.

### 10.9 Subarrays with K Different Integers — LeetCode 992 — Hard
`count(exactly K) = count(at most K) - count(at most K-1)`.

### 10.10 Longest Subarray of 1's After Deleting One Element — LeetCode 1493 — Medium
Variable window with at most one zero.

## 11. Quick-recall cheat sheet

- **Fixed-size window:** initialize summary over first K, then slide by add-new / remove-old.
- **Variable window:** grow right; while invalid, shrink left; record answer at each valid state.
- **O(n) time, small extra space.**
- **The window property must respond monotonically** to adding/removing elements. If it doesn't, use "at most K minus at most K-1" trick.
- **Hash-map with a "matches" counter** is the pattern for character-count problems (min-window, anagrams).
- **Deque for sliding-window max/min** — the deque holds indices whose values are strictly decreasing (for max) / increasing (for min).
- **This pattern is worth mastering cold** — you'll see it in nearly every array/string interview above easy.
