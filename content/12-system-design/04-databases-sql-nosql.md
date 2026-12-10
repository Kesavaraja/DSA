# Databases — SQL, NoSQL, and How to Pick

> **One-line summary:** SQL for structured, relational, transactional workloads. NoSQL family for scale, flexible schemas, and specific access patterns. Never say "use MongoDB" without saying why.

## The families

| Family | Model | Examples | Best for |
|---|---|---|---|
| Relational (SQL) | Tables, rows, joins | PostgreSQL, MySQL, SQL Server, Oracle, CockroachDB, Spanner | Anything with joins, transactions, ad-hoc queries. |
| Key-Value | Opaque key → value | Redis, DynamoDB, Memcached, RocksDB | Caching, session stores, simple lookups. |
| Document | JSON documents | MongoDB, Couchbase, Firestore | Flexible schemas, semi-structured data. |
| Wide-column | Rows in column families | Cassandra, HBase, ScyllaDB, BigTable | Write-heavy, huge scale, time-series, analytics. |
| Graph | Nodes + edges | Neo4j, Amazon Neptune, DGraph | Social networks, fraud detection, knowledge graphs. |
| Time-series | Timestamped points | InfluxDB, TimescaleDB, Prometheus | Metrics, IoT sensor data. |
| Search | Inverted indexes | Elasticsearch, OpenSearch, Solr | Full-text search, log aggregation, faceted queries. |
| OLAP / columnar | Wide tables, column storage | ClickHouse, BigQuery, Redshift, Snowflake, Druid | Analytics, dashboards, ad-hoc reports over big data. |

**Rule of thumb:** default to Postgres. Move to something specialized only when a specific access pattern proves it out.

## SQL — when and why

**Choose SQL when:**
- You need joins across entities.
- You need transactions (ACID) that touch multiple tables.
- Access patterns are unpredictable (ad-hoc analytics, reporting).
- Data has a clear relational shape.

**ACID recap**
- **A**tomicity — transactions all-or-nothing.
- **C**onsistency — DB constraints always hold.
- **I**solation — concurrent transactions look sequential.
- **D**urability — committed data survives crashes.

Most SQL systems default to `Read Committed` isolation. `Serializable` is the strongest; slower.

**Postgres vs MySQL** (the eternal question)
- Postgres: richer feature set (JSON, arrays, LISTEN/NOTIFY, extensions, GIS), stronger consistency defaults, better for complex queries.
- MySQL: more mature replication tooling (historically), slightly better raw write throughput. Still huge deployments (Facebook, YouTube).
- **Default: Postgres** in 2025 unless there's a specific reason.

## NoSQL — when and why

**Key-value (Redis, DynamoDB):** you always fetch by exact key. No joins, no filters. Blazing fast, trivially shardable.

**Document (MongoDB):** you fetch/store whole nested objects. Schema evolves. Good for user profiles, product catalogs, CMSes.

**Wide-column (Cassandra):** you have massive write volume (100k+ writes/sec per node), predictable access patterns, and can tolerate eventual consistency. Time-series, IoT, activity feeds.

**Graph (Neo4j):** relationships are the query. "Friends of friends who like X" is trivial; the same in SQL is 4 joins and misery.

## Indexes — the deep dive

An index is a data structure that speeds up lookups on a column (or set of columns) at the cost of extra writes and storage.

**Two dominant index types:**
- **B-Tree index** — default in Postgres, MySQL, SQL Server, MongoDB. Supports equality, range, ORDER BY, prefix matches. See [B-Trees](../02-trees/08-b-trees.md).
- **Hash index** — O(1) equality only; no ranges. Postgres has them, rarely used.

**Specialized:**
- **GIN / GiST** (Postgres) — full-text, JSON, GIS.
- **BRIN** (Postgres) — huge time-series tables, tiny index.
- **LSM tree** (Cassandra, RocksDB) — optimized for writes.

**Cost of an index**
- Every INSERT/UPDATE/DELETE also updates every relevant index. Too many indexes = slow writes.
- Storage overhead: 10-30% of table size per index is typical.

**Composite indexes**
- `INDEX (a, b, c)` supports queries filtering on `a`, `(a, b)`, `(a, b, c)`. NOT on `b` alone.
- Order matters: most-selective column first.

**Covering indexes**
- If index contains all columns the query needs, DB never reads the row. Great for hot queries.

## When to add an index

- Query is slow (check with `EXPLAIN ANALYZE`).
- Filter, join, or ORDER BY on that column happens often.
- Column has high selectivity (many distinct values). Indexing `gender` is nearly useless; indexing `email` is essential.

**Never index just because.** Every index slows writes and eats disk.

## Access-pattern-driven schema (NoSQL rule)

In SQL, you normalize first, then let joins reassemble. In NoSQL (especially DynamoDB, Cassandra), you **denormalize** — design the schema so every query hits one node with one key.

- Example: user timeline in a feed. SQL: store posts + follows, join at read time. Cassandra: for each user, store a materialized `timeline` column family, updated at write time.
- Cost: writes are more expensive (fan-out on write); reads are O(1).

Always ask: *"What queries will hit this data?"* — then design the schema backward from that answer.

## Transactions across services (distributed transactions)

Once your data is sharded across multiple DBs or services, cross-shard transactions become hard.

**Two-Phase Commit (2PC):**
1. Coordinator asks all participants "can you commit?" (prepare).
2. If all yes, coordinator sends commit.
- **Problem:** blocking if coordinator dies. Rare in practice.

**Saga pattern:**
- Split into a sequence of local transactions, each with a compensating undo action.
- Ex: place order → charge card → ship. If ship fails, refund card, cancel order.
- **Widely used** in microservices. Trade: no strong isolation; app code manages consistency.

**Outbox pattern:**
- Write your DB change + a message-to-emit into the same local transaction. A separate poller reads the outbox and publishes to a queue.
- Guarantees exactly-one publication despite crashes.

## Scaling reads: replication

- **Leader-follower (primary-replica):** writes go to leader; reads spread across followers. Followers lag by 10s of ms.
- **Multi-leader:** multiple write regions; conflict resolution needed.
- **Leaderless (Dynamo-style):** any node accepts writes; use quorum for consistency.

Detail in [Replication & Consistency](./06-replication-and-consistency.md).

## Scaling writes: sharding

Split data across multiple databases. Detail in [Sharding & Consistent Hashing](./05-sharding-and-consistent-hashing.md).

## Decision framework — how to pick

Ask, in order:
1. **Do I need transactions across entities?** Yes → SQL.
2. **Do I always fetch by known key?** Yes → KV.
3. **Is my data heavily relational (many-to-many, joins)?** Yes → SQL (or graph if graph shape).
4. **Do I need to scan huge amounts for analytics?** Yes → columnar OLAP (ClickHouse, BigQuery).
5. **Do I need full-text search / faceted filters?** Yes → Elasticsearch (usually alongside a source-of-truth DB).
6. **Do I write faster than one node can handle?** Yes → Cassandra / DynamoDB / sharded SQL.
7. **Is my schema evolving fast, semi-structured?** Yes → Document DB.

Most systems have **2-4 DBs**: one primary transactional store + specialized ones for cache, search, and analytics.

## Cheat sheet

- **Default: Postgres.** Move only when justified.
- **SQL for joins + transactions + ad-hoc queries. NoSQL for scale + flexible schemas + specific access patterns.**
- **Indexes speed reads, slow writes.** Only index what you query.
- **NoSQL schemas are driven by queries, not entities.**
- **Cross-shard transactions:** 2PC (rare), Saga (common), Outbox (for exactly-once eventing).
- **Postgres for OLTP + ClickHouse for OLAP + Elasticsearch for search + Redis for cache** is a common polyglot stack.
- **Interview flag:** always justify DB choice with (a) access pattern and (b) scale target.
