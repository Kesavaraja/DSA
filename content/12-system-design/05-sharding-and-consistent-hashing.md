# Sharding & Consistent Hashing

> **One-line summary:** Sharding splits a dataset across many machines so no single one is a bottleneck. Consistent hashing is the trick that lets you add/remove machines without re-shuffling the entire dataset.

## Why shard

Vertical scaling (bigger box) tops out. A single Postgres primary handles maybe 10-50k writes/sec depending on workload. Beyond that, you shard.

Sharding also gives you:
- **Fault isolation** — one shard dying doesn't take down everyone.
- **Geographic locality** — shard by region, keep users near their data.
- **Independent scaling** — grow shards independently.

## Sharding strategies

**1. Range-based sharding**
- Split by ranges of a key: `users_a_to_h → shard1`, `i_to_p → shard2`, etc.
- Pros: efficient range queries (all users starting with M live together).
- Cons: hot shards if keys aren't uniform (users A-C are 40% of the population).
- Used by: HBase, BigTable, MongoDB (range mode).

**2. Hash-based sharding**
- `shard_id = hash(key) % N`.
- Pros: even distribution.
- Cons: no range queries; **adding/removing a shard reshuffles most of the data.**
- Used by: MongoDB (hash mode), sharded MySQL setups.

**3. Consistent hashing**
- Fixes the "add a shard" problem. Only ~1/N of keys move on resize.
- Used by: DynamoDB, Cassandra, Riak, memcached (client-side), most modern LBs.

**4. Directory-based (lookup service)**
- A directory service maps `key → shard`. App queries directory first, then shard.
- Pros: max flexibility; move any single key.
- Cons: extra hop; directory is a SPOF unless replicated.

**5. Geographic sharding**
- Route based on user's region. EU users on EU shards, US on US shards.
- Great for compliance (GDPR) and latency.
- Cons: cross-region users are complex.

## Consistent hashing — the deep dive

**Problem it solves:** with plain `hash(key) % N`, changing N from 10 to 11 reassigns ~10/11 of all keys. If shards are caches, this is a stampede. If shards are databases, this is a migration nightmare.

**Solution:** map both keys and shards onto a *hash ring* (0 to 2^32-1). Each key is stored on the first shard clockwise from its hash. Adding a shard steals only the keys between its position and the previous shard — roughly `1/N` of keys.

**Vanilla consistent hashing has a problem:** uneven distribution. If you place N shards on a ring of 2^32 positions, some arcs will be much longer than others by pure chance. One shard gets 30% of keys, another gets 5%.

**Fix: virtual nodes (vnodes).** Each physical shard is represented by K positions on the ring (K = 100-200 typical). Now the distribution smooths out — the variance drops as K grows.

**Fix 2: bounded loads.** Cap how "hot" any shard can get. If a key hashes to an over-full shard, skip to the next one.

**Reshuffling math**
- Add 1 shard to a ring of N: ~1/(N+1) of keys move.
- Remove 1 shard from a ring of N: ~1/N of keys move.

Compare to plain hash: nearly 100% of keys move on any resize.

## Sharding pitfalls to know

**Hot shards (skew)**
- One user has 10x the data of an average user.
- One key ("celebrity user") gets 1000x the reads.
- Solutions:
  - Split hot keys across sub-shards (append random suffix, read all suffixes).
  - Cache hot reads at the app tier.
  - Use consistent hashing with bounded loads.

**Cross-shard queries**
- `SELECT COUNT(*) FROM users` requires querying every shard and summing.
- Solutions:
  - Scatter-gather (parallel query all shards).
  - Precompute aggregates in a separate store.
  - Denormalize hot cross-shard views.

**Cross-shard transactions**
- ACID across shards requires 2PC or Saga. Both add cost.
- Design to avoid: keep related data in the same shard (e.g., all a user's data on one shard).

**Resharding**
- Growing from 4 shards to 8 is a real migration project.
- With consistent hashing + vnodes, less painful but still nonzero.
- Plan for it: dual-write during migration, then cut over.

## Picking the shard key

**Golden question:** *"What single key can I use to co-locate everything I need for one request?"*

- User apps: `user_id` — puts a user's data on one shard.
- Multi-tenant SaaS: `tenant_id` — each customer on their own shard.
- Time-series: NOT `timestamp` (creates one hot shard for the current day). Use `(device_id, timestamp)` composite.
- Chat: `chat_room_id` — messages for one room stay together.

**Bad shard keys:**
- Monotonically increasing IDs (all writes go to newest shard).
- Anything with heavy skew (celebrity users).
- Anything queried across (email if you always look up by email but shard by user_id → every login hits every shard).

## Resharding safely

The battle-tested playbook:
1. Add new shards; leave old ones in place.
2. Introduce a routing layer that knows about both old + new shard assignments.
3. **Dual-write**: writes go to both old and new locations.
4. **Backfill** existing data from old to new shards in the background.
5. **Verify** data matches on both sides.
6. Switch reads to the new shards.
7. Stop writing to old shards.
8. Drop old shards.

This can take weeks. Never do it in a rush.

## When NOT to shard

- You have < 100M rows and < 10k QPS. A single beefy Postgres handles this easily.
- Your access patterns are unpredictable (ad-hoc analytics). Sharding kills flexibility.
- You need cross-entity transactions everywhere.

Vertical scaling + read replicas + caching often beats premature sharding. Real teams put off sharding as long as possible.

## Real-world architectures

- **Instagram** — sharded Postgres by user ID; ~thousands of shards.
- **Discord** — Cassandra with consistent hashing; billions of messages/day.
- **Slack** — sharded MySQL per workspace (natural tenant boundary).
- **Twitter** — Gizzard (Twitter's old sharding framework) over MySQL, then moved to Manhattan (custom DB).
- **DynamoDB** — internally, consistent hashing + vnodes across thousands of nodes.

## Cheat sheet

- **Range sharding** = efficient ranges, risk of hot shards.
- **Hash sharding** = even distribution, no ranges.
- **Consistent hashing** = only ~1/N of keys move on resize. Use vnodes for even distribution.
- **Pick shard key = the ID that co-locates one request's data.** Usually `user_id` or `tenant_id`.
- **Avoid** monotonic keys, celebrity skew, cross-shard queries in hot path.
- **Hot shards** → split hot key + cache + bounded loads.
- **Resharding = dual-write + backfill + verify + cutover.** Multi-week project.
- **Don't shard prematurely.** Vertical + read replicas + cache first.
