# Consensus — Paxos, Raft, and Coordination

> **One-line summary:** When multiple nodes must agree on a value despite failures, you need a consensus algorithm. Raft is what modern systems use; Paxos is the older, harder-to-explain original. In an interview you name-drop them and describe the guarantees.

## The problem

Distributed systems need to agree on things:
- Who is the leader?
- What order did these writes happen in?
- Is this transaction committed?
- What's the current cluster membership?

A single "coordinator" node is a single point of failure. Consensus algorithms let a group of nodes agree, tolerating up to (N-1)/2 failures.

Once you have consensus, you can build:
- Leader election.
- Consistent config (etcd, ZooKeeper).
- Distributed locks.
- Replicated state machines (the "log" in Kafka Streams, RocksDB replicas).
- Distributed transactions (Spanner).

## The guarantees

Consensus algorithms provide:
- **Agreement** — all correct nodes decide the same value.
- **Validity** — the decided value was proposed by some node.
- **Termination** — the algorithm eventually decides (given network reliability).

FLP theorem (famous): in a purely asynchronous network with even one crash failure, deterministic consensus is impossible. Real systems break the theorem by using timeouts (partial synchrony).

## Raft — the modern default

Designed by Diego Ongaro at Stanford (2014) specifically to be understandable. It's now the consensus algorithm in etcd, Consul, TiKV, CockroachDB, RethinkDB, and many more.

**Roles:** every node is one of:
- **Leader** — accepts writes, replicates to followers.
- **Follower** — passive; applies what leader tells it.
- **Candidate** — trying to become leader after election timeout.

**Terms** — monotonically increasing epoch numbers. Every term has at most one leader. Terms prevent split brain: two "leaders" can't have the same term.

**Election:**
1. Follower doesn't hear from leader for `electionTimeout` (150-300 ms randomized).
2. It becomes candidate, increments term, votes for itself, asks peers for votes.
3. If majority votes yes → becomes leader.
4. If tie or no majority → wait randomized time, try again.

**Log replication:**
1. Client sends command to leader.
2. Leader appends to its log.
3. Leader sends `AppendEntries` to followers.
4. When a majority ack, leader commits and applies to state machine.
5. Leader tells followers to commit on next heartbeat.

**Safety properties:**
- Only nodes with an up-to-date log can be elected leader (prevents lost writes).
- Committed entries are never overwritten.

**Failure handling:**
- Leader dies → new election within `electionTimeout`.
- Follower dies → leader retries `AppendEntries` until it comes back.
- Network partition → minority partition can't elect (needs majority); majority partition keeps working.

## Paxos — the older, harder original

Leslie Lamport, 1998. Provably correct, notoriously hard to explain.

**Roles:** Proposer, Acceptor, Learner. Two-phase protocol (prepare + accept).

**Multi-Paxos** — the practical variant for replicated logs. Elects a stable leader who proposes many values.

**Why we still care:**
- Google's Chubby (predecessor to ZooKeeper) uses Paxos.
- Google Spanner uses Paxos.
- Historical importance; interview name-drop.

**In practice, prefer Raft** unless you have a legacy Paxos codebase.

## ZooKeeper / etcd / Consul

These are **coordination services** — they run consensus internally and expose a small, useful API.

**Common operations:**
- **Get / put a small value** — for cluster config, feature flags, leader info.
- **Watch** a value — get notified on change.
- **Ephemeral nodes** — auto-deleted when the session ends. Used for presence / leader election.
- **Distributed locks** — via ephemeral sequential nodes.
- **Barriers** — wait for N nodes to be ready.

**When to use:**
- Store small (KB-scale) config that must be consistent across the cluster.
- Elect a leader for stateful services.
- Implement a distributed lock.

**When NOT to use:**
- General data storage. These are not scalable databases.
- High-throughput write workloads. Consensus is expensive.
- Anything with data > few MB.

**Comparison:**

| Feature | ZooKeeper | etcd | Consul |
|---|---|---|---|
| Consensus | ZAB (Paxos-ish) | Raft | Raft |
| API style | Filesystem-like | HTTP + gRPC | HTTP |
| Watches | Yes | Yes (streamed) | Yes |
| Service discovery | Manual | Extras via etcd-operator | Native + health checks |
| Popular users | Kafka (< 2.8), Hadoop, HBase | Kubernetes (its brain), CoreOS, TiDB | HashiCorp stack, service mesh |

Kubernetes uses etcd for all its state — Pods, Services, Secrets, ConfigMaps all live in etcd.

## Leader election patterns

**Pattern 1: Coordination-service backed**
- Nodes try to create an ephemeral node in ZK / etcd. Whoever creates first is the leader.
- On leader failure, ephemeral node disappears; standby detects and takes over.

**Pattern 2: Raft-based**
- Embed a Raft library (etcd/raft in Go). Leader is baked into the algorithm.

**Pattern 3: Database-based**
- INSERT INTO leaders (id, expires_at) ON CONFLICT UPDATE ... — atomic; whoever wins keeps a lease.
- Not fault tolerant to DB partitions but simple.

**Pattern 4: Lease-based**
- Each node acquires a lease (Redis, DB) for T seconds. Renews before expiration. Others wait.
- Redis SET NX + PX is a common one-liner; Redlock adds redundancy.

## Distributed locks — the pitfalls

Locks in distributed systems are notoriously tricky. Common issues:

**Process pause** — lock holder pauses (GC, VM live-migration) for longer than the lease. Lease expires, someone else grabs it. Now two holders think they own the lock.
- Fix: **fencing token** — every lock issue includes a monotonic counter. Downstream service ignores requests with stale tokens.

**Network partition** — lock holder is unreachable. Was it dead, or just slow? You must choose: trust the lease (may double-grant) or wait forever (may deadlock).

**Redis Redlock controversy** — Redis's proposed distributed lock protocol; Martin Kleppmann critiqued it as unsafe under GC pauses. In practice: Redlock is fine for non-critical use; use ZK/etcd for critical mutual exclusion.

**Best practice:** avoid distributed locks. Prefer optimistic concurrency (compare-and-swap, versioned records) or single-writer partitioning.

## Interview soundbites

**Q: How does Raft elect a leader?**
> "Followers time out if they don't hear from a leader. The one that times out first becomes a candidate, increments the term, votes for itself, and asks peers for votes. Majority wins. Terms prevent split brain."

**Q: What's the difference between Paxos and Raft?**
> "Same goal: distributed consensus. Raft is designed to be understandable and comes with clear leader election and log replication protocols. Paxos is more abstract and famously hard to explain. Modern systems (etcd, Consul, CockroachDB) use Raft."

**Q: Why does Kubernetes use etcd?**
> "Kubernetes needs a strongly consistent, fault-tolerant store for cluster state. etcd provides that via Raft. All controllers watch etcd and reconcile toward the desired state."

## Cheat sheet

- **Consensus** = many nodes agree on one value despite failures. Tolerates (N-1)/2 crashes.
- **Raft** is the modern default. Roles: leader, follower, candidate. Terms prevent split brain.
- **Paxos** is the older ancestor; still used in Google Spanner, Chubby.
- **ZooKeeper / etcd / Consul** = coordination services running consensus internally. Store small config, elect leaders, distributed locks.
- **Kubernetes runs on etcd.** All cluster state is Raft-replicated.
- **Distributed locks are dangerous** — process pauses can double-grant. Use fencing tokens or avoid entirely.
- **Never use consensus for high-throughput data storage.** It's for config + coordination, not general reads/writes.
