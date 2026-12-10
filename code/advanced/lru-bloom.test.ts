import { describe, it, expect } from "vitest";
import { LRUCache, BloomFilter, quickSelect, shuffle } from "./lru-bloom";

describe("LRUCache", () => {
  it("basic operations", () => {
    const c = new LRUCache<number, string>(2);
    c.put(1, "a"); c.put(2, "b");
    expect(c.get(1)).toBe("a");
    c.put(3, "c"); // evicts 2 (LRU)
    expect(c.get(2)).toBeUndefined();
    c.put(4, "d"); // evicts 1 (LRU now)
    expect(c.get(1)).toBeUndefined();
    expect(c.get(3)).toBe("c");
    expect(c.get(4)).toBe("d");
  });

  it("put updates value", () => {
    const c = new LRUCache<string, number>(2);
    c.put("a", 1); c.put("a", 2);
    expect(c.get("a")).toBe(2);
  });
});

describe("BloomFilter", () => {
  it("no false negatives", () => {
    const bf = new BloomFilter(1000, 0.01);
    const words = ["apple", "banana", "cherry", "date"];
    words.forEach(w => bf.add(w));
    for (const w of words) expect(bf.has(w)).toBe(true);
  });

  it("false positive rate is bounded", () => {
    const bf = new BloomFilter(10_000, 0.01);
    for (let i = 0; i < 10_000; i++) bf.add(`present-${i}`);
    let fp = 0;
    const trials = 10_000;
    for (let i = 0; i < trials; i++) if (bf.has(`absent-${i}`)) fp++;
    expect(fp / trials).toBeLessThan(0.03); // allow 3x design rate
  });
});

describe("quickSelect", () => {
  it("kth smallest", () => {
    expect(quickSelect([3, 1, 5, 2, 4], 0)).toBe(1);
    expect(quickSelect([3, 1, 5, 2, 4], 2)).toBe(3);
    expect(quickSelect([3, 1, 5, 2, 4], 4)).toBe(5);
  });
});

describe("shuffle", () => {
  it("preserves multiset", () => {
    const a = [1, 2, 3, 4, 5];
    const shuffled = shuffle(a.slice()).slice().sort((x, y) => x - y);
    expect(shuffled).toEqual([1, 2, 3, 4, 5]);
  });
});
