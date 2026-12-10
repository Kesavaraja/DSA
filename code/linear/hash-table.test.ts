import { describe, it, expect } from "vitest";
import { HashTable, containsDuplicate, longestConsecutive, subarraySum } from "./hash-table";

describe("HashTable", () => {
  it("basic set/get/delete", () => {
    const h = new HashTable<string, number>();
    h.set("alice", 90); h.set("bob", 85);
    expect(h.get("alice")).toBe(90);
    expect(h.get("bob")).toBe(85);
    expect(h.get("carol")).toBeUndefined();
    expect(h.delete("alice")).toBe(true);
    expect(h.delete("alice")).toBe(false);
    expect(h.get("alice")).toBeUndefined();
  });

  it("update on existing key", () => {
    const h = new HashTable<string, number>();
    h.set("a", 1);
    h.set("a", 2);
    expect(h.get("a")).toBe(2);
    expect(h.size).toBe(1);
  });

  it("survives rehashing", () => {
    const h = new HashTable<string, number>();
    for (let i = 0; i < 100; i++) h.set(`k${i}`, i);
    for (let i = 0; i < 100; i++) expect(h.get(`k${i}`)).toBe(i);
  });
});

describe("containsDuplicate", () => {
  it("detects dupes", () => {
    expect(containsDuplicate([1, 2, 3, 1])).toBe(true);
    expect(containsDuplicate([1, 2, 3, 4])).toBe(false);
  });
});

describe("longestConsecutive", () => {
  it("finds longest run", () => {
    expect(longestConsecutive([100, 4, 200, 1, 3, 2])).toBe(4);
    expect(longestConsecutive([])).toBe(0);
    expect(longestConsecutive([0, 3, 7, 2, 5, 8, 4, 6, 0, 1])).toBe(9);
  });
});

describe("subarraySum", () => {
  it("counts subarrays summing to k", () => {
    expect(subarraySum([1, 1, 1], 2)).toBe(2);
    expect(subarraySum([1, 2, 3], 3)).toBe(2);
  });
});
