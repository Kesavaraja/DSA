# Replication & Consistency Models

> **One-line summary:** Replication keeps copies of data across nodes for availability and read throughput. Consistency models describe how "up to date" each replica's view is — and the choice deeply affects your app's correctness.

## Why replicate

- **Availability** — a copy is still up when the primary dies.
- **Read scale** — spread read traffic across many replicas.
- **Geographic locality** — put replicas near users to cut latency.
- **Durability** — losing one disk doesn't lose data.

Every serious DB replicates. The interesting question is *how*.

## Replication topologies

**1. Leader-follower (primary-replica, master-slave)**
- One node accepts writes (leader). Followers replicate the leader's changes.
- Reads can go to any node; writes only to the leader.
- Failover: promote a follower when the leader dies.
- Used by: Postgres, MySQL, MongoDB (replica sets), Redis, most SQL DBs.

**2. Multi-leader**
- Multiple leaders accept writes, each replicates to the others.
- Great for: geographic distribution, offline-first apps, multi-datacenter write.
- Hard: conflict resolution (two leaders write the same key at once). Usually last-write-wins, CRDTs, or app-defined resolution.
- Used by: Cassandra multi-DC, CouchDB, some multi-region setups.

**3. Leaderless (Dynamo-style)**
- No leader. Any node can accept any read or write.
- Uses **quorum** for consistency: `W + R > N` where N is replication factor.
- Used by: DynamoDB, Cassandra, Riak, Voldemort.

**4. Chain replication**
- Nodes arranged in a chain; writes propagate head → tail, reads served by tail.
- Strong consistency + high throughput.
- Used by: less mainstream but powers some cloud storage.

## Sync vs async replication

**Synchronous:**
- Leader waits for follower to acknowledge before returning success to client.
- Guarantees: no data loss on leader failure.
- Cost: latency + availability (a slow follower blocks all writes).

**Asynchronous:**
- Leader responds to client immediately, replicates in background.
- Cost: possible data loss (leader dies before replicating a recent write).
- Wins in most read-heavy production systems.

**Semi-synchronous:**
- Wait for **at least one** follower to ack. Compromise.
- Postgres synchronous replication supports this.

## Failover

When the leader dies:
1. Detect failure (health checks miss N times).
2. Elect a new leader (or use a controller like Kubernetes / Sentinel).
3. Promote a follower (usually the most up-to-date one).
4. Repoint clients (DNS switch, VIP flip, service-discovery update).

**Split brain** — the old leader isn't actually dead; it comes back and thinks it's still leader. Now two leaders accept writes. Bad.
- Prevent with **fencing tokens** (monotonically increasing epoch; older leaders' writes are rejected).
- Or **quorum-based election** — only one leader per epoch (Raft, ZooKeeper).

## Consistency models — from strong to weak

**1. Linearizability (strongest)**
- The system behaves as if all operations happened on a single machine, in real-time order.
- Every read sees the latest write.
- Cost: high latency, requires coordination.
- Systems: Spanner, etcd, ZooKeeper.

**2. Sequential consistency**
- All operations look sequential; each client sees a consistent order, but not necessarily the real-time one.

**3. Causal consistency**
- If write B depends on write A, everyone sees A before B. Independent writes can be observed in different orders.

**4. Read-your-writes (session consistency)**
- Your own writes are always visible in your subsequent reads. Other users' writes may lag.
- Common with async replication: pin your reads to the leader briefly after your write.

**5. Monotonic reads**
- If you read a value, later reads never show an older value.
- Otherwise: refresh a page, see comment X. Refresh again, X disappears. UX nightmare.

**6. Eventual consistency (weakest useful)**
- If writes stop, all replicas eventually converge.
- No ordering or latency guarantees.
- Everything is "probably right eventually".

**Real-world pragmatism:** almost every scaled system is eventually consistent, with **read-your-writes** and **monotonic reads** bolted on for UX.

## CAP theorem

In the presence of a network Partition, you must choose Consistency or Availability.

- **CP systems:** refuse writes when partitioned. Data stays correct. Example: HBase, ZooKeeper.
- **AP systems:** keep serving writes, resolve conflicts later. Example: Cassandra, DynamoDB (eventual mode).

**Nuance most people miss:** CAP is about a specific scenario (network partition). Even CP systems are usually available.

## PACELC — the more useful extension

*"If Partitioned, choose A or C. Else, choose Latency or Consistency."*

Even with no partition, you trade latency for consistency:
- Waiting for a quorum ack = latency for consistency.
- Reading from local replica = latency win, consistency loss (may be stale).

**Real DBs:**
- Spanner: PC-EC (consistent always; pays latency cost).
- Cassandra: PA-EL (available + fast; eventually consistent).
- DynamoDB: PA-EL by default, PC-EC on request (strongly-consistent reads).

## Quorum reads and writes (for leaderless)

Replication factor N. Write to W replicas, read from R replicas.
- `W + R > N` → **strongly consistent** reads (at least one node has the latest).
- Common choices:
  - `N=3, W=2, R=2` — balanced, tolerates 1 node failure.
  - `N=3, W=1, R=1` — fastest, weakest.
  - `N=3, W=3, R=1` — heavy on writes.

**Sloppy quorum** — if the target replicas are down, write to substitute nodes and hint to sync later. Increases availability, weakens guarantees.

## Conflict resolution (for multi-leader / leaderless)

**Last-write-wins (LWW):**
- Timestamp on each write; latest wins.
- Simple. Data loss possible (concurrent writes overwrite each other silently).

**Version vectors:**
- Each replica tracks a version per key. Detect concurrent writes → surface both to app.
- Used by Riak, DynamoDB.

**CRDTs (Conflict-free Replicated Data Types):**
- Data structures where concurrent updates auto-merge.
- Counter, set, LWW-map, ordered list.
- Used by: Redis CRDTs, Automerge, Yjs (used in real-time collaborative editors like Notion + Figma).

## Read replica pitfalls (the ones interviews ask about)

**Replication lag** — followers behind by 10s to 100s of ms.
- Read-after-write: read your own comment right after posting, don't see it. Fix: read from leader for N seconds after your write.
- Consistent prefix: some systems can guarantee a monotonic order even under lag.

**Cascade failures** — if follower reads fail-over to leader on error, one bad follower can DDoS the leader.

**Zone-aware routing** — if you don't route replicas by zone, cross-zone traffic dominates cost.

## Cheat sheet

- **Leader-follower** = default. Multi-leader for geo. Leaderless (Dynamo-style) for AP at scale.
- **Sync = no data loss, latency cost. Async = fast, small loss window.**
- **Split brain** avoided via fencing tokens or quorum leader election (Raft).
- **CAP = pick C or A during partition. PACELC adds L or C when healthy.**
- **Consistency ladder** (strong → weak): linearizable > sequential > causal > read-your-writes > monotonic reads > eventual.
- **Real systems are usually EC with RYW + monotonic reads** bolted on.
- **Quorum: `W + R > N`** for strong reads under leaderless.
- **CRDTs** = concurrent updates without conflict; powering modern collab apps.
- **Interview red flag:** always ask about consistency needs before picking a DB.
