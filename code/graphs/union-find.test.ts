import { describe, it, expect } from "vitest";
import { DSU, findRedundantConnection, findCircleNum } from "./union-find";

describe("DSU", () => {
  it("components decrement on successful union", () => {
    const d = new DSU(5);
    expect(d.components).toBe(5);
    expect(d.union(0, 1)).toBe(true);
    expect(d.union(1, 2)).toBe(true);
    expect(d.union(0, 2)).toBe(false); // already connected
    expect(d.components).toBe(3);
  });

  it("connected", () => {
    const d = new DSU(5);
    d.union(0, 1); d.union(2, 3);
    expect(d.connected(0, 1)).toBe(true);
    expect(d.connected(0, 2)).toBe(false);
    d.union(1, 2);
    expect(d.connected(0, 3)).toBe(true);
  });

  it("path compression stress", () => {
    const d = new DSU(1000);
    for (let i = 0; i < 999; i++) d.union(i, i + 1);
    expect(d.components).toBe(1);
    expect(d.connected(0, 999)).toBe(true);
  });
});

describe("findRedundantConnection", () => {
  it("finds duplicate edge", () => {
    expect(findRedundantConnection([[1, 2], [1, 3], [2, 3]])).toEqual([2, 3]);
    expect(findRedundantConnection([[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]])).toEqual([1, 4]);
  });
});

describe("findCircleNum", () => {
  it("counts provinces", () => {
    expect(findCircleNum([[1, 1, 0], [1, 1, 0], [0, 0, 1]])).toBe(2);
    expect(findCircleNum([[1, 0, 0], [0, 1, 0], [0, 0, 1]])).toBe(3);
  });
});
