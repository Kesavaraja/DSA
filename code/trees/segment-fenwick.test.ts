import { describe, it, expect } from "vitest";
import { FenwickTree, SegmentTree } from "./segment-fenwick";

describe("FenwickTree", () => {
  it("initial zeros then updates", () => {
    const f = new FenwickTree(10);
    expect(f.rangeSum(0, 9)).toBe(0);
    f.update(0, 5);
    f.update(3, 7);
    f.update(9, 2);
    expect(f.rangeSum(0, 9)).toBe(14);
    expect(f.rangeSum(0, 2)).toBe(5);
    expect(f.rangeSum(3, 3)).toBe(7);
    expect(f.rangeSum(4, 8)).toBe(0);
  });
});

describe("SegmentTree", () => {
  it("sum", () => {
    const s = new SegmentTree([1, 3, 5, 7, 9, 11], (a, b) => a + b, 0);
    expect(s.query(0, 5)).toBe(36);
    expect(s.query(1, 4)).toBe(24);
    s.update(2, 6); // change 5 -> 6
    expect(s.query(0, 5)).toBe(37);
  });

  it("min", () => {
    const s = new SegmentTree([4, 2, 7, 1, 5], Math.min, Infinity);
    expect(s.query(0, 4)).toBe(1);
    expect(s.query(0, 2)).toBe(2);
    s.update(3, 10);
    expect(s.query(0, 4)).toBe(2);
  });

  it("max", () => {
    const s = new SegmentTree([4, 2, 7, 1, 5], Math.max, -Infinity);
    expect(s.query(0, 4)).toBe(7);
    s.update(4, 99);
    expect(s.query(0, 4)).toBe(99);
  });
});
