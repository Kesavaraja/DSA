# SCCs, Bridges & Articulation Points — Advanced Graph Structure

> **One-line summary:** Three advanced graph concepts. A **strongly connected component (SCC)** is a maximal set of directed nodes all reachable from each other. A **bridge** is an edge whose removal disconnects the graph. An **articulation point** is a vertex whose removal disconnects the graph. All three matter for network reliability, code analysis, and system-design questions.

## 1. What is it? (Plain English)

### Strongly Connected Component (SCC) — directed graphs only

In a directed graph, an SCC is a maximal set of nodes where every node can reach every other via directed paths. Web pages that all link to each other form an SCC. Twitter mutual-follow cliques form SCCs.

The **condensation** of a directed graph — collapse each SCC into a single super-node — is always a DAG. Useful because you can then run DAG algorithms on it.

### Bridge (undirected graphs)

An edge whose removal increases the number of connected components. Also called a "cut edge." In a road network, bridges are the choke points; a landslide there splits the network.

### Articulation point (undirected graphs)

A vertex whose removal (along with its edges) increases the number of connected components. Also called a "cut vertex." The person in a friend network whose removal splits the group into isolated cliques.

## 2. Why does it exist? (The problem it solves)

- **Network reliability.** Bridges and articulation points are single-points-of-failure — a network engineer wants to eliminate them.
- **Compiler analysis.** SCCs in a mutual-recursion call graph tell the compiler which functions can be optimized together.
- **Social network analysis.** SCCs in a follower graph reveal tight-knit communities.
- **2-SAT solving.** Reducible to SCC on an implication graph — a fast satisfiability algorithm for a specific SAT variant.
- **Deadlock detection.** SCCs in a wait-for graph.
- **Web crawling / PageRank preprocessing.** Handle SCCs together.

## 3. How they work (Intuition)

### SCC — Kosaraju's algorithm

1. Do a DFS on the original graph. Record nodes in **post-order** (finish-time order).
2. Reverse every edge.
3. Do DFS on the reversed graph in reverse post-order. Each DFS tree = one SCC.

Why it works: in the reversed graph, DFS from a node with the latest finish time can only reach nodes in its own SCC (any node outside would have finished earlier — contradiction).

Two DFS passes. O(V + E).

### SCC — Tarjan's algorithm

Single DFS pass. Each node gets a **discovery time** and a **low-link value** (lowest discovery time reachable via one back-edge from its subtree). SCCs pop off a stack when a node's low-link equals its discovery time. Faster in practice; harder to explain.

### Bridges & Articulation Points — Tarjan's low-link technique

Same DFS with discovery time and low-link:

- Edge (u, v) where v is a DFS-tree child is a **bridge** iff `low[v] > disc[u]`.
- Non-root vertex u is an **articulation point** iff it has some child v with `low[v] >= disc[u]`.
- Root is an articulation point iff it has 2+ DFS-tree children.

O(V + E).

## 4. Core operations & complexity

| Task | Algorithm | Time | Space |
|---|---|---|---|
| SCC | Kosaraju | O(V + E) | O(V + E) |
| SCC | Tarjan | O(V + E) | O(V + E) |
| Bridges | Tarjan low-link | O(V + E) | O(V + E) |
| Articulation points | Tarjan low-link | O(V + E) | O(V + E) |
| 2-SAT | Implication graph + SCC | O(V + E) | O(V + E) |

## 5. Implementation in JavaScript / TypeScript

### Tarjan's SCC

```typescript
export function tarjanSCC(n: number, adj: number[][]): number[][] {
  const disc = new Array(n).fill(-1);
  const low = new Array(n).fill(0);
  const onStack = new Array(n).fill(false);
  const stack: number[] = [];
  const sccs: number[][] = [];
  let timer = 0;

  const dfs = (u: number) => {
    disc[u] = low[u] = timer++;
    stack.push(u); onStack[u] = true;
    for (const v of adj[u]) {
      if (disc[v] === -1) {
        dfs(v);
        low[u] = Math.min(low[u], low[v]);
      } else if (onStack[v]) {
        low[u] = Math.min(low[u], disc[v]);
      }
    }
    if (low[u] === disc[u]) {
      const comp: number[] = [];
      while (true) {
        const w = stack.pop()!;
        onStack[w] = false;
        comp.push(w);
        if (w === u) break;
      }
      sccs.push(comp);
    }
  };

  for (let i = 0; i < n; i++) if (disc[i] === -1) dfs(i);
  return sccs;
}
```

### Bridges (undirected)

```typescript
export function findBridges(n: number, adj: number[][]): Array<[number, number]> {
  const disc = new Array(n).fill(-1);
  const low = new Array(n).fill(0);
  const bridges: Array<[number, number]> = [];
  let timer = 0;

  const dfs = (u: number, parent: number) => {
    disc[u] = low[u] = timer++;
    for (const v of adj[u]) {
      if (v === parent) continue;
      if (disc[v] === -1) {
        dfs(v, u);
        low[u] = Math.min(low[u], low[v]);
        if (low[v] > disc[u]) bridges.push([u, v]);
      } else {
        low[u] = Math.min(low[u], disc[v]);
      }
    }
  };

  for (let i = 0; i < n; i++) if (disc[i] === -1) dfs(i, -1);
  return bridges;
}
```

## 6. Pros and Cons

**Pros**
- **All O(V + E)** — linear-time analyses of graph structure.
- **SCCs enable powerful reductions** — collapse a directed graph into a DAG.
- **Bridges / articulation points instantly identify single points of failure.**
- **2-SAT solved in linear time** via SCCs — surprisingly elegant.

**Cons**
- **Notoriously easy to get low-link updates wrong.** Rehearsal required.
- **Recursion-heavy** — iterative versions exist but obscure the elegance.
- **Not commonly asked** in standard product-company interviews; more relevant to systems / infra / competitive programming.

## 7. Where it's used in the real world

- **Deadlock detection** in DBs and operating systems — SCCs in a wait-for graph.
- **Static analysis / compilers** — SCCs of the function call graph inform inlining and inter-procedural optimization.
- **Web crawling** — collapsing SCCs allows PageRank iterations to converge faster.
- **Chip design / testability analysis** — identifying feedback loops.
- **Package managers detecting circular dependencies.**
- **Network engineering** — bridges and articulation points are literal single-points-of-failure to be eliminated.
- **2-SAT solvers** — problem reduction to SCC.
- **Community detection algorithms** as a pre-step to Louvain / Leiden.

## 8. Common variations / related structures

- **Biconnected components** — max subgraphs with no articulation point.
- **Block-cut tree** — the tree formed by biconnected components joined at articulation points.
- **Ear decomposition** — an alternative structural viewpoint on 2-connected graphs.
- **2-SAT** — assign true/false to variables satisfying implication constraints; solvable via SCC in O(V + E).
- **Path cover** — closely related to SCC.

## 9. Interview patterns this unlocks

These topics rarely come up in typical product-company interviews. They DO show up in:
- Google/Meta hard/L6+ rounds.
- Systems interviews (networking, distributed systems, compilers).
- Competitive programming.
- Security-focused interviews (dependency-cycle detection, tainted-flow analysis).

## 10. Curated problems (5)

### 10.1 Critical Connections in a Network — LeetCode 1192 — Hard
Find all bridges.
```typescript
function criticalConnections(n: number, connections: number[][]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of connections) { adj[u].push(v); adj[v].push(u); }
  return findBridges(n, adj);
}
```

### 10.2 Strongly Connected Components — Classic
Standard SCC via Kosaraju or Tarjan.

### 10.3 Course Schedule IV — LeetCode 1462 — Medium
Reachability queries — solvable with SCC condensation + DAG reachability.

### 10.4 Detect Circular Dependencies in Modules — Practical
Given import edges between files, find cyclic import groups. SCCs.

### 10.5 2-SAT / Sequential Circuits — Classic
Reduce 2-SAT clauses to a directed implication graph; run SCC; formula is satisfiable iff no variable and its negation land in the same SCC.

## 11. Quick-recall cheat sheet

- **SCC** (directed): max set where every pair mutually reaches each other. **Kosaraju** = 2 DFS passes. **Tarjan** = 1 DFS pass, low-link.
- **Bridge** (undirected): edge whose removal disconnects. `low[child] > disc[parent]`.
- **Articulation point** (undirected): vertex whose removal disconnects. Non-root: some child v has `low[v] >= disc[u]`. Root: has 2+ children.
- **All O(V + E)** with Tarjan's low-link technique.
- **Condensing SCCs gives a DAG** — powerful reduction step.
- **2-SAT reduces to SCC** — linear-time SAT for 2-CNF formulas.
- **Uncommon in product-company interviews** — but excellent to name-drop in system-design questions about network reliability or dependency cycles.
