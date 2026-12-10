# Stacks — Last In, First Out

> **One-line summary:** A stack is a container where you only add and remove from the top — LIFO. Simple, ubiquitous, and the backbone of function calls, undo history, expression evaluation, and depth-first search.

## 1. What is it? (Plain English)

Think of a stack of dinner plates. You put a new plate on top; when you need one, you take from the top. You can't slip a plate out from the middle without a mess. That's a stack: **Last In, First Out**.

Only three operations matter:
- **push(x)** — put x on top.
- **pop()** — remove and return the top.
- **peek() / top()** — look at the top without removing.

All three are O(1).

## 2. Why does it exist? (The problem it solves)

Many problems have a *"last-thing-first-thing-out"* nature: matching brackets, undoing actions, reversing something, tracking function calls. A stack encodes that pattern directly. Without stacks you'd manually track "the last thing I saw" in a variable or a growing array — with a stack the intent is clear and the operations are O(1).

The single most important use is **the call stack** itself. Every function call in every program pushes a frame; every return pops one. Recursion works because the stack remembers where to resume.

## 3. How it works (Intuition)

![Stack operations](assets/diagrams/stack-lifo.svg)

A stack is just an array where you only touch the last element.

```
push(1)  push(2)  push(3)  pop() -> 3   peek() -> 2
--- top:  1        2        3            2               2
                            2            2               1
                            1            1
```

Two common implementations:
1. **Backed by a dynamic array.** `push` = `arr.push`, `pop` = `arr.pop`. Both O(1) amortized. Cache-friendly.
2. **Backed by a linked list.** `push` = pushFront, `pop` = popFront. Both O(1) exact. More memory per element.

In JavaScript, use an array. `arr.push()` and `arr.pop()` are your stack operations. Do NOT use `arr.shift()` (removes from front) — that's O(n).

## 4. Core operations & complexity

| Operation | Time | Space | Notes |
|---|---|---|---|
| push | O(1) amortized | O(1) | O(n) on rare resize. |
| pop | O(1) | O(1) | |
| peek / top | O(1) | O(1) | |
| isEmpty | O(1) | O(1) | |
| size | O(1) | O(1) | |
| search for x | O(n) | O(1) | Anti-pattern — you're using the wrong DS. |

## 5. Implementation in JavaScript / TypeScript

```typescript
// The idiomatic JS stack: just use an array.
const stack: number[] = [];
stack.push(1); stack.push(2); stack.push(3);
stack.pop();           // 3
stack[stack.length - 1]; // 2 (peek)

// If you want a real class for clarity:
export class Stack<T> {
  private data: T[] = [];
  get size(): number { return this.data.length; }
  get isEmpty(): boolean { return this.data.length === 0; }
  push(x: T): void { this.data.push(x); }
  pop(): T | undefined { return this.data.pop(); }
  peek(): T | undefined { return this.data[this.data.length - 1]; }
}
```

## 6. Pros and Cons

**Pros**
- **All operations O(1).**
- **Trivially simple.** No pointer arithmetic, no rebalancing.
- **Fits many problem patterns naturally** — parsing, DFS, backtracking, undo.

**Cons**
- **You can only touch the top.** Wrong choice if you need to inspect or modify anything below.
- **No random access.**
- **Not thread-safe** by default in most languages; concurrent push/pop needs a lock.

## 7. Where it's used in the real world

- **Function call stack** — every recursive call, every method invocation.
- **Undo/redo in every editor** — one stack for undo, another for redo.
- **Browser back/forward buttons** — two stacks (back history, forward history).
- **Expression evaluation and parsing.** Shunting-yard algorithm, recursive-descent parsers.
- **Backtracking** — Sudoku solvers, N-Queens, maze solvers.
- **Depth-first search on graphs and trees** — either explicit stack or recursion (which uses the call stack).
- **JavaScript engines' VM** — V8 has an operand stack for bytecode.
- **Assembly language** — `push`, `pop`, `call`, `ret` all manipulate the CPU stack.

## 8. Common variations / related structures

- **Min-stack / max-stack** — auxiliary stack tracks the min or max seen so far in O(1).
- **Monotonic stack** — stack whose values are always increasing or decreasing; solves "next greater element" style problems in O(n).
- [Queue](./05-queues.md) — the FIFO counterpart.
- **Deque** — allows push/pop at both ends; a superset of stack and queue.
- [Recursion](../00-foundations/03-recursion.md) — uses the call stack implicitly; any recursive algorithm can be rewritten with an explicit stack.

## 9. Interview patterns this unlocks

- **Balanced brackets / parentheses** — pop on open matching close.
- **Next greater/smaller element** — monotonic stack.
- **Histogram / rectangle problems** — largest rectangle in histogram, trapping rain water (alternative solution).
- **Iterative tree traversal** — replace recursion with explicit stack.
- **Expression evaluation** — postfix, infix-to-postfix.

## 10. Curated problems (10)

### 10.1 Valid Parentheses — LeetCode 20 — Easy
Given a string of `(){}[]`, decide if brackets are balanced.
**Approach:** push opens, on close pop and check match.
**Complexity:** O(n) time, O(n) space.
```typescript
function isValid(s: string): boolean {
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const st: string[] = [];
  for (const c of s) {
    if (c in pairs) { if (st.pop() !== pairs[c]) return false; }
    else st.push(c);
  }
  return st.length === 0;
}
```

### 10.2 Min Stack — LeetCode 155 — Medium
Design a stack supporting `getMin()` in O(1).
**Approach:** parallel stack tracking min so far.
**Complexity:** all ops O(1).
```typescript
class MinStack {
  private stack: number[] = [];
  private mins: number[] = [];
  push(x: number): void {
    this.stack.push(x);
    this.mins.push(this.mins.length === 0 ? x : Math.min(x, this.mins[this.mins.length - 1]));
  }
  pop(): void { this.stack.pop(); this.mins.pop(); }
  top(): number { return this.stack[this.stack.length - 1]; }
  getMin(): number { return this.mins[this.mins.length - 1]; }
}
```

### 10.3 Evaluate Reverse Polish Notation — LeetCode 150 — Medium
`["2","1","+","3","*"]` -> 9
**Approach:** push numbers, on operator pop two and push result.
**Complexity:** O(n).
```typescript
function evalRPN(tokens: string[]): number {
  const st: number[] = [];
  for (const t of tokens) {
    if ("+-*/".includes(t) && t.length === 1) {
      const b = st.pop()!, a = st.pop()!;
      st.push(t === "+" ? a + b : t === "-" ? a - b : t === "*" ? a * b : Math.trunc(a / b));
    } else st.push(Number(t));
  }
  return st[0];
}
```

### 10.4 Daily Temperatures — LeetCode 739 — Medium
For each day, how many days until a warmer temperature.
**Approach:** monotonic decreasing stack of indices.
**Complexity:** O(n).
```typescript
function dailyTemperatures(t: number[]): number[] {
  const res = new Array(t.length).fill(0);
  const st: number[] = [];
  for (let i = 0; i < t.length; i++) {
    while (st.length && t[i] > t[st[st.length - 1]]) {
      const j = st.pop()!;
      res[j] = i - j;
    }
    st.push(i);
  }
  return res;
}
```

### 10.5 Next Greater Element I — LeetCode 496 — Easy
Same idea as daily temperatures, applied to a subset lookup.

### 10.6 Largest Rectangle in Histogram — LeetCode 84 — Hard
**Approach:** monotonic increasing stack of indices; when we see a smaller bar, pop and compute rectangles.
**Complexity:** O(n).
```typescript
function largestRectangleArea(heights: number[]): number {
  const st: number[] = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i];
    while (st.length && heights[st[st.length - 1]] > h) {
      const top = st.pop()!;
      const width = st.length === 0 ? i : i - st[st.length - 1] - 1;
      best = Math.max(best, heights[top] * width);
    }
    st.push(i);
  }
  return best;
}
```

### 10.7 Implement Queue using Stacks — LeetCode 232 — Easy
Two stacks: inbox and outbox. Push to inbox; on pop, if outbox empty transfer all inbox to outbox.
Amortized O(1) per op.

### 10.8 Simplify Path — LeetCode 71 — Medium
Given a Unix path like `/a/./b/../c/`, canonicalize.
**Approach:** split by `/`; push components; on `..` pop; skip `.` and empties.
```typescript
function simplifyPath(path: string): string {
  const st: string[] = [];
  for (const p of path.split("/")) {
    if (p === "" || p === ".") continue;
    if (p === "..") st.pop();
    else st.push(p);
  }
  return "/" + st.join("/");
}
```

### 10.9 Decode String — LeetCode 394 — Medium
`3[a2[bc]]` -> `abcbcabcbcabcbc`.
**Approach:** two stacks — one for repetition counts, one for partial strings.

### 10.10 Basic Calculator II — LeetCode 227 — Medium
Evaluate `"3+2*2"` respecting precedence, no parens.
**Approach:** stack of numbers; on `+/-` push signed number; on `*/` pop, apply, push.

## 11. Quick-recall cheat sheet

- **LIFO — push/pop/peek all O(1).**
- **In JS, `Array.push`/`Array.pop` is your stack.** Never use `shift` — it's O(n).
- **Monotonic stack** — one of the most-tested patterns: next greater/smaller, histogram, water trap.
- **Any recursive algorithm can be rewritten iteratively with an explicit stack** — sometimes necessary to avoid stack overflow.
- **Undo/redo, balanced brackets, DFS, expression eval** — always reach for a stack first.
