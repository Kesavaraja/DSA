# Caching Strategies

> **One-line summary:** A cache trades a small amount of memory for a huge speedup by keeping hot data close to where it's needed. Every real system has 3-5 caching layers. Get them right and your database load drops 10-100x.

## The caching stack

From user to database:

| Layer | Where | Typical hit rate | Latency | Sample tech |
|---|---|---|---|---|
| Browser cache | Client | Very high (static assets) | 0 ms | HTTP headers |
| CDN | Edge PoPs | 85-95% (static) | 10-50 ms | Cloudflare, Fastly, CloudFront |
| Reverse proxy | Origin edge | 50-80% | 1-5 ms | Varnish, Nginx |
| App-tier cache | Same VM | Very high (hot config) | 100 ns | In-process Map/LRU |
| Distributed cache | Same DC | 90%+ | 1 ms | Redis, Memcached |
| DB internal cache | Inside DB | 90%+ | 100 us | InnoDB buffer pool, Postgres shared_buffers |

The right question is *where* to cache — usually multiple layers. Every miss to the DB gets more expensive as the DB heats up.

## The 4 caching write policies

**1. Cache-aside (lazy loading)** — most common.
- App reads from cache. Miss → read DB → write to cache.
- Writes go direct to DB; app invalidates or updates cache.
- Pros: simple; cache holds only requested data.
- Cons: cold cache = slow first request; stale reads if invalidation missed.

**2. Read-through** — cache handles the DB read.
- App calls cache. Cache handles miss internally.
- Pros: app code is simpler.
- Cons: needs a smart cache (few systems do this natively).

**3. Write-through** — writes go to both cache and DB synchronously.
- Pros: cache always fresh.
- Cons: writes are slower; cache holds cold data too.

**4. Write-back (write-behind)** — writes go to cache, DB updated async.
- Pros: fastest writes.
- Cons: risk of data loss on cache failure; complex.

**In practice:** cache-aside for 80% of cases. Write-through for read-heavy hot data. Write-back only where you can tolerate some loss (metrics, counters).

## Cache eviction policies (recap)

- **LRU (Least Recently Used)** — default and dominant. Works well for most access patterns.
- **LFU (Least Frequently Used)** — better when some items are much hotter than others.
- **TTL (Time To Live)** — expire after N seconds regardless of use. Combine with LRU.
- **TinyLFU / W-TinyLFU** — Caffeine's default, state-of-the-art for read-heavy workloads.
- **FIFO / random** — rarely optimal but sometimes chosen for simplicity.

Redis lets you configure per-key TTL and a global policy (`allkeys-lru`, `volatile-lru`, `allkeys-lfu`, etc.).

## Cache invalidation — "the two hard things"

> Phil Karlton: *"There are only two hard things in computer science: cache invalidation and naming things."*

Strategies:
- **TTL** — auto-expire after N seconds. Simplest. Accepts staleness within TTL window.
- **Write-through invalidation** — on DB write, immediately delete or update the cache entry.
- **Event-driven** — DB emits a change event (CDC, e.g. Debezium); cache listens and updates.
- **Versioned keys** — cache key includes a version; bump the version to invalidate everything.

**Never do:**
- Cache TTL of forever.
- Invalidate via cache-server-side timer (no way to sync across nodes).
- Rely on the app to *always* invalidate on writes (people forget, race conditions bite).

## Cache stampede (thundering herd)

**Scenario:** cached value expires. 1000 concurrent requests all miss simultaneously. All 1000 hammer the DB, computing the same value.

**Solutions:**
- **Locking / single-flight** — only one request computes the value; the rest wait.
- **Probabilistic early expiration** — refresh the cache slightly before TTL expires so the recompute is single-threaded.
- **Stale-while-revalidate** — serve stale value while a background job refreshes.
- **Request coalescing** — CDN / Varnish do this automatically.

Interviewers love this question. Prepare an answer.

## Cache penetration

**Scenario:** attacker requests keys that don't exist in DB. Every request is a cache miss, then a DB miss, then no cache update. DB overwhelmed.

**Solutions:**
- **Negative caching** — cache "not found" for a short TTL.
- **Bloom filter** in front — if Bloom says "not in DB", skip both cache and DB (see [Bloom Filters](../08-advanced/02-bloom-filters.md)).

## Cache avalanche

**Scenario:** many keys expire at the same time. DB gets hit by a wall of misses.

**Solutions:**
- **Jitter TTLs** — instead of `TTL = 300s`, use `300 + random(0-60)`. Spreads expirations.
- **Multi-tier caching** — L1 (in-process) softens the blow to L2 (Redis).

## Redis vs Memcached

| Feature | Redis | Memcached |
|---|---|---|
| Data structures | Strings, lists, sets, sorted sets, hashes, streams, bitmaps, HyperLogLog | Strings only |
| Persistence | RDB snapshots + AOF | None |
| Replication | Yes (leader-follower + Sentinel/Cluster) | External only |
| Clustering | Native (Redis Cluster) | Client-side sharding |
| Threading | Single-threaded (per shard) | Multi-threaded |
| Typical latency | < 1 ms | < 1 ms |

**Default choice: Redis.** Memcached wins for pure LRU string caching with maximum throughput per box; Redis wins for anything else.

## CDN specifics

CDNs cache static (and increasingly dynamic) content at edge locations close to users.

Key concepts:
- **Cache-Control HTTP header** drives client + CDN caching. `public, max-age=31536000, immutable` for versioned assets.
- **Versioned URLs** for busting: `/app-v3.2.1.js` rather than `/app.js?v=3.2.1`.
- **Purge APIs** for explicit invalidation. Cloudflare purge is < 300 ms globally.
- **Origin shield** — extra intermediate cache layer to protect origin from CDN misses.

## What to cache

**Always cache:**
- Public static assets (JS/CSS/images).
- Popular read-heavy content (top posts, product pages).
- Aggregations (leaderboards, counts).
- Auth tokens and session state.

**Careful:**
- User-specific data — cache per-user keys, keep TTLs short.
- Frequently changing data — TTL too long = stale bugs.

**Never:**
- Sensitive data at CDN or shared caches (PII, credentials).
- Anything you can compute cheaply.

## Cheat sheet

- **Cache-aside** is the default write policy. Write-through / write-back for special cases.
- **LRU is the workhorse.** TinyLFU wins on benchmarks for read-heavy workloads.
- **Invalidation strategies:** TTL, write-through delete, event-driven CDC, versioned keys.
- **Guard against:** stampede (single-flight or early refresh), penetration (Bloom filter, negative cache), avalanche (jitter TTLs).
- **Redis** for structured data + persistence. **Memcached** for pure high-throughput LRU.
- **Multi-tier:** browser → CDN → reverse proxy → app → distributed cache → DB. Each layer softens the blow to the next.
- **Interview signal:** always mention cache invalidation as a hard problem. Bonus points for stampede protection.
