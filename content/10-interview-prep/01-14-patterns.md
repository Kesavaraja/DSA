# The 14 Coding Interview Patterns

> **One-line summary:** ~90% of coding interview problems reduce to one of these 14 patterns. Recognize the pattern, template the code, solve fast. This chapter is your Rosetta Stone.

Roughly ordered from most-common to more-specialized.

## 1. Sliding Window
**Signals:** longest / shortest / count subarray or substring with property; fixed or variable window size; string permutations.
**Template:** grow right; while invalid, shrink left; record answer.
**Chapter:** [Sliding Window](../05-techniques/02-sliding-window.md).
**Problems:** LC 3, 76, 209, 424, 438, 567, 1004, 1493.

## 2. Two Pointers (Opposite Direction)
**Signals:** sorted array; pair sum; palindrome; area/container; 3-sum.
**Template:** `l = 0, r = n-1`; advance based on comparison.
**Chapter:** [Two Pointers](../05-techniques/01-two-pointers.md).
**Problems:** LC 1 (sorted variant), 11, 15, 42, 125, 167, 344, 977.

## 3. Fast & Slow Pointers
**Signals:** linked list cycle, middle, kth-from-end; happy number.
**Template:** slow moves 1, fast moves 2.
**Chapter:** [Linked Lists](../01-linear/03-linked-lists.md).
**Problems:** LC 141, 142, 202, 234, 287, 457, 876.

## 4. Merge Intervals
**Signals:** overlapping intervals; meeting rooms; interval addition or intersection.
**Template:** sort by start; iterate; merge or count overlaps.
**Problems:** LC 56, 57, 253, 435, 452, 986, 1229.

## 5. Cyclic Sort
**Signals:** array of 1..n with duplicates/missing; find missing / duplicate; smallest missing positive.
**Template:** while `nums[i] != nums[nums[i]-1]`, swap.
**Problems:** LC 41, 268, 287, 442, 448, 645.

## 6. In-Place Reversal of a Linked List
**Signals:** reverse whole/sublist/K-groups.
**Template:** 3 pointers `prev, cur, next`.
**Chapter:** [Linked Lists](../01-linear/03-linked-lists.md).
**Problems:** LC 25, 92, 143, 206, 234, 1721.

## 7. Tree Breadth-First Search
**Signals:** level order, zigzag, right side view, average per level, per-level extremes.
**Template:** queue; snapshot size per level.
**Chapter:** [Traversals](../02-trees/03-traversals.md).
**Problems:** LC 102, 103, 107, 111, 116, 199, 314, 429, 993, 1091.

## 8. Tree Depth-First Search
**Signals:** path sum, root-to-leaf paths, subtree property, LCA.
**Template:** recursive DFS; often two-return-value pattern (height + global answer).
**Chapter:** [Binary Trees](../02-trees/01-binary-trees.md).
**Problems:** LC 100, 104, 105, 110, 112, 124, 129, 226, 236, 297, 543, 863.

## 9. Two Heaps
**Signals:** median from stream; scheduling with earliest-end / latest-start; sliding-window median.
**Template:** max-heap for lower half, min-heap for upper half.
**Chapter:** [Heaps](../02-trees/05-heaps-priority-queues.md).
**Problems:** LC 295, 480, 502, 621, 1425.

## 10. Subsets / Backtracking
**Signals:** all combinations, permutations, subsets, partitions, arrangements.
**Template:** DFS with apply -> recurse -> undo.
**Chapter:** [Backtracking](../06-paradigms/03-backtracking.md).
**Problems:** LC 17, 22, 39, 46, 51, 78, 90, 131, 216, 267.

## 11. Modified Binary Search
**Signals:** search in rotated / infinite / bitonic array; smallest number >= target; first bad version; binary-search-on-answer.
**Template:** lower_bound / upper_bound + slope reasoning; or bsOnAnswer.
**Chapter:** [Searching](../04-sorting-searching/02-searching.md).
**Problems:** LC 33, 34, 74, 153, 162, 240, 278, 410, 704, 875, 1011, 1231.

## 12. Top K Elements
**Signals:** kth largest / smallest; k closest / most frequent.
**Template:** min-heap of size K.
**Chapter:** [Heaps](../02-trees/05-heaps-priority-queues.md).
**Problems:** LC 215, 347, 373, 378, 692, 703, 973, 1481.

## 13. K-Way Merge
**Signals:** merge K sorted lists / arrays; smallest number in K sorted lists; sorted matrix problems.
**Template:** min-heap of K pointers.
**Problems:** LC 21, 23, 373, 378, 632.

## 14. Dynamic Programming (multi-flavor)
**Signals:** count number of ways; max/min with picks; substring/subsequence; knapsack-flavored; overlapping subproblems.
**Template:** identify state / transition / base / order / answer.
**Chapter:** [Dynamic Programming](../06-paradigms/02-dynamic-programming.md).
**Problems:** LC 5, 10, 32, 53, 62, 63, 70, 72, 121, 139, 188, 198, 300, 322, 416, 494, 518, 583, 647, 887, 1143, 1547.

---

## Bonus meta-patterns

- **Union-Find** — dynamic connectivity, redundant edge (see [Union-Find](../03-graphs/06-union-find.md)).
- **Topological Sort** — build order, course schedule (see [Topological Sort](../03-graphs/05-topological-sort.md)).
- **Bitmask** — n <= 20 assignment / subset problems (see [Bit Manipulation](../05-techniques/04-bit-manipulation.md)).
- **Trie** — prefix problems (see [Tries](../02-trees/06-tries.md)).
- **Monotonic Stack / Deque** — next greater/smaller, sliding-window max (see [Stacks](../01-linear/04-stacks.md)).

## How to use this list

1. Read every pattern's chapter until you know the template cold.
2. Solve 5-10 problems per pattern.
3. When you see a new problem, ask: *"which pattern fits the shape?"* If you can't say within 2 minutes, brute-force first, then look for a pattern to optimize.
4. Speed comes from pattern recognition, not raw problem count. 200 focused problems > 1000 random ones.

## Priority order for interview prep

If you have 8 weeks and can only master a subset, do them in this order:
1. Sliding Window
2. Two Pointers
3. Tree DFS + BFS
4. Modified Binary Search
5. Backtracking
6. Dynamic Programming
7. Top K
8. Hash-map frequency (not on the 14 list but implicit)
9. Union-Find
10. Merge Intervals
11. Fast/Slow
12. Cyclic Sort
13. Topological Sort
14. In-place LL reversal
15. Two Heaps
16. K-way merge
17. Bitmask / Trie / Monotonic stack — as encountered.
