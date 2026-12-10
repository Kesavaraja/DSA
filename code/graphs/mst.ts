// MST via Kruskal & Prim.

import { DSU } from "./union-find";
import { Heap } from "../trees/heap";

export function kruskal(n: number, edges: Array<[number, number, number]>): number {
  edges = edges.slice().sort((a, b) => a[2] - b[2]);
  const dsu = new DSU(n);
  let total = 0;
  let taken = 0;
  for (const [u, v, w] of edges) {
    if (dsu.union(u, v)) {
      total += w;
      taken++;
      if (taken === n - 1) break;
    }
  }
  return taken === n - 1 ? total : -1;
}

export function prim(n: number, adj: Array<Array<[number, number]>>, start = 0): number {
  const inMST = new Array<boolean>(n).fill(false);
  const pq = new Heap<[number, number]>((a, b) => a[0] - b[0]);
  pq.push([0, start]);
  let total = 0;
  let taken = 0;
  while (pq.size && taken < n) {
    const [w, u] = pq.pop() as [number, number];
    if (inMST[u]) continue;
    inMST[u] = true;
    total += w;
    taken++;
    for (const [v, wv] of adj[u] ?? []) if (!inMST[v]) pq.push([wv, v]);
  }
  return taken === n ? total : -1;
}
