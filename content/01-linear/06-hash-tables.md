# Hash Tables — Constant-Time Lookup by Key

> **One-line summary:** A hash table turns a key (any value) into an array index using a hash function, giving O(1) average-case insert, lookup, and delete. It is arguably the single most important data structure ever invented.

## 1. What is it? (Plain English)

Imagine a filing cabinet with 1000 drawers, and a magic formula that turns any name into a drawer number. Store the file for "Yuvaraj" in drawer `hash("Yuvaraj") = 372`. When you need it later, run the formula again, go straight to drawer 372, pull the file. No searching.

That's a hash table. Two ingredients:
1. **A hash function** — deterministic, turns a key of any shape into an integer.
2. **An array of buckets** — one per possible index. The bucket at index `hash(key) % array.length` holds the value(s) for that key.

When two different keys land in the same bucket (a **collision**), the table needs a strategy — usually a small list inside the bucket (**separate chaining**) or probing to another bucket (**open addressing**).

In JavaScript you get two ready-made hash tables:
- **`Object`** — legacy; keys coerced to strings.
- **`Map`** — modern; keys of any type; preserves insertion order; slightly faster for large data.
- **`Set`** — hash table of just keys, no values.

## 2. Why does it exist? (The problem it solves)

Searching a sorted array is O(log n). Searching an unsorted array is O(n). Searching a balanced BST is O(log n). Hash tables give you **O(1) average case** — regardless of how much data is in the table. Doubling the data doesn't slow lookups. That property is why every language has one, every database has one, and every serious system uses them for caching, indexing, deduplication, and counting.

Without a hash table, you'd solve every "have I seen this before?" problem in O(n) with linear scans.

## 3. How it works (Intuition)

**Layout with separate chaining:**

```
Array of buckets (size 8):
[0] -> null
[1] -> ("Alice", 90) -> ("Zeus", 30) -> null   // both hashed to bucket 1 (collision)
[2] -> null
[3] -> ("Bob", 85) -> null
[4] -> null
[5] -> ("Carol", 92) -> null
[6] -> null
[7] -> null
```

**Insert("Alice", 90)**:
1. Compute `h = hash("Alice") % 8 = 1`.
2. Walk bucket 1; if "Alice" exists, update; else append.

**Lookup("Alice")**:
1. Compute `h = hash("Alice") % 8 = 1`.
2. Walk bucket 1 until you find "Alice" or hit null.

**Load factor** = `entries / buckets`. When this exceeds ~0.75, the table **rehashes**: allocates a bigger array (usually double) and re-inserts every entry with the new modulus. That one insertion is O(n), but because doublings get rarer as the table grows, the *amortized* cost stays O(1).

**Two collision strategies:**
- **Separate chaining** (as above) — each bucket is a linked list or small array. Simple, robust.
- **Open addressing** (linear probing, quadratic probing, double hashing) — put the collided item in the next empty bucket. More cache-friendly, but tricky to delete correctly.

**Bad hash function = catastrophe.** If all keys hash to the same bucket, lookups become O(n). Real-world attacks (algorithmic complexity attacks) have exploited this — attackers submit crafted keys to force worst-case behavior, DoS-ing servers. Modern hash tables randomize their hash function per instance to defeat this.

## 4. Core operations & complexity

| Operation | Average | Worst | Space | Notes |
|---|---|---|---|---|
| insert | O(1) | O(n) | O(1) | Worst case if all keys collide. |
| lookup | O(1) | O(n) | O(1) | |
| delete | O(1) | O(n) | O(1) | |
| iterate | O(n + buckets) | O(n + buckets) | O(1) | JS `Map` preserves insertion order. |
| resize / rehash | O(n) | O(n) | O(n) | Amortized into O(1) per op. |

## 5. Implementation in JavaScript / TypeScript

```typescript
// A basic hash table with separate chaining.
export class HashTable<K, V> {
  private buckets: Array<Array<[K, V]>>;
  private _size = 0;
  private static readonly INITIAL_CAP = 8;
  private static readonly MAX_LOAD_FACTOR = 0.75;

  constructor() {
    this.buckets = Array.from({ length: HashTable.INITIAL_CAP }, () => []);
  }

  get size(): number { return this._size; }

  set(key: K, value: V): void {
    const bucket = this.bucketFor(key);
    for (const entry of bucket) {
      if (entry[0] === key) { entry[1] = value; return; }
    }
    bucket.push([key, value]);
    this._size++;
    if (this._size / this.buckets.length > HashTable.MAX_LOAD_FACTOR) this.rehash();
  }

  get(key: K): V | undefined {
    for (const entry of this.bucketFor(key))
      if (entry[0] === key) return entry[1];
    return undefined;
  }

  delete(key: K): boolean {
    const bucket = this.bucketFor(key);
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i][0] === key) {
        bucket.splice(i, 1);
        this._size--;
        return true;
      }
    }
    return false;
  }

  private bucketFor(key: K): Array<[K, V]> {
    return this.buckets[this.hash(key) % this.buckets.length];
  }

  private hash(key: K): number {
    // Simple string hash — fine for demo. Real impls (FNV, MurmurHash, SipHash) do much better.
    const s = String(key);
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return h >>> 0; // unsigned
  }

  private rehash(): void {
    const old = this.buckets;
    this.buckets = Array.from({ length: old.length * 2 }, () => []);
    this._size = 0;
    for (const bucket of old) for (const [k, v] of bucket) this.set(k, v);
  }
}
```

In production JS code you rarely write your own — just use `Map`:
```typescript
const m = new Map<string, number>();
m.set("Alice", 90);
m.get("Alice");        // 90
m.has("Alice");        // true
m.delete("Alice");
for (const [k, v] of m) { /* insertion order */ }
```

## 6. Pros and Cons

**Pros**
- **O(1) average** for all core operations. The only DS that is faster than O(log n) for keyed lookup.
- **Any hashable key type** — strings, numbers, objects (by identity in JS `Map`).
- **The workhorse of caching, indexing, deduplication, counting.**

**Cons**
- **No ordering** (JS `Map` preserves insertion order, but not sorted key order). For sorted keys use a [tree](../02-trees/02-bst.md).
- **Worst case O(n)** with bad hash / adversarial input.
- **Rehashing pauses.** A single insert can trigger an O(n) rehash. Usually invisible; occasionally noticeable in latency-sensitive systems.
- **Memory overhead** — buckets, chain pointers, empty slots. Typically 2–4x the raw data size.
- **Not cache-friendly** for iteration compared to arrays.

## 7. Where it's used in the real world

- **JavaScript objects and V8's hidden classes** — internally a specialized hash table.
- **Databases** — `SELECT` with an equality condition on an indexed column uses either a hash index or B-Tree; joins often use hash joins.
- **Caches** — Redis (KV store), Memcached — hash tables end-to-end.
- **DNS resolvers** — cache of name -> IP.
- **Compilers** — symbol tables (variable name -> type/location).
- **Blockchains** — Merkle trees are trees of hashes; every transaction lookup uses hashing.
- **Password storage** (bcrypt, Argon2) — cryptographic hashing (different discipline but related idea).
- **Git object store** — every commit, tree, blob is stored keyed by its SHA-1 hash.
- **Deduplication systems** — file-content hashing (rsync, IPFS, Dropbox delta sync).
- **Load balancers** — consistent hashing to route requests to servers.

## 8. Common variations / related structures

- **Set** — hash table of just keys (no values).
- **Multimap** — hash table where each key maps to a list of values.
- **Concurrent hash map** — Java's `ConcurrentHashMap`, Go's `sync.Map`. Locking or lock-free.
- **Consistent hashing** — advanced trick for distributing keys across many servers with minimal reshuffling on add/remove. Powers Cassandra, DynamoDB, Riak.
- **Cuckoo hashing** — two hash functions per key; guarantees O(1) worst-case lookup.
- **Bloom filter** — probabilistic set; O(1) membership test with a small false-positive rate (see [Bloom Filters](../08-advanced/02-bloom-filters.md)).
- [BST / balanced trees](../02-trees/04-balanced-trees.md) — the sorted-key alternative to hash tables.

## 9. Interview patterns this unlocks

- **Frequency counting** — anagrams, majority element, top-k, "first non-repeating".
- **Two-sum / three-sum family** — hash for O(1) complement lookup.
- **Set membership / deduplication** — "does this exist in my seen-set?"
- **Grouping** — `Map<signature, list>` for group-anagrams, word-pattern problems.
- **Caching / memoization** — DP with `Map<argsKey, result>`.

## 10. Curated problems (10)

### 10.1 Two Sum — LeetCode 1 — Easy
Covered in [Arrays](./01-arrays.md#101-two-sum-leetcode-1-easy). The canonical hash-table problem.

### 10.2 Contains Duplicate — LeetCode 217 — Easy
```typescript
function containsDuplicate(nums: number[]): boolean {
  const seen = new Set<number>();
  for (const n of nums) { if (seen.has(n)) return true; seen.add(n); }
  return false;
}
```

### 10.3 Valid Anagram — LeetCode 242 — Easy
Frequency map (see [Strings](./02-strings.md)).

### 10.4 Group Anagrams — LeetCode 49 — Medium
Hash by sorted-character signature.

### 10.5 Longest Consecutive Sequence — LeetCode 128 — Medium
Given unsorted nums, longest run of consecutive integers, in O(n).
**Approach:** put all into a set; for each `n` where `n - 1` is NOT in set, walk forward counting.
**Complexity:** O(n).
```typescript
function longestConsecutive(nums: number[]): number {
  const set = new Set(nums);
  let best = 0;
  for (const n of set) {
    if (!set.has(n - 1)) {
      let cur = n, len = 1;
      while (set.has(cur + 1)) { cur++; len++; }
      if (len > best) best = len;
    }
  }
  return best;
}
```

### 10.6 Subarray Sum Equals K — LeetCode 560 — Medium
Number of contiguous subarrays summing to k.
**Approach:** prefix sum + hash map of prefix sums seen.
**Complexity:** O(n).
```typescript
function subarraySum(nums: number[], k: number): number {
  const count = new Map<number, number>([[0, 1]]);
  let sum = 0, res = 0;
  for (const n of nums) {
    sum += n;
    res += count.get(sum - k) ?? 0;
    count.set(sum, (count.get(sum) ?? 0) + 1);
  }
  return res;
}
```

### 10.7 Top K Frequent Elements — LeetCode 347 — Medium
**Approach:** count frequencies, then bucket sort or heap by count.
**Complexity:** O(n) via bucket sort.

### 10.8 4Sum II — LeetCode 454 — Medium
Given four arrays, count tuples `(i,j,k,l)` with `A[i]+B[j]+C[k]+D[l]=0`.
**Approach:** hash all `A+B` sums; for each `C+D`, look up complement.
**Complexity:** O(n^2).

### 10.9 Design HashMap — LeetCode 706 — Easy
Covered above under implementation.

### 10.10 LRU Cache — LeetCode 146 — Medium
Hash map + doubly linked list. O(1) get and put.
Covered fully in [LRU/LFU Caches](../08-advanced/03-lru-lfu-caches.md).

## 11. Quick-recall cheat sheet

- **O(1) average insert/lookup/delete.** Worst O(n) with adversarial input or a bad hash function.
- **In JavaScript, use `Map` and `Set` — not plain `Object`** (Map is faster, preserves order, supports any key type).
- **Load factor > ~0.75 triggers rehash** — amortized O(1), but a single insert can be O(n).
- **Not sorted** — need sorted-order? Use a [BST](../02-trees/02-bst.md) or a sorted collection.
- **First reach on any problem asking "have I seen this?" / "how many times?"** — hash set / hash map.
- **Prefix-sum + hash map** is a super-power combo for subarray-sum problems.
- **Frequency counting** is the single most-tested pattern in easy/medium string and array problems.
