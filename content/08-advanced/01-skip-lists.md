# Skip Lists — Probabilistic Alternative to Balanced Trees

> **One-line summary:** A skip list is a stack of linked lists where each higher level skips over more elements. Expected O(log n) search / insert / delete with simpler code than a balanced BST. Used by Redis for sorted sets.

## 1. What is it? (Plain English)

Start with an ordinary sorted linked list. Finding a value is O(n). Now add a second linked list on top that contains only every 2nd node. Searching, you walk the top list until you overshoot, drop down, and continue in the bottom list. That halves the walk length.

Now add a third level that skips over every 2nd node of level 2. Halve again. Keep going. After `log n` levels, the top list has just 1 or 2 nodes; total search work is `O(log n)`.

The "probabilistic" part: instead of insisting each level exactly halves the previous, promote each new node to a higher level with probability 1/2 (flip coins). On average, level counts follow the same distribution — expected O(log n) for all ops.

## 2. Why does it exist? (The problem it solves)

Balanced BSTs (AVL, Red-Black) give worst-case O(log n) but are notoriously hard to implement — rotations, color flips, delete cases. Skip lists give **expected** O(log n) with much simpler code (~50 lines) and no rebalancing.

Also **easier to make concurrent** than balanced trees — lock-free skip lists are used in Java's `ConcurrentSkipListMap`.

## 3. How it works (Intuition)

```
Level 3:  H --------------------------------> null
Level 2:  H --------> 20 ------> 40 --------> null
Level 1:  H -> 10 -> 20 -> 30 -> 40 -> 50 --> null
Level 0:  H -> 10 -> 20 -> 30 -> 40 -> 50 --> null
```

**Search(target):** start at top-left. Walk right until the next node's key > target; then drop down. Repeat. Total drops = height (O(log n)); total right-steps across all levels also O(log n) expected.

**Insert(x):** locate insert position (like search); flip coins to decide promotion levels; splice in at every promoted level.

**Delete(x):** locate at every level; unlink.

## 4. Core operations & complexity

| Op | Expected | Worst | Space |
|---|---|---|---|
| Search | O(log n) | O(n) | O(1) |
| Insert | O(log n) | O(n) | O(log n) node overhead |
| Delete | O(log n) | O(n) | O(1) |
| Space total | O(n) | O(n log n) worst | Expected ~2n. |

Worst case only happens with unlucky coin flips — astronomically unlikely at real sizes.

## 5. Implementation in JavaScript / TypeScript

```typescript
class SkipNode {
  constructor(public value: number, public forward: (SkipNode | null)[]) {}
}

export class SkipList {
  private head = new SkipNode(-Infinity, new Array(this.maxLevel + 1).fill(null));
  private level = 0;
  private p = 0.5;

  constructor(private maxLevel = 16) {}

  private randomLevel(): number {
    let lvl = 0;
    while (Math.random() < this.p && lvl < this.maxLevel) lvl++;
    return lvl;
  }

  contains(value: number): boolean {
    let cur = this.head;
    for (let i = this.level; i >= 0; i--)
      while (cur.forward[i] && cur.forward[i]!.value < value) cur = cur.forward[i]!;
    cur = cur.forward[0]!;
    return cur !== null && cur.value === value;
  }

  insert(value: number): void {
    const update: SkipNode[] = new Array(this.maxLevel + 1).fill(this.head);
    let cur = this.head;
    for (let i = this.level; i >= 0; i--) {
      while (cur.forward[i] && cur.forward[i]!.value < value) cur = cur.forward[i]!;
      update[i] = cur;
    }
    const lvl = this.randomLevel();
    if (lvl > this.level) {
      for (let i = this.level + 1; i <= lvl; i++) update[i] = this.head;
      this.level = lvl;
    }
    const node = new SkipNode(value, new Array(lvl + 1).fill(null));
    for (let i = 0; i <= lvl; i++) {
      node.forward[i] = update[i].forward[i];
      update[i].forward[i] = node;
    }
  }
}
```

## 6. Pros and Cons

**Pros**
- **Much simpler than AVL/Red-Black.** ~50 lines vs ~200-300.
- **Expected O(log n)** for all ops.
- **Easier concurrent implementations** — lock-free skip lists are practical.
- **Range queries are easy** — the bottom level is a sorted linked list.

**Cons**
- **Randomized, not worst-case-guaranteed.** For adversarial or timing-sensitive systems, use balanced BSTs.
- **Uses random numbers** — need a decent PRNG; not deterministic without seeding.
- **Pointer overhead** — each node stores O(log n) forward pointers on average.

## 7. Where it's used in the real world

- **Redis sorted sets (ZSET)** — skip list + hash map. Powers leaderboards, timestamped feeds.
- **Java's `ConcurrentSkipListMap` / `ConcurrentSkipListSet`** — the go-to concurrent ordered map.
- **LevelDB / RocksDB memtables** — skip list holds recent writes before flushing to sorted files.
- **Lucene** — postings lists use skip pointers (same idea, non-probabilistic).
- **Some kernel data structures** — Solaris, HP-UX kernels have used skip lists for priority queues.

## 8. Common variations / related structures

- **Deterministic skip list** — no randomness, guaranteed O(log n).
- **Concurrent skip list** — lock-free variants (Herlihy-Shavit).
- **B-Skiplist** — hybrid with B-Tree at each level for cache friendliness.
- [Balanced BSTs](../02-trees/04-balanced-trees.md) — the deterministic alternative.

## 9. Interview patterns this unlocks

Skip lists are rarely asked directly in interviews. They come up in:
- **System-design questions** about sorted sets, leaderboards, or Redis internals.
- **Concurrent programming interviews** — why skip lists are preferred over BSTs for lock-free ordered maps.

## 10. Curated problems (3)

### 10.1 Design Skiplist — LeetCode 1206 — Hard
Direct implementation problem.

### 10.2 Design a Leaderboard — Classic
Use Redis-style skip list + hash map for O(log n) score updates and O(log n) rank queries.

### 10.3 Concurrent Sorted Map Design — Discussion
Why does Java's `ConcurrentSkipListMap` beat a locked TreeMap? Fewer contention points; lock-free reads.

## 11. Quick-recall cheat sheet

- **Skip list = stacked sorted linked lists; each level halves the previous (probabilistically).**
- **Expected O(log n)** search / insert / delete. Worst case O(n) but astronomically unlikely.
- **Simpler than AVL / Red-Black** and easier to make concurrent.
- **Used by Redis ZSET, Java `ConcurrentSkipListMap`, LevelDB/RocksDB memtables.**
- **Random promotion probability p = 0.5** (each node has 50% chance of being at level >= L+1).
- **Alternative to balanced trees when:** simplicity or concurrency matters more than deterministic worst case.
