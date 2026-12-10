// Shortest-path algorithms.

import { Heap } from "../trees/heap";

export function dijkstra(
  n: number,
  adj: Array<Array<[number, number]>>,
  src: number,
): number[] {
  const dist = new Array<number>(n).fill(Infinity);
  dist[src] = 0;
  const pq = new Heap<[number, number]>((a, b) => a[0] - b[0]);
  pq.push([0, src]);
  while (pq.size) {
    const [d, u] = pq.pop() as [number, number];
    if (d > dist[u]) continue;
    for (const [v, w] of adj[u] ?? []) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        pq.push([dist[v], v]);
      }
    }
  }
  return dist;
}

export function bellmanFord(
  n: number,
  edges: Array<[number, number, number]>,
  src: number,
): { dist: number[]; hasNegCycle: boolean } {
  const dist = new Array<number>(n).fill(Infinity);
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

export function floydWarshall(n: number, weight: number[][]): number[][] {
  const dist = weight.map((row) => row.slice());
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
        }
      }
    }
  }
  return dist;
}
