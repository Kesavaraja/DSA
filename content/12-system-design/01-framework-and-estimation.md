# Framework & Back-of-Envelope Estimation

> **One-line summary:** Every system design interview follows the same skeleton. Master the skeleton and the numbers; the specifics of any design fall into place.

## The 45-minute breakdown

| Phase | Time | What to do |
|---|---|---|
| Requirements | 5 min | Ask clarifying questions. Nail scope. |
| Estimation | 5 min | QPS, storage, bandwidth. Establish scale. |
| High-level design | 10 min | Draw boxes and arrows. Name components. |
| Data model + API | 5 min | Schemas / doc shapes; endpoint shape. |
| Deep dive | 15 min | Pick 1-2 hard subsystems; discuss trade-offs. |
| Wrap: scale, failure modes | 5 min | Bottlenecks, monitoring, edge cases. |

Interviewer will steer. But YOU should propose this order; it signals experience.

## Requirements: the questions to ask (memorize)

**Functional (what does it do?)**
- What's the primary user action? Who's the user?
- What's out of scope? (Ruthlessly narrow — "not doing search, not doing analytics".)
- Read-heavy or write-heavy?
- Are there multiple types of clients (web, mobile, third-party)?

**Non-functional (how well?)**
- How many users? DAU vs MAU?
- QPS target? Peak vs average?
- Latency SLO for reads? For writes? (p50, p99)
- Consistency needs — do users tolerate seeing stale data for a few seconds?
- Availability target (three 9s = 99.9% = 8.76 hours downtime/year, four 9s = 52 min, five 9s = 5 min)?
- Durability needs — can we tolerate data loss?
- Data volume (per user, per event, per day)?
- Geographic distribution — one region or global?

Write these down as you clarify. Refer back throughout.

## Estimation cheat sheet

**Time**
- 1 day = 86,400 seconds ~= 10^5.
- 1 month = 2.6 million seconds ~= 2.6 * 10^6.
- 1 year = 31.5 million seconds ~= 3 * 10^7.

**Data sizes (rules of thumb)**
- ASCII char = 1 byte. Unicode string estimate: 2 bytes/char.
- UUID = 16 bytes (or 36 bytes as a string).
- Tweet text = ~140 bytes; tweet metadata ~1 KB total.
- Small user record ~= 1 KB.
- Chat message (text) ~= 100 bytes.
- Image thumbnail ~= 10 KB; full photo ~= 200 KB; HD video minute ~= 50 MB.
- Compressed log line ~= 200 bytes.

**Latency (Jeff Dean's numbers, memorize the ratios)**

| Operation | Time |
|---|---|
| L1 cache reference | 0.5 ns |
| L2 cache reference | 7 ns |
| Main memory | 100 ns |
| SSD random read | 100 us |
| Round trip in same DC | 500 us |
| Read 1 MB from memory | 250 us |
| Read 1 MB from SSD | 1 ms |
| Read 1 MB over network | 10 ms |
| Round trip California to Netherlands | 150 ms |

Ratios matter more than absolute numbers: RAM is ~1000x faster than SSD, ~10x faster than 1-DC network, ~100x faster than cross-continent.

**QPS conversions**
- 100M DAU * 10 actions/day = 1B actions/day ~= 11,600 QPS avg.
- Peak ~= 2-3x avg for consumer apps.
- 1000 QPS = 1M requests / ~17 min.

**Storage math (example: URL shortener at 100M new URLs/day)**
- 100M * 500 bytes/record = 50 GB/day.
- 50 GB * 365 * 5 years = 90 TB. Manageable on a single sharded DB.

## The 4-quadrant design canvas

Interviewers love a clear whiteboard. Divide the space into:
1. **Clients** (top left)
2. **Load balancer + services + queues** (top right)
3. **Data stores** (bottom left)
4. **Async workers + external services** (bottom right)

Talk through each quadrant explicitly. Draw arrows for data flow. Label each arrow with request type (HTTP, gRPC, DB, MQ).

## Common design pitfalls (avoid these)

- **Jumping to implementation before agreeing on scope.** Ask clarifying questions first, always.
- **Not stating numeric estimates.** "It'll scale to lots of users" is worthless.
- **Naming a database without justification.** Always state WHY: consistency needs, access pattern, scale.
- **Ignoring failure modes.** "What happens if the primary DB dies?" is a guaranteed follow-up. Have an answer.
- **Overengineering.** Don't reach for Kafka + Cassandra + Kubernetes on a 100-user product.
- **Ignoring cost.** Especially at senior levels — "this design costs $50k/mo, here's how we could cut to $10k."
- **Silence.** If you go quiet for 60+ seconds, the interviewer can't help you. Think aloud.

## The 5 phrases that make you sound senior

- *"Let me clarify scale before I design."*
- *"There are two ways to solve this — let me lay out the trade-off before picking."*
- *"This choice buys us X but costs us Y."*
- *"What happens when this component fails?"*
- *"Given the QPS, this needs to be async / sharded / cached."*

Use them naturally. They signal you think in trade-offs, not solutions.

## Cheat sheet

- **45 min = requirements 5 · estimate 5 · high-level 10 · data+API 5 · deep dive 15 · scale/failures 5.**
- **Always estimate: QPS, storage/day, storage 5-year, bandwidth.**
- **Latency ratios:** RAM << SSD << 1-DC net << cross-continent.
- **Availability: three 9s = ~9 hrs/year down; four 9s = 52 min; five 9s = 5 min. Higher costs $$$.**
- **Never name a DB without saying WHY.**
- **Every design ends with: failure modes + monitoring + top 2 bottlenecks.**
