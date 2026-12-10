# Tries — Prefix Trees for String Lookup

> **One-line summary:** A trie is a tree where each edge is labeled with a character. Following a path from the root spells a word. Perfect for prefix queries, autocomplete, spell-check, and dictionary lookups in O(word length) time.

## 1. What is it? (Plain English)

Imagine a map where every road is labeled with a single letter, and every place you can reach spells a word. To look up "cat", you walk c -> a -> t and check whether that node is marked "end of a word". To find all words starting with "ca", you walk c -> a and then explore everything below.

That's a **trie** (pronounced "try", or "tree" — both are used). Each node represents a prefix. Each edge adds one character to the prefix. A boolean flag on each node says "a real word ends here".

## 2. Why does it exist? (The problem it solves)

- **Prefix lookup in O(length of prefix)**, regardless of how many words are stored. A dictionary of 10 million words: `startsWith("cat")` takes 3 steps, not 10 million.
- **Sorted iteration for free** — walk the trie in alphabetical child order.
- **Common prefixes are shared** — dense dictionaries take dramatically less space than storing all strings separately.

Compare to alternatives:
- **Hash set** — O(1) exact lookup, but zero prefix support and no ordering.
- **BST of strings** — O(log n * len) per lookup.
- **Trie** — O(len) per lookup, plus O(children) to explore prefix descendants.

## 3. How it works (Intuition)

![Trie storing {cat, car, care, dog}](assets/diagrams/trie.svg)

Storing `{"cat", "car", "care", "dog"}`:

```
        (root)
        /    \
       c      d
       |      |
       a      o
      / \     |
     t   r    g   <- 'g' isEnd=true (dog)
     *   *
         |
         e
         *      <- 't', 'r', 'e' are all isEnd=true
```
`*` marks isEnd=true.

**Insert(word)** — walk char by char; create missing children; set isEnd on the last.
**Search(word)** — walk char by char; if any char is missing, return false; otherwise return isEnd of the last.
**StartsWith(prefix)** — walk char by char; return true if you didn't fall off.

Each node holds a map `children: char -> Node`. For a lowercase-only English trie you might use an array of 26. For arbitrary UTF-8, use a `Map<string, Node>`.

## 4. Core operations & complexity

Let `L` = length of word, `A` = alphabet size, `N` = number of words.

| Operation | Time | Space | Notes |
|---|---|---|---|
| insert | O(L) | O(L) | New nodes for uncached prefixes. |
| search (exact) | O(L) | O(1) | |
| startsWith | O(L) | O(1) | |
| delete | O(L) | O(1) | Optional cleanup of orphaned nodes. |
| enumerate all words with prefix | O(L + K * avg-len) | O(K) | K = words matching. |
| total space | O(sum of unique prefixes) | | Common prefixes shared, so often much less than sum-of-lengths. |

## 5. Implementation in JavaScript / TypeScript

```typescript
export class TrieNode {
  children = new Map<string, TrieNode>();
  isEnd = false;
}

export class Trie {
  root = new TrieNode();

  insert(word: string): void {
    let cur = this.root;
    for (const c of word) {
      if (!cur.children.has(c)) cur.children.set(c, new TrieNode());
      cur = cur.children.get(c)!;
    }
    cur.isEnd = true;
  }

  search(word: string): boolean {
    const node = this.walk(word);
    return !!node && node.isEnd;
  }

  startsWith(prefix: string): boolean {
    return this.walk(prefix) !== null;
  }

  private walk(s: string): TrieNode | null {
    let cur = this.root;
    for (const c of s) {
      const next = cur.children.get(c);
      if (!next) return null;
      cur = next;
    }
    return cur;
  }

  // All stored words that start with prefix. O(matches).
  wordsWithPrefix(prefix: string): string[] {
    const start = this.walk(prefix);
    if (!start) return [];
    const out: string[] = [];
    const dfs = (node: TrieNode, path: string) => {
      if (node.isEnd) out.push(path);
      for (const [c, child] of node.children) dfs(child, path + c);
    };
    dfs(start, prefix);
    return out;
  }
}
```

## 6. Pros and Cons

**Pros**
- **O(word length) lookup / insert regardless of dictionary size.**
- **Native prefix and startsWith queries.**
- **Sorted iteration** via child ordering.
- **Autocomplete, spell-check, IP routing prefix matches** — all natural fits.
- **Common prefixes shared** — often more space-efficient than storing all strings separately.

**Cons**
- **Memory-hungry for sparse alphabets.** A fixed 26-slot array per node balloons quickly if only a few children are used per node. Fix: use hash maps or compressed variants.
- **Worse cache behavior** than a straight hash table for exact-match workloads (many pointer hops).
- **Less useful for numeric or arbitrary keys** — hash tables win there.
- **Compressed variants (Radix / PATRICIA)** are trickier to implement.

## 7. Where it's used in the real world

- **Autocomplete / typeahead** — Gmail, Google Search, IDEs.
- **Spell checkers** — with tries + edit distance (BK-tree, Levenshtein automaton).
- **IP routing tables** — a *binary* trie / PATRICIA trie is used by Linux kernel's routing table for longest-prefix match on CIDR blocks.
- **Full-text search prefix queries** — some inverted-index implementations use tries per shard.
- **Genome sequence matching** — suffix tries and suffix trees for bioinformatics.
- **DNA / protein motif search.**
- **Word games** — Scrabble/Boggle solvers walk a trie of the dictionary.
- **PokerStars / online games** — hand-history filters.
- **IP allow/deny lists** in firewalls.

## 8. Common variations / related structures

- **Radix tree / PATRICIA trie** — compressed trie; edges labeled with strings instead of single chars. Uses much less memory.
- **Suffix trie / suffix tree** — trie of all suffixes of a string; O(n) construction (Ukkonen); solves substring problems in linear time.
- **Suffix array** — array of sorted suffix indices; usually preferred over suffix trees in practice.
- **Aho-Corasick automaton** — trie + failure links; multi-pattern search in O(text + total pattern length).
- **Ternary search tree** — trie compromise using BST at each node; good for large alphabets.
- **DAWG (Directed Acyclic Word Graph)** — trie with shared suffixes; used in Scrabble AI.

## 9. Interview patterns this unlocks

- **Word search on a grid + dictionary** — trie prunes as you DFS.
- **Autocomplete design questions.**
- **Longest common prefix** across many strings.
- **Word break / concatenated words.**
- **Replace words / stream of characters** — trie-based matching.

## 10. Curated problems (10)

### 10.1 Implement Trie (Prefix Tree) — LeetCode 208 — Medium
Covered by the class above.

### 10.2 Design Add and Search Word Data Structure — LeetCode 211 — Medium
Support `.` wildcard. DFS at wildcard positions.
```typescript
class WordDictionary {
  private root = new TrieNode();
  addWord(w: string): void { new Trie(); /* use the earlier class */ }
  search(w: string, node = this.root, i = 0): boolean {
    if (i === w.length) return node.isEnd;
    const c = w[i];
    if (c === ".") {
      for (const child of node.children.values())
        if (this.search(w, child, i + 1)) return true;
      return false;
    }
    const next = node.children.get(c);
    return next ? this.search(w, next, i + 1) : false;
  }
}
```

### 10.3 Word Search II — LeetCode 212 — Hard
Search a grid for many words. Build a trie of the wordlist; DFS from each cell, pruning by trie.
**Complexity:** O(cells * max_word_length).

### 10.4 Replace Words — LeetCode 648 — Medium
Given a dictionary of root words, replace every word in a sentence with its shortest root prefix.
Trie of roots; walk each word, stop at first isEnd.

### 10.5 Longest Word in Dictionary — LeetCode 720 — Easy
Word is valid if every prefix (of length 1..n-1) is also in the dictionary. Trie + BFS/DFS.

### 10.6 Design Search Autocomplete System — LeetCode 642 — Hard
Trie + frequency counts; return top-3 matches per prefix.

### 10.7 Stream of Characters — LeetCode 1032 — Hard
Build a trie of REVERSED words; for each incoming char, walk back through last N chars.

### 10.8 Concatenated Words — LeetCode 472 — Hard
Trie of all words + DP per word to detect if it's a concat of shorter words.

### 10.9 Prefix and Suffix Search — LeetCode 745 — Hard
Trick: insert every rotation `{suffix}#{word}` into a single trie.

### 10.10 Palindrome Pairs — LeetCode 336 — Hard
Reverse each word; trie lookup for palindrome-forming pairs. Notoriously fiddly; classic hard trie problem.

## 11. Quick-recall cheat sheet

- **Trie = tree keyed by character; each root-to-node path = a prefix.**
- **O(L) insert / search / startsWith** — independent of N.
- **isEnd flag** distinguishes stored words from mere prefixes.
- **Use a `Map<char, node>` for arbitrary alphabets, `Node[26]` for ASCII lowercase.**
- **Trie shines for autocomplete, spell-check, dictionary + grid, IP prefix matching.**
- **Radix / PATRICIA trie** = compressed trie; saves memory when many nodes have a single child.
- **Aho-Corasick** = trie + fail links for O(text + patterns) multi-pattern search.
- **When you see "prefix", "starts with", "autocomplete", "many words vs one text"** — think trie first.
