# Union-Find (Disjoint Set Union) — Near-O(1) Connectivity Queries

> **One-line summary:** Union-Find (also called Disjoint Set Union, DSU) maintains a collection of disjoint sets and answers "are these two things in the same set?" plus "merge these two sets" in near-O(1) amortized time. The Swiss-army knife of connectivity problems.

## 1. What is it? (Plain English)

You have N people in a room, initially strangers (N groups of 1). Two operations:
- **union(a, b)** — declare a and b friends; if they weren't already in the same group, merge their groups.
- **find(a)** — return the representative "leader" of a's group.
- **connected(a, b)** — `find(a) === find(b)`.

Union-Find is the tiny data structure that runs all this in essentially constant time (technically inverse Ackermann alpha(n), which is <= 4 for any input in the observable universe).

Under the hood: each element points to a "parent"; the root is the group's representative. `find(x)` walks up parent pointers to the root. `union(x, y)` finds both roots and makes one point to the other. Two optimizations — **union by rank** and **path compression** — squeeze out the near-constant complexity.

## 2. Why does it exist? (The problem it solves)

- Kruskal's MST — cycle checking.
- Connected components in dynamic graphs (edges added over time).
- Grid connectivity (islands merging).
- Detecting friend circles / equivalence classes.
- Online percolation problems.
- Cycle detection in dynamic undirected graphs.
- Redundant connection detection.

For all these, hash-set-based approaches would need O(n) per query. Union-Find gives you O(alpha(n)) — effectively O(1).

## 3. How it works (Intuition)

### The core structure

Every element has a `parent[i]`. Initially `parent[i] = i` (everyone's their own leader).

**find(x):** if `parent[x] === x`, x is the root; return x. Else recurse on `parent[x]`.

**union(x, y):** find roots of both. If different, set one root's parent to the other.

### Two optimizations that get you near-O(1)

**1. Union by rank (or size).** Track each root's "rank" (depth of its tree). When merging, hang the shorter tree under the taller. Keeps trees shallow.

**2. Path compression.** During `find`, once you know the root, point every node along the path directly to it. Next `find` on any of those is O(1).

With both, amortized cost per op is O(alpha(n)) — effectively constant.

## 4. Core operations & complexity

| Operation | Time (amortized) |
|---|---|
| find | O(alpha(n)) ~ O(1) |
| union | O(alpha(n)) ~ O(1) |
| connected | O(alpha(n)) ~ O(1) |
| Initialize (n elements) | O(n) |

alpha(n) is the inverse Ackermann function; for n = 10^80 (atoms in the universe), alpha(n) = 4. So for any practical n, treat DSU as constant time.

## 5. Implementation in JavaScript / TypeScript

```typescript
export class DSU {
  private parent: number[];
  private rank: number[];        // upper bound on tree height rooted at i
  private _components: number;

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this._components = n;
  }

  get components(): number { return this._components; }

  find(x: number): number {
    // Path compression (iterative)
    let root = x;
    while (this.parent[root] !== root) root = this.parent[root];
    // Second pass: point every node directly to root
    while (this.parent[x] !== root) {
      const next = this.parent[x];
      this.parent[x] = root;
      x = next;
    }
    return root;
  }

  union(x: number, y: number): boolean {
    const rx = this.find(x), ry = this.find(y);
    if (rx === ry) return false;
    // Union by rank
    if (this.rank[rx] < this.rank[ry]) this.parent[rx] = ry;
    else if (this.rank[rx] > this.rank[ry]) this.parent[ry] = rx;
    else { this.parent[ry] = rx; this.rank[rx]++; }
    this._components--;
    return true;
  }

  connected(x: number, y: number): boolean {
    return this.find(x) === this.find(y);
  }
}

// String-keyed variant using a Map
export class DSUMap<T> {
  private parent = new Map<T, T>();
  find(x: T): T {
    if (!this.parent.has(x)) this.parent.set(x, x);
    while (this.parent.get(x)! !== x) {
      const p = this.parent.get(x)!;
      this.parent.set(x, this.parent.get(p)!);
      x = this.parent.get(x)!;
    }
    return x;
  }
  union(a: T, b: T): boolean {
    const ra = this.find(a), rb = this.find(b);
    if (ra === rb) return false;
    this.parent.set(ra, rb);
    return true;
  }
}
```

## 6. Pros and Cons

**Pros**
- **Near-constant time per operation.**
- **Trivially simple to implement** — 15 lines of core logic.
- **Space O(n)** — one integer per element.
- **Powers a huge class of connectivity problems.**

**Cons**
- **Only handles UNIONS, not splits.** Once two sets are merged, they cannot be un-merged (without more complex data structures like Link-Cut trees).
- **No efficient enumeration** of a set's members — for that you'd need to scan or maintain extra structure.
- **Requires elements to be integer-indexable** (0..n-1) for the array version; hash-map version is a bit slower.

## 7. Where it's used in the real world

- **Kruskal's MST** — cycle-check on each edge.
- **Distributed consensus** — leader-election / group-membership questions.
- **Percolation modeling** (statistical physics, epidemiology).
- **Image segmentation** — merge adjacent pixels into regions.
- **Compiler register allocation** — equivalence classes of variables.
- **UnionPay-style payment systems** — merging user accounts.
- **Social network friend-circle detection.**
- **Redundancy elimination in queries** — merging equivalent expressions.

## 8. Common variations / related structures

- **Union by size** — instead of rank, hang smaller tree under larger. Same complexity.
- **Weighted / rooted union-find** — carry weights along parent pointers; useful for problems with pairwise weight/relative-position constraints.
- **Persistent union-find** — supports queries at any past point in history.
- **Link-Cut trees** — support both union and split; much more complex.
- **Small-to-large merging** — hand-rolled union-find in DSU-on-tree techniques.

## 9. Interview patterns this unlocks

- **Number of connected components (dynamic)** — process edges one at a time.
- **Redundant Connection** — first edge that fails union is the answer.
- **Friend circles / provinces** — count remaining components after all unions.
- **Accounts merge** — string-keyed DSU.
- **Longest consecutive sequence with unions.**

## 10. Curated problems (10)

### 10.1 Number of Provinces — LeetCode 547 — Medium
Given adjacency matrix, count friend circles.
```typescript
function findCircleNum(isConnected: number[][]): number {
  const n = isConnected.length;
  const dsu = new DSU(n);
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      if (isConnected[i][j]) dsu.union(i, j);
  return dsu.components;
}
```

### 10.2 Redundant Connection — LeetCode 684 — Medium
Given edges, find one whose removal leaves a tree.
```typescript
function findRedundant(edges: number[][]): number[] {
  const dsu = new DSU(edges.length + 1);
  for (const [u, v] of edges) if (!dsu.union(u, v)) return [u, v];
  return [];
}
```

### 10.3 Accounts Merge — LeetCode 721 — Medium
Merge accounts sharing an email. Union-Find keyed by emails.

### 10.4 Number of Islands II — LeetCode 305 — Hard
Dynamic version — land cells added one by one. Union-Find with 4-neighbor unions.

### 10.5 Most Stones Removed with Same Row or Column — LeetCode 947 — Medium
Union stones sharing a row or column; answer = n - number of components.

### 10.6 Regions Cut By Slashes — LeetCode 959 — Medium
Split each cell into 4 triangles; DSU on 4n^2 pieces.

### 10.7 Satisfiability of Equality Equations — LeetCode 990 — Medium
Union all `a==b`; then check `a!=b` doesn't share a root.

### 10.8 Bricks Falling When Hit — LeetCode 803 — Hard
Reverse-time trick: rebuild bricks in reverse, use DSU.

### 10.9 Number of Operations to Make Network Connected — LeetCode 1319 — Medium
DSU components counting + edge redundancy.

### 10.10 Making A Large Island — LeetCode 827 — Hard
DSU + one-cell flip evaluation. Each 0-cell tries to merge up to 4 neighboring island IDs.

## 11. Quick-recall cheat sheet

- **parent[i]** initialized to `i`; `find` walks up; `union` links roots.
- **Two optimizations required for near-O(1):** union by rank/size + path compression.
- **components counter** — decrement on every successful union; peek in O(1).
- **Handles adding edges only.** No efficient split.
- **Interview red flags** — "dynamic connectivity", "friend circle", "detect redundant edge in a tree-plus-one-edge", "merge accounts by shared attribute" — DSU is the answer.
- **Fits in 15 lines of code.** Practice writing it from scratch until it's muscle memory.
- **Alpha(n) is effectively O(1)** — quote this in interviews; don't hand-wave with "log n".
