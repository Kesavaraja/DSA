import { describe, it, expect } from "vitest";
import { kruskal, prim } from "./mst";

describe("kruskal + prim agree on MST total", () => {
  it("connected graph", () => {
    const edges: Array<[number, number, number]> = [
      [0, 1, 4],
      [0, 2, 3],
      [1, 2, 1],
      [1, 3, 2],
      [2, 3, 4],
      [3, 4, 2],
      [2, 4, 6],
    ];
    const adj: Array<Array<[number, number]>> = Array.from({ length: 5 }, () => []);
    for (const [u, v, w] of edges) {
      adj[u].push([v, w]);
      adj[v].push([u, w]);
    }
    const k = kruskal(5, edges);
    const p = prim(5, adj);
    expect(k).toBe(p);
    expect(k).toBe(8); // MST: 1-2(1) + 1-3(2) + 3-4(2) + 0-2(3) = 8
  });

  it("disconnected returns -1", () => {
    const edges: Array<[number, number, number]> = [[0, 1, 1]];
    expect(kruskal(3, edges)).toBe(-1);
  });
});
