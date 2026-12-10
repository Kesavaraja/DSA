# Worked Design: Chat / WhatsApp

> **The connection-heavy, ordering-heavy, delivery-guarantee design question.** Cover long-lived connections, message routing, delivery semantics, group chats, and presence.

## Requirements

**Functional:**
- 1:1 messaging, group chats (up to ~256 members).
- Text + media (images, video, files).
- Delivery status: sent, delivered, read.
- Presence: online / last seen.
- Message history sync across devices.

**Non-functional:**
- 2B DAU (WhatsApp scale).
- ~50 messages sent per user per day.
- p99 message delivery latency < 500 ms.
- Messages must not be lost.
- End-to-end encryption (WhatsApp uses Signal protocol).

## Estimation

- **Sent messages/day:** 2B × 50 = 100B / day = ~1.2M QPS avg, ~4M peak.
- **Storage per message (encrypted):** ~1 KB. 100B/day × 1 KB = 100 TB/day.
- **Connections:** most active users have a persistent WebSocket. Peak concurrent: ~500M-1B.
- **Bandwidth:** dominated by media, not text. Direct S3/CDN uploads.

## High-level design

```
[Mobile/Web Client]
      |
      | WebSocket / MQTT (persistent)
      v
[Connection Gateway (10s of thousands of instances)]
      |
      | subscribes to
      v
[Session Registry (which user is on which gateway)]
      |
      v
[Message Broker (Kafka / RabbitMQ) — partitioned by recipient_id]
      |
      v
[Message Storage (Cassandra) + Media on S3/CDN]
      |
      v
[Push Notification Service (APNS / FCM) for offline recipients]
```

## Connection layer

Persistent connections are the core. Options:
- **WebSocket** — over HTTPS. Widely supported. What browsers use.
- **MQTT** — lightweight pub/sub, designed for IoT. WhatsApp uses MQTT on mobile.
- **HTTP/2 or gRPC streams** — modern alternatives.
- **HTTP long polling** — fallback when WebSockets blocked (corporate proxies).

**Connection gateway** is a stateless (in terms of persistence) service that:
- Terminates the WebSocket / MQTT.
- Authenticates the user (JWT).
- Registers `(user_id, device_id) → gateway_instance` in a session registry.
- Receives messages FROM client, publishes to Kafka.
- Receives messages FOR client from Kafka, pushes down the socket.

Session registry: Redis (KV: `user:{id}` → `gateway_id`). TTL matches heartbeat cycle.

## Send flow

1. Alice's client sends encrypted message to her gateway over WebSocket.
2. Gateway validates + publishes to Kafka topic `messages`, partitioned by recipient_id.
3. Consumer(s) read partition assigned to them, do:
   - Persist to Cassandra (`chat_messages` table).
   - Look up recipient's gateway in session registry.
   - If online → forward to that gateway → push down socket.
   - If offline → send push notification via APNS/FCM.
4. Delivery ack path: recipient's gateway sends `delivered` receipt back through the same pipeline.

## Message storage

**Cassandra table:**
```
chat_messages(
  chat_id,           -- partition key: 1:1 hash or group ID
  message_id timeuuid, -- clustering key
  sender_id,
  content (encrypted),
  sent_at,
  ...
)
```

Queries:
- Load recent history: `SELECT * WHERE chat_id = ? ORDER BY message_id DESC LIMIT 50`.
- All hits one partition → one Cassandra node.

**Retention:** WhatsApp deletes on delivery + ack. Some services retain for 30 days for history sync.

## Ordering

- **Within a 1:1 chat:** partition Kafka by `chat_id` → single consumer processes in order. Cassandra clusters by timeuuid → stored in order.
- **Across chats:** no global ordering needed.
- **Group chats:** all members get the same partition; consumer processes in order.

## Group chats

For a group of N members:
- Fanout on write: publish message N times (one per recipient). Bounded by group size.
- Group chats > 256 members → server does the fanout (still practical).
- Really big broadcasts (channels of 1M users) — different design; use pull model + polling.

## Presence + last-seen

- On connect: gateway writes `presence:{user_id} = online` to Redis with heartbeat TTL.
- On disconnect / TTL expiry: mark offline; record last-seen timestamp.
- Broadcast presence to friends: expensive at scale. WhatsApp aggressively limits presence to direct chats or opt-in.

## Delivery status

Three states: **sent** (client submitted) → **delivered** (recipient's device received) → **read** (recipient opened chat).

- Sent: acked by gateway on ingest.
- Delivered: acked when recipient's gateway pushes to client + client acks receipt.
- Read: sent when recipient opens chat.

Each ack traverses the same pipeline (Kafka partitioned by sender_id for read receipts).

## End-to-end encryption

WhatsApp uses the **Signal Protocol**:
- Each device has a long-term identity key.
- Sessions use Diffie-Hellman ratcheting for forward secrecy.
- Server never sees plaintext.
- Group chats: sender encrypts per-member (fanout on encrypt) OR uses sender-key protocol (broadcast one encrypted blob).

**Interview note:** you're not expected to implement Signal, but must know:
- Server stores encrypted blobs, never has keys.
- Key management is device-side.
- Requires trust-on-first-use (TOFU) or QR code verification.

## Multi-device sync

Modern chat apps sync across phone, web, desktop.

- Each user has 1..N devices, each with its own key.
- On send: encrypt for all recipient's devices + all sender's own devices.
- Server delivers to each active device.
- Long-history sync: encrypted history sync (WhatsApp has "chat backup" flow).

## Push notifications for offline users

- APNS (iOS), FCM (Android/Web).
- Fire-and-forget from consumer when recipient's session registry lookup returns "offline".
- Contains only "You have a new message from X" — no plaintext content (E2E encrypted).

## Media handling

- Client uploads to signed S3 URL (bypasses gateway).
- Sends message with media URL + encryption metadata.
- Recipient client downloads from CDN + decrypts locally.
- Server never touches media plaintext.

## Failure modes

- **Gateway crash** — connections drop. Clients auto-reconnect within 1s. Session registry entry expires; new gateway registers.
- **Kafka partition lag** — messages queue up. Delivery slows but no loss.
- **Cassandra hot partition** (huge group with many messages/sec) — split by (chat_id, hour_bucket) or introduce sharding within chat.
- **APNS/FCM down** — offline users see messages on next open. Retry queue in memory.
- **Region outage** — active-active multi-region deployment. Users route to nearest region.

## Scaling numbers

- 1M QPS peak → 1000 gateways × 1000 conc conns each × 1 msg/sec/conn.
- Kafka: 100 partitions per topic × 10 topics (regions/shards).
- Cassandra: 1000 nodes, RF=3, 300 TB/year.

## Interview follow-ups

- **"How do you deliver in order across gateway restarts?"** — Kafka partition + sequence numbers. Client re-fetches missed messages by seq number on reconnect.
- **"What if a message is delivered twice?"** — client dedupes by message ID.
- **"How do you sync 5 years of chat history to a new phone?"** — encrypted backup uploaded to iCloud/Google Drive, keys derived from user password.
- **"How to scale groups of 1M members?"** — server-side "broadcast list", no delivery receipts, batching.
- **"How does typing indicator work?"** — ephemeral event on the socket, TTL a few seconds, not persisted.

## Cheat sheet

- **WebSocket / MQTT gateways** hold persistent connections. Stateless per-message; state in Redis session registry.
- **Kafka partitioned by recipient_id** for ordering + backpressure.
- **Cassandra for message storage,** partitioned by chat_id.
- **Media direct to S3 + CDN; server never touches plaintext.**
- **Delivery states: sent → delivered → read.** Each is an ack round-trip.
- **APNS/FCM for offline push.**
- **End-to-end encryption via Signal Protocol** — server sees ciphertext only.
- **Group chats: fanout on write, capped at bounded size.**
- **Presence: Redis + heartbeat TTL, limited who-sees-whom by design.**
- **Interview flag: always mention connection layer, ordering, delivery guarantees, E2E encryption.**
