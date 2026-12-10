import { describe, it, expect } from "vitest";
import {
  Graph,
  bfs,
  shortestPathBFS,
  dfsRecursive,
  dfsIterative,
  shortestPathInGrid,
  numIslands,
} from "./graph";

describe("Graph + BFS", () => {
  const g = new Graph<number>(false);
  [[1, 2], [1, 3], [2, 4], [3, 4], [4, 5]].forEach(([u, v]) => g.addEdge(u, v));

  it("BFS visits all reachable nodes", () => {
    const order = bfs(g.toMap(), 1);
    expect(new Set(order)).toEqual(new Set([1, 2, 3, 4, 5]));
    expect(order[0]).toBe(1);
  });

  it("shortestPathBFS", () => {
    expect(shortestPathBFS(g.toMap(), 1, 5)).toBe(3);
    expect(shortestPathBFS(g.toMap(), 1, 1)).toBe(0);
  });
});

describe("DFS", () => {
  const g = new Graph<number>(false);
  [[1, 2], [1, 3], [3, 4]].forEach(([u, v]) => g.addEdge(u, v));

  it("DFS reaches all reachable", () => {
    expect(new Set(dfsRecursive(g.toMap(), 1))).toEqual(new Set([1, 2, 3, 4]));
    expect(new Set(dfsIterative(g.toMap(), 1))).toEqual(new Set([1, 2, 3, 4]));
  });
});

describe("Grid problems", () => {
  it("shortestPathInGrid open field", () => {
    const grid = [
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ];
    expect(shortestPathInGrid(grid, 0, 0, 2, 2)).toBe(4);
  });

  it("numIslands", () => {
    const grid = [
      ["1", "1", "0", "0", "0"],
      ["1", "1", "0", "0", "0"],
      ["0", "0", "1", "0", "0"],
      ["0", "0", "0", "1", "1"],
    ];
    expect(numIslands(grid)).toBe(3);
  });

  it("numIslands empty", () => {
    expect(numIslands([["0", "0"], ["0", "0"]])).toBe(0);
  });
});
