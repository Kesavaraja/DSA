import { describe, it, expect } from "vitest";
import {
  reverseString,
  isPalindromeSimple,
  isValidPalindrome,
  isAnagram,
  lengthOfLongestSubstring,
  groupAnagrams,
  longestPalindrome,
  myAtoi,
  encode,
  decode,
  minWindow,
  reverseWords,
  longestCommonPrefix,
} from "./strings";

describe("reverseString", () => {
  it("reverses simple strings", () => {
    expect(reverseString("hello")).toBe("olleh");
    expect(reverseString("")).toBe("");
  });
});

describe("isPalindromeSimple", () => {
  it("simple palindromes", () => {
    expect(isPalindromeSimple("racecar")).toBe(true);
    expect(isPalindromeSimple("hello")).toBe(false);
  });
});

describe("isValidPalindrome", () => {
  it("ignores non-alnum and case", () => {
    expect(isValidPalindrome("A man, a plan, a canal: Panama")).toBe(true);
    expect(isValidPalindrome("race a car")).toBe(false);
  });
});

describe("isAnagram", () => {
  it("basic anagrams", () => {
    expect(isAnagram("anagram", "nagaram")).toBe(true);
    expect(isAnagram("rat", "car")).toBe(false);
  });
});

describe("lengthOfLongestSubstring", () => {
  it("no-repeat window", () => {
    expect(lengthOfLongestSubstring("abcabcbb")).toBe(3);
    expect(lengthOfLongestSubstring("bbbbb")).toBe(1);
    expect(lengthOfLongestSubstring("pwwkew")).toBe(3);
    expect(lengthOfLongestSubstring("")).toBe(0);
  });
});

describe("groupAnagrams", () => {
  it("groups anagrams", () => {
    const g = groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"]);
    const sorted = g.map((x) => x.sort()).sort((a, b) => a[0].localeCompare(b[0]));
    expect(sorted).toEqual([["ate", "eat", "tea"], ["bat"], ["nat", "tan"]]);
  });
});

describe("longestPalindrome", () => {
  it("longest palindromic substring", () => {
    expect(["bab", "aba"]).toContain(longestPalindrome("babad"));
    expect(longestPalindrome("cbbd")).toBe("bb");
  });
});

describe("myAtoi", () => {
  it("parses signed ints and clamps", () => {
    expect(myAtoi("42")).toBe(42);
    expect(myAtoi("   -42")).toBe(-42);
    expect(myAtoi("4193 with words")).toBe(4193);
    expect(myAtoi("-91283472332")).toBe(-(2 ** 31));
  });
});

describe("encode/decode", () => {
  it("roundtrips arbitrary strings including delimiters", () => {
    const strs = ["", "hello", "1#weird", "12#not-a-length"];
    expect(decode(encode(strs))).toEqual(strs);
  });
});

describe("minWindow", () => {
  it("finds smallest window", () => {
    expect(minWindow("ADOBECODEBANC", "ABC")).toBe("BANC");
    expect(minWindow("a", "aa")).toBe("");
  });
});

describe("reverseWords", () => {
  it("collapses spaces and reverses word order", () => {
    expect(reverseWords("the sky is blue")).toBe("blue is sky the");
    expect(reverseWords("  hello   world  ")).toBe("world hello");
  });
});

describe("longestCommonPrefix", () => {
  it("computes LCP", () => {
    expect(longestCommonPrefix(["flower", "flow", "flight"])).toBe("fl");
    expect(longestCommonPrefix(["dog", "racecar", "car"])).toBe("");
    expect(longestCommonPrefix([])).toBe("");
  });
});
