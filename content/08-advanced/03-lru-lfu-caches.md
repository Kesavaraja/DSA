# LRU & LFU Caches — Constant-Time Get/Put with Eviction

> **One-line summary:** Two eviction policies that keep the most-relevant entries in a fixed-size cache. LRU evicts the least-recently-used; LFU evicts the least-frequently-used. Both are implementable in O(1) per op with careful data-structure composition.

## 1. What is it? (Plain English)

You have a cache with capacity C. You want:
- **`get(key)`** — return the value if present (and mark it "just used").
- **`put(key, value)`** — insert; if over capacity, evict something.

The eviction policy decides what to throw out:
- **LRU (Least Recently Used):** evict whichever key was accessed longest ago.
- **LFU (Least Frequently Used):** evict whichever key has the smallest access count (break ties with LRU).

Both are classic system-design questions and popular hard-coding problems.

## 2. Why do they exist? (The problem they solve)

Caches sit in front of slow storage (DB, disk, network). A well-tuned cache dramatically improves throughput. But cache memory is finite — you must evict. LRU and LFU are the two dominant policies because they approximate "keep what will be reused" well for typical access patterns.

Real systems:
- **CPU L1/L2/L3 caches** — hardware LRU or pseudo-LRU.
- **Web browsers' HTTP cache.**
- **Redis** — `maxmemory-policy` supports `allkeys-lru`, `allkeys-lfu`, etc.
- **Memcached, Guava Cache, Caffeine.**
- **Database buffer pools.**
- **CDNs.**

## 3. How they work (Intuition)

### LRU — hash map + doubly linked list

- **Doubly linked list** stores nodes in access order — most-recent at head, least-recent at tail.
- **Hash map** maps key -> node for O(1) lookup.

Operations:
- **get(key):** hash-map lookup; if present, move node to head; return value.
- **put(key, value):** if present, update + move to head. If absent, create node at head; if over capacity, remove tail and delete from hash map.

Every operation involves at most a hash-map lookup and a couple of linked-list pointer swaps: O(1).

### LFU — hash map + hash map of doubly linked lists

- **Key -> node** hash map.
- **Freq -> doubly linked list of keys with that freq** — bucket by frequency.
- **min-freq counter** — tracks the smallest current frequency.

Operations:
- **get(key):** promote the key's frequency by 1 (move to the next freq's list).
- **put(key, value):** if present, update + promote. If absent, evict the tail of the min-freq list, insert new key with freq 1.

All O(1) — no heap needed.

## 4. Core operations & complexity

| Op | LRU | LFU |
|---|---|---|
| get | O(1) | O(1) |
| put | O(1) | O(1) |
| Space | O(capacity) | O(capacity) |

## 5. Implementation in JavaScript / TypeScript

### LRU Cache

```typescript
class DNode<K, V> {
  constructor(
    public key: K, public value: V,
    public prev: DNode<K, V> | null = null,
    public next: DNode<K, V> | null = null,
  ) {}
}

export class LRUCache<K, V> {
  private map = new Map<K, DNode<K, V>>();
  private head = new DNode<K, V>(null as any, null as any);   // sentinel
  private tail = new DNode<K, V>(null as any, null as any);   // sentinel

  constructor(private capacity: number) {
    this.head.next = this.tail; this.tail.prev = this.head;
  }

  get(key: K): V | undefined {
    const node = this.map.get(key);
    if (!node) return undefined;
    this.remove(node);
    this.addFirst(node);
    return node.value;
  }

  put(key: K, value: V): void {
    let node = this.map.get(key);
    if (node) {
      node.value = value;
      this.remove(node); this.addFirst(node);
      return;
    }
    node = new DNode(key, value);
    this.map.set(key, node);
    this.addFirst(node);
    if (this.map.size > this.capacity) {
      const evict = this.tail.prev!;
      this.remove(evict);
      this.map.delete(evict.key);
    }
  }

  private addFirst(node: DNode<K, V>): void {
    node.prev = this.head;
    node.next = this.head.next;
    this.head.next!.prev = node;
    this.head.next = node;
  }

  private remove(node: DNode<K, V>): void {
    node.prev!.next = node.next;
    node.next!.prev = node.prev;
  }
}
```

### LFU Cache (sketch)

The LFU implementation is ~80 lines. Structure:

```typescript
class LFUCache<K, V> {
  private keyToVal = new Map<K, V>();
  private keyToFreq = new Map<K, number>();
  private freqToKeys = new Map<number, LinkedHashSet<K>>();  // bucket per frequency
  private minFreq = 0;
  constructor(private capacity: number) {}
  // get: promote freq; put: evict min-freq LRU, insert with freq 1
}
```

Full implementation: `LinkedHashSet` in JS = `Set` (which preserves insertion order). Move a key by delete+add.

## 6. Pros and Cons

**LRU:**
- Pros: simple to reason about; fast; ubiquitous.
- Cons: adversarial pattern (e.g., sequential scans larger than cache) evicts hot data.

**LFU:**
- Pros: better for workloads where some items are much more popular than others.
- Cons: more complex; "cold" popular items can get stuck once evicted; usually mitigated by "aging" strategies.

## 7. Where it's used in the real world

- **CPUs' L1/L2/L3 caches** — pseudo-LRU (real LRU too expensive in hardware).
- **Web browsers' HTTP cache** — LRU-ish with byte quotas.
- **Redis** — configurable via `maxmemory-policy`.
- **Memcached** — LRU by slab class.
- **Guava, Caffeine (Java)** — window-tiny-LFU (a hybrid), state of the art.
- **PostgreSQL / InnoDB buffer pools** — clock-sweep (approximation of LRU) or LRU-K.
- **CDN edge servers** — Cloudflare, Fastly, Akamai — various LRU/LFU hybrids.
- **Operating systems' page-replacement** — Linux uses two LRU lists (active/inactive).

## 8. Common variations / related structures

- **LRU-K** — evicts based on the Kth most recent access; smoother than LRU-1.
- **2Q, ARC, Clock, LIRS** — advanced replacement policies.
- **Window-TinyLFU** (Caffeine's default) — hybrid; best hit ratio in benchmarks.
- **W-TinyLFU** uses a probabilistic frequency sketch — Count-Min Sketch inside the eviction logic.
- **Segmented LRU** — splits into hot / cold halves.
- **TTL-based expiration** — orthogonal to LRU/LFU; often combined.

## 9. Interview patterns this unlocks

- LRU Cache design is one of the most-asked hard problems at every top company.
- LFU Cache is a step harder — the freq-bucket trick is what interviewers want to see.
- Understanding these unlocks system-design questions about caching layers, hot-key handling, and eviction strategies.

## 10. Curated problems (5)

### 10.1 LRU Cache — LeetCode 146 — Medium
Direct implementation above.

### 10.2 LFU Cache — LeetCode 460 — Hard
Direct implementation via the freq-bucket approach.

### 10.3 Design In-Memory File System — LeetCode 588 — Hard
Uses a trie + LRU-style eviction if size-bounded.

### 10.4 First Unique Character in a String (streaming variant) — related
Same DS composition: hash map + doubly linked list.

### 10.5 Design HashMap with Expiration / TTL — Design
Combine hash map + heap (for expirations) + optional LRU eviction.

## 11. Quick-recall cheat sheet

- **LRU = hash map + doubly linked list.** Head = MRU, tail = LRU.
- **LFU = hash map + freq buckets (each a linked ordered set) + minFreq counter.**
- **Both O(1) get and put.**
- **Use dummy head/tail sentinels** in the linked list to avoid null-edge cases.
- **Real caches often use hybrids** (Window-TinyLFU, 2Q, ARC) that outperform naive LRU/LFU.
- **Interview strategy:** describe the DS composition BEFORE writing code; the interviewer wants to hear "hash map for O(1) lookup, doubly linked list to maintain order."
