# Problem Index — Every Curated Problem, Sorted

> **Use this as your pre-interview review sheet.** All ~150 curated LeetCode problems from the book, grouped by number so you can scan quickly, cross-linked to the chapter that solves them.

## By LeetCode number

| # | Title | Difficulty | Chapter | Primary pattern |
|---|---|---|---|---|
| 1 | Two Sum | Easy | [Arrays](../01-linear/01-arrays.md), [Hash Tables](../01-linear/06-hash-tables.md) | Hash-map complement lookup |
| 2 | Add Two Numbers | Medium | [Linked Lists](../01-linear/03-linked-lists.md) | Digit-by-digit with carry |
| 3 | Longest Substring Without Repeating Chars | Medium | [Sliding Window](../05-techniques/02-sliding-window.md), [Strings](../01-linear/02-strings.md) | Sliding window + Set |
| 4 | Median of Two Sorted Arrays | Hard | [Searching](../04-sorting-searching/02-searching.md) | Binary search on partition |
| 5 | Longest Palindromic Substring | Medium | [Strings](../01-linear/02-strings.md) | Expand around center |
| 8 | String to Integer (atoi) | Medium | [Strings](../01-linear/02-strings.md) | Careful parsing |
| 10 | Regular Expression Matching | Hard | [DP](../06-paradigms/02-dynamic-programming.md) | 2D DP with `.` and `*` |
| 11 | Container With Most Water | Medium | [Arrays](../01-linear/01-arrays.md), [Two Pointers](../05-techniques/01-two-pointers.md) | Opposite-end two pointers |
| 14 | Longest Common Prefix | Easy | [Strings](../01-linear/02-strings.md) | Vertical scan |
| 15 | 3Sum | Medium | [Arrays](../01-linear/01-arrays.md), [Two Pointers](../05-techniques/01-two-pointers.md) | Sort + two pointers |
| 17 | Letter Combinations of a Phone Number | Medium | [Backtracking](../06-paradigms/03-backtracking.md) | Cartesian product DFS |
| 19 | Remove Nth Node From End | Medium | [Linked Lists](../01-linear/03-linked-lists.md) | Fast/slow two pointers |
| 20 | Valid Parentheses | Easy | [Stacks](../01-linear/04-stacks.md) | Match-on-close stack |
| 21 | Merge Two Sorted Lists | Easy | [Linked Lists](../01-linear/03-linked-lists.md) | Dummy head |
| 22 | Generate Parentheses | Medium | [Backtracking](../06-paradigms/03-backtracking.md) | Balanced count backtracking |
| 23 | Merge k Sorted Lists | Hard | [Heaps](../02-trees/05-heaps-priority-queues.md), [Linked Lists](../01-linear/03-linked-lists.md), [Divide & Conquer](../05-techniques/05-divide-and-conquer.md) | Min-heap or D&C |
| 25 | Reverse Nodes in k-Group | Hard | [Linked Lists](../01-linear/03-linked-lists.md) | In-place reversal |
| 26 | Remove Duplicates from Sorted Array | Easy | [Two Pointers](../05-techniques/01-two-pointers.md) | Read/write pointer |
| 28 | Implement strStr (KMP) | Easy | [String Algorithms](../07-strings/01-string-algorithms.md) | KMP failure function |
| 33 | Search in Rotated Sorted Array | Medium | [Searching](../04-sorting-searching/02-searching.md) | Modified binary search |
| 34 | Find First and Last Position | Medium | [Searching](../04-sorting-searching/02-searching.md) | lower_bound / upper_bound |
| 37 | Sudoku Solver | Hard | [Backtracking](../06-paradigms/03-backtracking.md) | Constraint-set backtracking |
| 39 | Combination Sum | Medium | [Backtracking](../06-paradigms/03-backtracking.md) | Reusable choices |
| 41 | First Missing Positive | Hard | [Interview Patterns](../10-interview-prep/01-14-patterns.md#5-cyclic-sort) | Cyclic sort |
| 42 | Trapping Rain Water | Hard | [Arrays](../01-linear/01-arrays.md), [Two Pointers](../05-techniques/01-two-pointers.md) | Two-pointer max tracking |
| 45 | Jump Game II | Medium | [Greedy](../06-paradigms/01-greedy.md) | BFS-level greedy |
| 46 | Permutations | Medium | [Backtracking](../06-paradigms/03-backtracking.md) | Used-array backtracking |
| 49 | Group Anagrams | Medium | [Strings](../01-linear/02-strings.md), [Hash Tables](../01-linear/06-hash-tables.md) | Signature hashing |
| 50 | Pow(x, n) | Medium | [Recursion](../00-foundations/03-recursion.md), [Divide & Conquer](../05-techniques/05-divide-and-conquer.md) | Fast exponentiation |
| 51 | N-Queens | Hard | [Backtracking](../06-paradigms/03-backtracking.md) | Column/diagonal sets |
| 53 | Maximum Subarray (Kadane) | Medium | [Arrays](../01-linear/01-arrays.md), [DP](../06-paradigms/02-dynamic-programming.md) | 1D DP |
| 55 | Jump Game | Medium | [Greedy](../06-paradigms/01-greedy.md) | Farthest-reach tracking |
| 56 | Merge Intervals | Medium | [Sorting](../04-sorting-searching/01-sorting.md) | Sort by start + sweep |
| 62 | Unique Paths | Medium | [DP](../06-paradigms/02-dynamic-programming.md), [Combinatorics](../09-math/02-combinatorics.md) | 2D DP or C(m+n-2, m-1) |
| 70 | Climbing Stairs | Easy | [DP](../06-paradigms/02-dynamic-programming.md) | 1D DP (Fibonacci) |
| 72 | Edit Distance | Hard | [DP](../06-paradigms/02-dynamic-programming.md) | Levenshtein 2D DP |
| 74 | Search a 2D Matrix | Medium | [Searching](../04-sorting-searching/02-searching.md) | Flatten + binary search |
| 75 | Sort Colors (Dutch National Flag) | Medium | [Sorting](../04-sorting-searching/01-sorting.md), [Two Pointers](../05-techniques/01-two-pointers.md) | Three-way partition |
| 76 | Minimum Window Substring | Hard | [Sliding Window](../05-techniques/02-sliding-window.md), [Strings](../01-linear/02-strings.md) | Sliding window + counters |
| 77 | Combinations | Medium | [Backtracking](../06-paradigms/03-backtracking.md) | C(n, k) enumeration |
| 78 | Subsets | Medium | [Backtracking](../06-paradigms/03-backtracking.md), [Bit Manipulation](../05-techniques/04-bit-manipulation.md) | Include/exclude DFS |
| 79 | Word Search | Medium | [Backtracking](../06-paradigms/03-backtracking.md) | Grid DFS + backtrack |
| 84 | Largest Rectangle in Histogram | Hard | [Stacks](../01-linear/04-stacks.md) | Monotonic increasing stack |
| 88 | Merge Sorted Array | Easy | [Arrays](../01-linear/01-arrays.md) | Fill from back |
| 92 | Reverse Linked List II | Medium | [Linked Lists](../01-linear/03-linked-lists.md) | In-place sub-reversal |
| 94 | Binary Tree Inorder Traversal | Easy | [Traversals](../02-trees/03-traversals.md) | Iterative in-order |
| 96 | Unique BSTs Count | Medium | [Combinatorics](../09-math/02-combinatorics.md) | Catalan numbers |
| 98 | Validate BST | Medium | [BSTs](../02-trees/02-bst.md) | Bounds-passing DFS |
| 100 | Same Tree | Easy | [Binary Trees](../02-trees/01-binary-trees.md) | Structural equality DFS |
| 101 | Symmetric Tree | Easy | [Binary Trees](../02-trees/01-binary-trees.md) | Mirror DFS |
| 102 | Binary Tree Level Order Traversal | Medium | [Traversals](../02-trees/03-traversals.md), [Queues](../01-linear/05-queues.md) | BFS with level snapshot |
| 103 | Zigzag Level Order | Medium | [Traversals](../02-trees/03-traversals.md) | BFS + direction toggle |
| 104 | Maximum Depth of Binary Tree | Easy | [Binary Trees](../02-trees/01-binary-trees.md) | Recursive height |
| 105 | Construct Binary Tree from Pre + Inorder | Medium | [Traversals](../02-trees/03-traversals.md) | Recursive index split |
| 108 | Convert Sorted Array to BST | Easy | [BSTs](../02-trees/02-bst.md) | Midpoint recursion |
| 110 | Balanced Binary Tree | Easy | [Binary Trees](../02-trees/01-binary-trees.md) | Post-order height check |
| 112 | Path Sum | Easy | [Binary Trees](../02-trees/01-binary-trees.md) | DFS with subtracted target |
| 113 | Path Sum II | Medium | [Traversals](../02-trees/03-traversals.md) | DFS + backtracking stack |
| 116 | Populating Next Right Pointers | Medium | [Traversals](../02-trees/03-traversals.md) | BFS or level-linking |
| 121 | Best Time to Buy Stock | Easy | [Arrays](../01-linear/01-arrays.md) | Track min + best diff |
| 124 | Binary Tree Maximum Path Sum | Hard | [Binary Trees](../02-trees/01-binary-trees.md) | DFS with 2-return trick |
| 125 | Valid Palindrome | Easy | [Strings](../01-linear/02-strings.md), [Two Pointers](../05-techniques/01-two-pointers.md) | Two-pointer + skip |
| 128 | Longest Consecutive Sequence | Medium | [Hash Tables](../01-linear/06-hash-tables.md) | Set + start-only walk |
| 129 | Sum Root to Leaf Numbers | Medium | [Traversals](../02-trees/03-traversals.md) | DFS with running number |
| 130 | Surrounded Regions | Medium | [BFS/DFS](../03-graphs/02-bfs-dfs.md) | Border DFS |
| 131 | Palindrome Partitioning | Medium | [Backtracking](../06-paradigms/03-backtracking.md) | Prefix palindrome + DFS |
| 133 | Clone Graph | Medium | [BFS/DFS](../03-graphs/02-bfs-dfs.md) | DFS + hash map |
| 134 | Gas Station | Medium | [Greedy](../06-paradigms/01-greedy.md) | Reset-on-negative sweep |
| 136 | Single Number | Easy | [Bit Manipulation](../05-techniques/04-bit-manipulation.md) | XOR all |
| 138 | Copy List with Random Pointer | Medium | [Linked Lists](../01-linear/03-linked-lists.md) | Interleave + split |
| 139 | Word Break | Medium | [DP](../06-paradigms/02-dynamic-programming.md) | 1D DP over prefix |
| 141 | Linked List Cycle | Easy | [Linked Lists](../01-linear/03-linked-lists.md) | Floyd's tortoise-hare |
| 142 | Linked List Cycle II | Medium | [Linked Lists](../01-linear/03-linked-lists.md) | Floyd + meeting-point reset |
| 143 | Reorder List | Medium | [Linked Lists](../01-linear/03-linked-lists.md) | Middle + reverse + merge |
| 146 | LRU Cache | Medium | [LRU/LFU Caches](../08-advanced/03-lru-lfu-caches.md), [Hash Tables](../01-linear/06-hash-tables.md) | Hash-map + doubly linked list |
| 150 | Evaluate Reverse Polish Notation | Medium | [Stacks](../01-linear/04-stacks.md) | Operand stack |
| 153 | Find Minimum in Rotated Sorted Array | Medium | [Searching](../04-sorting-searching/02-searching.md) | Modified binary search |
| 155 | Min Stack | Medium | [Stacks](../01-linear/04-stacks.md) | Parallel min-stack |
| 162 | Find Peak Element | Medium | [Searching](../04-sorting-searching/02-searching.md) | Slope binary search |
| 164 | Maximum Gap | Hard | [Sorting](../04-sorting-searching/01-sorting.md) | Radix or bucket sort |
| 166 | Fraction to Recurring Decimal | Medium | [Number Theory](../09-math/01-number-theory.md) | Long division + remainder map |
| 167 | Two Sum II (Sorted) | Medium | [Two Pointers](../05-techniques/01-two-pointers.md) | Opposite-end pointers |
| 179 | Largest Number | Medium | [Sorting](../04-sorting-searching/01-sorting.md) | Custom concat comparator |
| 189 | Rotate Array | Medium | [Arrays](../01-linear/01-arrays.md) | Triple reverse |
| 190 | Reverse Bits | Easy | [Bit Manipulation](../05-techniques/04-bit-manipulation.md) | Shift loop |
| 191 | Number of 1 Bits | Easy | [Bit Manipulation](../05-techniques/04-bit-manipulation.md) | Kernighan popcount |
| 198 | House Robber | Medium | [DP](../06-paradigms/02-dynamic-programming.md) | 1D DP |
| 199 | Binary Tree Right Side View | Medium | [Traversals](../02-trees/03-traversals.md) | BFS last-of-level |
| 200 | Number of Islands | Medium | [BFS/DFS](../03-graphs/02-bfs-dfs.md), [Union-Find](../03-graphs/06-union-find.md) | Grid DFS/BFS |
| 201 | Bitwise AND of Numbers Range | Medium | [Bit Manipulation](../05-techniques/04-bit-manipulation.md) | Common prefix |
| 204 | Count Primes | Medium | [Number Theory](../09-math/01-number-theory.md) | Sieve of Eratosthenes |
| 206 | Reverse Linked List | Easy | [Linked Lists](../01-linear/03-linked-lists.md) | 3-pointer iterative |
| 207 | Course Schedule | Medium | [Topological Sort](../03-graphs/05-topological-sort.md) | Cycle detection |
| 208 | Implement Trie | Medium | [Tries](../02-trees/06-tries.md) | Direct trie |
| 209 | Minimum Size Subarray Sum | Medium | [Sliding Window](../05-techniques/02-sliding-window.md) | Variable window |
| 210 | Course Schedule II | Medium | [Topological Sort](../03-graphs/05-topological-sort.md) | Kahn's |
| 211 | Word Dictionary (add + search) | Medium | [Tries](../02-trees/06-tries.md) | Trie with `.` wildcard |
| 212 | Word Search II | Hard | [Tries](../02-trees/06-tries.md) | Trie-pruned grid DFS |
| 214 | Shortest Palindrome | Hard | [String Algorithms](../07-strings/01-string-algorithms.md) | KMP failure function |
| 215 | Kth Largest Element | Medium | [Heaps](../02-trees/05-heaps-priority-queues.md), [Sorting](../04-sorting-searching/01-sorting.md) | Min-heap of size K / quickselect |
| 217 | Contains Duplicate | Easy | [Hash Tables](../01-linear/06-hash-tables.md) | Set membership |
| 218 | The Skyline Problem | Hard | [Segment Trees](../02-trees/07-segment-trees-and-bit.md), [Divide & Conquer](../05-techniques/05-divide-and-conquer.md) | Divide + skyline merge |
| 225 | Implement Stack using Queues | Easy | [Queues](../01-linear/05-queues.md) | Rotate-on-push |
| 226 | Invert Binary Tree | Easy | [Binary Trees](../02-trees/01-binary-trees.md) | Swap children DFS |
| 227 | Basic Calculator II | Medium | [Stacks](../01-linear/04-stacks.md) | Operand stack + precedence |
| 230 | Kth Smallest in BST | Medium | [BSTs](../02-trees/02-bst.md) | Iterative in-order + counter |
| 232 | Implement Queue using Stacks | Easy | [Stacks](../01-linear/04-stacks.md), [Queues](../01-linear/05-queues.md) | Two-stack amortized |
| 233 | Number of Digit One | Hard | [Combinatorics](../09-math/02-combinatorics.md) | Digit DP |
| 234 | Palindrome Linked List | Easy | [Linked Lists](../01-linear/03-linked-lists.md) | Middle + reverse half |
| 235 | LCA of a BST | Medium | [BSTs](../02-trees/02-bst.md) | Split-point walk |
| 236 | LCA of a Binary Tree | Medium | [Binary Trees](../02-trees/01-binary-trees.md) | Post-order lookup |
| 238 | Product of Array Except Self | Medium | [Arrays](../01-linear/01-arrays.md), [Prefix Sums](../05-techniques/03-prefix-sums.md) | Left + right products |
| 239 | Sliding Window Maximum | Hard | [Queues](../01-linear/05-queues.md), [Sliding Window](../05-techniques/02-sliding-window.md) | Monotonic deque |
| 240 | Search a 2D Matrix II | Medium | [Searching](../04-sorting-searching/02-searching.md) | Top-right elimination |
| 242 | Valid Anagram | Easy | [Strings](../01-linear/02-strings.md), [Hash Tables](../01-linear/06-hash-tables.md) | Frequency map |
| 253 | Meeting Rooms II | Medium | [Heaps](../02-trees/05-heaps-priority-queues.md) | Sort + heap of ends |
| 260 | Single Number III | Medium | [Bit Manipulation](../05-techniques/04-bit-manipulation.md) | XOR + bit partition |
| 268 | Missing Number | Easy | [Bit Manipulation](../05-techniques/04-bit-manipulation.md) | XOR indices + values |
| 269 | Alien Dictionary | Hard | [Topological Sort](../03-graphs/05-topological-sort.md) | Char DAG + topo sort |
| 278 | First Bad Version | Easy | [Searching](../04-sorting-searching/02-searching.md) | Binary search on answer |
| 279 | Perfect Squares | Medium | [DP](../06-paradigms/02-dynamic-programming.md), [Queues](../01-linear/05-queues.md) | DP or BFS |
| 283 | Move Zeroes | Easy | [Arrays](../01-linear/01-arrays.md), [Two Pointers](../05-techniques/01-two-pointers.md) | Read/write pointer |
| 287 | Find the Duplicate Number | Medium | [Interview Patterns](../10-interview-prep/01-14-patterns.md#5-cyclic-sort) | Cyclic sort or Floyd |
| 295 | Find Median from Data Stream | Hard | [Heaps](../02-trees/05-heaps-priority-queues.md) | Two heaps |
| 297 | Serialize and Deserialize Tree | Hard | [Binary Trees](../02-trees/01-binary-trees.md) | Pre-order + null markers |
| 300 | Longest Increasing Subsequence | Medium | [DP](../06-paradigms/02-dynamic-programming.md) | O(n^2) DP or O(n log n) patience |
| 303 | Range Sum Query — Immutable | Easy | [Prefix Sums](../05-techniques/03-prefix-sums.md) | 1D prefix sum |
| 304 | Range Sum Query 2D — Immutable | Medium | [Prefix Sums](../05-techniques/03-prefix-sums.md) | 2D prefix sum |
| 305 | Number of Islands II | Hard | [Union-Find](../03-graphs/06-union-find.md) | Dynamic connectivity |
| 307 | Range Sum Query — Mutable | Medium | [Segment Trees](../02-trees/07-segment-trees-and-bit.md) | BIT or segment tree |
| 315 | Count of Smaller Numbers After Self | Hard | [Segment Trees](../02-trees/07-segment-trees-and-bit.md) | BIT + coord compression |
| 322 | Coin Change | Medium | [DP](../06-paradigms/02-dynamic-programming.md) | 1D unbounded knapsack |
| 323 | Number of Connected Components | Medium | [BFS/DFS](../03-graphs/02-bfs-dfs.md), [Union-Find](../03-graphs/06-union-find.md) | BFS/DFS or DSU |
| 332 | Reconstruct Itinerary | Hard | [Shortest Paths](../03-graphs/03-shortest-paths.md) | Hierholzer's Euler path |
| 336 | Palindrome Pairs | Hard | [Tries](../02-trees/06-tries.md) | Reversed-word trie |
| 338 | Counting Bits | Easy | [Bit Manipulation](../05-techniques/04-bit-manipulation.md) | DP on low bit |
| 344 | Reverse String | Easy | [Two Pointers](../05-techniques/01-two-pointers.md) | Opposite-end swap |
| 347 | Top K Frequent Elements | Medium | [Heaps](../02-trees/05-heaps-priority-queues.md), [Hash Tables](../01-linear/06-hash-tables.md) | Freq map + heap/bucket |
| 371 | Sum of Two Integers | Medium | [Bit Manipulation](../05-techniques/04-bit-manipulation.md) | XOR + carry loop |
| 380 | Insert Delete GetRandom O(1) | Medium | [Hash Tables](../01-linear/06-hash-tables.md) | Hash + swap-and-pop |
| 384 | Shuffle an Array | Medium | [Randomized](../08-advanced/05-randomized-algorithms.md) | Fisher-Yates |
| 394 | Decode String | Medium | [Stacks](../01-linear/04-stacks.md) | Two stacks (counts + strings) |
| 410 | Split Array Largest Sum | Hard | [Searching](../04-sorting-searching/02-searching.md) | Binary search on answer |
| 416 | Partition Equal Subset Sum | Medium | [DP](../06-paradigms/02-dynamic-programming.md) | Subset-sum knapsack |
| 417 | Pacific Atlantic Water Flow | Medium | [BFS/DFS](../03-graphs/02-bfs-dfs.md) | Reverse DFS from oceans |
| 421 | Maximum XOR of Two Numbers | Medium | [Bit Manipulation](../05-techniques/04-bit-manipulation.md) | Bit-trie / greedy |
| 424 | Longest Repeating Character Replacement | Medium | [Sliding Window](../05-techniques/02-sliding-window.md) | Window + max-freq |
| 435 | Non-overlapping Intervals | Medium | [Greedy](../06-paradigms/01-greedy.md) | Sort by end + sweep |
| 438 | Find All Anagrams in a String | Medium | [Sliding Window](../05-techniques/02-sliding-window.md), [Strings](../01-linear/02-strings.md) | Fixed window + counters |
| 452 | Minimum Number of Arrows | Medium | [Greedy](../06-paradigms/01-greedy.md) | Sort by end + sweep |
| 454 | 4Sum II | Medium | [Hash Tables](../01-linear/06-hash-tables.md) | Two-sided hash map |
| 455 | Assign Cookies | Easy | [Greedy](../06-paradigms/01-greedy.md) | Sort + match greedy |
| 460 | LFU Cache | Hard | [LRU/LFU Caches](../08-advanced/03-lru-lfu-caches.md) | Freq-bucket + min-freq |
| 480 | Sliding Window Median | Hard | [Balanced Trees](../02-trees/04-balanced-trees.md) | Two heaps / BST |
| 493 | Reverse Pairs | Hard | [Segment Trees](../02-trees/07-segment-trees-and-bit.md), [Sorting](../04-sorting-searching/01-sorting.md) | Merge sort or BIT |
| 494 | Target Sum | Medium | [DP](../06-paradigms/02-dynamic-programming.md) | Subset-sum DP |
| 496 | Next Greater Element I | Easy | [Stacks](../01-linear/04-stacks.md) | Monotonic decreasing stack |
| 502 | IPO | Hard | [Heaps](../02-trees/05-heaps-priority-queues.md) | Two-heap greedy |
| 518 | Coin Change 2 | Medium | [DP](../06-paradigms/02-dynamic-programming.md) | Unbounded knapsack count |
| 523 | Continuous Subarray Sum | Medium | [Prefix Sums](../05-techniques/03-prefix-sums.md) | Prefix mod K + hash map |
| 525 | Contiguous Array | Medium | [Prefix Sums](../05-techniques/03-prefix-sums.md) | Treat 0 as -1 |
| 528 | Random Pick with Weight | Medium | [Randomized](../08-advanced/05-randomized-algorithms.md) | Prefix sum + binary search |
| 543 | Diameter of Binary Tree | Easy | [Binary Trees](../02-trees/01-binary-trees.md) | Depth + global max |
| 547 | Number of Provinces | Medium | [Union-Find](../03-graphs/06-union-find.md) | DSU components |
| 560 | Subarray Sum Equals K | Medium | [Prefix Sums](../05-techniques/03-prefix-sums.md), [Hash Tables](../01-linear/06-hash-tables.md) | Prefix sum + hash map |
| 567 | Permutation in String | Medium | [Sliding Window](../05-techniques/02-sliding-window.md) | Fixed window + counters |
| 588 | Design In-Memory File System | Hard | [LRU/LFU Caches](../08-advanced/03-lru-lfu-caches.md), [Tries](../02-trees/06-tries.md) | Trie |
| 621 | Task Scheduler | Medium | [Heaps](../02-trees/05-heaps-priority-queues.md), [Greedy](../06-paradigms/01-greedy.md) | Max-heap + cooldown |
| 622 | Design Circular Queue | Medium | [Queues](../01-linear/05-queues.md) | Ring buffer |
| 648 | Replace Words | Medium | [Tries](../02-trees/06-tries.md) | Trie root lookup |
| 653 | Two Sum IV — BST | Easy | [BSTs](../02-trees/02-bst.md) | Two-pointer on BST iterators |
| 669 | Trim a BST | Medium | [BSTs](../02-trees/02-bst.md) | Recursive prune |
| 684 | Redundant Connection | Medium | [Union-Find](../03-graphs/06-union-find.md) | First union failure |
| 686 | Repeated String Match | Medium | [String Algorithms](../07-strings/01-string-algorithms.md) | KMP or rolling hash |
| 692 | Top K Frequent Words | Medium | [Heaps](../02-trees/05-heaps-priority-queues.md) | Custom-comparator heap |
| 699 | Falling Squares | Hard | [Segment Trees](../02-trees/07-segment-trees-and-bit.md) | Lazy segment tree |
| 701 | Insert into a BST | Medium | [BSTs](../02-trees/02-bst.md) | Recursive splice |
| 703 | Kth Largest Element in a Stream | Easy | [Heaps](../02-trees/05-heaps-priority-queues.md) | Min-heap of size K |
| 704 | Binary Search | Easy | [Searching](../04-sorting-searching/02-searching.md) | Vanilla binary search |
| 706 | Design HashMap | Easy | [Hash Tables](../01-linear/06-hash-tables.md) | Separate chaining |
| 720 | Longest Word in Dictionary | Easy | [Tries](../02-trees/06-tries.md) | Trie + DFS |
| 721 | Accounts Merge | Medium | [Union-Find](../03-graphs/06-union-find.md) | Email-keyed DSU |
| 730 | Count Palindromic Subsequences | Hard | [Combinatorics](../09-math/02-combinatorics.md), [DP](../06-paradigms/02-dynamic-programming.md) | Combinatorial DP |
| 739 | Daily Temperatures | Medium | [Stacks](../01-linear/04-stacks.md) | Monotonic decreasing stack |
| 743 | Network Delay Time | Medium | [Shortest Paths](../03-graphs/03-shortest-paths.md) | Dijkstra |
| 745 | Prefix and Suffix Search | Hard | [Tries](../02-trees/06-tries.md) | Rotation trie |
| 763 | Partition Labels | Medium | [Greedy](../06-paradigms/01-greedy.md) | Last-occurrence sweep |
| 767 | Reorganize String | Medium | [Heaps](../02-trees/05-heaps-priority-queues.md), [Greedy](../06-paradigms/01-greedy.md) | Max-heap by freq |
| 778 | Swim in Rising Water | Hard | [Shortest Paths](../03-graphs/03-shortest-paths.md) | Dijkstra with max-metric |
| 787 | Cheapest Flights Within K Stops | Medium | [Shortest Paths](../03-graphs/03-shortest-paths.md) | Bellman-Ford limited |
| 803 | Bricks Falling When Hit | Hard | [Union-Find](../03-graphs/06-union-find.md) | Reverse-time DSU |
| 815 | Bus Routes | Hard | [Shortest Paths](../03-graphs/03-shortest-paths.md), [BFS/DFS](../03-graphs/02-bfs-dfs.md) | BFS on route graph |
| 827 | Making a Large Island | Hard | [Union-Find](../03-graphs/06-union-find.md) | DSU + flip evaluation |
| 863 | All Nodes Distance K | Medium | [Binary Trees](../02-trees/01-binary-trees.md) | Parent map + BFS |
| 875 | Koko Eating Bananas | Medium | [Searching](../04-sorting-searching/02-searching.md) | Binary search on answer |
| 876 | Middle of the Linked List | Easy | [Linked Lists](../01-linear/03-linked-lists.md) | Fast/slow pointer |
| 909 | Snakes and Ladders | Medium | [BFS/DFS](../03-graphs/02-bfs-dfs.md) | BFS on implicit graph |
| 912 | Sort an Array | Medium | [Sorting](../04-sorting-searching/01-sorting.md) | Merge / quick |
| 933 | Number of Recent Calls | Easy | [Queues](../01-linear/05-queues.md) | Timestamp queue |
| 947 | Most Stones Removed | Medium | [Union-Find](../03-graphs/06-union-find.md) | Row/col union |
| 959 | Regions Cut By Slashes | Medium | [Union-Find](../03-graphs/06-union-find.md) | 4-triangle DSU |
| 973 | K Closest Points to Origin | Medium | [Heaps](../02-trees/05-heaps-priority-queues.md), [Sorting](../04-sorting-searching/01-sorting.md) | Max-heap of size K |
| 977 | Squares of a Sorted Array | Easy | [Two Pointers](../05-techniques/01-two-pointers.md) | Fill from back |
| 986 | Interval List Intersections | Medium | [Interview Patterns](../10-interview-prep/01-14-patterns.md#4-merge-intervals) | Sweep two pointers |
| 990 | Satisfiability of Equality Equations | Medium | [Union-Find](../03-graphs/06-union-find.md) | Union equalities, verify inequalities |
| 992 | Subarrays with K Distinct Integers | Hard | [Sliding Window](../05-techniques/02-sliding-window.md) | At-most-K trick |
| 994 | Rotting Oranges | Medium | [BFS/DFS](../03-graphs/02-bfs-dfs.md), [Queues](../01-linear/05-queues.md) | Multi-source BFS |
| 1004 | Max Consecutive Ones III | Medium | [Sliding Window](../05-techniques/02-sliding-window.md) | Window with at most K zeros |
| 1011 | Capacity To Ship Packages | Medium | [Searching](../04-sorting-searching/02-searching.md) | Binary search on answer |
| 1032 | Stream of Characters | Hard | [Tries](../02-trees/06-tries.md), [String Algorithms](../07-strings/01-string-algorithms.md) | Reversed trie |
| 1046 | Last Stone Weight | Easy | [Heaps](../02-trees/05-heaps-priority-queues.md) | Max-heap simulation |
| 1071 | GCD of Strings | Easy | [Number Theory](../09-math/01-number-theory.md) | GCD on lengths |
| 1094 | Car Pooling | Medium | [Prefix Sums](../05-techniques/03-prefix-sums.md) | Difference array |
| 1109 | Corporate Flight Bookings | Medium | [Prefix Sums](../05-techniques/03-prefix-sums.md) | Difference array |
| 1135 | Connecting Cities With Minimum Cost | Medium | [MST](../03-graphs/04-mst.md) | Kruskal / Prim |
| 1136 | Parallel Courses | Medium | [Topological Sort](../03-graphs/05-topological-sort.md) | BFS-by-round Kahn |
| 1143 | Longest Common Subsequence | Medium | [DP](../06-paradigms/02-dynamic-programming.md) | 2D DP |
| 1146 | Snapshot Array | Medium | [Persistent DS](../08-advanced/04-persistent-ds.md) | Versioned sparse array |
| 1168 | Optimize Water Distribution | Hard | [MST](../03-graphs/04-mst.md) | MST + virtual well node |
| 1192 | Critical Connections | Hard | [SCC/Bridges](../03-graphs/07-scc-bridges-articulation.md) | Tarjan bridges |
| 1203 | Sort Items by Groups | Hard | [Topological Sort](../03-graphs/05-topological-sort.md) | Two-level topo sort |
| 1206 | Design Skiplist | Hard | [Skip Lists](../08-advanced/01-skip-lists.md) | Skip list impl |
| 1231 | Divide Chocolate | Hard | [Searching](../04-sorting-searching/02-searching.md) | Binary search on answer |
| 1248 | Number of Nice Subarrays | Medium | [Prefix Sums](../05-techniques/03-prefix-sums.md), [Sliding Window](../05-techniques/02-sliding-window.md) | Prefix count of odds |
| 1319 | Number of Operations to Connect Network | Medium | [Union-Find](../03-graphs/06-union-find.md) | DSU + component count |
| 1392 | Longest Happy Prefix | Hard | [String Algorithms](../07-strings/01-string-algorithms.md) | KMP failure pi[n-1] |
| 1425 | Constrained Subsequence Sum | Hard | [Heaps](../02-trees/05-heaps-priority-queues.md), [Sliding Window](../05-techniques/02-sliding-window.md) | DP + monotonic deque |
| 1462 | Course Schedule IV | Medium | [SCC/Bridges](../03-graphs/07-scc-bridges-articulation.md) | SCC condensation |
| 1481 | Least Number of Unique Ints | Medium | [Heaps](../02-trees/05-heaps-priority-queues.md) | Freq + min-heap |
| 1493 | Longest 1s After Deleting One | Medium | [Sliding Window](../05-techniques/02-sliding-window.md) | Window with 1 zero |
| 1547 | Minimum Cost to Cut a Stick | Hard | [DP](../06-paradigms/02-dynamic-programming.md) | Interval DP |
| 1584 | Min Cost to Connect All Points | Medium | [MST](../03-graphs/04-mst.md) | Kruskal / Prim |
| 1631 | Path With Minimum Effort | Medium | [Shortest Paths](../03-graphs/03-shortest-paths.md) | Dijkstra with max-metric |
| 1721 | Swapping Nodes in a Linked List | Medium | [Linked Lists](../01-linear/03-linked-lists.md) | Fast/slow k-from-end |
| 1928 | Min Cost to Reach Destination in Time | Hard | [Shortest Paths](../03-graphs/03-shortest-paths.md) | Dijkstra on 2D state |
| 1976 | Number of Ways to Arrive at Destination | Medium | [Shortest Paths](../03-graphs/03-shortest-paths.md) | Dijkstra + path count |

## Studying with this index

Two study styles work well:

1. **Chapter-first:** read a chapter cover-to-cover, do every problem in its "Curated problems" section, come back to this index for cross-references.
2. **Pattern-first:** pick a pattern from the [14 patterns](../10-interview-prep/01-14-patterns.md), grep this index for it, do 10-15 problems in that pattern before moving on.

For interview review, this table is the fastest way to remember "which chapter covers this problem" when your recall stalls. Bookmark the PDF page and treat it as your pre-interview crib sheet.
