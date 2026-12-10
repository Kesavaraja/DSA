# DSA <-> System Design — The Concept Bridge

> **One-line summary:** Every system design component is a data structure or algorithm you already know, scaled up and wrapped in a service. This chapter maps each DSA topic in this book to the real production system that uses it. Read it after finishing both Parts I–XI and Part XII — the mapping cements everything.

## How to use this chapter

For each DSA concept, this table lists:
- **Where in real systems** you'll see the same structure or algorithm.
- **The scale-up trick** — what changes when you go from one process to a distributed system.
- **The interview signal** — the phrase that shows you see the connection.

## 1. Arrays → Log-Structured Storage & Ring Buffers

- **DSA:** contiguous memory, O(1) index, O(n) shift.
- **Real systems:**
  - Kafka partitions are append-only arrays on disk. Offsets are array indices.
  - Ring buffers back streaming (audio, network packets, video frames, ClickHouse memory buffers).
  - PostgreSQL WAL, MySQL binlog — literally append-only arrays.
- **Scale-up:** an array on disk is a segmented file (Kafka log = many segment files); reads by offset are O(1) inside a segment, plus one index lookup.
- **Interview signal:** *"Kafka is essentially a distributed, replicated, append-only array indexed by offset."*

## 2. Strings → Log Ingest & Search Indexes

- **DSA:** immutable sequences, character frequency maps, KMP, Rabin-Karp.
- **Real systems:**
  - Elasticsearch inverted indexes tokenize strings into postings lists.
  - grep/ripgrep use Boyer-Moore family algorithms.
  - Snort intrusion detection uses Aho-Corasick over network payloads.
- **Scale-up:** distributed string search = shard the corpus + scatter-gather query + aggregate scores.
- **Interview signal:** *"An inverted index is a hash map from token to sorted array of doc IDs — same primitives as the frequency-map pattern."*

## 3. Linked Lists → LRU Caches, Undo/Redo, Kernel Task Lists

- **DSA:** doubly linked list for O(1) insert/remove at known position.
- **Real systems:**
  - **LRU cache** = doubly linked list + hash map (see [LRU Cache implementation](../08-advanced/03-lru-lfu-caches.md)). Powers Redis's `allkeys-lru` eviction and browser HTTP caches.
  - Linux kernel `list_head` — every kernel data collection.
  - Editor undo/redo history.
- **Scale-up:** distributed LRU = client-side (each server has its own LRU) + coordinated eviction hints via pub/sub.
- **Interview signal:** *"LRU cache is O(1) get/put with a hash map + doubly linked list — this is the reference impl behind Redis's eviction."*

## 4. Stacks → Call Stacks, Distributed Tracing, Undo History

- **DSA:** LIFO, push/pop O(1).
- **Real systems:**
  - Distributed tracing spans form a call-stack tree per request.
  - Compilers' evaluation stacks.
  - Recursive processing in message consumers (retry stack).
- **Scale-up:** distributed call stack = trace tree spanning services. Trace ID + span parent pointers = a hash-linked stack across machines.
- **Interview signal:** *"Distributed tracing is a call stack that survives across service boundaries via span parent IDs."*

## 5. Queues → Message Brokers, Job Queues, BFS Workflows

- **DSA:** FIFO, enqueue/dequeue O(1).
- **Real systems:**
  - Kafka, RabbitMQ, SQS — queues at scale (see [Message Queues](./07-message-queues-and-streaming.md)).
  - Sidekiq/BullMQ/Celery = job queues + workers.
  - BFS on a distributed graph = distributed queue of frontier nodes.
- **Scale-up:** in-memory queue → durable, replicated, partitioned queue. Ordering guaranteed per partition, not globally.
- **Interview signal:** *"Kafka partitions are individually FIFO queues; picking a partition key = picking your ordering granularity."*

## 6. Hash Tables → Every Cache, DB Index, Sharding

- **DSA:** O(1) average lookup by key.
- **Real systems:**
  - **Redis, Memcached, DynamoDB** — giant distributed hash tables. See [Databases](./04-databases-sql-nosql.md).
  - Hash indexes in Postgres / MySQL.
  - Kubernetes' `Service → Endpoints` — a hash lookup.
  - Symbol tables in every compiler and interpreter.
- **Scale-up:** distributed hash tables use **consistent hashing** so adding a node moves only 1/N of the keys. See [Sharding](./05-sharding-and-consistent-hashing.md).
- **Interview signal:** *"DynamoDB is a hash table on a consistent-hashing ring with vnodes for balance and quorum for consistency."*

## 7. Binary Trees + BSTs → Nothing Directly (But They're the Warm-up)

- **DSA:** hierarchical data with O(log n) ordered operations.
- **Real systems:** rare in raw form. Almost always evolves to B+ Trees or LSM Trees for real workloads.
- **Interview signal:** *"A plain BST is the pedagogy for balanced trees; production uses B+ Trees on disk and skip lists in memory."*

## 8. Balanced Trees (AVL / Red-Black) → std::map, TreeMap, Linux Scheduler

- **DSA:** O(log n) guaranteed ordered operations.
- **Real systems:**
  - `std::map` (C++), `TreeMap` (Java), `SortedDict` (Python via sortedcontainers) — Red-Black tree.
  - Linux CFS scheduler — Red-Black tree of runnable processes keyed by virtual runtime.
  - Nginx timer wheel — RB tree of pending events.
- **Scale-up:** rarely distributed. When you need distributed ordered data, use a sorted DB (Cassandra with clustering keys) or a segment tree.
- **Interview signal:** *"Whenever I need ordered iteration + O(log n) updates in memory, I reach for a Red-Black tree — it's what powers std::map and Linux's scheduler."*

## 9. Heaps → Priority Queues, Schedulers, Top-K, Dijkstra

- **DSA:** O(log n) insert / extract-min. Complete tree in an array.
- **Real systems:**
  - Kubernetes scheduler — priority queue of pending pods.
  - Nginx / libuv timer queues.
  - Kafka Streams / ClickHouse `topK` aggregates.
  - Every Dijkstra implementation in every routing service (Google Maps, Uber ETAs).
- **Scale-up:** distributed top-K = local heaps per shard + merge phase (K-way merge with a heap).
- **Interview signal:** *"Kubernetes scheduling is a priority queue: heap of pods keyed by priority score."*

## 10. Tries → Autocomplete, IP Routing, Aho-Corasick

- **DSA:** O(word length) prefix lookup.
- **Real systems:**
  - Google/Gmail autocomplete backends.
  - Linux kernel routing table (PATRICIA trie) for longest-prefix CIDR match.
  - Snort intrusion detection (Aho-Corasick = trie + failure links).
  - Fine-grained rate limiter keyed by hierarchical paths (`/v1/users/{id}/posts` prefix).
- **Scale-up:** distributed autocomplete = per-shard trie + fan-out on query + rank aggregation.
- **Interview signal:** *"Autocomplete is a trie of top-K suggestions per prefix, precomputed offline, served from Redis."*

## 11. Segment Trees / Fenwick → Real-Time Analytics, Time-Series

- **DSA:** O(log n) range aggregate queries + updates.
- **Real systems:**
  - Prometheus / InfluxDB time-range queries (moral analogs — implemented via TSDB indexes, not literal segment trees, but same problem).
  - Financial order book aggregates.
  - Distributed range-sum via hierarchical roll-up cubes (Druid, ClickHouse `SummingMergeTree`).
- **Scale-up:** range queries over sharded data = query each shard's local segment / index and sum. Or pre-aggregate cubes.
- **Interview signal:** *"Time-series range queries need a segment-tree-style precomputed rollup — Druid does this with materialized aggregate cubes."*

## 12. B-Trees / B+ Trees → Every Database Index

- **DSA:** wide balanced tree; log_t(n) disk reads.
- **Real systems:** covered exhaustively in the [B-Trees chapter](../02-trees/08-b-trees.md) — Postgres, MySQL/InnoDB, SQL Server, MongoDB, SQLite indexes are all B+ Trees.
- **Scale-up:** partition the index by shard key; each shard maintains its own local B+ Tree.
- **Interview signal:** *"When you write `CREATE INDEX`, you're creating a B+ Tree. Log_128(1B) ~= 4 disk reads."*

## 13. Graph BFS / DFS → PageRank, Package Managers, Garbage Collection

- **DSA:** O(V + E) traversal.
- **Real systems:**
  - Google Search PageRank — iterative BFS over the web graph.
  - `npm install` — DFS resolving dependency versions.
  - JVM garbage collector mark phase — BFS/DFS from roots.
  - Kubernetes admission controllers walking owner-reference graphs.
- **Scale-up:** distributed BFS on a graph too big for one machine = Bulk-Synchronous Parallel (Pregel/Giraph/GraphX) — nodes exchange frontiers each iteration.
- **Interview signal:** *"PageRank is BFS + weighted vote propagation, iterated until convergence."*

## 14. Shortest Paths (Dijkstra / A\*) → Google Maps, Network Routing

- **DSA:** O((V+E) log V) with heap.
- **Real systems:**
  - Google Maps, Waze, Uber — Dijkstra + contraction hierarchies for pre-computed shortcuts.
  - OSPF, IS-IS (network routing protocols) — Dijkstra.
  - Video-game pathfinding — A*.
  - Currency arbitrage detection — Bellman-Ford on log-transformed rates.
- **Scale-up:** billion-edge graphs use contraction hierarchies + geographical partitioning; queries answered in milliseconds.
- **Interview signal:** *"Google Maps runs Dijkstra with contraction-hierarchy shortcuts baked in — a billion-edge graph queried in ~10 ms."*

## 15. MST (Kruskal / Prim) → Network Topology, Clustering

- **DSA:** connect all vertices with minimum total edge weight.
- **Real systems:**
  - Ethernet Spanning Tree Protocol prevents cycles in switch topologies (essentially finds a spanning tree).
  - Single-linkage clustering in ML (bottom-up merging of nearest neighbors = MST).
  - Approximation algorithms for TSP start from MST.
- **Scale-up:** distributed MST = parallel Boruvka's algorithm.
- **Interview signal:** *"Ethernet STP is a distributed spanning-tree algorithm to eliminate switching loops."*

## 16. Topological Sort → Build Systems, Package Managers, Kubernetes

- **DSA:** O(V+E) order-with-dependencies for DAGs.
- **Real systems:**
  - Bazel/Make/Gradle build orders.
  - npm/pip/cargo install order.
  - Airflow/Argo/Kubernetes init containers.
  - Spark job scheduling.
- **Scale-up:** distributed DAG execution engines (Spark, Flink) — topo sort produces the execution plan, workers run stages in dependency order.
- **Interview signal:** *"Every DAG orchestrator (Airflow, Spark) starts with a topological sort of its execution graph."*

## 17. Union-Find → Redundant-Connection Detection, Community Detection

- **DSA:** near-O(1) merge and connectivity check.
- **Real systems:**
  - Kruskal's MST inside network provisioning tools.
  - Community detection in social networks.
  - Redundant-edge detection in dependency graphs.
  - Fraud detection: merging accounts sharing device fingerprints.
- **Scale-up:** rarely distributed as-is; large-scale community detection uses label-propagation which is more parallel-friendly.
- **Interview signal:** *"When merging equivalence classes at scale — accounts sharing devices, users sharing email prefixes — reach for Union-Find."*

## 18. SCC + Bridges + Articulation Points → Dead-Code Analysis, Reliability

- **DSA:** structural graph properties.
- **Real systems:**
  - Static analysis: SCC of the function call graph informs inlining and dead-code elimination.
  - Network topology: articulation points and bridges = single-points-of-failure to eliminate.
  - Compiler: 2-SAT via SCC.
- **Scale-up:** rare in distributed systems, common in offline codebase / infra analysis.
- **Interview signal:** *"In infra reliability reviews, articulation points highlight single-points-of-failure worth eliminating."*

## 19. Sorting → External Sort, Merge Joins, Rank Aggregation

- **DSA:** O(n log n) comparison; O(n) with integer-only.
- **Real systems:**
  - **External merge sort** — how databases sort data too big for RAM (Postgres, MySQL `ORDER BY`).
  - **Merge join** in query engines — sort both sides, walk in tandem.
  - MapReduce/Spark shuffle phase = distributed sort.
  - Top-K aggregators (heap-based).
- **Scale-up:** TeraSort benchmark — sort 100 TB across a Hadoop cluster in minutes. Distributed sort = partition + sort locally + merge.
- **Interview signal:** *"Spark's shuffle is external merge sort partitioned by key across the cluster."*

## 20. Searching (Binary, BS-on-Answer) → Database Range Scans, Rate Limiter Reads

- **DSA:** O(log n) on sorted / monotonic data.
- **Real systems:**
  - Binary search on sorted arrays inside B+ Tree nodes — every DB lookup.
  - Kafka's binary search on segment offset index to locate a message.
  - Log searching — binary search over time-sorted log lines.
- **Interview signal:** *"Kafka locates a message by binary-searching the offset index of the segment file."*

## 21. Two Pointers / Sliding Window → Rate Limiters, Streaming Analytics

- **DSA:** O(n) via monotonic invariant.
- **Real systems:**
  - **Rate limiters** (fixed window, sliding window counter) — literally sliding window over timestamps. See [Rate Limiter](./17-worked-rate-limiter.md).
  - Real-time metrics ("requests in the last 5 minutes"): sliding window over an event stream.
  - Video encoders' motion estimation: sliding window over frames.
  - Kafka Streams' tumbling / hopping windows.
- **Scale-up:** distributed sliding windows = per-partition local windows + periodic global aggregation.
- **Interview signal:** *"A sliding window rate limiter is the same algorithm as your interview two-pointer question, just backed by Redis and shared across servers."*

## 22. Prefix Sums → Precomputed Analytics Rollups

- **DSA:** O(1) range sum after O(n) preprocessing.
- **Real systems:**
  - Cumulative revenue by day: precomputed prefix sums.
  - Time-series rollups in Prometheus / InfluxDB.
  - CDF calculations in analytics dashboards.
- **Scale-up:** distributed prefix sums (parallel prefix / scan) enable O(log n) parallel algorithms.
- **Interview signal:** *"Any 'sum over a range' analytics query — precompute prefix sums."*

## 23. Bit Manipulation → Bloom Filters, Compression, GPU Kernels

- **DSA:** single-instruction bit ops.
- **Real systems:**
  - **Bloom filters** are bit arrays. See [Bloom Filters](../08-advanced/02-bloom-filters.md).
  - Ethereum block headers include a Bloom filter of log topics.
  - Bitmap indexes in analytics DBs (Druid, ClickHouse) — one bit per row per value.
  - Compression (Huffman, arithmetic coding) — bit-level output.
- **Interview signal:** *"When you need membership tests at scale with tolerable false-positives, a bit array (Bloom filter) beats a hash set on memory by 10-100x."*

## 24. Divide & Conquer → MapReduce, External Sort, Parallel Compute

- **DSA:** split → solve → combine.
- **Real systems:**
  - MapReduce, Spark, Flink — the entire distributed-compute paradigm is D&C.
  - External merge sort.
  - Distributed matrix multiplication (Strassen / Cannon's algorithm).
- **Interview signal:** *"MapReduce is divide-and-conquer at cluster scale: `map` splits, workers conquer, `reduce` combines."*

## 25. Greedy → Load Balancers, Schedulers, Compression

- **DSA:** locally best choice.
- **Real systems:**
  - Kubernetes scheduler bin-packing (partial-greedy).
  - HTTP load balancer "least-connections" (greedy each request).
  - Huffman coding (repeatedly merge lowest-frequency).
  - CPU scheduling (SJF).
- **Interview signal:** *"Least-connections load balancing is greedy: route each new connection to the currently least-loaded server."*

## 26. Dynamic Programming → Query Optimizers, Sequence Alignment, Autocomplete Ranking

- **DSA:** overlapping subproblems + memoization.
- **Real systems:**
  - Postgres query optimizer: dynamic programming over join orders.
  - Diff tools (`git diff`, `diff`) — LCS = 2D DP.
  - Speech recognition (Viterbi) — DP on hidden Markov models.
  - Autocomplete ranking with edit distance.
- **Interview signal:** *"Query optimizers use DP over join orders — `dp[subset] = min cost plan producing that subset`."*

## 27. Backtracking → SAT Solvers, Constraint Satisfaction, Circuit Design

- **DSA:** DFS with undo on the search tree.
- **Real systems:**
  - Every SAT/SMT solver (Z3, CVC5) — DPLL backtracking.
  - Constraint programming for scheduling, resource allocation.
  - Regex engines (backtracking implementations, like JS's default engine).
- **Interview signal:** *"SAT solvers are branching backtracking with unit-propagation + conflict-driven clause learning."*

## 28. String Algorithms (KMP, Rabin-Karp, Aho-Corasick) → Intrusion Detection, Bioinformatics

- **DSA:** O(n + m) pattern matching.
- **Real systems:**
  - grep/ripgrep (Boyer-Moore family).
  - Snort (Aho-Corasick multi-pattern).
  - BLAST/Bowtie DNA alignment.
  - Antivirus signature scanning (Aho-Corasick).
- **Interview signal:** *"When you need to scan streaming data against thousands of patterns simultaneously, use Aho-Corasick."*

## 29. Skip Lists → Redis Sorted Sets

- **DSA:** expected O(log n) with simpler code than balanced trees.
- **Real systems:**
  - **Redis ZSET** — skip list + hash map. Leaderboards, timestamped feeds.
  - Java `ConcurrentSkipListMap` — the go-to concurrent ordered map.
  - LevelDB / RocksDB memtable.
- **Interview signal:** *"Redis's sorted set is a skip list — that's why O(log n) rank queries work at any leaderboard size."*

## 30. Bloom Filters → LSM Tree SSTable Filters, CDN Cache-Miss Shortcut, Chrome Safe Browsing

- **DSA:** bit array + K hash functions; probabilistic membership.
- **Real systems:**
  - Cassandra / RocksDB / LevelDB per-SSTable filters to skip disk reads.
  - Chrome Safe Browsing ships ~1M malicious URLs as a Bloom filter (~1 MB).
  - Ethereum block log filters.
  - CDN "definitely-not-in-cache" checks.
- **Interview signal:** *"Every LSM-tree storage engine (Cassandra, RocksDB) uses per-SSTable Bloom filters to skip ~99% of misses without touching disk."*

## 31. LRU / LFU Caches → Redis Eviction, Browser HTTP Cache, CPU Caches

- **DSA:** O(1) get/put with structured eviction.
- **Real systems:** covered end-to-end in [LRU/LFU Caches](../08-advanced/03-lru-lfu-caches.md).
- **Interview signal:** *"Every serious cache — CPU L1/L2, browser HTTP cache, Redis, Memcached, Guava, Caffeine — is an LRU or LFU variant."*

## 32. Persistent Data Structures → Git, React State, Multi-Version Concurrency

- **DSA:** immutable trees with structural sharing.
- **Real systems:**
  - **Git** — every commit is a persistent tree of file blobs.
  - React state / Redux — treated as immutable; Immer/Immutable.js use persistent tries.
  - Postgres MVCC — every transaction sees a persistent snapshot.
  - Clojure's default collections.
- **Interview signal:** *"Git's object store is a persistent tree with hash-addressed nodes. Two commits share their unchanged tree portions."*

## 33. Randomized Algorithms → Load Balancing, Cardinality Estimation, Reservoir Sampling

- **DSA:** coin flips for speed / simplicity.
- **Real systems:**
  - **Power of two choices** load balancing (Netflix, Envoy) — pick 2 random backends, choose the less-loaded.
  - **HyperLogLog** — 1.5 KB counts a billion distinct items with 2% error (Redis `PFCOUNT`, BigQuery, DataDog).
  - Reservoir sampling in analytics pipelines to keep uniform samples of huge streams.
  - Randomized consensus (Rabin, Ben-Or).
- **Interview signal:** *"Power-of-two-choices load balancing gets you nearly-optimal balancing for the cost of 2 random reads — no coordination."*

## 34. Number Theory → Cryptography, Hashing, Consistent Hashing

- **DSA:** GCD, sieve, modular arithmetic, powMod.
- **Real systems:**
  - RSA / ECC key generation (Miller-Rabin primality).
  - Consistent hashing rings use modular arithmetic on 32/64-bit hashes.
  - Rabin-Karp rolling hash (modular polynomial hash).
- **Interview signal:** *"Every hash-mod-N sharding scheme rests on modular arithmetic; primality testing (Miller-Rabin) underpins TLS."*

## 35. Combinatorics → A/B Test Sizing, Bloom Filter Sizing, Load Distribution Math

- **DSA:** counting arrangements + probability.
- **Real systems:**
  - A/B test sample size = combinatorial / statistical calculation.
  - Bloom filter false-positive rate = probabilistic formula in n, m, k.
  - Distribution of hash-based sharding = balls-and-bins.
- **Interview signal:** *"Sizing a Bloom filter for 1B items at 1% FPR is a straightforward combinatorial calculation — 9.6B bits, K = 7 hash functions."*

## The one-page mental model

At the end of the day, a distributed system is:
- **Hash tables** (Redis, DynamoDB) + **consistent hashing** to shard them + **quorum** for consistency.
- **B+ Trees or LSM Trees** on disk with **Bloom filters** to skip misses.
- **Priority queues (heaps)** in schedulers.
- **Queues** (Kafka, RabbitMQ) with **backpressure** and **retries** wrapping them.
- **Graphs** everywhere — dependency DAGs, call traces, PageRank.
- **BFS / DFS / topological sort** to walk those graphs.
- **Skip lists** or balanced trees for ordered in-memory data.
- **LRU / LFU caches** in front of every slow thing.
- **Sliding windows** for rate limits and streaming metrics.
- **MapReduce (D&C)** for distributed compute.
- **Consensus (Raft)** to elect a leader and agree on config.

If you know your DSA cold, you already know 80% of what distributed systems do. System design is DSA scaled across machines, wrapped in retries, and named "microservices."

## Cheat sheet

- **Hash table** = Redis / DynamoDB / cache.
- **Consistent hashing** = every distributed hash table's sharding.
- **B+ Tree / LSM Tree** = every DB index.
- **Bloom filter** = every LSM SSTable, Chrome Safe Browsing.
- **Heap** = scheduler, top-K, Dijkstra, timers.
- **Skip list** = Redis ZSET, Java `ConcurrentSkipListMap`.
- **Trie** = autocomplete, IP routing, Aho-Corasick pattern matching.
- **BFS / DFS** = PageRank, garbage collection, dependency resolution.
- **Topological sort** = build systems, package managers, Airflow.
- **Sliding window** = rate limiter, streaming metrics.
- **LRU / LFU** = every cache, every CPU.
- **MapReduce** = D&C at cluster scale.
- **Consensus (Raft)** = etcd, ZooKeeper, Kubernetes brain.
- **Interview flag:** whenever an interviewer asks "how would you build X?" — pair the SD component with the DSA primitive underneath. That signals depth.
