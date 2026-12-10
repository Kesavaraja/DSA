# Strings — Arrays of Characters with Their Own Rules

> **One-line summary:** A string is essentially an array of characters, but immutable in most modern languages and encoded in ways that occasionally surprise you. Interview problems test string manipulation, pattern matching, and encoding awareness.

## 1. What is it? (Plain English)

A string is a sequence of characters — "hello", "yuvaraj", "café". Under the hood it's stored as an array of numeric character codes.

Two important things make strings different from ordinary arrays:

1. **In JavaScript, Java, Python, and most modern languages, strings are immutable.** `s = s + "x"` doesn't modify `s`; it creates a brand-new string. Every "modification" allocates fresh memory.
2. **Characters aren't always one byte.** Modern strings use Unicode (UTF-16 in JS, UTF-8 in most storage). One "character" like `é` or the grinning-face emoji `U+1F600` may take 2 or 4 bytes and, in JS, occupy 1 or 2 slots in the underlying array.

## 2. Why does it exist? (The problem it solves)

Almost everything a program does involves text: file names, URLs, JSON, HTML, user input, log lines, database rows, error messages. Without a string type you'd manipulate byte arrays by hand and reinvent every operation. Languages give you a string abstraction so `"hello" + " world"`, `s.length`, `s.slice(1)`, `s.indexOf("l")` all just work.

The immutability decision is a tradeoff: it prevents whole classes of bugs (unexpected mutation via shared references, thread-safety issues) at the cost of extra allocations on modification.

## 3. How it works (Intuition)

**Layout in memory (JS UTF-16 string of `"abc"`):**

```
Address:  2000  2002  2004
          +-----+-----+-----+
Value:    | 'a' | 'b' | 'c' |    // each cell holds a UTF-16 code unit (16 bits)
          +-----+-----+-----+
Index:      0     1     2
```

`s[0]` -> `'a'` in O(1), just like an array.

**Immutability in action:**
```javascript
let s = "hello";
s = s + " world"; // allocates a new 11-char buffer, copies "hello", appends " world"
                  // the old "hello" is now garbage.
```

Because concatenation reallocates, building a string in a loop with `+=` is **O(n^2)** — each concat copies everything so far. Fix: push chars/pieces into an array and call `.join("")` at the end, which is O(n) total.

**The Unicode gotcha** (grinning-face emoji, code point U+1F600):
```javascript
"\u{1F600}".length     // 2 !!  — the emoji is 2 UTF-16 code units (a surrogate pair)
"\u{1F600}"[0]         // "\uD83D" — half an emoji, useless on its own
[..."\u{1F600}"].length // 1 — iterating string with spread yields code POINTS not code units
```

If a problem says "iterate characters" you almost always want `[...s]` or `for (const ch of s)`, not `for (let i = 0; i < s.length; i++)`.

## 4. Core operations & complexity

| Operation | Time | Space | Notes |
|---|---|---|---|
| `s[i]` (char at index) | O(1) | O(1) | Fast — under the hood it's array indexing. |
| `s.length` | O(1) | O(1) | Precomputed. |
| Concatenation `a + b` | O(n + m) | O(n + m) | New string allocated. |
| `s += "x"` in a loop | O(n^2) total | O(n^2) | Anti-pattern. Use array + join. |
| `s.substring / slice / substr` | O(k) | O(k) | k = length of slice. Some engines optimize with shared underlying storage. |
| `s.indexOf(pat)` | O(n * m) worst | O(1) | m = pattern length. Optimized in V8 but not to KMP-level. |
| `s.split(delim)` | O(n) | O(n) | |
| `s.replace(str, str)` | O(n) | O(n) | First occurrence only unless `/g` regex. |
| `Array.from(s).join("")` | O(n) | O(n) | Standard way to safely convert then rebuild. |

## 5. Common building blocks in JavaScript / TypeScript

```typescript
// (a) Reverse a string safely (handles emojis / surrogate pairs).
export function reverseString(s: string): string {
  return [...s].reverse().join("");
}

// (b) Check palindrome (case-insensitive, ignore non-alphanumerics).
export function isPalindrome(s: string): boolean {
  const cleaned = s.toLowerCase().replace(/[^a-z0-9]/g, "");
  let l = 0, r = cleaned.length - 1;
  while (l < r) if (cleaned[l++] !== cleaned[r--]) return false;
  return true;
}

// (c) Character frequency map — the foundation of anagram/substring problems.
export function charFrequency(s: string): Map<string, number> {
  const m = new Map<string, number>();
  for (const ch of s) m.set(ch, (m.get(ch) ?? 0) + 1);
  return m;
}

// (d) String builder pattern — avoid O(n^2) concatenation.
export function buildBigString(parts: string[]): string {
  return parts.join(""); // O(n) total, vs. += which is O(n^2)
}

// (e) Convert to array of code points (safe for emojis).
export function toCharArray(s: string): string[] {
  return [...s];  // NOT s.split("") — that breaks on surrogate pairs.
}

// (f) StringBuilder-like class for repeated appends (useful in tight loops).
export class StringBuilder {
  private parts: string[] = [];
  append(s: string): this { this.parts.push(s); return this; }
  toString(): string { return this.parts.join(""); }
}
```

## 6. Pros and Cons

**Pros**
- **First-class type in every language** — huge ecosystem of methods, regex, i18n, formatting.
- **Immutability = safety** — no one can mutate a string you handed out.
- **O(1) indexing and length.**

**Cons**
- **Immutability = allocation.** Building strings incrementally is O(n^2) if done wrong.
- **Unicode is easy to get wrong.** `.length` counts code units, not visible characters. `s[i]` may return half an emoji.
- **Comparison is O(n).** `"foo" === "bar"` walks characters (usually with early exit).
- **Regex is powerful but slow.** Complex patterns can be catastrophically slow (exponential backtracking) on crafted input.

## 7. Where it's used in the real world

- **URLs and query parsing** — every web request.
- **JSON parsing / serialization** — `JSON.parse` is a hand-tuned string state machine.
- **Templating** — React JSX, Handlebars, EJS all boil down to string manipulation.
- **Compilers / interpreters / linters** — tokenizers scan strings char by char.
- **Search engines** — inverted indexes are built from tokenized strings; ranking uses TF-IDF over strings.
- **DNA sequencing** — DNA is a 4-letter string (A, C, G, T) millions of characters long; bioinformatics = string algorithms.
- **Autocomplete / spell check** — [tries](../02-trees/06-tries.md) and edit-distance DP.
- **Log processing / observability** (Datadog, Splunk, ELK) — mass string ingestion and matching.

## 8. Common variations / related structures

- **Character arrays / mutable strings.** JavaScript has none built in; use `string[]` or `Uint8Array` if you need mutability.
- **Ropes** — tree of string fragments, used in text editors (VS Code, Neovim) so inserting a character in a huge file doesn't copy the whole file.
- [Tries](../02-trees/06-tries.md) — prefix trees for fast lookup of many strings.
- [Suffix arrays, KMP, Rabin-Karp, Aho-Corasick](../07-strings/01-string-algorithms.md) — advanced pattern matching.

## 9. Interview patterns this unlocks

- **Sliding window** on strings — longest substring without repeats, minimum window substring, permutation-in-string.
- **Two pointers** — palindrome check, reverse in-place (in char array), 3-sum-style variations.
- **Hash-map frequency** — anagrams, character counting.
- **DP on strings** — edit distance, longest common subsequence, palindromic substrings.
- **KMP / Rabin-Karp** — advanced pattern matching (covered in Part VIII).

## 10. Curated problems (10)

### 10.1 Valid Anagram — LeetCode 242 — Easy
Two strings are anagrams if they have the same characters with same counts.
**Approach:** count characters in one string, decrement while walking the second.
**Complexity:** O(n) time, O(1) space (alphabet size bounded).
```typescript
function isAnagram(s: string, t: string): boolean {
  if (s.length !== t.length) return false;
  const cnt = new Map<string, number>();
  for (const c of s) cnt.set(c, (cnt.get(c) ?? 0) + 1);
  for (const c of t) {
    if (!cnt.has(c)) return false;
    const v = cnt.get(c)! - 1;
    if (v === 0) cnt.delete(c); else cnt.set(c, v);
  }
  return cnt.size === 0;
}
```

### 10.2 Valid Palindrome — LeetCode 125 — Easy
Considering only alphanumeric characters, ignore case, check palindrome.
**Approach:** two pointers, skip non-alphanumerics.
**Complexity:** O(n) time, O(1) space.
```typescript
function isValidPalindrome(s: string): boolean {
  const isAlnum = (c: string) => /[a-z0-9]/i.test(c);
  s = s.toLowerCase();
  let l = 0, r = s.length - 1;
  while (l < r) {
    while (l < r && !isAlnum(s[l])) l++;
    while (l < r && !isAlnum(s[r])) r--;
    if (s[l++] !== s[r--]) return false;
  }
  return true;
}
```

### 10.3 Longest Substring Without Repeating Characters — LeetCode 3 — Medium
**Approach:** sliding window with a `Set` of chars in the window.
**Complexity:** O(n) time, O(min(n, alphabet)) space.
```typescript
function lengthOfLongestSubstring(s: string): number {
  const seen = new Set<string>();
  let l = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    while (seen.has(s[r])) seen.delete(s[l++]);
    seen.add(s[r]);
    if (r - l + 1 > best) best = r - l + 1;
  }
  return best;
}
```

### 10.4 Group Anagrams — LeetCode 49 — Medium
Group words that are anagrams of each other.
**Approach:** signature = sorted characters; group by signature.
**Complexity:** O(n * k log k) where k is max word length.
```typescript
function groupAnagrams(strs: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const s of strs) {
    const key = [...s].sort().join("");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(s);
  }
  return [...groups.values()];
}
```

### 10.5 Longest Palindromic Substring — LeetCode 5 — Medium
**Approach:** expand around each center (odd + even length centers).
**Complexity:** O(n^2) time, O(1) space. Manacher's algorithm makes it O(n) but is rarely required in interviews.
```typescript
function longestPalindrome(s: string): string {
  let start = 0, maxLen = 0;
  const expand = (l: number, r: number) => {
    while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++; }
    if (r - l - 1 > maxLen) { maxLen = r - l - 1; start = l + 1; }
  };
  for (let i = 0; i < s.length; i++) { expand(i, i); expand(i, i + 1); }
  return s.substring(start, start + maxLen);
}
```

### 10.6 String to Integer (atoi) — LeetCode 8 — Medium
Parse an integer from a string per specific rules.
**Approach:** trim, sign, digits, clamp to INT range.
**Complexity:** O(n).
```typescript
function myAtoi(s: string): number {
  const MIN = -(2 ** 31), MAX = 2 ** 31 - 1;
  let i = 0, sign = 1, res = 0;
  while (i < s.length && s[i] === " ") i++;
  if (s[i] === "+" || s[i] === "-") { sign = s[i] === "-" ? -1 : 1; i++; }
  while (i < s.length && s[i] >= "0" && s[i] <= "9") {
    res = res * 10 + Number(s[i]); i++;
  }
  res *= sign;
  return Math.max(MIN, Math.min(MAX, res));
}
```

### 10.7 Encode and Decode Strings — LeetCode 271 — Medium
Design encode/decode so that arbitrary strings survive a round-trip through a single string.
**Approach:** length-prefix — each part is `"<length>#<chars>"`.
**Complexity:** O(n).
```typescript
function encode(strs: string[]): string {
  return strs.map(s => `${s.length}#${s}`).join("");
}
function decode(s: string): string[] {
  const res: string[] = [];
  let i = 0;
  while (i < s.length) {
    const j = s.indexOf("#", i);
    const len = Number(s.slice(i, j));
    res.push(s.slice(j + 1, j + 1 + len));
    i = j + 1 + len;
  }
  return res;
}
```

### 10.8 Minimum Window Substring — LeetCode 76 — Hard
Smallest window of `s` that contains all chars of `t`.
**Approach:** sliding window + counts + a `need` counter that tracks how many required chars are still missing.
**Complexity:** O(n).
```typescript
function minWindow(s: string, t: string): string {
  if (t.length > s.length) return "";
  const need = new Map<string, number>();
  for (const c of t) need.set(c, (need.get(c) ?? 0) + 1);
  let missing = t.length, l = 0, best: [number, number] = [-1, -1];
  for (let r = 0; r < s.length; r++) {
    if ((need.get(s[r]) ?? 0) > 0) missing--;
    need.set(s[r], (need.get(s[r]) ?? 0) - 1);
    while (missing === 0) {
      if (best[0] === -1 || r - l < best[1] - best[0]) best = [l, r];
      need.set(s[l], (need.get(s[l]) ?? 0) + 1);
      if ((need.get(s[l]) ?? 0) > 0) missing++;
      l++;
    }
  }
  return best[0] === -1 ? "" : s.substring(best[0], best[1] + 1);
}
```

### 10.9 Reverse Words in a String — LeetCode 151 — Medium
"the sky is blue" -> "blue is sky the".
**Approach:** trim, split on whitespace, reverse, join.
**Complexity:** O(n).
```typescript
function reverseWords(s: string): string {
  return s.trim().split(/\s+/).reverse().join(" ");
}
```

### 10.10 Longest Common Prefix — LeetCode 14 — Easy
Longest common starting substring of a list of strings.
**Approach:** compare pairwise, or vertical scanning.
**Complexity:** O(total chars).
```typescript
function longestCommonPrefix(strs: string[]): string {
  if (!strs.length) return "";
  let prefix = strs[0];
  for (let i = 1; i < strs.length; i++) {
    while (!strs[i].startsWith(prefix)) prefix = prefix.slice(0, -1);
    if (!prefix) return "";
  }
  return prefix;
}
```

## 11. Quick-recall cheat sheet

- **Strings are immutable in JS/Java/Python.** Every "modification" allocates a new string.
- **Never build strings with `+=` in a loop** — O(n^2). Use `array.push` then `.join("")` — O(n).
- **Iteration: `for (const c of s)` or `[...s]` handles Unicode.** `s[i]` and `s.length` count UTF-16 units, not visible characters.
- **Character frequency map** is the go-to tool for anagram / substring problems.
- **Sliding window** solves the majority of medium string problems in O(n).
- **First questions to ask:** ASCII only, or full Unicode? Case-sensitive? Are spaces / punctuation part of the input? Empty string legal?
- **Complexity landmines:** `s.indexOf` is O(n * m) worst case; naive `s = s + ch` in a loop is O(n^2).
