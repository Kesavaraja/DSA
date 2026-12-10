# Queues — First In, First Out (and the Priority Twist)

> **One-line summary:** A queue is a container where you add at the back and remove from the front — FIFO. Priority queues change the rule: whoever is "most important" leaves first, regardless of arrival order.

## 1. What is it? (Plain English)

Think of a line at a coffee shop. First person to arrive is the first served. New arrivals go to the back. That's a **queue** — First In, First Out.

Core operations:
- **enqueue(x)** — add to the back.
- **dequeue()** — remove from the front.
- **peek() / front()** — see the front without removing.

Variants:
- **Deque (double-ended queue)** — add/remove from *both* ends.
- **Circular queue / ring buffer** — fixed-size queue that wraps around; great for streaming data.
- **Priority queue** — item with highest priority is dequeued first (implemented with a [heap](../02-trees/05-heaps-priority-queues.md)).

## 2. Why does it exist? (The problem it solves)

Anything that processes work in the order it arrived — task queues, message brokers, request handlers, print spoolers — is a queue. Without a queue, you'd track "who's next" with fragile bookkeeping and probably get it wrong under concurrency.

The FIFO discipline also drives **breadth-first search (BFS)** — the algorithm that finds shortest paths in unweighted graphs. BFS is nothing more than "explore what you found first, first" — a queue with graph nodes in it.

## 3. How it works (Intuition)

![Queue operations](assets/diagrams/queue-fifo.svg)

**Naive queue = array with `push` and `shift`.** BAD. `shift()` is O(n) because every remaining element slides forward. On a large queue this is unusable.

**Good queue #1 — linked list.** Head is the front, tail is the back. Enqueue = tail push, dequeue = head pop. Both O(1).

**Good queue #2 — circular buffer.** Fixed-size array with two indices (`head`, `tail`) that wrap around modulo capacity. All ops O(1). Zero allocations after startup. This is what real message brokers and OS kernels use.

**Good queue #3 — two stacks.** Push onto stack A. To dequeue, if stack B is empty, dump all of A into B; pop B. Amortized O(1). Classic interview design.

## 4. Core operations & complexity

| Operation | Time | Space | Notes |
|---|---|---|---|
| enqueue | O(1) | O(1) | |
| dequeue | O(1) | O(1) | Requires a proper implementation — NOT `Array.shift`. |
| peek | O(1) | O(1) | |
| size / isEmpty | O(1) | O(1) | |
| Priority queue insert | O(log n) | O(1) | Heap operation. |
| Priority queue extract-min/max | O(log n) | O(1) | |

## 5. Implementation in JavaScript / TypeScript

```typescript
// -- Linked-list-backed queue (simple, O(1) all around)
class QNode<T> { constructor(public v: T, public next: QNode<T> | null = null) {} }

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

// -- Circular buffer (fixed capacity, no allocations after init)
export class CircularQueue<T> {
  private data: (T | undefined)[];
  private head = 0;
  private tail = 0;
  private _size = 0;

  constructor(private capacity: number) { this.data = new Array(capacity); }

  enqueue(v: T): boolean {
    if (this._size === this.capacity) return false; // full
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

// -- Queue via two stacks (amortized O(1))
export class QueueViaStacks<T> {
  private inbox: T[] = [];
  private outbox: T[] = [];
  enqueue(v: T): void { this.inbox.push(v); }
  dequeue(): T | undefined {
    if (this.outbox.length === 0)
      while (this.inbox.length) this.outbox.push(this.inbox.pop()!);
    return this.outbox.pop();
  }
}
```

For a **priority queue**, see the [Heaps chapter](../02-trees/05-heaps-priority-queues.md) — a binary heap gives O(log n) insert and extract-min in a compact array.

## 6. Pros and Cons

**Pros**
- **O(1) enqueue and dequeue** (with correct implementation).
- **Natural fit** for order-preserving workloads.
- **BFS / level-order tree traversal / topological sort** all rely on a queue.

**Cons**
- **JavaScript has no built-in real queue** — using `Array` naively (`shift`) is O(n). Bring or write your own.
- **Priority queue is trickier** — O(log n) not O(1) per op; requires understanding heaps.
- **Not thread-safe** by default.

## 7. Where it's used in the real world

- **Message brokers** — Kafka, RabbitMQ, AWS SQS. These are giant, durable, distributed queues.
- **Task queues** — Celery (Python), Sidekiq (Ruby), BullMQ (Node), Google Pub/Sub — every background job system.
- **OS process/task scheduling** — round-robin, ready queues.
- **Print spoolers, network packet buffers, HTTP request queues.**
- **Event loop** in Node.js and browsers — a queue of tasks + a microtask queue.
- **BFS in graph algorithms** — Dijkstra uses a priority queue; unweighted shortest paths use a plain queue.
- **Rate limiting** — token bucket implementations often use a queue of timestamps.
- **Live streaming buffers** — video/audio players use circular queues.
- **Web browsers** — event listeners, animation frame callbacks.

## 8. Common variations / related structures

- **Deque** — double-ended queue; underlies sliding-window-maximum problems.
- **Priority queue** — [heap-backed](../02-trees/05-heaps-priority-queues.md); the "next most important" ordering.
- **Blocking / concurrent queues** — thread-safe implementations for producer/consumer patterns.
- [Stack](./04-stacks.md) — the LIFO opposite of a queue.
- **Circular buffer** — bounded, allocation-free, ideal for streaming.

## 9. Interview patterns this unlocks

- **BFS on trees and graphs** — level-order traversal, shortest paths in unweighted graphs, matrix problems (flood fill, rotting oranges).
- **Sliding window maximum** — deque of decreasing values.
- **Priority-driven simulations** — task scheduling, meeting rooms, Dijkstra.
- **Round-robin problems.**

## 10. Curated problems (10)

### 10.1 Implement Queue using Stacks — LeetCode 232 — Easy
Covered above under implementation; classic amortized-O(1) design.

### 10.2 Implement Stack using Queues — LeetCode 225 — Easy
Trick: enqueue then rotate the queue so new item is at the front. Or use two queues.

### 10.3 Design Circular Queue — LeetCode 622 — Medium
Covered above.

### 10.4 Number of Recent Calls — LeetCode 933 — Easy
Given a stream of timestamps, count how many fell in `[t - 3000, t]`.
**Approach:** queue; dequeue anything older than `t - 3000`.
```typescript
class RecentCounter {
  private q: number[] = [];
  private i = 0; // head index — avoids O(n) shift
  ping(t: number): number {
    this.q.push(t);
    while (this.q[this.i] < t - 3000) this.i++;
    return this.q.length - this.i;
  }
}
```

### 10.5 Sliding Window Maximum — LeetCode 239 — Hard
For each window of size k, return the max.
**Approach:** monotonic decreasing deque of indices. Amortized O(n).
```typescript
function maxSlidingWindow(nums: number[], k: number): number[] {
  const dq: number[] = []; // indices, values decreasing
  const res: number[] = [];
  for (let i = 0; i < nums.length; i++) {
    while (dq.length && dq[0] <= i - k) dq.shift();
    while (dq.length && nums[dq[dq.length - 1]] < nums[i]) dq.pop();
    dq.push(i);
    if (i >= k - 1) res.push(nums[dq[0]]);
  }
  return res;
}
```
**Pitfall:** `dq.shift()` is O(1) here amortized-wise, but for peak performance use a real deque or index tracking.

### 10.6 Rotting Oranges — LeetCode 994 — Medium
Multi-source BFS on a grid.
**Approach:** enqueue all initial rotten cells with distance 0; BFS out, tracking time.

### 10.7 Binary Tree Level Order Traversal — LeetCode 102 — Medium
**Approach:** BFS with queue; for each level, snapshot queue size, dequeue that many nodes.
```typescript
type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };
function levelOrder(root: TreeNode | null): number[][] {
  const res: number[][] = [];
  if (!root) return res;
  const q: TreeNode[] = [root]; let head = 0;
  while (head < q.length) {
    const size = q.length - head;
    const level: number[] = [];
    for (let i = 0; i < size; i++) {
      const n = q[head++];
      level.push(n.val);
      if (n.left) q.push(n.left);
      if (n.right) q.push(n.right);
    }
    res.push(level);
  }
  return res;
}
```

### 10.8 Perfect Squares — LeetCode 279 — Medium
Fewest number of perfect-square numbers that sum to n. BFS over remaining sum.

### 10.9 Open the Lock — LeetCode 752 — Medium
Shortest sequence of turns on a 4-wheel combination lock; classic BFS.

### 10.10 Task Scheduler — LeetCode 621 — Medium
Given task letters and cooldown n, minimize total time.
**Approach:** priority queue by remaining count.

## 11. Quick-recall cheat sheet

- **FIFO — enqueue back, dequeue front. Both O(1) if implemented correctly.**
- **In JS, `Array.push` + `Array.shift` = an O(n) trap.** Use a linked list, a circular buffer, or a growing array with a head index.
- **BFS = a queue with graph nodes in it.** For shortest paths in unweighted graphs, always a queue.
- **Deque** — monotonic-deque pattern solves sliding-window-max and related in O(n).
- **Priority queue** is a queue reordered by priority; implemented as a heap; O(log n) insert/extract.
- **When you see level-order, shortest path (unweighted), or "process oldest first"** — reach for a queue.
