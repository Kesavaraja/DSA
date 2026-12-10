import { describe, it, expect } from "vitest";
import { dijkstra, bellmanFord, floydWarshall } from "./shortest-paths";

describe("dijkstra", () => {
  it("simple graph", () => {
    // 0 -1-> 1, 0 -4-> 2, 1 -2-> 2, 1 -6-> 3, 2 -3-> 3
    const adj: Array<Array<[number, number]>> = [
      [[1, 1], [2, 4]],
      [[2, 2], [3, 6]],
      [[3, 3]],
      [],
    ];
    expect(dijkstra(4, adj, 0)).toEqual([0, 1, 3, 6]);
  });

  it("unreachable node", () => {
    const adj: Array<Array<[number, number]>> = [[[1, 5]], [], []];
    expect(dijkstra(3, adj, 0)).toEqual([0, 5, Infinity]);
  });
});

describe("bellmanFord", () => {
  it("no negative cycle", () => {
    const edges: Array<[number, number, number]> = [
      [0, 1, 1],
      [1, 2, 2],
      [0, 2, 5],
    ];
    const r = bellmanFord(3, edges, 0);
    expect(r.dist).toEqual([0, 1, 3]);
    expect(r.hasNegCycle).toBe(false);
  });

  it("detects negative cycle", () => {
    const edges: Array<[number, number, number]> = [
      [0, 1, 1],
      [1, 2, -2],
      [2, 0, -2],
    ];
    const r = bellmanFord(3, edges, 0);
    expect(r.hasNegCycle).toBe(true);
  });
});

describe("floydWarshall", () => {
  it("all-pairs", () => {
    const INF = Infinity;
    const w = [
      [0, 3, INF, 5],
      [2, 0, INF, 4],
      [INF, 1, 0, INF],
      [INF, INF, 2, 0],
    ];
    const d = floydWarshall(4, w);
    expect(d[0][3]).toBe(5);
    expect(d[2][0]).toBe(3);
    expect(d[3][0]).toBe(5);
  });
});
