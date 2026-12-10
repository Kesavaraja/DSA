# Backtracking — DFS with an Undo Step

> **One-line summary:** Explore the tree of all possible solutions with DFS. When a branch leads nowhere, undo the last choice and try another. The go-to for combinatorics, constraint satisfaction, and puzzles.

## 1. What is it? (Plain English)

Backtracking is DFS over a **decision tree**. At every step you make a choice, recurse deeper, and — critically — **undo** the choice before trying alternatives. If you hit a dead end (constraint violated) or a complete solution (record it), you back up and try another branch.

The pseudocode is always:
```
backtrack(state):
  if state is a solution: record it
  if state is invalid: return
  for each choice:
    apply(choice)
    backtrack(new state)
    undo(choice)     # <-- the "back" in backtracking
```

## 2. Why does it exist? (The problem it solves)

Some problems have no clever closed form — you must enumerate. Backtracking gives you a structured way to enumerate that:
1. Prunes early when constraints are violated (avoids exhaustive brute force).
2. Reuses memory (only one path in memory at a time).
3. Naturally handles constraint-satisfaction problems (Sudoku, N-Queens, crossword).

Classic problems:
- Permutations, combinations, subsets.
- N-Queens.
- Sudoku solver.
- Word search on a grid.
- Palindrome partitioning.
- Restore IP addresses.
- Generate parentheses.
- Combination sum.

## 3. How it works (Intuition + skeleton)

Think of the decision tree. Every node = a partial state. Edges = choices. Leaves = complete solutions (or dead ends).

**Skeleton:**
```typescript
function backtrack(path, remaining) {
  if (isSolution(path)) { record(path); return; }
  for (const choice of choicesFrom(path, remaining)) {
    if (constraintOK(choice)) {
      path.push(choice);           // apply
      backtrack(path, remaining);  // recurse
      path.pop();                  // undo
    }
  }
}
```

The `pop()` is the entire point. Forgetting it is the #1 bug.

**Pruning is where backtracking beats brute force.** For N-Queens, you don't try to place N queens and then check validity — you check validity at each placement and prune the whole subtree if row/col/diagonal is attacked.

## 4. Core operations & complexity

Time complexity is roughly `(branching factor)^depth` in the worst case, but pruning slashes this dramatically. Typical complexities:

| Problem | Complexity | Notes |
|---|---|---|
| Permutations of n distinct | O(n! * n) | n! outputs, n to copy each. |
| Subsets of n items | O(2^n * n) | 2^n subsets. |
| Combinations C(n, k) | O(C(n, k) * k) | |
| N-Queens | O(n!) | Heavy pruning. |
| Sudoku 9x9 | Exponential worst; sub-second in practice. | |
| Word Search on grid | O(cells * 4^L) | L = word length. |

Space: O(depth) call stack + O(state size).

## 5. Implementation in JavaScript / TypeScript

### Subsets

```typescript
export function subsets<T>(items: T[]): T[][] {
  const res: T[][] = [];
  const path: T[] = [];
  const dfs = (start: number) => {
    res.push([...path]);
    for (let i = start; i < items.length; i++) {
      path.push(items[i]);
      dfs(i + 1);
      path.pop();
    }
  };
  dfs(0);
  return res;
}
// O(2^n * n) time, O(2^n * n) space (output).
```

### Permutations

```typescript
export function permutations<T>(items: T[]): T[][] {
  const res: T[][] = [];
  const used = new Array(items.length).fill(false);
  const path: T[] = [];
  const dfs = () => {
    if (path.length === items.length) { res.push([...path]); return; }
    for (let i = 0; i < items.length; i++) {
      if (used[i]) continue;
      used[i] = true; path.push(items[i]);
      dfs();
      path.pop(); used[i] = false;
    }
  };
  dfs();
  return res;
}
```

### Combination Sum

```typescript
export function combinationSum(cands: number[], target: number): number[][] {
  const res: number[][] = [];
  const path: number[] = [];
  const dfs = (start: number, remain: number) => {
    if (remain === 0) { res.push([...path]); return; }
    if (remain < 0) return;
    for (let i = start; i < cands.length; i++) {
      path.push(cands[i]);
      dfs(i, remain - cands[i]); // i (not i+1) — reuse allowed
      path.pop();
    }
  };
  cands.sort((a, b) => a - b);
  dfs(0, target);
  return res;
}
```

### N-Queens

```typescript
export function solveNQueens(n: number): string[][] {
  const res: string[][] = [];
  const board = Array.from({ length: n }, () => new Array(n).fill("."));
  const cols = new Set<number>(), diag1 = new Set<number>(), diag2 = new Set<number>();
  const dfs = (row: number) => {
    if (row === n) { res.push(board.map(r => r.join(""))); return; }
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || diag1.has(row - c) || diag2.has(row + c)) continue;
      board[row][c] = "Q"; cols.add(c); diag1.add(row - c); diag2.add(row + c);
      dfs(row + 1);
      board[row][c] = "."; cols.delete(c); diag1.delete(row - c); diag2.delete(row + c);
    }
  };
  dfs(0);
  return res;
}
```

### Word Search on Grid

```typescript
export function exist(board: string[][], word: string): boolean {
  const R = board.length, C = board[0].length;
  const dfs = (r: number, c: number, i: number): boolean => {
    if (i === word.length) return true;
    if (r < 0 || r >= R || c < 0 || c >= C || board[r][c] !== word[i]) return false;
    const saved = board[r][c];
    board[r][c] = "#"; // mark visited
    const found = dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1) || dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1);
    board[r][c] = saved; // undo
    return found;
  };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (dfs(r, c, 0)) return true;
  return false;
}
```

## 6. Pros and Cons

**Pros**
- **Only viable approach** for many combinatorial problems.
- **Small memory** — just the recursion stack + current state.
- **Pruning gives huge speedups** in practice, even when worst case is exponential.

**Cons**
- **Exponential worst case.** Inputs with n > ~20 are usually infeasible without extra tricks (bitmask DP, memoization).
- **Easy to forget the undo step** and pollute state across branches.
- **Debugging can be nightmarish** — huge call trees, hard to inspect.

## 7. Where it's used in the real world

- **SAT solvers, SMT solvers** — backbone of formal verification, program analysis.
- **Sudoku, crossword, KenKen solvers.**
- **Chess and Go engines** — minimax + alpha-beta pruning is a backtracking variant.
- **Constraint programming** — scheduling, timetabling, resource allocation.
- **Regex engines** — backtracking regex implementations (JS's default engine).
- **Compiler test-input generation** — coverage-guided fuzzers explore paths via backtracking.
- **Combinatorial optimization** — DPLL for SAT, branch-and-bound for ILP.

## 8. Common variations / related topics

- [Recursion](../00-foundations/03-recursion.md) — the underlying mechanism.
- [DFS](../03-graphs/02-bfs-dfs.md) — same shape; backtracking is DFS with undo.
- **Branch and bound** — backtracking with a global lower/upper bound to prune more aggressively.
- **Alpha-beta pruning** — game-tree backtracking with two-sided bounds.
- **Iterative deepening** — depth-limited DFS with growing limits; combines DFS memory with BFS shortest-path.

## 9. Interview patterns this unlocks

- **Subsets, permutations, combinations** — all direct backtracking.
- **Combination sum family** — backtracking with running sum.
- **Palindrome partitioning** — backtracking + palindrome check.
- **N-Queens, Sudoku** — constraint-satisfaction backtracking.
- **Word search / matchstick to square** — grid-based backtracking.
- **Restore IP addresses / expression add operators** — string-based backtracking.

## 10. Curated problems (10)

### 10.1 Subsets — LeetCode 78 — Medium
Direct pattern.

### 10.2 Permutations — LeetCode 46 — Medium
Direct pattern.

### 10.3 Combination Sum — LeetCode 39 — Medium
Direct pattern; watch the `dfs(i, ...)` vs `dfs(i + 1, ...)`.

### 10.4 Combinations — LeetCode 77 — Medium
C(n, k).

### 10.5 Generate Parentheses — LeetCode 22 — Medium
Add `(` when opens < n; add `)` when closes < opens.

### 10.6 Palindrome Partitioning — LeetCode 131 — Medium
Backtracking + palindrome check on every prefix.

### 10.7 Word Search — LeetCode 79 — Medium
See above.

### 10.8 N-Queens — LeetCode 51 — Hard
See above.

### 10.9 Sudoku Solver — LeetCode 37 — Hard
Backtracking + row/col/box constraint sets.

### 10.10 Restore IP Addresses — LeetCode 93 — Medium
Backtracking with 4 splits; each part 1–3 digits, 0–255, no leading zeros.

## 11. Quick-recall cheat sheet

- **Backtracking = DFS with undo.** Push -> recurse -> pop.
- **Skeleton:** `if solution -> record; if invalid -> return; for choice -> apply -> recurse -> undo`.
- **Prune early** — check constraints before recursing, not after.
- **Copy on record.** `res.push([...path])`, not `res.push(path)` — the same array is being mutated.
- **Sort before combination-sum family** — helps prune and dedupe.
- **Deduplication trick** — `if (i > start && cands[i] === cands[i - 1]) continue;` after sorting.
- **Interview flag:** any problem asking to "enumerate all ...", "count all ways to ...", or "solve this puzzle" -> reach for backtracking.
- **When exponential is too slow, try bitmask DP or memoization** — sometimes reformulating a backtracking problem into DP saves the day.
