// Reference implementations for the Queues chapter.

class QNode<T> {
  constructor(public v: T, public next: QNode<T> | null = null) {}
}

export class Queue<T> {
  private head: QNode<T> | null = null;
  private tail: QNode<T> | null = null;
  private _size = 0;
  get size(): number { return this._size; }
  get isEmpty(): boolean { return this._size === 0; }

  enqueue(v: T): void {
    const node = new QNode(v);
    if (this.tail) this.tail.next = node;
    else this.head = node;
    this.tail = node;
    this._size++;
  }

  dequeue(): T | undefined {
    if (!this.head) return undefined;
    const v = this.head.v;
    this.head = this.head.next;
    if (!this.head) this.tail = null;
    this._size--;
    return v;
  }

  peek(): T | undefined { return this.head?.v; }
}

export class CircularQueue<T> {
  private data: (T | undefined)[];
  private head = 0;
  private tail = 0;
  private _size = 0;

  constructor(private capacity: number) {
    this.data = new Array(capacity);
  }

  get size(): number { return this._size; }
  get isFull(): boolean { return this._size === this.capacity; }
  get isEmpty(): boolean { return this._size === 0; }

  enqueue(v: T): boolean {
    if (this._size === this.capacity) return false;
    this.data[this.tail] = v;
    this.tail = (this.tail + 1) % this.capacity;
    this._size++;
    return true;
  }

  dequeue(): T | undefined {
    if (this._size === 0) return undefined;
    const v = this.data[this.head] as T;
    this.data[this.head] = undefined;
    this.head = (this.head + 1) % this.capacity;
    this._size--;
    return v;
  }
}

export class QueueViaStacks<T> {
  private inbox: T[] = [];
  private outbox: T[] = [];
  enqueue(v: T): void { this.inbox.push(v); }
  dequeue(): T | undefined {
    if (this.outbox.length === 0) {
      while (this.inbox.length) this.outbox.push(this.inbox.pop() as T);
    }
    return this.outbox.pop();
  }
}

export function maxSlidingWindow(nums: number[], k: number): number[] {
  const dq: number[] = []; // deque of indices, values decreasing
  const res: number[] = [];
  let head = 0;
  for (let i = 0; i < nums.length; i++) {
    while (dq.length - head > 0 && dq[head] <= i - k) head++;
    while (dq.length - head > 0 && nums[dq[dq.length - 1]] < nums[i]) dq.pop();
    dq.push(i);
    if (i >= k - 1) res.push(nums[dq[head]]);
  }
  return res;
}

export class RecentCounter {
  private q: number[] = [];
  private i = 0;
  ping(t: number): number {
    this.q.push(t);
    while (this.q[this.i] < t - 3000) this.i++;
    return this.q.length - this.i;
  }
}
