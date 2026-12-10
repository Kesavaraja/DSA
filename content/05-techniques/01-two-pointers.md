# Two Pointers — The In-Place Swiss-Army Knife

> **One-line summary:** Two pointers walking through an array (from opposite ends, at different speeds, or in the same direction) turn many O(n^2) brute-force problems into O(n) with O(1) extra memory.

## 1. What is it? (Plain English)

Instead of nested loops trying every pair `(i, j)`, use two indices that move toward each other or together — each element visited at most a couple of times.

Three flavors:
- **Opposite ends** — `l = 0, r = n-1`, move toward middle. Palindrome check, 2-sum on sorted array, container-with-most-water.
- **Same direction, different speeds** — fast pointer moves n steps ahead of slow. Middle of linked list, cycle detection, nth-from-end.
- **Read/write in-place** — `w` (write) advances only when a condition holds; `r` (read) always advances. Remove duplicates, move zeros.

## 2. Why does it exist? (The problem it solves)

Nested loops explore all `(i, j)` pairs — O(n^2). Two pointers rely on some **monotonic property** (sorted, or a moving invariant) to skip pairs. Result: O(n) time, O(1) space, on problems that "feel" like they need O(n^2).

## 3. How it works (Intuition + patterns)

### Pattern A — Opposite ends on a sorted array (2-sum family)

```
l = 0, r = n - 1
while l < r:
  sum = arr[l] + arr[r]
  if sum == target: found
  elif sum < target: l++     # need bigger, only the left can grow
  else: r--
```

Correctness: at every step, moving inward eliminates the only remaining possibility involving that endpoint (any pair involving `arr[l]` with `sum < target` is too small; move on).

### Pattern B — Fast/slow (linked-list cycle, middle)

```
slow = head, fast = head
while fast and fast.next:
  slow = slow.next
  fast = fast.next.next
# when fast falls off, slow is at middle
# if slow ever equals fast (before fast falls off), there's a cycle
```

### Pattern C — Read/write in-place (remove duplicates, partition)

```
w = 0
for r in 0..n-1:
  if keep(arr[r]):
    arr[w] = arr[r]
    w++
# arr[0..w-1] now holds the kept elements
```

## 4. Core operations & complexity

Every two-pointer solution below has the same shape:

| Task | Time | Space |
|---|---|---|
| Palindrome check | O(n) | O(1) |
| 2-sum sorted | O(n) | O(1) |
| Move zeros / partition | O(n) | O(1) |
| Reverse string in place | O(n) | O(1) |
| Cycle detection (Floyd) | O(n) | O(1) |
| Middle of linked list | O(n) | O(1) |
| Trapping rain water | O(n) | O(1) |
| 3-sum (with sort + fixed-i + two-pointer) | O(n^2) | O(1) extra |

## 5. Implementation in JavaScript / TypeScript

```typescript
// Pattern A: 2-sum on a SORTED array — returns [l, r] indices or null.
export function twoSumSorted(a: number[], target: number): [number, number] | null {
  let l = 0, r = a.length - 1;
  while (l < r) {
    const s = a[l] + a[r];
    if (s === target) return [l, r];
    if (s < target) l++;
    else r--;
  }
  return null;
}

// Pattern B: middle of a singly linked list.
type ListNode<T> = { value: T; next: ListNode<T> | null } | null;
export function middle<T>(head: ListNode<T>): ListNode<T> {
  let slow = head, fast = head;
  while (fast && fast.next) { slow = slow!.next; fast = fast.next.next; }
  return slow;
}

// Pattern B: cycle detection.
export function hasCycle<T>(head: ListNode<T>): boolean {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow!.next; fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}

// Pattern C: remove duplicates from a sorted array in place, return new length.
export function removeDuplicates(a: number[]): number {
  if (!a.length) return 0;
  let w = 1;
  for (let r = 1; r < a.length; r++) if (a[r] !== a[r - 1]) a[w++] = a[r];
  return w;
}

// Pattern C: move zeros to end, preserve order of nonzeros.
export function moveZeroes(a: number[]): void {
  let w = 0;
  for (let r = 0; r < a.length; r++) if (a[r] !== 0) { [a[w], a[r]] = [a[r], a[w]]; w++; }
}
```

## 6. Pros and Cons

**Pros**
- **O(n) time, O(1) space** — hard to beat.
- **Simple, elegant, easy to remember.**
- **Works on many "pair" problems** without any additional data structure.

**Cons**
- **Requires a monotonic property** (sortedness, or an invariant that only grows/shrinks in one direction).
- **Not always obvious** why the technique works on unfamiliar problems.
- **Can be off-by-one heavy** when combined with duplicate skipping (see 3Sum).

## 7. Where it's used in the real world

- **Streaming systems** — read/write pointer patterns on ring buffers.
- **Parser combinators** — advancing input pointer without lookahead buffering.
- **Text editors** — text-diff algorithms rely on two-pointer merges.
- **rsync's rolling hash** — sliding pair of pointers.
- **Network protocols** — sliding-window ACK schemes are basically fast/slow pointers.
- **Interview coding rounds** — 1 in every 4 array problems is a two-pointer disguise.

## 8. Common variations / related topics

- [Sliding window](./02-sliding-window.md) — a specialization where both pointers move rightward, maintaining a valid window between them.
- **Multi-way merge with K pointers** — merging K sorted arrays.
- **Merge step of merge sort** — two-pointer walk.
- **Three-pointer partition** (Dutch National Flag) — three logical pointers `lo`, `mid`, `hi` for 3-way partitioning.

## 9. Interview patterns this unlocks

Two pointers appears in ~15% of medium/hard array + string problems. Learning it well pays off on every subsequent interview.

## 10. Curated problems (10)

### 10.1 Valid Palindrome — LeetCode 125 — Easy
Opposite ends, skip non-alnum, compare.

### 10.2 Two Sum II (Sorted) — LeetCode 167 — Medium
Direct pattern A.

### 10.3 3Sum — LeetCode 15 — Medium
Sort, fix i, two-pointer the rest. Skip duplicates carefully.

### 10.4 Container With Most Water — LeetCode 11 — Medium
Two pointers from ends; always move the shorter side inward.

### 10.5 Trapping Rain Water — LeetCode 42 — Hard
Two pointers with left-max and right-max.

### 10.6 Remove Duplicates from Sorted Array — LeetCode 26 — Easy
Pattern C.

### 10.7 Move Zeroes — LeetCode 283 — Easy
Pattern C.

### 10.8 Reverse String — LeetCode 344 — Easy
Opposite ends, swap.

### 10.9 Sort Colors — LeetCode 75 — Medium
Three-way pointers (Dutch National Flag).

### 10.10 Squares of a Sorted Array — LeetCode 977 — Easy
Two pointers from ends, fill output from the back with the larger square.

## 11. Quick-recall cheat sheet

- **Opposite ends** — sorted arrays and palindrome-shaped problems.
- **Fast/slow** — linked-list cycles, middles, kth-from-end.
- **Read/write** — in-place filtering, partitioning, deduplication.
- **O(n) time, O(1) space** on problems that superficially seem to need O(n^2) or an extra array.
- **Requires sortedness OR a monotonic invariant.** When you see "sorted" in the problem, try two pointers first.
- **Interview flag:** any "pair", "triplet", "in-place rearrangement", or "palindrome" prompt on an array — reach for two pointers.
