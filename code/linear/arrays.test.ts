import { describe, it, expect } from "vitest";
import {
  DynamicArray,
  twoSum,
  maxProfit,
  moveZeroes,
  productExceptSelf,
  maxSubArray,
  rotate,
  merge,
  maxArea,
  threeSum,
  trap,
} from "./arrays";

describe("DynamicArray", () => {
  it("push and get", () => {
    const a = new DynamicArray<number>(2);
    a.push(1); a.push(2); a.push(3); a.push(4);
    expect(a.length).toBe(4);
    expect(a.get(0)).toBe(1);
    expect(a.get(3)).toBe(4);
  });

  it("insert and removeAt", () => {
    const a = new DynamicArray<number>();
    [1, 2, 4, 5].forEach(v => a.push(v));
    a.insert(2, 3);
    expect([a.get(0), a.get(1), a.get(2), a.get(3), a.get(4)]).toEqual([1, 2, 3, 4, 5]);
    a.removeAt(0);
    expect(a.length).toBe(4);
    expect(a.get(0)).toBe(2);
  });

  it("pop", () => {
    const a = new DynamicArray<number>();
    a.push(1); a.push(2);
    expect(a.pop()).toBe(2);
    expect(a.length).toBe(1);
  });

  it("throws on out-of-bounds", () => {
    const a = new DynamicArray<number>();
    expect(() => a.get(0)).toThrow();
  });
});

describe("twoSum", () => {
  it("returns the correct pair", () => {
    expect(twoSum([2, 7, 11, 15], 9)).toEqual([0, 1]);
    expect(twoSum([3, 2, 4], 6)).toEqual([1, 2]);
  });
});

describe("maxProfit", () => {
  it("computes best single-buy profit", () => {
    expect(maxProfit([7, 1, 5, 3, 6, 4])).toBe(5);
    expect(maxProfit([7, 6, 4, 3, 1])).toBe(0);
  });
});

describe("moveZeroes", () => {
  it("moves zeros to the end preserving order", () => {
    const a = [0, 1, 0, 3, 12];
    moveZeroes(a);
    expect(a).toEqual([1, 3, 12, 0, 0]);
  });
});

describe("productExceptSelf", () => {
  it("computes products", () => {
    expect(productExceptSelf([1, 2, 3, 4])).toEqual([24, 12, 8, 6]);
    // Normalize -0 → +0 for comparison (the sign of zero is not part of the answer).
    expect(productExceptSelf([-1, 1, 0, -3, 3]).map(x => x + 0)).toEqual([0, 0, 9, 0, 0]);
  });
});

describe("maxSubArray", () => {
  it("Kadane", () => {
    expect(maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4])).toBe(6);
    expect(maxSubArray([1])).toBe(1);
    expect(maxSubArray([-1, -2, -3])).toBe(-1);
  });
});

describe("rotate", () => {
  it("rotates right by k", () => {
    const a = [1, 2, 3, 4, 5, 6, 7];
    rotate(a, 3);
    expect(a).toEqual([5, 6, 7, 1, 2, 3, 4]);
  });
  it("handles k > n", () => {
    const a = [1, 2, 3];
    rotate(a, 5);
    expect(a).toEqual([2, 3, 1]);
  });
});

describe("merge", () => {
  it("merges two sorted arrays in place", () => {
    const a = [1, 2, 3, 0, 0, 0];
    merge(a, 3, [2, 5, 6], 3);
    expect(a).toEqual([1, 2, 2, 3, 5, 6]);
  });
});

describe("maxArea", () => {
  it("finds container with most water", () => {
    expect(maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7])).toBe(49);
  });
});

describe("threeSum", () => {
  it("finds all unique triplets summing to zero", () => {
    const t = threeSum([-1, 0, 1, 2, -1, -4]);
    expect(t).toContainEqual([-1, -1, 2]);
    expect(t).toContainEqual([-1, 0, 1]);
    expect(t.length).toBe(2);
  });
});

describe("trap", () => {
  it("computes trapped rain water", () => {
    expect(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1])).toBe(6);
    expect(trap([4, 2, 0, 3, 2, 5])).toBe(9);
  });
});
