# Graph Representations — How to Store a Network in Memory

> **One-line summary:** A graph is a set of nodes (vertices) and connections (edges). Before you can run any graph algorithm, you must pick how to store it. The choice — adjacency list, adjacency matrix, or edge list — profoundly affects speed and memory.

## 1. What is it? (Plain English)

A **graph** is any collection of things connected by relationships:
- Cities (nodes) connected by roads (edges).
- People (nodes) connected by friendships (edges).
- Web pages (nodes) connected by hyperlinks (edges).
- Airports and flights, courses and prerequisites, git commits and their parents.

Terminology:
- **Vertex / node** — a thing.
- **Edge** — a connection.
- **Directed** — edges have direction (Twitter follows). **Undirected** — mutual (Facebook friends).
- **Weighted** — edges carry a number (distance, cost, capacity).
- **Cyclic vs acyclic** — has a loop back to yourself?
- **DAG** — Directed Acyclic Graph. Every dependency graph is a DAG.
- **Connected** (undirected) or **strongly connected** (directed) — you can reach any node from any other.
- **Sparse** — few edges (e.g., ~n edges for n nodes). **Dense** — many (~n^2).

Trees are graphs — specifically, connected undirected graphs with no cycles.

## 2. Why does it exist? (The problem it solves)

Real-world data has relationships. If you store cities as an array and never model the road connections, you can never plan a route. Graph representations give you a data-structure vocabulary for "who is connected to whom" so algorithms (BFS, DFS, Dijkstra, MST, etc.) can operate on them uniformly.

The three canonical representations trade memory for query speed:

- **Adjacency list** — `list[v]` = array of neighbors. Small when sparse.
- **Adjacency matrix** — `n x n` matrix; `m[u][v] = 1` if edge exists. O(1) edge-check, O(n^2) memory.
- **Edge list** — flat list of `(u, v, weight)` triples. Best for Kruskal's MST, or when you're going to run one pass and don't need repeated queries.

Real-world graphs are almost always sparse (10-100 edges per node, not n-1), so adjacency lists win almost every time.

## 3. How it works (Intuition)

![Adjacency list vs matrix vs edge list](assets/diagrams/graph-representations.svg)

Consider this undirected graph:
```
    1 --- 2
    |   / |
    |  /  |
    | /   |
    3-----4
```

Edges: (1,2), (1,3), (2,3), (2,4), (3,4)

### Adjacency list (`Map<Node, Node[]>` or `Node[][]`)
```
1: [2, 3]
2: [1, 3, 4]
3: [1, 2, 4]
4: [2, 3]
```
Memory: O(V + E). Iterating all neighbors of a node = O(degree).

### Adjacency matrix (`number[][]`)
```
    1 2 3 4
  1 0 1 1 0
  2 1 0 1 1
  3 1 1 0 1
  4 0 1 1 0
```
Memory: O(V^2). Edge-check `m[u][v]` in O(1). Iterating neighbors = O(V) even if node has 1 neighbor.

### Edge list
```
[(1,2), (1,3), (2,3), (2,4), (3,4)]
```
Memory: O(E). Cheapest to build; no neighbor lookup at all.

For a directed graph, just record the edge once in the source's list; for weighted, store `(neighbor, weight)`.

## 4. Core operations & complexity

Let V = vertices, E = edges, deg(v) = neighbors of v.

| Operation | Adjacency list | Adjacency matrix | Edge list |
|---|---|---|---|
| Storage | O(V + E) | O(V^2) | O(E) |
| Add edge | O(1) | O(1) | O(1) |
| Remove edge | O(deg(u)) | O(1) | O(E) |
| Check if edge (u,v) exists | O(deg(u)) | O(1) | O(E) |
| Iterate neighbors of u | O(deg(u)) | O(V) | O(E) |
| Iterate all edges | O(V + E) | O(V^2) | O(E) |

**Rule of thumb**: adjacency list is right for 90% of problems. Adjacency matrix wins only when the graph is dense (E ~ V^2) or when you need many O(1) edge-existence checks. Edge list wins for algorithms that scan every edge once (Kruskal, Bellman-Ford).

## 5. Implementation in JavaScript / TypeScript

```typescript
// -- Adjacency list, unweighted, using a Map<Node, Node[]>
export class Graph<T> {
  private adj = new Map<T, T[]>();
  private directed: boolean;
  constructor(directed = false) { this.directed = directed; }

  addNode(v: T): void {
    if (!this.adj.has(v)) this.adj.set(v, []);
  }

  addEdge(u: T, v: T): void {
    this.addNode(u); this.addNode(v);
    this.adj.get(u)!.push(v);
    if (!this.directed) this.adj.get(v)!.push(u);
  }

  neighbors(v: T): T[] { return this.adj.get(v) ?? []; }
  nodes(): T[] { return [...this.adj.keys()]; }
}

// -- Adjacency list, weighted (each entry is [neighbor, weight])
export class WeightedGraph<T> {
  private adj = new Map<T, Array<[T, number]>>();
  constructor(private directed = false) {}

  addEdge(u: T, v: T, w: number): void {
    if (!this.adj.has(u)) this.adj.set(u, []);
    if (!this.adj.has(v)) this.adj.set(v, []);
    this.adj.get(u)!.push([v, w]);
    if (!this.directed) this.adj.get(v)!.push([u, w]);
  }

  neighbors(v: T): Array<[T, number]> { return this.adj.get(v) ?? []; }
}

// -- Adjacency matrix (assumes vertices are 0..n-1)
export class MatrixGraph {
  private m: number[][];
  constructor(n: number) { this.m = Array.from({ length: n }, () => new Array(n).fill(0)); }
  addEdge(u: number, v: number, w = 1): void { this.m[u][v] = w; this.m[v][u] = w; }
  hasEdge(u: number, v: number): boolean { return this.m[u][v] !== 0; }
}

// -- Edge list (for Kruskal, etc.)
export type Edge = [u: number, v: number, weight: number];
export function edgeList(): Edge[] { return []; }
```

## 6. Pros and Cons

| Representation | Pros | Cons |
|---|---|---|
| Adjacency list | Small (O(V+E)); fast neighbor iteration; standard choice. | Edge existence check is O(degree). |
| Adjacency matrix | O(1) edge check; simple for dense graphs. | O(V^2) memory always; slow neighbor iteration on sparse graphs. |
| Edge list | Tiny; perfect for edge-scanning algorithms. | No neighbor lookup. |

## 7. Where it's used in the real world

- **Social networks** — adjacency lists (billions of users, hundreds of friends each — extremely sparse).
- **Google Maps / Waze** — road graphs as adjacency lists; contract to compressed representations for scale.
- **Git history** — DAG stored as edges (commit -> parent).
- **Package managers (npm, apt, cargo)** — dependency DAG; topological sort to install in correct order.
- **Compilers / build systems (Bazel, Make)** — DAG of file dependencies.
- **Circuit design (EDA tools)** — netlists as graphs.
- **Recommendation systems** — user-item bipartite graphs.
- **Knowledge graphs** (Wikidata, Google's Knowledge Graph, Neo4j) — RDF triples = edge list; graph DBs internally use adjacency lists.
- **Network routing** — router topology graphs; OSPF and BGP protocols.
- **AI planning** — state-space graphs for A\* and STRIPS-style planners.

## 8. Common variations / related structures

- **Bipartite graph** — two disjoint sets, edges only across. Job-matching, recommendation systems.
- **Multigraph** — multiple edges allowed between the same pair.
- **Hypergraph** — edges connect >2 vertices at once.
- **Implicit graphs** — 2D grids, state spaces (Sudoku boards). No explicit adjacency structure — neighbors computed on-the-fly.
- **Compressed sparse row (CSR)** — space-optimized adjacency list; standard in HPC and graph databases.
- **Property graphs** (Neo4j, Amazon Neptune) — nodes and edges both carry attributes.

## 9. Interview patterns this unlocks

Everything in Part IV builds on graph representation:
- [BFS / DFS](./02-bfs-dfs.md)
- [Shortest paths (Dijkstra, Bellman-Ford, Floyd-Warshall)](./03-shortest-paths.md)
- [MST (Kruskal, Prim)](./04-mst.md)
- [Topological sort](./05-topological-sort.md)
- [Union-Find](./06-union-find.md)
- [SCC, bridges, articulation points](./07-scc-bridges-articulation.md)

## 10. Curated problems / discussion prompts (5)

Graph-representation questions are usually framed as design questions or come up implicitly in every other graph problem below.

### 10.1 Design a Twitter followers store.
Follow relationships form a directed graph. For 500M users with ~200 followers avg -> 100B edges. Adjacency list at that scale needs sharding, denormalization, and often precomputed timelines.

### 10.2 Design Google Maps' road graph.
Vertices = intersections; edges = road segments (weighted by time). Adjacency list. Contraction hierarchies preprocess to bring shortest-path queries down to milliseconds.

### 10.3 When would you use an adjacency matrix?
When V is small (<= few thousand), the graph is dense, and you need many O(1) edge-existence checks (Floyd-Warshall, dense-graph algorithms).

### 10.4 Represent a grid graph efficiently.
Don't build an explicit graph — treat the grid as an implicit graph and compute neighbors on-the-fly (`[[+1,0],[-1,0],[0,+1],[0,-1]]`). Standard trick for grid BFS/DFS problems.

### 10.5 How would you deduplicate a graph's edges?
Use a `Set` of `${u},${v}` strings, or (for numeric IDs, u < v) a canonical order. Cheaper: sort the edge list and dedupe.

## 11. Quick-recall cheat sheet

- **Adjacency list = default choice.** O(V+E) memory; fast neighbor iteration.
- **Adjacency matrix** = pick only for dense graphs (E close to V^2) or when you need O(1) edge existence checks.
- **Edge list** = perfect for Kruskal's MST or single-pass edge scans.
- **Directed vs undirected** = record edge once vs twice.
- **Weighted** = replace neighbor with `[neighbor, weight]`.
- **Implicit graphs** (grids, state spaces) — don't build; compute neighbors on the fly.
- **First question on every graph problem:** "sparse or dense? directed or undirected? weighted? are edges unique?"
- **Nearly every graph algorithm's complexity is expressed as O(V + E)** or `O((V + E) log V)`. Know your V and E.
