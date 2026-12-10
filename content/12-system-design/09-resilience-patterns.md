# Resilience Patterns — Retries, Circuit Breakers, Timeouts, Idempotency

> **One-line summary:** Failures are constant. Resilience patterns keep your system responsive when downstreams misbehave. Master retries + timeouts + circuit breakers + idempotency and 90% of production incidents get boring.

## The failure modes

Every remote call can:
- Succeed.
- Fail fast (connection refused, 500).
- Fail slow (network partition, GC pause on downstream, DB deadlock).
- Succeed but you never hear back (network dropped the response).
- Succeed twice (retry after ambiguity).

Each mode needs a different response.

## Timeouts

**Rule 1: every remote call has a timeout.** No exceptions. Default HTTP clients often have no timeout, meaning your thread can hang forever. Read the docs; set them.

**Rule 2: timeouts should shrink as they cascade.**
- User-facing API: 5s.
- Middle service: 4s (leaves 1s for the API to respond).
- DB call: 2s (leaves 2s for retries + middle service work).

Longer timeouts hide problems and turn spikes into outages.

**Rule 3: distinguish connection timeout from read timeout.**
- Connection: time to establish TCP + TLS. Usually 1-3s.
- Read: time waiting for the response body. Usually 5-30s depending on operation.

## Retries

Retries fix transient failures (network blip, brief overload). They also make things much worse when misused.

**Rule 1: only retry idempotent operations.** Never retry a `POST /charge_card` without an idempotency key.

**Rule 2: use exponential backoff + jitter.**
- Backoff: 100ms, 200ms, 400ms, 800ms, ... (double each time).
- Jitter: add ±25% random variance. Prevents thundering herd.

**Rule 3: cap retries.** 3-5 attempts. After that, fail and let a higher layer (queue, human) handle it.

**Rule 4: don't retry all failures.**
- 4xx (client error): don't retry. Your request is bad; retrying doesn't fix it.
- 5xx transient (503 Service Unavailable): retry.
- Timeouts: retry (but keep budget).
- Connection refused: retry, backoff — server may be starting.

**Retry storm:** downstream slows → callers retry → traffic doubles → downstream slower → more retries → death spiral. Circuit breakers exist to break this loop.

## Circuit breakers

Wrap a call. Track failure rate. If it exceeds a threshold, stop calling for a cool-down period. After that, allow one probe call; if it works, close the circuit.

**Three states:**
- **Closed** — normal. Calls go through.
- **Open** — failing. All calls fail fast (no waiting for downstream timeout).
- **Half-open** — probing. Allow one call to test if downstream recovered.

**Why it matters:** without a breaker, every request sits waiting for its timeout. Your app's threads/workers exhaust. Now upstream (users) can't get any response at all — one dead downstream kills you.

**Libraries:** Netflix Hystrix (deprecated but influential), resilience4j (Java), pybreaker (Python), Polly (.NET), circuitbreaker-js.

**Tuning:**
- Failure threshold: 50-80% of last N requests.
- Rolling window: 10 seconds is common.
- Open duration: 30-60 seconds.
- Half-open probes: 1-3 calls.

## Bulkheads

Like ship compartments — a leak in one doesn't sink the whole ship. Isolate resources per downstream.

**Concrete:** if service A calls B, C, D, use separate thread pools (or connection pools) per callee. When B melts down and saturates its pool, C and D still work.

**Anti-pattern:** one shared thread pool for all downstream calls. One slow downstream drains the pool; everything hangs.

## Idempotency

An operation is **idempotent** if applying it N times has the same effect as applying it once.

- `GET /users/42` — idempotent.
- `PUT /users/42 { name: "Alice" }` — idempotent (overwrites).
- `POST /orders` — NOT idempotent by default (creates new order every time).

**Making POST idempotent (idempotency keys):**
- Client generates a unique key per logical request: `Idempotency-Key: uuid-v4`.
- Server stores (key → result) for N hours.
- On retry, returns the cached result instead of re-executing.
- Stripe, Square, PayPal all support this pattern.

**Store the key + result** with TTL matching your max retry window (typically 24 hours).

## Rate limiting

Limit how many requests a client can make in a time window. Protects you from:
- Buggy clients in retry loops.
- Abusive scrapers.
- Legitimate traffic spikes.

**Algorithms:**
- **Fixed window** — allow N requests per T-second bucket. Simple but bursty at window boundaries.
- **Sliding window log** — timestamp each request, count those in the last T seconds. Accurate; expensive.
- **Sliding window counter** — hybrid; approximate with 2 buckets.
- **Token bucket** — bucket holds N tokens; refills at R tokens/sec; each request consumes 1. Bursts up to N, sustained R.
- **Leaky bucket** — bucket drains at rate R; requests fill it; if full, reject. Smooth output rate.

**Distributed rate limiting:**
- Central store (Redis, Envoy). Atomic INCR + EXPIRE per (client, window).
- Or: per-node local rate limit, tuned to `total_limit / node_count`. Simpler but leaky if load is uneven.

See the worked design in [Rate Limiter](./17-worked-rate-limiter.md).

## Load shedding

Under overload, reject some requests instead of degrading all. Priorities:
- Critical (checkout, payments): serve.
- Important (feed refresh): serve if capacity.
- Nice-to-have (recommendations, analytics): drop first.

**Envoy, Nginx**: return 429 or 503 when queue depth exceeds threshold.

**Adaptive** (Netflix Concurrency Limits, TCP Vegas-style): auto-tune concurrency based on measured latency.

## Backpressure

When you're a consumer being overwhelmed, push back on producers.

- Async queues: producer slows down when consumer lag grows.
- gRPC / HTTP/2: flow control primitives (WINDOW_UPDATE frames).
- Reactive libraries (RxJS, Reactor, Akka Streams): explicit backpressure signals.

**Anti-pattern:** unbounded queues that accept anything and OOM.

## Chaos engineering

Deliberately inject failures in production to verify resilience.

- **Chaos Monkey** (Netflix): kill a random instance.
- **Gremlin, Chaos Mesh**: latency, packet loss, DNS failures, disk fills.
- **Game Days**: manually orchestrated failure drills.

**Golden principle:** if you don't test failure, your recovery paths are theoretical.

## Real-world checklist for any remote call

1. **Timeout** — set aggressively.
2. **Retries** — with exponential backoff + jitter, capped.
3. **Idempotency** — via idempotency key for non-idempotent ops.
4. **Circuit breaker** — around the downstream call.
5. **Bulkhead** — dedicated resource pool.
6. **Fallback** — if the call fails, what do you return? Cached data? Empty response? Degraded feature?
7. **Metrics + alerts** — latency histograms, error rates, circuit-breaker state.
8. **Logging** — structured logs with request IDs to trace across services.

## Cheat sheet

- **Every remote call has a timeout.** Shrink as they cascade.
- **Retries: exponential backoff + jitter, capped at 3-5.** Only for idempotent ops or with idempotency keys.
- **Circuit breakers** prevent retry storms. Closed → Open → Half-open.
- **Bulkheads** isolate resource pools per downstream.
- **Idempotency keys** (Stripe-style) make POST safely retryable.
- **Rate limiting: token bucket for bursts, leaky bucket for smoothing.**
- **Load shedding + backpressure** during overload — drop low-priority work first.
- **Chaos engineering** proves your recovery works.
- **Golden checklist for remote calls:** timeout, retry, idempotency, circuit-breaker, bulkhead, fallback, metrics, logs.
