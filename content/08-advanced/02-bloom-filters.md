# Bloom Filters — Probabilistic Set Membership

> **One-line summary:** A bit array + K hash functions that answers "have I seen this?" in O(K) time and tiny memory — with a tunable false-positive rate but zero false negatives. Powers caching, deduplication, and "definitely not" checks in every large-scale system.

## 1. What is it? (Plain English)

You want to answer "is X in this set?" but the set is huge (billions of items) and you can't afford a hash table's memory.

A Bloom filter is a bit array of size m, plus K independent hash functions. To insert X: hash it K ways, set K bits. To query: hash the same K ways; if ANY bit is 0, X is definitely absent; if ALL K bits are 1, X is *probably* present.

- **No false negatives.** If Bloom says "not present", it's really not.
- **False positives.** Bloom can say "present" when it isn't — probability tunable via m and K.
- **No deletion.** (Counting variants fix this.)
- **Memory ~ 1 byte per element** for 1% false positive rate. Insane compression.

## 2. Why does it exist? (The problem it solves)

- **"Do I need to check the expensive database / disk?"** If Bloom says no, skip the whole trip.
- **Deduplication at scale** — "have I processed this URL / event before?".
- **Cache-miss shortcut** — CDNs check a Bloom filter before hitting origin.
- **Log-structured storage** — LSM trees (Cassandra, RocksDB) use per-SSTable Bloom filters to skip files that don't contain the key.
- **Malware / phishing URL blacklists** — Chrome ships a Bloom filter of ~1M bad URLs.

## 3. How it works (Intuition)

Bit array of size m (say 1000). K hash functions (say 3). Insert "cat":
```
hash1("cat") % 1000 = 172 -> set bit 172
hash2("cat") % 1000 = 431 -> set bit 431
hash3("cat") % 1000 = 852 -> set bit 852
```

Insert "dog":
```
hash1("dog") = 172   (collision!)
hash2("dog") = 100
hash3("dog") = 852   (collision!)
```

Query "cat": all 3 bits set -> "probably present" (correct).
Query "elephant": if any of its 3 bits are 0, "not present" (definite).
Query "fish": if by unlucky coincidence all 3 bits happen to be set (from other insertions), "probably present" (false positive).

### Tuning m and K

For n items and desired false positive rate p:
- `m = -n * ln(p) / (ln(2))^2` — bits needed.
- `K = m/n * ln(2)` — optimal number of hash functions.

For 1B items with 1% FPR: m ~= 9.6B bits (1.2 GB), K ~= 7.

## 4. Core operations & complexity

| Op | Time | Space | Notes |
|---|---|---|---|
| Insert | O(K) | O(1) per op | Sets K bits. |
| Query | O(K) | O(1) | Checks K bits. |
| Space total | m bits | | ~1-2 bytes per element for 1% FPR. |
| False positive rate | ~= (1 - e^(-Kn/m))^K | | Configurable via m and K. |
| False negative rate | 0 | | Never. |
| Deletion | not supported | | Use Counting Bloom. |

## 5. Implementation in JavaScript / TypeScript

```typescript
export class BloomFilter {
  private bits: Uint8Array;
  private m: number;
  private k: number;

  constructor(expectedN: number, falsePositiveRate: number) {
    this.m = Math.ceil(-expectedN * Math.log(falsePositiveRate) / Math.LN2 ** 2);
    this.k = Math.max(1, Math.round((this.m / expectedN) * Math.LN2));
    this.bits = new Uint8Array(Math.ceil(this.m / 8));
  }

  add(value: string): void {
    for (let i = 0; i < this.k; i++) {
      const idx = this.hash(value, i) % this.m;
      this.bits[idx >> 3] |= 1 << (idx & 7);
    }
  }

  has(value: string): boolean {
    for (let i = 0; i < this.k; i++) {
      const idx = this.hash(value, i) % this.m;
      if (!(this.bits[idx >> 3] & (1 << (idx & 7)))) return false;
    }
    return true;
  }

  // Double hashing: derive K hashes from 2 base hashes.
  private hash(s: string, seed: number): number {
    let h = 2166136261 ^ seed; // FNV-1a variant
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  }
}
```

## 6. Pros and Cons

**Pros**
- **Extremely space-efficient.** ~1 byte per element at 1% FPR.
- **O(K) time** — hundreds of thousands of ops per second even in JS.
- **No false negatives** — the "definitely not" answer is real.
- **Foundation of every large-scale caching / storage system.**

**Cons**
- **False positives.** Application must tolerate them (usually easy — just check the real source on positive).
- **Can't delete.** Once a bit is 1, you don't know how many keys set it.
- **Can't enumerate contents.** Only membership tests.
- **Requires good, independent hash functions** — cryptographic overkill; FNV, MurmurHash, or double hashing suffice.

## 7. Where it's used in the real world

- **Cassandra, HBase, RocksDB, LevelDB** — per-SSTable Bloom filter to skip disk reads on missing keys.
- **Google's Chrome** — Safe Browsing filter of malicious URLs (~1M entries) shipped as a Bloom filter.
- **BigTable, HBase** — Bloom filters on row keys.
- **Ethereum** — every block header contains a Bloom filter of log topics for fast log filtering.
- **CDN cache checks** — Cloudflare, Fastly use Bloom filters to identify definitely-not-in-cache requests.
- **Apache Spark** — Bloom filter joins reduce shuffle sizes.
- **Bitcoin SPV wallets** — clients send Bloom filters to servers to receive only relevant transactions.
- **Squid proxy cache-digests** — Bloom filters exchanged between peers.
- **Anti-spam services** — Akismet-style pre-filtering.

## 8. Common variations / related structures

- **Counting Bloom filter** — each slot is a small counter, supports delete but uses more space.
- **Scalable / dynamic Bloom filter** — grows as inserts arrive.
- **Partitioned Bloom filter** — K sub-arrays; can be more cache-friendly.
- **Cuckoo filter** — better space efficiency, supports deletion, harder to implement.
- **HyperLogLog** — probabilistic COUNT-distinct (not membership). ~1.5 KB counts a billion distinct items with ~2% error.
- **Count-Min Sketch** — probabilistic frequency counts.
- **MinHash** — probabilistic Jaccard similarity.

## 9. Interview patterns this unlocks

Bloom filters show up in **system-design interviews**, not in coding rounds. Cases where they help:
- "Design a URL shortener" — is this short-code taken? Bloom filter avoids DB round-trips on collisions.
- "Design a web crawler" — have I seen this URL?
- "Design a distributed cache" — is this key possibly on this shard?
- "Design a fraud detection system" — pre-filter with Bloom filter before expensive rule engine.

## 10. Curated problems (3)

Coding problems on Bloom filters are rare; they're more of a system-design tool.

### 10.1 Design a Web Crawler (system design)
Discuss using a Bloom filter to dedupe URLs across a distributed crawl.

### 10.2 Cache Front for a Slow Database (system design)
Bloom filter to short-circuit lookups for keys guaranteed not to be in the DB.

### 10.3 Implement HashSet with False Positives Allowed (coding)
Direct implementation of BloomFilter class above.

## 11. Quick-recall cheat sheet

- **Bit array + K hash functions.**
- **O(K) insert and query.**
- **No false negatives; tunable false positive rate.**
- **No deletion** (use Counting Bloom filter if needed).
- **Space: ~1 byte per element for 1% FPR.**
- **Optimal K = (m/n) * ln(2).**
- **Real-world uses:** LSM-tree SSTable filters, Chrome Safe Browsing, Cassandra/HBase, Bitcoin SPV, CDN caches.
- **Interview flag:** system-design questions with "is this thing in our huge set?" and "avoid expensive check when possible" — Bloom filter.
