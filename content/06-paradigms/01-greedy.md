# Greedy Algorithms — Make the Locally Best Choice

> **One-line summary:** At each step, pick whatever looks best right now — no revisits, no backtracking. When it works, it's O(n) or O(n log n) and elegant. When it doesn't, you must prove it before shipping.

## 1. What is it? (Plain English)

A greedy algorithm makes a decision at each step that seems best in the moment, without looking ahead or reconsidering. If the problem has the right structure, this simple approach produces the global optimum. If it doesn't, greedy silently returns wrong answers.

Classic examples:
- **Coin change with standard denominations** (1, 5, 10, 25): always take the largest coin that fits. Works.
- **Coin change with weird denominations** (1, 3, 4) for target 6: greedy picks 4 + 1 + 1 = 3 coins, but 3 + 3 = 2 coins is optimal. Greedy fails.

The trick is knowing WHICH problems admit greedy solutions.

## 2. Why does it exist? (The problem it solves)

- **Speed.** Greedy is usually O(n) or O(n log n) — no exponential subproblem tree, no memoization overhead.
- **Simplicity.** 5-10 lines of code once you find the right heuristic.
- **Approximation.** Even when exact greedy fails, it often gives good approximations (2-approximation for TSP, ln(n)-approx for set cover).

## 3. How to know if a problem admits greedy

Two properties (Cormen chapter 16):

1. **Greedy choice property** — a globally optimal solution can be built by making local greedy choices. You don't need to reconsider.
2. **Optimal substructure** — the optimum for the whole problem contains the optima for its sub-problems.

Proof strategies:
- **Exchange argument** — assume an optimal solution differs from the greedy one; show you can swap elements to make it more greedy-like without losing optimality.
- **Cut-paste** — swap the greedy choice into any optimal solution.

If you can't prove greedy works, try DP — it always works when greedy does, and works when greedy doesn't.

## 4. Common greedy patterns

| Problem type | Greedy heuristic | Notes |
|---|---|---|
| Activity selection (interval scheduling) | Sort by end time; pick earliest-ending compatible interval. | Provably optimal. |
| Fractional knapsack | Sort by value/weight; take highest ratios first. | Provably optimal (fractional). |
| Huffman coding | Repeatedly merge two lowest-frequency nodes. | Provably optimal. |
| Minimum coins (standard denominations) | Take largest coin that fits. | Works ONLY for canonical currencies. |
| Meeting-rooms count | Sort starts; use a heap of end times. | Related to interval scheduling. |
| Jump game | Track farthest reachable; if can't advance, fail. | Classic greedy. |
| Gas station | Sum tank differences; where net becomes negative, restart. | Provably optimal. |
| Assign cookies | Sort both; match smallest-cookie to smallest-satisfiable-child. | Provably optimal. |
| Minimum arrows to burst balloons | Sort by end; greedily place arrow at each first uncovered end. | Interval-scheduling twin. |

## 5. Implementations in JavaScript / TypeScript

### Activity Selection (Interval Scheduling)

```typescript
export function maxNonOverlapping(intervals: Array<[number, number]>): number {
  intervals.sort((a, b) => a[1] - b[1]);
  let count = 0, lastEnd = -Infinity;
  for (const [s, e] of intervals) {
    if (s >= lastEnd) { count++; lastEnd = e; }
  }
  return count;
}
```

### Fractional Knapsack

```typescript
export function fractionalKnapsack(items: Array<[number, number]>, capacity: number): number {
  items.sort((a, b) => b[0] / b[1] - a[0] / a[1]); // value/weight desc
  let total = 0, remaining = capacity;
  for (const [v, w] of items) {
    if (remaining >= w) { total += v; remaining -= w; }
    else { total += v * (remaining / w); break; }
  }
  return total;
}
```

### Jump Game

```typescript
export function canJump(nums: number[]): boolean {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    if (i + nums[i] > reach) reach = i + nums[i];
  }
  return true;
}
```

### Gas Station

```typescript
export function canCompleteCircuit(gas: number[], cost: number[]): number {
  let total = 0, tank = 0, start = 0;
  for (let i = 0; i < gas.length; i++) {
    const diff = gas[i] - cost[i];
    total += diff;
    tank += diff;
    if (tank < 0) { start = i + 1; tank = 0; }
  }
  return total >= 0 ? start : -1;
}
```

## 6. Pros and Cons

**Pros**
- **Fast** — usually O(n log n) after sorting.
- **Simple** — short code, easy to reason about (once you've proved correctness).
- **Memory-efficient** — no memoization tables.

**Cons**
- **Only works on a specific class of problems.** No general guarantee.
- **Debugging is hard** — greedy failures are silent (wrong answer, not a crash).
- **Must be proven correct** — either by textbook citation or exchange argument. Never assume.

## 7. Where it's used in the real world

- **Huffman coding** — DEFLATE (zip, gzip, PNG), JPEG entropy coding.
- **Kruskal's / Prim's MST** — greedy edge selection.
- **Dijkstra's shortest path** — greedy vertex relaxation.
- **CPU scheduling** — some schedulers are greedy (Shortest Job First).
- **Load balancing** — greedy assignment of tasks to least-loaded workers.
- **Network routing (BGP)** — greedy path selection based on local policy.
- **Compiler register allocation** — greedy heuristics for graph coloring.
- **Text justification** — greedy line-breaking (approximate; Knuth's algorithm is DP-optimal).

## 8. Common variations / related topics

- **Approximation algorithms** — even when greedy isn't optimal, it often has a proven approximation ratio.
- **Matroid theory** — mathematical framework guaranteeing greedy optimality.
- **Local search** — greedy plus repair steps.
- **DP** — a superset of greedy for problems with overlapping subproblems.

## 9. Interview patterns this unlocks

- **Interval scheduling** — sort by end, sweep.
- **Meeting rooms / minimum resources** — sort + heap.
- **Coin change (with canonical denominations)** — largest-first.
- **Jump game / gas station** — one-pass with a running invariant.
- **Reconstruct queue by height** — sort + insertion.
- **Non-overlapping intervals to remove** — sort + count.

## 10. Curated problems (10)

### 10.1 Activity Selection (Non-overlapping Intervals) — LeetCode 435 — Medium
Sort by end, count kept intervals; removed = total - kept.

### 10.2 Jump Game — LeetCode 55 — Medium
See above.

### 10.3 Jump Game II — LeetCode 45 — Medium
BFS-flavored greedy: track farthest reach per "level" of jumps.

### 10.4 Gas Station — LeetCode 134 — Medium
See above.

### 10.5 Assign Cookies — LeetCode 455 — Easy
Sort children by greed, cookies by size; match greedily.

### 10.6 Minimum Number of Arrows to Burst Balloons — LeetCode 452 — Medium
Sort by end; new arrow only when next start > current end.

### 10.7 Reorganize String — LeetCode 767 — Medium
Greedy with max-heap of char frequencies.

### 10.8 Partition Labels — LeetCode 763 — Medium
Precompute last-occurrence of each char; sweep and split.

### 10.9 Task Scheduler — LeetCode 621 — Medium
Greedy simulation with a max-heap.

### 10.10 Queue Reconstruction by Height — LeetCode 406 — Medium
Sort desc by height, asc by k; insert each at index k.
```typescript
function reconstructQueue(people: number[][]): number[][] {
  people.sort((a, b) => (b[0] - a[0]) || (a[1] - b[1]));
  const out: number[][] = [];
  for (const p of people) out.splice(p[1], 0, p);
  return out;
}
```

## 11. Quick-recall cheat sheet

- **Locally best choice at each step.** No revisit.
- **Works iff:** greedy choice property + optimal substructure.
- **Prove correctness** with an exchange argument or by citing a textbook result.
- **Interval problems: sort by end time.** Fractional knapsack: sort by value/weight ratio.
- **When in doubt, try DP** — always correct where greedy is correct, and works where greedy fails.
- **Common wins:** activity selection, MST, Huffman, Dijkstra, canonical coin change, gas station, jump game.
- **Common failures:** general coin change, 0/1 knapsack, most DP problems.
- **In interviews:** propose greedy first, sanity-check with an exchange argument or a counter-example search; if you can't prove it, fall back to DP.
