import { describe, it, expect } from "vitest";
import {
  factorial,
  fib,
  fibMemo,
  binarySearchRec,
  sumTree,
  subsets,
  myPow,
  isPalindrome,
} from "./recursion";

describe("factorial", () => {
  it("base cases", () => {
    expect(factorial(0)).toBe(1);
    expect(factorial(1)).toBe(1);
  });
  it("larger values", () => {
    expect(factorial(5)).toBe(120);
    expect(factorial(10)).toBe(3_628_800);
  });
});

describe("fib", () => {
  it("first values", () => {
    expect(fib(0)).toBe(0);
    expect(fib(1)).toBe(1);
    expect(fib(10)).toBe(55);
  });
});

describe("fibMemo", () => {
  it("handles large n without exploding", () => {
    expect(fibMemo(50)).toBe(12_586_269_025);
  });
});

describe("binarySearchRec", () => {
  const a = [1, 3, 5, 7, 9, 11];
  it("finds present values", () => {
    expect(binarySearchRec(a, 1)).toBe(0);
    expect(binarySearchRec(a, 7)).toBe(3);
    expect(binarySearchRec(a, 11)).toBe(5);
  });
  it("returns -1 when absent", () => {
    expect(binarySearchRec(a, 4)).toBe(-1);
    expect(binarySearchRec(a, 100)).toBe(-1);
  });
});

describe("sumTree", () => {
  it("sums every value in the tree", () => {
    const root = {
      value: 1,
      left: { value: 2, left: null, right: null },
      right: { value: 3, left: null, right: null },
    };
    expect(sumTree(root)).toBe(6);
    expect(sumTree(null)).toBe(0);
  });
});

describe("subsets", () => {
  it("enumerates 2^n subsets", () => {
    const s = subsets([1, 2, 3]);
    expect(s.length).toBe(8);
    expect(s).toContainEqual([]);
    expect(s).toContainEqual([1, 2, 3]);
  });
});

describe("myPow", () => {
  it("integer powers", () => {
    expect(myPow(2, 10)).toBe(1024);
    expect(myPow(3, 0)).toBe(1);
  });
  it("negative exponent", () => {
    expect(myPow(2, -2)).toBe(0.25);
  });
});

describe("isPalindrome", () => {
  it("detects palindromes", () => {
    expect(isPalindrome("racecar")).toBe(true);
    expect(isPalindrome("a")).toBe(true);
    expect(isPalindrome("")).toBe(true);
  });
  it("rejects non-palindromes", () => {
    expect(isPalindrome("racecars")).toBe(false);
  });
});
