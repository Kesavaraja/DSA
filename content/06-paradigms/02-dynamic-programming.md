# Dynamic Programming — Cache the Recursion

> **One-line summary:** DP = recursion + caching results. When sub-problems overlap, memoizing them turns exponential brute force into polynomial time. The single most feared and most useful interview topic.

## 1. What is it? (Plain English)

Some recursive problems solve the same sub-problem over and over.

Naive Fibonacci:
- `fib(5)` calls `fib(4)` and `fib(3)`.
- `fib(4)` calls `fib(3)` and `fib(2)`.
- `fib(3)` is now computed TWICE — and each internal call re-computes even more sub-problems.
- Total calls: `~1.6^n`. `fib(50)` takes minutes.

**Dynamic Programming** caches every sub-problem's result. Second call hits the cache — O(1). Total sub-problems: `n`. Total time: O(n).

Two equivalent styles:
- **Top-down / memoization** — write the recursion; add a memo cache; check-then-compute.
- **Bottom-up / tabulation** — figure out the sub-problem order manually; fill a table iteratively.

## 2. Why does it exist? (The problem it solves)

DP applies when a problem has:
1. **Overlapping subproblems** — the same smaller instance appears many times.
2. **Optimal substructure** — the optimum uses optima of sub-instances.

Every classic optimization problem where greedy fails is DP territory:
- Shortest path with constraints.
- Knapsack (0/1, unbounded, bounded).
- Longest common subsequence / edit distance / string alignment (DNA sequencing!).
- Matrix chain multiplication.
- Coin change (general).
- Sequence alignment.
- Word break / concatenated words.
- Interval DP (matrix chains, palindrome partitioning, burst balloons).
- Bitmask DP (Traveling Salesman with n <= 20).
- Digit DP (count numbers with property in [L, R]).
- DP on trees, DP on graphs.

## 3. How it works (Intuition)

![DP grid for unique paths](assets/diagrams/dp-grid.svg)

### The five-step DP formula

Every DP problem answers five questions:

1. **State** — what parameters uniquely identify a sub-problem? `dp[i][j]` = ?
2. **Transition** — how does the current state's answer depend on smaller states?
3. **Base case** — what's the answer for the trivial state?
4. **Order** — in what order do we fill the table so each cell's dependencies are already computed?
5. **Answer** — which cell (or aggregate) is the final answer?

### Example — Longest Common Subsequence

- **State:** `dp[i][j]` = LCS length of `s1[0..i-1]` and `s2[0..j-1]`.
- **Transition:**
  - If `s1[i-1] === s2[j-1]`: `dp[i][j] = dp[i-1][j-1] + 1`.
  - Else: `dp[i][j] = max(dp[i-1][j], dp[i][j-1])`.
- **Base:** `dp[0][*] = dp[*][0] = 0` (empty string has LCS 0).
- **Order:** fill row by row, left to right.
- **Answer:** `dp[n][m]`.

Time O(n*m), space O(n*m) (reducible to O(min(n, m))).

### Top-down vs Bottom-up

Both give the same answer. Choose based on:
- **Top-down** if the transition is easy to write recursively but the order of sub-problems is confusing.
- **Bottom-up** if you want to avoid recursion overhead / stack overflow, or need in-place space optimization.

## 4. DP categories (by state shape)

| Category | State | Examples |
|---|---|---|
| 1D on index | `dp[i]` | Fibonacci, Climbing Stairs, House Robber, Max subarray. |
| 2D on two indices | `dp[i][j]` | LCS, Edit Distance, Unique Paths, Regex matching. |
| Interval | `dp[l][r]` | Matrix Chain Multiplication, Burst Balloons, Palindrome Partitioning. |
| Knapsack | `dp[i][cap]` | 0/1 knapsack, Coin Change. |
| Bitmask | `dp[mask][i]` | Traveling Salesman (n <= 20), assignment problems. |
| Tree DP | `dp[node][state]` | House Robber III, Diameter, Max path sum. |
| Digit DP | `dp[pos][tight][state]` | Count numbers <= N with property. |
| DP on DAG | `dp[node]` | Longest path, DAG shortest path. |
| Probability / expectation DP | `dp[state] = expected value` | Various game / statistics problems. |

## 5. Implementation in JavaScript / TypeScript

### 1D DP — Climbing Stairs

```typescript
export function climbStairs(n: number): number {
  if (n <= 2) return n;
  let a = 1, b = 2;
  for (let i = 3; i <= n; i++) [a, b] = [b, a + b];
  return b;
}
// O(n) time, O(1) space.
```

### 1D DP — House Robber

```typescript
export function rob(nums: number[]): number {
  let prev = 0, cur = 0;
  for (const x of nums) [prev, cur] = [cur, Math.max(cur, prev + x)];
  return cur;
}
```

### 2D DP — Longest Common Subsequence

```typescript
export function lcs(s1: string, s2: string): number {
  const n = s1.length, m = s2.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      dp[i][j] = s1[i - 1] === s2[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[n][m];
}
```

### 2D DP — Edit Distance (Levenshtein)

```typescript
export function editDistance(a: string, b: string): number {
  const n = a.length, m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) dp[i][0] = i;
  for (let j = 0; j <= m; j++) dp[0][j] = j;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
  return dp[n][m];
}
```

### Knapsack — 0/1

```typescript
export function knapsack01(weights: number[], values: number[], capacity: number): number {
  const n = weights.length;
  const dp = new Array(capacity + 1).fill(0);
  for (let i = 0; i < n; i++)
    for (let w = capacity; w >= weights[i]; w--)
      dp[w] = Math.max(dp[w], dp[w - weights[i]] + values[i]);
  return dp[capacity];
}
```

### Top-down memoization pattern

```typescript
export function coinChange(coins: number[], amount: number): number {
  const memo = new Map<number, number>();
  const dp = (rem: number): number => {
    if (rem === 0) return 0;
    if (rem < 0) return Infinity;
    if (memo.has(rem)) return memo.get(rem)!;
    let best = Infinity;
    for (const c of coins) best = Math.min(best, dp(rem - c) + 1);
    memo.set(rem, best);
    return best;
  };
  const ans = dp(amount);
  return ans === Infinity ? -1 : ans;
}
```

### Bitmask DP — Traveling Salesman (n <= 20)

```typescript
export function tsp(dist: number[][]): number {
  const n = dist.length;
  const INF = Infinity;
  const dp: number[][] = Array.from({ length: 1 << n }, () => new Array(n).fill(INF));
  dp[1][0] = 0; // start at node 0
  for (let mask = 1; mask < (1 << n); mask++) {
    for (let u = 0; u < n; u++) {
      if (!(mask & (1 << u))) continue;
      if (dp[mask][u] === INF) continue;
      for (let v = 0; v < n; v++) {
        if (mask & (1 << v)) continue;
        const newMask = mask | (1 << v);
        const cost = dp[mask][u] + dist[u][v];
        if (cost < dp[newMask][v]) dp[newMask][v] = cost;
      }
    }
  }
  let best = INF;
  const full = (1 << n) - 1;
  for (let u = 1; u < n; u++) best = Math.min(best, dp[full][u] + dist[u][0]);
  return best;
}
// O(2^n * n^2). For n = 20, ~4 * 10^8 ops — borderline.
```

## 6. Pros and Cons

**Pros**
- **Polynomial-time solutions** to problems where brute force is exponential.
- **Systematic** — the five-step formula always works.
- **Space can often be reduced** via rolling arrays (2D -> 1D).

**Cons**
- **Hard to see the recurrence** on unfamiliar problems. The "aha" moment.
- **Debugging is hard.** Off-by-one on indices, wrong dependency direction, missing base case.
- **Memory-heavy** — 2D DP on 10^4-length strings needs 10^8 cells.
- **Constant factors** matter — a poorly-shaped DP is slower than a well-shaped greedy.

## 7. Where it's used in the real world

- **Diff tools (`git diff`, `diff`)** — LCS / edit distance under the hood.
- **Spell checkers** — Levenshtein distance to suggest corrections.
- **Bioinformatics** — Needleman-Wunsch, Smith-Waterman for DNA / protein alignment. Nobel-Prize-worthy.
- **Compilers** — instruction scheduling, register allocation heuristics.
- **Speech recognition** — HMMs use Viterbi (DP) for decoding.
- **Natural language parsing** — CYK algorithm (DP).
- **Route planning with constraints** — Cheapest Flights within K stops.
- **Video encoders** — motion-estimation cost minimization.
- **Finance** — option pricing (Cox-Ross-Rubinstein binomial trees).
- **Games / puzzles** — endgame databases (Chess, Checkers).

## 8. Common variations / related topics

- **Memoization / top-down.**
- **Tabulation / bottom-up.**
- **Rolling array** to reduce dimension.
- **Divide and conquer optimization** (Knuth's optimization, Convex Hull Trick).
- **Matrix exponentiation** for linear recurrences with tiny state and huge n.
- **Meet-in-the-middle** — split state space to trade time for space.
- **Digit DP** — state includes a "tight" bound flag.
- **DP on trees** — post-order, states combine per subtree.

## 9. Interview patterns this unlocks

- **Counting number of ways** (unique paths, decode ways, etc.) — 1D or 2D DP.
- **Max/min sum with picks / partitions** — knapsack-family.
- **Substring / subsequence** (LCS, edit distance, longest palindromic subsequence) — 2D DP.
- **Interval partitioning** (matrix chain, burst balloons) — interval DP.
- **Assignment with n <= 20** — bitmask DP.

## 10. Curated problems (10 — but you should aim for 50+)

### 10.1 Climbing Stairs — LeetCode 70 — Easy
Fibonacci in disguise.

### 10.2 House Robber — LeetCode 198 — Medium
`dp[i] = max(dp[i-1], dp[i-2] + nums[i])`.

### 10.3 Coin Change — LeetCode 322 — Medium
1D unbounded knapsack.

### 10.4 Longest Increasing Subsequence — LeetCode 300 — Medium
O(n^2) DP or O(n log n) with binary search.

### 10.5 Word Break — LeetCode 139 — Medium
`dp[i] = any j < i where dp[j] && s[j..i-1] in dict`.

### 10.6 Unique Paths — LeetCode 62 — Medium
`dp[r][c] = dp[r-1][c] + dp[r][c-1]`. Or combinatorial C(m+n-2, m-1).

### 10.7 Edit Distance — LeetCode 72 — Hard
Levenshtein DP; see implementation above.

### 10.8 Longest Common Subsequence — LeetCode 1143 — Medium
Classic 2D DP.

### 10.9 Regular Expression Matching — LeetCode 10 — Hard
2D DP with `.` and `*`.

### 10.10 Partition Equal Subset Sum — LeetCode 416 — Medium
Subset-sum via 0/1 knapsack with capacity = totalSum / 2.

## 11. Quick-recall cheat sheet

- **DP = recursion + memoization** OR **iterative table filling**.
- **Five-step formula:** state, transition, base case, order, answer.
- **When to reach for DP:** problem has overlapping subproblems and optimal substructure; greedy provably fails or is unclear.
- **Common state shapes:** 1D, 2D, interval `[l][r]`, knapsack `[i][cap]`, bitmask `[mask][i]`, tree `[node][state]`, digit `[pos][tight]`.
- **Space optimization:** rolling arrays; 2D can often become 1D.
- **Top-down** if recursion is natural; **bottom-up** if you need to avoid stack overflow or need in-place.
- **Interview strategy:** brute force -> memoize -> tabulate -> optimize space. Show the progression.
- **The most-tested medium/hard interview topic — practice 50+ problems until state design becomes reflex.**
