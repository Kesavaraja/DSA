# Minimum Spanning Trees — Kruskal & Prim

> **One-line summary:** An MST connects all vertices of a weighted undirected graph using edges with the smallest possible total weight, and no cycles. Two classic greedy algorithms: Kruskal (edge-based, uses Union-Find) and Prim (vertex-based, uses a min-heap).

## 1. What is it? (Plain English)

You need to lay cables so every office in your building has internet. Cables have costs (distance, materials, permits). You want every office connected but you don't want to pay for redundant loops. You need N-1 cables total (for N offices), and you want the cheapest such set.

That's the **Minimum Spanning Tree** problem. Result: a tree (no cycles) that spans all vertices with the minimum total edge weight.

Two ways to find it:
- **Kruskal** — sort all edges cheapest-first; add each one if it doesn't form a cycle (use Union-Find to check).
- **Prim** — start at any vertex; repeatedly add the cheapest edge that connects the current tree to an outside vertex (use min-heap).

Both are greedy. Both produce a valid MST (may differ if edge weights tie, but the total cost is identical).

## 2. Why does it exist? (The problem it solves)

- Network design (cabling, water pipes, road networks).
- Clustering (single-linkage clustering).
- Image segmentation.
- Approximation algorithms for Traveling Salesman.

Any time you need "connect everything, minimize total cost, no redundancy," MST is the answer.

## 3. How they work (Intuition)

### Kruskal

1. Sort every edge by weight ascending.
2. Initialize Union-Find with all vertices in their own sets.
3. For each edge (u, v, w) in sorted order:
   - If `find(u) != find(v)`, add the edge to MST and `union(u, v)`.
4. Stop when MST has V-1 edges.

Uses [Union-Find](./06-union-find.md) for fast cycle checks.

### Prim

1. Pick any starting vertex; add it to the MST.
2. Maintain a min-heap of (weight, edge) that connect an in-MST vertex to an out-of-MST vertex.
3. Repeatedly pop the cheapest such edge; if it lands on an out-of-MST vertex, add it and add its edges to the heap.
4. Stop when all vertices are in the MST.

### Which to pick?

- **Kruskal wins** when the graph is sparse and you already have an edge list.
- **Prim wins** when the graph is dense (its heap-free array version is O(V^2), competitive with Kruskal's O(E log E) when E ~ V^2).

## 4. Core operations & complexity

| Algorithm | Time | Space | Best for |
|---|---|---|---|
| Kruskal | O(E log E) | O(V + E) | Sparse graphs; when edges are already sorted. |
| Prim + min-heap | O((V + E) log V) | O(V + E) | Dense graphs; adjacency list. |
| Prim + adjacency matrix | O(V^2) | O(V^2) | Very dense; simpler code. |
| Boruvka's algorithm | O(E log V) | O(V + E) | Parallelizable; used in distributed systems. |

## 5. Implementation in JavaScript / TypeScript

### Kruskal (with Union-Find)

```typescript
class DSU {
  private parent: number[];
  private rank: number[];
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
  }
  find(x: number): number {
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
    return this.parent[x];
  }
  union(x: number, y: number): boolean {
    const rx = this.find(x), ry = this.find(y);
    if (rx === ry) return false;
    if (this.rank[rx] < this.rank[ry]) this.parent[rx] = ry;
    else if (this.rank[rx] > this.rank[ry]) this.parent[ry] = rx;
    else { this.parent[ry] = rx; this.rank[rx]++; }
    return true;
  }
}

export function kruskal(n: number, edges: Array<[number, number, number]>): number {
  edges.sort((a, b) => a[2] - b[2]);
  const dsu = new DSU(n);
  let total = 0, taken = 0;
  for (const [u, v, w] of edges) {
    if (dsu.union(u, v)) { total += w; taken++; if (taken === n - 1) break; }
  }
  return taken === n - 1 ? total : -1; // -1 if disconnected
}
```

### Prim (with min-heap)

```typescript
import { Heap } from "../../code/trees/heap";

export function prim(n: number, adj: Array<Array<[number, number]>>, start = 0): number {
  const inMST = new Array(n).fill(false);
  const pq = new Heap<[number, number]>((a, b) => a[0] - b[0]); // [weight, node]
  pq.push([0, start]);
  let total = 0, taken = 0;
  while (pq.size && taken < n) {
    const [w, u] = pq.pop()!;
    if (inMST[u]) continue;
    inMST[u] = true;
    total += w; taken++;
    for (const [v, wv] of adj[u]) if (!inMST[v]) pq.push([wv, v]);
  }
  return taken === n ? total : -1;
}
```

## 6. Pros and Cons

**Pros**
- **Optimal by construction.** Greedy actually works here (rare).
- **Well-understood, fast, easy-ish to code.**
- **Kruskal + Union-Find is a beautiful teaching example** of composing simple building blocks.

**Cons**
- **Requires the graph to be connected** to have any spanning tree at all.
- **Prim needs an efficient priority queue** — JS doesn't ship one.
- **MSTs are unique only if all edge weights are distinct.**
- **Does not solve related problems** like Steiner Tree (subset of vertices) or minimum-cost flow.

## 7. Where it's used in the real world

- **Network design** — laying fiber, water pipes, electrical grids.
- **Circuit design** — routing on chips.
- **Cluster analysis** — single-linkage clustering literally builds an MST of pairwise distances.
- **Image segmentation** — MSTs partition pixels into connected regions.
- **Approximation algorithms** — 2-approximation for metric TSP starts with MST.
- **Distributed systems** — leader election, spanning tree protocol in Ethernet (STP prevents loops).
- **Bioinformatics** — phylogenetic tree construction.

## 8. Common variations / related structures

- **Steiner Tree** — connect a subset of "terminal" vertices; NP-hard in general.
- **Second-best MST** — the second-cheapest spanning tree.
- **Bottleneck Spanning Tree** — minimize the maximum edge weight rather than sum. Any MST is also a Bottleneck ST.
- **Directed MST (arborescence)** — Chu-Liu/Edmonds algorithm, O(EV) or better.
- **Maximum Spanning Tree** — same algorithm, flip comparator; used in phylogenetics and image processing.

## 9. Interview patterns this unlocks

- **Minimum-cost connectivity** problems.
- **Kruskal / Prim** as standalone questions.
- **Union-Find** shows up in many other problems (see next chapter).
- **Redundant Connection** family — remove one edge to leave a tree.

## 10. Curated problems (7)

### 10.1 Min Cost to Connect All Points — LeetCode 1584 — Medium
n points on a plane; edge cost = Manhattan distance. MST.
**Approach:** build all C(n, 2) edges, run Kruskal (or Prim for a bit less memory).

### 10.2 Optimize Water Distribution in a Village — LeetCode 1168 — Hard
Wells + pipes; equivalent to MST with a virtual "well" node connected to each village by well cost.

### 10.3 Redundant Connection — LeetCode 684 — Medium
Given a graph that used to be a tree plus one extra edge, find the extra. Kruskal's Union-Find flags the offending edge.

### 10.4 Connecting Cities With Minimum Cost — LeetCode 1135 — Medium
Direct MST.

### 10.5 Number of Operations to Make Network Connected — LeetCode 1319 — Medium
Union-Find counting components; not strictly MST but same DS.

### 10.6 Find the Minimum Number of Fibonacci Numbers — variant
Not MST but frequently confused; know the difference in interviews.

### 10.7 Minimum Spanning Tree with node weights — variant
Some problems weight vertices instead of edges. Reduce to MST by transforming: edge (u,v) cost = w(u) + w(v) or similar.

## 11. Quick-recall cheat sheet

- **MST = connect all vertices with minimum total edge weight, no cycles. Exactly V-1 edges.**
- **Kruskal:** sort edges, add cheapest that doesn't form a cycle (Union-Find). O(E log E).
- **Prim:** grow tree from one vertex, always add the cheapest crossing edge (min-heap). O((V+E) log V).
- **Both greedy, both optimal, both easy to code once you have Union-Find or a heap.**
- **Sparse -> Kruskal. Dense -> Prim.**
- **Requires connected graph.** Disconnected input -> Minimum Spanning Forest.
- **Interview red flag:** if the problem says "connect all these things with the cheapest total cost", MST is your answer.
