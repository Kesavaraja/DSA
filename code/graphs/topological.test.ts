import { describe, it, expect } from "vitest";
import { topoSortKahn, topoSortDFS } from "./topological";

function isValidTopo(n: number, edges: Array<[number, number]>, order: number[]): boolean {
  if (order.length !== n) return false;
  const pos = new Map<number, number>();
  order.forEach((v, i) => pos.set(v, i));
  for (const [u, v] of edges) {
    if ((pos.get(u) as number) >= (pos.get(v) as number)) return false;
  }
  return true;
}

describe("topoSortKahn", () => {
  it("valid ordering for a DAG", () => {
    const edges: Array<[number, number]> = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
    const out = topoSortKahn(5, edges);
    expect(isValidTopo(5, edges, out)).toBe(true);
  });

  it("returns empty on cycle", () => {
    const edges: Array<[number, number]> = [[0, 1], [1, 2], [2, 0]];
    expect(topoSortKahn(3, edges)).toEqual([]);
  });
});

describe("topoSortDFS", () => {
  it("valid ordering for a DAG", () => {
    const edges: Array<[number, number]> = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
    const out = topoSortDFS(5, edges);
    expect(out).not.toBeNull();
    expect(isValidTopo(5, edges, out as number[])).toBe(true);
  });

  it("returns null on cycle", () => {
    const edges: Array<[number, number]> = [[0, 1], [1, 2], [2, 0]];
    expect(topoSortDFS(3, edges)).toBeNull();
  });

  it("handles multiple disconnected DAG components", () => {
    const edges: Array<[number, number]> = [[0, 1], [2, 3]];
    const out = topoSortDFS(4, edges);
    expect(out).not.toBeNull();
    expect(isValidTopo(4, edges, out as number[])).toBe(true);
  });
});
