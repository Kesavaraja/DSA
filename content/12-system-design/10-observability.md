# Observability — Metrics, Logs, Traces, SLOs

> **One-line summary:** Observability is your ability to understand what your system is doing from outside. Three pillars: metrics (aggregate what), logs (detailed what happened), traces (how a request flowed). SLOs turn observability into promises.

## The three pillars

**Metrics**
- Numeric time-series with labels/tags. Cheap to store, aggregate, and alert on.
- Prometheus, Datadog, StatsD, CloudWatch, OpenTelemetry Metrics.
- Best for: dashboards, alerts, capacity planning, RED/USE method.
- Sample: `http_requests_total{method="GET", status="200", service="api"} = 42137`.

**Logs**
- Time-ordered, structured (JSON) records of events.
- ELK (Elasticsearch + Logstash + Kibana), Loki, Splunk, Datadog Logs, CloudWatch Logs.
- Best for: forensic investigation, debugging specific requests, audit trails.
- Sample: `{"ts": "2026-01-15T14:23:11Z", "level": "error", "service": "checkout", "request_id": "abc-123", "user_id": 42, "msg": "payment declined", "code": "insufficient_funds"}`.

**Traces**
- End-to-end record of one request as it flows through many services.
- Jaeger, Zipkin, Datadog APM, Honeycomb, Grafana Tempo, OpenTelemetry Tracing.
- Best for: latency debugging in distributed systems, understanding request flow.
- Structure: each service creates a **span**; parent-child spans form a **trace**.

**Which do you need?**
- Small system: logs + a few metrics is enough.
- Microservices: all three, essential.
- **OpenTelemetry** is now the standard for emitting all three; backends vary.

## Golden metrics — RED, USE, four golden signals

**RED (for services)** — three per-service metrics you always emit:
- **R**ate — requests per second.
- **E**rrors — error rate (per second, or as % of total).
- **D**uration — latency distribution (p50, p95, p99).

**USE (for resources)** — three per-resource metrics:
- **U**tilization — % time busy (CPU, disk, network).
- **S**aturation — queue length (how much work is waiting).
- **E**rrors — hardware errors, disk failures.

**Four Golden Signals (Google SRE)** — the canonical set:
- Latency, Traffic, Errors, Saturation.

Instrument every service with these on day one. Everything else is optional.

## Latency histograms — always use percentiles

**Never use averages for latency.** Averages hide tails; users experience tails.

- p50 (median) — a typical request.
- p95 — 5% of requests are slower than this.
- p99 — the worst 1%. Where users notice.
- p999 — the worst 0.1%. Where systems break.

Prometheus + Grafana histograms give you these natively. Set SLOs on p95 or p99.

## Structured logging

**Bad log line:**
```
2026-01-15 14:23:11 ERROR failed to charge card for user Alice
```

**Good log line (structured):**
```json
{
  "ts": "2026-01-15T14:23:11.421Z",
  "level": "error",
  "service": "checkout",
  "request_id": "abc-123",
  "user_id": 42,
  "amount_cents": 1999,
  "code": "insufficient_funds",
  "downstream": "stripe",
  "duration_ms": 843,
  "msg": "payment declined"
}
```

Structured logs are queryable, aggregatable, and machine-parseable.

**Every log line MUST include a request ID** (traceable back to the request that caused it). This is how you correlate logs across services.

## Trace anatomy

A trace is a tree of spans:

```
[api-gateway]     --------------------------------  1200ms
   +- [auth]      ------  200ms
   +- [user-svc]        -----  400ms
   |    +- [db-read]       --  300ms
   +- [payment]              --------  500ms
        +- [stripe]              -----  400ms
        +- [db-write]                -  50ms
```

Each span has:
- Service + operation name.
- Start + duration.
- Parent span ID (for the tree).
- Trace ID (shared across all spans of one request).
- Tags/attributes (user_id, region, etc.).
- Optional events (error, retry).

Sample: instead of tracing every request (expensive), sample 1-10%. Head-based (client decides at start) or tail-based (backend decides after span, biased toward slow/errored requests).

## SLOs / SLIs / SLAs — the promises

**SLI (Service Level Indicator)** — a metric. E.g., "% of requests responded to within 200ms".

**SLO (Service Level Objective)** — the target for that metric. "99.9% of requests within 200ms over 30 days."

**SLA (Service Level Agreement)** — the contract with customers. "If we miss the SLO, we credit you 10%." SLA is business; SLO is engineering.

**Error budget:** if SLO is 99.9%, budget is 0.1% = 43 min downtime/month. As long as you're within budget, ship features. When budget runs out, freeze features and fix reliability. This is the SRE model.

**Common SLIs:**
- Availability — % of successful requests.
- Latency — p95/p99 duration.
- Freshness — how old is your data.
- Correctness — % of results without error.

**How to pick SLOs:**
- Start from user experience — what latency do users notice?
- Don't over-promise. 99.999% (five 9s = 5 min/year) requires a lot of engineering. Most apps don't need it.

## Alerting philosophy

**Alert on symptoms, not causes.**
- Bad: "CPU > 80%". CPU can be high without user impact.
- Good: "p99 latency > 500ms for 5 min". This is user-facing.

**Every alert must be actionable.** If you get paged and can't do anything about it, delete the alert.

**Alert fatigue kills teams.** Aggressive alert reduction: quarterly review, delete anything that hasn't led to a real action.

**Multi-window multi-burn-rate alerts** (Google SRE): combine short window (fast burn) with long window (slow burn). Reduces false positives while catching real issues fast.

## Observability anti-patterns

- **Logs as metrics.** Aggregating logs to get counts is expensive and slow. Emit metrics directly.
- **No sampling on traces.** Full-fidelity tracing is prohibitively expensive at scale.
- **PII in logs.** Never log passwords, tokens, credit cards, or SSNs. GDPR / compliance.
- **Alerts on averages.** Users don't experience averages.
- **Alerting on every warning.** Warnings are for humans to look at during work hours, not to page anyone at 3am.
- **Runbooks that don't exist.** Every alert links to a runbook explaining what to check and what to do.

## The OpenTelemetry standard

OpenTelemetry (OTel) is the emerging standard for emitting metrics, logs, and traces.

- **SDKs** for every major language.
- **Collector** — receives OTel data, routes to any backend (Datadog, Honeycomb, Prometheus, Jaeger).
- **Vendor-neutral** — swap backends without changing app code.

**Best practice in 2025:** instrument with OTel, ship to your preferred backend. Never lock into a vendor's SDK.

## Interview-ready lines

**Q: "How do you know your system is healthy?"**
> "Four golden signals per service: latency (p95, p99), traffic, errors, saturation. RED for the service, USE for the underlying resources. SLOs on user-facing latency and availability with error budgets."

**Q: "How do you debug a slow request across microservices?"**
> "Distributed tracing. Each request gets a trace ID that propagates through every service. Look at the trace in Jaeger or Datadog APM to find the slow span. Cross-reference with logs (same trace ID) for the specific error."

**Q: "How do you decide what to alert on?"**
> "User-visible symptoms only. Latency spikes, error rate exceeding SLO burn rate, availability drops. Never alert on CPU. Every alert must be actionable and have a runbook."

## Cheat sheet

- **Three pillars: metrics, logs, traces.** OpenTelemetry emits all three.
- **RED per service** (Rate, Errors, Duration), **USE per resource** (Utilization, Saturation, Errors), **4 golden signals** (Latency, Traffic, Errors, Saturation).
- **Latency in percentiles**, never averages. p50/p95/p99/p999.
- **Structured logs** with request IDs. Never PII. Ship to Elasticsearch/Loki/Splunk.
- **Traces** = tree of spans across services. Sample 1-10%.
- **SLI = metric, SLO = target, SLA = customer contract.** Error budgets drive shipping vs stability.
- **Alert on user-visible symptoms + always actionable + always with a runbook.**
- **OpenTelemetry** is the vendor-neutral standard; use it.
