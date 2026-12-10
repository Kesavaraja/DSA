# Worked Design: Uber / Ride Matching

> **The geospatial design question.** Master this and you understand quadtrees, geohash, H3, dispatch algorithms, and real-time location updates at scale.

## Requirements

**Functional:**
- Riders request rides. System matches them with nearby driver.
- Drivers continuously report location.
- Track ride from request → matched → picked up → dropped off.
- ETA calculations for pickup and destination.
- Pricing (surge, base fare, per-km, per-minute).

**Non-functional:**
- 100M+ registered users, 5M active drivers globally.
- 20M rides / day.
- Driver location updates every 4 seconds when active.
- p99 match latency < 2 sec (rider hits "request" → driver notified).
- Availability 99.99%.

## Estimation

- **Location writes:** 5M drivers × (1 update / 4s) = **1.25M writes/sec**. Massive.
- **Ride requests:** 20M / 86400 = **230 QPS avg, ~2000 peak** (rush hour).
- **Storage:** location is transient; ride records ~1 KB × 20M/day = 20 GB/day. 5 years = 36 TB.

## High-level design

```
[Rider App] ---------+         +---- [Driver App]
                     |         |
                     v         v
              [API Gateway / LB]
                     |
       +-------------+--------------+
       v             v              v
  [Ride Service] [Match Service] [Location Service]
       |             |              |
       |             |              v
       |             |        [Geospatial Index (Redis / custom)]
       |             |              ^
       |             v              |
       v      [Dispatch Kafka]      |
  [Rides DB (Postgres)]             |
       |             ^              |
       v             |              |
  [ETA / Routing Service]           |
       |                            |
       v                            |
  [Map data + traffic]              |
                                    |
                              [Driver location writes]
```

## Location tracking (the hardest scale problem)

Drivers write location every 4 seconds — 1.25M writes/sec. You can't hit a traditional DB with that.

**Solution: in-memory geospatial index sharded by geographic region.**

- Divide the world into geographic cells (see "geospatial indexing" below).
- Each cell owned by a specific `LocationService` shard.
- Driver location write → routed to shard owning the driver's current cell.
- Shard maintains an in-memory structure (Redis GEO, or custom): `{driver_id, lat, lon, updated_at}`.
- Old data expires (TTL 30 seconds; driver considered stale after that).

**Redis GEO** is the pragmatic choice — supports `GEOADD`, `GEORADIUS`, `GEOSEARCH` natively.

## Geospatial indexing — 3 approaches

**1. Geohash**
- Encode (lat, lon) as a base-32 string. Nearby points share prefixes.
- `GEORADIUS` on Redis uses geohashes.
- Simple. Nearby-cell edge effect (query point at cell edge may miss nearby drivers in adjacent cells → query all 8 neighbors).

**2. Quadtree**
- Recursively divide a region into 4 quadrants until each contains <= K drivers.
- Query: descend the tree to find the leaf containing the query point.
- Good for uneven density.

**3. H3 (Uber's actual choice)**
- Uber's open-source hex grid. Earth divided into hexagons at multiple resolutions (0 = huge continents, 15 = 1 m).
- Uniform neighbor distances (unlike squares).
- Fast neighbor lookup, ring queries (`h3.gridDisk`).
- Trade-off: not a strict hierarchy (hexes don't nest perfectly). Uber accepts this.

**Interview:** name-drop all three, pick H3 or geohash based on the interviewer's follow-up.

## Match flow

1. Rider requests ride: `POST /rides { origin, destination }`.
2. Match Service receives request:
   - Compute origin's H3 cell.
   - Query Location Service for candidate drivers in the H3 cell + 1-ring neighbors (typical 500 m radius, expanded if no matches).
   - Filter: active, not on another trip, matching ride type (UberX, Uber Black, etc.).
   - Rank candidates by ETA (nearest driver by road distance, not straight-line).
3. Dispatch offer to top driver via push notification / socket message.
4. Driver has 10 seconds to accept.
5. If reject or timeout → offer next driver.
6. On accept: update ride state, notify rider, publish `ride.matched` event.

## ETA calculation

- Straight-line distance is wrong (roads matter).
- Use a routing engine: OSRM, Valhalla, Google Maps API.
- Trained ML model that predicts real ETA from features (time of day, traffic, weather, historical patterns for this route).
- Precompute travel-time matrices between H3 cells for hot city centers.

## Ride state machine

```
requested → matched → arriving → picked_up → dropped_off → completed
                   cancelled                              
```

Each transition is a Kafka event. Downstream: pricing service, notification service, analytics.

## Pricing + surge

- **Base pricing:** base fare + per-km + per-min. Straightforward.
- **Surge:** demand > supply in a region → multiplier.
- Compute surge per H3 cell every ~30 seconds:
  - Numerator: pending requests in cell.
  - Denominator: available drivers in cell.
  - Multiplier from a lookup or ML model.
- Cache in Redis; expose to Match Service.

## Data storage

- **Rides DB (Postgres, sharded by city):** ride records — start, end, driver, rider, fare, path.
- **Driver profiles (Postgres):** static data — name, car, license.
- **Driver location (Redis, sharded by H3 cell):** transient, TTL 30s.
- **Trip GPS trace (Cassandra):** every 4s ping stored for post-trip analysis, fraud detection.
- **Analytics warehouse (Snowflake / BigQuery):** for BI.

## Failure modes

- **Location Service shard dies** — drivers in that region invisible for a few seconds. Failover: another shard takes over the cell(s). Drivers re-register on next ping.
- **Dispatch push notification fails** — retry to next driver.
- **Payment fails at ride end** — mark ride complete; separate retry pipeline for the charge. Never block ride completion.
- **Region outage** — city-scoped services isolate blast radius. One city outage doesn't affect others.

## Scaling notes

- **Region-aware sharding:** each city is a natural shard. New York doesn't need to talk to Tokyo.
- **Static driver data** replicated to every region for read-only lookups.
- **Location Service:** thousands of shards, one per set of H3 cells. Auto-rebalance based on driver density.
- **Match Service:** stateless; scale horizontally.

## Advanced features

- **Batching (UberPool / shared rides):** match multiple riders with one driver based on route overlap. Much harder problem — combinatorial matching over a time window.
- **Predictive positioning:** ML predicts where demand will be in 10 min; nudge idle drivers via "boost" incentives.
- **Fraud detection:** GPS teleport (driver "teleports" to game surge). ML flags impossible speeds.

## Interview follow-ups

- **"How do you find nearest drivers efficiently?"** — H3 grid + query one H3 cell + neighbors. Not brute-force.
- **"How do you handle 1M writes/sec on driver locations?"** — sharded in-memory index, not disk-based DB.
- **"How do you handle a driver going through a tunnel with no GPS?"** — dead reckoning; ~10 sec stale data acceptable; predict from last vector.
- **"How do you compute pickup ETA?"** — routing engine + ML-adjusted for real traffic.
- **"How does surge pricing work under the hood?"** — per H3 cell, ratio of demand to supply, computed every 30s.

## Cheat sheet

- **Geospatial indexing (H3, geohash, quadtree)** is the meaty part. Name all three; pick H3.
- **Sharded in-memory location store** (Redis GEO or custom). Never write locations to a persistent DB in the hot path.
- **Match service is stateless.** Sharding is on the location store.
- **Dispatch offers driver-by-driver with 10-sec timeout.**
- **Kafka events drive downstream** (pricing, notifications, analytics).
- **Region-scoped everything.** One city != another city.
- **Storage: Postgres for rides + drivers; Redis for locations; Cassandra for GPS traces; Snowflake for BI.**
- **Failure isolation:** dead shards drop only their region for a few seconds; auto-failover.
- **Interview flag: always start with location tracking scale, then discuss H3.**
