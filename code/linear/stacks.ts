// Reference implementations for the Stacks chapter.

export class Stack<T> {
  private data: T[] = [];
  get size(): number { return this.data.length; }
  get isEmpty(): boolean { return this.data.length === 0; }
  push(x: T): void { this.data.push(x); }
  pop(): T | undefined { return this.data.pop(); }
  peek(): T | undefined { return this.data[this.data.length - 1]; }
}

export function isValid(s: string): boolean {
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const st: string[] = [];
  for (const c of s) {
    if (c in pairs) {
      if (st.pop() !== pairs[c]) return false;
    } else {
      st.push(c);
    }
  }
  return st.length === 0;
}

export class MinStack {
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

export function evalRPN(tokens: string[]): number {
  const st: number[] = [];
  for (const t of tokens) {
    if ("+-*/".includes(t) && t.length === 1) {
      const b = st.pop() as number;
      const a = st.pop() as number;
      st.push(t === "+" ? a + b : t === "-" ? a - b : t === "*" ? a * b : Math.trunc(a / b));
    } else {
      st.push(Number(t));
    }
  }
  return st[0];
}

export function dailyTemperatures(t: number[]): number[] {
  const res = new Array(t.length).fill(0);
  const st: number[] = [];
  for (let i = 0; i < t.length; i++) {
    while (st.length && t[i] > t[st[st.length - 1]]) {
      const j = st.pop() as number;
      res[j] = i - j;
    }
    st.push(i);
  }
  return res;
}

export function largestRectangleArea(heights: number[]): number {
  const st: number[] = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i];
    while (st.length && heights[st[st.length - 1]] > h) {
      const top = st.pop() as number;
      const width = st.length === 0 ? i : i - st[st.length - 1] - 1;
      best = Math.max(best, heights[top] * width);
    }
    st.push(i);
  }
  return best;
}

export function simplifyPath(path: string): string {
  const st: string[] = [];
  for (const p of path.split("/")) {
    if (p === "" || p === ".") continue;
    if (p === "..") st.pop();
    else st.push(p);
  }
  return "/" + st.join("/");
}
