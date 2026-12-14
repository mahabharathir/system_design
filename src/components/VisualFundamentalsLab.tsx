import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Cpu,
  Database,
  FileText,
  GitBranch,
  Layers,
  Lock,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Unlock,
  Workflow,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  CapTheoremVisualLab,
  CdnDnsVisualLab,
  CircuitBreakerVisualLab,
  DbIndexingVisualLab,
  FactoryBuilderVisualLab,
  LruCacheVisualLab,
  ObserverPatternVisualLab,
  RealtimeProtocolsVisualLab,
} from './MoreVisualLabs';
import {
  ApiGatewayAuthVisualLab,
  IdempotencyVisualLab,
  MicroservicesGrpcVisualLab,
  RaftConsensusVisualLab,
  SagaOutboxVisualLab,
  ScalingStorageVisualLab,
  SnowflakeBloomVisualLab,
  SqlVsNosqlVisualLab,
} from './AdvancedHldVisualLabs';
import {
  AcidIsolationVisualLab,
  ApiPaginationVisualLab,
  AvailabilityNinesVisualLab,
  CapacityEstimationVisualLab,
  LatencyThroughputVisualLab,
} from './CoreFundamentalsLabs';
import {
  LlmInferenceCacheVisualLab,
  RagVectorSearchVisualLab,
} from './GenAiVisualLabs';
import {
  LEARNING_CHAPTERS,
  VISUAL_LAB_QUIZZES,
} from '../data/visualLabQuizzes';

type TrackFilter = 'all' | 'hld' | 'lld';
type LabId =
  | 'load-balancer'
  | 'caching'
  | 'consistent-hashing'
  | 'replication-sharding'
  | 'rate-limiter'
  | 'cdn-dns'
  | 'cap-theorem'
  | 'db-indexing'
  | 'circuit-breaker'
  | 'realtime-protocols'
  | 'sql-vs-nosql'
  | 'saga-outbox'
  | 'api-gateway-auth'
  | 'idempotency'
  | 'raft-consensus'
  | 'snowflake-bloom'
  | 'microservices-grpc'
  | 'scaling-storage'
  | 'latency-throughput'
  | 'availability-nines'
  | 'acid-isolation'
  | 'capacity-estimation'
  | 'api-pagination'
  | 'rag-vector-search'
  | 'llm-inference-cache'
  | 'solid-strategy'
  | 'state-machine'
  | 'concurrency-deadlock'
  | 'observer-pattern'
  | 'factory-builder'
  | 'lru-cache';

interface ComparisonRow {
  option: string;
  mechanism: string;
  whenToUse: string;
}

interface LabMeta {
  id: LabId;
  track: 'HLD' | 'LLD';
  code: string;
  title: string;
  subtitle: string;
  whatItIs: string;
  howItWorks: string[];
  tryThis: string[];
  comparisons: ComparisonRow[];
  realWorldExamples: string;
  interviewTakeaway: string;
}

const VISUAL_LABS: LabMeta[] = [
  {
    id: 'load-balancer',
    track: 'HLD',
    code: 'HLD 01',
    title: 'Load Balancing & Failover',
    subtitle: 'Watch Round Robin, Weighted, and Least Connections route live traffic and survive a dead server.',
    whatItIs:
      'A Load Balancer sits in front of your application servers and acts as a traffic cop. Instead of sending all users to a single machine that would quickly crash, it spreads incoming requests across a pool of healthy servers and automatically hides any server that fails.',
    howItWorks: [
      'Clients connect to one public domain/IP owned by the L7 Load Balancer (reverse proxy).',
      'The Load Balancer runs periodic health checks (e.g., GET /healthz every 5s) to track which backend nodes are alive.',
      'For each request, it picks a healthy server using a routing algorithm (Round Robin, Weighted, or Least Connections) and forwards the payload.',
    ],
    tryThis: [
      'Select Round Robin and click "Send 1 Req" three times to see traffic cycle evenly App-01 → App-02 → App-03.',
      'Switch to Least Connections and click "Send 1 Req" — watch it skip busy App-03 and route directly to whichever server currently has the fewest active connections.',
      'Click "Kill App-02" and fire "Burst ×6" to watch the health check remove App-02 (503) and keep the system alive with zero dropped users.',
    ],
    comparisons: [
      {
        option: 'Round Robin',
        mechanism: 'Sends requests 1-2-3 in fixed circular order.',
        whenToUse: 'Stateless servers with identical CPU/RAM and uniform fast requests.',
      },
      {
        option: 'Weighted (3:2:1)',
        mechanism: 'Sends proportionally more traffic to higher-weight nodes.',
        whenToUse: 'Mixed hardware sizes or gradual canary rollouts (e.g., 5% traffic to v2).',
      },
      {
        option: 'Least Connections',
        mechanism: 'Picks the server with the fewest currently open requests.',
        whenToUse: 'Variable request durations (slow DB reports, streaming, WebSockets).',
      },
    ],
    realWorldExamples: 'AWS ALB / NLB · NGINX · HAProxy · Envoy Proxy · Cloudflare Edge',
    interviewTakeaway: 'Use Least Connections when request durations vary; pair L7 health checks so dead nodes drain in <5s.',
  },
  {
    id: 'caching',
    track: 'HLD',
    code: 'HLD 02',
    title: 'Caching Strategies & Stampede',
    subtitle: 'Compare Cache-Aside, Write-Through, and Write-Back — then trigger a 50-request thundering herd.',
    whatItIs:
      'Reading data from in-memory RAM (Redis) takes ~1–2 ms, whereas querying a disk-backed database (Postgres) takes ~20–50 ms and caps out quickly under heavy concurrency. Caching keeps hot data in RAM so 80–95% of reads never touch your database.',
    howItWorks: [
      'Cache Hit: The app checks Redis first, finds the key, and returns in ~2 ms with zero database load.',
      'Cache Miss: Redis returns null, so the app queries Postgres (~28 ms), writes the result back into Redis with a TTL expiration, and returns it.',
      'Thundering Herd (Stampede): If a viral key expires while 50 requests arrive simultaneously, all 50 miss Redis and slam Postgres unless protected by Singleflight locking.',
    ],
    tryThis: [
      'Click "Read Warm (Hit)" vs "Read Cold (Miss)" and compare the animated route, latency (2 ms vs 29 ms), and Postgres query count.',
      'Switch to "Write-Back" and click "Write Key" — notice the ultra-fast 3 ms response, but Postgres stays stale until you click "Flush Async Queue".',
      'Leave Singleflight OFF and click "50-Req Stampede" to overload Postgres (420 ms). Now toggle Singleflight ON and fire the stampede again — only 1 DB query executes!',
    ],
    comparisons: [
      {
        option: 'Cache-Aside (Lazy)',
        mechanism: 'App reads cache first; on miss, reads DB and populates cache. Writes update DB and invalidate cache.',
        whenToUse: 'Read-heavy apps (profiles, URLs, catalogs). Watch out: cold-start misses and brief staleness.',
      },
      {
        option: 'Write-Through',
        mechanism: 'Every write updates both Cache and DB synchronously before returning.',
        whenToUse: 'When reads must always see fresh writes. Watch out: slower write latency and unused keys cached.',
      },
      {
        option: 'Write-Back (Write-Behind)',
        mechanism: 'Writes go to Cache RAM immediately and flush asynchronously to DB in batches.',
        whenToUse: 'Extreme write throughput (view counters, gaming leaderboards). Watch out: data loss risk if cache crashes before flush.',
      },
    ],
    realWorldExamples: 'Redis · Memcached · Facebook TAO · Twitter Timeline Cache',
    interviewTakeaway: 'Singleflight request coalescing collapses 50 simultaneous cold-key misses into 1 database query.',
  },
  {
    id: 'consistent-hashing',
    track: 'HLD',
    code: 'HLD 03',
    title: 'Consistent Hashing Ring',
    subtitle: 'Add or remove nodes on a 360° hash ring and inspect exactly how few keys remap with Virtual Nodes.',
    whatItIs:
      'When you split data across N cache or database servers using simple hash(key) % N, adding just 1 new server changes N and forces ~75–85% of all keys to move — triggering a massive cache miss storm. Consistent Hashing places both servers and keys on a 0°–360° circle so scaling moves only ~1/N of the keys.',
    howItWorks: [
      'Hash every server ID and every data key onto a circular ring from 0° to 360°.',
      'To find which server owns a key, start at the key’s position and walk clockwise until you hit the first server marker.',
      'Virtual Nodes (vNodes) place each physical server at multiple spots around the ring so no single server accidentally owns a giant arc.',
    ],
    tryThis: [
      'Start with Virtual Nodes set to 1× (Skewed) and inspect the Key Distribution Balance bars on the right — notice how uneven the key split is.',
      'Click "Add Server" and look for the amber-ringed keys — only ~2–3 keys (17–25%) moved instead of ~75% under modulo hashing!',
      'Toggle "Virtual Nodes: 3× per Server" and watch the balance bars smooth out dramatically across all active servers.',
    ],
    comparisons: [
      {
        option: 'Modulo Hashing (hash % N)',
        mechanism: 'Maps key directly to bucket index 0..N-1.',
        whenToUse: 'Fixed static cluster sizes only. Adding/removing 1 server invalidates almost the entire cache.',
      },
      {
        option: 'Consistent Hashing (1× Node)',
        mechanism: 'Places each physical server once on the ring.',
        whenToUse: 'Minimizes key movement (~K/N), but suffers from uneven hot-spots if nodes cluster randomly.',
      },
      {
        option: 'Consistent Hashing + vNodes',
        mechanism: 'Gives each physical server 100–200 virtual positions on the ring.',
        whenToUse: 'Production distributed caches and sharded KV stores — balanced load AND minimal remapping.',
      },
    ],
    realWorldExamples: 'Amazon DynamoDB · Apache Cassandra · Discord Guild Routing · Akamai CDN',
    interviewTakeaway: 'Adding a node moves only ~K/N keys instead of ~80% with modulo hashing; vNodes eliminate ring skew.',
  },
  {
    id: 'replication-sharding',
    track: 'HLD',
    code: 'HLD 04',
    title: 'Replication Lag & Sharding',
    subtitle: 'Witness a Stale Read under async replication, fix it with Read-Your-Writes, and solve Celebrity Hot Shards.',
    whatItIs:
      'Databases scale in two distinct ways: Replication copies the same data to read-only followers to scale reads and survive crashes, while Sharding splits rows across independent machines so writes and storage can scale beyond a single server.',
    howItWorks: [
      'Leader-Follower Replication sends all writes to the Primary DB, which streams Write-Ahead Log (WAL) changes asynchronously to Read Replicas.',
      'Because async replication takes 50–300 ms, a user who immediately refreshes after editing their profile can read outdated data from a lagging replica (Stale Read).',
      'Horizontal Sharding computes hash(shard_key) % M to pick a partition, but if one celebrity account gets millions of hits, that single shard melts down (Hot Shard).',
    ],
    tryThis: [
      'In Leader-Follower mode (Async Lag ON, Pin OFF), click "Write v2 + Immediate Read" to catch a live Stale Read where the replica still serves v1.',
      'Enable "Read-Your-Writes Pin: ON" and write again — the user’s immediate read routes straight to Primary and sees fresh data.',
      'Switch to "Horizontal Sharding", click "+ Celebrity Traffic Burst" 3 times to overload Shard 1, then turn "Key Salting ON" and burst again to see load spread evenly.',
    ],
    comparisons: [
      {
        option: 'Async Replication',
        mechanism: 'Primary commits immediately; followers catch up in background.',
        whenToUse: 'Fast writes & high read throughput. Pair with Read-Your-Writes pinning for user-edited content.',
      },
      {
        option: 'Sync Replication',
        mechanism: 'Primary waits for follower ACK before confirming write.',
        whenToUse: 'Financial ledgers / zero data loss (RPO=0). Watch out: slower writes and lower availability if replica stalls.',
      },
      {
        option: 'Salted Sharding Keys',
        mechanism: 'Appends random suffix (e.g., @celeb#0..2) to spread hot keys across shards.',
        whenToUse: 'High-fanout celebrities or viral items. Watch out: reads must scatter-gather across all N salted buckets.',
      },
    ],
    realWorldExamples: 'PostgreSQL Streaming Replication · Vitess (YouTube) · Instagram Sharded Postgres · Spanner',
    interviewTakeaway: 'Pin a user to the primary for 500ms after writes; salt hot partition keys (celeb#0..N) to prevent shard meltdowns.',
  },
  {
    id: 'rate-limiter',
    track: 'HLD',
    code: 'HLD 05',
    title: 'Token Bucket & Kafka Queue',
    subtitle: 'Watch tokens drain on bursts, bounce excess traffic with HTTP 429, and buffer spikes in partitioned logs.',
    whatItIs:
      'Production APIs use two complementary shock absorbers: a Rate Limiter at the edge to reject abusive bursts immediately with HTTP 429, and a Message Queue (Kafka) behind the API to buffer legitimate spiky writes so downstream workers process them at a safe, steady pace.',
    howItWorks: [
      'Token Bucket holds up to C tokens and refills at a steady rate R tokens/sec. Each allowed request spends 1 token.',
      'Short bursts are allowed smoothly as long as tokens remain; once the bucket hits 0, excess requests are rejected instantly with HTTP 429.',
      'Allowed write events are appended sequentially to a Kafka topic partition so workers can drain the backlog even if a downstream DB temporarily slows down.',
    ],
    tryThis: [
      'Click "Fire Burst ×6" twice rapidly — the first 6 drain the bucket and enter Kafka (200 OK), while the second burst bounces off in red as HTTP 429.',
      'Wait 3 seconds (with refill running) and watch green tokens regenerate automatically inside the bucket.',
      'Toggle "Slow Consumer: ON" and send requests — watch the Kafka queue buffer lag rise safely without dropping accepted requests.',
    ],
    comparisons: [
      {
        option: 'Token Bucket',
        mechanism: 'Refills tokens steadily up to burst capacity C.',
        whenToUse: 'Public APIs & gateways where short user bursts should succeed (Stripe, AWS API Gateway).',
      },
      {
        option: 'Sliding Window Log/Counter',
        mechanism: 'Counts exact requests inside the trailing 60-second window.',
        whenToUse: 'Strict compliance quotas with zero boundary spike allowance (login/OTP abuse protection).',
      },
      {
        option: 'Kafka Partitioned Queue',
        mechanism: 'Durable append-only log decoupled from consumer processing speed.',
        whenToUse: 'Decoupling async side-effects (emails, analytics, billing webhooks, search indexing).',
      },
    ],
    realWorldExamples: 'Stripe API Rate Limiter · Cloudflare WAF · Apache Kafka · Amazon SQS',
    interviewTakeaway: 'Rate limit at the edge to shed abusive load early; use queues to absorb spiky writes without crashing DBs.',
  },
  {
    id: 'cdn-dns',
    track: 'HLD',
    code: 'HLD 06',
    title: 'DNS, CDN Edge & Anycast Routing',
    subtitle: 'Route Tokyo, London, and NYC users through Anycast DNS and Edge PoPs vs cross-ocean Origin pulls.',
    whatItIs:
      'Speed of light makes round-trips across oceans slow (~180 ms from Tokyo to US-East). A Content Delivery Network (CDN) caches static files (images, JS/CSS, HLS video chunks) at hundreds of global Edge PoPs right next to users, while Anycast DNS automatically steers each user to the closest healthy PoP.',
    howItWorks: [
      'Your browser queries a Recursive DNS Resolver (cached locally via TTL) which resolves the domain to the nearest Anycast Edge PoP IP.',
      'If the Edge PoP holds the asset (Cache Hit), it responds in ~12–16 ms without ever crossing the ocean.',
      'On an Edge Cache Miss (or after a Purge), the PoP pulls the asset once from the Origin Server, caches it via Cache-Control headers, and serves all subsequent local users at edge speed.',
    ],
    tryThis: [
      'Select "User (Tokyo)" with CDN ON and click "Fetch Static Asset" — watch latency drop to ~16 ms instead of ~194 ms.',
      'Click "Purge Edge" and then click "Fetch Static Asset" twice: the first request pulls from US-East Origin (miss), and the second hits Tokyo Edge instantly.',
      'Toggle "CDN Edge: OFF" or click "Fetch Dynamic API" to see why personalized checkout endpoints still traverse back to Origin.',
    ],
    comparisons: [
      {
        option: 'Pull CDN (Cache on Miss)',
        mechanism: 'Edge fetches from Origin on first request and caches until TTL expires.',
        whenToUse: '95% of web apps, user-uploaded images, and websites with high-traffic hot objects.',
      },
      {
        option: 'Push CDN (Pre-Warm)',
        mechanism: 'Origin proactively uploads files to Edge PoPs before users ask.',
        whenToUse: 'Massive predictable launches (Netflix premiere episodes, game patches, OS updates).',
      },
      {
        option: 'Dynamic API Bypass',
        mechanism: 'Requests with Cache-Control: private/no-store route directly to Origin.',
        whenToUse: 'Authenticated user balances, checkout mutations, and real-time bidding.',
      },
    ],
    realWorldExamples: 'Cloudflare · Amazon CloudFront · Akamai · Fastly · Netflix Open Connect',
    interviewTakeaway: 'Offload 90%+ of media bandwidth at the CDN edge with immutable content-hashed URLs (app.a8f3c.js) and long TTLs.',
  },
  {
    id: 'cap-theorem',
    track: 'HLD',
    code: 'HLD 07',
    title: 'CAP Theorem & Network Partition',
    subtitle: 'Sever the fiber link between US-East and EU-West to experience the unavoidable CP vs AP trade-off.',
    whatItIs:
      'In any distributed database spanning multiple data centers, network cables eventually get cut or packets drop (a Partition, P). The CAP Theorem proves that during a network partition, a system MUST choose between Consistency (reject requests rather than serve stale data) or Availability (stay online even if nodes diverge).',
    howItWorks: [
      'When the network link is healthy, both Consistency and Availability hold because nodes replicate updates cleanly.',
      'When a partition cuts Node 1 off from Node 2, a CP system refuses writes/reads on the minority side (HTTP 503) so two users never see conflicting balances.',
      'An AP system keeps accepting reads and writes on both sides (HTTP 200), accepting temporary stale reads and resolving conflicts later via Last-Write-Wins or CRDTs.',
    ],
    tryThis: [
      'Click "Cut Network Cable" while in CP mode, then click "Write to Node 1" and "Read from Node 2" — both protect consistency by returning 503 instead of diverging.',
      'Switch to "AP (Available)", click "Write to Node 1", then click "Read from Node 2" — notice Node 2 stays up (200 OK) but serves STALE data!',
      'Click "Heal Partition" to see both nodes reconcile back into sync.',
    ],
    comparisons: [
      {
        option: 'CP (Consistency + Partition)',
        mechanism: 'Requires quorum consensus (Raft / Paxos) before acknowledging writes.',
        whenToUse: 'Bank ledgers, inventory counts, seat locks, distributed locks (Spanner, etcd, ZooKeeper).',
      },
      {
        option: 'AP (Availability + Partition)',
        mechanism: 'Every reachable replica accepts reads/writes and syncs asynchronously.',
        whenToUse: 'Shopping carts, social feeds, DNS, metrics, likes/views (Cassandra, DynamoDB AP mode).',
      },
    ],
    realWorldExamples: 'Google Spanner (CP) · etcd / Raft (CP) · Apache Cassandra (AP) · Amazon DynamoDB',
    interviewTakeaway: 'Never say "we pick CA" — network partitions always happen in distributed systems, so you really choose CP vs AP (and PACELC latency vs consistency when healthy).',
  },
  {
    id: 'db-indexing',
    track: 'HLD',
    code: 'HLD 08',
    title: 'Database Indexing (B-Tree vs Scan)',
    subtitle: 'Compare 3-hop O(log N) B-Tree index lookups against 1,000,000-row Full Table Scans and inspect write overhead.',
    whatItIs:
      'Without an index, finding one user in a 1-million-row SQL table forces the database to read every single disk page sequentially (Full Table Scan). A B-Tree Index maintains a sorted balanced tree of keys + row pointers so lookups jump straight to the matching disk block in just 3–4 hops.',
    howItWorks: [
      'A B-Tree packs hundreds of sorted keys into each 8KB–16KB disk page, keeping the tree ultra-shallow (depth 3–4 even for 100 million rows).',
      'On SELECT WHERE id = 524,810, the DB walks Root → Branch → Leaf → Heap Row pointer in ~1.8 ms.',
      'Every secondary index you add slows down INSERT/UPDATE/DELETE because the DB must also update and occasionally split pages in each B-Tree.',
    ],
    tryThis: [
      'With "B-Tree Index" selected, click "SELECT WHERE id = 524,810" and observe only 3 disk pages touched (1.8 ms).',
      'Switch to "No Index — Full Table Scan" and run SELECT again — watch every disk page light up red sequentially (480 ms).',
      'Switch back to B-Tree and click "INSERT Row (Write Cost)" to see why over-indexing hurts write-heavy tables.',
    ],
    comparisons: [
      {
        option: 'B-Tree Index (SQL Default)',
        mechanism: 'Balanced sorted tree supporting equality (=) and range queries (>, BETWEEN, ORDER BY).',
        whenToUse: 'Primary keys, foreign keys, timestamps, and composite WHERE clauses (leftmost prefix rule).',
      },
      {
        option: 'LSM-Tree (Log-Structured)',
        mechanism: 'Appends writes sequentially to RAM MemTable + immutable SSTables on disk.',
        whenToUse: 'Extreme write-heavy workloads like chat logs, telemetry, and IoT (Cassandra, RocksDB).',
      },
      {
        option: 'Covering Index',
        mechanism: 'Includes all SELECTed columns inside the index leaf so the DB skips the heap fetch.',
        whenToUse: 'Ultra-hot read queries where eliminating the extra heap disk seek cuts p99 latency in half.',
      },
    ],
    realWorldExamples: 'PostgreSQL B-Tree · MySQL InnoDB Clustered Index · Cassandra LSM-Tree · Elasticsearch Inverted Index',
    interviewTakeaway: 'Indexes turn O(N) disk scans into O(log N) lookups, but every extra index adds write amplification and RAM pressure — index only your real query patterns.',
  },
  {
    id: 'circuit-breaker',
    track: 'HLD',
    code: 'HLD 09',
    title: 'Circuit Breaker & Fail-Fast Resilience',
    subtitle: 'Prevent cascading microservice outages by tripping OPEN on repeated timeouts and probing safely via HALF-OPEN.',
    whatItIs:
      'When a downstream service hangs for 5 seconds per request, naive retries cause upstream callers to pile up waiting threads until the entire platform collapses (a cascading failure). A Circuit Breaker monitors failures and trips OPEN to fail-fast in 2 ms, giving the struggling dependency breathing room to recover.',
    howItWorks: [
      'CLOSED: Normal operation. Requests pass through while the breaker tracks error/timeout rates in a sliding window.',
      'OPEN: Once failures hit the threshold (e.g., 3 timeouts), the breaker trips OPEN and returns an instant fallback (2 ms) without even calling the dead service.',
      'HALF-OPEN: After a cooldown timer, the breaker lets 1 canary probe request through — if it succeeds, it resets CLOSED; if it fails, it trips back OPEN.',
    ],
    tryThis: [
      'Click "Break Payment Service", then click "Send API Request" 3 times to watch consecutive timeouts trip the breaker from CLOSED → OPEN.',
      'Click "Send API Request" again while OPEN — notice the instant 2 ms Fast Fallback saving your thread pool!',
      'Click "Revive Payment Service", then click "Trigger Cooldown → Half-Open", and send 1 probe request to watch automatic recovery back to CLOSED.',
    ],
    comparisons: [
      {
        option: 'Naive Immediate Retries',
        mechanism: 'Immediately retries failed calls 3–5× back-to-back.',
        whenToUse: 'Dangerous! Causes Retry Storms that multiply load 5× on an already dying service.',
      },
      {
        option: 'Exponential Backoff + Jitter',
        mechanism: 'Waits 100ms, 200ms, 400ms + random jitter before retrying transient blips.',
        whenToUse: 'Transient network hiccups and 429/503 responses where requests are idempotent.',
      },
      {
        option: 'Circuit Breaker + Fallback',
        mechanism: 'Trips OPEN on sustained outages and serves graceful degraded fallbacks.',
        whenToUse: 'Protecting critical user flows (Checkout, Home Feed) from slow/dead downstream dependencies.',
      },
    ],
    realWorldExamples: 'Resilience4j · Envoy Outlier Detection · Netflix Hystrix · AWS App Mesh',
    interviewTakeaway: 'Pair short timeouts, bounded exponential backoff with jitter, and circuit breakers so one slow microservice never takes down your whole fleet.',
  },
  {
    id: 'realtime-protocols',
    track: 'HLD',
    code: 'HLD 10',
    title: 'Polling vs Long Polling vs SSE vs WebSockets',
    subtitle: 'Compare wasted HTTP polls, one-way Server-Sent Events, and full-duplex WebSockets on a live sequence timeline.',
    whatItIs:
      'Standard HTTP is strictly request-response: the server cannot speak until the client asks. Real-time systems (WhatsApp, stock tickers, AI streaming, live sports) solve this with 4 escalating patterns that trade off server memory, directionality, and proxy compatibility.',
    howItWorks: [
      'Short Polling sends HTTP GET every few seconds — simple, but wastes massive CPU/bandwidth returning empty 204 responses.',
      'Long Polling holds an HTTP request open until new data arrives, then immediately opens a new one.',
      'SSE streams unlimited server-to-client events over plain HTTP, while WebSockets upgrade to a persistent full-duplex TCP pipe for instant 2-way messaging.',
    ],
    tryThis: [
      'In Short Polling, click "Wait 2s (No Event)" twice to watch red wasted 204 polls pile up.',
      'Switch to "SSE (1-Way Stream)" and click "Server Emits Event" repeatedly — notice instant pushes over one open HTTP stream, while "Client Sends Msg" still uses a separate HTTP POST.',
      'Switch to "WebSockets (2-Way)" and click both "Server Emits Event" and "Client Sends Msg" to see true bidirectional frames over one TCP connection.',
    ],
    comparisons: [
      {
        option: 'Short / Long Polling',
        mechanism: 'Repeated HTTP requests over standard stateless load balancers.',
        whenToUse: 'Infrequent updates (every 30s+) or legacy firewalls blocking persistent upgrades.',
      },
      {
        option: 'Server-Sent Events (SSE)',
        mechanism: 'Unidirectional server → client text stream over standard HTTP/2 with auto-reconnect.',
        whenToUse: 'AI token streaming, stock tickers, live sports scores, notification feeds.',
      },
      {
        option: 'WebSockets (Full-Duplex)',
        mechanism: 'Persistent bidirectional TCP frame channel (requires sticky LB + Redis Pub/Sub).',
        whenToUse: 'Chat apps (WhatsApp/Slack), multiplayer games, collaborative whiteboards (Figma/Notion).',
      },
    ],
    realWorldExamples: 'WhatsApp / Discord (WebSockets) · ChatGPT Streaming (SSE) · Uber Driver Location (WebSockets)',
    interviewTakeaway: 'Choose SSE when only the server pushes updates (simpler HTTP/2 scaling & auto-reconnect); choose WebSockets when both client and server stream rapidly.',
  },
  {
    id: 'sql-vs-nosql',
    track: 'HLD',
    code: 'HLD 11',
    title: 'SQL vs NoSQL Storage Models',
    subtitle: 'Compare Relational ACID, Document JSON, Wide-Column LSM, and Graph databases across real query workloads.',
    whatItIs:
      'There is no single "best" database. Relational SQL engines (PostgreSQL, MySQL) optimize for ACID transactions and normalized joins via B-Trees, while NoSQL engines trade strict joins or immediate global consistency for massive horizontal write throughput (Wide-Column LSM), flexible nested schemas (Document), or multi-hop traversal (Graph).',
    howItWorks: [
      'Relational SQL stores rows in fixed schemas and uses B-Tree pages + write-ahead logs (WAL) to guarantee strict ACID isolation across multi-row updates.',
      'Wide-Column stores (Cassandra, DynamoDB) append writes sequentially into an in-memory MemTable + CommitLog (LSM-Tree), enabling 500k+ writes/sec without random disk seeks.',
      'Document databases (MongoDB) keep an entire entity (like a product + reviews) in one nested JSON/BSON record so reads fetch everything in a single disk hop with zero joins.',
      'Graph databases (Neo4j) store direct physical pointers between nodes ("index-free adjacency"), keeping 3-hop friend-of-friend queries O(edges) instead of exploding SQL self-joins.',
    ],
    tryThis: [
      'Select "Bank Transfer (ACID)" and click "Run Query Across All 4 Engines" — notice only Relational SQL guarantees atomic multi-row rollback while Wide-Column risks partial updates.',
      'Switch to "IoT Sensor Writes (500k/s)" and run again — watch Wide-Column LSM absorb sequential writes at ~4ms while SQL B-Tree locks bottleneck at ~180ms.',
      'Test "3-Hop Friend Graph" and compare Graph index-free adjacency (~6ms) against Relational 3x recursive JOIN latency (~420ms).',
    ],
    comparisons: [
      {
        option: 'Relational SQL (Postgres / MySQL)',
        mechanism: 'Strict schema, B-Tree pages, ACID transactions, foreign keys & ad-hoc JOINs.',
        whenToUse: 'Payments, banking ledgers, order booking, inventory, user accounts — default choice unless proven otherwise.',
      },
      {
        option: 'Document Store (MongoDB)',
        mechanism: 'Nested JSON/BSON documents indexed by key or secondary fields; embeds related data.',
        whenToUse: 'Product catalogs, CMS articles, user profiles with evolving attributes read as one aggregate.',
      },
      {
        option: 'Wide-Column LSM (Cassandra / DynamoDB)',
        mechanism: 'Partition key + clustering sort key; append-only MemTable + SSTables for linear horizontal scale.',
        whenToUse: 'Chat message history, IoT telemetry, time-series metrics, Uber driver GPS pings.',
      },
      {
        option: 'Graph DB (Neo4j)',
        mechanism: 'Vertices & edges with direct pointer traversal (index-free adjacency).',
        whenToUse: 'Social networks (mutual friends), fraud rings, recommendation paths, knowledge graphs.',
      },
    ],
    realWorldExamples: 'Stripe Ledger (PostgreSQL) · Discord Chat History (ScyllaDB/Cassandra) · LinkedIn Social Graph (Graph)',
    interviewTakeaway: 'Start with PostgreSQL by default; switch to Wide-Column LSM only when write volume or partition scale exceeds vertical + sharded SQL limits, or Graph for deep multi-hop traversals.',
  },
  {
    id: 'saga-outbox',
    track: 'HLD',
    code: 'HLD 12',
    title: 'Distributed Transactions: 2PC vs Saga + Outbox',
    subtitle: 'Trigger a downstream shipping failure to contrast blocking 2-Phase Commit locks with Saga compensating rollbacks.',
    whatItIs:
      'In microservices, an e-commerce checkout spans separate databases (Order DB, Payment DB, Inventory DB) so a single SQL transaction cannot cover them all. Engineers choose between strict blocking coordination (Two-Phase Commit) or eventual consistency with compensating rollback actions (Saga Pattern + Transactional Outbox).',
    howItWorks: [
      'In Two-Phase Commit (2PC), a coordinator sends PREPARE to every service, which locks rows and waits. If the coordinator crashes or one node stalls, every other service remains frozen holding DB locks.',
      'In the Saga Pattern, each microservice commits its own local ACID transaction immediately (releasing DB locks in milliseconds) and triggers the next step via an event or orchestrator.',
      'To prevent the "dual-write bug" (DB commits, but Kafka publish crashes), the Transactional Outbox writes the event into an outbox table inside the SAME local DB transaction; a CDC relay (Debezium) reliably publishes it.',
      'If Step 3 (Inventory) fails, the Saga executes compensating transactions in reverse order (Refund Payment → Cancel Order) to restore business consistency without global locks.',
    ],
    tryThis: [
      'Select "2-Phase Commit (2PC)", toggle "Inject Step 3 Failure" OFF, and click "Run Checkout" — watch all services hold yellow LOCKED rows across both phases.',
      'Now toggle "Inject Step 3 Failure" ON under 2PC — observe the blocked lock duration and coordinator rollback stall.',
      'Switch to "Saga + Outbox Pattern" with Step 3 Failure ON and run again — watch Payment & Order commit fast via Outbox, then cleanly self-heal with Refund & Cancel compensating actions.',
    ],
    comparisons: [
      {
        option: '2-Phase Commit (2PC)',
        mechanism: 'Prepare (lock rows) → Commit/Abort across all participants synchronously.',
        whenToUse: 'Tightly coupled intra-cluster financial databases requiring strong immediate consistency at low QPS.',
      },
      {
        option: 'Choreography Saga (Events)',
        mechanism: 'Services emit domain events; peers react and emit compensating events on failure.',
        whenToUse: 'Simple 2–3 service workflows where decoupling matters and circular event chains will not form.',
      },
      {
        option: 'Orchestration Saga + Outbox',
        mechanism: 'Central workflow engine (Temporal/Step Functions) directs steps & compensations; Outbox guarantees event delivery.',
        whenToUse: 'Complex multi-step checkouts, flight/hotel bookings, ride-hailing trips (4+ services).',
      },
    ],
    realWorldExamples: 'Uber Trip & Billing (Cadence/Temporal Saga) · Airbnb Booking (Outbox + Debezium) · Stripe Payments',
    interviewTakeaway: 'Never use 2PC across high-throughput microservices because locks kill availability; use an Orchestrated Saga paired with the Transactional Outbox pattern to solve dual writes.',
  },
  {
    id: 'api-gateway-auth',
    track: 'HLD',
    code: 'HLD 13',
    title: 'API Gateway, Auth (JWT vs Session) & Revocation',
    subtitle: 'Trace TLS termination, rate limiting, and stateless JWT verification — then test the instant logout revocation trap.',
    whatItIs:
      'An API Gateway is the single entry edge that terminates TLS, authenticates requests, enforces rate limits, and routes traffic to backend microservices. For authentication, senior engineers must understand the classic trade-off between Stateful Sessions (stored in Redis) and Stateless JWTs (cryptographically signed tokens).',
    howItWorks: [
      'Every client request first hits the API Gateway (Kong, Envoy, AWS API Gateway), keeping auth, CORS, and quota enforcement out of individual microservices.',
      'With Stateful Sessions, the gateway checks a random opaque Session ID against a central Redis store (~2ms network hop), allowing instant logout or ban simply by deleting the Redis key.',
      'With Stateless JWTs, the gateway verifies the HMAC/RSA signature locally in CPU (~0.1ms, zero DB calls) and reads user roles directly from the payload.',
      'The JWT Trap: because nobody checks a database, revoking a stolen JWT before its expiry requires either short-lived Access Tokens (5–15 min) + Refresh Token Rotation in Redis, or a small Redis revocation denylist.',
    ],
    tryThis: [
      'Click "Send Authorized Request" under "Stateful Session (Redis)" — observe the extra Redis lookup hop and ~2.4ms auth latency.',
      'Switch to "Stateless JWT" and send a request — watch the Gateway verify the signature locally in ~0.2ms with zero Redis hits.',
      'Now click "Compromise & Revoke User!" and send another request under Stateless JWT — watch the stolen token STILL SUCCEED (security hole!) until you enable "Short-Lived + Denylist" or switch to Stateful Sessions.',
    ],
    comparisons: [
      {
        option: 'Stateful Session + Redis',
        mechanism: 'HttpOnly opaque cookie mapped to user session object in central Redis cluster.',
        whenToUse: 'Web apps requiring instant logout, forced admin bans, or strict banking compliance.',
      },
      {
        option: 'Stateless JWT (Self-Contained)',
        mechanism: 'Base64 header + payload signed with RS256/HS256; verified locally at edge with public key.',
        whenToUse: 'High-scale microservice meshes, mobile APIs, and cross-domain OAuth/OIDC SSO.',
      },
      {
        option: 'Hybrid (Short JWT + Refresh Token)',
        mechanism: '10-minute stateless Access JWT paired with stateful revocable Refresh Token in Redis/DB.',
        whenToUse: 'Production default for modern SaaS & mobile apps balancing speed with revocation control.',
      },
    ],
    realWorldExamples: 'Netflix Zuul / Envoy Gateway · Auth0 / Okta (Short JWT + Refresh Rotation) · GitHub Web Sessions (Redis)',
    interviewTakeaway: 'Never claim "JWTs eliminate databases" without mentioning revocation — explain Short-Lived Access JWTs (10m) + Stateful Refresh Token Rotation as the production standard.',
  },
  {
    id: 'idempotency',
    track: 'HLD',
    code: 'HLD 14',
    title: 'Idempotency & Safe Retries (No Double Charges)',
    subtitle: 'Drop the network ACK on a $49.99 payment and compare duplicate charges vs Stripe-style Idempotency-Key deduplication.',
    whatItIs:
      'In distributed systems, networks fail ambiguously: a client sending POST /charge cannot tell whether a timeout happened BEFORE the server charged the card or AFTER the server charged the card while the HTTP 200 response was lost in transit. Idempotency ensures retrying the exact same operation produces the exact same result without applying the side effect twice.',
    howItWorks: [
      'When a client retries a non-idempotent POST /charge after a dropped ACK, the server treats Retry #2 as a brand-new order and charges the customer $49.99 a second time.',
      'With an Idempotency Key (a client-generated UUID sent in the HTTP header `Idempotency-Key: pay_8f9a`), the server first checks a unique-indexed Idempotency Store (Redis/Postgres) inside the payment transaction.',
      'On Attempt #1, the key is new: the server locks the key, charges the ledger once, and saves the serialized HTTP 200 receipt under that key.',
      'On Retry #2 (after a lost ACK), the server finds `pay_8f9a` already completed and immediately replays the cached receipt — zero extra charges and identical client experience.',
    ],
    tryThis: [
      'Keep "Drop Network ACK (Timeout)" ON and mode on "Naive Retry (No Key)", then click "Pay $49.99 (With Retry)" — watch the user get charged $99.98 (DOUBLE CHARGE) because the ACK dropped after commit.',
      'Switch to "Idempotency-Key Guard" and click "Pay $49.99 (With Retry)" — watch Attempt #1 commit, ACK drop, and Retry #2 hit the Idempotency Store to return the cached receipt with total charged = $49.99.',
      'Click "Retry Same Key Again" 3 more times — notice the ledger balance never budges while the client always gets a clean 200 OK.',
    ],
    comparisons: [
      {
        option: 'Naturally Idempotent Ops',
        mechanism: 'GET, PUT (overwrite state), DELETE — repeating them leaves final state unchanged.',
        whenToUse: 'Profile updates (`PUT /users/42`), toggling flags, fetching resources.',
      },
      {
        option: 'Client Idempotency-Key Header',
        mechanism: 'Unique UUID per logical action stored atomically with the DB transaction + cached response.',
        whenToUse: 'Payments (`POST /charges`), order creation, booking seats, webhook consumers.',
      },
      {
        option: 'At-Least-Once Consumer Dedup',
        mechanism: 'Kafka/SQS consumers record processed `event_id` in a unique table before committing.',
        whenToUse: 'Async billing workers, notification senders, inventory stock decrements.',
      },
    ],
    realWorldExamples: 'Stripe API (`Idempotency-Key` header) · Adyen Payments · AWS SQS / Kafka Exactly-Once Consumers',
    interviewTakeaway: 'Distributed queues and HTTP retries are at-least-once by default; achieving "effectively-once" processing always requires an atomic Idempotency Key or unique `event_id` deduplication table.',
  },
  {
    id: 'raft-consensus',
    track: 'HLD',
    code: 'HLD 15',
    title: 'Distributed Consensus: Raft Leader Election & Quorum',
    subtitle: 'Kill the Leader in a 5-node cluster, watch Term elections & Heartbeats, and test what happens when Quorum (3/5) breaks.',
    whatItIs:
      'When multiple servers hold critical coordination state (like cluster metadata, distributed locks, or primary DB ownership), how do they agree on ONE leader and avoid "split-brain" where two nodes both think they are boss? Consensus algorithms like Raft and Paxos solve this mathematically using majority Quorums (N/2 + 1).',
    howItWorks: [
      'A Raft cluster runs an odd number of nodes (typically 3 or 5). One node is the Leader and sends periodic Heartbeats to Followers; all writes must go through the Leader and replicate to a majority before committing.',
      'If the Leader crashes, Followers stop receiving heartbeats. The first Follower whose randomized Election Timeout expires increments the Term number, becomes a Candidate, votes for itself, and requests votes from peers.',
      'Because a Candidate needs a strict majority (3 out of 5 votes) and each node votes at most once per Term, two Leaders can NEVER be elected in the same Term — preventing split-brain.',
      'If 3 or more nodes fail (leaving only 2/5 alive), Quorum is lost: the remaining minority refuses writes to guarantee consistency rather than risking divergent data.',
    ],
    tryThis: [
      'Click "Write Log Entry" while all 5 nodes are healthy — watch the Leader replicate the entry to all followers and commit once 3/5 ACK.',
      'Click "Kill Current Leader" — watch the Term increment, a Follower start an election, gather 3+ votes, and promote to the new Leader automatically.',
      'Click on individual healthy nodes to kill them until only 2 of 5 remain alive, then try "Write Log Entry" — observe Quorum Loss (2/5 < 3) blocking writes to prevent split-brain.',
    ],
    comparisons: [
      {
        option: '3-Node Raft Cluster',
        mechanism: 'Quorum = 2. Tolerates 1 node failure (F = 1).',
        whenToUse: 'Small coordination clusters (etcd, ZooKeeper) where low write latency and cost matter.',
      },
      {
        option: '5-Node Raft Cluster',
        mechanism: 'Quorum = 3. Tolerates 2 node failures (F = 2) — allows 1 planned maintenance + 1 unexpected crash.',
        whenToUse: 'Production Kubernetes etcd, CockroachDB / TiKV metadata groups, Consul.',
      },
      {
        option: 'Why Odd Numbers (Never 4)?',
        mechanism: '4 nodes require Quorum = 3, which still only tolerates 1 failure (same as 3 nodes) while risking 2-2 ties.',
        whenToUse: 'Always deploy 3, 5, or 7 consensus nodes; never 2 or 4.',
      },
    ],
    realWorldExamples: 'Kubernetes etcd (Raft) · CockroachDB & TiKV (Multi-Raft) · Kafka KRaft · Google Chubby / Spanner (Paxos)',
    interviewTakeaway: 'Explain Raft in one sentence: a majority Quorum (N/2 + 1) guarantees any two majorities overlap by at least one node, preventing split-brain during leader election and log replication.',
  },
  {
    id: 'snowflake-bloom',
    track: 'HLD',
    code: 'HLD 16',
    title: 'Unique IDs (Snowflake 64-Bit) & Bloom Filters',
    subtitle: 'Inspect live 64-bit time-sortable Snowflake IDs bit-by-bit, then test a probabilistic Bloom Filter shielding your DB.',
    whatItIs:
      'Two tiny primitives show up constantly in senior HLD interviews: Distributed Unique ID Generators (like Twitter Snowflake) that generate millions of roughly time-sorted 64-bit IDs per second without a central DB bottleneck, and Bloom Filters — ultra-compact bit arrays that reject non-existent keys in RAM before they ever hit disk.',
    howItWorks: [
      'Auto-increment SQL IDs break when you shard across 16 databases, and random UUIDv4s fragment B-Tree indexes. Twitter Snowflake packs 64 bits: 1 sign bit + 41-bit timestamp (ms) + 10-bit datacenter/worker ID + 12-bit per-ms sequence (4,096 IDs/ms per machine).',
      'Because the timestamp occupies the most-significant bits, Snowflake IDs sort chronologically by default — keeping B-Tree inserts append-only and fast.',
      'A Bloom Filter hashes each inserted item with k hash functions (e.g., h1, h2, h3) and sets those bit indices to 1 in a tiny memory bitset.',
      'On lookup, if ANY of those k bits is 0, the item is 100% DEFINITELY NOT in the database (blocking cache-penetration attacks immediately). If all bits are 1, it is "probably present" (small tunable false-positive rate, zero false negatives).',
    ],
    tryThis: [
      'In the Snowflake tab, click "Generate Snowflake ID" rapidly or change the Worker Node ID — watch the 41-bit Timestamp, 10-bit Machine ID, and 12-bit Sequence bits update live into a monotonic 64-bit integer.',
      'Switch to the "Bloom Filter" tab and click "Query Missing Key (attacker_999)" — watch at least one hashed bit equal 0 so the DB is shielded with 0 disk I/O.',
      'Insert several usernames into the Bloom Filter until the bit array fills up, then test a fresh unseen key to witness a real probabilistic False Positive (all 3 bits happened to be set by earlier keys).',
    ],
    comparisons: [
      {
        option: 'UUIDv4 (128-bit Random)',
        mechanism: 'Zero coordination, globally unique, but 2x larger and causes random B-Tree page splits.',
        whenToUse: 'External correlation IDs, idempotency tokens, non-clustered primary keys.',
      },
      {
        option: 'Twitter Snowflake (64-bit)',
        mechanism: '41b timestamp + 10b worker + 12b sequence; K-sortable, fits in BIGINT, zero DB roundtrip.',
        whenToUse: 'Sharded tweets, Discord messages, Instagram posts, high-volume order IDs.',
      },
      {
        option: 'Bloom Filter (Probabilistic)',
        mechanism: 'Bit array + k hashes (~10 bits/item for 1% FP); zero false negatives, cannot delete (use Counting/Cuckoo to delete).',
        whenToUse: 'LSM SSTable read skipping (RocksDB/Cassandra), cache penetration shield, username availability, Safe Browsing.',
      },
    ],
    realWorldExamples: 'Discord & Twitter Message IDs (Snowflake) · Cassandra & RocksDB SSTables (Bloom Filter) · Medium Seen-Posts Filter',
    interviewTakeaway: 'Pair Snowflake for time-ordered sharded IDs (watch out for NTP clock drift!) and put a Bloom Filter in front of Redis/DB whenever malicious or sparse lookups cause cache penetration.',
  },
  {
    id: 'microservices-grpc',
    track: 'HLD',
    code: 'HLD 17',
    title: 'Microservices, Service Discovery & gRPC vs REST',
    subtitle: 'Compare Monolith vs Microservices network hops, dynamic Service Registry routing, and REST JSON vs gRPC Protobuf payloads.',
    whatItIs:
      'Splitting a Modular Monolith into Microservices lets independent teams deploy and scale hot services separately — but converts instant in-memory function calls into unreliable network hops that require Service Discovery (finding dynamic container IPs) and efficient internal RPC protocols like gRPC over HTTP/2.',
    howItWorks: [
      'In a Modular Monolith, Checkout calls Payment via an in-process function call (~0.05ms, compile-time types, single ACID transaction).',
      'In Microservices, containers scale up and crash constantly with ephemeral IPs. Services register themselves with a Service Registry (Consul, Kubernetes DNS/CoreDNS) so callers discover live healthy endpoints dynamically.',
      'For external public clients, REST over HTTP/1.1 + human-readable JSON is universal and browser-friendly.',
      'For internal east-west service-to-service chatter, gRPC uses binary Protocol Buffers (Protobuf) over multiplexed HTTP/2 streams — shrinking payloads by ~60–75% and cutting serialization CPU dramatically.',
    ],
    tryThis: [
      'Toggle between "Modular Monolith" and "Microservices Mesh" and click "Trace Checkout Call" — compare 1 local call (~0.2ms) vs 3 network hops + serialization overhead (~18ms).',
      'In Microservices mode, switch the internal protocol from "REST / JSON" to "gRPC / Protobuf (HTTP/2)" — watch payload bytes shrink from ~248 B to ~64 B and latency drop noticeably.',
      'Click "Crash & Respawn Payment Pod" — watch the Service Registry evict the dead IP (`10.0.2.14`) and route the next checkout call cleanly to the newly spawned pod (`10.0.2.88`).',
    ],
    comparisons: [
      {
        option: 'Modular Monolith',
        mechanism: 'Single deployable binary with clean internal module boundaries and shared ACID DB.',
        whenToUse: 'Early-to-mid stage products, small teams (<30 devs), tight transactional domains.',
      },
      {
        option: 'REST + JSON (External Edge)',
        mechanism: 'Human-readable text over HTTP, universal browser/CDN caching, OpenAPI contracts.',
        whenToUse: 'Public APIs, mobile/web frontends talking to the API Gateway.',
      },
      {
        option: 'gRPC + Protobuf (Internal Mesh)',
        mechanism: 'Strongly-typed binary schema over HTTP/2 with bidirectional streaming and multiplexing.',
        whenToUse: 'High-QPS internal microservice-to-microservice communication (east-west traffic).',
      },
    ],
    realWorldExamples: 'Shopify (Modular Monolith at scale) · Google / Uber / Netflix (gRPC internal + REST/GraphQL edge) · Kubernetes CoreDNS',
    interviewTakeaway: 'Never jump straight to microservices without justifying team/scaling bottlenecks — and when you do use microservices, keep REST/GraphQL at the public edge and gRPC + Service Discovery inside the cluster.',
  },
  {
    id: 'scaling-storage',
    track: 'HLD',
    code: 'HLD 18',
    title: 'Vertical vs Horizontal Scaling & Object Storage (S3)',
    subtitle: 'Push traffic past a single server ceiling, compare Stateful vs Stateless auto-scaling, and offload media to S3 + Presigned URLs.',
    whatItIs:
      'Every HLD interview starts with how your compute and storage tiers scale under 10x traffic. Vertical scaling (buying a bigger machine) hits a hard hardware ceiling and remains a Single Point of Failure (SPOF). Horizontal scaling adds commodity stateless servers behind a load balancer — while heavy media blobs (images, videos) move out of app disks into Object Storage (Amazon S3) using Presigned URLs.',
    howItWorks: [
      'Vertical Scaling ("Scale Up") upgrades CPU/RAM on one box (4 vCPU → 64 vCPU). It requires zero code changes, but costs grow exponentially, restarts cause downtime, and a single hardware failure takes the whole app offline.',
      'Horizontal Scaling ("Scale Out") requires stateless app servers: user sessions move to Redis and uploaded files move to Object Storage (S3) so any server can handle any request and Auto-Scaling can add/remove nodes safely.',
      'Naive file uploads stream 50 MB videos THROUGH your API servers, saturating web worker threads and bandwidth.',
      'With S3 Presigned URLs, your API server generates a tiny 1 KB time-limited signed URL (~2ms), and the client uploads the 50 MB blob directly from browser/mobile to S3 — offloading 99.9% of bandwidth from your compute tier.',
    ],
    tryThis: [
      'Select "Vertical Scaling (Scale Up)" and drag the Traffic Slider past 45k RPS — watch the single box hit 100% CPU ceiling and start dropping requests with zero redundancy.',
      'Switch to "Horizontal Stateless Auto-Scale" at 80k RPS — watch the Auto-Scaler spin up additional stateless pods behind the Load Balancer to keep CPU healthy around ~55%.',
      'Toggle "Upload Path" from "Proxy Through API Server" to "Direct S3 Presigned URL" and click "Upload 50MB Video" — watch API server bandwidth drop from 50 MB to < 1 KB.',
    ],
    comparisons: [
      {
        option: 'Vertical Scaling (Scale Up)',
        mechanism: 'Add CPU, RAM, NVMe to one machine; no distributed coordination needed.',
        whenToUse: 'Early startups, single-primary Postgres databases up to tens of thousands of QPS.',
      },
      {
        option: 'Horizontal Stateless Scaling',
        mechanism: 'Pool of identical stateless app nodes behind a Load Balancer; state externalized to Redis/DB/S3.',
        whenToUse: 'Production web/API tiers needing zero-downtime deploys, fault tolerance, and elastic auto-scaling.',
      },
      {
        option: 'Object Storage (S3) + Presigned URLs',
        mechanism: '11-nines durable blob store (S3/GCS) accessed directly by clients via short-lived cryptographic URLs.',
        whenToUse: 'User avatars, YouTube/TikTok videos, PDFs, backups, static assets fronted by a CDN.',
      },
    ],
    realWorldExamples: 'Instagram Photo Uploads (S3 Presigned URLs + CDN) · Netflix Video Chunks (S3 + Open Connect) · AWS EC2 Auto Scaling',
    interviewTakeaway: 'Make compute stateless immediately (sessions in Redis, files in S3) and ALWAYS upload large media directly to Object Storage via Presigned URLs so binary payloads never choke your API servers.',
  },
  {
    id: 'latency-throughput',
    track: 'HLD',
    code: 'HLD 19',
    title: 'Latency vs Throughput & Tail Latency (p99)',
    subtitle: 'Push worker utilization past the 75% queueing knee and watch fan-out calls amplify 1% tail pauses.',
    whatItIs:
      'Throughput is how many requests per second (RPS) a system finishes, while Latency is how long a single request waits (ms). Senior engineers NEVER measure latency by averages — averages hide painful spikes experienced by your heaviest users, so production SLAs always track percentiles (p50, p95, p99).',
    howItWorks: [
      'Up to ~70% worker utilization, adding traffic increases throughput linearly with almost flat latency. Past ~80% utilization, queueing theory (M/M/1) kicks in and latency shoots upward exponentially.',
      'Even a tiny 1% slow event (a JVM GC pause, disk fsync, or cold cache miss) barely moves p50, yet dominates p99.',
      'Tail Latency Amplification: if one user page fans out to 15 microservices in parallel, the chance at least ONE call hits a 1% slow tail jumps to 1 − 0.99¹⁵ ≈ 14%!',
    ],
    tryThis: [
      'Drag "Incoming Load" from 240 RPS to 420 RPS with 4 workers — watch throughput plateau at 400 RPS while p99 explodes due to queue buildup.',
      'Toggle "1% Slow GC Pause" ON and OFF — notice p50 barely moves while p99 spikes by nearly 200ms.',
      'Slide "Parallel Fan-Out Calls" from 1 up to 15 — watch the probability of hitting at least one slow node climb from 1% to 14.0%.',
    ],
    comparisons: [
      {
        option: 'Average (Mean) Latency',
        mechanism: 'Sum of all latencies divided by count.',
        whenToUse: 'Avoid for SLAs — a single outlier skews it, or 99 fast hits hide 1 terrible timeout.',
      },
      {
        option: 'p50 (Median) Latency',
        mechanism: '50% of requests are faster, 50% are slower.',
        whenToUse: 'Measuring typical happy-path user speed.',
      },
      {
        option: 'p99 (Tail) Latency',
        mechanism: '99% of requests are faster; captures worst 1% (often power users with large datasets).',
        whenToUse: 'Production SLOs, microservice fan-out budgets, and hedged-request thresholds.',
      },
    ],
    realWorldExamples: 'Google "The Tail at Scale" (Hedged Requests) · Amazon p99.9 Checkout SLO · Stripe API Latency Budgets',
    interviewTakeaway: 'Never quote average latency in an interview — target p95/p99, keep steady-state CPU under 70% to avoid the queueing knee, and watch out for fan-out tail amplification.',
  },
  {
    id: 'availability-nines',
    track: 'HLD',
    code: 'HLD 20',
    title: 'Availability Nines (99.99%), Series vs Parallel',
    subtitle: 'Compare chained series dependencies against parallel redundancy and calculate exact yearly downtime budgets.',
    whatItIs:
      'Availability is the percentage of time a system stays operational (Uptime / Total Time), expressed in "nines" (99.9% = 8.76 hrs downtime/yr; 99.99% = 52.6 min/yr). Understanding how components combine in Series vs. Parallel is the mathematical foundation of fault-tolerant architecture.',
    howItWorks: [
      'In Series (every hop required: Auth → App → Primary DB), availabilities MULTIPLY: three 99% tiers in series drop overall availability to 0.99³ = 97.03% (10.8 days of downtime/year!).',
      'In Parallel (active redundancy behind a Load Balancer or Multi-AZ failover), failure requires ALL replicas to fail simultaneously: A = 1 − (1 − p)ⁿ. Two 99% servers in parallel reach 99.99%!',
      'Every extra "nine" typically doubles operational complexity and cloud cost (Multi-AZ → Multi-Region Active-Active).',
    ],
    tryThis: [
      'Stay on "In Series" with 3 tiers at 99% and click "Inject Node 2 Crash" — notice combined availability drops to 97.03% and a single crash triggers a full 503 outage.',
      'Switch to "In Parallel (Active Redundancy)" with 2 nodes at 99% — watch availability jump from 99% to 99.99% (only 52.6 min/yr downtime).',
      'Click "Inject Node 2 Crash" in Parallel mode — traffic routes cleanly around the dead node with 100% uptime.',
    ],
    comparisons: [
      {
        option: '99.9% ("Three Nines")',
        mechanism: 'Max 8.76 hours downtime/year (43.8 min/month).',
        whenToUse: 'Internal dashboards, early-stage B2B SaaS, non-critical batch pipelines.',
      },
      {
        option: '99.99% ("Four Nines")',
        mechanism: 'Max 52.6 minutes downtime/year (4.38 min/month). Requires Multi-AZ failover.',
        whenToUse: 'Consumer apps, e-commerce checkouts, core APIs (Uber, Airbnb, Slack).',
      },
      {
        option: '99.999% ("Five Nines")',
        mechanism: 'Max 5.26 minutes downtime/year. Requires Active-Active Multi-Region + automated chaos testing.',
        whenToUse: 'Payment rails (Stripe/Visa), telecoms, cloud DNS (Route 53), aviation/medical systems.',
      },
    ],
    realWorldExamples: 'AWS Route 53 (100% SLA) · Stripe API (99.999% target) · Multi-AZ RDS Aurora (99.99%)',
    interviewTakeaway: 'Eliminate every Single Point of Failure (SPOF) by putting critical tiers in parallel redundancy, and shrink synchronous series chains using caches, queues, and graceful degradation.',
  },
  {
    id: 'acid-isolation',
    track: 'HLD',
    code: 'HLD 21',
    title: 'ACID Transactions & Isolation Anomalies',
    subtitle: 'Step through a concurrent bank withdrawal race condition to see Lost Updates vs Pessimistic & Optimistic Locking.',
    whatItIs:
      'ACID stands for Atomicity (all-or-nothing), Consistency (invariants preserved), Isolation (concurrent transactions do not corrupt each other), and Durability (committed WAL survives crashes). In interviews, Isolation is where subtle bugs like Lost Updates and Double-Spends happen.',
    howItWorks: [
      'Under default Read Committed without locking, Tx A and Tx B both read balance = $100 simultaneously, each subtract $40, and write $60 — silently losing one $40 debit ("Lost Update").',
      'Pessimistic Locking (`SELECT ... FOR UPDATE`) acquires an exclusive row lock so Tx B blocks until Tx A commits, guaranteeing exact sequential balances at the cost of lock contention under hot keys.',
      'Optimistic Concurrency Control adds a `version` column (`UPDATE wallet SET balance=60, version=2 WHERE id=1 AND version=1`). Zero lock waits — if Tx B sees 0 rows updated, the app cleanly retries with fresh state.',
    ],
    tryThis: [
      'Keep "Read Committed (No Lock)" selected and click through Steps 1 to 4 — watch both transactions withdraw $40 while the final balance stays $60 ($40 lost!).',
      'Switch to "SELECT FOR UPDATE (Row Lock)" and step through — watch Tx B pause on Step 2 until Tx A commits, producing the exact $20 balance.',
      'Switch to "Optimistic Lock (version++)" and step through — see how Tx B gets a clean 0-row version conflict with zero DB lock blocking.',
    ],
    comparisons: [
      {
        option: 'Read Committed (Default PG)',
        mechanism: 'Prevents dirty reads, but allows non-repeatable reads & read-modify-write Lost Updates.',
        whenToUse: 'General CRUD queries; pair with explicit locks or atomic SQL (`balance = balance - 40`) for counters.',
      },
      {
        option: 'Pessimistic Lock (FOR UPDATE)',
        mechanism: 'Locks matching rows exclusively until transaction COMMIT/ROLLBACK.',
        whenToUse: 'High-contention hot rows (flash sale inventory, ticket seat booking, bank ledgers).',
      },
      {
        option: 'Optimistic Lock (version++)',
        mechanism: 'Check-and-set version predicate; retries on conflict instead of blocking.',
        whenToUse: 'Low-to-medium contention edits (document updates, user profile settings, e-commerce carts).',
      },
    ],
    realWorldExamples: 'Ticketmaster Seat Booking (Row Locks) · Stripe Ledger (Serializable / Atomic SQL) · Git / Jira Edits (Optimistic Locking)',
    interviewTakeaway: 'Never read-modify-write money or inventory in app memory without concurrency control — use atomic SQL updates, `SELECT ... FOR UPDATE` for high contention, or optimistic `version++` for low contention.',
  },
  {
    id: 'capacity-estimation',
    track: 'HLD',
    code: 'HLD 22',
    title: 'Back-of-the-Envelope Capacity Estimation',
    subtitle: 'Turn DAU and payload size into Peak QPS, 5-Year Storage TB, 80/20 Cache RAM, and Egress Gbps in 2 minutes.',
    whatItIs:
      'Back-of-the-envelope estimation lets you size a system in the first 3 minutes of an interview before drawing a single box. The goal is NOT exact arithmetic — it is proving whether your design fits on one PostgreSQL box or requires sharding, CDN offload, and Redis clusters.',
    howItWorks: [
      'Memorize 1 day = 86,400 seconds (round to 10⁵ in mental math) so 100M daily requests immediately translates to ~1,000 Average QPS.',
      'Always multiply Average QPS by 2×–3× to estimate Peak QPS, since user traffic concentrates during evening/regional peaks.',
      'Apply the 80/20 Rule for caching: keeping the hottest 20% of daily accessed data in Redis RAM absorbs ~80% of database read traffic.',
      'Multiply Write QPS × record size × 86,400 × 365 × 5 years to decide if storage fits on a single SSD (<2 TB) or needs sharding / S3 object storage.',
    ],
    tryThis: [
      'Click "URL Shortener (10M DAU)" — notice 1 KB records produce modest storage (~1.8 TB over 5 yrs) and tiny ~3 GB Redis cache.',
      'Click "Instagram Photos (100M DAU)" — watch 5-year storage explode past 80,000 TB and peak egress soar past 85 Gbps, immediately proving S3 + CDN are mandatory.',
      'Adjust the DAU and Reads/User sliders manually to practice estimating QPS and server counts before looking at the cards.',
    ],
    comparisons: [
      {
        option: 'QPS Estimation',
        mechanism: '(DAU × Actions/day) ÷ 86,400 (≈ 10⁵), then × 2.5 for Peak.',
        whenToUse: 'Sizing stateless app servers (~5k–10k RPS/node) and DB read/write splits.',
      },
      {
        option: '5-Year Storage Math',
        mechanism: 'Daily writes × avg payload bytes × 365 × 5 (add 3× for replication).',
        whenToUse: 'Deciding single-node Postgres vs sharded NoSQL vs S3 blob storage.',
      },
      {
        option: '80/20 Cache RAM Sizing',
        mechanism: '20% of daily read working set stored in ElastiCache / Redis.',
        whenToUse: 'Estimating Redis cluster memory nodes and cache hit ROI.',
      },
    ],
    realWorldExamples: 'Every Senior/Staff HLD Interview (Google, Meta, Amazon, Uber, Stripe)',
    interviewTakeaway: 'Keep math rounded to powers of 10 (1 day ≈ 10⁵s, 1 KB = 10³B, 1 MB = 10⁶B, 1 GB = 10⁹B) and tie every number directly to an architectural decision (sharding, CDN, or cache size).',
  },
  {
    id: 'api-pagination',
    track: 'HLD',
    code: 'HLD 23',
    title: 'API Design & Pagination (Offset vs Cursor)',
    subtitle: 'Insert a live post into a social feed to trigger Offset Pagination duplicates, then fix it with Cursor Keysets.',
    whatItIs:
      'Clean API design keeps clients fast and resilient as datasets grow into millions of rows. One of the most common production bugs in REST and GraphQL APIs is using SQL `OFFSET` pagination on live-updating feeds — causing duplicate items, skipped items, and slow O(N) full-table scans.',
    howItWorks: [
      'With `OFFSET 3 LIMIT 3`, the database counts and discards the first 3 rows every time. On deep pages (`OFFSET 500000`), PostgreSQL must scan and throw away half a million rows!',
      'Worse, if a new post (#106) is inserted at the top while a user reads Page 1, every row shifts down by 1 — so Page 2 returns Post #103 AGAIN as a duplicate.',
      'Cursor (Keyset) Pagination passes an opaque pointer to the last seen sort key (`?cursor=103&limit=3`), running `WHERE id < 103 ORDER BY id DESC LIMIT 3` — an instant O(log N) B-Tree seek with zero duplicates.',
    ],
    tryThis: [
      'Stay on "OFFSET / LIMIT", click "1. Insert New Post at Top", then click "2. Fetch Page 2" — watch Post #103 show up highlighted in red as a DUPLICATE.',
      'Switch to "Cursor / Keyset Pagination", click Reset, then insert a new post and fetch Page 2 — notice Page 2 cleanly returns Posts #102, #101, #100 with zero drift.',
      'Compare the SQL query preview above the table: `OFFSET N` scans O(N) rows while `WHERE id < cursor` jumps straight via index seek.',
    ],
    comparisons: [
      {
        option: 'Offset Pagination (?page=2)',
        mechanism: 'SQL `LIMIT 20 OFFSET 20`; easy to jump to arbitrary page numbers.',
        whenToUse: 'Small static admin tables (<10k rows) where users explicitly click "Page 5".',
      },
      {
        option: 'Cursor / Keyset Pagination',
        mechanism: 'Opaque base64 cursor (`WHERE (created_at, id) < (?, ?)`). O(log N) index seek.',
        whenToUse: 'Infinite feeds (Twitter/Instagram), chat history, Stripe/Slack APIs, huge tables.',
      },
      {
        option: 'REST vs GraphQL Edge',
        mechanism: 'REST = resource endpoints + HTTP caching; GraphQL = single query preventing mobile over-fetching.',
        whenToUse: 'REST for public/cacheable APIs; GraphQL/BFF for complex mobile views combining 5+ entities.',
      },
    ],
    realWorldExamples: 'Stripe API (`starting_after` cursor) · Slack (`next_cursor`) · GraphQL Relay Connections · Twitter Timeline API',
    interviewTakeaway: 'Always default to Cursor/Keyset pagination with opaque base64 cursors for feeds, timelines, and public APIs — and version your API cleanly (`/v1/...`) with idempotency keys on mutations.',
  },
  {
    id: 'rag-vector-search',
    track: 'HLD',
    code: 'HLD 24',
    title: 'RAG Pipeline & Vector Search (HNSW)',
    subtitle: 'Compare Brute-Force Flat vs HNSW ANN indexing, Hybrid BM25 + Vector fusion, and Cross-Encoder reranking live.',
    whatItIs:
      'Retrieval-Augmented Generation (RAG) grounds an LLM in fresh, private company data without retraining model weights. Instead of stuffing millions of documents into a prompt, a vector pipeline retrieves only the most relevant Top-K chunks in milliseconds.',
    howItWorks: [
      'Offline Ingestion splits documents into 300–500 token chunks with overlap, runs an embedding model, and indexes vectors into an HNSW graph alongside a BM25 inverted index.',
      'Online Retrieval embeds the user query, runs Hybrid Search (Dense HNSW + Lexical BM25 merged via Reciprocal Rank Fusion), and retrieves the top ~50 candidates.',
      'A Cross-Encoder Reranker scores the top 50 pairs accurately and hands only the best Top-K chunks to the LLM context window with citation metadata.',
    ],
    tryThis: [
      'Switch Vector Index from "HNSW ANN Graph" to "Brute-Force Flat O(N)" and run a query — watch search latency jump from 24 ms to 680 ms on 10M chunks.',
      'Turn Hybrid BM25 OFF and click "Run Exact Error-Code Query" — see Recall@K plummet and Hallucination Risk turn High because dense vectors miss exact codes like ERR_WAL_4092.',
      'Turn Hybrid BM25 and Cross-Encoder Rerank back ON, adjust Top-K to 5, and re-run to hit 98% recall with low hallucination risk.',
    ],
    comparisons: [
      {
        option: 'Dense Vector Only (HNSW)',
        mechanism: 'Fast O(log N) semantic similarity graph over 1536-dim embeddings.',
        whenToUse: 'Conceptual Q&A; struggles alone on exact SKUs, stack traces, and acronyms.',
      },
      {
        option: 'Hybrid (HNSW + BM25 RRF)',
        mechanism: 'Fuses semantic rank and exact lexical keyword rank.',
        whenToUse: 'Production enterprise RAG (docs, code search, support portals).',
      },
      {
        option: 'Two-Stage + Cross-Encoder Rerank',
        mechanism: 'Retrieves Top-50 cheaply, then reranks down to Top-5 high-precision chunks.',
        whenToUse: 'High-stakes answers where grounded accuracy matters more than +45 ms latency.',
      },
    ],
    realWorldExamples: 'pgvector · Pinecone · Qdrant · Elasticsearch Hybrid · Perplexity Search',
    interviewTakeaway: 'Never rely on pure vector search alone in production RAG — pair HNSW + BM25 Hybrid Search with a Cross-Encoder reranker and strict chunk-level ACL filtering.',
  },
  {
    id: 'llm-inference-cache',
    track: 'HLD',
    code: 'HLD 25',
    title: 'LLM Serving, Semantic Cache & KV-Cache',
    subtitle: 'Deflect repeat prompts with Redis Vector Semantic Caching and scale GPU decode throughput with Continuous Batching.',
    whatItIs:
      'Serving LLMs at scale is bottlenecked by GPU memory bandwidth (KV-Cache VRAM) during token decoding rather than pure compute. Senior GenAI systems combine Semantic Caching for similar queries with Continuous Batching and PagedAttention on GPU clusters.',
    howItWorks: [
      'Semantic Caching embeds the incoming prompt and checks Redis Vector Cache; if cosine similarity ≥ 0.92, it returns the cached answer in ~18 ms at $0 GPU cost.',
      'On a cache miss, the prompt enters the Prefill phase (compute-bound, determines Time to First Token / TTFT) and then the Decode phase (memory-bandwidth bound).',
      'Continuous Batching (vLLM / TGI) schedules token steps dynamically so short answers exit immediately without waiting for slow prompts, while PagedAttention prevents KV-Cache VRAM fragmentation.',
    ],
    tryThis: [
      'Click "Send Similar Repeat Prompt" with Semantic Cache ON (18 ms, $0) vs OFF — see how deflecting FAQ queries slashes both latency and monthly GPU bills.',
      'Turn Continuous Batching OFF and drag Concurrent Active Streams up to 48+ — watch KV-Cache VRAM hit 99% saturation and decode throughput stall.',
      'Turn Continuous Batching back ON and increase Context Window from 4k to 24k to see why long prompts directly consume KV-Cache memory.',
    ],
    comparisons: [
      {
        option: 'Exact Hash Cache',
        mechanism: 'Matches only byte-identical prompt strings.',
        whenToUse: 'Deterministic API templates; low hit rate on natural-language chat.',
      },
      {
        option: 'Semantic Vector Cache',
        mechanism: 'Matches paraphrased prompts above cosine similarity threshold (e.g. 0.92).',
        whenToUse: 'Customer support, documentation assistants, and high-repeat GenAI endpoints.',
      },
      {
        option: 'Continuous Batching + PagedAttention',
        mechanism: 'Iteration-level GPU scheduling with non-contiguous paged KV-cache blocks.',
        whenToUse: 'Mandatory for self-hosted LLM serving (vLLM, TensorRT-LLM, SGLang) to achieve 3–5× GPU throughput.',
      },
    ],
    realWorldExamples: 'vLLM · TensorRT-LLM · Redis Vector Semantic Cache · GPTCache · Cloudflare AI Gateway',
    interviewTakeaway: 'Separate Prefill (TTFT, compute-bound) from Decode (tokens/sec, KV-cache memory-bound), stream tokens via SSE, and layer Semantic Caching in front of GPUs.',
  },
  {
    id: 'solid-strategy',
    track: 'LLD',
    code: 'LLD 01',
    title: 'SOLID (OCP) & Strategy Pattern',
    subtitle: 'Plug in a new EV Pricing rule and compare risky core edits in an if/else monolith vs zero-touch Strategy.',
    whatItIs:
      'The Open-Closed Principle (the "O" in SOLID) states that classes should be open for extension, but closed for modification. In Low-Level Design interviews, the Strategy Pattern is the cleanest way to satisfy OCP whenever a system has interchangeable business rules like pricing, discounts, or matching algorithms.',
    howItWorks: [
      'In a naive monolith, every new rule adds another else-if branch inside a critical class like ParkingCheckout, forcing full re-testing and causing merge conflicts.',
      'With the Strategy Pattern, ParkingCheckout depends only on an abstract interface (PricingStrategy) instead of concrete vehicle types.',
      'Adding EV Charging pricing simply means creating one new class (EVChargingRate) and injecting it at runtime — zero lines changed in ParkingCheckout.',
    ],
    tryThis: [
      'Start on "Brittle if/else" and click "+ Add EV Pricing Rule" — notice the core ParkingCheckout class turns red (MODIFIED · REGRESSION RISK).',
      'Switch to "Strategy Pattern (SOLID OCP)" and click "+ Add EV Pricing Rule" — EVChargingRate plugs cleanly into PricingStrategy while ParkingCheckout stays 100% untouched.',
      'Click "Run calculateFee()" to trace the live polymorphic dispatch through the interface.',
    ],
    comparisons: [
      {
        option: 'Hardcoded if / else Chain',
        mechanism: 'All pricing branches live inside one checkout method.',
        whenToUse: 'Tiny throwaway scripts with 2 static cases that will never grow.',
      },
      {
        option: 'Strategy Pattern (OCP)',
        mechanism: 'Each algorithm implements a shared interface and is injected via constructor/factory.',
        whenToUse: 'Parking lot fees, Uber surge pricing, payment gateways, sorting/eviction policies (LRU vs LFU).',
      },
    ],
    realWorldExamples: 'Parking Lot LLD · Uber Surge Pricing · Payment Gateway Adapters · Java Comparator',
    interviewTakeaway: 'Open for extension, closed for modification: isolate volatile pricing/routing algorithms behind an interface.',
  },
  {
    id: 'state-machine',
    track: 'LLD',
    code: 'LLD 02',
    title: 'State Machine (Vending Machine)',
    subtitle: 'Drive live transitions across Idle, HasMoney, Dispensing, and OutOfStock and see illegal actions blocked.',
    whatItIs:
      'A Finite State Machine (State Design Pattern) models objects whose behavior completely changes depending on their current lifecycle phase — like a Vending Machine, Elevator, Order Checkout, or ATM. Each state explicitly defines which transitions are valid and rejects illegal operations.',
    howItWorks: [
      'Define a common State interface (insertCoin, selectItem, dispense, cancel) implemented by separate classes: IdleState, HasMoneyState, DispensingState, OutOfStockState.',
      'The VendingMachine context holds a single currentState pointer and delegates every button press directly to currentState.',
      'When an action succeeds, the current state transitions the machine to the next state; if an action is illegal (like dispensing while IDLE), that state blocks it immediately.',
    ],
    tryThis: [
      'While in IDLE, click "3. Dispense Item" right away — see how IdleState immediately blocks the illegal action.',
      'Run the happy path: click "1. Insert $1" twice ($2 total) → "2. Select Cola ($2)" → "3. Dispense Item" and watch the active node advance across the graph.',
      'Dispense a second Cola so Stock drops to 0 — the machine automatically transitions into OUT_OF_STOCK and refuses new coins until you click "Restock (+2)".',
    ],
    comparisons: [
      {
        option: 'Boolean Flags (isPaid, isDispensing)',
        mechanism: 'Nested if/else checks across every method to verify valid combinations.',
        whenToUse: 'Avoid in LLD interviews — easily creates impossible bug states (e.g., isDispensing=true && isOutOfStock=true).',
      },
      {
        option: 'State Design Pattern',
        mechanism: 'One class per state; each class enforces its own allowed transitions.',
        whenToUse: 'Vending Machine, Traffic Signal, Order Fulfillment, Ride-Hailing Trip Lifecycle (Requested → Accepted → Completed).',
      },
    ],
    realWorldExamples: 'Vending Machine LLD · Uber Trip Lifecycle · TCP Connection States · Order Checkout',
    interviewTakeaway: 'Encapsulate each state as its own class so invalid operations are rejected locally instead of giant boolean flags.',
  },
  {
    id: 'concurrency-deadlock',
    track: 'LLD',
    code: 'LLD 03',
    title: 'Deadlock vs Canonical Lock Order',
    subtitle: 'Step two concurrent BookMyShow seat-booking threads into a circular-wait deadlock, then fix it permanently.',
    whatItIs:
      'In multi-user booking systems (BookMyShow, Ticketmaster, Bank Transfers), two threads often try to lock multiple resources at once. If Thread A locks Seat A5 then waits for A6, while Thread B locks Seat A6 then waits for A5, both threads freeze forever in a Deadlock.',
    howItWorks: [
      'A deadlock requires 4 Coffman conditions: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.',
      'Breaking just ONE condition — Circular Wait — guarantees deadlocks can never occur.',
      'Canonical Lock Ordering sorts requested resource IDs globally (e.g., always lock smaller seatId first: [A5, A6]), forcing both threads to compete for A5 first instead of crossing.',
    ],
    tryThis: [
      'Keep "Unsorted Locks (Deadlock Bug)" selected and click "Step Tick" twice: Alice locks A5, Bob locks A6, and on Tick 2 both freeze in a red Circular Deadlock.',
      'Switch to "Canonical Sorted Order (Fix)" and step through Ticks 1 → 2 → 3.',
      'Watch Thread B wait cleanly on A5 while Thread A finishes booking both seats and releases locks — zero deadlock!',
    ],
    comparisons: [
      {
        option: 'Unsorted Lock Acquisition',
        mechanism: 'Each thread locks items in whatever order the user clicked them.',
        whenToUse: 'Never in multi-resource transactions — causes production thread hangs under concurrent load.',
      },
      {
        option: 'Canonical Sorted Lock Order',
        mechanism: 'Sort lock keys ascending before acquiring mutexes (e.g., sort(seatIds)).',
        whenToUse: 'Multi-seat ticket booking, bank account transfers (lock min(fromId, toId) first), inventory bundles.',
      },
      {
        option: 'Optimistic Locking (Version / CAS)',
        mechanism: 'UPDATE seats SET status=BOOKED, version=v+1 WHERE id=? AND version=v.',
        whenToUse: 'High-read distributed web apps where contention is low and DB row locks should stay brief.',
      },
    ],
    realWorldExamples: 'BookMyShow Seat Hold · Bank Transfer Ledger · Airline Seat Reservation · Postgres Deadlock Detector',
    interviewTakeaway: 'Always acquire multiple locks in a deterministic sorted order (e.g., seatId ASC) to make circular wait impossible.',
  },
  {
    id: 'observer-pattern',
    track: 'LLD',
    code: 'LLD 04',
    title: 'Observer Pattern (Event Pub-Sub)',
    subtitle: 'Dynamically subscribe and detach notification handlers so OrderService stays completely decoupled.',
    whatItIs:
      'The Observer Pattern defines a one-to-many dependency so when a core Subject (like OrderService) changes state, all subscribed Observers (Email, Inventory, Analytics, SMS) are notified automatically — without OrderService hardcoding imports or calls to any of them.',
    howItWorks: [
      'Define an Observer interface with a single update(event) method.',
      'The Subject maintains a dynamic list of subscribers (subscribe / unsubscribe) and loops through them inside notifyObservers(event).',
      'New downstream reactions (like Slack alerts or Loyalty Points) can be attached at runtime with zero edits to OrderService.',
    ],
    tryThis: [
      'Click "notifyObservers(Order #9042)" and watch event pulses fan out to the 3 active subscribers.',
      'Click "+ SMSNotifier" to attach it dynamically, and click "✓ AnalyticsTracker" to detach it.',
      'Publish another order — notice SMSNotifier now fires while detached AnalyticsTracker receives nothing, with zero changes to OrderService.',
    ],
    comparisons: [
      {
        option: 'Direct Hardcoded Calls',
        mechanism: 'placeOrder() directly calls email.send(), inventory.deduct(), analytics.log().',
        whenToUse: 'Only when a step MUST succeed inside the same synchronous DB transaction.',
      },
      {
        option: 'In-Process Observer Pattern',
        mechanism: 'Subject broadcasts events to registered listener interfaces in memory.',
        whenToUse: 'UI event listeners, LLD Stock Price Alerts, Logging/Audit hooks, decoupled domain modules.',
      },
      {
        option: 'Distributed Pub-Sub (Kafka/SNS)',
        mechanism: 'Cross-service async event bus with durable retries and dead-letter queues.',
        whenToUse: 'Microservices where Email/SMS failures must never slow down or fail checkout.',
      },
    ],
    realWorldExamples: 'Stock Price Alert LLD · DOM EventTarget · Java PropertyChangeListener · Kafka Pub-Sub',
    interviewTakeaway: 'Use Observer to invert dependencies so core business services emit domain events without knowing who listens.',
  },
  {
    id: 'factory-builder',
    track: 'LLD',
    code: 'LLD 05',
    title: 'Factory & Builder Creational Patterns',
    subtitle: 'Decouple object instantiation with Factory and eliminate ugly 7-argument constructors with Builder.',
    whatItIs:
      'Creational design patterns control how objects are instantiated. Factory hides "which concrete subclass to instantiate" behind a single creator method, while Builder lets you construct complex immutable objects step-by-step with readable optional parameters.',
    howItWorks: [
      'Factory Pattern centralizes creation logic (e.g., NotifierFactory.create("SMS")) so callers depend only on the INotifier interface and never scatter new EmailNotifier() everywhere.',
      'Builder Pattern replaces confusing telescoping constructors like new HttpClient(url, true, 5000, 0, false, null) with fluent named methods (.withTimeout(5000).withRetry(3).build()).',
      'Validation runs inside build() before returning a clean, thread-safe immutable object.',
    ],
    tryThis: [
      'In Factory Pattern mode, click create("EMAIL"), create("SMS"), and create("PUSH") — watch AlertController stay untouched while the Factory swaps concrete implementations.',
      'Switch to "Builder Pattern" and toggle .withBearerAuth(), .withRetry(3), and .withGzip().',
      'Compare how crystal-clear the resulting immutable HttpClient config is versus positional boolean arguments.',
    ],
    comparisons: [
      {
        option: 'Factory Pattern',
        mechanism: 'Encapsulates subclass selection behind create(type) returning a common interface.',
        whenToUse: 'Notification channels, Payment processors (Stripe/PayPal), Vehicle/Document parsers.',
      },
      {
        option: 'Builder Pattern',
        mechanism: 'Step-by-step fluent configuration ending in .build() returning an immutable object.',
        whenToUse: 'HTTP clients, SQL query builders, Search filters, Meal/Pizza order builders with many optional fields.',
      },
    ],
    realWorldExamples: 'Java StringBuilder & HttpRequest.Builder · Notification Factory · Payment Gateway Factory',
    interviewTakeaway: 'Reach for Factory when deciding WHICH class to construct; reach for Builder when configuring HOW a complex object is constructed.',
  },
  {
    id: 'lru-cache',
    track: 'LLD',
    code: 'LLD 06',
    title: 'LRU Cache Internals (HashMap + DLL)',
    subtitle: 'Step through O(1) GET promotions and TAIL evictions inside the #1 most asked LLD data-structure question.',
    whatItIs:
      'An LRU (Least Recently Used) Cache evicts the oldest unused item when full, while guaranteeing O(1) time complexity for both GET and PUT. Achieving O(1) requires combining two data structures: a HashMap for instant key lookup and a Doubly Linked List for instant recency reordering.',
    howItWorks: [
      'The HashMap maps each key directly to its Node pointer in the Doubly Linked List — giving O(1) lookup without scanning.',
      'The Doubly Linked List keeps the Most Recently Used (MRU) item at HEAD and the Least Recently Used (LRU) item at TAIL.',
      'On GET(key), jump via HashMap in O(1), unlink the node using its prev/next pointers, and move it to HEAD. On PUT when full, evict TAIL in O(1) and delete its key from the HashMap.',
    ],
    tryThis: [
      'Notice Key "A" is currently at TAIL (Evict Next). Click "GET(A)" — watch "A" jump straight to HEAD (MRU) while "B" becomes the new TAIL!',
      'Now click "PUT(E, 50)" while the cache is full (Capacity = 4) — watch the TAIL node flash red (EVICTED) and "E" insert at HEAD.',
      'Click "PUT(F, 60)" to observe a second O(1) eviction and verify the HashMap stays 100% synced with the Linked List.',
    ],
    comparisons: [
      {
        option: 'Array / Single Linked List',
        mechanism: 'Linear search or O(N) shift on every access/eviction.',
        whenToUse: 'Never for caches — degrades to O(N) latency as capacity grows.',
      },
      {
        option: 'HashMap + Doubly Linked List (LRU)',
        mechanism: 'O(1) lookup via HashMap + O(1) node detach/insert via prev & next pointers.',
        whenToUse: 'OS page caches, Redis maxmemory-policy allkeys-lru, browser caches, DB buffer pools.',
      },
      {
        option: 'LFU (Least Frequently Used)',
        mechanism: 'Tracks access frequency buckets (HashMap + frequency DLLs).',
        whenToUse: 'Scan-resistant workloads where a one-time bulk scan shouldn’t flush permanently hot items.',
      },
    ],
    realWorldExamples: 'Redis LRU Eviction · Linux Page Cache · PostgreSQL Buffer Pool · LeetCode 146 / LLD Classic',
    interviewTakeaway: 'Why a DOUBLY linked list instead of singly linked? Because unlinking a middle node in O(1) after a HashMap lookup requires direct access to node.prev.',
  },
];

// ============================================================================
// LAB 1: LOAD BALANCING VISUAL LAB
// ============================================================================
type LbAlgo = 'round-robin' | 'weighted' | 'least-conn';

function LoadBalancerVisualLab() {
  const [algo, setAlgo] = useState<LbAlgo>('round-robin');
  const [server2Down, setServer2Down] = useState(false);
  const [servers, setServers] = useState([
    { id: 0, name: 'App-01', weight: 3, active: 2, total: 6 },
    { id: 1, name: 'App-02', weight: 2, active: 1, total: 4 },
    { id: 2, name: 'App-03', weight: 1, active: 3, total: 5 },
  ]);
  const [rrIndex, setRrIndex] = useState(0);
  const [weightedCursor, setWeightedCursor] = useState(0);
  const [lastTarget, setLastTarget] = useState<number | null>(null);
  const [pulseKey, setPulseKey] = useState(0);
  const [log, setLog] = useState<string>('Ready — send a request or burst to see routing live.');

  const weightedRing = useMemo(() => [0, 0, 0, 1, 1, 2], []);

  const dispatchRequests = (count: number) => {
    let nextRr = rrIndex;
    let nextWc = weightedCursor;
    const nextServers = servers.map((s) => ({ ...s }));
    let picked = 0;

    for (let i = 0; i < count; i++) {
      const healthy = nextServers.filter((s) => !(s.id === 1 && server2Down));
      if (healthy.length === 0) break;

      if (algo === 'round-robin') {
        for (let tries = 0; tries < 3; tries++) {
          const candidate = nextRr % 3;
          nextRr += 1;
          if (!(candidate === 1 && server2Down)) {
            picked = candidate;
            break;
          }
        }
      } else if (algo === 'weighted') {
        for (let tries = 0; tries < weightedRing.length; tries++) {
          const candidate = weightedRing[nextWc % weightedRing.length];
          nextWc += 1;
          if (!(candidate === 1 && server2Down)) {
            picked = candidate;
            break;
          }
        }
      } else {
        // Least connections
        healthy.sort((a, b) => a.active - b.active || a.id - b.id);
        picked = healthy[0].id;
      }

      nextServers[picked].active = Math.min(12, nextServers[picked].active + 1);
      nextServers[picked].total += 1;
    }

    setServers(nextServers);
    setRrIndex(nextRr);
    setWeightedCursor(nextWc);
    setLastTarget(picked);
    setPulseKey((k) => k + 1);
    setLog(
      count === 1
        ? `Routed 1 request via ${algo.toUpperCase()} → ${nextServers[picked].name} (${nextServers[picked].active} active conns).`
        : `Dispatched burst of ${count} requests via ${algo.toUpperCase()}. Last packet landed on ${nextServers[picked].name}.`
    );
  };

  const drainConnections = () => {
    setServers((prev) => prev.map((s) => ({ ...s, active: Math.max(0, s.active - 2) })));
    setLog('Completed in-flight responses — active connections drained across healthy servers.');
  };

  const reset = () => {
    setServer2Down(false);
    setServers([
      { id: 0, name: 'App-01', weight: 3, active: 2, total: 6 },
      { id: 1, name: 'App-02', weight: 2, active: 1, total: 4 },
      { id: 2, name: 'App-03', weight: 1, active: 3, total: 5 },
    ]);
    setRrIndex(0);
    setWeightedCursor(0);
    setLastTarget(null);
    setLog('Simulation reset to baseline state.');
  };

  const serverYs = [75, 175, 275];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['round-robin', 'Round Robin'],
            ['weighted', 'Weighted (3:2:1)'],
            ['least-conn', 'Least Connections'],
          ] as [LbAlgo, string][]).map(([id, label]) => (
            <button
              key={id}
              onClick={() => {
                setAlgo(id);
                setLog(`Switched algorithm to ${label}. Send requests to compare distribution.`);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                algo === id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => dispatchRequests(1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            Send 1 Req
          </button>
          <button
            onClick={() => dispatchRequests(6)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5" />
            Burst ×6
          </button>
          <button
            onClick={drainConnections}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Drain Active
          </button>
          <button
            onClick={() => {
              setServer2Down((d) => !d);
              setLog(
                !server2Down
                  ? 'App-02 failed L7 health check! Traffic automatically drained to App-01 and App-03.'
                  : 'App-02 recovered and passed health checks — rejoined active pool.'
              );
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              server2Down
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            {server2Down ? 'Revive App-02' : 'Kill App-02'}
          </button>
          <button
            onClick={reset}
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Visual SVG Stage */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        <svg viewBox="0 0 740 350" className="w-full min-w-[600px] h-[310px]">
          {/* Client -> LB path */}
          <path
            id="lb-in-path"
            d="M 132 175 L 265 175"
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />

          {/* LB -> 3 Servers paths */}
          {servers.map((srv, idx) => {
            const isDown = srv.id === 1 && server2Down;
            const isPicked = lastTarget === srv.id && !isDown;
            const y = serverYs[idx];
            const pathD = `M 405 175 C 460 175, 465 ${y}, 518 ${y}`;
            return (
              <g key={srv.id}>
                <path
                  id={`lb-out-${srv.id}`}
                  d={pathD}
                  fill="none"
                  stroke={isDown ? '#cbd5e1' : isPicked ? '#2563eb' : '#94a3b8'}
                  strokeWidth={isPicked ? 3.5 : 2}
                  strokeDasharray={isDown ? '5 5' : undefined}
                />
                {isPicked && (
                  <circle key={`pulse-${pulseKey}-${srv.id}`} r="6" fill="#2563eb">
                    <animateMotion dur="0.55s" repeatCount="1" path={pathD} />
                  </circle>
                )}
              </g>
            );
          })}

          {lastTarget !== null && (
            <circle key={`in-pulse-${pulseKey}`} r="5.5" fill="#0ea5e9">
              <animateMotion dur="0.35s" repeatCount="1" path="M 132 175 L 265 175" />
            </circle>
          )}

          {/* Client Node */}
          <g transform="translate(22, 138)">
            <rect width="110" height="74" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="55" y="30" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
              Clients
            </text>
            <text x="55" y="48" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
              HTTPS Traffic
            </text>
            <text x="55" y="63" textAnchor="middle" className="fill-blue-600 text-[10px] font-mono">
              Total: {servers.reduce((a, b) => a + b.total, 0)} req
            </text>
          </g>

          {/* Load Balancer Node */}
          <g transform="translate(265, 128)">
            <rect width="140" height="94" rx="12" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
            <text x="70" y="28" textAnchor="middle" className="fill-white text-[12px] font-semibold">
              L7 Load Balancer
            </text>
            <text x="70" y="48" textAnchor="middle" className="fill-sky-300 text-[10px] font-mono">
              {algo === 'round-robin'
                ? 'ALGO: ROUND ROBIN'
                : algo === 'weighted'
                  ? 'ALGO: WEIGHT 3:2:1'
                  : 'ALGO: LEAST CONNS'}
            </text>
            <text x="70" y="70" textAnchor="middle" className="fill-emerald-400 text-[10px] font-mono">
              Healthy: {server2Down ? '2 / 3 Nodes' : '3 / 3 Nodes'}
            </text>
          </g>

          {/* Server Nodes */}
          {servers.map((srv, idx) => {
            const isDown = srv.id === 1 && server2Down;
            const isPicked = lastTarget === srv.id && !isDown;
            const y = serverYs[idx];
            const utilPct = Math.min(100, Math.round((srv.active / 12) * 100));
            const barColor = isDown
              ? '#94a3b8'
              : utilPct >= 80
                ? '#e11d48'
                : utilPct >= 55
                  ? '#d97706'
                  : '#059669';
            return (
              <g key={srv.id} transform={`translate(518, ${y - 38})`}>
                <rect
                  width="202"
                  height="76"
                  rx="10"
                  fill={isDown ? '#f8fafc' : '#ffffff'}
                  stroke={isDown ? '#fca5a5' : isPicked ? '#2563eb' : '#cbd5e1'}
                  strokeWidth={isPicked ? 2.2 : 1.5}
                />
                <text x="14" y="22" className="fill-slate-900 text-[12px] font-semibold">
                  {srv.name}
                </text>
                <text
                  x="188"
                  y="22"
                  textAnchor="end"
                  className={`text-[10px] font-mono font-semibold ${
                    isDown ? 'fill-rose-600' : utilPct >= 80 ? 'fill-rose-600' : 'fill-emerald-700'
                  }`}
                >
                  {isDown ? 'DOWN (503)' : `OK · W:${srv.weight}`}
                </text>
                <text x="14" y="42" className="fill-slate-600 text-[10px] font-mono">
                  Active: {isDown ? 0 : srv.active} conns · Handled: {srv.total}
                </text>
                {/* Load bar */}
                <rect x="14" y="54" width="174" height="8" rx="4" fill="#e2e8f0" />
                <rect
                  x="14"
                  y="54"
                  width={isDown ? 0 : Math.max(4, (174 * utilPct) / 100)}
                  height="8"
                  rx="4"
                  fill={barColor}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
        <span className="font-medium text-slate-800">{log}</span>
        <span className="font-mono text-slate-500 tabular-nums">
          Health Check: 5s HTTP /healthz
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// LAB 2: CACHING STRATEGIES & STAMPEDE VISUAL LAB
// ============================================================================
type CacheMode = 'cache-aside' | 'write-through' | 'write-back';

function CachingVisualLab() {
  const [mode, setMode] = useState<CacheMode>('cache-aside');
  const [singleflight, setSingleflight] = useState(false);
  const [redisValue, setRedisValue] = useState<string>('v1 (warm)');
  const [dbValue, setDbValue] = useState<string>('v1');
  const [dirtyBuffer, setDirtyBuffer] = useState(false);
  const [dbQueries, setDbQueries] = useState(0);
  const [cacheHits, setCacheHits] = useState(0);
  const [lastLatency, setLastLatency] = useState<number>(2);
  const [activeRoute, setActiveRoute] = useState<'hit' | 'miss' | 'write-sync' | 'write-async' | 'stampede' | null>(null);
  const [animSeq, setAnimSeq] = useState(0);
  const [statusText, setStatusText] = useState('Click Read Warm, Read Cold, Write, or Stampede to watch the packet path.');

  const triggerHit = () => {
    setActiveRoute('hit');
    setAnimSeq((n) => n + 1);
    setCacheHits((h) => h + 1);
    setLastLatency(2);
    setStatusText('CACHE HIT: App fetched key directly from Redis RAM in 2ms. Postgres received 0 queries.');
  };

  const triggerMiss = () => {
    setActiveRoute('miss');
    setAnimSeq((n) => n + 1);
    setDbQueries((q) => q + 1);
    setLastLatency(29);
    setRedisValue(`${dbValue} (populated)`);
    setStatusText('CACHE MISS: Redis returned NULL → App queried Postgres (28ms) → populated Redis with TTL=300s.');
  };

  const triggerWrite = () => {
    const nextVer = `v${Math.floor(Math.random() * 8) + 2}`;
    setAnimSeq((n) => n + 1);
    if (mode === 'cache-aside') {
      setActiveRoute('write-sync');
      setDbValue(nextVer);
      setRedisValue('(invalidated / empty)');
      setDirtyBuffer(false);
      setDbQueries((q) => q + 1);
      setLastLatency(24);
      setStatusText(`CACHE-ASIDE WRITE: Updated Postgres (${nextVer}) first, then invalidated Redis key so next read fetches fresh data.`);
    } else if (mode === 'write-through') {
      setActiveRoute('write-sync');
      setDbValue(nextVer);
      setRedisValue(`${nextVer} (synced)`);
      setDirtyBuffer(false);
      setDbQueries((q) => q + 1);
      setLastLatency(31);
      setStatusText(`WRITE-THROUGH: Synchronously updated Redis AND Postgres (${nextVer}). Strongly consistent, higher write latency (31ms).`);
    } else {
      setActiveRoute('write-async');
      setRedisValue(`${nextVer} (dirty buffer)`);
      setDirtyBuffer(true);
      setLastLatency(3);
      setStatusText(`WRITE-BACK: Returned 3ms after writing to Redis RAM! Postgres still has ${dbValue} until async flush completes.`);
    }
  };

  const flushDirty = () => {
    if (!dirtyBuffer) return;
    setDbValue(redisValue.split(' ')[0]);
    setRedisValue(`${redisValue.split(' ')[0]} (flushed)`);
    setDirtyBuffer(false);
    setDbQueries((q) => q + 1);
    setStatusText('Async worker flushed dirty Redis buffer to Postgres successfully.');
  };

  const triggerStampede = () => {
    setAnimSeq((n) => n + 1);
    if (singleflight) {
      setActiveRoute('miss');
      setDbQueries((q) => q + 1);
      setCacheHits((h) => h + 49);
      setLastLatency(31);
      setRedisValue(`${dbValue} (coalesced)`);
      setStatusText('SINGLEFLIGHT PROTECTED: 50 concurrent misses arrived on an expired hot key → 1 leader hit Postgres, 49 shared the promise! (31ms)');
    } else {
      setActiveRoute('stampede');
      setDbQueries((q) => q + 50);
      setLastLatency(420);
      setRedisValue(`${dbValue} (overloaded)`);
      setStatusText('CACHE STAMPEDE! 50 simultaneous misses bypassed empty Redis and slammed Postgres with 50 identical queries → 420ms latency spike!');
    }
  };

  const reset = () => {
    setRedisValue('v1 (warm)');
    setDbValue('v1');
    setDirtyBuffer(false);
    setDbQueries(0);
    setCacheHits(0);
    setLastLatency(2);
    setActiveRoute(null);
    setStatusText('Reset cache and database telemetry.');
  };

  const isStampede = activeRoute === 'stampede';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['cache-aside', 'Cache-Aside'],
            ['write-through', 'Write-Through'],
            ['write-back', 'Write-Back'],
          ] as [CacheMode, string][]).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setMode(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                mode === id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
          <button
            onClick={() => setSingleflight((s) => !s)}
            className={`ml-1 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              singleflight
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Singleflight Lock: {singleflight ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={triggerHit}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
          >
            Read Warm (Hit)
          </button>
          <button
            onClick={triggerMiss}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            Read Cold (Miss)
          </button>
          <button
            onClick={triggerWrite}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
          >
            Write Key
          </button>
          {dirtyBuffer && (
            <button
              onClick={flushDirty}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-amber-600 text-white hover:bg-amber-700 cursor-pointer"
            >
              Flush Async Queue
            </button>
          )}
          <button
            onClick={triggerStampede}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            50-Req Stampede
          </button>
          <button
            onClick={reset}
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* SVG Stage */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        <svg viewBox="0 0 740 320" className="w-full min-w-[600px] h-[290px]">
          {/* Edges */}
          {/* Client -> App */}
          <path d="M 130 160 L 240 160" fill="none" stroke="#334155" strokeWidth="2.2" />
          {/* App -> Redis */}
          <path
            d="M 380 140 C 435 140, 445 78, 505 78"
            fill="none"
            stroke={activeRoute === 'hit' || activeRoute === 'write-async' ? '#059669' : '#64748b'}
            strokeWidth={activeRoute === 'hit' || activeRoute === 'write-async' ? 3 : 2}
          />
          {/* App -> Postgres */}
          <path
            d="M 380 180 C 435 180, 445 242, 505 242"
            fill="none"
            stroke={isStampede ? '#e11d48' : activeRoute === 'miss' || activeRoute === 'write-sync' ? '#2563eb' : '#64748b'}
            strokeWidth={isStampede ? 4 : activeRoute === 'miss' || activeRoute === 'write-sync' ? 3 : 2}
          />
          {/* Redis -> Postgres async flush path */}
          <path
            d="M 605 118 L 605 200"
            fill="none"
            stroke={dirtyBuffer ? '#d97706' : '#cbd5e1'}
            strokeWidth="2"
            strokeDasharray="5 4"
          />

          {/* Animated Packets */}
          {activeRoute === 'hit' && (
            <circle key={`hit-${animSeq}`} r="6" fill="#059669">
              <animateMotion
                dur="0.7s"
                repeatCount="1"
                path="M 130 160 L 310 160 M 380 140 C 435 140, 445 78, 505 78"
              />
            </circle>
          )}
          {(activeRoute === 'miss' || activeRoute === 'write-sync') && (
            <circle key={`miss-${animSeq}`} r="6" fill="#2563eb">
              <animateMotion
                dur="0.9s"
                repeatCount="1"
                path="M 380 180 C 435 180, 445 242, 505 242"
              />
            </circle>
          )}
          {activeRoute === 'write-async' && (
            <circle key={`async-${animSeq}`} r="6" fill="#d97706">
              <animateMotion
                dur="0.6s"
                repeatCount="1"
                path="M 380 140 C 435 140, 445 78, 505 78"
              />
            </circle>
          )}
          {activeRoute === 'stampede' &&
            [0, 1, 2, 3, 4].map((idx) => (
              <circle key={`stamp-${animSeq}-${idx}`} r="5.5" fill="#e11d48">
                <animateMotion
                  dur="0.75s"
                  begin={`${idx * 0.1}s`}
                  repeatCount="1"
                  path="M 380 180 C 435 180, 445 242, 505 242"
                />
              </circle>
            ))}

          {/* Client Node */}
          <g transform="translate(20, 122)">
            <rect width="110" height="76" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="55" y="32" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
              API Client
            </text>
            <text x="55" y="54" textAnchor="middle" className="fill-blue-600 text-[11px] font-mono font-semibold">
              Last: {lastLatency} ms
            </text>
          </g>

          {/* App Server Node */}
          <g transform="translate(240, 114)">
            <rect width="140" height="92" rx="12" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
            <text x="70" y="30" textAnchor="middle" className="fill-white text-[12px] font-semibold">
              App Service
            </text>
            <text x="70" y="50" textAnchor="middle" className="fill-sky-300 text-[10px] font-mono">
              {mode.toUpperCase()}
            </text>
            <text
              x="70"
              y="72"
              textAnchor="middle"
              className={`text-[10px] font-mono ${singleflight ? 'fill-emerald-400' : 'fill-slate-400'}`}
            >
              Singleflight: {singleflight ? 'LOCKED' : 'OFF'}
            </text>
          </g>

          {/* Redis Cache Node */}
          <g transform="translate(505, 36)">
            <rect
              width="210"
              height="82"
              rx="10"
              fill="#ffffff"
              stroke={dirtyBuffer ? '#d97706' : '#10b981'}
              strokeWidth="1.8"
            />
            <text x="14" y="24" className="fill-slate-900 text-[12px] font-semibold">
              Redis Cache (RAM)
            </text>
            <text x="196" y="24" textAnchor="end" className="fill-emerald-700 text-[10px] font-mono font-semibold">
              ~2ms
            </text>
            <text x="14" y="46" className="fill-slate-600 text-[10.5px] font-mono">
              Key[user:42] = {redisValue}
            </text>
            <text x="14" y="66" className="fill-slate-500 text-[10px] font-mono">
              Hits: {cacheHits} · {dirtyBuffer ? 'DIRTY BUFFER PENDING' : 'CLEAN'}
            </text>
          </g>

          {/* Postgres Node */}
          <g transform="translate(505, 200)">
            <rect
              width="210"
              height="86"
              rx="10"
              fill={isStampede ? '#fff1f2' : '#ffffff'}
              stroke={isStampede ? '#e11d48' : '#3b82f6'}
              strokeWidth={isStampede ? 2.4 : 1.6}
            />
            <text x="14" y="24" className="fill-slate-900 text-[12px] font-semibold">
              Postgres Primary (Disk)
            </text>
            <text
              x="196"
              y="24"
              textAnchor="end"
              className={`text-[10px] font-mono font-semibold ${isStampede ? 'fill-rose-600' : 'fill-blue-700'}`}
            >
              {isStampede ? 'OVERLOAD' : '~28ms'}
            </text>
            <text x="14" y="46" className="fill-slate-600 text-[10.5px] font-mono">
              Row[user:42] = {dbValue}
            </text>
            <text x="14" y="68" className="fill-slate-500 text-[10px] font-mono">
              Total DB Queries: {dbQueries}
            </text>
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
        <span className={isStampede ? 'font-semibold text-rose-700' : 'font-medium text-slate-800'}>
          {statusText}
        </span>
        <span className="font-mono text-slate-500 tabular-nums">
          Hits: {cacheHits} · DB Queries: {dbQueries}
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// LAB 3: CONSISTENT HASHING RING VISUAL LAB
// ============================================================================
interface RingServer {
  id: string;
  label: string;
  color: string;
  angles: number[]; // base angle + vNode angles
}

const SERVER_POOL: RingServer[] = [
  { id: 'S1', label: 'Node A', color: '#2563eb', angles: [25, 145, 265] },
  { id: 'S2', label: 'Node B', color: '#059669', angles: [110, 230, 340] },
  { id: 'S3', label: 'Node C', color: '#d97706', angles: [200, 310, 68] },
  { id: 'S4', label: 'Node D', color: '#7c3aed', angles: [290, 50, 175] },
  { id: 'S5', label: 'Node E', color: '#e11d48', angles: [82, 215, 352] },
];

const RING_KEYS = [
  { id: 'k1', label: 'u:101', angle: 12 },
  { id: 'k2', label: 'u:102', angle: 42 },
  { id: 'k3', label: 'u:103', angle: 76 },
  { id: 'k4', label: 'u:104', angle: 102 },
  { id: 'k5', label: 'u:105', angle: 135 },
  { id: 'k6', label: 'u:106', angle: 164 },
  { id: 'k7', label: 'u:107', angle: 192 },
  { id: 'k8', label: 'u:108', angle: 222 },
  { id: 'k9', label: 'u:109', angle: 255 },
  { id: 'k10', label: 'u:110', angle: 282 },
  { id: 'k11', label: 'u:111', angle: 318 },
  { id: 'k12', label: 'u:112', angle: 348 },
];

function computeOwners(serverCount: number, useVNodes: boolean): Record<string, string> {
  const active = SERVER_POOL.slice(0, serverCount);
  const points: { angle: number; serverId: string }[] = [];
  active.forEach((s) => {
    const usedAngles = useVNodes ? s.angles : [s.angles[0]];
    usedAngles.forEach((a) => points.push({ angle: a, serverId: s.id }));
  });
  points.sort((a, b) => a.angle - b.angle);

  const map: Record<string, string> = {};
  RING_KEYS.forEach((k) => {
    const found = points.find((p) => p.angle >= k.angle) ?? points[0];
    map[k.id] = found.serverId;
  });
  return map;
}

function ConsistentHashingVisualLab() {
  const [serverCount, setServerCount] = useState(3);
  const [useVNodes, setUseVNodes] = useState(false);
  const [prevOwners, setPrevOwners] = useState<Record<string, string>>(() => computeOwners(3, false));

  const currentOwners = useMemo(() => computeOwners(serverCount, useVNodes), [serverCount, useVNodes]);
  const activeServers = useMemo(() => SERVER_POOL.slice(0, serverCount), [serverCount]);

  const movedKeys = useMemo(
    () => RING_KEYS.filter((k) => prevOwners[k.id] && prevOwners[k.id] !== currentOwners[k.id]).map((k) => k.id),
    [prevOwners, currentOwners]
  );

  const handleServerCountChange = (nextCount: number) => {
    setPrevOwners(currentOwners);
    setServerCount(nextCount);
  };

  const handleToggleVNodes = () => {
    setPrevOwners(currentOwners);
    setUseVNodes((v) => !v);
  };

  const cx = 210;
  const cy = 165;
  const radius = 122;

  const toXY = (angleDeg: number, r: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const countsByServer = useMemo(() => {
    const c: Record<string, number> = {};
    activeServers.forEach((s) => (c[s.id] = 0));
    Object.values(currentOwners).forEach((sid) => {
      c[sid] = (c[sid] ?? 0) + 1;
    });
    return c;
  }, [activeServers, currentOwners]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleServerCountChange(Math.min(5, serverCount + 1))}
            disabled={serverCount >= 5}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Server ({serverCount}/5)
          </button>
          <button
            onClick={() => handleServerCountChange(Math.max(2, serverCount - 1))}
            disabled={serverCount <= 2}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove Server
          </button>
          <button
            onClick={handleToggleVNodes}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              useVNodes
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Virtual Nodes: {useVNodes ? '3× per Server' : '1× (Skewed)'}
          </button>
        </div>

        <div className="text-xs font-mono text-slate-600 tabular-nums">
          Remapped: <span className="font-semibold text-amber-700">{movedKeys.length}/12</span> ({Math.round((movedKeys.length / 12) * 100)}%) · Modulo %N would move ~75%
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-3">
          <svg viewBox="0 0 420 330" className="w-full h-[300px]">
            {/* Ring circle */}
            <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#cbd5e1" strokeWidth="3" />
            <text x={cx} y={cy - 10} textAnchor="middle" className="fill-slate-800 text-[12px] font-semibold">
              Hash Ring (0°–360°)
            </text>
            <text x={cx} y={cy + 10} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
              Keys walk clockwise ↻
            </text>
            <text x={cx} y={cy + 28} textAnchor="middle" className="fill-blue-700 text-[10px] font-mono font-semibold">
              {activeServers.length} Servers · {useVNodes ? activeServers.length * 3 : activeServers.length} Ring Points
            </text>

            {/* Keys */}
            {RING_KEYS.map((k) => {
              const ownerId = currentOwners[k.id];
              const owner = SERVER_POOL.find((s) => s.id === ownerId)!;
              const isMoved = movedKeys.includes(k.id);
              const pt = toXY(k.angle, radius);
              const lbl = toXY(k.angle, radius + 24);
              return (
                <g key={k.id}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isMoved ? 6 : 4.5}
                    fill={owner.color}
                    stroke={isMoved ? '#f59e0b' : '#ffffff'}
                    strokeWidth={isMoved ? 2.5 : 1.5}
                  />
                  <text
                    x={lbl.x}
                    y={lbl.y + 3}
                    textAnchor="middle"
                    className={`text-[9px] font-mono ${isMoved ? 'fill-amber-700 font-bold' : 'fill-slate-500'}`}
                  >
                    {k.label}
                  </text>
                </g>
              );
            })}

            {/* Server markers (including vNodes) */}
            {activeServers.map((s) => {
              const angles = useVNodes ? s.angles : [s.angles[0]];
              return angles.map((ang, idx) => {
                const pt = toXY(ang, radius);
                const inner = toXY(ang, radius - 22);
                return (
                  <g key={`${s.id}-${idx}`}>
                    <rect
                      x={pt.x - 8}
                      y={pt.y - 8}
                      width="16"
                      height="16"
                      rx="4"
                      fill={s.color}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={inner.x}
                      y={inner.y + 3}
                      textAnchor="middle"
                      className="text-[9.5px] font-mono font-bold"
                      fill={s.color}
                    >
                      {s.id}
                      {useVNodes ? `#${idx + 1}` : ''}
                    </text>
                  </g>
                );
              });
            })}
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Key Distribution Balance
              </h4>
              <span className="text-[11px] font-mono text-slate-500">12 Keys Total</span>
            </div>
            <div className="space-y-2.5">
              {activeServers.map((s) => {
                const count = countsByServer[s.id] ?? 0;
                const pct = Math.round((count / 12) * 100);
                return (
                  <div key={s.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: s.color }} />
                        {s.label} ({s.id})
                      </span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        {count} keys ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: s.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 leading-relaxed">
            <p className="font-semibold text-slate-900 mb-1">
              {movedKeys.length > 0
                ? `Only ${movedKeys.length} key(s) changed owner (amber rings)`
                : 'Click "Add Server" or toggle Virtual Nodes'}
            </p>
            <p>
              Without Virtual Nodes, one server can get stuck owning 50%+ of the ring. Enabling <strong>3× Virtual Nodes</strong> spreads physical servers around the circle so key ownership balances evenly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// LAB 4: REPLICATION LAG & HORIZONTAL SHARDING VISUAL LAB
// ============================================================================
function ReplicationShardingVisualLab() {
  const [subMode, setSubMode] = useState<'replication' | 'sharding'>('replication');
  // Replication state
  const [lagEnabled, setLagEnabled] = useState(true);
  const [pinPrimary, setPinPrimary] = useState(false);
  const [primaryVer, setPrimaryVer] = useState(1);
  const [replicaVer, setReplicaVer] = useState(1);
  const [lastReadResult, setLastReadResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [repPulse, setRepPulse] = useState(0);

  // Sharding state
  const [saltedKeys, setSaltedKeys] = useState(false);
  const [shards, setShards] = useState([
    { id: 0, rows: 14, hot: 0 },
    { id: 1, rows: 15, hot: 0 },
    { id: 2, rows: 13, hot: 0 },
  ]);
  const [lastShardHit, setLastShardHit] = useState<number | null>(null);
  const [shardMsg, setShardMsg] = useState('Insert normal users vs celebrity hot keys to compare shard skew.');

  const runWriteThenRead = () => {
    const nextV = primaryVer + 1;
    setPrimaryVer(nextV);
    setRepPulse((n) => n + 1);

    if (!lagEnabled) {
      setReplicaVer(nextV);
      setLastReadResult({
        ok: true,
        text: `SYNC REPLICATION: Primary & Replica both committed v${nextV}. Read returned fresh v${nextV} (higher write latency).`,
      });
      return;
    }

    if (pinPrimary) {
      setLastReadResult({
        ok: true,
        text: `READ-YOUR-WRITES PINNED: Wrote v${nextV} to Primary; immediate read routed to Primary and got fresh v${nextV}!`,
      });
    } else {
      setLastReadResult({
        ok: false,
        text: `STALE READ DETECTED! Wrote v${nextV} to Primary, but Replica still holds v${replicaVer} during 250ms async lag.`,
      });
    }

    // Async catch-up after 900ms visually
    window.setTimeout(() => {
      setReplicaVer((cur) => Math.max(cur, nextV));
    }, 900);
  };

  const insertNormalUsers = () => {
    const target = Math.floor(Math.random() * 3);
    setShards((prev) =>
      prev.map((s) => (s.id === target ? { ...s, rows: s.rows + 4 } : s))
    );
    setLastShardHit(target);
    setShardMsg(`Inserted normal users → hash(user_id) % 3 routed evenly to Shard ${target}.`);
  };

  const insertCelebrity = () => {
    if (!saltedKeys) {
      setShards((prev) =>
        prev.map((s) => (s.id === 1 ? { ...s, rows: s.rows + 25, hot: s.hot + 25 } : s))
      );
      setLastShardHit(1);
      setShardMsg('CELEBRITY HOT SHARD! hash("@taylor") % 3 ALWAYS lands on Shard 1 → write saturation & cascading latency!');
    } else {
      setShards((prev) =>
        prev.map((s) => ({ ...s, rows: s.rows + 8, hot: s.hot + 8 }))
      );
      setLastShardHit(null);
      setShardMsg('SALTED KEY FIX: Appended random suffix @taylor#0..2 → writes split evenly across Shard 0, 1, and 2!');
    }
  };

  const resetShards = () => {
    setShards([
      { id: 0, rows: 14, hot: 0 },
      { id: 1, rows: 15, hot: 0 },
      { id: 2, rows: 13, hot: 0 },
    ]);
    setLastShardHit(null);
    setShardMsg('Reset shards to balanced baseline.');
  };

  const maxShardRows = Math.max(40, ...shards.map((s) => s.rows));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSubMode('replication')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              subMode === 'replication'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Leader-Follower Replication
          </button>
          <button
            onClick={() => setSubMode('sharding')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              subMode === 'sharding'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Horizontal Sharding & Hot Keys
          </button>
        </div>

        {subMode === 'replication' ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setLagEnabled((l) => !l)}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                lagEnabled ? 'bg-amber-50 text-amber-800 border-amber-300' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Async Lag: {lagEnabled ? '250ms ON' : '0ms (Sync)'}
            </button>
            <button
              onClick={() => setPinPrimary((p) => !p)}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                pinPrimary ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Read-Your-Writes Pin: {pinPrimary ? 'ON' : 'OFF'}
            </button>
            <button
              onClick={runWriteThenRead}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              Write v{primaryVer + 1} + Immediate Read
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSaltedKeys((s) => !s)}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                saltedKeys ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Key Salting (@celeb#0..2): {saltedKeys ? 'ON' : 'OFF'}
            </button>
            <button
              onClick={insertNormalUsers}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
            >
              + Insert Normal Batch
            </button>
            <button
              onClick={insertCelebrity}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
            >
              + Celebrity Traffic Burst
            </button>
            <button
              onClick={resetShards}
              className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
              title="Reset"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {subMode === 'replication' ? (
        <>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
            <svg viewBox="0 0 740 280" className="w-full min-w-[580px] h-[255px]">
              {/* Write arrow */}
              <path d="M 145 110 L 310 78" fill="none" stroke="#2563eb" strokeWidth="2.5" />
              <text x="225" y="78" textAnchor="middle" className="fill-blue-700 text-[10px] font-mono font-semibold">
                1. WRITE v{primaryVer}
              </text>

              {/* Read arrow */}
              <path
                d={pinPrimary ? 'M 145 140 L 310 105' : 'M 145 155 L 310 205'}
                fill="none"
                stroke={pinPrimary ? '#059669' : '#d97706'}
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />
              <text
                x="220"
                y={pinPrimary ? 142 : 202}
                textAnchor="middle"
                className={`text-[10px] font-mono font-semibold ${pinPrimary ? 'fill-emerald-700' : 'fill-amber-700'}`}
              >
                {pinPrimary ? '2. PINNED READ' : '2. READ REPLICA'}
              </text>

              {/* WAL Replication stream */}
              <path d="M 425 118 L 425 168" fill="none" stroke="#64748b" strokeWidth="2.2" strokeDasharray="4 4" />
              <text x="442" y="146" className="fill-slate-600 text-[10px] font-mono">
                WAL Stream ({lagEnabled ? '250ms lag' : 'sync 0ms'})
              </text>

              {repPulse > 0 && (
                <circle key={`rep-${repPulse}`} r="5.5" fill="#2563eb">
                  <animateMotion dur="0.5s" repeatCount="1" path="M 145 110 L 310 78" />
                </circle>
              )}

              {/* User Node */}
              <g transform="translate(22, 95)">
                <rect width="123" height="82" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                <text x="61" y="34" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
                  User Session
                </text>
                <text x="61" y="55" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                  Updates Profile
                </text>
              </g>

              {/* Primary Node */}
              <g transform="translate(310, 38)">
                <rect width="235" height="80" rx="10" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
                <text x="16" y="26" className="fill-white text-[12px] font-semibold">
                  Leader / Primary DB
                </text>
                <text x="219" y="26" textAnchor="end" className="fill-emerald-400 text-[10px] font-mono font-semibold">
                  WRITES
                </text>
                <text x="16" y="52" className="fill-sky-300 text-[11px] font-mono">
                  profile.bio = version v{primaryVer}
                </text>
              </g>

              {/* Replica Node */}
              <g transform="translate(310, 168)">
                <rect
                  width="235"
                  height="80"
                  rx="10"
                  fill={replicaVer < primaryVer ? '#fffbeb' : '#ffffff'}
                  stroke={replicaVer < primaryVer ? '#f59e0b' : '#cbd5e1'}
                  strokeWidth="1.8"
                />
                <text x="16" y="26" className="fill-slate-900 text-[12px] font-semibold">
                  Follower / Read Replica
                </text>
                <text
                  x="219"
                  y="26"
                  textAnchor="end"
                  className={`text-[10px] font-mono font-semibold ${
                    replicaVer < primaryVer ? 'fill-amber-700' : 'fill-emerald-700'
                  }`}
                >
                  {replicaVer < primaryVer ? 'LAGGING' : 'IN SYNC'}
                </text>
                <text x="16" y="52" className="fill-slate-700 text-[11px] font-mono">
                  profile.bio = version v{replicaVer}
                </text>
              </g>
            </svg>
          </div>
          {lastReadResult && (
            <div
              className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
                lastReadResult.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {lastReadResult.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              )}
              <span>{lastReadResult.text}</span>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
            <svg viewBox="0 0 740 280" className="w-full min-w-[580px] h-[255px]">
              {/* Router Node */}
              <g transform="translate(24, 96)">
                <rect width="172" height="88" rx="12" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
                <text x="86" y="30" textAnchor="middle" className="fill-white text-[12px] font-semibold">
                  Shard Router
                </text>
                <text x="86" y="50" textAnchor="middle" className="fill-sky-300 text-[10px] font-mono">
                  {saltedKeys ? 'hash(key + #0..2) % 3' : 'hash(user_id) % 3'}
                </text>
                <text x="86" y="70" textAnchor="middle" className="fill-emerald-400 text-[10px] font-mono">
                  3 Physical Partitions
                </text>
              </g>

              {shards.map((shard, idx) => {
                const y = 45 + idx * 92;
                const isOverloaded = shard.rows > 60;
                const pct = Math.min(100, Math.round((shard.rows / maxShardRows) * 100));
                return (
                  <g key={shard.id}>
                    <path
                      d={`M 196 140 C 260 140, 270 ${y}, 335 ${y}`}
                      fill="none"
                      stroke={isOverloaded ? '#e11d48' : lastShardHit === shard.id ? '#2563eb' : '#94a3b8'}
                      strokeWidth={isOverloaded ? 3.5 : 2}
                    />
                    <g transform={`translate(335, ${y - 34})`}>
                      <rect
                        width="375"
                        height="68"
                        rx="10"
                        fill={isOverloaded ? '#fff1f2' : '#ffffff'}
                        stroke={isOverloaded ? '#e11d48' : '#cbd5e1'}
                        strokeWidth={isOverloaded ? 2 : 1.5}
                      />
                      <text x="14" y="24" className="fill-slate-900 text-[12px] font-semibold">
                        Postgres Shard {shard.id}
                      </text>
                      <text
                        x="360"
                        y="24"
                        textAnchor="end"
                        className={`text-[10px] font-mono font-semibold ${
                          isOverloaded ? 'fill-rose-600' : 'fill-emerald-700'
                        }`}
                      >
                        {isOverloaded ? 'HOT SHARD OVERLOAD' : 'BALANCED'} · {shard.rows}k rows
                      </text>
                      <rect x="14" y="40" width="346" height="12" rx="6" fill="#e2e8f0" />
                      <rect
                        x="14"
                        y="40"
                        width={Math.max(8, (346 * pct) / 100)}
                        height="12"
                        rx="6"
                        fill={isOverloaded ? '#e11d48' : '#2563eb'}
                      />
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800">
            {shardMsg}
          </div>
        </>
      )}
    </div>
  );
}

// ============================================================================
// LAB 5: TOKEN BUCKET RATE LIMITER & KAFKA QUEUE VISUAL LAB
// ============================================================================
function RateLimiterQueueVisualLab() {
  const [capacity, setCapacity] = useState(6);
  const [tokens, setTokens] = useState(6);
  const [running, setRunning] = useState(true);
  const [slowConsumer, setSlowConsumer] = useState(false);
  const [allowedCount, setAllowedCount] = useState(0);
  const [droppedCount, setDroppedCount] = useState(0);
  const [queueDepth, setQueueDepth] = useState(1);
  const [lastOutcome, setLastOutcome] = useState<'ok' | '429' | null>(null);
  const [pulseId, setPulseId] = useState(0);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setTokens((t) => Math.min(capacity, t + 1));
      setQueueDepth((q) => Math.max(0, q - (slowConsumer ? 0 : 1)));
    }, 1100);
    return () => window.clearInterval(timer);
  }, [running, capacity, slowConsumer]);

  const sendBurst = (n: number) => {
    let available = tokens;
    let passed = 0;
    let rejected = 0;
    for (let i = 0; i < n; i++) {
      if (available > 0) {
        available -= 1;
        passed += 1;
      } else {
        rejected += 1;
      }
    }
    setTokens(available);
    setAllowedCount((a) => a + passed);
    setDroppedCount((d) => d + rejected);
    setQueueDepth((q) => Math.min(12, q + passed));
    setLastOutcome(rejected > 0 ? '429' : 'ok');
    setPulseId((p) => p + 1);
  };

  const reset = () => {
    setTokens(capacity);
    setAllowedCount(0);
    setDroppedCount(0);
    setQueueDepth(1);
    setLastOutcome(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => sendBurst(1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            Send 1 API Req
          </button>
          <button
            onClick={() => sendBurst(6)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
          >
            Fire Burst ×6
          </button>
          <button
            onClick={() => setSlowConsumer((s) => !s)}
            className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              slowConsumer ? 'bg-amber-50 text-amber-800 border-amber-300' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Slow Consumer: {slowConsumer ? 'ON (Lag Builds)' : 'OFF'}
          </button>
          <button
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 cursor-pointer"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? 'Pause Refill' : 'Resume Refill'}
          </button>
          <button
            onClick={reset}
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-600 font-mono">
          Bucket Cap: {capacity}
          <input
            type="range"
            min={3}
            max={10}
            value={capacity}
            onChange={(e) => {
              const v = Number(e.target.value);
              setCapacity(v);
              setTokens((t) => Math.min(v, t));
            }}
            className="w-20 accent-blue-600"
          />
        </label>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        <svg viewBox="0 0 740 280" className="w-full min-w-[600px] h-[260px]">
          {/* Paths */}
          <path d="M 118 140 L 210 140" fill="none" stroke="#334155" strokeWidth="2.2" />
          <path d="M 380 140 L 470 140" fill="none" stroke="#059669" strokeWidth="2.5" />
          {/* Rejected drop path */}
          <path
            d="M 295 215 L 295 256"
            fill="none"
            stroke={lastOutcome === '429' ? '#e11d48' : '#cbd5e1'}
            strokeWidth={lastOutcome === '429' ? 3 : 2}
            strokeDasharray="4 4"
          />

          {lastOutcome === 'ok' && (
            <circle key={`ok-${pulseId}`} r="6" fill="#059669">
              <animateMotion dur="0.55s" repeatCount="1" path="M 380 140 L 470 140" />
            </circle>
          )}
          {lastOutcome === '429' && (
            <circle key={`drop-${pulseId}`} r="6" fill="#e11d48">
              <animateMotion dur="0.45s" repeatCount="1" path="M 295 215 L 295 256" />
            </circle>
          )}

          {/* Traffic Source */}
          <g transform="translate(18, 102)">
            <rect width="100" height="76" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="50" y="34" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
              API Caller
            </text>
            <text x="50" y="54" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
              1 token / 1.1s
            </text>
          </g>

          {/* Token Bucket Visual */}
          <g transform="translate(210, 46)">
            <rect
              width="170"
              height="168"
              rx="12"
              fill="#ffffff"
              stroke={tokens === 0 ? '#e11d48' : '#0f172a'}
              strokeWidth="2"
            />
            <text x="85" y="24" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
              Token Bucket
            </text>
            <text x="85" y="42" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
              {tokens} / {capacity} tokens left
            </text>
            {/* Bucket inner slots */}
            <rect x="24" y="54" width="122" height="96" rx="8" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.2" />
            {Array.from({ length: capacity }).map((_, i) => {
              const col = i % 5;
              const row = Math.floor(i / 5);
              const filled = i < tokens;
              return (
                <circle
                  key={i}
                  cx={42 + col * 21}
                  cy={130 - row * 32}
                  r="8"
                  fill={filled ? '#10b981' : '#e2e8f0'}
                  stroke={filled ? '#047857' : '#cbd5e1'}
                  strokeWidth="1.2"
                />
              );
            })}
          </g>

          {/* 429 Counter */}
          <text x="315" y="254" className="fill-rose-600 text-[11px] font-mono font-semibold">
            HTTP 429 Rejected: {droppedCount}
          </text>

          {/* Kafka Queue + Consumer */}
          <g transform="translate(470, 56)">
            <rect width="248" height="164" rx="12" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
            <text x="16" y="26" className="fill-white text-[12px] font-semibold">
              Kafka Queue + Workers
            </text>
            <text
              x="232"
              y="26"
              textAnchor="end"
              className={`text-[10px] font-mono font-semibold ${
                queueDepth >= 8 ? 'fill-amber-400' : 'fill-emerald-400'
              }`}
            >
              LAG: {queueDepth} msgs
            </text>
            {/* Partition cells */}
            <text x="16" y="54" className="fill-slate-400 text-[10px] font-mono">
              Buffered Events (FIFO Log):
            </text>
            {Array.from({ length: 12 }).map((_, i) => (
              <rect
                key={i}
                x={16 + i * 18}
                y={66}
                width="14"
                height="28"
                rx="3"
                fill={i < queueDepth ? (queueDepth >= 8 ? '#f59e0b' : '#38bdf8') : '#1e293b'}
              />
            ))}
            <text x="16" y="122" className="fill-emerald-400 text-[10.5px] font-mono">
              200 OK Enqueued: {allowedCount}
            </text>
            <text x="16" y="144" className="fill-slate-400 text-[10px] font-mono">
              Worker Status: {slowConsumer ? 'BACKPRESSURE (SLOW)' : 'DRAINING SMOOTHLY'}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

// ============================================================================
// LAB 6: SOLID (OCP) & STRATEGY PATTERN VISUAL LAB (LLD)
// ============================================================================
function SolidStrategyVisualLab() {
  const [arch, setArch] = useState<'monolith' | 'strategy'>('monolith');
  const [evAdded, setEvAdded] = useState(false);
  const [callSeq, setCallSeq] = useState(0);
  const [feeOutput, setFeeOutput] = useState<string>('Click "+ Add EV Pricing Rule" to see which classes must be edited.');

  const addEvRule = () => {
    setEvAdded(true);
    setFeeOutput(
      arch === 'monolith'
        ? 'OCP VIOLATION: Had to open and edit core ParkingCheckout.ts (+1 else-if branch) → risk of breaking Car & Bike billing!'
        : 'OCP RESPECTED: Created brand-new EVPricingStrategy.ts implementing PricingStrategy. Core ParkingCheckout stayed 100% untouched!'
    );
  };

  const runDispatch = () => {
    setCallSeq((n) => n + 1);
    setFeeOutput(
      evAdded
        ? `calculateFee(EV, 3h) → $14.50 (includes fast-charger fee) via ${
            arch === 'monolith' ? 'hardcoded if/else branch' : 'polymorphic PricingStrategy.compute()'
          }.`
        : 'calculateFee(CAR, 3h) → $9.00. Add EV Pricing Rule to test extensibility.'
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setArch('monolith');
              setEvAdded(false);
              setFeeOutput('Viewing Brittle if/else Monolith — now try adding an EV Pricing Rule.');
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              arch === 'monolith'
                ? 'bg-rose-700 text-white border-rose-700'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Brittle if/else (Violates OCP)
          </button>
          <button
            onClick={() => {
              setArch('strategy');
              setEvAdded(false);
              setFeeOutput('Viewing Strategy Pattern (OCP) — now plug in a new EV Pricing Rule.');
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              arch === 'strategy'
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Strategy Pattern (SOLID OCP)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={addEvRule}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add EV Pricing Rule
          </button>
          <button
            onClick={runDispatch}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Run calculateFee()
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        {arch === 'monolith' ? (
          <svg viewBox="0 0 740 270" className="w-full min-w-[580px] h-[250px]">
            <path d="M 148 135 L 250 135" fill="none" stroke="#334155" strokeWidth="2.2" />
            {callSeq > 0 && (
              <circle key={`mono-${callSeq}`} r="6" fill="#2563eb">
                <animateMotion dur="0.5s" repeatCount="1" path="M 148 135 L 250 135" />
              </circle>
            )}
            {/* Caller */}
            <g transform="translate(24, 98)">
              <rect width="124" height="74" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="62" y="34" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
                ExitGate
              </text>
              <text x="62" y="54" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                calculateFee()
              </text>
            </g>

            {/* Giant Monolith Class */}
            <g transform="translate(250, 32)">
              <rect
                width="440"
                height="206"
                rx="12"
                fill={evAdded ? '#fff1f2' : '#ffffff'}
                stroke={evAdded ? '#e11d48' : '#94a3b8'}
                strokeWidth={evAdded ? 2.4 : 1.6}
              />
              <text x="18" y="28" className="fill-slate-900 text-[13px] font-semibold font-mono">
                class ParkingCheckout
              </text>
              <text
                x="422"
                y="28"
                textAnchor="end"
                className={`text-[10px] font-mono font-bold ${evAdded ? 'fill-rose-600' : 'fill-slate-500'}`}
              >
                {evAdded ? 'MODIFIED · REGRESSION RISK' : 'CORE CLASS'}
              </text>
              <line x1="0" y1="42" x2="440" y2="42" stroke="#e2e8f0" />
              <text x="18" y="68" className="fill-slate-700 text-[11px] font-mono">
                if (type === &quot;CAR&quot;) return hours * 3;
              </text>
              <text x="18" y="94" className="fill-slate-700 text-[11px] font-mono">
                else if (type === &quot;BIKE&quot;) return hours * 1.5;
              </text>
              <text x="18" y="120" className="fill-slate-700 text-[11px] font-mono">
                else if (type === &quot;WEEKEND&quot;) return hours * 5;
              </text>
              {evAdded ? (
                <g>
                  <rect x="12" y="134" width="416" height="30" rx="6" fill="#ffe4e6" stroke="#fda4af" />
                  <text x="18" y="153" className="fill-rose-800 text-[11px] font-mono font-semibold">
                    + else if (type === &quot;EV&quot;) return hours * 4 + chargerFee;
                  </text>
                  <text x="18" y="188" className="fill-rose-700 text-[10.5px] font-sans">
                    Every new vehicle type forces edits & full regression testing of checkout.
                  </text>
                </g>
              ) : (
                <text x="18" y="162" className="fill-slate-400 text-[10.5px] font-mono">
                  // Waiting for new pricing requirement...
                </text>
              )}
            </g>
          </svg>
        ) : (
          <svg viewBox="0 0 740 270" className="w-full min-w-[580px] h-[250px]">
            {/* Checkout -> Interface */}
            <path d="M 190 135 L 270 135" fill="none" stroke="#059669" strokeWidth="2.5" />
            {/* Interface -> Implementations */}
            <path d="M 445 115 C 485 115, 495 55, 535 55" fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="5 4" />
            <path d="M 445 135 L 535 135" fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="5 4" />
            {evAdded && (
              <path d="M 445 155 C 485 155, 495 215, 535 215" fill="none" stroke="#059669" strokeWidth="2.8" />
            )}

            {callSeq > 0 && (
              <circle key={`strat-${callSeq}`} r="6" fill="#059669">
                <animateMotion
                  dur="0.7s"
                  repeatCount="1"
                  path={
                    evAdded
                      ? 'M 190 135 L 445 135 C 485 155, 495 215, 535 215'
                      : 'M 190 135 L 445 135 C 485 115, 495 55, 535 55'
                  }
                />
              </circle>
            )}

            {/* Untouched Checkout */}
            <g transform="translate(20, 88)">
              <rect width="170" height="94" rx="10" fill="#ffffff" stroke="#059669" strokeWidth="2" />
              <text x="14" y="26" className="fill-slate-900 text-[12px] font-semibold font-mono">
                ParkingCheckout
              </text>
              <text x="14" y="48" className="fill-emerald-700 text-[10px] font-mono font-bold">
                UNTOUCHED · 0 EDITS
              </text>
              <text x="14" y="72" className="fill-slate-600 text-[10px] font-mono">
                strategy.compute(ticket)
              </text>
            </g>

            {/* Interface */}
            <g transform="translate(270, 92)">
              <rect width="175" height="86" rx="10" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
              <text x="87" y="26" textAnchor="middle" className="fill-sky-300 text-[10px] font-mono">
                «interface»
              </text>
              <text x="87" y="46" textAnchor="middle" className="fill-white text-[12px] font-semibold font-mono">
                PricingStrategy
              </text>
              <text x="87" y="68" textAnchor="middle" className="fill-emerald-400 text-[10px] font-mono">
                + compute(hours): number
              </text>
            </g>

            {/* Concrete Strategies */}
            <g transform="translate(535, 25)">
              <rect width="185" height="58" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="14" y="25" className="fill-slate-900 text-[11px] font-semibold font-mono">
                StandardRate
              </text>
              <text x="14" y="44" className="fill-slate-500 text-[10px] font-mono">
                hours * $3.00
              </text>
            </g>
            <g transform="translate(535, 106)">
              <rect width="185" height="58" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="14" y="25" className="fill-slate-900 text-[11px] font-semibold font-mono">
                WeekendSurge
              </text>
              <text x="14" y="44" className="fill-slate-500 text-[10px] font-mono">
                hours * $5.00
              </text>
            </g>
            {evAdded && (
              <g transform="translate(535, 186)">
                <rect width="185" height="60" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
                <text x="14" y="24" className="fill-emerald-900 text-[11px] font-bold font-mono">
                  EVChargingRate (NEW)
                </text>
                <text x="14" y="44" className="fill-emerald-700 text-[10px] font-mono">
                  hours * $4 + kWh fee
                </text>
              </g>
            )}
          </svg>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800">
        {feeOutput}
      </div>
    </div>
  );
}

// ============================================================================
// LAB 7: STATE MACHINE VISUAL LAB — VENDING MACHINE (LLD)
// ============================================================================
type MachineState = 'IDLE' | 'HAS_MONEY' | 'DISPENSING' | 'OUT_OF_STOCK';

function StateMachineVisualLab() {
  const [state, setState] = useState<MachineState>('IDLE');
  const [balance, setBalance] = useState(0);
  const [stock, setStock] = useState(2);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string }>({
    type: 'ok',
    text: 'Machine is IDLE. Insert $2 total, select Cola, and dispense — or try an illegal action!',
  });

  const handleInsert = () => {
    if (state === 'OUT_OF_STOCK') {
      setMessage({ type: 'err', text: 'BLOCKED in OutOfStockState: Cannot accept coins when inventory is 0.' });
      return;
    }
    if (state === 'DISPENSING') {
      setMessage({ type: 'err', text: 'BLOCKED in DispensingState: Wait for current item to finish dispensing.' });
      return;
    }
    const nextBal = balance + 1;
    setBalance(nextBal);
    setState('HAS_MONEY');
    setMessage({ type: 'ok', text: `Transition IDLE/HAS_MONEY → HAS_MONEY. Balance is now $${nextBal}. (Cola costs $2)` });
  };

  const handleSelect = () => {
    if (state !== 'HAS_MONEY') {
      setMessage({ type: 'err', text: `BLOCKED in ${state}: Must be in HAS_MONEY state to select an item.` });
      return;
    }
    if (balance < 2) {
      setMessage({ type: 'err', text: `INSUFFICIENT FUNDS: Balance is $${balance}, need $2 for Cola.` });
      return;
    }
    setState('DISPENSING');
    setMessage({ type: 'ok', text: 'Transition HAS_MONEY → DISPENSING. Motor unlocked — click Dispense Item!' });
  };

  const handleDispense = () => {
    if (state !== 'DISPENSING') {
      setMessage({ type: 'err', text: `BLOCKED in ${state}: Illegal direct dispense! Must insert money and select item first.` });
      return;
    }
    const nextStock = stock - 1;
    const change = balance - 2;
    setStock(nextStock);
    setBalance(0);
    setState(nextStock === 0 ? 'OUT_OF_STOCK' : 'IDLE');
    setMessage({
      type: 'ok',
      text:
        nextStock === 0
          ? `Dispensed Cola (change $${change}). Stock hit 0 → transitioned to OUT_OF_STOCK!`
          : `Dispensed Cola (change $${change}). Stock remaining: ${nextStock} → returned to IDLE.`,
    });
  };

  const handleCancel = () => {
    if (state !== 'HAS_MONEY') {
      setMessage({ type: 'err', text: `BLOCKED in ${state}: No refundable session active.` });
      return;
    }
    const refunded = balance;
    setBalance(0);
    setState('IDLE');
    setMessage({ type: 'ok', text: `Refunded $${refunded} → transitioned HAS_MONEY → IDLE.` });
  };

  const handleRestock = () => {
    setStock((s) => s + 2);
    if (state === 'OUT_OF_STOCK') setState('IDLE');
    setMessage({ type: 'ok', text: 'Restocked +2 Colas → transitioned OUT_OF_STOCK → IDLE.' });
  };

  const nodeStyle = (id: MachineState) =>
    state === id
      ? { fill: '#0f172a', stroke: '#2563eb', text: '#ffffff', sub: '#38bdf8' }
      : { fill: '#ffffff', stroke: '#cbd5e1', text: '#0f172a', sub: '#64748b' };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleInsert}
            className="px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            1. Insert $1
          </button>
          <button
            onClick={handleSelect}
            className="px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
          >
            2. Select Cola ($2)
          </button>
          <button
            onClick={handleDispense}
            className="px-3 py-1.5 text-xs font-semibold rounded-md bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
          >
            3. Dispense Item
          </button>
          <button
            onClick={handleCancel}
            className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel / Refund
          </button>
          <button
            onClick={handleRestock}
            className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Restock (+2)
          </button>
        </div>

        <div className="text-xs font-mono text-slate-700 tabular-nums">
          Balance: <strong>${balance}</strong> · Stock: <strong>{stock}</strong>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        <svg viewBox="0 0 740 250" className="w-full min-w-[580px] h-[230px]">
          {/* Edges */}
          {/* IDLE -> HAS_MONEY */}
          <path d="M 162 88 L 268 88" fill="none" stroke="#2563eb" strokeWidth="2.2" />
          <text x="215" y="78" textAnchor="middle" className="fill-blue-700 text-[9.5px] font-mono">
            insertCoin()
          </text>
          {/* HAS_MONEY -> IDLE cancel */}
          <path d="M 268 110 C 230 132, 200 132, 162 110" fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3" />
          <text x="215" y="138" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
            cancel()
          </text>
          {/* HAS_MONEY -> DISPENSING */}
          <path d="M 418 98 L 535 98" fill="none" stroke="#059669" strokeWidth="2.2" />
          <text x="476" y="88" textAnchor="middle" className="fill-emerald-700 text-[9.5px] font-mono">
            selectItem()
          </text>
          {/* DISPENSING -> IDLE */}
          <path d="M 605 60 C 560 12, 160 12, 95 60" fill="none" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
          <text x="350" y="22" textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono">
            dispense() [stock &gt; 0]
          </text>
          {/* DISPENSING -> OUT_OF_STOCK */}
          <path d="M 610 138 L 610 172" fill="none" stroke="#d97706" strokeWidth="2" />
          <text x="622" y="160" className="fill-amber-700 text-[9px] font-mono">
            stock == 0
          </text>
          {/* OUT_OF_STOCK -> IDLE */}
          <path d="M 535 204 L 95 204 L 95 138" fill="none" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
          <text x="315" y="196" textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono">
            restock()
          </text>

          {/* Nodes */}
          {([
            { id: 'IDLE', x: 22, y: 60, sub: 'Ready for coins' },
            { id: 'HAS_MONEY', x: 268, y: 60, sub: `Balance $${balance}` },
            { id: 'DISPENSING', x: 535, y: 60, sub: 'Motor active' },
            { id: 'OUT_OF_STOCK', x: 535, y: 172, sub: 'Inventory 0' },
          ] as { id: MachineState; x: number; y: number; sub: string }[]).map((n) => {
            const st = nodeStyle(n.id);
            const active = state === n.id;
            return (
              <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
                <rect
                  width="150"
                  height="72"
                  rx="10"
                  fill={st.fill}
                  stroke={st.stroke}
                  strokeWidth={active ? 2.6 : 1.5}
                />
                <text x="75" y="29" textAnchor="middle" fill={st.text} className="text-[11.5px] font-mono font-bold">
                  {n.id}
                </text>
                <text x="75" y="50" textAnchor="middle" fill={st.sub} className="text-[10px] font-mono">
                  {active ? 'ACTIVE STATE' : n.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div
        className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
          message.type === 'ok'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}
      >
        {message.type === 'ok' ? (
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
        ) : (
          <XCircle className="w-4 h-4 shrink-0 text-rose-600" />
        )}
        <span>{message.text}</span>
      </div>
    </div>
  );
}

// ============================================================================
// LAB 8: CONCURRENCY & DEADLOCK VISUAL LAB — BOOKMYSHOW SEATS (LLD)
// ============================================================================
function ConcurrencyDeadlockVisualLab() {
  const [sortedOrder, setSortedOrder] = useState(false);
  const [tick, setTick] = useState(0); // 0..3

  const stepForward = () => {
    setTick((t) => (t >= 3 ? 0 : t + 1));
  };

  const reset = () => setTick(0);

  // Derive visual lock state per tick
  const isDeadlocked = !sortedOrder && tick >= 2;
  const seatA5Holder =
    tick === 0 ? null : !sortedOrder ? 'Thread A' : tick <= 2 ? 'Thread A' : 'Released (Booked)';
  const seatA6Holder =
    tick === 0
      ? null
      : !sortedOrder
        ? 'Thread B'
        : tick === 1
          ? null
          : tick === 2
            ? 'Thread A'
            : 'Released (Booked)';

  const statusSummary = (() => {
    if (tick === 0) {
      return sortedOrder
        ? 'Canonical Sorted Order [A5 → A6]: Both threads request Seat A5 first. Click "Step Tick" to watch safe execution.'
        : 'Unsorted Lock Order: Thread A wants [A5 → A6] while Thread B wants [A6 → A5]. Click "Step Tick" to witness deadlock!';
    }
    if (!sortedOrder) {
      if (tick === 1) {
        return 'TICK 1: Thread A acquired Lock(A5). Simultaneously, Thread B acquired Lock(A6).';
      }
      return 'TICK 2 — DEADLOCK! Thread A waits forever for Lock(A6) held by B, while Thread B waits forever for Lock(A5) held by A.';
    } else {
      if (tick === 1) {
        return 'TICK 1: Thread A acquires Lock(A5). Thread B also requests Lock(A5) first and cleanly WAITS (never grabs A6!).';
      }
      if (tick === 2) {
        return 'TICK 2: Thread A acquires Lock(A6), holds both seats exclusively, and commits Alice’s booking!';
      }
      return 'TICK 3 — SAFE COMPLETION: Thread A releases both locks. Thread B acquires Lock(A5), sees seat already booked, and returns gracefully — ZERO DEADLOCK!';
    }
  })();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => {
              setSortedOrder(false);
              setTick(0);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              !sortedOrder
                ? 'bg-rose-700 text-white border-rose-700'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Unsorted Locks (Deadlock Bug)
          </button>
          <button
            onClick={() => {
              setSortedOrder(true);
              setTick(0);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              sortedOrder
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Canonical Sorted Order (Fix)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={stepForward}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            {tick >= 3 ? 'Restart Trace' : `Step Tick (${tick}/3)`}
          </button>
          <button
            onClick={reset}
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        <svg viewBox="0 0 740 275" className="w-full min-w-[580px] h-[250px]">
          {/* Arrows */}
          {/* Thread A holds A5 */}
          {tick >= 1 && (
            <path
              d="M 185 110 L 185 178"
              fill="none"
              stroke={tick === 3 && sortedOrder ? '#94a3b8' : '#2563eb'}
              strokeWidth="2.8"
            />
          )}

          {/* Unsorted: Thread B holds A6 */}
          {!sortedOrder && tick >= 1 && (
            <path d="M 555 110 L 555 178" fill="none" stroke="#7c3aed" strokeWidth="2.8" />
          )}

          {/* Unsorted Tick 2+: Cross WAIT arrows (Deadlock X) */}
          {isDeadlocked && (
            <>
              <path d="M 245 108 L 495 182" fill="none" stroke="#e11d48" strokeWidth="3" strokeDasharray="6 4" />
              <path d="M 495 108 L 245 182" fill="none" stroke="#e11d48" strokeWidth="3" strokeDasharray="6 4" />
              <rect x="290" y="128" width="160" height="28" rx="6" fill="#e11d48" />
              <text x="370" y="146" textAnchor="middle" className="fill-white text-[11px] font-mono font-bold">
                CIRCULAR DEADLOCK
              </text>
            </>
          )}

          {/* Sorted Tick 1+: Thread B waits on A5 */}
          {sortedOrder && tick >= 1 && tick <= 2 && (
            <>
              <path d="M 480 96 L 260 185" fill="none" stroke="#d97706" strokeWidth="2.4" strokeDasharray="5 4" />
              <text x="375" y="132" textAnchor="middle" className="fill-amber-700 text-[10px] font-mono font-semibold">
                Thread B waits on A5
              </text>
            </>
          )}

          {/* Sorted Tick 2: Thread A acquires A6 */}
          {sortedOrder && tick === 2 && (
            <path d="M 255 105 L 490 182" fill="none" stroke="#059669" strokeWidth="2.8" />
          )}

          {/* Thread A */}
          <g transform="translate(80, 26)">
            <rect
              width="210"
              height="82"
              rx="10"
              fill="#0f172a"
              stroke={isDeadlocked ? '#e11d48' : '#2563eb'}
              strokeWidth="2"
            />
            <text x="16" y="26" className="fill-white text-[12px] font-semibold">
              Thread A (Alice)
            </text>
            <text x="16" y="48" className="fill-sky-300 text-[10.5px] font-mono">
              Order: Lock(A5) → Lock(A6)
            </text>
            <text
              x="16"
              y="68"
              className={`text-[10px] font-mono font-semibold ${
                isDeadlocked ? 'fill-rose-400' : 'fill-emerald-400'
              }`}
            >
              {tick === 0
                ? 'READY'
                : isDeadlocked
                  ? 'BLOCKED ON A6'
                  : sortedOrder && tick >= 2
                    ? 'BOOKING CONFIRMED'
                    : 'HOLDS A5'}
            </text>
          </g>

          {/* Thread B */}
          <g transform="translate(450, 26)">
            <rect
              width="210"
              height="82"
              rx="10"
              fill="#0f172a"
              stroke={isDeadlocked ? '#e11d48' : '#7c3aed'}
              strokeWidth="2"
            />
            <text x="16" y="26" className="fill-white text-[12px] font-semibold">
              Thread B (Bob)
            </text>
            <text x="16" y="48" className="fill-sky-300 text-[10.5px] font-mono">
              Order: {sortedOrder ? 'Lock(A5) → Lock(A6)' : 'Lock(A6) → Lock(A5)'}
            </text>
            <text
              x="16"
              y="68"
              className={`text-[10px] font-mono font-semibold ${
                isDeadlocked ? 'fill-rose-400' : sortedOrder && tick === 3 ? 'fill-emerald-400' : 'fill-amber-300'
              }`}
            >
              {tick === 0
                ? 'READY'
                : isDeadlocked
                  ? 'BLOCKED ON A5'
                  : sortedOrder
                    ? tick === 3
                      ? 'EXITED CLEANLY (NO DEADLOCK)'
                      : 'QUEUED ON A5'
                    : 'HOLDS A6'}
            </text>
          </g>

          {/* Seat A5 Lock */}
          <g transform="translate(80, 178)">
            <rect width="210" height="72" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" />
            <text x="16" y="28" className="fill-slate-900 text-[12px] font-semibold font-mono">
              Mutex: Seat A5
            </text>
            <text x="16" y="50" className="fill-slate-600 text-[10.5px] font-mono">
              Owner: {seatA5Holder ?? 'UNLOCKED'}
            </text>
          </g>

          {/* Seat A6 Lock */}
          <g transform="translate(450, 178)">
            <rect width="210" height="72" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" />
            <text x="16" y="28" className="fill-slate-900 text-[12px] font-semibold font-mono">
              Mutex: Seat A6
            </text>
            <text x="16" y="50" className="fill-slate-600 text-[10.5px] font-mono">
              Owner: {seatA6Holder ?? 'UNLOCKED'}
            </text>
          </g>
        </svg>
      </div>

      <div
        className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
          isDeadlocked
            ? 'bg-rose-50 border-rose-200 text-rose-800'
            : sortedOrder && tick >= 2
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        {isDeadlocked ? (
          <Lock className="w-4 h-4 shrink-0 text-rose-600" />
        ) : (
          <Unlock className="w-4 h-4 shrink-0 text-emerald-600" />
        )}
        <span>{statusSummary}</span>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN VISUAL FUNDAMENTALS LAB SHELL
// ============================================================================
interface VisualFundamentalsLabProps {
  onJumpToSimulator?: () => void;
  lockedTrack?: 'hld' | 'lld';
  onMasteredChange?: (count: number) => void;
}

const MASTERED_STORAGE_KEY = 'sf-visual-mastered-v1';
const NOTES_STORAGE_KEY = 'sf-visual-study-notes-v1';

export const VisualFundamentalsLab: React.FC<VisualFundamentalsLabProps> = ({
  onJumpToSimulator,
  lockedTrack,
  onMasteredChange,
}) => {
  const [trackFilter, setTrackFilter] = useState<TrackFilter>(lockedTrack ?? 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLabId, setActiveLabId] = useState<LabId>(
    lockedTrack === 'lld' ? 'solid-strategy' : 'scaling-storage'
  );
  const [selectedQuizChoice, setSelectedQuizChoice] = useState<number | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [notesCopied, setNotesCopied] = useState(false);
  const [notesByLab, setNotesByLab] = useState<Record<string, string>>(() => {
    try {
      const saved = window.localStorage.getItem(NOTES_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });
  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(MASTERED_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notesByLab));
    } catch {
      // ignore storage quota issues
    }
  }, [notesByLab]);

  useEffect(() => {
    if (lockedTrack) {
      setTrackFilter(lockedTrack);
      const targetLabs = VISUAL_LABS.filter(
        (l) => l.track === (lockedTrack === 'hld' ? 'HLD' : 'LLD')
      );
      if (targetLabs.length > 0 && !targetLabs.some((l) => l.id === activeLabId)) {
        setActiveLabId(targetLabs[0].id);
        setSelectedQuizChoice(null);
      }
    }
  }, [lockedTrack, activeLabId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MASTERED_STORAGE_KEY, JSON.stringify(masteredIds));
    } catch {
      // ignore storage quota issues
    }
    onMasteredChange?.(masteredIds.length);
  }, [masteredIds, onMasteredChange]);

  const markMastered = (id: string) => {
    setMasteredIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const selectLab = (id: LabId) => {
    setActiveLabId(id);
    setSelectedQuizChoice(null);
  };

  const trackScopedLabs = useMemo(() => {
    const effectiveTrack = lockedTrack ?? trackFilter;
    return effectiveTrack === 'hld'
      ? VISUAL_LABS.filter((l) => l.track === 'HLD')
      : effectiveTrack === 'lld'
        ? VISUAL_LABS.filter((l) => l.track === 'LLD')
        : VISUAL_LABS;
  }, [lockedTrack, trackFilter]);

  const visibleLabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return trackScopedLabs;
    return trackScopedLabs.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.subtitle.toLowerCase().includes(q) ||
        l.realWorldExamples.toLowerCase().includes(q)
    );
  }, [trackScopedLabs, searchQuery]);

  const scopedMasteredCount = useMemo(
    () => trackScopedLabs.filter((l) => masteredIds.includes(l.id)).length,
    [trackScopedLabs, masteredIds]
  );

  const groupedChapters = useMemo(() => {
    return LEARNING_CHAPTERS.map((chapter) => ({
      chapter,
      labs: visibleLabs.filter(
        (lab) => (VISUAL_LAB_QUIZZES[lab.id]?.chapter ?? 'distributed-systems') === chapter.id
      ),
    })).filter((g) => g.labs.length > 0);
  }, [visibleLabs]);

  const orderedVisibleLabs = useMemo(
    () => groupedChapters.flatMap((g) => g.labs),
    [groupedChapters]
  );

  const activeLab = useMemo(
    () =>
      trackScopedLabs.find((l) => l.id === activeLabId) ??
      trackScopedLabs[0] ??
      VISUAL_LABS[0],
    [activeLabId, trackScopedLabs]
  );

  const activeQuiz = VISUAL_LAB_QUIZZES[activeLab.id];

  const nextLab = useMemo(() => {
    const idx = orderedVisibleLabs.findIndex((l) => l.id === activeLab.id);
    if (idx === -1 || idx + 1 >= orderedVisibleLabs.length) return null;
    return orderedVisibleLabs[idx + 1];
  }, [orderedVisibleLabs, activeLab.id]);

  const handleTrackSwitch = (next: TrackFilter) => {
    setTrackFilter(next);
    const filtered =
      next === 'hld'
        ? VISUAL_LABS.filter((l) => l.track === 'HLD')
        : next === 'lld'
          ? VISUAL_LABS.filter((l) => l.track === 'LLD')
          : VISUAL_LABS;
    if (!filtered.some((l) => l.id === activeLabId)) {
      selectLab(filtered[0].id);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-blue-700">
            {lockedTrack === 'hld'
              ? `HLD Visual Curriculum · 5 Chapters (incl. GenAI & LLM) · ${trackScopedLabs.length} Interactive Labs · Mastered ${scopedMasteredCount}/${trackScopedLabs.length}`
              : lockedTrack === 'lld'
                ? `LLD Visual Pattern Studio · ${trackScopedLabs.length} Interactive OOP & Concurrency Labs · Mastered ${scopedMasteredCount}/${trackScopedLabs.length}`
                : `Structured Zero-to-Hero Learning Path · 25 HLD + 6 LLD Interactive Labs · Mastered ${masteredIds.length}/${VISUAL_LABS.length}`}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {lockedTrack === 'hld'
              ? 'Watch Distributed Systems Internals Run Live'
              : lockedTrack === 'lld'
                ? 'Visualize Design Patterns, Locks & Data Structures'
                : 'See System Design Fundamentals Work Live'}
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl">
            {lockedTrack === 'hld'
              ? 'Manipulate traffic spikes, replication lag, Raft leaders, cache stampedes, and ACID locks directly—each lab pairs live controls with guided experiments, trade-off tables, and a mastery quiz.'
              : lockedTrack === 'lld'
                ? 'See how SOLID Strategy refactors, State Machines, canonical lock ordering, Observer Pub/Sub, Builders, and O(1) LRU caches work step-by-step before writing a single class.'
                : '31 interactive visual playgrounds organized into 6 chapters — each paired with plain-English explanations, guided experiments, trade-off tables, personal study notes, and a quick comprehension check.'}
          </p>
        </div>

        {!lockedTrack && (
          <div className="flex flex-wrap items-center gap-2">
            {([
              ['all', 'All Labs (31)'],
              ['hld', 'HLD Basics (25)'],
              ['lld', 'LLD Basics (6)'],
            ] as [TrackFilter, string][]).map(([id, label]) => (
              <button
                key={id}
                onClick={() => handleTrackSwitch(id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  trackFilter === id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Grid: Structured Chapter Selector Rail + Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Selector Rail grouped by Learning Path Chapters */}
        <aside className="lg:col-span-4 space-y-3 lg:sticky lg:top-20">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lockedTrack === 'lld'
                  ? 'Search LLD labs (SOLID, State, Deadlock, LRU...)'
                  : lockedTrack === 'hld'
                    ? 'Search 25 HLD labs (p99, ACID, Raft, RAG, LLM...)'
                    : 'Search 31 fundamentals (p99, ACID, Raft, RAG, LLM...)'
              }
              className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-4 lg:max-h-[760px] lg:overflow-y-auto lg:pr-1">
            {groupedChapters.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-center space-y-2">
                <p className="text-xs text-slate-500">
                  No fundamentals match &ldquo;{searchQuery}&rdquo;.
                </p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  Clear search
                </button>
              </div>
            ) : (
              groupedChapters.map(({ chapter, labs }) => {
                const doneInChapter = labs.filter((l) => masteredIds.includes(l.id)).length;
                return (
                  <div key={chapter.id} className="space-y-1.5">
                    <div className="flex items-center justify-between px-1">
                      <div className="text-[11px] font-semibold text-slate-700">
                        <span className="font-mono text-blue-700 mr-1.5">{chapter.order}.</span>
                        {chapter.title}
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                        {doneInChapter}/{labs.length}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {labs.map((lab) => {
                        const isSelected = lab.id === activeLab.id;
                        const isMastered = masteredIds.includes(lab.id);
                        return (
                          <button
                            key={lab.id}
                            onClick={() => selectLab(lab.id)}
                            className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                                : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px] font-mono mb-0.5">
                              <span className={isSelected ? 'text-sky-300' : 'text-blue-700'}>
                                {lab.code} · {lab.track}
                              </span>
                              <span className="flex items-center gap-1">
                                {isMastered && (
                                  <CheckCircle2
                                    className={`w-3.5 h-3.5 ${
                                      isSelected ? 'text-emerald-400' : 'text-emerald-600'
                                    }`}
                                  />
                                )}
                                {isSelected && <span className="text-emerald-400">ACTIVE</span>}
                              </span>
                            </div>
                            <div className="font-display font-semibold text-sm leading-snug">
                              {lab.title}
                            </div>
                            <p
                              className={`text-xs mt-0.5 line-clamp-1 ${
                                isSelected ? 'text-slate-300' : 'text-slate-500'
                              }`}
                            >
                              {lab.subtitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Interactive Visual Stage */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-blue-700">
                  {activeLab.code} · Interactive {activeLab.track} Simulation
                  {masteredIds.includes(activeLab.id) ? ' · Mastered' : ''}
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                  {activeLab.title}
                </h2>
                <p className="text-sm text-slate-600 mt-1">{activeLab.subtitle}</p>
              </div>
              {onJumpToSimulator && (
                <button
                  onClick={onJumpToSimulator}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Practice on Full Canvas
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {activeLab.id === 'load-balancer' && <LoadBalancerVisualLab />}
            {activeLab.id === 'caching' && <CachingVisualLab />}
            {activeLab.id === 'consistent-hashing' && <ConsistentHashingVisualLab />}
            {activeLab.id === 'replication-sharding' && <ReplicationShardingVisualLab />}
            {activeLab.id === 'rate-limiter' && <RateLimiterQueueVisualLab />}
            {activeLab.id === 'cdn-dns' && <CdnDnsVisualLab />}
            {activeLab.id === 'cap-theorem' && <CapTheoremVisualLab />}
            {activeLab.id === 'db-indexing' && <DbIndexingVisualLab />}
            {activeLab.id === 'circuit-breaker' && <CircuitBreakerVisualLab />}
            {activeLab.id === 'realtime-protocols' && <RealtimeProtocolsVisualLab />}
            {activeLab.id === 'sql-vs-nosql' && <SqlVsNosqlVisualLab />}
            {activeLab.id === 'saga-outbox' && <SagaOutboxVisualLab />}
            {activeLab.id === 'api-gateway-auth' && <ApiGatewayAuthVisualLab />}
            {activeLab.id === 'idempotency' && <IdempotencyVisualLab />}
            {activeLab.id === 'raft-consensus' && <RaftConsensusVisualLab />}
            {activeLab.id === 'snowflake-bloom' && <SnowflakeBloomVisualLab />}
            {activeLab.id === 'microservices-grpc' && <MicroservicesGrpcVisualLab />}
            {activeLab.id === 'scaling-storage' && <ScalingStorageVisualLab />}
            {activeLab.id === 'latency-throughput' && <LatencyThroughputVisualLab />}
            {activeLab.id === 'availability-nines' && <AvailabilityNinesVisualLab />}
            {activeLab.id === 'acid-isolation' && <AcidIsolationVisualLab />}
            {activeLab.id === 'capacity-estimation' && <CapacityEstimationVisualLab />}
            {activeLab.id === 'api-pagination' && <ApiPaginationVisualLab />}
            {activeLab.id === 'rag-vector-search' && <RagVectorSearchVisualLab />}
            {activeLab.id === 'llm-inference-cache' && <LlmInferenceCacheVisualLab />}
            {activeLab.id === 'solid-strategy' && <SolidStrategyVisualLab />}
            {activeLab.id === 'state-machine' && <StateMachineVisualLab />}
            {activeLab.id === 'concurrency-deadlock' && <ConcurrencyDeadlockVisualLab />}
            {activeLab.id === 'observer-pattern' && <ObserverPatternVisualLab />}
            {activeLab.id === 'factory-builder' && <FactoryBuilderVisualLab />}
            {activeLab.id === 'lru-cache' && <LruCacheVisualLab />}
          </div>

          {/* Structured Concept Explanation & Guided Experiments */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-700" />
                <h3 className="font-display text-base font-bold text-slate-900">
                  Concept Explanation &amp; Guided Experiments
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                {activeLab.realWorldExamples}
              </span>
            </div>

            {/* Plain-English What It Is */}
            <div className="space-y-1.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Why It Matters
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{activeLab.whatItIs}</p>
            </div>

            {/* 2-Column Breakdown: How It Works + Try This in the Simulation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                <div className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-700" />
                  How It Works Under the Hood
                </div>
                <ol className="space-y-2 text-xs text-slate-700 leading-relaxed">
                  {activeLab.howItWorks.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono text-[11px] font-semibold text-blue-700 shrink-0 mt-0.5">
                        0{idx + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-slate-200 bg-blue-50/40 p-4 space-y-2.5">
                <div className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-blue-700" />
                  Try These 3 Experiments Above
                </div>
                <ol className="space-y-2 text-xs text-slate-700 leading-relaxed">
                  {activeLab.tryThis.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono text-[11px] font-semibold text-emerald-700 shrink-0 mt-0.5">
                        #{idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Trade-Off & Strategy Comparison Table */}
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Key Trade-Offs &amp; When to Use Each
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                      <th className="py-2.5 px-3.5 w-1/4">Approach</th>
                      <th className="py-2.5 px-3.5 w-1/3">Mechanism</th>
                      <th className="py-2.5 px-3.5">Best Used For &amp; Watch-Out</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {activeLab.comparisons.map((row) => (
                      <tr key={row.option} className="align-top">
                        <td className="py-2.5 px-3.5 font-semibold text-slate-900">{row.option}</td>
                        <td className="py-2.5 px-3.5 text-slate-600 leading-relaxed">{row.mechanism}</td>
                        <td className="py-2.5 px-3.5 text-slate-700 leading-relaxed">{row.whenToUse}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Concise Senior Takeaway */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-700 leading-relaxed">
                <span className="font-semibold text-slate-900">Senior Interview Takeaway: </span>
                {activeLab.interviewTakeaway}
              </div>
            </div>

            {/* Built-In Comprehension Quiz + Lesson Progression */}
            {activeQuiz && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-700" />
                    Quick Comprehension Check
                  </div>
                  {masteredIds.includes(activeLab.id) && (
                    <span className="text-[11px] font-mono font-semibold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Completed
                    </span>
                  )}
                </div>

                <p className="text-sm font-medium text-slate-800 leading-snug">
                  {activeQuiz.question}
                </p>

                <div className="space-y-2">
                  {activeQuiz.options.map((opt, idx) => {
                    const isPicked = selectedQuizChoice === idx;
                    const isCorrect = idx === activeQuiz.correctIndex;
                    const answered = selectedQuizChoice !== null;

                    let style = 'border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-slate-100';
                    if (answered) {
                      if (isCorrect) {
                        style = 'border-emerald-400 bg-emerald-50 text-emerald-950 font-medium';
                      } else if (isPicked && !isCorrect) {
                        style = 'border-rose-400 bg-rose-50 text-rose-950';
                      } else {
                        style = 'border-slate-200 bg-white text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedQuizChoice(idx);
                          if (idx === activeQuiz.correctIndex) {
                            markMastered(activeLab.id);
                          }
                        }}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs leading-relaxed transition-colors cursor-pointer flex items-start gap-2.5 ${style}`}
                      >
                        <span className="font-mono font-semibold shrink-0 mt-0.5">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedQuizChoice !== null && (
                  <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-slate-700 leading-relaxed flex-1">
                      <strong
                        className={
                          selectedQuizChoice === activeQuiz.correctIndex
                            ? 'text-emerald-700'
                            : 'text-rose-700'
                        }
                      >
                        {selectedQuizChoice === activeQuiz.correctIndex
                          ? 'Correct — '
                          : 'Not quite — '}
                      </strong>
                      {activeQuiz.explanation}
                    </div>

                    {nextLab && (
                      <button
                        type="button"
                        onClick={() => selectLab(nextLab.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Next: {nextLab.code}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
            {/* Built-In Personal Study Notes Pad (Persisted Per Lab + Markdown Export) */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setNotesOpen((v) => !v)}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-slate-900 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-blue-700" />
                  <span>Personal Study Notes ({activeLab.code})</span>
                  {notesByLab[activeLab.id]?.trim() && (
                    <span className="font-mono text-[11px] text-emerald-700">· Saved</span>
                  )}
                </button>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const entries = VISUAL_LABS.filter((l) => notesByLab[l.id]?.trim()).map(
                        (l) => `## ${l.code}: ${l.title}\n${notesByLab[l.id].trim()}\n`
                      );
                      const md =
                        entries.length > 0
                          ? `# SystemForge Study Notes\n\n${entries.join('\n')}`
                          : `# ${activeLab.code}: ${activeLab.title}\n\n(No notes saved yet)`;
                      try {
                        navigator.clipboard?.writeText(md);
                        setNotesCopied(true);
                        window.setTimeout(() => setNotesCopied(false), 1800);
                      } catch {
                        // ignore clipboard errors
                      }
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    {notesCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copied Markdown
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy All Notes (.md)
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotesOpen((v) => !v)}
                    className="text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                  >
                    {notesOpen ? 'Hide Pad' : 'Take Notes'}
                  </button>
                </div>
              </div>

              {notesOpen && (
                <div className="space-y-2">
                  <textarea
                    rows={4}
                    value={notesByLab[activeLab.id] ?? ''}
                    onChange={(e) =>
                      setNotesByLab((prev) => ({ ...prev, [activeLab.id]: e.target.value }))
                    }
                    placeholder={`Jot down interview takeaways, numbers, or trade-offs for ${activeLab.title}... (auto-saved in browser)`}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 leading-relaxed"
                  />
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Auto-saved locally per lab — no external doc app needed.</span>
                    <span className="font-mono tabular-nums">
                      {Object.values(notesByLab).filter((v) => v.trim().length > 0).length} lab
                      {Object.values(notesByLab).filter((v) => v.trim().length > 0).length === 1
                        ? ''
                        : 's'}{' '}
                      annotated
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
