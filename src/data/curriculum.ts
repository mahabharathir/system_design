export interface FrameworkStage {
  id: string;
  number: string;
  title: string;
  window: string;
  objective: string;
  midLevelHabit: string;
  seniorApproach: string;
  clarifyingQuestions: string[];
  artifacts: { label: string; detail: string }[];
  codeArtifactTitle: string;
  codeArtifact: string;
}

export interface TradeOffRow {
  option: string;
  bestFor: string;
  strengths: string;
  failureMode: string;
  realExample: string;
}

export interface InterviewProbe {
  question: string;
  seniorAnswer: string;
}

export interface PillarTopic {
  id: string;
  category: 'storage' | 'caching' | 'realtime' | 'resilience';
  categoryLabel: string;
  title: string;
  readTime: string;
  summary: string;
  mentalModel: string;
  tradeOffMatrix: TradeOffRow[];
  probes: InterviewProbe[];
}

export interface CaseStudy {
  id: string;
  title: string;
  subtitle: string;
  difficulty: string;
  interviewFocus: string;
  image?: string;
  imageAlt: string;
  functionalRequirements: string[];
  nonFunctionalTargets: { metric: string; target: string; rationale: string }[];
  schemaTitle: string;
  schemaSnippet: string;
  apiContracts: { method: string; path: string; purpose: string }[];
  architectureSteps: { step: string; detail: string }[];
  deepDiveProbes: InterviewProbe[];
}

export interface LatencyReference {
  operation: string;
  latency: string;
  microseconds: number;
  implication: string;
}

export interface ChecklistItem {
  id: string;
  domain: 'HLD Fundamentals' | 'HLD Practice' | 'LLD Fundamentals' | 'LLD Practice';
  title: string;
  detail: string;
}

export const HERO_IMAGE_PATH = '/src/assets/images/hero_system_architecture_1797222624183.jpg';

export const FRAMEWORK_STAGES: FrameworkStage[] = [
  {
    id: 'clarify',
    number: '01',
    title: 'Clarify Scope & Constraints',
    window: 'Minutes 00–07',
    objective: 'Shrink an ambiguous product prompt into an explicit engineering boundary before drawing a single box.',
    midLevelHabit:
      'Jumps directly into naming technologies ("We will use Kafka and MongoDB") without defining consistency requirements, user scale, or out-of-scope features.',
    seniorApproach:
      'Drives alignment on the 3 core user journeys, identifies the single hardest constraint (latency, strong consistency, or write throughput), and explicitly defers secondary features.',
    clarifyingQuestions: [
      'Which workflows require strong consistency (e.g., billing, permissions) vs. eventual consistency (e.g., view counts, search index)?',
      'What is the read-to-write ratio, and do we expect extreme hot keys or bursty celebrity traffic?',
      'Are we designing for global multi-region active-active writes, or single-region primary with edge read caching?',
      'What is our p99 latency budget and acceptable RPO/RTO during a regional failover?',
    ],
    artifacts: [
      { label: 'Core Functional Scope', detail: '3 primary user actions in scope; explicit list of deferred features.' },
      { label: 'Non-Functional SLA', detail: 'Target p99 latency, availability tier (99.9% vs 99.99%), durability model.' },
      { label: 'Failure & Consistency Stance', detail: 'PACELC decision: during partition choose C or A; normally optimize L or C.' },
    ],
    codeArtifactTitle: 'Example Scoping Charter (Collaborative Workspace)',
    codeArtifact: `IN SCOPE
  1. Create, edit, and reorder nested content blocks
  2. Real-time multi-user editing (up to 50 concurrent editors/page)
  3. Inherited workspace & page-level access control

OUT OF SCOPE (FOR 45-MIN LOOP)
  - Full billing engine, third-party OAuth integrations, mobile offline conflict UI

NON-FUNCTIONAL TARGETS
  - Keystroke sync p99: < 120ms intra-region
  - Availability: 99.95% for reads, 99.9% for real-time sync
  - Consistency: Eventual convergence for text edits; Strong for ACL revocations`,
  },
  {
    id: 'estimate',
    number: '02',
    title: 'Capacity & Constraint Math',
    window: 'Minutes 07–12',
    objective: 'Compute only the numbers that directly influence architecture decisions—never do arithmetic for theater.',
    midLevelHabit:
      'Spends 10 minutes calculating exact byte counts for every integer column while missing the fact that peak traffic or hot partitions will break a single primary node.',
    seniorApproach:
      'Uses orders-of-magnitude math (1 day ≈ 10^5 seconds, 3x peak multiplier) to answer three structural questions: Does data fit on one machine? Is it read- or write-bound? Is network bandwidth or IOPS the bottleneck?',
    clarifyingQuestions: [
      'Does the active working set (top 20% hot items) fit inside a single Redis cluster\'s RAM?',
      'Will write QPS exceed ~10k–15k transactions/sec on a single PostgreSQL primary, forcing horizontal sharding?',
      'Are large media blobs flowing through our API servers, or can clients upload directly via pre-signed S3 URLs?',
    ],
    artifacts: [
      { label: 'Peak QPS Profile', detail: 'Separate Read QPS vs Write QPS with 3x–5x burst headroom.' },
      { label: 'Storage & Replication Sizing', detail: '5-year disk footprint multiplied by 3x replication factor.' },
      { label: 'Architectural Trigger', detail: 'Explicit statement: "At 45k writes/sec, a single primary fails -> shard by tenant_id."' },
    ],
    codeArtifactTitle: 'Constraint-Driven Estimation Formula',
    codeArtifact: `DAU = 20M users  |  Avg 50 reads/day, 5 writes/day
Seconds/day ≈ 86,400 ≈ 10^5 (fast mental math)

Avg Read QPS  = (20M × 50) / 10^5  = 10,000 req/s  -> Peak (3x): 30,000 req/s
Avg Write QPS = (20M × 5)  / 10^5  =  1,000 req/s  -> Peak (3x):  3,000 req/s

DECISION TRIGGER
  - 3,000 write QPS fits comfortably on a vertically scaled PostgreSQL primary
    (with partitioning by workspace_id for future growth).
  - 30,000 read QPS requires Redis cache-aside (targeting >90% hit rate) + 2 read replicas.`,
  },
  {
    id: 'hld',
    number: '03',
    title: 'High-Level Design, APIs & Data Model',
    window: 'Minutes 12–30',
    objective: 'Establish clean service boundaries, explicit API contracts, and a normalized/denormalized data model before optimizing.',
    midLevelHabit:
      'Draws a generic "Client -> LB -> Server -> DB" sketch without showing how entities relate, how pagination works, or how concurrent writes avoid corruption.',
    seniorApproach:
      'Walks end-to-end through the write path and read path separately. Defines exact REST/WebSocket contracts, idempotency keys, primary/sort keys, and clear ownership of state.',
    clarifyingQuestions: [
      'Should we use cursor-based pagination instead of OFFSET to prevent O(N) scans and duplicate items under live inserts?',
      'Which operations must be synchronous (user waiting) vs. asynchronous via a durable event log (search indexing, notifications)?',
      'How do we model primary keys and indexes to support every access pattern without full-table scans?',
    ],
    artifacts: [
      { label: 'API & Transport Contract', detail: 'HTTP verbs, cursor pagination, idempotency headers, WebSocket delta frames.' },
      { label: 'Storage Schema & Indexes', detail: 'Primary keys, partition keys, JSONB vs normalized columns, TTL policies.' },
      { label: 'End-to-End Request Trace', detail: 'Step-by-step trace of both the Read Path and Write Path.' },
    ],
    codeArtifactTitle: 'Senior-Grade Write Contract & Idempotency',
    codeArtifact: `POST /v1/blocks/{block_id}/ops
Headers:
  Authorization: Bearer <jwt>
  Idempotency-Key: "op_9f82c1a0-7d4b"
Body:
  {
    "workspace_id": "ws_492",
    "base_version": 42,
    "operation": { "type": "insert_text", "pos": 18, "value": "scaling" }
  }
Response 200 OK:
  { "new_version": 43, "committed_at": "2026-03-14T10:15:02Z" }`,
  },
  {
    id: 'deepdive',
    number: '04',
    title: 'Deep Dives, Trade-Offs & Failure Modes',
    window: 'Minutes 30–45',
    objective: 'Proactively hunt for bottlenecks, single points of failure, race conditions, and operational hazards in your own diagram.',
    midLevelHabit:
      'Waits passively for the interviewer to find flaws, or answers "we will just add a cache / add more servers" without addressing invalidation or split-brain risks.',
    seniorApproach:
      'Leads the deep dive unprompted: inspects hot partitions, thundering herds, dual-write inconsistencies, poison pills in queues, and graceful degradation under dependency outages.',
    clarifyingQuestions: [
      'What happens if our DB write succeeds but publishing the Kafka event fails? (Solve with the Transactional Outbox pattern.)',
      'What happens when a popular cache key expires and 5,000 requests hit the DB simultaneously? (Solve with singleflight / request coalescing + jittered TTL.)',
      'How do we observe this in production? What are the 3 leading indicators that trigger an alert before users complain?',
    ],
    artifacts: [
      { label: 'Failure Mode Analysis', detail: 'Blast radius containment, circuit breakers, load shedding, dead-letter queues.' },
      { label: 'Data Consistency Guarantees', detail: 'Transactional Outbox, optimistic locking, fencing tokens, or CRDT convergence.' },
      { label: 'Observability & Rollout', detail: 'RED metrics (Rate, Errors, Duration), p99 tail latency, canary deploys, backfills.' },
    ],
    codeArtifactTitle: 'Transactional Outbox Pattern (Eliminating Dual-Write Bugs)',
    codeArtifact: `BEGIN TRANSACTION;
  -- 1. Mutate primary domain state
  UPDATE blocks SET content = $1, version = version + 1
  WHERE id = $2 AND version = $3;

  -- 2. Atomically record event in the same database transaction
  INSERT INTO outbox_events (aggregate_id, event_type, payload)
  VALUES ($2, 'BLOCK_UPDATED', $4);
COMMIT;

-- Debezium CDC / Relay worker tails WAL -> publishes to Kafka ->
-- Elasticsearch & Notification workers consume idempotently via event_id.`,
  },
];

export const PILLAR_TOPICS: PillarTopic[] = [
  {
    id: 'storage-sharding',
    category: 'storage',
    categoryLabel: 'Storage & Sharding',
    title: 'Storage Engines, Indexing & Horizontal Sharding',
    readTime: '6 min study',
    summary:
      'Choosing a database is rarely "SQL vs NoSQL" by brand—it is about storage engine internals (B-Tree vs LSM-Tree), transaction isolation, and partition key cardinality.',
    mentalModel:
      'Start with a relational database (PostgreSQL) until concrete scale constraints—write IOPS, multi-terabyte table bloat, or rigid access patterns—justify introducing LSM-based wide-column stores or horizontal sharding.',
    tradeOffMatrix: [
      {
        option: 'PostgreSQL (B-Tree + MVCC)',
        bestFor: 'ACID transactions, relational joins, flexible JSONB documents up to ~10k–15k write QPS/node',
        strengths: 'Strong consistency, rich secondary indexes, transactional outbox support',
        failureMode: 'Write amplification on random UUID primary keys; vacuum lag under heavy update churn',
        realExample: 'Notion block metadata, Stripe payment ledgers, GitHub core metadata',
      },
      {
        option: 'Cassandra / ScyllaDB (LSM-Tree)',
        bestFor: 'Append-heavy time-series, chat message history, telemetry ingestion at 100k+ writes/sec',
        strengths: 'Sequential disk appends via MemTable + SSTables; leaderless multi-region availability',
        failureMode: 'Read amplification across SSTables, tombstone accumulation on deletes, no ad-hoc joins',
        realExample: 'Discord message storage, Uber trip telemetry logs',
      },
      {
        option: 'Consistent Hashing + Virtual Nodes',
        bestFor: 'Distributing keys across cache nodes or database shards with minimal rebalancing',
        strengths: 'Adding/removing a node remaps only ~K/N keys; virtual nodes smooth out hotspots',
        failureMode: 'Hot partition skew if a single tenant or celebrity ID dominates traffic (requires key salting)',
        realExample: 'DynamoDB partitioning, Memcached / Redis Cluster hash slots',
      },
      {
        option: 'Elasticsearch / Inverted Index',
        bestFor: 'Full-text search, fuzzy autocomplete, faceted filtering across unstructured text',
        strengths: 'Sub-100ms tokenized matching and BM25 relevance ranking',
        failureMode: 'Never use as a primary system of record; expensive near-real-time segment refreshes',
        realExample: 'Workspace search across nested blocks, e-commerce catalog search',
      },
    ],
    probes: [
      {
        question: 'Why do random UUIDv4 primary keys degrade PostgreSQL write throughput at scale?',
        seniorAnswer:
          'Random UUIDs scatter inserts across random B-Tree leaf pages instead of appending to the rightmost page. This destroys buffer pool locality, triggers frequent page splits, and multiplies disk I/O. Use time-ordered ULIDs or UUIDv7 to preserve sequential index locality while staying globally unique.',
      },
      {
        question: 'A single enterprise customer generates 40% of your writes on one shard. How do you mitigate the hot shard?',
        seniorAnswer:
          'First, isolate large tenants onto dedicated shards (tenant-tier sharding / cell-based architecture). For single hot keys within a table (like a viral post counter), apply write salting (append a random suffix 0..9 to split writes across 10 keys) and aggregate asynchronously on read or via stream processing.',
      },
    ],
  },
  {
    id: 'caching-consistency',
    category: 'caching',
    categoryLabel: 'Caching & Consistency',
    title: 'Multi-Tier Caching, Invalidation & CAP/PACELC Reality',
    readTime: '5 min study',
    summary:
      'Caching is the highest-leverage latency reducer in system design—and the #1 source of subtle stale-data bugs and cascading database meltdowns when misconfigured.',
    mentalModel:
      'Think in latency tiers: Browser/Client cache (0ms) -> CDN Edge (15ms) -> In-Process L1 Cache (0.1ms) -> Distributed Redis L2 (1–2ms) -> Database (5–30ms). Always design for what happens when the cache is cold or dead.',
    tradeOffMatrix: [
      {
        option: 'Cache-Aside (Lazy Loading)',
        bestFor: 'General read-heavy workloads where only a small working set (80/20 rule) is actively queried',
        strengths: 'Only requested data occupies RAM; cache outage degrades gracefully if DB has headroom',
        failureMode: 'Cache stampede (thundering herd) on hot key expiration; brief staleness window on writes',
        realExample: 'User profile lookups, rendered page metadata, permission ACL lookups',
      },
      {
        option: 'Write-Through + Read-Through',
        bestFor: 'Workloads needing consistent cache reads immediately after writes with predictable latency',
        strengths: 'Cache never goes stale on writes; simplifies application code',
        failureMode: 'Higher write latency (two hops); fills RAM with cold data that may never be read again',
        realExample: 'Session stores, active gaming leaderboards, real-time inventory counters',
      },
      {
        option: 'Write-Back (Write-Behind)',
        bestFor: 'Extreme write bursts where occasional loss of recent increments is tolerable',
        strengths: 'Absorbs massive spikes by batching dirty writes to disk asynchronously',
        failureMode: 'Data loss if cache node crashes before flushing to durable storage',
        realExample: 'Video view counters, live engagement metrics, IoT sensor aggregation',
      },
      {
        option: 'PACELC Trade-Off (PC/EC vs PA/EL)',
        bestFor: 'Framing consistency decisions both during network partitions AND normal operation',
        strengths: 'Forces explicit choice between lower normal-case latency (EL) vs synchronous replication (EC)',
        failureMode: 'Assuming "eventual consistency" is free—stale reads can confuse users right after they save',
        realExample: 'Read-your-own-writes session stickiness paired with async replica propagation',
      },
    ],
    probes: [
      {
        question: 'A viral page\'s Redis key expires and 8,000 concurrent requests miss at once, crashing PostgreSQL. How do you stop this?',
        seniorAnswer:
          'Combine three defenses: (1) Request coalescing (singleflight) in the app tier so only 1 goroutine/worker queries the DB per key while others await its promise; (2) Probabilistic early expiration or background refresh before TTL hits zero; (3) Stale-while-revalidate serving slightly expired data during recomputation.',
      },
      {
        question: 'How do you guarantee a user sees their own edit immediately when reads are served from async replicas?',
        seniorAnswer:
          'Implement read-your-own-writes consistency by pinning the user\'s reads to the primary for a short window (e.g., 5 seconds after a mutation) or returning a monotonic commit LSN/version token in the write response and routing reads to any replica whose applied LSN >= token.',
      },
    ],
  },
  {
    id: 'realtime-sync',
    category: 'realtime',
    categoryLabel: 'Real-Time & Sync',
    title: 'Real-Time Collaboration, Transport Protocols & CRDT vs OT',
    readTime: '7 min study',
    summary:
      'Modern collaborative applications (like Notion, Figma, or Google Docs) break stateless HTTP assumptions: they require stateful fan-out, sub-100ms delta sync, and deterministic conflict resolution.',
    mentalModel:
      'Separate connection management (stateful WebSocket Gateways) from document coordination (sticky Document Sync Workers routed by document_id) and durable storage (append-only operation log + periodic snapshots).',
    tradeOffMatrix: [
      {
        option: 'WebSockets (Full-Duplex)',
        bestFor: 'Bidirectional real-time editing, live cursor presence, multiplayer state sync',
        strengths: 'Persistent low-overhead framing after HTTP Upgrade; instant server-to-client push',
        failureMode: 'Stateful connection limits (~50k–100k/node); requires sticky routing and reconnection backoff jitter',
        realExample: 'Collaborative block editors, live chat, trading order books',
      },
      {
        option: 'Server-Sent Events (SSE)',
        bestFor: 'Unidirectional server-to-client feeds (notifications, live scores, streaming logs)',
        strengths: 'Plain HTTP/2 multiplexing, automatic reconnect with Last-Event-ID, firewall friendly',
        failureMode: 'One-way only (client mutations still sent via standard HTTP POST)',
        realExample: 'Live status feeds, notifications, streaming progress updates',
      },
      {
        option: 'Operational Transformation (OT)',
        bestFor: 'Centralized collaborative text editors with strong single-server ordering',
        strengths: 'Low memory footprint per document; mature text intent preservation',
        failureMode: 'Transformation matrices become notoriously complex for arbitrary nested trees and offline merges',
        realExample: 'Google Docs collaborative editing engine',
      },
      {
        option: 'CRDTs (Yjs / Automerge / Fractional Indexing)',
        bestFor: 'Decentralized or offline-first block workspaces, whiteboards, and nested tree structures',
        strengths: 'Mathematically guaranteed strong eventual consistency without a central lock; resilient offline merge',
        failureMode: 'Metadata/tombstone growth over long document lifetimes (mitigated via periodic snapshot compaction)',
        realExample: 'Figma multiplayer state, Linear sync engine, modern collaborative block editors',
      },
    ],
    probes: [
      {
        question: 'If 100,000 users lose connectivity simultaneously due to a region blip, how do you prevent a reconnect storm?',
        seniorAnswer:
          'Never reconnect immediately on socket close. Implement truncated exponential backoff with full jitter on the client (randomizing reconnect delay across a widening window), prioritize lightweight auth token validation at the edge, and decouple initial presence broadcasts from core document delta sync.',
      },
      {
        question: 'How do you reorder blocks in a collaborative page without rewriting the sort_order of 500 sibling blocks?',
        seniorAnswer:
          'Use fractional indexing (lexicographic strings like "a0", "a1", inserting "a0V" between them) paired with a deterministic tie-breaker (user_id + lamport timestamp) so concurrent drag-and-drop moves converge cleanly with O(1) row updates.',
      },
    ],
  },
  {
    id: 'async-resilience',
    category: 'resilience',
    categoryLabel: 'Async & Resilience',
    title: 'Event Streaming, Rate Limiting & Fault Isolation',
    readTime: '6 min study',
    summary:
      'Distributed systems fail partially every day. Senior engineers design for graceful degradation: decoupling slow work via queues, enforcing idempotency, and shedding excess load before queues fill memory.',
    mentalModel:
      'Every network call can time out after succeeding on the remote side. Therefore, retries without idempotency cause duplicate charges, and retries without jitter and circuit breakers turn minor slowdowns into full outages.',
    tradeOffMatrix: [
      {
        option: 'Apache Kafka (Partitioned Log)',
        bestFor: 'High-throughput ordered event streaming, CDC pipelines, multi-consumer fan-out',
        strengths: 'Disk-backed replayability, strict ordering within a partition key, independent consumer groups',
        failureMode: 'Slow consumer lag; unbalanced partition keys create single-partition bottlenecks',
        realExample: 'Async search indexing, billing audit logs, activity feeds',
      },
      {
        option: 'Token Bucket / Sliding Window Counter',
        bestFor: 'API gateway rate limiting per tenant, IP, or API key using Redis + atomic Lua scripts',
        strengths: 'Token bucket allows controlled bursts; sliding window counter prevents boundary double-spikes',
        failureMode: 'Non-atomic GET-then-SET causes race conditions; Redis outage forces fail-open vs fail-closed choice',
        realExample: 'Cloudflare edge limits, Stripe API throttling',
      },
      {
        option: 'Circuit Breaker + Bulkhead Isolation',
        bestFor: 'Preventing a slow downstream microservice from exhausting thread pools across the entire platform',
        strengths: 'Fails fast when error rate crosses threshold; isolates connection pools per dependency',
        failureMode: 'Poorly tuned thresholds can trip during harmless transient spikes if half-open probing is too aggressive',
        realExample: 'Isolating third-party payment gateways or slow analytics services from checkout',
      },
      {
        option: 'Dead-Letter Queue (DLQ) + Backpressure',
        bestFor: 'Handling malformed poison-pill messages without stalling an entire consumer partition',
        strengths: 'Isolates failing events after N bounded retries for inspection and replay',
        failureMode: 'Unmonitored DLQs silently accumulate lost business workflows—always alert on DLQ depth > 0',
        realExample: 'Webhook delivery workers, async PDF/media export pipelines',
      },
    ],
    probes: [
      {
        question: 'In a distributed rate limiter backed by Redis, why must we use a Lua script instead of GET followed by INCR?',
        seniorAnswer:
          'Separate GET and INCR commands introduce a read-modify-write race condition across concurrent API gateway instances, allowing burst traffic to slip past the limit. Redis executes Lua scripts single-threaded and atomically, turning check-and-increment into one indivisible operation with one network round-trip.',
      },
      {
        question: 'How do you guarantee "effectively-once" processing when Kafka only guarantees at-least-once delivery?',
        seniorAnswer:
          'Make every consumer idempotent by recording processed event_ids (or natural idempotency keys) in a unique-indexed table within the same database transaction as the state mutation. Duplicate deliveries hit the unique constraint and are safely acknowledged without side effects.',
      },
    ],
  },
];

export const LATENCY_REFERENCES: LatencyReference[] = [
  { operation: 'L1 CPU cache reference', latency: '0.5 ns', microseconds: 0.0005, implication: 'Register-speed computation' },
  { operation: 'Main memory (RAM) access', latency: '100 ns', microseconds: 0.1, implication: 'In-process L1 cache lookups' },
  { operation: 'Redis single-key GET (same AZ)', latency: '0.5 ms', microseconds: 500, implication: 'Budget ~1–2ms including serialization' },
  { operation: 'NVMe SSD random 4KB read', latency: '0.1 ms', microseconds: 100, implication: 'Indexed B-Tree leaf lookup' },
  { operation: 'PostgreSQL indexed query (same AZ)', latency: '2–5 ms', microseconds: 3500, implication: 'Primary OLTP read baseline' },
  { operation: 'Cross-AZ RPC round-trip', latency: '1–2 ms', microseconds: 1500, implication: 'Avoid chatty N+1 microservice calls' },
  { operation: 'Cross-region US-East to EU-West RTT', latency: '75–90 ms', microseconds: 85000, implication: 'Speed of light forces edge caching' },
  { operation: 'Synchronous consensus commit (multi-region)', latency: '150–250 ms', microseconds: 200000, implication: '2x RTT; reserve for strict financial state' },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'workspace',
    title: 'Collaborative Block Workspace',
    subtitle: 'Notion-Style Hierarchical Editor & Real-Time Sync',
    difficulty: 'Senior / Staff',
    interviewFocus: 'Data Modeling · CRDT Sync · Inherited ACLs',
    image: '/src/assets/images/case_collaborative_workspace_1797222623467.jpg',
    imageAlt: 'Isometric modular glass blocks linked in a hierarchical tree structure representing a collaborative block workspace',
    functionalRequirements: [
      'Everything is a Block: pages, headings, toggles, callouts, and database rows share one composable tree.',
      'Real-time collaborative editing with live presence cursors and conflict-free concurrent text merges.',
      'Granular workspace, page, and guest permissions with hierarchical inheritance.',
      'Full-text search across millions of blocks respecting user permission boundaries.',
    ],
    nonFunctionalTargets: [
      { metric: 'Keystroke Sync p99', target: '< 120 ms', rationale: 'Feels instantaneous during collaborative co-editing.' },
      { metric: 'Initial Page Load p95', target: '< 300 ms', rationale: 'Sub-tree hydration from edge/Redis cache.' },
      { metric: 'Permission Revocation', target: 'Strong (< 1s)', rationale: 'Revoked users must immediately lose read/sync access.' },
      { metric: 'Durability', target: '99.9999%', rationale: 'Zero silent loss of committed user writing.' },
    ],
    schemaTitle: 'Recursive Block Tree & Operation Log Schema (PostgreSQL + JSONB)',
    schemaSnippet: `CREATE TABLE blocks (
  block_id      UUID PRIMARY KEY,           -- UUIDv7 for B-Tree locality
  workspace_id  UUID NOT NULL,              -- Shard key for tenant isolation
  parent_id     UUID REFERENCES blocks(block_id),
  type          VARCHAR(32) NOT NULL,       -- 'page' | 'paragraph' | 'db_row'
  rank          TEXT NOT NULL,              -- Fractional index ('a0', 'a0V')
  properties    JSONB NOT NULL DEFAULT '{}',
  version       BIGINT NOT NULL DEFAULT 1,
  updated_at    TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_blocks_parent_rank ON blocks (workspace_id, parent_id, rank);`,
    apiContracts: [
      { method: 'GET', path: '/v1/pages/{page_id}/subtree?depth=2', purpose: 'Hydrate visible block tree with ETag cache validation' },
      { method: 'WSS', path: '/sync/v1/rooms/{page_id}', purpose: 'Stream compact CRDT/OT delta ops and ephemeral presence' },
      { method: 'POST', path: '/v1/blocks/batch-ops', purpose: 'Offline reconnect batch sync with idempotency key' },
      { method: 'GET', path: '/v1/search?q=sharding&workspace_id=...', purpose: 'Permission-filtered Elasticsearch query' },
    ],
    architectureSteps: [
      { step: '1. Page Hydration', detail: 'Client fetches initial block subtree via API Gateway -> Redis block cache (fallback to sharded Postgres by workspace_id).' },
      { step: '2. Stateful Sync Room', detail: 'Consistent-hash Load Balancer routes WebSocket to the Sync Worker owning page_id; worker holds active CRDT state in RAM.' },
      { step: '3. Durable Delta Flush', detail: 'Sync Worker broadcasts delta to peers in <20ms, appends op to durable Kafka log, and flushes compacted block snapshots to Postgres every 2s.' },
      { step: '4. Async Search & ACLs', detail: 'CDC stream updates Elasticsearch index with ancestor page_ids; permission checks read Redis ACL cache invalidated synchronously on revoke.' },
    ],
    deepDiveProbes: [
      {
        question: 'How do you load a massive page with 10,000 nested blocks without blocking the browser or timing out the DB?',
        seniorAnswer:
          'Never run recursive SQL CTEs on hot reads. Store a denormalized root_page_id (or materialized path) on every block so all blocks for a page live in a single indexed partition scan, paginate/virtualize top-level blocks in chunks of 100, and lazily hydrate collapsed toggles on expand.',
      },
      {
        question: 'If a page moves from a private folder to a public workspace, how do permissions update across 5,000 child blocks?',
        seniorAnswer:
          'Evaluate permissions via ancestor chain traversal (page -> parent -> workspace) cached in Redis rather than eagerly writing ACL rows to all 5,000 child blocks. When the parent ACL changes, increment a workspace_acl_epoch or invalidate the page\'s cached permission entry so revocation takes effect immediately.',
      },
    ],
  },
  {
    id: 'ratelimiter',
    title: 'Distributed API Rate Limiter',
    subtitle: 'Sub-Millisecond Edge Protection & Fair Tenant Quotas',
    difficulty: 'Senior',
    interviewFocus: 'Atomicity · Redis Lua · Fail-Open Trade-Offs',
    image: '/src/assets/images/case_distributed_traffic_1797222626656.jpg',
    imageAlt: 'Isometric optical traffic gateways and regulated cobalt data streams representing a distributed rate limiter',
    functionalRequirements: [
      'Enforce configurable rate rules per API key, tenant tier, IP, and endpoint (e.g., 1,000 req/min).',
      'Return standard HTTP 429 responses with X-RateLimit-Remaining and Retry-After headers.',
      'Propagate rule updates from admin control plane to edge gateways within 5 seconds.',
      'Support burst smoothing without allowing boundary double-spikes.',
    ],
    nonFunctionalTargets: [
      { metric: 'Added Latency p99', target: '< 3 ms', rationale: 'Sits on the critical path of every single API request.' },
      { metric: 'Throughput', target: '1M+ checks/sec', rationale: 'Must absorb DDoS spikes without collapsing upstream services.' },
      { metric: 'Accuracy', target: '±2% global', rationale: 'Eventual cross-region sync acceptable to avoid 150ms WAN RTT.' },
      { metric: 'Failure Mode', target: 'Fail-Open (default)', rationale: 'Redis outage should not block paying customers; fall back to local in-memory cap.' },
    ],
    schemaTitle: 'Atomic Sliding Window Counter (Redis Lua Script)',
    schemaSnippet: `-- KEYS[1] = "rl:{tenant}:{endpoint}:{cur_min}"
-- KEYS[2] = "rl:{tenant}:{endpoint}:{prev_min}"
-- ARGV[1] = limit, ARGV[2] = weight (0.0..1.0), ARGV[3] = ttl_sec
local prev = tonumber(redis.call("GET", KEYS[2]) or "0")
local curr = tonumber(redis.call("GET", KEYS[1]) or "0")
local estimated = math.floor(prev * tonumber(ARGV[2]) + curr)

if estimated >= tonumber(ARGV[1]) then
  return {0, estimated} -- Reject (HTTP 429)
end

local updated = redis.call("INCR", KEYS[1])
if updated == 1 then redis.call("EXPIRE", KEYS[1], tonumber(ARGV[3])) end
return {1, estimated + 1} -- Allow`,
    apiContracts: [
      { method: 'INTERNAL', path: 'gRPC CheckLimit(tenant_id, route, cost)', purpose: 'Low-overhead binary check from Envoy/API Gateway' },
      { method: 'PUT', path: '/control-plane/v1/rules/{tier}', purpose: 'Update quota policy, pushed to gateways via pub/sub' },
      { method: 'HEADERS', path: 'X-RateLimit-Limit / Remaining / Reset', purpose: 'Client-side cooperative backoff signaling' },
    ],
    architectureSteps: [
      { step: '1. Local Rule Cache', detail: 'Each API Gateway holds quota policies in local RAM, refreshed via Redis Pub/Sub or etcd watch—zero DB calls on the hot path.' },
      { step: '2. Atomic Redis Counter', detail: 'Gateway hashes (tenant_id, route) to a Redis Cluster shard and executes the Sliding Window Counter Lua script in <1ms.' },
      { step: '3. Local Batching at Extreme Scale', detail: 'For ultra-hot tenants (>50k req/s), gateways reserve local token leases (e.g., 100 tokens every 50ms) to cut Redis QPS by 100x.' },
      { step: '4. Circuit Breaker Fallback', detail: 'If Redis latency exceeds 5ms, gateway trips circuit breaker to a conservative per-node local token bucket so traffic keeps flowing safely.' },
    ],
    deepDiveProbes: [
      {
        question: 'Why choose Sliding Window Counter over Fixed Window or Sliding Window Log?',
        seniorAnswer:
          'Fixed Window allows 2x burst spikes right across minute boundaries (e.g., 100 requests at 00:59 and 100 at 01:00). Sliding Window Log stores every request timestamp in a Redis Sorted Set, consuming massive RAM at scale. Sliding Window Counter blends the previous and current window weights using just two integers per key—O(1) memory with <1% error.',
      },
      {
        question: 'How do you handle multi-region rate limiting when a user sends requests to both US-East and EU-West?',
        seniorAnswer:
          'Never make synchronous cross-region Redis calls on the hot path (adds 80–150ms). Instead, use sticky GeoDNS routing so a tenant hits one primary region, or allocate per-region sub-quotas with asynchronous CRDT counter gossip every 1–2 seconds across regions.',
      },
    ],
  },
  {
    id: 'ledger',
    title: 'Idempotent Payment Ledger',
    subtitle: 'Double-Entry Accounting, Exactly-Once Semantics & Sagas',
    difficulty: 'Staff',
    interviewFocus: 'ACID Isolation · Idempotency · Outbox Pattern',
    image: '/src/assets/images/case_payment_ledger_1797222624934.jpg',
    imageAlt: 'Bilateral brushed steel ledger blocks and verification chambers representing an idempotent double-entry payment system',
    functionalRequirements: [
      'Execute buyer-to-merchant payment captures, refunds, and payouts with zero duplicate charges.',
      'Maintain an immutable, auditable double-entry accounting ledger (every debit has an equal credit).',
      'Integrate reliably with flaky external Payment Service Providers (PSPs) using webhooks and reconciliation.',
      'Generate real-time merchant balance queries without scanning historical journal tables.',
    ],
    nonFunctionalTargets: [
      { metric: 'Consistency', target: 'Serializable / Strong', rationale: 'Double-spending or negative balances are unacceptable.' },
      { metric: 'Idempotency Window', target: '24–72 Hours', rationale: 'Mobile retries on flaky networks must return identical result.' },
      { metric: 'Reconciliation Drift', target: '0 Cents', rationale: 'Nightly automated diff against PSP settlement files.' },
      { metric: 'Auditability', target: 'Append-Only', rationale: 'Never UPDATE/DELETE posted journal entries; write reversing entries.' },
    ],
    schemaTitle: 'Immutable Double-Entry Ledger & Idempotency Guard',
    schemaSnippet: `CREATE TABLE idempotency_keys (
  idempotency_key  VARCHAR(64) PRIMARY KEY,
  request_hash     CHAR(64) NOT NULL,         -- Reject reused key with different body
  status           VARCHAR(16) NOT NULL,      -- 'IN_PROGRESS' | 'COMPLETED'
  response_body    JSONB,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ledger_entries (
  entry_id         UUID PRIMARY KEY,
  transaction_id   UUID NOT NULL,
  account_id       UUID NOT NULL,
  direction        CHAR(1) CHECK (direction IN ('D', 'C')),
  amount_minor     BIGINT NOT NULL CHECK (amount_minor > 0), -- Integer cents, never FLOAT!
  currency         CHAR(3) NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`,
    apiContracts: [
      { method: 'POST', path: '/v1/payments (Idempotency-Key header)', purpose: 'Initiate payment state machine safely across retries' },
      { method: 'POST', path: '/v1/webhooks/psp', purpose: 'Verify HMAC signature and advance settlement state idempotently' },
      { method: 'GET', path: '/v1/accounts/{id}/balance', purpose: 'Read materialized balance guarded by optimistic version' },
    ],
    architectureSteps: [
      { step: '1. Idempotency Lock', detail: 'Insert Idempotency-Key into Postgres with status IN_PROGRESS before touching funds; concurrent retries receive 409 Conflict or cached result.' },
      { step: '2. Atomic Ledger Posting', detail: 'Inside one ACID transaction, insert balanced Debit + Credit rows, update materialized account balances (ordering account_ids to prevent deadlocks), and write an Outbox event.' },
      { step: '3. External PSP Call (Outside DB Tx)', detail: 'Never hold a DB transaction open during an external HTTP call to a PSP. Commit PENDING state first, call PSP with our transaction_id as their idempotency key, then commit CAPTURED.' },
      { step: '4. Automated Reconciliation', detail: 'Async worker compares internal ledger_entries against external bank settlement files every night and flags discrepancies immediately.' },
    ],
    deepDiveProbes: [
      {
        question: 'Why must you NEVER hold a database transaction open while calling an external payment gateway like Stripe?',
        seniorAnswer:
          'External HTTP calls can hang for 10–30 seconds. Holding a PostgreSQL transaction open pins row locks and exhausts the connection pool, causing cascading failure across unrelated users. Always use a state machine (PENDING -> AUTHORIZED -> CAPTURED) with short-lived transactions before and after the external RPC.',
      },
      {
        question: 'How do you prevent deadlocks when User A transfers to User B at the exact same millisecond User B transfers to User A?',
        seniorAnswer:
          'Enforce a strict canonical lock acquisition order: sort the involved account_ids lexicographically (e.g., always SELECT ... FOR UPDATE on the smaller UUID first, then the larger UUID). Canonical lock ordering makes circular wait mathematically impossible.',
      },
    ],
  },
  {
    id: 'newsfeed',
    title: 'Global News Feed & Timeline',
    subtitle: 'Hybrid Fan-Out Architecture & Celebrity Hot-Key Mitigation',
    difficulty: 'Senior',
    interviewFocus: 'Fan-Out Hybrid · Cursor Pagination · Feed Ranking',
    imageAlt: 'Custom architectural SVG diagram showing hybrid fan-out-on-write and fan-out-on-read feed assembly',
    functionalRequirements: [
      'Publish posts (text + media via CDN) and appear in followers\' home timelines within 2 seconds.',
      'Support accounts ranging from 50 followers to 50 million celebrity followers.',
      'Paginate infinitely without skipping or duplicating posts as new posts arrive.',
      'Blend chronological freshness with personalized ranking signals.',
    ],
    nonFunctionalTargets: [
      { metric: 'Timeline Read p99', target: '< 150 ms', rationale: 'Reads outnumber writes by 100:1; must serve from RAM.' },
      { metric: 'Post Fan-Out Lag', target: '< 3 sec', rationale: 'Eventual consistency acceptable for social feeds.' },
      { metric: 'Media Bandwidth', target: 'Offloaded to CDN', rationale: 'API tier handles metadata IDs only; blobs stay on S3 + CDN.' },
    ],
    schemaTitle: 'Redis Pre-Computed Timeline & Cursor Pagination',
    schemaSnippet: `-- Redis Sorted Set per active user (stores post_ids only, capped to 800 items)
ZADD  timeline:{user_id}  <snowflake_post_id>  <post_id>
ZREMRANGEBYRANK  timeline:{user_id}  0  -801

-- Cursor-based fetch (O(log N + M), immune to OFFSET drift)
GET /v1/feed?cursor=7192837461029&limit=25
-> ZREVRANGEBYSCORE timeline:{user_id} (7192837461029 -inf LIMIT 0 25
-> Merge with top 5 recent posts from followed celebrity_ids (Fan-Out-on-Read)
-> Hydrate post payloads in one MGET from Post Cache`,
    apiContracts: [
      { method: 'POST', path: '/v1/media/presign', purpose: 'Issue direct-to-object-storage upload URL bypassing app servers' },
      { method: 'POST', path: '/v1/posts', purpose: 'Persist post metadata and emit PostCreated event to Kafka' },
      { method: 'GET', path: '/v1/feed?cursor={snowflake_id}&limit=25', purpose: 'Merge pre-computed Redis timeline with celebrity posts' },
    ],
    architectureSteps: [
      { step: '1. Write Path & Snowflake IDs', detail: 'Post Service writes metadata to sharded DB with a time-sortable 64-bit Snowflake ID and publishes PostCreated to Kafka.' },
      { step: '2. Hybrid Fan-Out Split', detail: 'Fan-Out Workers check follower count: for standard users (<10k followers), push post_id into each active follower\'s Redis timeline (Fan-Out-on-Write).' },
      { step: '3. Celebrity Protection', detail: 'For celebrity accounts (>10k followers), skip fan-out completely to avoid 50M Redis writes; instead store post_id in the celebrity\'s outbox cache.' },
      { step: '4. Read-Time Merge & Hydration', detail: 'On feed read, merge the user\'s Redis timeline with recent posts from celebrities they follow, rank top 25, and bulk-hydrate post & author metadata via MGET.' },
    ],
    deepDiveProbes: [
      {
        question: 'Why store only post_ids in Redis timelines instead of full JSON post objects?',
        seniorAnswer:
          'Storing full objects duplicates text, edit history, and like counts across thousands of follower timelines—blowing up RAM costs and making post edits/deletions nearly impossible to propagate. Storing 8-byte post_ids keeps memory tiny and allows a single Post Cache update to reflect everywhere.',
      },
      {
        question: 'How do you avoid wasting Redis memory building timelines for inactive users who haven\'t logged in for 6 months?',
        seniorAnswer:
          'Maintain a lightweight active-user filter (e.g., last_active_at within 14 days). Fan-out workers skip inactive followers. If an inactive user returns later, fall back to a one-time Fan-Out-on-Read query to rebuild their Redis timeline lazily.',
      },
    ],
  },
];

export const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: 'chk-1',
    domain: 'HLD Fundamentals',
    title: 'Explain DNS, HTTP/REST vs gRPC, and L4 vs L7 Load Balancers',
    detail: 'Trace a request end-to-end from browser to stateless app servers without missing hops.',
  },
  {
    id: 'chk-2',
    domain: 'HLD Fundamentals',
    title: 'Choose SQL vs NoSQL, Indexing, Replication & Sharding cleanly',
    detail: 'Justify B-Tree vs LSM-Tree, shard key selection, and when to avoid premature sharding.',
  },
  {
    id: 'chk-3',
    domain: 'HLD Fundamentals',
    title: 'Apply Caching, CDN, Message Queues & CAP Theorem trade-offs',
    detail: 'Explain Cache-Aside vs Write-Through, Kafka vs RabbitMQ, and CP vs AP choices.',
  },
  {
    id: 'chk-4',
    domain: 'HLD Practice',
    title: 'Solve foundational HLD problems: URL Shortener & Rate Limiter',
    detail: 'Master Base62 IDs, Redis Lua atomicity, and back-of-the-envelope QPS/storage math.',
  },
  {
    id: 'chk-5',
    domain: 'HLD Practice',
    title: 'Design real-time & feed systems: Chat, News Feed, Typeahead',
    detail: 'Explain WebSockets, hybrid celebrity fan-out, cursor pagination, and pre-computed Tries.',
  },
  {
    id: 'chk-6',
    domain: 'HLD Practice',
    title: 'Design senior/staff systems: Uber, Notion, Stripe, Google Drive',
    detail: 'Handle geospatial H3 indexing, CRDT sync, double-entry ledgers, and chunk deduplication.',
  },
  {
    id: 'chk-7',
    domain: 'LLD Fundamentals',
    title: 'Apply OOP Pillars & Composition over Inheritance',
    detail: 'Protect domain invariants with encapsulation and depend on clean interfaces instead of concrete classes.',
  },
  {
    id: 'chk-8',
    domain: 'LLD Fundamentals',
    title: 'Refactor brittle code using all 5 SOLID Principles',
    detail: 'Spot SRP/OCP/LSP/ISP/DIP violations quickly and extend behavior without modifying core logic.',
  },
  {
    id: 'chk-9',
    domain: 'LLD Fundamentals',
    title: 'Map the 8 core Design Patterns to real LLD scenarios',
    detail: 'Know when to pick Strategy, State, Factory, Observer, Builder, Decorator, Singleton, and Chain.',
  },
  {
    id: 'chk-10',
    domain: 'LLD Practice',
    title: 'Code beginner LLD rounds: Parking Lot, Vending Machine, Tic-Tac-Toe',
    detail: 'Model clean entities, State transitions, Strategy pricing, and O(1) win checking.',
  },
  {
    id: 'chk-11',
    domain: 'LLD Practice',
    title: 'Code intermediate LLD rounds: Splitwise, Elevator, LRU Cache, Logger',
    detail: 'Handle integer-cent rounding, LOOK scheduling heaps, O(1) eviction policies, and async sinks.',
  },
  {
    id: 'chk-12',
    domain: 'LLD Practice',
    title: 'Guard concurrency & deadlocks in booking systems (BookMyShow)',
    detail: 'Use per-entity TTL locks, canonical lock ordering, and rollback on partial seat conflicts.',
  },
];

