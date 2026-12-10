# System Design Primer — Bridging from DSA to Big Systems

> **One-line summary:** DSA teaches you to build components; system design teaches you to combine components into systems that scale. This chapter is the DSA-to-system-design bridge — enough to survive junior/mid-level design questions and know what to study next.

## What system design interviews test

System design interviews (usually 45-60 min) test your ability to:
1. **Clarify requirements** — functional (what) and non-functional (scale, latency, availability, consistency).
2. **Estimate scale** — back-of-envelope reads/writes per second, storage.
3. **Sketch high-level architecture** — clients, load balancers, services, databases, caches, queues.
4. **Drill into components** — pick which DS + algorithm + storage tech.
5. **Discuss tradeoffs** — CAP theorem, latency vs consistency, cost vs performance.

Junior interviews often blend DSA + a "small" design (LRU cache, rate limiter, URL shortener). Senior interviews are full 45-min design rounds.

## The 6-step framework (RESHAPE)

1. **Requirements clarification** (5 min)
2. **Estimation** (5 min) — QPS, storage, bandwidth
3. **API design / high-level components** (10 min)
4. **Data model** (5 min) — SQL schema or NoSQL doc shape
5. **Deep dive** (15 min) — pick 1-2 tricky components; discuss algorithms, DS, sharding
6. **Handle scale / edge cases** (5 min) — bottlenecks, failure modes, monitoring

## Core building blocks

Every design question composes these:

| Component | Role | Typical technologies |
|---|---|---|
| Load balancer | Distributes traffic | Nginx, HAProxy, AWS ALB |
| Application servers | Business logic | Node.js, Python, Java services |
| Cache | Reduces DB load, improves latency | Redis, Memcached |
| Database (SQL) | Relational, ACID | PostgreSQL, MySQL |
| Database (NoSQL) | KV, wide-column, document | DynamoDB, Cassandra, MongoDB |
| Object store | Blobs, images, videos | S3, GCS, Azure Blob |
| Message queue | Async processing, buffering | Kafka, RabbitMQ, SQS |
| Search index | Full-text, faceted search | Elasticsearch, Solr |
| CDN | Static asset edge caching | Cloudflare, Fastly, CloudFront |
| WebSocket layer | Push, chat, live updates | Socket.io, custom |
| Analytics DB | OLAP, time-series | ClickHouse, BigQuery, InfluxDB |

## Where DSA meets system design

Every "algorithms" concept has a system-design counterpart:

| Algo concept | System-design usage |
|---|---|
| LRU cache | In-app cache; Redis with `allkeys-lru` |
| Bloom filter | Cache-miss short-circuit; safe-browsing blacklists |
| Consistent hashing | Sharding keys across N servers with minimal reshuffling on scale up/down |
| Trie | Autocomplete backends |
| Skip list | Redis sorted sets |
| B+ Tree | Database indexes |
| LSM tree | Write-heavy KV stores (Cassandra, RocksDB) |
| Heap | Priority queues, scheduling, rate limiters |
| Union-Find | Community detection, group merging |
| Rate limiting (sliding window) | API gateways (Kong, Cloudflare) |
| Merkle tree | Bitcoin/Ethereum block integrity, git |
| MapReduce (D&C) | Batch data processing (Hadoop, Spark) |

## CAP Theorem (memorize)

In a distributed system, you can have any TWO of:
- **Consistency** — every read returns the most recent write (or an error).
- **Availability** — every request gets a (non-error) response, without guarantee it's the latest data.
- **Partition tolerance** — the system continues to operate despite network partitions.

In reality partitions happen, so it's really **CP vs AP** (choose consistency or availability during partitions).

- **CP examples:** HBase, MongoDB (with strong consistency), Zookeeper.
- **AP examples:** Cassandra, DynamoDB (eventually consistent mode), Riak.

## Latency numbers everyone should know (Jeff Dean)

| Operation | Time |
|---|---|
| L1 cache reference | 0.5 ns |
| L2 cache reference | 7 ns |
| Main memory reference | 100 ns |
| SSD random read | 100 us |
| Round trip in same DC | 500 us |
| Read 1 MB sequentially from memory | 250 us |
| Read 1 MB from network | 10 ms |
| Read 1 MB from SSD | 1 ms |
| Round trip California -> Netherlands | 150 ms |

Memorize the ratios: RAM is ~1000x faster than SSD, which is ~10x faster than network, which is ~10-100x faster than cross-continent.

## Estimation math

- **1 QPS = ~86.4K per day = ~2.6M per month.**
- **1 GB / month bandwidth = ~380 KB/sec sustained.**
- **86,400 seconds in a day.**
- Twitter: ~7000 tweets / sec avg.
- Facebook: ~10^9 users, ~10^12 photos.
- Google Search: ~40,000 queries / sec.

## Common design questions to prep

- Rate limiter
- URL shortener (bit.ly)
- Pastebin
- Twitter feed / news feed
- Instagram / photo sharing
- WhatsApp / messaging
- Uber / ride matching
- Distributed KV store
- Web crawler
- Search engine (mini)
- Video streaming (Netflix / YouTube)
- Notification service
- Payment system

## Suggested reading

- **[System Design Primer](https://github.com/donnemartin/system-design-primer)** — the definitive free open-source resource.
- **Designing Data-Intensive Applications** (Martin Kleppmann) — the bible.
- **System Design Interview** (Alex Xu) — Vol 1 and Vol 2 walk through popular questions.
- **[High Scalability blog](http://highscalability.com/)** — real architectures of famous companies.
- **Papers:** Google's Bigtable, Amazon's Dynamo, Facebook's Cassandra, MapReduce.

## Quick-recall cheat sheet

- **Every design question = clarify + estimate + sketch + deep-dive + tradeoffs.**
- **CAP theorem: pick CP or AP during partitions.**
- **Latency: RAM << SSD << network << cross-DC. Ratios ~1000x each hop.**
- **Choose the right storage:**
  - Relational: SQL (Postgres).
  - Wide-column write-heavy: Cassandra.
  - KV low-latency: Redis (cache) or DynamoDB (durable).
  - Blob: S3.
  - Time series / analytics: ClickHouse, BigQuery.
- **DSA concepts show up as system components:** LRU (Redis), Bloom (SSTable check), consistent hashing (sharding), skip list (ZSET), B+ Tree (indexes).
- **Junior interviews:** understand at "components" level. **Senior:** understand at "why-this-tradeoff" level.
