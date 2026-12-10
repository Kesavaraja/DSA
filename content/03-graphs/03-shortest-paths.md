# Shortest Paths — Dijkstra, Bellman-Ford, Floyd-Warshall, A*

> **One-line summary:** Finding the cheapest route from one node to another in a weighted graph. Which algorithm you pick depends on: negative edges? single source or all pairs? big or small graph?

## 1. What is it? (Plain English)

You have a weighted graph — roads with distances, tasks with durations, network hops with latencies. You want the minimum-total-weight path between nodes.

Four dominant algorithms:

| Algorithm | Solves | Handles negative edges? | Complexity |
|---|---|---|---|
| **BFS** | single-source, all edge weights equal | n/a | O(V + E) |
| **Dijkstra** | single-source, non-negative weights | no | O((V + E) log V) with min-heap |
| **Bellman-Ford** | single-source, any weights (detects negative cycles) | yes | O(V * E) |
| **Floyd-Warshall** | all-pairs, any weights | yes | O(V^3) |
| **A\*** | single-source with heuristic (destination-aware) | no | Often O((V + E) log V), best-case near O(path-length) |

## 2. Why does it exist? (The problem it solves)

Everything routing-related:
- **Google Maps, Waze, Uber** — road networks with travel-time weights -> Dijkstra + A*.
- **Network routing (OSPF, IS-IS)** — shortest paths in router topology -> Dijkstra.
- **Currency arbitrage detection** — cycles with negative log-weight -> Bellman-Ford.
- **Game AI pathfinding** — heuristic-guided -> A*.
- **All-pairs precomputation** (like flight-time between every city pair) -> Floyd-Warshall.

## 3. How each one works (Intuition)

### Dijkstra

Greedy. Keep a min-heap of `(distance, node)`. Pop the smallest. Relax edges out of it (if going through it beats the neighbor's current best, update). Repeat. Once a node is popped, its distance is final. Works because all edges are non-negative — once you've found the cheapest way to a node, you can't do better later.

### Bellman-Ford

Relax **every edge** V-1 times. After V-1 passes, all shortest paths are correct (any shortest path has at most V-1 edges). One more pass — if anything improves, there's a **negative cycle** reachable from the source.

Slower than Dijkstra but handles negative edges.

### Floyd-Warshall

Triply-nested loop over `k, i, j`. `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`. Consider each vertex `k` as an intermediate. All-pairs shortest paths for small graphs (V <= few hundred).

### A*

Dijkstra + a heuristic `h(node)` estimating remaining distance to goal. Prioritize by `f = g + h` (`g` = distance so far, `h` = estimate). Requires `h` to be admissible (never overestimates) and consistent. Much faster than Dijkstra when a good heuristic exists (straight-line distance for maps, Manhattan distance for grids).

## 4. Core operations & complexity

| Algorithm | Time | Space | Best for |
|---|---|---|---|
| BFS | O(V + E) | O(V) | Unweighted graphs. |
| 0-1 BFS | O(V + E) | O(V) | Weights are 0 or 1 only. |
| Dijkstra + binary heap | O((V + E) log V) | O(V) | Non-negative weights, any graph size. |
| Dijkstra + Fibonacci heap | O(E + V log V) | O(V) | Theoretical best; rarely used in practice. |
| Bellman-Ford | O(V * E) | O(V) | Negative weights allowed; small/medium graphs. |
| SPFA (Bellman-Ford + queue) | O(V * E) worst, near-linear average | O(V) | Often used in competitive programming. |
| Floyd-Warshall | O(V^3) | O(V^2) | V <= ~500 and you need all-pairs. |
| Johnson's algorithm | O(V * E log V) | O(V^2) | All-pairs on sparse graphs with negative edges. |
| A\* | O((V + E) log V) worst; near path-length best | O(V) | Point-to-point with a good heuristic. |

## 5. Implementation in JavaScript / TypeScript

### Dijkstra

```typescript
import { Heap } from "../../code/trees/heap"; // see Heaps chapter

export function dijkstra(
  n: number, adj: Array<Array<[number, number]>>, src: number
): number[] {
  const dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  const pq = new Heap<[number, number]>((a, b) => a[0] - b[0]); // [distance, node]
  pq.push([0, src]);
  while (pq.size) {
    const [d, u] = pq.pop()!;
    if (d > dist[u]) continue;              // stale entry
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        pq.push([dist[v], v]);
      }
    }
  }
  return dist;
}
```

**Trick:** instead of a `decreaseKey` op, we push a fresh `(newDist, node)` entry and skip stale ones on pop. Much simpler and just as fast in practice.

### Bellman-Ford

```typescript
export function bellmanFord(
  n: number, edges: Array<[number, number, number]>, src: number
): { dist: number[]; hasNegCycle: boolean } {
  const dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  for (let i = 0; i < n - 1; i++) {
    for (const [u, v, w] of edges) {
      if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
  }
  let hasNegCycle = false;
  for (const [u, v, w] of edges) {
    if (dist[u] + w < dist[v]) { hasNegCycle = true; break; }
  }
  return { dist, hasNegCycle };
}
```

### Floyd-Warshall

```typescript
export function floydWarshall(n: number, weight: number[][]): number[][] {
  const dist = weight.map(row => row.slice());
  for (let k = 0; k < n; k++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        if (dist[i][k] + dist[k][j] < dist[i][j])
          dist[i][j] = dist[i][k] + dist[k][j];
  return dist;
}
```

## 6. Pros and Cons

**Dijkstra**
- Pros: fast; standard; well-supported.
- Cons: fails silently on negative edges.

**Bellman-Ford**
- Pros: handles negatives; detects negative cycles.
- Cons: O(V*E) is much slower than Dijkstra.

**Floyd-Warshall**
- Pros: super simple; all pairs at once.
- Cons: O(V^3) — hopeless for V > ~500.

**A\***
- Pros: extremely fast with a good heuristic.
- Cons: bad heuristic degrades to Dijkstra; requires domain knowledge.

## 7. Where it's used in the real world

- **Google Maps, Waze, Uber, DoorDash** — Dijkstra + Contraction Hierarchies (a precomputation trick) or CH + A\*. Real map queries: milliseconds on billion-edge graphs.
- **OSPF (Open Shortest Path First)** in every router — Dijkstra.
- **DHL / FedEx logistics** — many-source many-destination shortest path with real-world constraints.
- **Games (Starcraft, Age of Empires)** — A\* pathfinding.
- **Robotics** — RRT, PRM, A\* for motion planning.
- **Wire routing in FPGA / ASIC design** — Dijkstra with congestion cost.
- **Currency arbitrage detection** — Bellman-Ford on log-transformed exchange rates.
- **Distributed systems** — Bellman-Ford underpins distance-vector routing (RIP).

## 8. Common variations / related structures

- **Bidirectional Dijkstra** — search from both ends; often ~2x faster.
- **Contraction hierarchies** — precompute shortcuts so real map queries are near-constant time.
- **Johnson's algorithm** — reweight edges to make Dijkstra work on graphs with negative edges.
- **K-shortest-paths (Yen's algorithm)** — find not just the shortest but the K shortest.
- **Constrained shortest path** — e.g., minimum-cost path with a hop limit.

## 9. Interview patterns this unlocks

- **Any shortest-path question** — pick the right algorithm based on constraints.
- **Cheapest flights within K stops** — modified BFS/Dijkstra with hop constraint.
- **Path with minimum effort / minimum max edge weight** — Dijkstra where "cost" is defined as max instead of sum.
- **Swim in rising water / minimum obstacle removal** — Dijkstra-flavored.

## 10. Curated problems (10)

### 10.1 Network Delay Time — LeetCode 743 — Medium
Classic Dijkstra.
```typescript
function networkDelayTime(times: number[][], n: number, k: number): number {
  const adj: Array<Array<[number, number]>> = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) adj[u].push([v, w]);
  const dist = dijkstra(n + 1, adj, k);
  const maxD = Math.max(...dist.slice(1));
  return maxD === Infinity ? -1 : maxD;
}
```

### 10.2 Cheapest Flights Within K Stops — LeetCode 787 — Medium
Bellman-Ford limited to K+1 relaxations, or modified Dijkstra with hop count.

### 10.3 Path With Minimum Effort — LeetCode 1631 — Medium
Dijkstra where edge "cost" is the max of accumulated heights along the path.

### 10.4 Swim in Rising Water — LeetCode 778 — Hard
Dijkstra with max-along-path metric.

### 10.5 Minimum Cost to Reach Destination in Time — LeetCode 1928 — Hard
Dijkstra with 2D state (node, timeRemaining).

### 10.6 Reconstruct Itinerary — LeetCode 332 — Hard
Not shortest path, but Hierholzer's algorithm for Eulerian path — related family.

### 10.7 Number of Ways to Arrive at Destination — LeetCode 1976 — Medium
Dijkstra tracking both shortest distance and count of shortest paths.

### 10.8 Bus Routes — LeetCode 815 — Hard
BFS on a bus-route meta-graph — unweighted so BFS suffices.

### 10.9 Design Ride Sharing (system design) — variant
When asked "find nearest driver", explain quadtree + Dijkstra on the routing graph.

### 10.10 Detect Currency Arbitrage — Classic
Bellman-Ford on log(rates); negative cycle = arbitrage opportunity.

## 11. Quick-recall cheat sheet

- **Unweighted graph -> BFS. Non-negative weights -> Dijkstra. Negative weights -> Bellman-Ford.**
- **All pairs, small V (<= 500) -> Floyd-Warshall.**
- **Point-to-point with domain heuristic -> A\*.**
- **Dijkstra needs a min-heap** — JS: write one or import `heap-js`.
- **"Stale entry" trick** in Dijkstra beats decreaseKey — push new distance, skip on pop if it's larger than known.
- **Bellman-Ford = V-1 rounds of relaxing all E edges.** One more round detects negative cycles.
- **Floyd-Warshall = three nested loops.** Trivial code, O(V^3) time, O(V^2) space.
- **A\* = Dijkstra with `f = g + h`.** Heuristic must be admissible (never overestimate) and ideally consistent.
- **Interview red flag:** if the problem has negative weights or asks about "the shortest path with at most K edges", DON'T reach for Dijkstra.
