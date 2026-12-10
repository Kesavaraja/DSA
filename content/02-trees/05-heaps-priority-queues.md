# Heaps & Priority Queues — O(log n) Access to the Min or Max

> **One-line summary:** A binary heap is a complete binary tree stored inside an array where each parent is smaller (min-heap) or larger (max-heap) than its children. It gives you O(log n) insert and O(log n) extract-min/max — the standard implementation of a priority queue.

## 1. What is it? (Plain English)

Imagine an ER waiting room where patients aren't served in arrival order — they're served by severity. The person with the worst injury goes in first, no matter when they walked through the door. That's a **priority queue**: pop the most important, not the oldest.

A **binary heap** is the go-to way to implement it. Rules:
1. **Shape** — the tree is *complete* (every level full except possibly the last, which fills left-to-right).
2. **Order** — every parent's value is <= its children (min-heap) or >= its children (max-heap).

Because the tree is complete, we don't need pointers — we store the whole thing in an array: root at index 0, node `i`'s children at `2i+1` and `2i+2`, node `i`'s parent at `(i-1)/2`. Compact, cache-friendly, elegant.

## 2. Why does it exist? (The problem it solves)

Many problems want "the smallest / largest / most-urgent thing right now, and keep the collection updated as things come and go":
- Dijkstra's shortest path — always relax the closest-so-far node next.
- Task scheduler — run the highest-priority job next.
- Median-of-a-stream — with two heaps.
- Top-K problems — keep a min-heap of size K.
- Event simulation — process the next event by timestamp.
- Huffman coding — repeatedly merge the two smallest frequencies.

A sorted array would be O(n) insert. A BST would be O(log n) but pointer-heavy and overkill. A heap is O(log n) insert / pop, O(1) peek, tiny constants, and one contiguous array.

## 3. How it works (Intuition)

![Heap tree/array mapping](assets/diagrams/heap-array-mapping.svg)

### Array layout of a min-heap

Values: `[1, 3, 2, 6, 5, 4]` stored in one array. Tree view:
```
          1 (index 0)
         / \
    (1) 3   2 (2)
        /\  /
   (3) 6 5 4 (5)
       (4)
```

Parent-of(`i`) = `(i-1) / 2` (integer division).
Left-child = `2i + 1`. Right-child = `2i + 2`.

### insert (push)

1. Append the value at the end (index `heap.length`).
2. **Sift up:** while the new node is smaller than its parent, swap them. Stops when we reach root or the heap property is satisfied.
3. Because a complete tree has height log n, at most log n swaps.

### extract-min (pop)

1. Save root (the min).
2. Move the last element to index 0 (destroys shape, but keeps completeness).
3. **Sift down:** repeatedly swap with the smaller of its two children until the heap property holds.
4. At most log n swaps.

### heapify (build heap from array in O(n))

Sift down every node from `n/2 - 1` down to 0. Sum of work is O(n), not O(n log n) — a beautiful, non-obvious analysis result.

## 4. Core operations & complexity

| Operation | Time | Space | Notes |
|---|---|---|---|
| peek (min or max) | O(1) | O(1) | Just `heap[0]`. |
| push | O(log n) | O(1) | Sift up. |
| pop | O(log n) | O(1) | Sift down. |
| heapify from array | O(n) | O(1) | Cleverly amortized. |
| decreaseKey / increaseKey | O(log n) | O(1) | Requires knowing the index; often needs auxiliary map. |
| delete arbitrary | O(log n) | O(1) | Same as pop but starts elsewhere. |
| find (search) | O(n) | O(1) | Anti-pattern; wrong DS. |

## 5. Implementation in JavaScript / TypeScript

```typescript
// A generic binary heap. `compare(a, b) < 0` means a comes first (min-heap for numbers).
export class Heap<T> {
  private data: T[] = [];
  constructor(private cmp: (a: T, b: T) => number = ((a: any, b: any) => a - b)) {}

  get size(): number { return this.data.length; }
  peek(): T | undefined { return this.data[0]; }

  push(v: T): void {
    this.data.push(v);
    this.siftUp(this.data.length - 1);
  }

  pop(): T | undefined {
    if (!this.data.length) return undefined;
    const top = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length) {
      this.data[0] = last;
      this.siftDown(0);
    }
    return top;
  }

  // O(n) — pass any iterable to bulk-construct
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
      const l = 2 * i + 1, r = 2 * i + 2;
      let smallest = i;
      if (l < n && this.cmp(this.data[l], this.data[smallest]) < 0) smallest = l;
      if (r < n && this.cmp(this.data[r], this.data[smallest]) < 0) smallest = r;
      if (smallest === i) break;
      [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
      i = smallest;
    }
  }
}

// Max-heap: reverse the comparator.
const maxHeap = new Heap<number>((a, b) => b - a);
```

## 6. Pros and Cons

**Pros**
- **O(1) peek, O(log n) push/pop** — perfect for streaming top / next-priority workloads.
- **Cache-friendly** — one contiguous array, no pointers.
- **Compact** — no per-node overhead. Just an array.
- **O(n) heapify** turns an unsorted array into a heap in linear time.

**Cons**
- **No efficient search for arbitrary values** — O(n).
- **No ordered iteration** — extracting all elements sorted takes O(n log n), same as sorting.
- **`decreaseKey` needs an index map** — often the trickiest part of Dijkstra implementations. Easier: just push a fresh entry and ignore stale ones on pop.
- **JavaScript has no built-in heap** — write your own or use `heap-js` / `mnemonist`.

## 7. Where it's used in the real world

- **Dijkstra's shortest path, Prim's MST, A\* pathfinding** — priority queue of frontier nodes.
- **Job/task schedulers** — OS kernel, cron, Kubernetes scheduler.
- **Event-driven simulations** — pop next event by timestamp.
- **Huffman encoding** in DEFLATE (zip, gzip, PNG) — repeatedly merge two smallest frequencies.
- **Timer queues** — libuv (Node.js), nginx, Linux `hrtimer`.
- **Median-of-stream problems** — two heaps.
- **Top-K problems** — keep a min-heap of size K; O(n log K) — Kafka Streams, ClickHouse `topK`.
- **Bandwidth / traffic shaping** — priority queues for QoS.
- **Game engines** — event queues, pathfinding.

## 8. Common variations / related structures

- **d-ary heap** — each node has d children instead of 2. Fewer levels, more per-node comparisons. Sometimes faster in practice (d=4 or d=8).
- **Fibonacci heap** — amortized O(1) insert and decrease-key, O(log n) extract-min. Great big-O, terrible constants; academic curiosity for Dijkstra.
- **Pairing heap** — practical competitor to Fibonacci heap; simpler.
- **Indexed heap** — heap with a value-to-index map, enabling O(log n) `decreaseKey` on arbitrary values.
- **Binomial heap** — supports O(log n) merge of two heaps.
- **Double-ended priority queue (min-max heap)** — supports both min and max in O(1).
- [Queue](../01-linear/05-queues.md) — the FIFO cousin.

## 9. Interview patterns this unlocks

- **Top K** — Kth largest, top-K frequent, K closest points to origin.
- **Merge K sorted lists / arrays** — min-heap of the K heads.
- **Median from data stream** — max-heap of lower half + min-heap of upper half.
- **Scheduling / interval problems** — meeting rooms, reorganize string, task scheduler.
- **Dijkstra / Prim** — priority-queue-driven graph algorithms.

## 10. Curated problems (10)

### 10.1 Kth Largest Element in an Array — LeetCode 215 — Medium
**Approach:** min-heap of size K. If a value is larger than the top, pop and push it.
**Complexity:** O(n log K).
```typescript
function findKthLargest(nums: number[], k: number): number {
  const h = new Heap<number>((a, b) => a - b);
  for (const n of nums) {
    h.push(n);
    if (h.size > k) h.pop();
  }
  return h.peek()!;
}
```

### 10.2 Top K Frequent Elements — LeetCode 347 — Medium
Frequency map + min-heap of size K by frequency.

### 10.3 K Closest Points to Origin — LeetCode 973 — Medium
Max-heap of size K by squared distance.

### 10.4 Merge k Sorted Lists — LeetCode 23 — Hard
Min-heap of head nodes; pop, append, push next.
**Complexity:** O(N log K).

### 10.5 Find Median from Data Stream — LeetCode 295 — Hard
Two heaps: max-heap for lower half, min-heap for upper half. Keep sizes balanced.
```typescript
class MedianFinder {
  private lo = new Heap<number>((a, b) => b - a); // max-heap
  private hi = new Heap<number>((a, b) => a - b); // min-heap
  addNum(n: number): void {
    this.lo.push(n);
    this.hi.push(this.lo.pop()!);
    if (this.hi.size > this.lo.size) this.lo.push(this.hi.pop()!);
  }
  findMedian(): number {
    return this.lo.size > this.hi.size ? this.lo.peek()! : (this.lo.peek()! + this.hi.peek()!) / 2;
  }
}
```

### 10.6 Meeting Rooms II — LeetCode 253 — Medium
Sort meetings by start; heap of active end-times.
```typescript
function minMeetingRooms(intervals: number[][]): number {
  intervals.sort((a, b) => a[0] - b[0]);
  const h = new Heap<number>((a, b) => a - b);
  for (const [s, e] of intervals) {
    if (h.size && (h.peek() ?? Infinity) <= s) h.pop();
    h.push(e);
  }
  return h.size;
}
```

### 10.7 Reorganize String — LeetCode 767 — Medium
Max-heap by count; pop two most frequent per iteration.

### 10.8 Task Scheduler — LeetCode 621 — Medium
Max-heap of counts + a cooldown queue.

### 10.9 Last Stone Weight — LeetCode 1046 — Easy
Max-heap simulation of colliding stones.

### 10.10 IPO — LeetCode 502 — Hard
Two heaps — min-heap by capital (to see what's affordable) and max-heap by profit (to pick the best affordable project).

## 11. Quick-recall cheat sheet

- **Complete binary tree stored in an array.** Parent(i)=(i-1)/2, children(i)={2i+1, 2i+2}.
- **Min-heap: parent <= children. Max-heap: parent >= children.**
- **O(1) peek, O(log n) push/pop, O(n) heapify.**
- **No efficient search** — for that use a BST or hash set.
- **JS has no built-in heap.** Write one or import `heap-js`.
- **Top-K -> min-heap of size K** (opposite intuition trips people up). Median -> two heaps.
- **Dijkstra, Prim, A\*, Huffman, event simulation** — all priority-queue driven.
- **Interview shorthand:** when you hear "kth largest", "median of stream", "top K", "merge K sorted", think heap.
