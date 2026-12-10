# Advanced String Algorithms — KMP, Rabin-Karp, Z, Suffix Arrays, Aho-Corasick

> **One-line summary:** When naive substring search hits O(n*m) walls, these five algorithms bring it down to O(n + m). KMP for one pattern; Rabin-Karp for hashed matching; Z for suffix comparisons; suffix arrays for many-query workloads; Aho-Corasick for many patterns at once.

## 1. What is it? (Plain English)

**Substring search** — given text `T` and pattern `P`, does `P` appear in `T`? Where?

Naive approach: at every position `i` in `T`, try matching `P` character by character. Worst case O(n * m) (think `T = "aaaa...a"`, `P = "aaa...ab"`). For n = m = 10^6, that's 10^12 operations — infeasible.

Five algorithms fix this:

- **KMP (Knuth-Morris-Pratt)** — precompute a "failure function" that tells you how far to skip after a mismatch. O(n + m).
- **Rabin-Karp** — hash pattern; slide a rolling hash across text; verify only on hash match. O(n + m) expected.
- **Z-algorithm** — compute for every position the length of the substring matching a prefix. O(n + m).
- **Suffix array / suffix tree** — precompute sorted list of all suffixes; answer many pattern queries in O(m log n). O(n log n) or O(n) construction.
- **Aho-Corasick** — build a trie + failure links to match many patterns simultaneously in O(text + total pattern length + matches).

## 2. Why does it exist? (The problem it solves)

- **Search / grep / IDE find-in-files** — millions of characters, one pattern.
- **DNA / protein matching** — billion-character strings.
- **Plagiarism / duplicate detection** — many patterns vs many texts.
- **Intrusion detection** (Snort) — thousands of attack signatures matched against streaming packets.
- **Autocomplete / spam filters** — many phrases at once.
- **Suffix-based queries** — bioinformatics, full-text search.

## 3. How each works (Intuition)

### KMP

**Failure function `pi[i]`** = length of the longest proper prefix of `P[0..i]` that is also a suffix. Precomputes in O(m). Then when matching against T, on a mismatch after `pi[i]` matches, you slide the pattern forward by `i - pi[i]` positions — no need to re-check characters you already matched.

Time: O(n + m). Space: O(m).

### Rabin-Karp

Compute a hash of the pattern. Slide across the text maintaining a **rolling hash** — remove leftmost char, add new right char in O(1). Compare hashes; on match, verify with a full string compare (to catch hash collisions).

Time: O(n + m) expected. Handy for multiple patterns (hash them all) and for 2D pattern matching.

### Z-algorithm

For string `S`, `Z[i]` = length of the longest substring starting at `i` that matches a prefix of `S`. Compute in O(n) via a two-pointer trick. Substring search: build `S = P + "$" + T`, compute Z, find positions `i > m+1` where `Z[i] = m`.

### Suffix array

Sorted array of starting indices of all suffixes of `T`. Once built, any pattern query is a binary search in O(m log n). Construction: O(n log^2 n) with sorting or O(n) with clever algorithms (SA-IS).

### Aho-Corasick

Build a trie of all patterns. Add "failure links" pointing to the longest proper suffix that is also a prefix of some pattern. Walk `T` once, following forward edges (matching) or failure links (mismatches). Every time a state is a pattern-end, record a match.

Time: O(|T| + total pattern length + number of matches).

## 4. Core operations & complexity

| Algorithm | Preprocess | Query | Space | Best For |
|---|---|---|---|---|
| Naive | O(1) | O(n * m) | O(1) | Tiny inputs. |
| KMP | O(m) | O(n) | O(m) | Single pattern, one-shot search. |
| Rabin-Karp | O(m) | O(n + m) expected | O(1) | Multiple patterns, 2D matching. |
| Z-algorithm | O(m + n) | | O(n + m) | Prefix-based problems. |
| Suffix array | O(n) or O(n log n) | O(m log n) | O(n) | Many pattern queries on a fixed text. |
| Aho-Corasick | O(total pattern length) | O(|T|) | O(total pattern length) | Many patterns at once. |

## 5. Implementation in JavaScript / TypeScript

### KMP

```typescript
export function kmp(text: string, pattern: string): number[] {
  const m = pattern.length;
  const pi = new Array(m).fill(0);
  for (let i = 1, k = 0; i < m; i++) {
    while (k > 0 && pattern[i] !== pattern[k]) k = pi[k - 1];
    if (pattern[i] === pattern[k]) k++;
    pi[i] = k;
  }
  const matches: number[] = [];
  for (let i = 0, k = 0; i < text.length; i++) {
    while (k > 0 && text[i] !== pattern[k]) k = pi[k - 1];
    if (text[i] === pattern[k]) k++;
    if (k === m) { matches.push(i - m + 1); k = pi[m - 1]; }
  }
  return matches;
}
```

### Rabin-Karp (rolling hash)

```typescript
export function rabinKarp(text: string, pattern: string): number[] {
  const BASE = 257, MOD = 1_000_000_007;
  const m = pattern.length, n = text.length;
  if (m > n) return [];
  let patHash = 0, txtHash = 0, power = 1;
  for (let i = 0; i < m; i++) {
    patHash = (patHash * BASE + pattern.charCodeAt(i)) % MOD;
    txtHash = (txtHash * BASE + text.charCodeAt(i)) % MOD;
    if (i > 0) power = (power * BASE) % MOD;
  }
  const matches: number[] = [];
  for (let i = 0; i <= n - m; i++) {
    if (patHash === txtHash && text.substring(i, i + m) === pattern) matches.push(i);
    if (i + m < n) {
      txtHash = ((txtHash - text.charCodeAt(i) * power % MOD + MOD * MOD) * BASE + text.charCodeAt(i + m)) % MOD;
    }
  }
  return matches;
}
```

### Z-algorithm

```typescript
export function zFunction(s: string): number[] {
  const n = s.length, z = new Array(n).fill(0);
  let l = 0, r = 0;
  for (let i = 1; i < n; i++) {
    if (i < r) z[i] = Math.min(r - i, z[i - l]);
    while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++;
    if (i + z[i] > r) { l = i; r = i + z[i]; }
  }
  return z;
}
```

### Aho-Corasick (sketch)

Full implementation is ~100 lines. Sketch:

```typescript
// 1. Build trie of patterns.
// 2. BFS from root to compute failure link of every node:
//    fail[node] = longest proper suffix that's also a prefix of some pattern.
// 3. Merge "output" sets — if a node's fail-chain has a pattern end, this node has that match too.
// 4. To search text: walk trie forward on each char; on mismatch follow fail; on match, output.
```

## 6. Pros and Cons

**KMP**: fastest single-pattern; slightly tricky pi function.
**Rabin-Karp**: easiest for multi-pattern; hash collisions require verification.
**Z**: simplest to implement; slightly less common in interviews.
**Suffix array**: heaviest to build; unbeatable for many queries on a fixed text.
**Aho-Corasick**: complex but essential for many-pattern workloads.

## 7. Where it's used in the real world

- **grep and ripgrep** — Boyer-Moore, memchr-based fast scan; sometimes KMP for anchored patterns.
- **`String.indexOf` in V8** — uses a variant of Boyer-Moore-Horspool for long patterns.
- **Snort intrusion detection** — Aho-Corasick for signature matching.
- **Antivirus signature scanning** — Aho-Corasick over binary streams.
- **DNA sequence alignment (BLAST, BWA, Bowtie)** — suffix arrays, FM-index, KMP-family.
- **Elasticsearch / Solr full-text search** — inverted indexes + suffix arrays for prefix / substring queries.
- **URL routing frameworks** — trie / Aho-Corasick for matching many route patterns.
- **Spam / phishing filters** — Aho-Corasick over blacklists.
- **Rsync's delta transfer** — rolling hash (a la Rabin-Karp) to identify unchanged blocks.

## 8. Common variations / related topics

- **Boyer-Moore, Boyer-Moore-Horspool** — often outperforms KMP in practice due to bad-character skipping.
- **Suffix tree** — richer than suffix array; supports more queries, harder to build.
- **FM-index / BWT** — space-efficient full-text index used in bioinformatics.
- **Levenshtein automata** — fuzzy matching with edit distance.
- **Longest common substring, longest palindromic substring** — often solved with suffix arrays or Z-algorithm.
- [Tries](../02-trees/06-tries.md) — closely related; Aho-Corasick is a trie + fail links.

## 9. Interview patterns this unlocks

These algorithms appear rarely in product interviews — mostly at Google, competitive programming shops, or system-design questions about search engines. When they do appear:
- **KMP / Z**: "find all occurrences of P in T".
- **Rabin-Karp**: "duplicate substring", "longest repeated substring".
- **Suffix array**: "longest common substring", "distinct substrings count".
- **Aho-Corasick**: "given many words and one text, count occurrences".

## 10. Curated problems (7)

### 10.1 Implement strStr / KMP — LeetCode 28 — Easy
Substring search — implement it "properly" with KMP.

### 10.2 Longest Happy Prefix — LeetCode 1392 — Hard
Longest proper prefix that's also a suffix — literally `pi[n-1]` from KMP.

### 10.3 Shortest Palindrome — LeetCode 214 — Hard
KMP failure function on `s + "#" + reverse(s)`.

### 10.4 Repeated String Match — LeetCode 686 — Medium
Uses KMP or rolling hash.

### 10.5 Find All Anagrams / Permutation in String — LeetCode 438/567 — Medium
Fixed-window Rabin-Karp variant (with sorted-char signature).

### 10.6 Longest Duplicate Substring — LeetCode 1044 — Hard
Binary search on length + Rabin-Karp membership test.

### 10.7 Stream of Characters — LeetCode 1032 — Hard
Aho-Corasick / reversed trie.

## 11. Quick-recall cheat sheet

- **Naive search: O(n * m).** Any of these algorithms: O(n + m).
- **KMP** = failure function `pi[i]` = longest proper prefix that's also a suffix.
- **Rabin-Karp** = rolling hash + verify.
- **Z-algorithm** = for each i, longest substring starting at i matching a prefix.
- **Suffix array** = sorted suffix indices; O(m log n) per query.
- **Aho-Corasick** = trie + failure links; O(|T| + matches) for many patterns at once.
- **In practice, native `String.indexOf` is fast (Boyer-Moore variants).** Only write KMP/RK if you need multi-pattern, streaming, or 2D matching — or if the interviewer asks.
- **Rare in product interviews; common in Google-level, competitive, and bioinformatics.**
