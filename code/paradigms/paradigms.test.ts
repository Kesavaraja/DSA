import { describe, it, expect } from "vitest";
import {
  maxNonOverlapping,
  canJump,
  canCompleteCircuit,
  climbStairs,
  rob,
  lcs,
  editDistance,
  knapsack01,
  coinChange,
  subsets,
  permutations,
  combinationSum,
  generateParentheses,
} from "./paradigms";

describe("greedy", () => {
  it("maxNonOverlapping intervals", () => {
    expect(maxNonOverlapping([[1, 3], [2, 4], [3, 5], [5, 7]])).toBe(3);
  });
  it("canJump", () => {
    expect(canJump([2, 3, 1, 1, 4])).toBe(true);
    expect(canJump([3, 2, 1, 0, 4])).toBe(false);
  });
  it("canCompleteCircuit", () => {
    expect(canCompleteCircuit([1, 2, 3, 4, 5], [3, 4, 5, 1, 2])).toBe(3);
    expect(canCompleteCircuit([2, 3, 4], [3, 4, 3])).toBe(-1);
  });
});

describe("dp", () => {
  it("climbStairs", () => {
    expect(climbStairs(1)).toBe(1);
    expect(climbStairs(2)).toBe(2);
    expect(climbStairs(5)).toBe(8);
  });
  it("rob (house robber)", () => {
    expect(rob([1, 2, 3, 1])).toBe(4);
    expect(rob([2, 7, 9, 3, 1])).toBe(12);
  });
  it("lcs", () => {
    expect(lcs("abcde", "ace")).toBe(3);
    expect(lcs("abc", "def")).toBe(0);
  });
  it("editDistance", () => {
    expect(editDistance("horse", "ros")).toBe(3);
    expect(editDistance("intention", "execution")).toBe(5);
    expect(editDistance("", "abc")).toBe(3);
  });
  it("knapsack01", () => {
    expect(knapsack01([1, 3, 4, 5], [1, 4, 5, 7], 7)).toBe(9);
  });
  it("coinChange", () => {
    expect(coinChange([1, 2, 5], 11)).toBe(3);
    expect(coinChange([2], 3)).toBe(-1);
    expect(coinChange([1], 0)).toBe(0);
  });
});

describe("backtracking", () => {
  it("subsets count and content", () => {
    const s = subsets([1, 2, 3]);
    expect(s.length).toBe(8);
    expect(s).toContainEqual([]);
    expect(s).toContainEqual([1, 2, 3]);
  });
  it("permutations", () => {
    const p = permutations([1, 2, 3]);
    expect(p.length).toBe(6);
    expect(p).toContainEqual([1, 2, 3]);
    expect(p).toContainEqual([3, 2, 1]);
  });
  it("combinationSum", () => {
    const r = combinationSum([2, 3, 6, 7], 7);
    expect(r).toContainEqual([2, 2, 3]);
    expect(r).toContainEqual([7]);
    expect(r.length).toBe(2);
  });
  it("generateParentheses", () => {
    expect(generateParentheses(3).sort()).toEqual(
      ["((()))", "(()())", "(())()", "()(())", "()()()"].sort(),
    );
  });
});
