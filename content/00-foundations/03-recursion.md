# Recursion — Solving a Problem by Solving a Smaller Version of Itself

> **One-line summary:** Recursion is when a function calls itself on a smaller piece of the same problem, and combines the smaller answers into the full answer. Almost every advanced topic in this book — trees, graphs, DP, divide-and-conquer — is built on it.

## 1. What is it? (Plain English)

Imagine you're standing in a supermarket queue and you don't know how many people are in front of you. You could count them by walking to the front and counting all the way back — annoying. Instead, you tap the shoulder of the person right in front of you and ask:

> *"How many people are ahead of you?"*

They ask the person in front of *them* the same question, and so on. Eventually the very first person in line answers *"zero — I'm at the front."* That answer travels back down the line: 0 → 1 → 2 → 3 → … until it reaches you. Now you know your position without ever looking beyond the person in front of you.

That is recursion:

- **Base case** — the trivial answer you don't need to recurse for. (*"I'm the first person; answer is 0."*)
- **Recursive case** — solve a smaller version of the same problem, then use its answer. (*"My answer = 1 + the answer of the person in front of me."*)

If a recursive function is missing a base case, it recurses forever and your program crashes with a stack-overflow error — the equivalent of the queue never ending.

## 2. Why does it exist? (The problem it solves)

Some problems are naturally recursive:

- **Trees** (folder hierarchies, DOM, ASTs) — a folder contains sub-folders, each of which contains sub-folders…
- **Graphs** (social networks, road maps) — a node has neighbors, each of which has neighbors…
- **Divide-and-conquer** algorithms (merge sort, quick sort, binary search) — split the input in halves, solve each half, combine.
- **Backtracking** — explore all possible arrangements (Sudoku solvers, N-Queens, permutation generation).
- **Mathematical definitions** — factorial, Fibonacci, GCD, Ackermann.

You *could* write all of these iteratively (using loops and an explicit stack), but the recursive version is usually 5× shorter and 10× more readable. The tradeoff is *stack space* — every recursive call adds a frame to the call stack, and the stack has a finite size (typically ~10,000 frames in Node.js before it throws `RangeError: Maximum call stack size exceeded`).

## 3. How it works (Intuition + the call stack)

Every time a function calls itself, JavaScript pushes a new **stack frame** onto the call stack. Each frame holds that call's local variables and where to return to. When a call finishes, its frame pops off and its return value flows back to the caller.

Let's trace `factorial(4)`:

```
factorial(4)
  -> 4 * factorial(3)
      -> 3 * factorial(2)
          -> 2 * factorial(1)
              -> 1 * factorial(0)
                  -> 1                       (base case)
              -> 1 * 1 = 1
          -> 2 * 1 = 2
      -> 3 * 2 = 6
  -> 4 * 6 = 24
```

The call stack grows 5 deep (`factorial(4)` through `factorial(0)`), then unwinds one frame at a time as each returns. That's why recursion depth ~= memory used.

### The two questions to ask for any recursive function

1. **What is the base case?** (The smallest input where the answer is obvious.)
2. **How do I reduce the problem to a smaller one?** (What smaller input do I recurse on, and how do I combine its answer with mine?)

If you can answer these two questions, you can write the function. That's it.

## 4. Core operations & complexity

Recursive complexity is usually described by a **recurrence relation** — an equation for `T(n)` in terms of smaller inputs.

| Pattern | Recurrence | Solution |
|---|---|---|
| Linear recursion (factorial, sum-list) | T(n) = T(n-1) + O(1) | O(n) |
| Binary recursion (naive Fibonacci) | T(n) = T(n-1) + T(n-2) + O(1) | O(phi^n) ~= O(2^n) |
| Divide-and-conquer (binary search) | T(n) = T(n/2) + O(1) | O(log n) |
| Divide-and-conquer (merge sort) | T(n) = 2 T(n/2) + O(n) | O(n log n) |
| Divide-and-conquer, no combine (tree traversal) | T(n) = 2 T(n/2) + O(1) | O(n) |
| n-ary branching (permutations) | T(n) = n · T(n-1) + O(n) | O(n! · n) |

Rule of thumb: **branching factor × depth = call count**. For depth d with branching b, you have roughly b^d calls. Add the work-per-call to get total time. Space is usually O(depth) for the call stack, plus whatever you store along the way.

**Master Theorem** (for the divide-and-conquer form `T(n) = a T(n/b) + O(n^d)`):

- If `d > log_b(a)` → **O(n^d)**
- If `d = log_b(a)` → **O(n^d · log n)**
- If `d < log_b(a)` → **O(n^(log_b a))**

You do NOT need to memorize this for interviews — you'll compute complexities by tracing the recursion tree. But knowing it exists means you can look it up when you need it.

## 5. Implementation in JavaScript / TypeScript

Six canonical recursive patterns. Read them all — every advanced topic reuses these shapes.

```typescript
// -- (1) Linear recursion: factorial -------------------------------------
export function factorial(n: number): number {
  if (n <= 1) return 1;                 // base case
  return n * factorial(n - 1);          // recursive case
}
// Time O(n), Space O(n) (call stack).


// -- (2) Multiple base cases: Fibonacci ----------------------------------
export function fib(n: number): number {
  if (n === 0) return 0;
  if (n === 1) return 1;
  return fib(n - 1) + fib(n - 2);
}
// Time O(2^n) — do NOT call with n > ~40. The DP chapter shows how to fix.


// -- (3) Divide-and-conquer: binary search on a sorted array -------------
export function binarySearch(arr: number[], target: number, lo = 0, hi = arr.length - 1): number {
  if (lo > hi) return -1;               // base case: nothing left
  const mid = (lo + hi) >>> 1;
  if (arr[mid] === target) return mid;
  return arr[mid] < target
    ? binarySearch(arr, target, mid + 1, hi)
    : binarySearch(arr, target, lo, mid - 1);
}
// Time O(log n), Space O(log n) (call depth).


// -- (4) Tree recursion: sum every node in a binary tree -----------------
type TreeNode = { value: number; left: TreeNode | null; right: TreeNode | null };

export function sumTree(node: TreeNode | null): number {
  if (node === null) return 0;
  return node.value + sumTree(node.left) + sumTree(node.right);
}
// Time O(n), Space O(h) where h is tree height.


// -- (5) Backtracking: generate all subsets of a set ---------------------
export function subsets<T>(items: T[]): T[][] {
  const result: T[][] = [];
  const helper = (index: number, current: T[]) => {
    if (index === items.length) {
      result.push([...current]);
      return;
    }
    // choice A: don't include items[index]
    helper(index + 1, current);
    // choice B: include items[index]
    current.push(items[index]);
    helper(index + 1, current);
    current.pop();                     // undo — this is the "backtrack"
  };
  helper(0, []);
  return result;
}
// Time O(2^n · n), Space O(2^n · n) for the output.


// -- (6) Tail-recursive style (accumulator pattern) ----------------------
export function sumList(arr: number[], i = 0, acc = 0): number {
  if (i === arr.length) return acc;
  return sumList(arr, i + 1, acc + arr[i]);
}
// Time O(n). Space O(n) in JS (V8 does not optimize tail calls).
// In languages that DO optimize tail calls (Scheme, Erlang), this is O(1) space.
```

## 6. Pros and Cons

**Pros**
- Extremely readable for problems with self-similar structure. Ten lines of recursion often replace fifty lines of iteration.
- Matches problem shape naturally: trees, graphs, divide-and-conquer, backtracking, DP — the natural formulation is recursive.
- Encourages *mathematical* thinking about a problem (base case + inductive step), which often surfaces the correct solution faster than iterative brainstorming.

**Cons**
- **Stack overflow risk.** JavaScript's default stack is ~10,000 frames. Deep recursion on large inputs crashes. For expected depth > ~5,000, convert to iteration with an explicit stack.
- **Overhead.** A function call is more expensive than a loop iteration (frame allocation, argument copying). Small functions in tight loops are often 2–3× slower recursive than iterative.
- **Naïve recursion can explode.** `fib(50)` recursively takes minutes because it re-solves the same sub-problems billions of times. Fix: memoization (covered in DP chapter).
- **Debugging can be harder** — you're walking a tree of calls, not a linear flow.

**Decision rule:** Start with the recursive solution because it's easier to reason about. Convert to iteration only when profiling proves recursion is the bottleneck, or the input depth risks a stack overflow.

## 7. Where it's used in the real world

- **React reconciler.** React walks the virtual-DOM tree recursively to diff and commit changes.
- **File-system tools.** `find`, `du`, `rsync`, `git status` — all recurse into subdirectories.
- **Compilers & interpreters.** Every parser and every AST walker is recursive. Babel, TypeScript's compiler, ESLint, Prettier — all recursive.
- **JSON.stringify / JSON.parse.** Recursive by definition (JSON is a nested structure).
- **Chess, Go, Sudoku engines.** Alpha-beta minimax and backtracking — pure recursion.
- **CSS engines / layout engines.** Walk the box tree recursively.
- **Git internal commands.** `git log`, `git ancestry-path`, `git merge-base` traverse the commit DAG recursively.
- **DNS resolution.** A recursive resolver queries authoritative servers on your behalf until it finds the answer.
- **Fractals in graphics.** Sierpinski triangle, Mandelbrot rendering, procedural terrain — recursion is the whole idea.

## 8. Common variations / related structures

- [Divide and conquer](../05-techniques/05-divide-and-conquer.md) — the algorithmic pattern most tightly bound to recursion.
- [Dynamic Programming](../06-paradigms/02-dynamic-programming.md) — recursion + memoization; how to turn O(2^n) into O(n) or O(n^2).
- [Backtracking](../06-paradigms/03-backtracking.md) — recursion that explores a search tree with an "undo" step.
- [Tree traversals](../02-trees/03-traversals.md) — recursive pre-, in-, post-order.

## 9. Interview patterns this unlocks

Six of the [14 patterns](../10-interview-prep/01-14-patterns.md) are direct recursion: **Tree BFS, Tree DFS, Subsets, Modified binary search, K-way merge, DP**. If recursion feels shaky, all six will feel shaky.

## 10. Curated problems (10)

For each: think through the base case and recursive case *before* coding. Solutions in the [`code/foundations/recursion`](../../code/foundations/recursion) folder.

### 10.1 Power of a number — `pow(x, n)` — LeetCode 50 — Medium
Compute x^n in O(log n) time using recursion.
**Hint:** x^n = (x^(n/2))^2 if n even; x · x^(n-1) if n odd.
**Complexity:** O(log n) time, O(log n) space.
```typescript
function myPow(x: number, n: number): number {
  if (n === 0) return 1;
  if (n < 0) return 1 / myPow(x, -n);
  const half = myPow(x, Math.floor(n / 2));
  return n % 2 === 0 ? half * half : half * half * x;
}
```
**Pitfall:** naïve `x * myPow(x, n - 1)` is O(n) and stack-overflows for large n.

### 10.2 Reverse a string — Easy
**Approach:** recurse on the tail, append the head.
```typescript
function reverseStr(s: string): string {
  if (s.length <= 1) return s;
  return reverseStr(s.slice(1)) + s[0];
}
```
**Complexity:** O(n^2) with `.slice` — for O(n) use two-pointer iteration. This is a good "recursion is not always the best answer" example.

### 10.3 Fibonacci in O(n) using memoization — LeetCode 509 — Easy
```typescript
function fib(n: number, memo: number[] = []): number {
  if (n <= 1) return n;
  if (memo[n] !== undefined) return memo[n];
  return (memo[n] = fib(n - 1, memo) + fib(n - 2, memo));
}
```
**Complexity:** O(n) time and space. The memo array turns O(2^n) into O(n).

### 10.4 Sum of digits of a number — Easy
```typescript
function sumOfDigits(n: number): number {
  if (n < 10) return n;
  return (n % 10) + sumOfDigits(Math.floor(n / 10));
}
```
**Complexity:** O(log_1_0 n).

### 10.5 Generate all permutations of a string — LeetCode 46 (list variant) — Medium
```typescript
function permutations(str: string): string[] {
  if (str.length <= 1) return [str];
  const result: string[] = [];
  for (let i = 0; i < str.length; i++) {
    const rest = str.slice(0, i) + str.slice(i + 1);
    for (const p of permutations(rest)) result.push(str[i] + p);
  }
  return result;
}
```
**Complexity:** O(n! · n).
**Pitfall:** for strings with duplicates, dedupe with a `Set` or skip equal characters.

### 10.6 Tower of Hanoi — Classic
Move n disks from peg A to C using B as auxiliary.
```typescript
function hanoi(n: number, from: string, via: string, to: string, moves: string[] = []): string[] {
  if (n === 0) return moves;
  hanoi(n - 1, from, to, via, moves);
  moves.push(`${from} → ${to}`);
  hanoi(n - 1, via, from, to, moves);
  return moves;
}
```
**Complexity:** O(2^n) moves — provably minimum.

### 10.7 Flatten a nested array — Easy/Medium
```typescript
function flatten(arr: any[]): any[] {
  const result: any[] = [];
  for (const item of arr) {
    if (Array.isArray(item)) result.push(...flatten(item));
    else result.push(item);
  }
  return result;
}
```
**Complexity:** O(total elements). **Pitfall:** for extremely deep arrays, convert to iterative with an explicit stack to avoid overflow.

### 10.8 Check if a string is a palindrome — Easy
```typescript
function isPalindrome(s: string, lo = 0, hi = s.length - 1): boolean {
  if (lo >= hi) return true;
  if (s[lo] !== s[hi]) return false;
  return isPalindrome(s, lo + 1, hi - 1);
}
```
**Complexity:** O(n) time, O(n) space (stack). Iterative version is O(1) space.

### 10.9 Count paths in a grid — LeetCode 62 (unique paths) — Medium
Number of paths from top-left to bottom-right of an m×n grid moving only right or down.
```typescript
function uniquePaths(m: number, n: number, memo = new Map<string, number>()): number {
  if (m === 1 || n === 1) return 1;
  const key = `${m},${n}`;
  if (memo.has(key)) return memo.get(key)!;
  const res = uniquePaths(m - 1, n, memo) + uniquePaths(m, n - 1, memo);
  memo.set(key, res);
  return res;
}
```
**Complexity:** O(m · n) with memoization, O(2^(m+n)) without.

### 10.10 Merge two sorted linked lists recursively — LeetCode 21 — Easy
```typescript
type ListNode = { val: number; next: ListNode | null };

function mergeTwoLists(l1: ListNode | null, l2: ListNode | null): ListNode | null {
  if (!l1) return l2;
  if (!l2) return l1;
  if (l1.val <= l2.val) {
    l1.next = mergeTwoLists(l1.next, l2);
    return l1;
  }
  l2.next = mergeTwoLists(l1, l2.next);
  return l2;
}
```
**Complexity:** O(n + m) time, O(n + m) stack space.

## 11. Quick-recall cheat sheet

- **Every recursive function has two parts:** base case (stop condition) + recursive case (smaller subproblem).
- **The call stack holds one frame per active call.** Depth = memory. JS caps at ~10k frames.
- **JS does not optimize tail calls.** Tail-recursive style is stylistic, not performant.
- **Complexity of recursion = branching^depth × work-per-call.** Draw the recursion tree if unsure.
- **Naïve overlapping subproblems → exponential.** Fix with memoization (cache results by arguments).
- **Convert to iteration** if depth might exceed a few thousand, or if profiling flags it.
- **When to reach for recursion first:** trees, graphs, divide-and-conquer, backtracking, DP.
- **The two questions to always ask:** *"What's the smallest input where the answer is obvious?"* and *"What smaller input can I recurse on, and how do I combine its result?"*
