# Worked Design: Distributed Key-Value Store (Dynamo-style)

> **The "design your own DynamoDB / Cassandra" question.** Covers consistent hashing, quorum reads/writes, vector clocks, gossip, and Merkle trees. Every senior distributed systems interview asks a variant.

## Requirements

**Functional:**
- `put(key, value)`, `get(key)`, `delete(key)`.
- Values: opaque bytes up to ~1 MB.
- Ranged queries: OPTIONAL (Dynamo original didn't have; Cassandra added).

**Non-functional:**
- 100k+ QPS per cluster.
- Petabyte-scale data.
- p99 latency < 10 ms.
- Availability > 99.99%.
- Tolerate node failures + network partitions.
- Multi-datacenter deployment (optional but common).

## Core design decisions upfront

1. **CAP: AP** (available under partitions) or **CP** (consistent)? Dynamo/Cassandra pick AP; can be tuned via quorum. This design assumes AP-leaning.
2. **Consistency knob per request**: strong (RF=W=all), quorum (W+R>N), eventual (W=R=1). App decides at call time.
3. **Peer-to-peer, no leader.** All nodes equal; any node can accept any request.

## Architecture at a glance

```
[Client] → (any node acts as coordinator) → [Node A]
                                             |
                              consistent hashing ring
                            +----+----+----+----+
                          [A]  [B]  [C]  [D]  [E]
                            +----+----+----+----+
                        replicated N=3, quorum W=2, R=2
```

## Data placement — consistent hashing with vnodes

- Every node owns hundreds of positions ("vnodes") on a hash ring.
- Key placement: `primary = ring.first_node_at(hash(key)); replicas = next N-1 nodes clockwise`.
- Adding a node: assumes some vnodes from existing nodes. Only ~1/N of keys move.

See [Sharding & Consistent Hashing](./05-sharding-and-consistent-hashing.md) for the deep dive.

## Read + write flow

**Write (`put(key, value)`):**
1. Client sends to any node = **coordinator**.
2. Coordinator hashes key → identifies N replica nodes.
3. Coordinator forwards write to all N replicas in parallel.
4. Waits for W acks (default W=2 out of N=3).
5. Returns success to client.
6. Nodes that didn't reply asynchronously receive via **hinted handoff** (see below).

**Read (`get(key)`):**
1. Coordinator identifies N replicas.
2. Forwards read to N (or first R) replicas in parallel.
3. Waits for R acks.
4. If replicas disagree (values differ), reconciliation:
   - **Last-write-wins:** highest timestamp wins.
   - **Vector clocks:** detect concurrent writes, surface both versions to client.
5. Coordinator returns the winning value.
6. Any replica with stale data receives repair via **read repair**.

## Consistency tuning

Formula: `W + R > N` → strong consistency (some replica in read set has latest write).

| N | W | R | Guarantee | Latency |
|---|---|---|---|---|
| 3 | 3 | 1 | Strong. Very slow writes. |
| 3 | 1 | 3 | Strong. Slow reads. |
| 3 | 2 | 2 | Strong. Balanced. **Default.** |
| 3 | 1 | 1 | Eventual. Fast both ways. |

Choose per-request. Reads for critical UI: R=2. Reads for analytics: R=1.

## Hinted handoff (temporary failures)

If a replica is down when coordinator tries to write:
- Coordinator sends write to a substitute node (say `X`).
- `X` stores it with a "hint": "meant for replica Y".
- When Y comes back, X delivers the hint.
- Only for brief outages (hint TTL ~= 3 hours). Beyond that, use anti-entropy.

## Anti-entropy: Merkle trees

Over time, replicas drift due to missed writes, dropped hints, network issues. **Anti-entropy repair** brings them back in sync.

- Each node builds a **Merkle tree** over its data (root = hash of all data).
- Neighboring replicas exchange root hashes. If equal → nothing to do.
- If different → drill down into subtrees to find diverging ranges.
- Only diff ranges are exchanged — much cheaper than full compare.

Cassandra runs anti-entropy on schedule + on-demand ("nodetool repair").

## Membership + failure detection — gossip

No central coordinator; nodes discover each other via **gossip protocol**.

- Every N seconds, each node picks a random peer and shares its view of the cluster (which nodes are up/down, ring assignments).
- Info propagates exponentially fast (log N hops).
- **Phi accrual failure detector** — probabilistic; suspects a node dead based on inter-heartbeat variance.

## Vector clocks (conflict detection)

Every write includes a version vector: `{node_id → counter}`.

On concurrent writes:
- `v1 = {A: 1}` and `v2 = {A: 1, B: 1}` → v2 dominates v1 → v2 wins.
- `v1 = {A: 1, B: 2}` and `v2 = {A: 2, B: 1}` → neither dominates → **concurrent** → conflict.

Client resolves conflicts on read (merge or pick).

**Trade-off:** vector clocks grow with participants; cap size, prune old entries. Cassandra skips vector clocks and uses LWW timestamps for simplicity (accepting some data loss).

## Storage engine

**LSM tree** (Log-Structured Merge tree):
- Writes go to in-memory memtable + write-ahead log (WAL) on disk. O(1) writes.
- When memtable fills, flush to disk as sorted SSTable.
- Background compaction merges SSTables to remove overwritten data.
- Reads check memtable + SSTables (bloom filters skip most SSTables).

LSM is optimized for write-heavy workloads. B-trees are optimized for read-heavy. Cassandra + RocksDB + LevelDB use LSM.

## Multi-datacenter

- Ring can span multiple DCs. Each DC holds >=1 replica of every key.
- Writes replicate across DCs asynchronously (or sync for higher consistency).
- Consistency levels: `LOCAL_QUORUM` (quorum within local DC), `EACH_QUORUM` (quorum in every DC), etc.
- Trade-off: cross-DC ack costs 50-200 ms. Usually async unless business requires strict consistency.

## Failure modes

- **1 node down** — cluster serves via remaining replicas. Hinted handoff catches writes.
- **Datacenter down** — traffic fails over to other DCs. Repair on recovery.
- **Split brain** — each partition thinks the other is down. AP system: both keep serving. Conflict on merge.
- **Bad node returning bad data** — quorum reads detect divergence; repair.

## Real-world numbers (Cassandra typical)

- Cluster: 100-1000 nodes.
- RF = 3, LOCAL_QUORUM = W=R=2.
- Writes: 30k-100k ops/sec/node.
- Reads: 20k-60k ops/sec/node.
- Storage per node: 1-5 TB.
- p99 read latency: 3-10 ms.

## Interview follow-ups

- **"How do you avoid hot partitions?"** — good shard key selection; virtual nodes; observe with per-key traffic stats.
- **"How do you delete data?"** — write a tombstone. Compaction eventually purges. Beware "tombstone spam" if you delete a lot.
- **"How do you handle a network partition where minority side keeps writing?"** — AP system accepts; on recovery, vector clocks or LWW resolve.
- **"How does Cassandra differ from DynamoDB?"** — DynamoDB is managed, has stricter consistency modes, hides ring management. Cassandra is open source, self-hosted, more knobs.
- **"How do you back up a Cassandra cluster?"** — snapshots per node + WAL shipping to S3.

## Cheat sheet

- **Consistent hashing ring + vnodes.** Peer-to-peer, no leader.
- **N replicas per key. `W + R > N` for strong reads.**
- **Coordinator node** on any request; forwards to replicas.
- **Hinted handoff** during transient failures; **Merkle-tree repair** for long-term drift.
- **Gossip protocol** for cluster membership + phi accrual failure detector.
- **Vector clocks** (or LWW timestamps) for conflict resolution.
- **LSM tree storage engine** — memtable + SSTables + compaction.
- **Multi-DC**: async replicate; `LOCAL_QUORUM` for latency.
- **Interview flag:** define consistency (W+R>N), talk about coordinator + replicas, name gossip + Merkle for anti-entropy.
