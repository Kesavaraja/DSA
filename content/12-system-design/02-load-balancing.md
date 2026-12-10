# Load Balancing

> **One-line summary:** A load balancer distributes incoming traffic across many backend servers so no single one melts down. Every serious system has at least one, usually several stacked in layers.

## Why it exists

One server has finite capacity. When traffic exceeds it, you either scale vertically (bigger box, expensive, capped) or horizontally (many boxes, need a distributor). The distributor is the load balancer.

Beyond raw distribution, LBs also give you:
- **High availability** — hide dead backends from clients.
- **Zero-downtime deploys** — drain traffic from a node before restarting.
- **A/B testing** — route 1% of traffic to a new version.
- **TLS termination** — offload HTTPS from your app servers.
- **Rate limiting / DDoS filtering** — centralized policy point.

## L4 vs L7

**L4 (transport layer, TCP/UDP)**
- Routes based on IP + port. Doesn't inspect the request body.
- Extremely fast. Millions of connections per LB. Low overhead.
- Examples: AWS NLB, Google GLB in L4 mode, HAProxy in TCP mode.
- Use for: raw TCP services, WebSocket, gRPC streaming, database proxies.

**L7 (application layer, HTTP/gRPC)**
- Inspects HTTP headers, path, body. Can route `/api/*` to one pool, `/images/*` to another.
- Slower (needs to parse). Uses more CPU/memory.
- Examples: Nginx, HAProxy in HTTP mode, AWS ALB, Envoy, Traefik.
- Use for: microservices, path-based routing, header-based canary, TLS termination.

**Layered:** typical production setup is L4 (edge) → L7 (app-aware) → services. Cloudflare in front, AWS ALB behind, service mesh (Envoy) inside.

## Load-balancing algorithms

| Algorithm | How | When to use |
|---|---|---|
| **Round-robin** | Rotate through backends. | Uniform-cost requests, homogeneous backends. |
| **Weighted round-robin** | Assign weights; bigger boxes get more traffic. | Heterogeneous backend sizes. |
| **Least connections** | Send to the backend with fewest active connections. | Long-lived connections, variable request cost. |
| **Least response time** | Send to the fastest-responding backend. | Latency-sensitive services. |
| **IP hash** | Hash client IP → backend. Sticky by client. | Session affinity when app is stateful. |
| **Consistent hashing** | Hash request key → backend on a ring. | Caches, sharded services. Minimizes reshuffling on add/remove. |
| **Random** | Random backend. | Baseline; surprisingly good for uniform loads. |
| **Power of two choices** | Pick 2 random, choose less-loaded. | Better than random, cheaper than global least-loaded. |

Modern LBs default to **least connections** or **round-robin**. Netflix Ribbon, Envoy, and Nginx all offer these plus power-of-two.

## Health checks

An LB must know which backends are alive. Two styles:
- **Active** — LB pings backend every N seconds; mark dead after M failures.
- **Passive** — LB tracks real request failures; mark dead when error rate spikes.

Best practice: both. Active catches slow deaths; passive catches sudden ones.

**Health-check endpoint pattern**
- `/health` — cheap; returns 200 if process is alive.
- `/ready` — expensive; checks DB, cache, downstream deps. Returns 200 if truly ready.
- LBs check `/health`; orchestrators (Kubernetes) check `/ready` before routing.

## Sticky sessions (session affinity)

Route the same client to the same backend across requests. Options:
- **IP-based hashing** — simple, but bad for NAT/mobile users (same IP for many).
- **Cookie-based** — LB inserts a cookie naming the backend.
- **Application session in cache** — better still: store session in Redis, and any backend can pick up any request.

Stickiness is a design smell. Aim for stateless backends + external session store. Real-world exceptions: WebSockets, long polls, upload-in-progress state.

## Global vs regional LB

**Regional LB** — inside one datacenter or region. Routes to local backend fleet.

**Global LB** — routes users to their nearest region. Uses:
- **DNS-based** (AWS Route 53 geolocation, GeoDNS) — cache-friendly but slow to update.
- **Anycast IP** — same IP announced from multiple regions; BGP routes to nearest. Cloudflare, Google, Fastly use this.

Cross-region traffic is 100-200 ms; keep users local when you can.

## Failure modes to discuss in interviews

- **LB itself dies** — need redundancy (active-passive with VRRP, or active-active with anycast).
- **All backends fail** — LB should fail fast, not queue infinitely. Return 5xx immediately.
- **Split brain** (with sticky sessions) — some clients pinned to a dead backend. Use short TTLs.
- **Cache stampede** on LB restart — sudden flood of "cold" connections. Warm up via ramp-up or connection pooling.
- **Slowloris / connection exhaustion** — attacker holds many slow connections. Enforce per-IP connection limits + short header timeouts.

## Real-world stacks

- **Cloudflare / Fastly / Akamai** — global edge; DDoS + CDN + L7 routing.
- **AWS ALB / NLB / CloudFront** — cloud-managed LBs.
- **Nginx / HAProxy** — self-hosted, still ubiquitous.
- **Envoy** — modern service-mesh sidecar (Istio, Linkerd 2 use it).
- **Consul + haproxy-consul-template** — service-discovery-driven LB configs.

## Cheat sheet

- **L4 = fast, TCP-level. L7 = smart, HTTP-aware.** Real prod uses both, layered.
- **Round-robin and least-connections** are the workhorse algorithms.
- **Consistent hashing** for caches and sharded services.
- **Active + passive health checks** together.
- **Aim for stateless backends;** avoid stickiness unless the workload demands it.
- **Global LB via anycast IP** (fastest) or **GeoDNS** (older, still common).
- **Interview-must-answer:** what happens when a backend fails? When the LB itself fails? How do you deploy safely with an LB in front?
