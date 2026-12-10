// Binary heap (min or max via comparator).

export class Heap<T> {
  private data: T[] = [];
  constructor(private cmp: (a: T, b: T) => number = ((a: unknown, b: unknown) => (a as number) - (b as number))) {}

  get size(): number { return this.data.length; }
  peek(): T | undefined { return this.data[0]; }

  push(v: T): void {
    this.data.push(v);
    this.siftUp(this.data.length - 1);
  }

  pop(): T | undefined {
    if (!this.data.length) return undefined;
    const top = this.data[0];
    const last = this.data.pop() as T;
    if (this.data.length) {
      this.data[0] = last;
      this.siftDown(0);
    }
    return top;
  }

  static from<T>(items: Iterable<T>, cmp?: (a: T, b: T) => number): Heap<T> {
    const h = new Heap<T>(cmp);
    h.data = [...items];
    for (let i = (h.data.length >> 1) - 1; i >= 0; i--) h.siftDown(i);
    return h;
  }

  private siftUp(i: number): void {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.cmp(this.data[i], this.data[p]) < 0) {
        [this.data[i], this.data[p]] = [this.data[p], this.data[i]];
        i = p;
      } else break;
    }
  }

  private siftDown(i: number): void {
    const n = this.data.length;
    while (true) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let smallest = i;
      if (l < n && this.cmp(this.data[l], this.data[smallest]) < 0) smallest = l;
      if (r < n && this.cmp(this.data[r], this.data[smallest]) < 0) smallest = r;
      if (smallest === i) break;
      [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
      i = smallest;
    }
  }
}

// Interview problems

export function findKthLargest(nums: number[], k: number): number {
  const h = new Heap<number>((a, b) => a - b);
  for (const n of nums) {
    h.push(n);
    if (h.size > k) h.pop();
  }
  return h.peek() as number;
}

export function minMeetingRooms(intervals: number[][]): number {
  intervals.sort((a, b) => a[0] - b[0]);
  const h = new Heap<number>((a, b) => a - b);
  for (const [s, e] of intervals) {
    if (h.size && (h.peek() as number) <= s) h.pop();
    h.push(e);
  }
  return h.size;
}

export class MedianFinder {
  private lo = new Heap<number>((a, b) => b - a); // max-heap
  private hi = new Heap<number>((a, b) => a - b); // min-heap

  addNum(n: number): void {
    this.lo.push(n);
    this.hi.push(this.lo.pop() as number);
    if (this.hi.size > this.lo.size) this.lo.push(this.hi.pop() as number);
  }

  findMedian(): number {
    return this.lo.size > this.hi.size
      ? (this.lo.peek() as number)
      : ((this.lo.peek() as number) + (this.hi.peek() as number)) / 2;
  }
}
