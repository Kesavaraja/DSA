# Worked Design: News Feed (Twitter, Instagram, Facebook)

> **The classic "fanout" problem.** Every social product interviews on this. The core tension: precompute reads to be fast (fanout on write) vs. compute at read time (fanout on read). Real systems do both — a hybrid.

## Requirements

**Functional:**
- Post a text/photo/video.
- View a chronological (or ranked) feed of posts from followed users.
- Follow / unfollow.
- Like, comment (secondary).
- Notifications on interactions (secondary).

**Non-functional:**
- 500M DAU (Twitter-scale).
- Average user follows 300 people.
- Average user reads feed 20x/day.
- p99 feed read < 500 ms.
- Posts are eventually consistent (few seconds is fine).
- Feed can be "hours stale" for inactive users.

## Estimation

- **Writes (new posts):** 500M DAU × 2 posts/day = 1B posts / day = ~11k QPS avg, 30k peak.
- **Reads (feed loads):** 500M × 20 = 10B / day = ~115k QPS avg, ~350k peak.
- **Fanout writes** (if precomputed): 11k posts × 300 followers = 3.3M writes/sec avg. That's the challenge.
- **Storage per post:** 500 bytes (text) + media reference. 1B/day × 500 B = 500 GB/day text alone. 5 years = ~1 PB.

## High-level design (hybrid fanout)

```
[Client] → [CDN (media)] → [LB] → [API Servers]
                                       |
                    +------------------+------------------+
                    v                  v                  v
              [Post Service]    [Feed Service]     [User Service]
                    |                  |                  |
                    v                  v                  v
              [Posts DB (Cassandra)]  [Feed cache        [Follow graph
                    |                   (Redis, per user)] (Cassandra/DB)]
                    |
                    v
              [Kafka: post events]
                    |
                    v
             [Fanout workers]
                    |
                    v
             [Feed cache updates]
```

## The 3 approaches to feed generation

### Approach 1: Fanout on read (pull model)

- Store posts by author.
- When user reads feed: look up who they follow, fetch recent posts from each, merge, sort, return.
- **Pros:** cheap writes (one write per post). Storage doesn't blow up.
- **Cons:** feed reads are expensive. If you follow 1000 people, that's 1000 fetches per feed load.

### Approach 2: Fanout on write (push model)

- On post: for each follower, prepend to their materialized feed cache.
- Feed read: single Redis LRANGE. O(1).
- **Pros:** blazing fast reads.
- **Cons:** write amplification. Justin Bieber posts once → 100M inserts. Wastes storage for inactive followers.

### Approach 3: Hybrid (what real systems do)

- **Fanout on write** for normal users (< some threshold like 10k followers).
- **Fanout on read** for celebrities.
- On feed read: get precomputed feed + query recent posts from every celebrity followed + merge.

This is Twitter's approach in a nutshell. Instagram similar.

## Data model

**Posts (Cassandra — write-heavy, wide-column):**
```
Partition key: user_id
Cluster key: post_id (time-sortable, Snowflake)
Columns: text, media_urls[], created_at, ...
```
Query: `SELECT * FROM posts WHERE user_id = ? ORDER BY post_id DESC LIMIT 20`.

**Follow graph (Cassandra):**
```
followers(user_id, follower_id)  — who follows you
following(user_id, following_id) — who you follow
```
Duplicated for both directions to avoid joins.

**Feed cache (Redis, per user):**
```
Key: feed:{user_id}
Value: sorted set (score = post timestamp, member = post_id)
```
Trimmed to last N posts (typically 1000).

**Timeline denormalization option (Cassandra):**
```
timeline(user_id, post_id, author_id, snippet, ...)
```
For users whose active window is longer than the cache holds.

## Post flow (write path)

1. Client POSTs to `/posts`.
2. API validates, stores in Posts DB.
3. Emits `post.created` to Kafka.
4. **Fanout worker** consumes event:
   - Looks up author's follower count.
   - If < 10k: for each follower, LPUSH to their feed cache. Trim to 1000.
   - If >= 10k: skip fanout; celebrity path.
5. Return success to client (before fanout completes).

## Feed read flow

1. Client GETs `/feed`.
2. API service:
   - Fetches user's feed cache (Redis LRANGE 0 to N).
   - Fetches follow list, filters for celebrities (cached).
   - Queries each celebrity's recent posts (past X hours).
   - Merges + sorts + trims to page size.
   - Returns.
3. Backfill cache miss: if feed cache is empty (dormant user), reconstruct on-demand.

Latency budget: 400 ms
- Redis fetch: 5 ms.
- Celebrity queries (parallel): 50 ms.
- Merge + sort: 5 ms.
- Rendering / marshaling: 50 ms.
- Everything else (network etc): 290 ms.

## Ranking (post-chronological era)

Modern feeds are not chronological. They're ranked by predicted engagement.

**Simplified pipeline:**
1. Candidate generation — gather ~500 posts from various sources (follows, groups, ads, suggested).
2. Ranking — ML model scores each: `P(user will engage | user, post, context)`.
3. Filtering — remove seen posts, blocked content, policy violations.
4. Diversification — don't show 10 posts from the same person.
5. Ad insertion — inject sponsored posts at ranked positions.

Ranking model: typically a large NN trained on click/engagement data. Latency-tight: < 100 ms for 500 candidates.

## Handling media

Photos and videos are the bulk of bytes:
- Client uploads to a **signed S3 URL** directly (bypasses your servers).
- Async pipeline transcodes to multiple resolutions.
- CDN serves media at edge; API only serves post metadata.

## Caching strategy

- **Feed cache in Redis** per active user (kept warm for 30-day active users; cold users regen on demand).
- **User profile cache** in Redis (avatar, name, bio) — read on every feed render.
- **Post cache** — hot posts (recent, high-engagement) in Redis.
- **Follow-graph cache** — following list per user.

Redis cluster: 100+ nodes at Twitter scale. Sharded by user_id.

## Consistency

- Followers see new posts in seconds (fanout latency).
- Unfollow is not instant — your feed may still show recent posts from the ex-follow until cache expires. Acceptable.
- Delete post — soft delete (mark tombstone), lazy remove from caches. Or hard delete + reprocess.

## Failure modes

- **Fanout worker fails** — Kafka retries. Message eventually processed. Some fanout latency.
- **Redis dies** — feed reads fall back to fanout-on-read (slow but functional). Warm cache from Kafka replay on recovery.
- **Cassandra hot partition** (celebrity author) — split into virtual sub-partitions (`user_id + hash_bucket`).
- **Region outage** — Twitter runs multi-region active-active. DNS + geo-routing sends users to healthy region.

## Scaling numbers to defend

- 500M DAU, 300 avg follows, 2 posts/day → ~1B fanout writes/day → 12k QPS fanout worker throughput. Manageable with 100-1000 fanout workers, partitioned by author_id.
- Feed reads: 115k QPS with 95%+ served from Redis → 5k QPS to Cassandra. Sized DB cluster (~50 nodes, RF=3).

## Interview follow-ups

- **"How do you support 100M followers on one account (Elon Musk)?"** — celebrity path: fanout-on-read.
- **"How do you rank posts?"** — ML-based scoring with candidate → rank → filter → diversify pipeline.
- **"How do you show a user's own posts in their feed?"** — writer's own feed is a special fanout that includes their post.
- **"How do you handle deletes?"** — tombstone in Posts DB, lazy invalidate caches.
- **"How do you personalize?"** — user embeddings + candidate embeddings, dot product for score.

## Cheat sheet

- **Hybrid fanout: push for normal users, pull for celebrities.**
- **Cassandra for posts + follows (wide-column, write-heavy).**
- **Redis for per-user feed cache.**
- **Kafka for async post-event fanout.**
- **Client uploads media direct to S3; CDN serves.**
- **Rank with ML pipeline (candidates → score → filter → diversify).**
- **Feed reads should be O(1) — Redis fetch — 95% of the time.**
- **Interview flag: always name the celebrity problem and its hybrid solution.**
