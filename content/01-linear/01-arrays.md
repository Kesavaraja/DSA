# Arrays — Contiguous Memory, the Foundation of Everything

> **One-line summary:** An array is a block of consecutive memory holding elements of the same type, letting you jump directly to any position in O(1). It's the fastest, simplest, most-used data structure in existence — and the one every other structure builds on top of.

## 1. What is it? (Plain English)

Picture a row of numbered mailboxes in an apartment building. Mailbox #0, #1, #2, ..., #999. If someone tells you *"go to mailbox 47"*, you don't walk past 0, 1, 2, ..., 46 counting. You just walk straight to 47. Each mailbox is the same size, all next to each other, and numbered from zero.

An **array** is exactly that: a contiguous chunk of memory divided into equal-sized slots, each addressable by an integer index starting at 0. Because slots are contiguous and equal-sized, the address of slot `i` is just `start + i * slot_size` — a single multiply-and-add, which is why array access is O(1).

Two flavors exist in most languages:

- **Static arrays** — fixed size, chosen at creation. Classic C `int arr[10]`.
- **Dynamic arrays** — auto-growing. JavaScript's `Array`, Python's `list`, Java's `ArrayList`, C++'s `std::vector`.

In JavaScript, `[]` and `Array` give you a dynamic array. Under the hood the engine (V8) uses a real static array and reallocates a bigger one when you outgrow the current capacity.

## 2. Why does it exist? (The problem it solves)

You need to store N things and access them by position. If you used something like a Linked List instead, reaching the 5000th item would take 5000 pointer hops (~microseconds); with an array it's one memory access (~nanoseconds). Arrays are roughly **1000x faster** for random access than any pointer-based structure.

The other reason is **cache friendliness**. Modern CPUs pull data from RAM in cache lines (usually 64 bytes = 16 int32s). When you iterate a contiguous array, each cache-line fetch delivers 16 elements at once — the loop screams. When you iterate a linked list, each `.next` pointer might land in a completely different memory page, forcing the CPU to stall waiting for RAM. For iteration-heavy code, this cache effect alone can make arrays 10-50x faster than a "theoretically equivalent" pointer structure.

## 3. How it works (Intuition)

![Array memory layout](assets/diagrams/array-memory-layout.svg)

**Static array layout in memory** (`int arr[5]` on a 4-byte int machine):

```
Address:  1000  1004  1008  1012  1016
          +-----+-----+-----+-----+-----+
Value:    | 42  | 17  |  9  | 88  |  3  |
          +-----+-----+-----+-----+-----+
Index:      0     1     2     3     4
```

`arr[3]` -> compute `1000 + 3 * 4` -> address 1012 -> read -> `88`. One multiply, one add, one memory fetch. That's it.

**Dynamic array (JavaScript's `Array`)** — same underlying layout but the engine maintains two numbers: `length` (elements currently used) and `capacity` (slots allocated). When you `push` past capacity, it allocates a new bigger block (usually double the old capacity), copies everything over, and frees the old block. That single push is O(n), but because you double each time, the *amortized* cost stays O(1) — see the Big-O chapter.

**Insertion in the middle is expensive.** To insert at index 2 of a 100-element array, the engine must shift indices 2..99 up by one — 98 copies. O(n). This is why you shouldn't use arrays as queues when you're popping from the front (`shift()` is O(n) in JS).

## 4. Core operations & complexity

| Operation | Time (avg) | Time (worst) | Space | Notes |
|---|---|---|---|---|
| Access by index `arr[i]` | O(1) | O(1) | O(1) | The reason arrays exist. |
| Update `arr[i] = x` | O(1) | O(1) | O(1) | |
| Append (`push`) | O(1) amortized | O(n) | O(1) | Occasional resize copies everything. |
| Prepend / `unshift` | O(n) | O(n) | O(1) | Every element shifts right. |
| Pop from end | O(1) | O(1) | O(1) | |
| Pop from front / `shift` | O(n) | O(n) | O(1) | Everything shifts left. |
| Insert at index i | O(n) | O(n) | O(1) | |
| Delete at index i | O(n) | O(n) | O(1) | |
| Search unsorted | O(n) | O(n) | O(1) | |
| Search sorted (binary search) | O(log n) | O(log n) | O(1) | Requires prior sort. |
| Iterate | O(n) | O(n) | O(1) | Cache-friendly; often fastest in practice. |

## 5. Implementation in JavaScript / TypeScript

JavaScript already gives you a dynamic array, but implementing one from scratch is a classic interview exercise and cements what's happening under the hood.

```typescript
export class DynamicArray<T> {
  private data: (T | undefined)[];
  private _length = 0;
  private capacity: number;

  constructor(initialCapacity = 8) {
    this.capacity = initialCapacity;
    this.data = new Array<T>(initialCapacity);
  }

  get length(): number { return this._length; }

  get(i: number): T {
    if (i < 0 || i >= this._length) throw new RangeError("index out of bounds");
    return this.data[i] as T;
  }

  set(i: number, value: T): void {
    if (i < 0 || i >= this._length) throw new RangeError("index out of bounds");
    this.data[i] = value;
  }

  push(value: T): void {
    if (this._length === this.capacity) this.resize(this.capacity * 2);
    this.data[this._length++] = value;
  }

  pop(): T | undefined {
    if (this._length === 0) return undefined;
    const value = this.data[--this._length];
    this.data[this._length] = undefined;
    return value as T;
  }

  insert(i: number, value: T): void {
    if (i < 0 || i > this._length) throw new RangeError("index out of bounds");
    if (this._length === this.capacity) this.resize(this.capacity * 2);
    for (let j = this._length; j > i; j--) this.data[j] = this.data[j - 1];
    this.data[i] = value;
    this._length++;
  }

  removeAt(i: number): T {
    if (i < 0 || i >= this._length) throw new RangeError("index out of bounds");
    const removed = this.data[i] as T;
    for (let j = i; j < this._length - 1; j++) this.data[j] = this.data[j + 1];
    this.data[--this._length] = undefined;
    return removed;
  }

  private resize(newCap: number): void {
    const bigger = new Array<T>(newCap);
    for (let i = 0; i < this._length; i++) bigger[i] = this.data[i];
    this.data = bigger;
    this.capacity = newCap;
  }
}
```

**Typed arrays** — for hot loops over numeric data, use `Int32Array`, `Float64Array`, `Uint8Array` etc. They store real numbers instead of tagged pointers to JS objects, and are dramatically faster and lower memory than a regular `Array` of numbers. Prefer them for image processing, audio DSP, ML, or anything reading binary formats.

## 6. Pros and Cons

**Pros**
- **Fastest random access of any data structure.** O(1) by index, with a tiny constant factor.
- **Cache-friendly iteration.** Sequential loops fly.
- **Simple mental model.** Every language has arrays; every programmer knows them from day one.
- **Small memory overhead.** One machine word per element (numeric typed arrays are even smaller).

**Cons**
- **Insert/delete in the middle is O(n).** Anything that isn't append/pop-from-end costs.
- **Fixed element type (in typed languages) or same-shape objects (for engine optimization in JS).** Mixing types in a JS array hurts V8's ability to optimize it.
- **Resizing dynamic arrays is occasionally slow.** Amortized fine, but a single push can pause your app if the array is huge.
- **You must know approximate size for best performance.** Passing `new Array(n)` when you know n avoids reallocations.

## 7. Where it's used in the real world

- **The stack of every program.** Function call frames live in a contiguous array called "the stack."
- **Image and video pixels.** A 4K frame is `3840 * 2160 * 4` bytes = 33 MB of contiguous data.
- **Audio buffers.** WebAudio, WAV, MP3 decode buffers — all typed arrays.
- **NumPy / TensorFlow / PyTorch tensors.** All ML is O(1)-indexed multi-dimensional arrays.
- **Databases store column pages as arrays.** PostgreSQL columnar storage, DuckDB, ClickHouse.
- **Game engines.** Vertex buffers, particle systems, physics broad-phase — all arrays.
- **HTTP frameworks' request handlers.** Express, Fastify, Next.js middleware stacks — arrays of functions.
- **Browsers' event listeners.** `element.addEventListener` internally appends to an array.
- **Redis lists** — under 128 entries, Redis stores lists as arrays for speed; only above that does it switch to a linked list.

## 8. Common variations / related structures

- **Multi-dimensional arrays** — matrices (`number[][]`), tensors. Under the hood usually a single flat array with computed indices.
- **Circular buffers / ring buffers** — a fixed-size array where the write pointer wraps around. Used in streaming, logging, audio.
- **Sparse arrays** — mostly-empty arrays stored as `Map<index, value>` to save space.
- [Linked Lists](./03-linked-lists.md) — the opposite tradeoff: slow random access, fast middle insertion.
- [Hash Tables](./06-hash-tables.md) — arrays underneath; the array position is computed from the key via a hash function.
- [Heaps](../02-trees/05-heaps-priority-queues.md) — binary heaps are stored in arrays for cache efficiency.

## 9. Interview patterns this unlocks

- **Two pointers** (opposite ends, or same direction) — nearly every array problem.
- **Sliding window** — subarray problems.
- **Prefix sums** — range-sum queries in O(1).
- **In-place rearrangement** (partitioning, cyclic sort) — using only the array itself as scratch space.

All four are covered in Part VI — Techniques.

## 10. Curated problems (10)

### 10.1 Two Sum — LeetCode 1 — Easy
Given an array and target, return indices of two numbers summing to target.
**Hint:** hash map from value seen -> index.
**Complexity:** O(n) time, O(n) space.
```typescript
function twoSum(nums: number[], target: number): [number, number] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need)!, i];
    seen.set(nums[i], i);
  }
  throw new Error("no pair");
}
```
**Pitfall:** using nested loops -> O(n^2), fails at n > 5000.

### 10.2 Best Time to Buy and Sell Stock — LeetCode 121 — Easy
Given daily prices, find the max profit from one buy and one later sell.
**Approach:** single pass, track min price seen so far and best profit so far.
**Complexity:** O(n) time, O(1) space.
```typescript
function maxProfit(prices: number[]): number {
  let minPrice = Infinity, best = 0;
  for (const p of prices) {
    if (p < minPrice) minPrice = p;
    else if (p - minPrice > best) best = p - minPrice;
  }
  return best;
}
```

### 10.3 Move Zeroes — LeetCode 283 — Easy
Move all zeros to the end while keeping other elements' relative order. In-place.
**Approach:** two pointers — write pointer `w`, read pointer `r`.
**Complexity:** O(n) time, O(1) space.
```typescript
function moveZeroes(nums: number[]): void {
  let w = 0;
  for (let r = 0; r < nums.length; r++) {
    if (nums[r] !== 0) {
      [nums[w], nums[r]] = [nums[r], nums[w]];
      w++;
    }
  }
}
```

### 10.4 Product of Array Except Self — LeetCode 238 — Medium
Return array where `output[i]` is product of all `nums` except `nums[i]`. No division.
**Approach:** two passes — left products then right products, multiplying into the output.
**Complexity:** O(n) time, O(1) extra space (output doesn't count).
```typescript
function productExceptSelf(nums: number[]): number[] {
  const n = nums.length, out = new Array(n).fill(1);
  let left = 1;
  for (let i = 0; i < n; i++) { out[i] = left; left *= nums[i]; }
  let right = 1;
  for (let i = n - 1; i >= 0; i--) { out[i] *= right; right *= nums[i]; }
  return out;
}
```

### 10.5 Maximum Subarray (Kadane's) — LeetCode 53 — Medium
Find the contiguous subarray with the largest sum.
**Approach:** at each index either extend the current run or start fresh at `nums[i]`.
**Complexity:** O(n) time, O(1) space. A classic 1D DP dressed as an array problem.
```typescript
function maxSubArray(nums: number[]): number {
  let best = nums[0], cur = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}
```

### 10.6 Rotate Array — LeetCode 189 — Medium
Rotate array right by k steps, in-place, O(1) extra space.
**Approach:** reverse whole, reverse first k, reverse rest.
**Complexity:** O(n) time, O(1) space.
```typescript
function rotate(nums: number[], k: number): void {
  const n = nums.length; k %= n;
  const rev = (l: number, r: number) => {
    while (l < r) { [nums[l], nums[r]] = [nums[r], nums[l]]; l++; r--; }
  };
  rev(0, n - 1); rev(0, k - 1); rev(k, n - 1);
}
```
**Pitfall:** forgetting `k %= n` when k > n.

### 10.7 Merge Sorted Array — LeetCode 88 — Easy
Merge two sorted arrays. First array has enough trailing space to hold both.
**Approach:** fill from the back to avoid overwriting.
**Complexity:** O(m + n).
```typescript
function merge(nums1: number[], m: number, nums2: number[], n: number): void {
  let i = m - 1, j = n - 1, k = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) nums1[k--] = nums1[i--];
    else nums1[k--] = nums2[j--];
  }
}
```

### 10.8 Container With Most Water — LeetCode 11 — Medium
Given heights, find two indices whose bar-pair holds the most water.
**Approach:** two pointers from the ends, always move the shorter side inward.
**Complexity:** O(n) time, O(1) space.
```typescript
function maxArea(height: number[]): number {
  let l = 0, r = height.length - 1, best = 0;
  while (l < r) {
    const area = Math.min(height[l], height[r]) * (r - l);
    if (area > best) best = area;
    if (height[l] < height[r]) l++; else r--;
  }
  return best;
}
```

### 10.9 3Sum — LeetCode 15 — Medium
Find all unique triplets that sum to zero.
**Approach:** sort, fix one, two-pointer the rest, skip duplicates carefully.
**Complexity:** O(n^2) time, O(1) extra (ignoring output).
```typescript
function threeSum(nums: number[]): number[][] {
  nums.sort((a, b) => a - b);
  const res: number[][] = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let l = i + 1, r = nums.length - 1;
    while (l < r) {
      const s = nums[i] + nums[l] + nums[r];
      if (s === 0) {
        res.push([nums[i], nums[l], nums[r]]);
        while (l < r && nums[l] === nums[l + 1]) l++;
        while (l < r && nums[r] === nums[r - 1]) r--;
        l++; r--;
      } else if (s < 0) l++;
      else r--;
    }
  }
  return res;
}
```
**Pitfall:** the two `while` dedup loops inside the `s===0` branch are the classic mistake spot.

### 10.10 Trapping Rain Water — LeetCode 42 — Hard
Given elevation map, compute trapped water after rain.
**Approach:** two pointers — always advance from the shorter side, track max seen on each side.
**Complexity:** O(n) time, O(1) space.
```typescript
function trap(height: number[]): number {
  let l = 0, r = height.length - 1, leftMax = 0, rightMax = 0, total = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      height[l] >= leftMax ? (leftMax = height[l]) : (total += leftMax - height[l]);
      l++;
    } else {
      height[r] >= rightMax ? (rightMax = height[r]) : (total += rightMax - height[r]);
      r--;
    }
  }
  return total;
}
```

## 11. Quick-recall cheat sheet

- **O(1) random access** — the reason arrays dominate; every other operation is measured against this baseline.
- **O(1) amortized append**, but **O(n) shift/unshift/insert-middle/delete-middle**. Never use `.shift()` in hot loops.
- **Cache friendliness** often matters more than Big-O — a "slower" array beats a "faster" linked list in real code most of the time.
- **Typed arrays** (`Int32Array`, `Float64Array`) for numeric hot paths.
- **Preallocate with `new Array(n)`** when size is known to avoid resize copies.
- **Interview patterns:** two pointers (opposite or same-direction), sliding window, prefix sums, in-place partitioning.
- **First question to ask on any array problem:** "is it sorted?" — sorted arrays unlock binary search (O(log n)) and two-pointer techniques.
