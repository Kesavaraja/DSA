# Complexity Analysis — Big-O, and the Language of "Fast"

> **One-line summary:** Big-O is the shorthand engineers use to describe *how the running time (or memory) of an algorithm grows as the input gets bigger*. Learn it once; you will use it every day for the rest of your career.

## 1. What is it? (Plain English)

Suppose I hand you a shuffled deck of playing cards and ask you to find the Queen of Hearts.

- **52 cards:** you'll find it in seconds.
- **520 cards:** takes about 10× longer.
- **5,200 cards:** about 100× longer.
- **5,200,000 cards:** you'd still be looking tomorrow.

The time grows *proportionally to the number of cards*. In Big-O we write this as **O(n)** — read *"order of n"* — where n is the input size. It doesn't mean "takes exactly n seconds"; it means *"as n gets bigger, time grows in a straight line with n"*.

Now change the game: the deck is sorted, and I let you flip open the middle card and use it to decide which half to keep. You throw away half the deck every step.

- 52 cards → at most 6 steps.
- 5,200 cards → at most 13 steps.
- 5,200,000 cards → at most 23 steps.

This grows *incredibly slowly*. In Big-O we write it as **O(log n)** — logarithmic. This is the difference between an algorithm that scales to a planet's worth of data and one that dies at ten thousand records.

**Big-O describes how an algorithm's cost grows with input size, ignoring constants and small terms.** It's how engineers reason about performance without running the code.

## 2. Why does it exist? (The problem it solves)

Without a common language, "fast" is useless. Faster on which machine? On which input? Under which OS? A benchmark on your laptop tells you very little about how your code will behave on a production server handling a million requests per hour.

Big-O gives us a *machine-independent, input-independent* way to reason about scaling. It answers *"if my input doubles, will my code slow down 2×, 4×, or something insane?"* — and that answer is often more important than any microbenchmark, because it predicts what happens when your app is popular.

## 3. How it works (Intuition)

Think of Big-O as **the shape of the growth curve**, not the exact time.

| Notation | Called | Growth on 1000× more input | Vibe |
|---|---|---|---|
| **O(1)** | Constant | Same time | Ideal. Hash-table lookup. |
| **O(log n)** | Logarithmic | ~10× more time | Excellent. Binary search. |
| **O(n)** | Linear | 1000× more time | Fine for most things. Single loop. |
| **O(n log n)** | Linearithmic | ~13,000× more time | The best sorting algorithms live here. |
| **O(n^2)** | Quadratic | 1,000,000× more time | Nested loops. Dies past ~10^4 items. |
| **O(n^3)** | Cubic | 10^9× more time | Triple-nested loops. Dies past ~10^3 items. |
| **O(2^n)** | Exponential | Universe-heat-death time | Recursion with no memoization, brute-force subsets. |
| **O(n!)** | Factorial | Same, but worse | Brute-force permutations (all orderings of a list). |

**Rule of thumb** for a competitive-programming or interview setting (~1-second CPU budget):

| Input size (n) | Max complexity you can get away with |
|---|---|
| n <= 10 | O(n!), O(n^6) |
| n <= 20 | O(2^n · n) |
| n <= 500 | O(n^3) |
| n <= 5,000 | O(n^2) |
| n <= 10^6 | O(n log n) |
| n <= 10^8 | O(n) |
| n > 10^8 | O(log n) or O(1) |

Memorize this table. Interviewers use it silently, and you should too — it tells you *immediately* what class of algorithm you need before you write a line of code.

### Big-O, Big-Theta, Big-Omega — what's the difference?

- **Big-O (O)** — the *upper bound*. "At worst, no worse than this."
- **Big-Omega (Omega)** — the *lower bound*. "At best, no better than this."
- **Big-Theta (Theta)** — *tight bound*. Both upper and lower. "This is exactly how it grows."

In practice, engineers say "Big-O" for all three, and it's usually clear from context. Only academic papers and hard interviews will nit-pick.

### Amortized analysis (important, often missed)

Some operations are *usually* cheap but *occasionally* expensive. **Amortized complexity** averages the cost over many operations.

Classic example: JavaScript's `Array.prototype.push`. Most of the time it's O(1). But when the array runs out of internal capacity, the runtime allocates a bigger array and copies everything — that one push is O(n). It sounds bad, but because expensive pushes get rarer as the array grows (capacity doubles each time), the *average* cost stays O(1). So we say `push` is **amortized O(1)**.

You'll meet this again with hash-table resizing and dynamic-array data structures.

### Space complexity

Same notation, but for memory instead of time. `let x = new Array(n)` uses O(n) space. Recursion uses O(depth) space (each recursive call adds a stack frame). Constants of memory (like a few variables) are O(1).

Don't ignore space — an O(n) time algorithm that uses O(n^2) memory can still crash your service.

## 4. Core operations & complexity

Not applicable — this chapter *defines* the complexity table you'll see in every other chapter.

## 5. Reading code and writing down its Big-O

Practice this on every snippet you see. It becomes automatic in a few weeks.

```typescript
// (a) One loop over the input → O(n) time, O(1) space.
function sum(arr: number[]): number {
  let total = 0;
  for (const x of arr) total += x;
  return total;
}

// (b) Nested loop → O(n^2) time.
function hasDuplicatePairs(arr: number[]): boolean {
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] === arr[j]) return true;
    }
  }
  return false;
}

// (c) Loop that halves the range each step → O(log n) time.
function binarySearch(sorted: number[], target: number): number {
  let lo = 0, hi = sorted.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

// (d) Loop of length n, with a log-n operation inside → O(n log n).
function sortEach(arrs: number[][]): number[][] {
  return arrs.map(a => [...a].sort((x, y) => x - y));
  // .sort is O(k log k) where k is that sub-array's length.
}

// (e) Recursion that branches twice with no memoization → O(2^n).
function fibSlow(n: number): number {
  if (n <= 1) return n;
  return fibSlow(n - 1) + fibSlow(n - 2);
}
// fibSlow(40) is fine. fibSlow(50) takes ~1 minute. fibSlow(70) takes years.
// Fix: memoization → O(n). We cover this in the DP chapter.

// (f) Recursion with memoization → O(n) time, O(n) space (memo cache + call stack).
function fibFast(n: number, memo = new Map<number, number>()): number {
  if (n <= 1) return n;
  if (memo.has(n)) return memo.get(n)!;
  const result = fibFast(n - 1, memo) + fibFast(n - 2, memo);
  memo.set(n, result);
  return result;
}
```

**Reading rule of thumb:**
- Sequential blocks → **add** their complexities, keep the biggest (O(n) + O(n^2) = O(n^2)).
- Nested blocks → **multiply** their complexities.
- Loop that halves/doubles input → log n factor.
- Constants (including 1000× multipliers) are dropped in Big-O. O(1000n) = O(n).

## 6. Pros and Cons (of using Big-O to think about performance)

**Pros**
- Universal. Works across languages, OSes, and hardware generations.
- Predictive. Tells you what will happen at scale before you deploy.
- Fast to communicate. "This function is O(n^2)" says more in three seconds than a benchmark does in three minutes.

**Cons**
- Ignores constants and low-order terms — so a "worse Big-O" algorithm can beat a "better" one at small n. (Insertion sort beats quicksort for n < ~20; standard-library sorts use insertion sort inside quicksort for that reason.)
- Says nothing about *cache friendliness*, branch prediction, or memory allocation overhead — real-world performance sometimes surprises the theory.
- Worst-case isn't always what matters. A hash table is O(n) worst case (all keys collide) but almost always O(1) in practice.

Rule: **use Big-O to pick the class of algorithm; use benchmarks to tune the winner.**

## 7. Where it's used in the real world

- **Every job interview at every serious tech company.** Being able to say "that solution is O(n^2), let me improve it to O(n log n)" is table stakes.
- **Code review at Google, Meta, Netflix, Stripe.** Reviewers will absolutely block a PR that introduces an O(n^2) loop over a user list.
- **Database query planners** (PostgreSQL's `EXPLAIN`, MySQL's `EXPLAIN ANALYZE`) show estimated *cost* — a direct application of complexity analysis. Understanding Big-O helps you read query plans.
- **Cloud cost optimization.** An O(n^2) job over a growing dataset is often the reason an AWS bill jumps 10× in a month. Rewriting to O(n log n) can be the single most valuable change an engineer makes.
- **Real-time systems** (gaming, trading, streaming) use complexity budgets — *"this function must be O(log n) or the frame rate drops."*
- **Cryptography.** Encryption schemes are considered "secure" precisely when the best-known attack is *exponential* in the key length.

## 8. Common variations / related topics

- [Recursion](./03-recursion.md) — the next chapter. You must be comfortable analyzing recursive complexity (using recurrence relations) for trees, graphs, and DP.
- [Sorting algorithms](../04-sorting-searching/01-sorting.md) — canonical comparison of O(n^2), O(n log n), and O(n) sorts.
- [Dynamic Programming](../06-paradigms/02-dynamic-programming.md) — the art of turning O(2^n) into O(n) or O(n^2) via memoization.

## 9. Interview patterns this unlocks

Every pattern in the [14 patterns](../10-interview-prep/01-14-patterns.md) chapter is defined by its target complexity. You will hear phrases like *"do it in O(n) with a sliding window"* or *"reduce it to O(log n) with modified binary search"* — these become natural once Big-O is in your bones.

## 10. Practice problems (do these before moving on)

For each snippet, write down its time and space complexity. Answers below — but no peeking until you've committed to an answer.

### 10.1
```typescript
function q1(n: number) {
  let s = 0;
  for (let i = 0; i < n; i++) s += i;
  for (let j = 0; j < n; j++) s += j;
  return s;
}
```

### 10.2
```typescript
function q2(matrix: number[][]) {
  let max = -Infinity;
  for (const row of matrix)
    for (const x of row)
      if (x > max) max = x;
  return max;
}
// Given an n × m matrix.
```

### 10.3
```typescript
function q3(n: number) {
  for (let i = 1; i < n; i *= 2) console.log(i);
}
```

### 10.4
```typescript
function q4(arr: number[]) {
  const seen = new Set<number>();
  for (const x of arr) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}
```

### 10.5
```typescript
function q5(n: number) {
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      for (let k = 0; k < n; k++) {}
}
```

### 10.6
```typescript
function q6(arr: number[]) {
  arr.sort((a, b) => a - b);
  let left = 0, right = arr.length - 1;
  while (left < right) {
    if (arr[left] + arr[right] === 0) return true;
    if (arr[left] + arr[right] < 0) left++;
    else right--;
  }
  return false;
}
```

### 10.7
```typescript
function q7(str: string) {
  const results: string[] = [];
  const helper = (path: string, remaining: string) => {
    if (!remaining) { results.push(path); return; }
    for (let i = 0; i < remaining.length; i++)
      helper(path + remaining[i], remaining.slice(0, i) + remaining.slice(i + 1));
  };
  helper("", str);
  return results;
}
// Given a string of length n. (Hint: this generates all permutations.)
```

### 10.8
```typescript
function q8(n: number) {
  if (n <= 0) return 0;
  return q8(n - 1) + n;
}
```

### 10.9
```typescript
function q9(n: number) {
  for (let i = 0; i < n; i++) {
    for (let j = 1; j < n; j *= 2) {}
  }
}
```

### 10.10
```typescript
function q10(arr: number[]) {
  const result: number[] = [];
  for (const x of arr) result.push(x * 2);
  for (const y of result) console.log(y);
  return result;
}
```

### Answers

1. **O(n) time, O(1) space.** Two separate loops of length n → n + n = 2n → drop the constant.
2. **O(n·m) time, O(1) space.** Visits each cell exactly once. If it were square (n × n), we'd say O(n^2).
3. **O(log n) time, O(1) space.** `i` doubles each step, so it hits log_2 n values before exceeding n.
4. **O(n) time, O(n) space.** One pass; the set can grow to n entries.
5. **O(n^3) time, O(1) space.** Triple-nested loop over n. Dies past ~10^3.
6. **O(n log n) time** (dominated by the sort), **O(1) extra space** if the sort is in-place (JS's is implementation-defined; often O(log n) stack for TimSort/quicksort variants).
7. **O(n! · n) time, O(n! · n) space.** n! permutations, each of length n. Do not run this for n > 10.
8. **O(n) time, O(n) space.** n recursive calls, each adding a stack frame.
9. **O(n log n) time, O(1) space.** Outer loop n; inner loop log n.
10. **O(n) time, O(n) space.** Two sequential loops of length n → still linear.

If you got 8+ correct, you are ready for the rest of the book. If not, redo them tomorrow. This muscle *has* to be automatic.

## 11. Quick-recall cheat sheet

- **Big-O** describes *growth* as input grows. Drop constants, keep the largest term.
- **Common classes** (best → worst): O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(n^3) < O(2^n) < O(n!).
- **Nested loops → multiply** their complexities. **Sequential blocks → keep the biggest.**
- **Halving input each step → log n factor.**
- **Recursion complexity ~= (branching factor)^(depth), unless memoized.**
- **Interview-safe upper bounds** on n: n<=10 → O(n!), n<=20 → O(2^n), n<=500 → O(n^3), n<=5k → O(n^2), n<=10^6 → O(n log n), n<=10^8 → O(n).
- **Amortized O(1)** = usually cheap, rarely expensive, cheap on average. (`Array.push`, hash-table insert.)
- Always name **both time and space**. An O(n) time algorithm using O(n^2) memory can still crash.
