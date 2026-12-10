# Message Queues & Event Streaming

> **One-line summary:** Message queues decouple producers from consumers, absorb traffic spikes, enable async work, and are the backbone of every microservice architecture. Kafka, RabbitMQ, and SQS are the three you'll be asked about.

## Why async messaging

Synchronous "call and wait" is fine for small systems. As you scale, sync becomes a liability:
- If service B is slow, service A slows too.
- If service B is down, A cascades to failure.
- Retries hammer B when it recovers ("thundering herd").
- Traffic spikes need matching capacity in all downstream services.

**Async messaging** puts a buffer between them:
- Producer writes to a queue and returns immediately.
- Consumer reads at its own pace.
- Downstream failures don't propagate; messages queue up.
- Traffic spikes get absorbed; consumers drain over time.

## Queue vs pub/sub vs stream

**Point-to-point queue** (SQS, RabbitMQ classic)
- Producer → queue → **one** consumer (out of many).
- Once processed, message is gone.
- Use for: task queues, background jobs.

**Pub/sub (fanout)** (SNS, RabbitMQ exchange, Redis pub/sub)
- Producer → topic → **all** subscribers get a copy.
- Use for: broadcasting events to multiple services.

**Log-structured stream** (Kafka, Kinesis, Pulsar)
- Producer → topic (partitioned log) → consumers read at their own offset.
- Messages persisted; multiple consumer groups can replay independently.
- Use for: event sourcing, real-time analytics, cross-service data pipelines.

**Modern reality:** the boundaries blur. Kafka can act like a queue. RabbitMQ 3.10+ has streams. SQS added FIFO. Pick based on ordering, retention, and delivery semantics — not category.

## Delivery semantics

**At-most-once** — fire and forget. Message may be lost. (Fast, weak.)

**At-least-once** — retry until acked. Message may be delivered 2+ times. (Standard for most queues; requires idempotent consumers.)

**Exactly-once** — the holy grail. Message delivered exactly once. Hard.
- Kafka claims exactly-once via idempotent producers + transactional writes.
- In practice: **at-least-once + idempotent processing** is the industry pattern. True exactly-once requires participation from every hop.

**Idempotent consumers** — the practical trick:
- Assign each message a stable ID (producer-side).
- Consumer stores "processed IDs" (Redis TTL, DB unique index).
- Reject duplicates on second delivery.

## Ordering guarantees

- **No ordering** — messages arrive in any order. Cheapest. (SQS standard.)
- **Per-partition / per-key** — messages with same key arrive in send order. Kafka's default. Great for "all events for user U in order."
- **Global ordering** — all messages ever, in order. Impossible at scale — requires a single partition. (SQS FIFO is per-message-group.)

**Trade:** ordering costs parallelism. Per-key ordering lets you parallelize across keys.

## Kafka in depth

Kafka is a distributed, partitioned, replicated log. The lingua franca of streaming.

**Key concepts:**
- **Topic** — a named stream (e.g., `user-signups`).
- **Partition** — a topic is split into N partitions; each is an ordered log. Producers pick partition (usually by key hash).
- **Broker** — server that hosts partitions.
- **Consumer group** — a set of consumers that jointly consume a topic; each partition assigned to one consumer.
- **Offset** — consumer's position in the log. Stored by consumer or Kafka.
- **Replication factor** — how many brokers hold a copy of each partition. Typical: 3.

**Delivery model:** consumers pull. They control their pace and offsets. No push, no ACK.

**Scaling:**
- Add partitions → more parallelism.
- Add consumers in a group → more throughput (capped at partition count).
- Add brokers → more storage / more partitions.

**Retention:** configurable per topic. Common: 7 days, or size-based. This is why Kafka can act as a replayable event log.

## RabbitMQ in depth

Traditional message broker. Rich routing.

**Key concepts:**
- **Exchange** — where producers publish.
- **Queue** — where consumers pull.
- **Binding** — rule mapping exchange → queue.
- Exchange types: direct, topic (wildcard), fanout, headers.

**Delivery model:** push to consumer. Consumer acks; on non-ack after timeout, redelivered.

**Strengths:** flexible routing, per-message acks, priority queues, dead-letter queues, TTL.

**Weaknesses:** harder to scale than Kafka. Not designed for event replay. Slower per-message throughput.

## SQS (AWS)

Managed, no infrastructure. Two modes:
- **Standard SQS:** at-least-once, best-effort ordering, near-infinite throughput.
- **FIFO SQS:** exactly-once, strict ordering per message group, ~3000 msg/sec throughput.

Pair with **SNS** for pub/sub fanout to multiple SQS queues.

**Great choice when:** you want managed, moderate scale, don't need Kafka's replay.

## Common patterns

**Task queue** — producer pushes work, consumers pull and process.
- Sidekiq (Ruby, Redis), Celery (Python, RabbitMQ), BullMQ (Node, Redis), AWS Lambda + SQS.

**Event sourcing** — every state change is an event in a log. Current state = replay of events. Kafka is the canonical store.

**CQRS (Command Query Responsibility Segregation)** — writes go through commands (event log), reads go from precomputed projections. Pairs with event sourcing.

**CDC (Change Data Capture)** — Debezium / Kafka Connect stream DB changes as events. Powers "cache invalidation on DB write" patterns.

**Outbox pattern** — write DB change + event to outbox in same local transaction. Separate poller reads outbox and publishes to queue. Guarantees exactly-once publication despite crashes.

**Dead letter queue (DLQ)** — messages that fail after N retries go to DLQ for manual inspection. Never let bad messages block the queue.

## Backpressure & flow control

Producers faster than consumers → queue grows unbounded → memory / disk explodes → system dies.

**Mitigate:**
- **Bounded queues** — reject new writes when full.
- **Rate-limit producers** — token bucket at the producer.
- **Autoscale consumers** — scale up when queue depth grows.
- **Load shedding** — drop low-priority messages first.

## Common interview questions

**Q: "How do you guarantee exactly-once delivery?"**
A: "You don't, really. Use at-least-once + idempotent consumers. Store processed message IDs in a DB or cache with TTL; reject duplicates."

**Q: "Kafka or RabbitMQ?"**
A: "Kafka for high-throughput streaming, event replay, and multiple consumer groups reading the same topic. RabbitMQ for flexible routing, low latency, and simpler ops when you don't need Kafka's scale."

**Q: "How do you handle a poison message that keeps failing?"**
A: "After N retries, move to a dead-letter queue. Alert on DLQ depth. Never let one bad message stop the pipeline."

**Q: "What if consumer processes a message but crashes before ack?"**
A: "Message redelivered on restart. Consumer must be idempotent (dedupe by message ID)."

## Cheat sheet

- **Async messaging** decouples producers from consumers, absorbs spikes, breaks failure cascades.
- **Kafka** = high-throughput, partitioned log, replay. **RabbitMQ** = flexible routing, per-message acks. **SQS** = managed, simple.
- **At-least-once + idempotent consumer** is the practical delivery model.
- **Ordering costs parallelism** — per-key ordering is the sweet spot.
- **Kafka: topic → partition → offset.** Partitions bound parallelism.
- **DLQ for poison messages;** never let one bad message block the pipeline.
- **Outbox pattern** for exactly-once DB → queue publication.
- **CDC (Debezium)** for streaming DB changes to Kafka.
- **Interview flag:** always specify delivery semantics + ordering guarantees when picking a queue.
