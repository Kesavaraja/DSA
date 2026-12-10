import { describe, it, expect } from "vitest";
import {
  twoSumSorted,
  removeDuplicates,
  maxSumK,
  longestUniqueSubstring,
  longestSubarraySumLE,
  PrefixSum,
  PrefixSum2D,
  DifferenceArray,
  popcount,
  isPow2,
  singleNumber,
  countingBits,
} from "./techniques";

describe("twoSumSorted", () => {
  it("finds pair", () => {
    expect(twoSumSorted([1, 2, 3, 4, 6], 6)).toEqual([1, 3]);
    expect(twoSumSorted([1, 2, 3], 10)).toBeNull();
  });
});

describe("removeDuplicates", () => {
  it("in-place dedupe", () => {
    const a = [1, 1, 2, 2, 3, 3, 4];
    const n = removeDuplicates(a);
    expect(n).toBe(4);
    expect(a.slice(0, n)).toEqual([1, 2, 3, 4]);
  });
});

describe("sliding window", () => {
  it("maxSumK", () => {
    expect(maxSumK([2, 1, 5, 1, 3, 2], 3)).toBe(9);
  });
  it("longestUniqueSubstring", () => {
    expect(longestUniqueSubstring("abcabcbb")).toBe(3);
    expect(longestUniqueSubstring("bbbbb")).toBe(1);
  });
  it("longestSubarraySumLE", () => {
    expect(longestSubarraySumLE([1, 2, 3, 4, 5], 8)).toBe(3);
    expect(longestSubarraySumLE([1, 1, 1, 1], 100)).toBe(4);
  });
});

describe("PrefixSum", () => {
  it("1D range sums", () => {
    const p = new PrefixSum([3, 1, 4, 1, 5, 9]);
    expect(p.rangeSum(0, 5)).toBe(23);
    expect(p.rangeSum(1, 3)).toBe(6);
    expect(p.rangeSum(2, 2)).toBe(4);
  });
});

describe("PrefixSum2D", () => {
  it("subrectangle sums", () => {
    const p = new PrefixSum2D([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    expect(p.sumRegion(0, 0, 2, 2)).toBe(45);
    expect(p.sumRegion(1, 1, 2, 2)).toBe(28);
  });
});

describe("DifferenceArray", () => {
  it("range adds then build", () => {
    const d = new DifferenceArray(5);
    d.rangeAdd(0, 2, 3); // [3,3,3,0,0]
    d.rangeAdd(1, 4, 2); // [3,5,5,2,2]
    expect(d.build()).toEqual([3, 5, 5, 2, 2]);
  });
});

describe("bit ops", () => {
  it("popcount", () => {
    expect(popcount(0)).toBe(0);
    expect(popcount(7)).toBe(3);
    expect(popcount(0b10101010)).toBe(4);
  });
  it("isPow2", () => {
    expect(isPow2(1)).toBe(true);
    expect(isPow2(1024)).toBe(true);
    expect(isPow2(1023)).toBe(false);
    expect(isPow2(0)).toBe(false);
    expect(isPow2(-2)).toBe(false);
  });
  it("singleNumber", () => {
    expect(singleNumber([2, 2, 1])).toBe(1);
    expect(singleNumber([4, 1, 2, 1, 2])).toBe(4);
  });
  it("countingBits", () => {
    expect(countingBits(5)).toEqual([0, 1, 1, 2, 1, 2]);
  });
});
