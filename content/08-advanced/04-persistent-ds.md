# Persistent Data Structures — Immutability Without Copying Everything

> **One-line summary:** A persistent data structure keeps every previous version alive after modification, using structural sharing so updates take O(log n) instead of O(n). The engine behind functional programming, git, undo/redo, and time-travel debugging.

## 1. What is it? (Plain English)

Normal (**mutable**) data structures overwrite on update. **Persistent** structures return a *new* version, leaving the old one intact and cheap to keep — they share unchanged parts internally instead of copying.

Two flavors:
- **Partially persistent** — you can query any past version but only modify the latest.
- **Fully persistent** — you can modify any past version, creating branches (like git).

Immutable JS libraries (Immutable.js, Immer) and functional-language collections (Clojure, Scala, Haskell) all use persistent structures underneath.

## 2. Why does it exist? (The problem it solves)

- **Undo/redo** — every previous state is preserved for free.
- **Concurrent programming** — readers never see partial writes; no locks needed.
- **Functional programming** — immutability is the paradigm; O(1) copy would be too slow.
- **Version control** — git commits are persistent snapshots of a tree of files.
- **Time-travel debugging** — Redux DevTools replays past states.
- **Correctness proofs** — reasoning is easier when values don't mutate.

Without structural sharing, immutability would cost O(n) per update — untenable. Persistent structures make immutability practical.

## 3. How it works (Intuition)

### Persistent linked list — O(1) prepend

```
version1: A -> B -> C
version2 = prepend(X, version1) = X -> A -> B -> C
```
`version2` shares the entire A -> B -> C tail with version1. Adding X is O(1). Both versions are still queryable.

### Persistent binary tree — O(log n) update

To update a leaf, copy only the path from root to that leaf. Every other subtree is shared.

```
Before update at leaf X:
    root
    /  \
   A    B
   /\   /\
  ... X ...

After update (X becomes X'):
    root'          <- new root
    /  \
   A    B'        <- new B (path node)
   /\   /\
  ... X' ...     <- new X'
   (shares A entirely)
```

log n new nodes; everything else shared.

### Persistent hash array-mapped trie (HAMT)

The workhorse of Clojure's persistent maps and Immutable.js. Branching factor 32; O(log_32 n) = 6-7 levels for a billion entries; effectively O(1) in practice.

## 4. Core operations & complexity

| Structure | Op | Time | Space per update |
|---|---|---|---|
| Persistent linked list | prepend | O(1) | O(1) |
| Persistent linked list | random access | O(n) | O(1) |
| Persistent binary tree | insert/update | O(log n) | O(log n) |
| Persistent HAMT (map/set) | insert/get/remove | O(log_32 n) ~ O(1) | O(log_32 n) |
| Persistent RB tree | insert | O(log n) | O(log n) |
| Persistent array (RRB tree) | update | O(log n) | O(log n) |
| Persistent segment tree | range update / query | O(log n) | O(log n) |

## 5. Implementation in JavaScript / TypeScript

Full persistent HAMT is ~500 lines. Here's a minimal persistent binary tree:

```typescript
class PNode<T> {
  constructor(public value: T, public left: PNode<T> | null = null, public right: PNode<T> | null = null) {}
}

export function persistentInsert(root: PNode<number> | null, value: number): PNode<number> {
  if (!root) return new PNode(value);
  if (value < root.value) return new PNode(root.value, persistentInsert(root.left, value), root.right);
  if (value > root.value) return new PNode(root.value, root.left, persistentInsert(root.right, value));
  return root; // duplicate, return unchanged root
}

// The old root is untouched; both old and new roots are queryable.
```

For production JS, use [Immutable.js](https://immutable-js.com/) or [Immer](https://immerjs.github.io/immer/) (Immer uses proxies to give you a mutable-feeling API on top of persistent data).

## 6. Pros and Cons

**Pros**
- **Old versions are cheap to keep** — enables undo/redo, time travel, snapshots.
- **Thread-safe by default** — no locking needed.
- **Reasoning is easier** — values don't change under your feet.

**Cons**
- **Constant factors** are 2-10x slower than mutable equivalents.
- **More memory** — even with sharing, allocations pile up.
- **API friction** — you must remember not to expect mutations.
- **Garbage-collector pressure** — many small nodes created.

## 7. Where it's used in the real world

- **Git** — the entire commit history is a persistent tree of trees of blobs. Structural sharing across commits.
- **React / Redux state** — treated as immutable to enable shallow-equality checks and time-travel debugging.
- **Clojure** — every collection is persistent (Rich Hickey's design decision).
- **Immutable.js, Immer, ImmerJS** — persistent collections for React apps.
- **Databases with MVCC** (PostgreSQL, MongoDB) — each transaction sees a persistent snapshot.
- **Functional programming languages** — Haskell, Scala, Elixir, F# — all default to persistent collections.
- **Compiler internals** — some compilers use persistent tries for scope analysis.

## 8. Common variations / related structures

- **Copy-on-write (COW)** — only copy on first mutation; used in filesystems (btrfs, ZFS).
- **Fat node method / path copying / node copying** — three techniques for making structures persistent.
- **Skew heap, leftist tree** — natural fits for functional persistence.
- **Fully persistent search trees (Sarnak-Tarjan)** — theoretical framework.
- **Persistent segment tree** — used in competitive programming for offline range problems.

## 9. Interview patterns this unlocks

Persistent structures rarely appear as coding problems. They come up in:
- **System-design questions** about versioning, undo/redo, snapshots.
- **Design a document editor with time travel** — persistent trees.
- **Design a git-like versioning system** — persistent hash tries.
- **Concurrency questions** — "how does Clojure achieve lock-free reads?"

## 10. Curated problems (3)

### 10.1 Design a Version Control System
Explain persistent trees + hash-addressed blobs (git internals).

### 10.2 Redux State with Time Travel
Discuss why immutable state is essential and how persistent structures make it feasible.

### 10.3 Snapshot Array — LeetCode 1146 — Medium
Simplified persistent array; per-index list of (snapshot_id, value) sorted by id.

## 11. Quick-recall cheat sheet

- **Persistent = every past version is preserved.**
- **Structural sharing** = reuse unchanged parts; only copy along the update path.
- **Persistent tree update = O(log n) time and space** — copy the root-to-leaf path.
- **HAMT (Hash Array-Mapped Trie)** = branching 32, O(log_32 n) ~ O(1) — the underpinning of Clojure / Immutable.js.
- **Real-world uses:** git, React/Redux, Clojure, functional languages, MVCC databases.
- **Interview flag:** undo/redo, snapshots, time-travel debugging, concurrent immutability — persistent structures.
- **In JS:** use Immer for ergonomic immutability; Immutable.js for a fuller persistent-collection API.
