# Worked Design: Distributed Rate Limiter

> **The design question every API-first company asks.** Master token bucket, sliding window, distributed coordination, and the trade-offs between accuracy and performance.

## Requirements

**Functional:**
- Limit each API key (or IP, or user) to N requests per second (or per minute/hour/day).
- Multiple rate-limit tiers (free = 100/min, paid = 1000/min).
- Different limits per endpoint.
- Return 429 Too Many Requests with `Retry-After` header when limit exceeded.

**Non-functional:**
- Handles 1M+ QPS across the fleet.
- Rate-limit check < 5 ms.
- Small memory footprint (millions of keys).
- Fair under partial failures (fail-open or fail-closed — configurable).

## Estimation

- 1M QPS × 1 check = 1M rate-limit lookups/sec.
- Per-key state: ~20 bytes (last-window counter or bucket state).
- 10M active keys → 200 MB. Fits easily in memory.

## Approaches — the 5 algorithms

### 1. Fixed window counter

- Bucket per (key, window). Increment on each request. Reject when > limit.
- Storage: `INCR key:{id}:{window}; EXPIRE 60`.
- **Pros:** simple, small state (one counter).
- **Cons:** bursty at window boundary — user can send 2x limit in a 1-second span across boundary.

### 2. Sliding window log

- Store timestamp of every request in a sorted set. Count entries in `[now - window, now]`.
- **Pros:** perfectly accurate.
- **Cons:** memory grows with request rate. Expensive for high-QPS keys.

### 3. Sliding window counter (weighted)

- Track counters for current + previous window. Weight previous by how much overlaps current window.
- `count = current_count + previous_count * (1 - elapsed / window)`.
- **Pros:** approximates sliding window with 2 counters. Cheap.
- **Cons:** approximation, ~5% error near boundaries.

### 4. Token bucket

- Bucket holds up to `burst` tokens. Refills at `rate` tokens/sec.
- Each request consumes 1 token. If bucket empty → reject.
- **Pros:** allows bursts up to `burst`, sustained `rate`. Great for APIs.
- **Cons:** two params (rate + burst) — more to tune.

### 5. Leaky bucket

- Bucket drains at `rate` requests/sec. New requests fill it.
- If bucket full → reject.
- **Pros:** smooth output rate; no bursts through.
- **Cons:** rejects legitimate bursts. Feels harsh to users.

**Interview default:** **token bucket** for user-facing APIs (bursts are natural). **Sliding window counter** for backend protection where smoother is better.

## High-level architecture

```
[Client] → [Gateway / Ingress] --+
                                 |
                     +-----------+---------+
                     v                     v
              [Rate Limiter    (embedded or sidecar)]
                     |
                     v
              [Rate-limit state store]
                     |
              +------+---------------+
              v      v               v
        Local in-mem  Redis      Custom DHT
```

## Storage: Redis is the workhorse

**Token bucket in Redis (atomic Lua script):**
```lua
-- KEYS[1] = bucket key, ARGV = { now, rate, burst, cost }
local bucket = redis.call("HMGET", KEYS[1], "tokens", "last")
local tokens = tonumber(bucket[1]) or ARGV[3]
local last = tonumber(bucket[2]) or ARGV[1]

local elapsed = ARGV[1] - last
tokens = math.min(ARGV[3], tokens + elapsed * ARGV[2])
last = ARGV[1]

if tokens >= ARGV[4] then
  tokens = tokens - ARGV[4]
  redis.call("HMSET", KEYS[1], "tokens", tokens, "last", last)
  redis.call("EXPIRE", KEYS[1], math.ceil(ARGV[3] / ARGV[2]) * 2)
  return 1
end
return 0
```

Atomic, ~100 us per check.

**Sliding window counter in Redis:**
```
INCR key:{id}:{current_minute}
GET key:{id}:{previous_minute}
compute weighted count
```

## Distributed considerations

**Problem:** 100 API servers each check independently. They can each let through `limit`, so the actual global rate is 100× limit.

**Solution 1: centralized Redis.** All servers check the same Redis. Adds ~1 ms per request.

**Solution 2: local sharded rate limits.** Divide global limit by node count: 1000 QPS global / 100 nodes = 10 QPS per node local limit. Simpler; less accurate when load is uneven.

**Solution 3: hybrid — local approximation with periodic sync.** Each node tracks locally; syncs counts to Redis every 100 ms. Global count = sum of node counts. Trade-off: some over-shoot within sync window.

Popular choice: **sharded Redis** for large-scale multi-tenant APIs.

## Handling multiple limits

A request may consume multiple quotas:
- Global rate (10k req/sec).
- Per-user (1000/hour).
- Per-endpoint (100/sec on `/expensive-api`).

Check all in one Lua script or one round-trip. Reject if any exceed. Return the tightest `Retry-After`.

## Fail-open vs fail-closed

If Redis is unavailable:
- **Fail-open** — allow all requests. Prioritize availability. Risk: overload during Redis outage.
- **Fail-closed** — reject all. Prioritize protection. Risk: reject legitimate traffic.
- **Circuit breaker + local fallback** — best of both. If Redis errors > threshold, switch to conservative local rate limit.

## Response format

```
HTTP/1.1 429 Too Many Requests
Retry-After: 30
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1704067260
```

Standard headers so client libraries can auto-backoff.

## Real-world implementations

- **Cloudflare / AWS API Gateway:** managed L7 rate limiting.
- **Envoy** (service mesh): distributed rate limit filter with Redis backend.
- **Kong, Tyk, Ambassador:** API gateways with plugins.
- **Stripe / GitHub APIs:** publish their algorithm publicly. Both use token bucket.
- **Nginx:** built-in `limit_req` (leaky bucket) module.

## Advanced: adaptive rate limiting

Instead of static limits, adapt based on system load:
- Measure downstream latency. If p99 exceeds SLA → tighten limits.
- TCP Vegas-style additive-increase, multiplicative-decrease.
- Netflix concurrency-limits library.

## Interview follow-ups

- **"How do you rate-limit fairly across users of different traffic patterns?"** — hierarchical: global cap + per-user cap.
- **"How do you detect DDoS?"** — anomaly detection on request patterns per IP/ASN. Cloudflare/AWS Shield do this.
- **"How do you handle a burst of 10k requests from one user at second 0 and 0 for the rest of the minute?"** — token bucket with `burst = 10k, rate = 100/sec`. Bucket depletes; next request rejected until refill.
- **"How do you deploy a rate limit change without dropping traffic?"** — new limits stored in config service (etcd). Servers hot-reload. Redis state is per-window, so old windows expire naturally.
- **"What if my API has one hot endpoint that gets 90% of traffic?"** — endpoint-specific limits. Isolate its rate limit key from global. Consider dedicated Redis for that endpoint.

## Cheat sheet

- **Token bucket** for user-facing APIs (bursts okay). **Sliding window counter** for backend protection.
- **Fixed window is bursty at boundaries;** sliding window log is accurate but memory-heavy.
- **Redis + Lua script** for atomic distributed rate limits. ~100 us per check.
- **Sharded local + periodic sync** as a scaling option; sharded Redis as the default.
- **Fail-open vs fail-closed** — configurable per-endpoint. Circuit breaker is the safest middle ground.
- **Return 429 + `Retry-After` + `X-RateLimit-*` headers.**
- **Multi-limit checks in one script; reject on tightest.**
- **Interview flag: always specify algorithm + storage + distributed strategy + failure mode.**
