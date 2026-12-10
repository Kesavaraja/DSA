# Combinatorics for DSA — Counting Without Enumerating

> **One-line summary:** How to count arrangements, choices, and sequences in closed form (nCr, nPr, Catalan) instead of enumerating them one by one. Essential for probability problems and for verifying your recursion bounds.

## 1. The Big Four

- **Factorial** `n! = 1 * 2 * 3 * ... * n`. Number of permutations of n distinct items.
- **Permutations** `P(n, k) = n! / (n-k)! ` — ordered arrangements of k items from n.
- **Combinations** `C(n, k) = n! / (k! * (n-k)!)` — unordered choices; the binomial coefficient.
- **Catalan numbers** `C_n = C(2n, n) / (n+1)` — count balanced parentheses, BST shapes, monotonic lattice paths, triangulations.

## 2. Common counts

| Question | Formula |
|---|---|
| Ways to arrange n distinct items | n! |
| Ways to arrange k from n (ordered) | n! / (n-k)! |
| Ways to choose k from n (unordered) | C(n, k) |
| Ways to place n distinct items in k distinct bins | k^n |
| Ways to partition n items into k non-empty groups | Stirling numbers of the second kind |
| Ways to arrange n items with repetition r1, r2, ...? | n! / (r1! * r2! * ...) |
| Number of balanced parenthesis strings of length 2n | Catalan C_n |
| Number of distinct BSTs with n nodes | Catalan C_n |
| Number of paths from (0,0) to (m,n) moving only right/down | C(m+n, m) |

## 3. Pascal's triangle & O(n^2) DP for nCr

```typescript
export function pascal(n: number): number[][] {
  const c: number[][] = [];
  for (let i = 0; i <= n; i++) {
    c.push(new Array(i + 1).fill(1));
    for (let j = 1; j < i; j++) c[i][j] = c[i - 1][j - 1] + c[i - 1][j];
  }
  return c;
}
```

`C(i, j) = C(i-1, j-1) + C(i-1, j)`. Fills in O(n^2).

## 4. nCr with large n modulo a prime

Precompute factorials + modular inverses.
```typescript
const MOD = 1_000_000_007n;

function powMod(a: bigint, e: bigint, m: bigint): bigint {
  let r = 1n; a %= m;
  while (e > 0n) { if (e & 1n) r = r * a % m; a = a * a % m; e >>= 1n; }
  return r;
}

export function nCrMod(n: number, r: number, mod = MOD): bigint {
  if (r < 0 || r > n) return 0n;
  const fact = new Array(n + 1).fill(1n);
  for (let i = 1; i <= n; i++) fact[i] = fact[i - 1] * BigInt(i) % mod;
  const inv = powMod(fact[r] * fact[n - r] % mod, mod - 2n, mod);
  return fact[n] * inv % mod;
}
```

O(n) preprocess, O(log mod) per query (Fermat inverse).

## 5. Catalan numbers

- Recurrence: `C_0 = 1`, `C_{n+1} = sum(C_i * C_{n-i})` for i = 0..n.
- Closed form: `C_n = (2n)! / ((n+1)! * n!)` = `C(2n, n) / (n+1)`.

Counts:
- Number of correctly nested parenthesis strings with n pairs.
- Number of BST shapes with n nodes.
- Number of triangulations of a convex (n+2)-gon.
- Number of monotonic lattice paths not crossing the diagonal.
- Number of "mountain ranges" of length 2n.

## 6. Common competitive tricks

- **Stars and bars** — number of ways to write n as an ordered sum of k non-negative integers = `C(n + k - 1, k - 1)`.
- **Inclusion-exclusion** — count objects satisfying some property by summing / subtracting overcounts.
- **Burnside's lemma / Polya enumeration** — count objects up to symmetry (rotations).
- **Pigeonhole principle** — if n+1 items into n boxes, some box has >= 2.

## 7. Where combinatorics shows up

- **Counting problems in interviews** — number of ways to X.
- **Probability problems** — expected value, coupon collector.
- **Complexity analysis** — knowing 2^n subsets, n! permutations.
- **Cryptography** — key-space sizes, birthday-paradox collision estimation.
- **Data science** — sampling probabilities, statistical tests.
- **Combinatorial game theory** — Nim, Grundy numbers.

## 8. Curated problems (7)

### 8.1 Unique Paths — LeetCode 62 — Medium
Direct: `C(m+n-2, m-1)`.

### 8.2 Pascal's Triangle — LeetCode 118 — Easy
Build the triangle.

### 8.3 Combinations — LeetCode 77 — Medium
Enumerate; count = C(n, k).

### 8.4 Number of Digit One — LeetCode 233 — Hard
Combinatorial count of "1" digit occurrences from 1 to N.

### 8.5 Count Palindromic Subsequences — LeetCode 730 — Hard
Combinatorial DP with 4-char alphabet.

### 8.6 Beautiful Arrangement II — LeetCode 667 — Medium
Constructive combinatorics.

### 8.7 Unique BSTs Count — LeetCode 96 — Medium
Catalan numbers.
```typescript
function numTrees(n: number): number {
  const dp = new Array(n + 1).fill(0);
  dp[0] = dp[1] = 1;
  for (let i = 2; i <= n; i++)
    for (let j = 0; j < i; j++) dp[i] += dp[j] * dp[i - 1 - j];
  return dp[n];
}
```

## 9. Quick-recall cheat sheet

- **n! = permutations of n distinct items. O(n!) explodes fast — n = 20 is the practical limit.**
- **C(n, k) = n! / (k! (n-k)!)** — unordered choices. Symmetry: `C(n, k) = C(n, n-k)`.
- **P(n, k) = n! / (n-k)!** — ordered choices.
- **Pascal's triangle: C(i, j) = C(i-1, j-1) + C(i-1, j)** — DP in O(n^2).
- **For big n mod p:** precompute factorials + Fermat inverses.
- **Catalan: balanced parens, BST shapes, non-crossing lattice paths.**
- **Stars and bars: `C(n + k - 1, k - 1)` non-negative integer compositions.**
- **Interview red flags:** "how many ways", "how many distinct", "count of X" — think combinatorial closed form before DP.
