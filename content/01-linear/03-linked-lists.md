# Linked Lists — When You Care About Insertion Cost, Not Random Access

> **One-line summary:** A linked list is a chain of nodes where each node holds a value and a pointer to the next (and sometimes previous) node. Slow random access, but fast insert/delete anywhere you already have a pointer.

## 1. What is it? (Plain English)

Imagine a treasure hunt. Each clue tells you where the next clue is. To find clue #5 you must read clues 1, 2, 3, 4 first — there's no shortcut. But adding a new clue between #3 and #4 is easy: you just rewrite two "next" instructions.

A **linked list** is that structure. Every node is an object with two fields:
- `value` — the data.
- `next` — a pointer to the next node (or `null` at the end).

A **doubly linked list** adds a `prev` pointer so you can walk backwards. A **circular linked list** has the last node point back to the first.

## 2. Why does it exist? (The problem it solves)

Arrays are great — except when you want to insert or delete in the middle. In an array of a million items, inserting at position 500 requires shifting 500,000 elements. In a linked list, if you already have a pointer to that position, you just rewire two pointers — O(1).

Linked lists are the go-to when:
- You constantly add/remove from the middle and have a pointer to the spot (e.g., LRU cache).
- Total size is unknown or wildly variable and you want to grow without ever reallocating.
- You need constant-time splicing of two lists together.

## 3. How it works (Intuition)

![Singly linked list](assets/diagrams/linked-list-singly.svg)

**Singly linked list layout:**
```
[42|.]-->[17|.]-->[9|.]-->[88|/]
  head                     tail (next = null)
```
Each node is a struct with a value and a `next` pointer. Nodes are scattered anywhere in memory (unlike arrays).

**Doubly linked list:**
```
null<--[42|.|.]<-->[17|.|.]<-->[9|.|.]-->null
        head                    tail
```

**Inserting a node** between B and C in a singly list:
1. new node's `next` = C
2. B's `next` = new node

Two pointer updates. O(1) — *if you already have a pointer to B*. Finding B by index is still O(n).

## 4. Core operations & complexity

| Operation | Singly | Doubly | Notes |
|---|---|---|---|
| Access by index | O(n) | O(n) | No random access. |
| Insert at head | O(1) | O(1) | |
| Insert at tail | O(n) with `head` only; O(1) with `tail` pointer | O(1) | |
| Insert after a known node | O(1) | O(1) | |
| Delete a known node | O(n) (need prev) | O(1) | Doubly wins here. |
| Search | O(n) | O(n) | Linear scan. |
| Reverse | O(n) time, O(1) space | O(n) time, O(1) space | Classic interview problem. |

## 5. Implementation in JavaScript / TypeScript

```typescript
// -- Node type
export class ListNode<T> {
  constructor(
    public value: T,
    public next: ListNode<T> | null = null,
  ) {}
}

// -- Singly linked list with head + tail + length
export class SinglyLinkedList<T> {
  private head: ListNode<T> | null = null;
  private tail: ListNode<T> | null = null;
  private _length = 0;

  get length(): number { return this._length; }

  pushFront(value: T): void {
    this.head = new ListNode(value, this.head);
    if (!this.tail) this.tail = this.head;
    this._length++;
  }

  pushBack(value: T): void {
    const node = new ListNode(value);
    if (this.tail) this.tail.next = node;
    else this.head = node;
    this.tail = node;
    this._length++;
  }

  popFront(): T | undefined {
    if (!this.head) return undefined;
    const v = this.head.value;
    this.head = this.head.next;
    if (!this.head) this.tail = null;
    this._length--;
    return v;
  }

  // O(n) — needs to find prev of the tail.
  popBack(): T | undefined {
    if (!this.head) return undefined;
    if (this.head === this.tail) { const v = this.head.value; this.head = this.tail = null; this._length--; return v; }
    let cur = this.head;
    while (cur.next !== this.tail) cur = cur.next!;
    const v = this.tail!.value;
    cur.next = null;
    this.tail = cur;
    this._length--;
    return v;
  }

  find(value: T): ListNode<T> | null {
    let cur = this.head;
    while (cur) { if (cur.value === value) return cur; cur = cur.next; }
    return null;
  }

  toArray(): T[] {
    const out: T[] = [];
    let cur = this.head;
    while (cur) { out.push(cur.value); cur = cur.next; }
    return out;
  }
}

// -- Doubly linked list node
export class DListNode<T> {
  constructor(
    public value: T,
    public prev: DListNode<T> | null = null,
    public next: DListNode<T> | null = null,
  ) {}
}
```

## 6. Pros and Cons

**Pros**
- **O(1) insert/delete at a known position.**
- **No resize cost.** Grow forever, one node at a time.
- **Simple splicing.** Merging two lists is O(1) with tail pointers.
- **Building block for other structures** — queues, stacks, LRU cache, adjacency lists.

**Cons**
- **O(n) random access.** No jumping to the 5000th node.
- **Cache-unfriendly.** Each node is a separate heap allocation; iteration is slow in practice.
- **Extra memory per element.** Each node has 1–2 extra pointers (~8–16 bytes each).
- **Easy to leak or crash** via broken pointer arithmetic. Doubly linked lists especially need care to keep `prev`/`next` consistent.

**Rule of thumb:** in modern high-level languages, an `Array` beats a linked list for almost every workload thanks to CPU cache effects. Linked lists shine in specific niches (LRU cache, undo/redo, low-level kernel structures).

## 7. Where it's used in the real world

- **LRU cache** — doubly linked list + hash map. Powers Redis's `maxmemory-policy allkeys-lru`, memcached, browser HTTP caches.
- **Undo/redo history** — text editors, IDEs, image editors.
- **OS kernel task/process lists** — Linux uses doubly linked lists heavily (`list_head`).
- **Music playlist "next / previous track"** logic — doubly linked list.
- **Adjacency lists in graphs** — one linked list per vertex holding its edges.
- **Java's `LinkedList`, Python's `collections.deque`, C++ `std::list`** — standard library implementations.
- **Free lists in memory allocators** — malloc keeps a linked list of freed blocks.
- **Redis Lists** (over 128 elements) — a linked list of "listpack" chunks.

## 8. Common variations / related structures

- **Doubly linked list** — bidirectional traversal.
- **Circular linked list** — tail's `next` points back to head. Used in round-robin schedulers.
- **Skip list** — layered linked lists giving O(log n) search (see [Skip Lists](../08-advanced/01-skip-lists.md)).
- **XOR linked list** — clever singly-doubly hybrid using bitwise XOR to save memory (academic curiosity).
- [Stack](./04-stacks.md), [Queue](./05-queues.md) — often implemented on top of a linked list.
- [Adjacency list](../03-graphs/01-representations.md) — standard graph representation.

## 9. Interview patterns this unlocks

- **Fast/slow pointer (tortoise and hare)** — cycle detection, middle of list, kth-from-end.
- **Reverse linked list (iterative and recursive)** — foundation for many harder problems.
- **In-place manipulation** — rearrange nodes without allocating.
- **Dummy head node** — simplifies edge cases when the head might change.

## 10. Curated problems (10)

### 10.1 Reverse a Linked List — LeetCode 206 — Easy
**Approach:** iterate with three pointers `prev`, `cur`, `next`.
**Complexity:** O(n) time, O(1) space.
```typescript
function reverseList(head: ListNode<any> | null): ListNode<any> | null {
  let prev: ListNode<any> | null = null;
  let cur = head;
  while (cur) {
    const next = cur.next;
    cur.next = prev;
    prev = cur;
    cur = next;
  }
  return prev;
}
```

### 10.2 Detect Cycle — LeetCode 141 — Easy
**Approach:** Floyd's tortoise-and-hare — slow moves 1, fast moves 2. If they meet, cycle exists.
**Complexity:** O(n) time, O(1) space.
```typescript
function hasCycle(head: ListNode<any> | null): boolean {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}
```

### 10.3 Find Middle Node — LeetCode 876 — Easy
**Approach:** slow + fast pointers; when fast hits end, slow is at middle.
**Complexity:** O(n) time, O(1) space.
```typescript
function middleNode(head: ListNode<any> | null): ListNode<any> | null {
  let slow = head, fast = head;
  while (fast && fast.next) { slow = slow!.next; fast = fast.next.next; }
  return slow;
}
```

### 10.4 Merge Two Sorted Lists — LeetCode 21 — Easy
**Approach:** dummy head, splice smaller of the two front nodes.
**Complexity:** O(n + m).
```typescript
function mergeTwoLists(a: ListNode<number> | null, b: ListNode<number> | null): ListNode<number> | null {
  const dummy = new ListNode(0);
  let tail = dummy;
  while (a && b) {
    if (a.value <= b.value) { tail.next = a; a = a.next; }
    else { tail.next = b; b = b.next; }
    tail = tail.next!;
  }
  tail.next = a ?? b;
  return dummy.next;
}
```

### 10.5 Remove Nth Node From End — LeetCode 19 — Medium
**Approach:** two pointers, advance one n steps then move both together.
**Complexity:** O(n).
```typescript
function removeNthFromEnd(head: ListNode<any> | null, n: number): ListNode<any> | null {
  const dummy = new ListNode(0, head);
  let slow = dummy as ListNode<any>, fast = dummy as ListNode<any>;
  for (let i = 0; i < n; i++) fast = fast.next!;
  while (fast.next) { fast = fast.next; slow = slow.next!; }
  slow.next = slow.next!.next;
  return dummy.next;
}
```

### 10.6 Linked List Cycle II (start of cycle) — LeetCode 142 — Medium
**Approach:** Floyd's — when they meet, reset one to head and advance both by 1; meeting point is cycle start.
**Complexity:** O(n) time, O(1) space.
```typescript
function detectCycle(head: ListNode<any> | null): ListNode<any> | null {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow!.next; fast = fast.next.next;
    if (slow === fast) {
      let p = head;
      while (p !== slow) { p = p!.next; slow = slow!.next; }
      return p;
    }
  }
  return null;
}
```

### 10.7 Add Two Numbers — LeetCode 2 — Medium
Each list represents a number in reverse-digit form; sum them.
**Approach:** simulate schoolbook addition with a carry.
**Complexity:** O(max(n, m)).
```typescript
function addTwoNumbers(a: ListNode<number> | null, b: ListNode<number> | null): ListNode<number> | null {
  const dummy = new ListNode(0);
  let tail = dummy, carry = 0;
  while (a || b || carry) {
    const s = (a?.value ?? 0) + (b?.value ?? 0) + carry;
    carry = Math.floor(s / 10);
    tail.next = new ListNode(s % 10);
    tail = tail.next;
    a = a?.next ?? null; b = b?.next ?? null;
  }
  return dummy.next;
}
```

### 10.8 Reorder List — LeetCode 143 — Medium
L0 -> L1 -> ... -> Ln becomes L0 -> Ln -> L1 -> Ln-1 -> ...
**Approach:** find middle, reverse second half, interleave.
**Complexity:** O(n) time, O(1) space.

### 10.9 Copy List with Random Pointer — LeetCode 138 — Medium
Each node has an extra `random` pointer to any node. Deep-copy the list.
**Approach:** interleave clones, wire random pointers, split.
**Complexity:** O(n) time, O(1) extra.

### 10.10 Merge k Sorted Lists — LeetCode 23 — Hard
**Approach:** min-heap of head pointers, or divide-and-conquer merging pairs.
**Complexity:** O(N log k) where N = total nodes, k = list count.
```typescript
// See Heaps chapter for the priority-queue version; here's the D&C version.
function mergeKLists(lists: (ListNode<number> | null)[]): ListNode<number> | null {
  const merge = (a: ListNode<number> | null, b: ListNode<number> | null) => mergeTwoLists(a, b);
  const go = (lo: number, hi: number): ListNode<number> | null => {
    if (lo === hi) return lists[lo];
    if (lo > hi) return null;
    const mid = (lo + hi) >>> 1;
    return merge(go(lo, mid), go(mid + 1, hi));
  };
  return go(0, lists.length - 1);
}
```

## 11. Quick-recall cheat sheet

- **Node = value + next (+ prev if doubly).**
- **O(1) insert/delete when you have a node pointer, O(n) to reach that pointer.**
- **Fast/slow pointer** solves middle-node, cycle detection, kth-from-end, palindrome-check.
- **Dummy head node** eliminates most head-null edge cases — use it.
- **Reversing** = three pointers (`prev`, `cur`, `next`); memorize the pattern cold.
- **Cache-unfriendly.** In practice arrays beat linked lists for most workloads.
- **Real win zone:** LRU cache, undo/redo, splicing operations, unpredictable growth patterns.
