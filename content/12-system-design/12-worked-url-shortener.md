# Worked Design: URL Shortener (bit.ly, tinyurl)

> **The gentlest famous design question.** Master this one; the pattern (shortcode generation + KV lookup + analytics) shows up in many disguises.

## Requirements

**Functional:**
- POST long URL → return short URL (6-8 char slug).
- GET short URL → 301 redirect to long URL.
- (Optional) custom aliases.
- (Optional) expiring links.
- Analytics: click count per short URL.

**Non-functional:**
- 100M new URLs / day (moderate scale).
- 10:1 read-to-write ratio → 1B redirects / day.
- p99 redirect latency < 100 ms globally.
- Availability 99.99%.
- URLs never lost.

## Estimation

- Writes: 100M / day = **1200 QPS avg, ~3600 QPS peak**.
- Reads: 1B / day = **12k QPS avg, ~40k QPS peak**.
- Storage: 500 bytes / URL × 100M / day × 365 × 5 years = **90 TB over 5 years**.
- Bandwidth writes: 500 B × 1200 QPS = **600 KB/s**.
- Bandwidth reads (redirect body ~= 500 B): 12k × 500 = **6 MB/s** — trivial.

## High-level design

```
[Client] → [CDN] → [Load Balancer (L7)] → [API Servers]
                                            |
                          write path        |       read path
                              v             v           v
                        [ID Generator]  [Redis Cache] --+
                              |             |
                              +---> [KV DB (DynamoDB / sharded Postgres)]
                                            |
                                            v
                                   [Analytics pipeline (Kafka → ClickHouse)]
```

## API

```
POST /shorten
Body: { "url": "https://long.example.com/...", "alias": "optional" }
Response: { "short": "https://sho.rt/aBc7dEf" }

GET /:code
→ 301 Location: <long URL>
```

## Short-code generation — the meaty question

You have three main strategies:

**1. Random base-62 (a-z A-Z 0-9)**
- 6 chars = 62^6 = 56 billion combinations.
- 7 chars = 62^7 = 3.5 trillion. Plenty for 5 years.
- Collision handling: check DB before commit; on collision, retry with new random.
- Downside: at high scale, collision rate grows and reads-before-writes limit throughput.

**2. Sequential ID + base-62 encode**
- Increment a counter (auto-increment ID or Snowflake ID).
- Encode ID in base-62.
- Pros: no collisions, dense.
- Cons: enumerable ("sequential URLs = data leak" — attacker can walk the space); needs coordination for the counter.

**3. Pre-generated pool (best of both)**
- Background job pre-computes random 7-char codes, stores in an "available" table.
- API pops from the pool atomically.
- Pros: no runtime collision check; sequential-free.
- Cons: extra job to keep pool topped up.

**Interview answer:** start with random base-62 with collision retry. If the interviewer pushes on throughput or enumeration, evolve to pre-generated pool.

## Database choice

- **Access pattern:** 99% is `code → long URL` lookup. Ideal KV workload.
- **Options:** DynamoDB, Cassandra, sharded Postgres, or MySQL.
- **Pick DynamoDB** (or Cassandra) for: auto-scaling, global replication, single-digit ms lookup.
- **Sharded Postgres** works too. Shard by hash(code).

**Schema (KV):**
```
code (PK) | long_url | created_at | expires_at | user_id | clicks
```

## Caching

Read-heavy workload → aggressive cache.

- **CDN edge cache** — cache the 301 response by URL for popular links. Cache-Control: public, max-age=3600.
- **Redis** in front of DB — LRU, holds ~10M hottest links (~5 GB).
- **App-tier LRU** — 1000-entry local cache in each API server.

Expected: 90% CDN hit → 8% Redis hit → 2% DB hit. DB QPS drops from 40k to 800.

## The redirect flow

1. Client GETs `sho.rt/aBc7dEf`.
2. CDN checks its cache. Miss → forward to origin LB.
3. LB → API server.
4. API checks Redis. Miss → check DB.
5. Return 301 Location with cache headers.
6. Fire-and-forget: emit `{code, timestamp, ip, ua}` to Kafka for analytics.

**Don't wait for analytics.** Kafka producer is async; if Kafka is down, log locally and retry.

**301 vs 302:**
- 301 (permanent) — browsers cache aggressively. Best for URLs that never change.
- 302 (temporary) — no caching. Use if the URL might change or you need accurate click counts (each click hits your servers).
- **Common choice: 302** to keep click analytics accurate; use 301 only for very high-traffic static shorteners.

## Analytics pipeline

- API server → Kafka topic `clicks` (partition by short code).
- Kafka Streams / Flink consumer → aggregates counts per code per minute.
- Writes to ClickHouse (or BigQuery) for OLAP queries.
- Dashboard: per-code clicks over time, referrers, geos.

Do NOT compute analytics in the redirect hot path.

## Custom aliases

- Same schema; user provides `alias`.
- Check uniqueness before commit.
- Rate-limit alias requests to prevent squatting.

## Expiring links

- `expires_at` column.
- On lookup: if expired, return 404.
- Background job cleans up expired rows (soft delete first, hard delete after 30 days for auditability).

## Failure modes to discuss

- **DB down** — reads served from cache (if hit). New writes fail. Return 5xx with retry-after.
- **Redis down** — reads fall through to DB. QPS on DB jumps 20x. DB should be sized to handle it OR use circuit breaker to shed load.
- **Kafka down** — analytics pipeline lags. Redirects still work. Alert on Kafka lag.
- **Region outage** — global LB routes to another region. DB is multi-region (DynamoDB Global Tables, Aurora Global, or CockroachDB).

## Security

- Rate-limit `/shorten` per API key + per IP.
- Malicious URL detection: scan against Google Safe Browsing before storing.
- Don't allow shortening of internal / private IP URLs (SSRF risk).
- Log all creations for compliance / takedown.

## Follow-up questions the interviewer will ask

- **"How do you support 100x more traffic?"** — horizontal scale via more DynamoDB read capacity, more CDN capacity, add more API servers behind LB. Nothing structural changes.
- **"How would you make the short URL predictable per user?"** — hash(user_id + long_url) as base-62. But breaks the pre-generated pool. Discuss trade-off.
- **"How do you handle 1M req/sec bursts?"** — increase CDN cache TTL, over-provision Redis, use DynamoDB on-demand mode. If truly extreme, front with a queue + write-behind.
- **"Analytics require exactly-once counting — how?"** — Kafka + idempotent consumer with deduplication window in ClickHouse.

## Cheat sheet

- **Base-62 codes.** 7 chars = 3.5 trillion — enough for years.
- **KV database (DynamoDB) for the mapping.**
- **CDN + Redis + app-cache layered.** Aim for 98%+ cache hit rate.
- **Analytics via Kafka + ClickHouse**, async off the hot path.
- **302 for accurate analytics, 301 for max caching.**
- **Multi-region DynamoDB for global availability.**
- **Rate-limit shortening; scan URLs against Safe Browsing.**
- **Design pattern generalizes to: any "public code → private resource" lookup service.**
