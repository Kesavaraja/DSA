import { describe, it, expect } from "vitest";
import { kmp, rabinKarp, zFunction } from "./string-algorithms";

describe("kmp", () => {
  it("finds all occurrences", () => {
    expect(kmp("abxabcabcaby", "abcaby")).toEqual([6]);
    expect(kmp("aaaaa", "aa")).toEqual([0, 1, 2, 3]);
    expect(kmp("hello", "world")).toEqual([]);
    expect(kmp("abc", "")).toEqual([]);
  });
});

describe("rabinKarp", () => {
  it("matches KMP output", () => {
    for (const [t, p] of [
      ["abxabcabcaby", "abcaby"],
      ["aaaaa", "aa"],
      ["hello world hello", "hello"],
      ["abcde", "de"],
    ] as Array<[string, string]>) {
      expect(rabinKarp(t, p)).toEqual(kmp(t, p));
    }
  });
});

describe("zFunction", () => {
  it("basic", () => {
    expect(zFunction("aabcaabxaaz")).toEqual([0, 1, 0, 0, 3, 1, 0, 0, 2, 1, 0]);
  });
});
