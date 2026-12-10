import { describe, it, expect } from "vitest";
import {
  binarySearch,
  lowerBound,
  upperBound,
  bsOnAnswer,
  searchRotated,
  minEatingSpeed,
} from "./searching";

describe("binarySearch", () => {
  const a = [1, 3, 5, 7, 9];
  it("finds present", () => {
    expect(binarySearch(a, 5)).toBe(2);
    expect(binarySearch(a, 1)).toBe(0);
    expect(binarySearch(a, 9)).toBe(4);
  });
  it("absent -> -1", () => {
    expect(binarySearch(a, 4)).toBe(-1);
    expect(binarySearch([], 5)).toBe(-1);
  });
});

describe("lowerBound / upperBound", () => {
  const a = [1, 2, 2, 2, 3, 5];
  it("lowerBound", () => {
    expect(lowerBound(a, 2)).toBe(1);
    expect(lowerBound(a, 4)).toBe(5);
    expect(lowerBound(a, 6)).toBe(6);
  });
  it("upperBound", () => {
    expect(upperBound(a, 2)).toBe(4);
    expect(upperBound(a, 5)).toBe(6);
  });
});

describe("bsOnAnswer", () => {
  it("first x where feasible is true", () => {
    // predicate: x >= 42
    expect(bsOnAnswer(0, 100, (x) => x >= 42)).toBe(42);
  });
});

describe("searchRotated", () => {
  it("classic examples", () => {
    expect(searchRotated([4, 5, 6, 7, 0, 1, 2], 0)).toBe(4);
    expect(searchRotated([4, 5, 6, 7, 0, 1, 2], 3)).toBe(-1);
    expect(searchRotated([1], 0)).toBe(-1);
  });
});

describe("minEatingSpeed", () => {
  it("Koko", () => {
    expect(minEatingSpeed([3, 6, 7, 11], 8)).toBe(4);
    expect(minEatingSpeed([30, 11, 23, 4, 20], 5)).toBe(30);
    expect(minEatingSpeed([30, 11, 23, 4, 20], 6)).toBe(23);
  });
});
