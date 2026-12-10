# B-Trees & B+ Trees — Wide Trees Built for Disk

> **One-line summary:** A B-Tree is a balanced search tree where each node holds many keys and has many children — hundreds, not two. This wide shape minimizes disk reads and is the reason every serious database (Postgres, MySQL, MongoDB, SQLite) uses B+ Trees as their default index.

## 1. What is it? (Plain English)

Reading a byte from RAM takes ~100 ns. Reading a byte from an SSD takes ~100,000 ns. Reading from a spinning disk takes ~10,000,000 ns. If your data is bigger than RAM, the cost of your queries is dominated by how many times you touch the disk.

A binary search tree traverses `log_2(n)` levels — for a billion items, that's ~30 disk reads per query. Too slow.

A **B-Tree** is a balanced tree where each node holds many keys (typically 100–500) and many children (one more than keys). Now the tree is `log_500(n)` levels deep — for a billion items, that's only ~4 disk reads. 8x fewer disk touches, ~8x faster query.

**B+ Tree** (the more common variant): all data lives only in the leaves; internal nodes hold only routing keys. Leaves form a linked list, so range scans (`WHERE age BETWEEN 30 AND 40`) walk the leaves sequentially.

## 2. Why does it exist? (The problem it solves)

Disk-based storage rewards **wide** trees. Every disk read pays a huge fixed cost (seek + rotational latency, or SSD page-load overhead) to fetch a whole page (usually 4-16 KB). Once you've paid that cost, reading more bytes from the same page is free. B-Trees exploit this: pack a whole node into one page, then get 100+ comparisons for the price of one disk read.

Without B-Trees, databases would be dramatically slower. Every `SELECT ... WHERE indexed_col = ?` on any SQL database is one B-Tree lookup.

## 3. How it works (Intuition)

### Structure

A B-Tree of order `t` (a.k.a. minimum degree):
- Every node has between `t-1` and `2t-1` keys.
- Every internal node with `k` keys has `k+1` children.
- All leaves are at the same depth.

For a typical database, `t` is chosen so a node fills one disk page (~4 KB). If each key + child pointer is 16 bytes, `t` ~= 128.

### Search

Same as a BST at each node: binary-search the keys, follow the corresponding child. But because each node holds 100+ keys, you eliminate 99% of the tree with one comparison batch.

### Insert

Descend to a leaf; add the key. If the leaf now has too many keys (>= 2t-1), **split** it: middle key promotes to the parent, left/right halves become two nodes. If the parent overflows, recurse upward. In practice, splits are rare because leaves usually have room.

### Delete

Descend to the key. If the node underflows (< t-1 keys), **borrow** from a sibling or **merge** with one. Recurse upward if the parent underflows.

### B+ Tree difference

- Internal nodes store only *routing* keys, no data.
- All actual records live in leaves.
- Leaves are linked left-to-right; range scans walk the list.
- Trades a tiny bit of extra depth for far better range performance.

## 4. Core operations & complexity

| Operation | Time | Disk reads | Notes |
|---|---|---|---|
| Search | O(log_t n) | O(log_t n) | For `t=128` and `n=1B`, ~4. |
| Insert | O(log_t n) | O(log_t n) | Plus rare split. |
| Delete | O(log_t n) | O(log_t n) | Plus rare merge. |
| Range scan | O(log_t n + k) | O(log_t n + k/records-per-page) | Excellent thanks to leaf links. |
| Space | O(n) | | ~30-50% overhead due to nodes being at 66-100% full. |

## 5. Implementation notes

You do not implement a B-Tree in JavaScript — you use a library or the database's built-in one. The rough sketch:

```typescript
// Sketch only — not runnable. Real B-Trees are 500+ lines with delete.
interface BTreeNode<K, V> {
  keys: K[];
  values?: V[];              // present in leaves (B+ tree)
  children?: BTreeNode<K, V>[]; // present in internal nodes
  next?: BTreeNode<K, V>;    // leaf-to-leaf link in B+ tree
  isLeaf: boolean;
}
```

For a real JS-usable B+ Tree, the `sorted-btree` npm package is the standard choice — competitive with V8's `Map` in speed, adds ordered ops.

## 6. Pros and Cons

**Pros**
- **Ideal for disk / SSD-backed storage.** Minimum disk reads per query.
- **Range scans are extremely fast** (B+ leaf linked list).
- **Predictable log_t(n) worst case.**
- **The workhorse of virtually every OLTP database.**

**Cons**
- **Complex to implement** — hundreds of lines with split, merge, borrow.
- **Write amplification** — every insert may cause splits cascading upward.
- **Not ideal for pure in-memory workloads** where cache-friendliness of arrays wins over the tree structure.
- **Sequential writes suffer** compared to LSM trees (which is why modern write-heavy stores like Cassandra, RocksDB, LevelDB use LSM instead).

## 7. Where it's used in the real world

- **All major relational databases' default index**: PostgreSQL, MySQL / InnoDB, SQL Server, Oracle, SQLite.
- **MongoDB** — B+ Trees for indexes.
- **Filesystems**: NTFS, HFS+, APFS, ext4's htree, btrfs — B-Trees everywhere. `btrfs` literally stands for "B-Tree filesystem".
- **Key-value stores** with disk backing (LMDB, BoltDB, BadgerDB) — B+ Trees.
- **Redis Streams** internally use radix trees, but for sorted sets and hash indexes on disk-based systems (KeyDB, DragonflyDB) — B+ Trees.

## 8. Common variations / related structures

- **B\*-Tree** — nodes stay 2/3 full instead of 1/2; fewer splits, better space.
- **B+ Tree** — data only in leaves; leaves linked (dominant choice for DB indexes).
- **B# Tree** — leaves organized in a doubly-linked list.
- **LSM Tree (Log-Structured Merge)** — write-optimized alternative used by Cassandra, RocksDB, LevelDB, HBase, ScyllaDB. Buffered writes flushed to sorted files, merged in background.
- **Fractal Tree** — write-optimized variant blending B-Tree with buffered inserts.
- **Skip List** — sometimes preferred over B+ Tree for in-memory sorted sets (Redis).
- **R-Tree** — spatial B-Tree variant for 2D/3D range queries (GIS).

## 9. Interview patterns this unlocks

You almost never implement a B-Tree in an interview — but you should confidently:
1. Explain **why** a database uses a B+ Tree instead of a hash table or a plain BST.
2. Explain when to reach for an **LSM tree** vs a B-Tree (write-heavy vs read-heavy).
3. Reason about **index selectivity** — narrow indexes read fewer pages.
4. Explain trade-offs of **composite indexes** and their ordering.

## 10. Curated problems / discussion prompts (5)

### 10.1 Explain why binary search on a sorted array is worse than a B-Tree for a 100 GB dataset.
*Answer thread:* both are O(log n), but binary search does log_2(n) random disk reads; B-Tree does log_t(n). For n=10^10, that's 33 vs 4 reads. On spinning disk, 4 reads = 40 ms; 33 reads = 330 ms.

### 10.2 When would you pick an LSM tree over a B+ Tree?
*Write-heavy workloads with tolerable read amplification*: time-series ingest, event logs, key-value caches, wide-column stores. Cassandra, RocksDB, ClickHouse.

### 10.3 Why do database indexes recommend high-cardinality columns?
Low-cardinality columns (e.g., `gender`) index to only 2 leaf pages — a scan through those pages might be nearly as much work as scanning the base table.

### 10.4 What is "clustered" vs "non-clustered" index?
Clustered (InnoDB primary key, SQL Server clustered): the data is physically stored in leaf order — one B+ Tree, no separate table. Non-clustered: leaves store row pointers, requiring a second lookup ("bookmark lookup" or heap fetch).

### 10.5 Design a B+ Tree-based key-value store — what page size do you pick?
4 KB matches the OS page size on Linux, minimizing partial page reads/writes. Some tune to 8 KB or 16 KB (Postgres default) trading larger reads for shallower trees.

## 11. Quick-recall cheat sheet

- **B-Tree = wide, balanced, disk-friendly.** Each node holds many keys/children (100–500 typical).
- **B+ Tree = data only in leaves + leaves linked.** The variant used by essentially every database.
- **log_t(n) depth** — for t=128 and n=1B, ~4 levels vs ~30 for a binary tree. That's the whole point.
- **Splits (on insert) and merges (on delete)** keep it balanced; both O(log n) amortized.
- **Range scans are trivially fast** in B+ Tree (walk the linked leaves).
- **Alternative for write-heavy:** LSM Tree (Cassandra, RocksDB, ClickHouse).
- **You will never implement one in an interview** — but you MUST be able to explain why databases use them, when LSMs win, and how index depth affects query cost.
