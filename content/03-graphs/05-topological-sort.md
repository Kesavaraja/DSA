# Topological Sort — Order Things That Have Dependencies

> **One-line summary:** Given a DAG (directed acyclic graph), produce an ordering of nodes where every edge (u, v) has u appearing before v. Two algorithms: Kahn's (BFS with in-degrees) or DFS-based (post-order reversed).

## 1. What is it? (Plain English)

You have a set of tasks with prerequisites. Task A must finish before Task B. Task B before C and D. C before F. What order can you do them in so you never do something before its prerequisite?

That's a **topological sort**. It exists **if and only if** the graph is a DAG (no cycles — if A depends on B and B depends on A, there's no valid order).

Every dependency-resolution problem you've ever run into — npm install, make, Kubernetes init containers, university course prerequisites, spreadsheet formula recalculation — is a topological sort.

## 2. Why does it exist? (The problem it solves)

- **Build systems** — compile the right files in the right order.
- **Package managers** — install dependencies before dependents.
- **Task schedulers** — Airflow, Kubernetes Job dependencies, Jenkins pipelines.
- **Spreadsheet formulas** — recompute cell C only after cells it references.
- **Course prerequisite planning** — university course schedulers.
- **Symbol resolution in compilers** — declare types before using them.
- **Deadlock detection** — a cycle in a "who's waiting on whom" graph means deadlock.

## 3. How it works (Intuition)

Consider the DAG:
```
    A -> B
    A -> C
    B -> D
    C -> D
    D -> E
```
Valid topological orders: `A, B, C, D, E` or `A, C, B, D, E`. Both are correct.

### Kahn's algorithm (BFS-style, in-degrees)

1. Compute **in-degree** of every node (how many edges point INTO it).
2. Enqueue every node with in-degree 0 (no prerequisites).
3. Repeatedly dequeue a node u, append to output, and decrement the in-degree of every neighbor. If a neighbor's in-degree hits 0, enqueue it.
4. If output length < number of nodes, there's a cycle (invalid input).

### DFS-based

1. Do DFS from every unvisited node.
2. On the way BACK from each recursive call, prepend the current node to the output.
3. Detect cycles by tracking three colors: unvisited / in-progress / done.

Both O(V + E).

## 4. Core operations & complexity

| Algorithm | Time | Space | Notes |
|---|---|---|---|
| Kahn (BFS) | O(V + E) | O(V) | Iterative; easy to detect cycles. |
| DFS-based | O(V + E) | O(V) | Recursive; cycle detection via colors. |

Both fail (or return partial output) if the graph has a cycle. Cycle detection is essentially free.

## 5. Implementation in JavaScript / TypeScript

### Kahn's algorithm

```typescript
export function topoSortKahn(n: number, edges: Array<[number, number]>): number[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  const inDeg = new Array(n).fill(0);
  for (const [u, v] of edges) {
    adj[u].push(v);
    inDeg[v]++;
  }
  const q: number[] = []; let head = 0;
  for (let i = 0; i < n; i++) if (inDeg[i] === 0) q.push(i);
  const out: number[] = [];
  while (head < q.length) {
    const u = q[head++];
    out.push(u);
    for (const v of adj[u]) if (--inDeg[v] === 0) q.push(v);
  }
  return out.length === n ? out : []; // empty = cycle detected
}
```

### DFS-based

```typescript
export function topoSortDFS(n: number, edges: Array<[number, number]>): number[] | null {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) adj[u].push(v);
  const color = new Array(n).fill(0); // 0=unvisited, 1=in-progress, 2=done
  const out: number[] = [];
  let cycle = false;
  const dfs = (u: number): void => {
    color[u] = 1;
    for (const v of adj[u]) {
      if (color[v] === 1) { cycle = true; return; }
      if (color[v] === 0) { dfs(v); if (cycle) return; }
    }
    color[u] = 2;
    out.push(u); // post-order
  };
  for (let i = 0; i < n && !cycle; i++) if (color[i] === 0) dfs(i);
  return cycle ? null : out.reverse();
}
```

## 6. Pros and Cons

**Pros**
- **O(V + E)** — as fast as reading the graph.
- **Detects cycles for free.**
- **Simple, well-known.**

**Cons**
- **Only works on DAGs.** Cyclic graphs -> no valid order.
- **The output is not unique** — many valid orderings usually exist. If you need a specific one (e.g., lex-smallest), use Kahn with a min-heap instead of a queue.

## 7. Where it's used in the real world

- **Every build system** — Make, Bazel, Gradle, Maven, Cargo, Turborepo, Vite.
- **Package managers** — npm, pip, Cargo, Homebrew — installation order.
- **Task orchestrators** — Airflow, Prefect, Dagster, Kubernetes init containers, Argo Workflows.
- **Spreadsheet engines** — Excel, Google Sheets — formula recomputation order.
- **Compilers** — type checking, dead-code elimination, register allocation dependencies.
- **CI/CD pipelines** — job dependencies (GitHub Actions `needs:`).
- **React** — the reconciler uses ordered updates.

## 8. Common variations / related structures

- **Lex-smallest topo order** — Kahn's with a min-heap instead of a queue.
- **Longest path in a DAG** — process nodes in topo order and DP.
- **Shortest path in a DAG** — process nodes in topo order and relax edges (O(V+E), faster than Dijkstra).
- **Critical path method (CPM)** — scheduling with durations; longest path in a DAG.
- **Strongly connected components** — Kosaraju's algorithm uses topo order on the reversed graph.

## 9. Interview patterns this unlocks

- **Course scheduling problems** — Course Schedule, Course Schedule II, Alien Dictionary.
- **Detect deadlock / cycle in directed graph.**
- **Order-of-operations problems** — build order, task planner.
- **Reconstruct an order from partial constraints** — often reducible to topo sort.

## 10. Curated problems (7)

### 10.1 Course Schedule — LeetCode 207 — Medium
Given prerequisite pairs, decide if you can finish all courses. == "is this graph a DAG?"

### 10.2 Course Schedule II — LeetCode 210 — Medium
Return a valid completion order. Direct topo sort.

### 10.3 Alien Dictionary — LeetCode 269 — Hard
Given words sorted in an alien alphabet, infer letter ordering. Build DAG from first differing char between adjacent words; topo sort.

### 10.4 Minimum Height Trees — LeetCode 310 — Medium
Repeatedly remove leaves; the last 1 or 2 remaining are the roots of MHTs. Basically topo sort on undirected trees.

### 10.5 Parallel Courses — LeetCode 1136 — Medium
Given prerequisites and per-semester capacity, minimize semesters. BFS-per-round variant.

### 10.6 Sort Items by Groups Respecting Dependencies — LeetCode 1203 — Hard
Two-level topo sort (groups + items).

### 10.7 Detect a Cycle in a Directed Graph — Classic
DFS with color states. Precisely the cycle-detection half of topo sort.

## 11. Quick-recall cheat sheet

- **Topo sort requires a DAG.** Cyclic graphs -> impossible.
- **Two algorithms:** Kahn (BFS + in-degrees) or DFS (post-order reversed).
- **Both O(V + E).**
- **Cycle detection is free** in both.
- **Kahn with a min-heap** = lex-smallest topo order.
- **DAG shortest/longest path** = topo sort + one pass of relaxation. Faster than Dijkstra for DAGs.
- **Dependency resolution is topo sort in disguise** — every build system, package manager, task orchestrator.
- **Interview flag:** any problem describing "prerequisites", "must come before", "install in order", or "cycles in dependencies" is topo sort.
