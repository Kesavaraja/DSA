import { describe, it, expect } from "vitest";
import { Trie, WordDictionary } from "./trie";

describe("Trie", () => {
  const t = new Trie();
  ["cat", "car", "care", "dog"].forEach(w => t.insert(w));

  it("search exact words", () => {
    expect(t.search("cat")).toBe(true);
    expect(t.search("car")).toBe(true);
    expect(t.search("care")).toBe(true);
    expect(t.search("dog")).toBe(true);
    expect(t.search("do")).toBe(false); // prefix, not a word
    expect(t.search("cats")).toBe(false);
  });

  it("startsWith", () => {
    expect(t.startsWith("ca")).toBe(true);
    expect(t.startsWith("do")).toBe(true);
    expect(t.startsWith("z")).toBe(false);
  });

  it("wordsWithPrefix", () => {
    const words = t.wordsWithPrefix("ca").sort();
    expect(words).toEqual(["car", "care", "cat"]);
  });
});

describe("WordDictionary", () => {
  const d = new WordDictionary();
  ["bad", "dad", "mad"].forEach(w => d.addWord(w));
  it("exact search", () => {
    expect(d.search("pad")).toBe(false);
    expect(d.search("bad")).toBe(true);
  });
  it("wildcard search", () => {
    expect(d.search(".ad")).toBe(true);
    expect(d.search("b..")).toBe(true);
    expect(d.search("....")).toBe(false);
  });
});
