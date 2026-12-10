# Worked Design: Video Streaming (YouTube / Netflix)

> **The big-data, big-bandwidth design question.** Covers video ingest, encoding, adaptive bitrate, CDN distribution, and recommendations.

## Requirements

**Functional:**
- Users upload videos (YouTube) OR studios upload catalog (Netflix).
- Users play videos on multiple devices (web, mobile, TV).
- Adaptive quality (auto-switch resolution based on bandwidth).
- Search, browse, personalized recommendations.
- Seek, pause, resume.
- Live streaming (optional / separate design).

**Non-functional:**
- 2B users (YouTube).
- 1B+ hours watched daily.
- 500 hours of video uploaded per minute (YouTube).
- p99 startup latency < 2 seconds.
- Availability 99.99%.
- Global.

## Estimation

**Bandwidth:**
- 1 hour HD (1080p) = ~3 GB. 4K = ~10 GB.
- 1B hours/day × 3 GB avg = **3 EB/day = 35 TB/sec average.**
- Peak (prime time) = 3-5x that.
- This is the fundamental cost driver. CDN is 90%+ of Netflix's infrastructure spend.

**Storage:**
- 500 hours/min uploaded × 60 × 24 = 720k hours/day.
- Each stored in ~6 quality tiers + thumbnails.
- Raw: ~720k × 5 GB avg × 6 tiers = **~20 PB/day of new video** (YouTube).

**Metadata:**
- 1B videos × 5 KB metadata = 5 TB. Trivial vs the video bytes.

## High-level architecture

```
[Uploader] → [Upload service] → [Object store (S3)]
                                         |
                                         v
                              [Transcoding pipeline]
                              (Kafka + workers + FFmpeg)
                                         |
                                         v
                              [Multi-bitrate + HLS/DASH manifests]
                                         |
                                         v
                              [Origin storage]
                                         |
                                         v
                     [CDN (Netflix Open Connect / Cloudflare / Google CDN)]
                                         |
                                         v
                                     [Player]

[Viewer] → [API (metadata, recs, playback URL)] → [CDN URL] → stream chunks
```

## Upload + transcoding pipeline

1. Client requests upload — API returns signed S3 URL.
2. Client uploads raw video direct to S3 (bypasses your servers).
3. On upload complete, S3 event → Kafka → transcoding queue.
4. Transcoding workers (FFmpeg or hardware encoders):
   - Split into 2-10 second chunks.
   - Encode each chunk to multiple bitrates (240p, 360p, 480p, 720p, 1080p, 4K).
   - Encode multiple codecs (H.264 for compat, H.265/AV1 for efficiency).
   - Generate DASH / HLS manifests (playlists).
5. Write outputs back to S3 / object store.
6. Distribute to CDN origins.
7. Mark video ready for playback in metadata DB.

**Sharded transcoding:** each chunk transcoded independently → massively parallel. A 1-hour video splits into ~600 chunks × 6 bitrates = 3600 jobs.

## Adaptive Bitrate Streaming (ABR)

Client requests the manifest (short playlist file). Manifest lists chunk URLs at each bitrate.

Player algorithm:
1. Start at lowest bitrate for fast start.
2. Measure download bandwidth of first chunks.
3. If bandwidth > threshold → step up to next bitrate.
4. If chunk download too slow (buffer draining) → step down.

Protocols:
- **HLS (HTTP Live Streaming)** — Apple standard. Widely supported.
- **DASH (Dynamic Adaptive Streaming over HTTP)** — MPEG standard. Widely used.
- **CMAF** — modern common container; reduces storage duplication.

## CDN — the whole game

Bandwidth is the killer cost. Serving from origin at scale is impossible.

**Netflix Open Connect:**
- Netflix builds custom CDN. ~15,000 servers deployed inside ISP networks worldwide.
- ISPs get faster streaming, Netflix gets lower egress cost.
- Content preloaded during off-peak (Fill Windows).

**Third-party CDN:**
- YouTube uses Google's edge network (also custom).
- Others use Akamai, Cloudflare, Fastly, AWS CloudFront.

**Caching hierarchy:**
- Edge (city PoP) — serves 90% of requests.
- Regional origin — serves cache misses from edge.
- Central origin (S3) — final source of truth.

**Cache-Control:** immutable chunks with far-future TTL. Manifests change (add new chunks for live); short TTL.

## Metadata + player API

**Metadata DB (Postgres or MongoDB, sharded by video_id):**
```
videos(video_id, title, description, uploader_id, duration, status, ...)
```

**Playback request flow:**
1. Client requests `/videos/:id`.
2. API returns metadata + manifest URL.
3. Client fetches manifest from CDN.
4. Client fetches chunks from CDN.

**Analytics writeback (async):**
- Client emits playback events: `started, paused, quality_changed, ended`.
- To Kafka → to analytics DB (BigQuery / ClickHouse).

## Recommendations

- Not part of playback critical path but drives 80% of Netflix viewing.
- Offline batch: nightly Spark job trains models on watch history.
- Serve at API request time from Redis cache of `user_id → recommended_video_ids[]`.
- Real-time re-ranking with lightweight model based on session context.

## Live streaming

- More constrained: sub-second glass-to-glass latency for real time.
- Ingest: RTMP or WebRTC.
- Transcode in real time (hardware).
- Deliver via low-latency HLS (chunk size 200 ms) or WebRTC direct.
- Trade-off: latency vs quality. Traditional HLS = 30-second latency. LL-HLS = 3-5 sec. WebRTC = < 1 sec but harder to scale.

## Storage tiers (cost management)

Not all video needs to be on hot storage.

- **Hot** (S3 Standard): newly uploaded, popular videos. Millisecond access.
- **Warm** (S3 IA / Cassandra): mid-popularity. Slower, cheaper.
- **Cold** (S3 Glacier): archive. Rarely watched but must be preserved. Retrieval takes minutes.
- **Delete** (never for YouTube; Netflix trims low-view content aggressively).

## Failure modes

- **CDN edge outage** — clients failover to another PoP via DNS/anycast. Usually seamless.
- **Transcoding lag** — new uploads delayed. Alert on queue depth.
- **Origin outage** — CDN cache absorbs; eventually stale for missing chunks. Very rare.
- **Regional origin outage** — traffic reroutes to another region. Multi-region essential.

## Cost optimization

- **Peer-assisted delivery** (WebRTC): browsers share chunks with each other. Reduces CDN egress. Twitch tried it; niche adoption.
- **Efficient codecs**: AV1 saves 30% bandwidth vs H.264. Netflix invests heavily.
- **Right-sizing bitrate ladder**: don't encode 4K if 90% of users watch at 720p.

## Interview follow-ups

- **"Why not stream directly from S3?"** — bandwidth cost is astronomical at scale. CDN reduces to edge (cheaper) and improves latency.
- **"How do you handle a video that goes viral suddenly?"** — CDN auto-caches at more PoPs. Origin needs headroom.
- **"How do you protect content from piracy?"** — DRM (Widevine, PlayReady, FairPlay). Chunks encrypted; key rotation.
- **"How do you support live streaming at scale?"** — LL-HLS or WebRTC + custom transcoder. Different architecture than VOD.
- **"How do you rank recommendations?"** — offline collaborative filtering + neural retrieval + real-time re-rank.

## Cheat sheet

- **Client uploads direct to S3;** transcoding is async.
- **Transcode into a bitrate ladder + multiple codecs;** shard by chunks.
- **HLS or DASH manifests;** ABR picks best bitrate for current bandwidth.
- **CDN is 90% of infrastructure cost** — invest here (own CDN like Netflix, or Google/CloudFront).
- **Immutable chunks with far-future cache TTL.**
- **Metadata in Postgres/Mongo;** analytics in BigQuery via Kafka.
- **Recommendations = offline batch + online re-rank.**
- **DRM (Widevine/PlayReady/FairPlay)** for premium content.
- **Multi-region + multi-CDN for availability.**
- **Interview flag: always start with the bandwidth math (35 TB/sec at YouTube scale).**
