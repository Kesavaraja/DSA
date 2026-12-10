# BFS & DFS — The Two Fundamental Graph Traversals

> **One-line summary:** BFS (breadth-first) explores in expanding rings from the start, giving shortest paths in unweighted graphs. DFS (depth-first) plunges as deep as possible before backtracking, enabling cycle detection, topological sort, and connectivity checks.

## 1. What is it? (Plain English)

Given a graph and a starting node, you want to visit every reachable node exactly once. Two orders dominate:

- **BFS (Breadth-First Search)** — visit all neighbors, then all neighbors' neighbors, then those neighbors' neighbors, etc. Rings expanding outward. Uses a **queue**.
- **DFS (Depth-First Search)** — pick a neighbor, follow it as deep as you can, backtrack when stuck, try another branch. Uses a **stack** (or recursion, which uses the call stack).

Both run in O(V + E) time.

## 2. Why does it exist? (The problem it solves)

- **BFS** — shortest path in an unweighted graph (fewest hops); level-by-level exploration; bipartite check.
- **DFS** — cycle detection; topological sort; strongly connected components; finding all reachable nodes; solving mazes with backtracking.

Every advanced graph algorithm in this part is one of these two under the hood.

## 3. How it works (Intuition)

![BFS vs DFS visit order](assets/diagrams/bfs-vs-dfs.svg)

### BFS
```
1. Put start node in a queue. Mark it visited.
2. While queue not empty:
   a. Dequeue a node u.
   b. For each neighbor v of u: if not visited, mark visited and enqueue.
```

### DFS (recursive)
```
1. Mark current node visited.
2. For each neighbor: if not visited, DFS into it.
```

### DFS (iterative with a stack)
```
1. Push start.
2. While stack not empty:
   a. Pop u; if visited, continue.
   b. Mark visited.
   c. Push all unvisited neighbors.
```

**Both need a `visited` set.** In trees you don't (no cycles); in graphs, you'll infinite-loop without one.

**On grids** (which are implicit graphs), you don't materialize an adjacency list — compute neighbors as `[dx, dy]` offsets.

## 4. Core operations & complexity

| Algorithm | Time | Space | Notes |
|---|---|---|---|
| BFS | O(V + E) | O(V) | Queue can hold up to V nodes. |
| DFS (recursive) | O(V + E) | O(V) | Call stack up to V; risk of overflow. |
| DFS (iterative) | O(V + E) | O(V) | Explicit stack, no recursion depth limit. |
| Shortest path (unweighted) via BFS | O(V + E) | O(V) | Only works when all edge weights are equal. |

## 5. Implementation in JavaScript / TypeScript

```typescript
// -- BFS from a start node. Returns visited-order.
export function bfs<T>(graph: Map<T, T[]>, start: T): T[] {
  const visited = new Set<T>([start]);
  const out: T[] = [];
  const q: T[] = [start]; let head = 0;
  while (head < q.length) {
    const u = q[head++];
    out.push(u);
    for (const v of graph.get(u) ?? []) {
      if (!visited.has(v)) { visited.add(v); q.push(v); }
    }
  }
  return out;
}

// -- BFS shortest-path length (in edges) between src and dst
export function shortestPathBFS<T>(graph: Map<T, T[]>, src: T, dst: T): number {
  if (src === dst) return 0;
  const visited = new Set<T>([src]);
  const q: Array<[T, number]> = [[src, 0]]; let head = 0;
  while (head < q.length) {
    const [u, d] = q[head++];
    for (const v of graph.get(u) ?? []) {
      if (visited.has(v)) continue;
      if (v === dst) return d + 1;
      visited.add(v); q.push([v, d + 1]);
    }
  }
  return -1;
}

// -- DFS recursive
export function dfsRecursive<T>(graph: Map<T, T[]>, start: T, visited = new Set<T>(), out: T[] = []): T[] {
  if (visited.has(start)) return out;
  visited.add(start); out.push(start);
  for (const v of graph.get(start) ?? []) dfsRecursive(graph, v, visited, out);
  return out;
}

// -- DFS iterative (no stack-overflow risk)
export function dfsIterative<T>(graph: Map<T, T[]>, start: T): T[] {
  const visited = new Set<T>();
  const out: T[] = [];
  const st: T[] = [start];
  while (st.length) {
    const u = st.pop()!;
    if (visited.has(u)) continue;
    visited.add(u); out.push(u);
    for (const v of graph.get(u) ?? []) if (!visited.has(v)) st.push(v);
  }
  return out;
}

// -- BFS on a 2D grid (common interview pattern)
const DIRS = [[-1,0],[1,0],[0,-1],[0,1]];
export function shortestPathInGrid(grid: number[][], sr: number, sc: number, tr: number, tc: number): number {
  const R = grid.length, C = grid[0].length;
  if (grid[sr][sc] === 1 || grid[tr][tc] === 1) return -1;
  const visited: boolean[][] = Array.from({ length: R }, () => new Array(C).fill(false));
  visited[sr][sc] = true;
  const q: Array<[number, number, number]> = [[sr, sc, 0]]; let head = 0;
  while (head < q.length) {
    const [r, c, d] = q[head++];
    if (r === tr && c === tc) return d;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
      if (visited[nr][nc] || grid[nr][nc] === 1) continue;
      visited[nr][nc] = true; q.push([nr, nc, d + 1]);
    }
  }
  return -1;
}
```

## 6. Pros and Cons

**Pros**
- **Simple, well-known, O(V + E).**
- **BFS = provably shortest path** in unweighted graphs.
- **DFS = natural for cycle detection, topological sort, SCC** (Kosaraju / Tarjan).
- **Recursion makes DFS beautifully short** (2-3 lines of core logic).

**Cons**
- **BFS memory can explode** on wide graphs — for a graph with 10^6-branching-factor, the frontier is huge fast.
- **Recursive DFS overflows** on deep chains (> few thousand). Iterate for deep graphs.
- **Neither finds shortest paths on weighted graphs** — you need Dijkstra or Bellman-Ford for that.

## 7. Where it's used in the real world

- **Google Maps** — BFS-like on road graphs (in weighted variants).
- **Web crawlers** — BFS from seed URLs.
- **Package managers** — DFS for dependency resolution, cycle detection.
- **Compilers** — DFS on ASTs for scope analysis.
- **Social networks** — "friends of friends" is BFS depth 2.
- **Chess/Go AI** — DFS variants with pruning (minimax + alpha-beta).
- **Garbage collectors** — mark phase = BFS or DFS from roots.
- **Network diagnostics** (`traceroute`) — BFS-like probes.
- **Puzzle solvers** — mazes, sliding-block puzzles.
- **Flood fill in paint programs** — BFS or DFS.
- **Kubernetes** — BFS across a pod graph for scheduling / affinity checks.

## 8. Common variations / related structures

- **Bidirectional BFS** — search from both source and target; meet in the middle; halves the frontier.
- **Iterative deepening DFS** — DFS with growing depth limits; combines DFS's memory with BFS's shortest-path guarantee. Used in chess engines.
- **0-1 BFS** — BFS with a deque for graphs with edge weights 0 or 1; O(V + E).
- **Multi-source BFS** — start with multiple nodes in the initial queue; solves problems like "shortest distance to any gate".
- **A\* search** — heuristic-guided best-first search; generalizes both.

## 9. Interview patterns this unlocks

- **Shortest path in unweighted graph / grid** — BFS.
- **Number of islands / connected components** — BFS or DFS.
- **Cycle detection** — DFS with visited/finishing colors.
- **Bipartite check** — BFS with 2-coloring.
- **All-paths / all-permutations** — DFS with backtracking.

## 10. Curated problems (10)

### 10.1 Number of Islands — LeetCode 200 — Medium
Count 4-connected 1-regions in a binary grid.
**Approach:** iterate cells; on each unvisited 1, BFS/DFS the whole island and mark visited.
```typescript
function numIslands(grid: string[][]): number {
  const R = grid.length, C = grid[0].length;
  let count = 0;
  const dfs = (r: number, c: number) => {
    if (r < 0 || r >= R || c < 0 || c >= C || grid[r][c] !== "1") return;
    grid[r][c] = "0";
    for (const [dr, dc] of DIRS) dfs(r + dr, c + dc);
  };
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++)
      if (grid[r][c] === "1") { count++; dfs(r, c); }
  return count;
}
```

### 10.2 Word Ladder — LeetCode 127 — Hard
Shortest transformation from beginWord to endWord changing one letter at a time.
**Approach:** BFS on the implicit graph of words.

### 10.3 Rotting Oranges — LeetCode 994 — Medium
Multi-source BFS from initial rotten cells.

### 10.4 Clone Graph — LeetCode 133 — Medium
BFS or DFS + hash map from original to clone.

### 10.5 Course Schedule — LeetCode 207 — Medium
Cycle detection in a directed graph via DFS colors (white/gray/black).

### 10.6 Pacific Atlantic Water Flow — LeetCode 417 — Medium
Two BFS/DFS from ocean edges; find intersection cells.

### 10.7 Surrounded Regions — LeetCode 130 — Medium
DFS from border 'O's; unflipped 'O's are surrounded.

### 10.8 Word Search — LeetCode 79 — Medium
DFS with backtracking on a grid.

### 10.9 Number of Connected Components in Undirected Graph — LeetCode 323 — Medium
BFS/DFS from each unvisited node; increment counter. (Also solvable with Union-Find.)

### 10.10 Snakes and Ladders — LeetCode 909 — Medium
BFS on the board treated as an implicit graph.

## 11. Quick-recall cheat sheet

- **BFS = queue, DFS = stack (or recursion).** Always use a `visited` set on graphs.
- **BFS finds shortest path in unweighted graphs; DFS does not.**
- **Iterative DFS** if depth might exceed ~5000 nodes.
- **On grids, don't materialize the graph** — use the 4-direction offset trick.
- **Multi-source BFS** — seed the queue with ALL sources at once. Powers "distance to nearest X" problems.
- **DFS with colors (unvisited / in-progress / done)** detects cycles in directed graphs and drives topological sort.
- **Recognize the shape:** "count islands / regions / components" -> BFS or DFS. "shortest hops" -> BFS. "any path with property" -> DFS + backtracking.
