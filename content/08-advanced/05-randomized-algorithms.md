# Randomized Algorithms — Coin Flips as a Design Tool

> **One-line summary:** Algorithms that use randomness to be faster, simpler, or more robust — quickselect, randomized quicksort, reservoir sampling, Miller-Rabin primality, Rabin-Karp hashing, skip lists, HyperLogLog, LSH. Trade a tiny probability of error for huge practical gains.

## 1. What is it? (Plain English)

Two flavors:
- **Las Vegas algorithms** — always give the correct answer; runtime is random. Example: randomized quicksort (O(n log n) expected; O(n^2) worst).
- **Monte Carlo algorithms** — always finish quickly; may give wrong answer with small probability. Example: Miller-Rabin primality test (says "probably prime" with error < 2^-40 easy to achieve).

Randomization is used to:
- Avoid worst-case inputs (adversarial arrays).
- Get simpler code than deterministic equivalents.
- Enable estimation on data too big to process exactly.
- Break symmetry in distributed systems.

## 2. Why does it exist? (The problem it solves)

- **Quicksort** on adversarial sorted input is O(n^2); pick a random pivot -> O(n log n) expected regardless of input.
- **Primality testing** — deterministic algorithms (AKS) are O(log^6 n); Miller-Rabin runs in ~O(k log^3 n) with error 4^-k. Practical crypto uses Miller-Rabin.
- **Approximating distinct counts** on 1 TB of data — HyperLogLog does it in ~1.5 KB with 2% error.
- **Uniform sampling from a stream** — reservoir sampling picks K items with equal probability without knowing the stream length.

## 3. Classic randomized algorithms

### Randomized Quickselect — O(n) expected

Find the kth smallest in O(n) expected time.
1. Pick a random pivot; partition into `< pivot`, `== pivot`, `> pivot`.
2. Recurse into the side containing the kth element.
Expected O(n); worst O(n^2) (adversarial and unlucky).

```typescript
export function quickSelect(a: number[], k: number): number {
  const pick = (lo: number, hi: number, k: number): number => {
    if (lo === hi) return a[lo];
    const p = a[lo + Math.floor(Math.random() * (hi - lo + 1))];
    let lt = lo, gt = hi, i = lo;
    while (i <= gt) {
      if (a[i] < p) { [a[lt], a[i]] = [a[i], a[lt]]; lt++; i++; }
      else if (a[i] > p) { [a[i], a[gt]] = [a[gt], a[i]]; gt--; }
      else i++;
    }
    if (k < lt) return pick(lo, lt - 1, k);
    if (k > gt) return pick(gt + 1, hi, k);
    return p;
  };
  return pick(0, a.length - 1, k);
}
```

### Reservoir Sampling — O(n) time, O(k) memory

Sample k items uniformly from a stream of unknown length.
```typescript
export function reservoirSample<T>(stream: Iterable<T>, k: number): T[] {
  const res: T[] = [];
  let i = 0;
  for (const item of stream) {
    if (i < k) res.push(item);
    else {
      const j = Math.floor(Math.random() * (i + 1));
      if (j < k) res[j] = item;
    }
    i++;
  }
  return res;
}
```

Elegant proof: at step i, item i is placed with probability k/(i+1), and existing items are each replaced with probability k/(i+1) * 1/k = 1/(i+1). All items end with probability k/n.

### Fisher-Yates shuffle — O(n)

Uniform random permutation.
```typescript
export function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
```

### Miller-Rabin Primality — O(k log^3 n)

Test whether n is prime; k iterations reduce error to 4^-k. Used in RSA / TLS key generation.

### HyperLogLog — count-distinct in ~1.5 KB

Count distinct items in a data stream with ~2% error using ~1.5 KB regardless of stream size. Used by Redis (`PFCOUNT`), BigQuery, DataDog.

### Locality-Sensitive Hashing (LSH)

Hash so that similar items land in the same bucket with high probability, dissimilar items with low. Powers near-duplicate detection, image search, recommendation systems.

### Bloom filter, Skip list, Rabin-Karp

Covered in their own chapters — all randomized.

## 4. Complexity summary

| Algorithm | Expected time | Worst | Space | Error probability |
|---|---|---|---|---|
| Randomized quicksort | O(n log n) | O(n^2) | O(log n) | 0 |
| Quickselect | O(n) | O(n^2) | O(log n) | 0 |
| Reservoir sampling | O(n) | O(n) | O(k) | 0 (uniformly random) |
| Fisher-Yates shuffle | O(n) | O(n) | O(1) | 0 (uniform permutation) |
| Miller-Rabin | O(k log^3 n) | O(k log^3 n) | O(1) | <= 4^-k |
| Skip list ops | O(log n) | O(n) | O(n) | 0 |
| Rabin-Karp | O(n + m) | O(n * m) | O(1) | Hash collision possible |
| Bloom filter query | O(K) | O(K) | O(m) bits | Tunable false-positive |
| HyperLogLog | O(1) per add | O(1) | O(m) counters | ~2% relative error |

## 5. Pros and Cons

**Pros**
- **Faster / simpler than deterministic alternatives** in many cases.
- **Immune to adversarial inputs** (quicksort with random pivot).
- **Enables estimation** on data too big to process exactly.
- **Distributed friendly** — coin flips break ties without coordination.

**Cons**
- **Non-deterministic behavior** — hard to debug and reproduce (seed the RNG!).
- **Requires a good RNG** — cryptographic vs statistical; JS's `Math.random` isn't cryptographic (use `crypto.randomBytes`).
- **Error probability, though tiny, is real** — factor into system design.
- **Analysis is harder** — expected time vs worst case.

## 6. Where randomized algorithms are used in the real world

- **Cryptography** — key generation (Miller-Rabin), nonce generation.
- **Distributed systems** — random leader election, consistent hashing, gossip protocols.
- **Databases** — random sampling for statistics; probabilistic data structures for cardinality (HyperLogLog).
- **Machine learning** — random forests, dropout, stochastic gradient descent, weight initialization.
- **Load balancing** — power of two choices (pick two servers at random, use less-loaded).
- **Networking** — Ethernet's exponential backoff on collision.
- **Compilers** — randomized register allocation heuristics.
- **Simulated annealing / genetic algorithms** — optimization via randomness.

## 7. Interview patterns this unlocks

- **Find kth largest** — quickselect O(n) beats sort O(n log n).
- **Random sampling from a stream** — reservoir sampling.
- **Shuffle an array** — Fisher-Yates (interviewers check you don't do the buggy `sort(() => Math.random() - 0.5)` version).
- **Uniform random from a weighted list** — cumulative-weight + binary search.
- **Distinct count on big stream** — HyperLogLog concept.

## 8. Curated problems (7)

### 8.1 Kth Largest Element — LeetCode 215 — Medium
Quickselect.

### 8.2 Shuffle an Array — LeetCode 384 — Medium
Fisher-Yates.

### 8.3 Random Pick with Weight — LeetCode 528 — Medium
Prefix sum + binary search.

### 8.4 Linked List Random Node — LeetCode 382 — Medium
Reservoir sampling with k = 1.

### 8.5 Insert Delete GetRandom O(1) — LeetCode 380 — Medium
Hash map + dynamic array; random index; swap-and-pop on delete.

### 8.6 Random Point in Non-overlapping Rectangles — LeetCode 497 — Medium
Weighted random pick by rectangle area.

### 8.7 Design a Rate Limiter with Randomness — Design
Discuss why random dropping (RED — Random Early Detection) beats tail-drop under congestion.

## 9. Quick-recall cheat sheet

- **Las Vegas: always correct, random runtime.** Monte Carlo: always fast, random correctness.
- **Randomized quicksort / quickselect** — O(n log n) / O(n) expected regardless of input.
- **Fisher-Yates shuffle** — O(n), uniformly random permutation. NOT `sort(() => Math.random() - 0.5)`.
- **Reservoir sampling** — sample k from a stream of unknown length; O(n) time, O(k) memory.
- **Miller-Rabin** — probabilistic primality; used everywhere in crypto.
- **Probabilistic DS** — Bloom filter (membership), HyperLogLog (distinct count), Count-Min Sketch (frequency), LSH (similarity).
- **Never re-implement a shuffle from scratch in production** — use a battle-tested library and seed the RNG for reproducibility.
- **In JS:** `Math.random` is NOT cryptographic. Use `crypto.getRandomValues` for security.
