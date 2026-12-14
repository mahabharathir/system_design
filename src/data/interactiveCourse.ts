export type LessonTrack = 'HLD Fundamentals' | 'HLD Builds' | 'LLD Fundamentals' | 'LLD Builds';

export interface BuilderOption {
  id: string;
  label: string;
  detail: string;
  isCorrect: boolean;
  failureReason: string;
}

export interface BuilderSlot {
  id: string;
  slotName: string;
  prompt: string;
  options: BuilderOption[];
}

export interface ArchConstraintTest {
  id: string;
  name: string;
  target: string;
  requiredSlotId: string;
  passDetail: string;
}

export interface ArchitectureBuilderExercise {
  kind: 'arch-builder';
  scenarioTitle: string;
  scenarioBrief: string;
  incomingTrafficLabel: string;
  slots: BuilderSlot[];
  tests: ArchConstraintTest[];
}

export interface CodeDecisionOption {
  id: string;
  label: string;
  codeReplacement: string;
  isCorrect: boolean;
  feedback: string;
}

export interface CodeRefactorSlot {
  id: string;
  label: string;
  bugDescription: string;
  options: CodeDecisionOption[];
}

export interface CodeTestCase {
  id: string;
  name: string;
  assertion: string;
  requiredSlotId: string;
}

export interface LldCodeExercise {
  kind: 'lld-code';
  scenarioTitle: string;
  scenarioBrief: string;
  baseCodeTemplate: string; // Uses {{slot_id}} placeholders replaced live
  slots: CodeRefactorSlot[];
  tests: CodeTestCase[];
}

export interface CheckpointQuestion {
  id: string;
  prompt: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    explanation: string;
  }[];
}

export interface CourseLesson {
  id: string;
  unitNumber: number;
  unitTitle: LessonTrack;
  lessonNumber: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Senior';
  duration: string;
  conceptHeadline: string;
  conceptSummary: string;
  keyTakeaways: string[];
  visualFlow: string[];
  exercise: ArchitectureBuilderExercise | LldCodeExercise;
  checkpoints: CheckpointQuestion[];
}

export interface MockDrillQuestion {
  id: string;
  track: 'HLD' | 'LLD';
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Senior';
  prompt: string;
  options: {
    id: string;
    text: string;
    isCorrect: boolean;
    explanation: string;
  }[];
}

export const COURSE_LESSONS: CourseLesson[] = [
  // ================= UNIT 1: HLD FUNDAMENTALS =================
  {
    id: 'hld-1',
    unitNumber: 1,
    unitTitle: 'HLD Fundamentals',
    lessonNumber: '1.1',
    title: 'Scale from 1 Server to 100k Users',
    level: 'Beginner',
    duration: '6 min',
    conceptHeadline: 'Remove single points of failure by separating stateless compute from shared state.',
    conceptSummary:
      'Every app starts on one server running both code and database. When traffic grows, vertical scaling hits hardware ceilings. To scale horizontally across multiple servers, put a Load Balancer in front, move user sessions out of local server RAM into Redis, and offload reads to database replicas.',
    keyTakeaways: [
      'Stateless servers let you add or terminate instances anytime without logging users out.',
      'An L7 Load Balancer routes HTTP traffic, terminates TLS, and removes unhealthy nodes automatically.',
      'Leader-Follower replication lets multiple Read Replicas serve 90%+ read traffic while the Primary handles writes.',
    ],
    visualFlow: ['Global Users', 'L7 Load Balancer', 'Stateless App Fleet', 'Redis Session Store', 'Primary DB + Read Replicas'],
    exercise: {
      kind: 'arch-builder',
      scenarioTitle: 'Mission: Survive a 15,000 req/s Launch Spike',
      scenarioBrief:
        'Your startup app is running on a single server and crashing during launch. Wire the 3 architectural slots below so traffic balances cleanly, logins stay sticky across servers, and reads stop saturating the primary database.',
      incomingTrafficLabel: '15,000 req/s (90% Reads)',
      slots: [
        {
          id: 'ingress',
          slotName: 'Tier 1 · Traffic Ingress',
          prompt: 'How should incoming user traffic reach your 8 app servers?',
          options: [
            {
              id: 'dns-only',
              label: 'Single Server Direct IP',
              detail: 'Send all users directly to one big machine.',
              isCorrect: false,
              failureReason: 'Single point of failure: if this host dies or saturates CPU, 100% of users see 502 errors.',
            },
            {
              id: 'l7-lb',
              label: 'Active-Active L7 Load Balancer',
              detail: 'Distributes HTTP requests with health checks and TLS termination.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'session',
          slotName: 'Tier 2 · User Session State',
          prompt: 'Where should logged-in user sessions live across 8 servers?',
          options: [
            {
              id: 'local-ram',
              label: 'Local App Server RAM',
              detail: 'Keep session map inside each Node/Java process.',
              isCorrect: false,
              failureReason: 'Users get randomly logged out whenever the Load Balancer routes their next request to a different app server.',
            },
            {
              id: 'redis-shared',
              label: 'Shared Redis Session Store',
              detail: 'Externalized in-memory store accessible by any stateless app server.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'db-reads',
          slotName: 'Tier 3 · Database Read Scaling',
          prompt: 'Reads make up 90% of traffic (13,500 req/s). How do you scale reads?',
          options: [
            {
              id: 'single-db',
              label: 'Single Primary Database Only',
              detail: 'Send all 13,500 reads + 1,500 writes to one Postgres node.',
              isCorrect: false,
              failureReason: 'Read queries starve write transactions and spike CPU to 100%.',
            },
            {
              id: 'read-replicas',
              label: 'Primary + Async Read Replicas',
              detail: 'Route writes to Primary and fan reads across 2–3 Read Replicas.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
      ],
      tests: [
        {
          id: 't1',
          name: 'Zero Single Point of Failure',
          target: 'Health-checked multi-server routing',
          requiredSlotId: 'ingress',
          passDetail: 'L7 Load Balancer evenly distributes requests and isolates unhealthy nodes.',
        },
        {
          id: 't2',
          name: 'Stateless Horizontal Autoscaling',
          target: '0% unexpected user logouts',
          requiredSlotId: 'session',
          passDetail: 'Shared Redis keeps sessions intact across every server in the fleet.',
        },
        {
          id: 't3',
          name: 'Read Throughput Headroom',
          target: 'Primary CPU < 60%',
          requiredSlotId: 'db-reads',
          passDetail: 'Read Replicas absorb 90% read load while Primary serves ACID writes cleanly.',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-hld1-1',
        prompt: 'You added 4 app servers behind Nginx, but users report getting logged out on every second click. What is the fastest architectural fix?',
        options: [
          {
            id: 'a',
            label: 'Buy a bigger database server with more SSD storage',
            isCorrect: false,
            explanation: 'Database disk size has nothing to do with session state stored inside individual web server RAM.',
          },
          {
            id: 'b',
            label: 'Move session state into a shared Redis cluster (or signed JWTs)',
            isCorrect: true,
            explanation: 'Correct! Externalizing session state makes every web server truly stateless so any node can serve any user.',
          },
          {
            id: 'c',
            label: 'Switch from HTTPS to HTTP to reduce handshake latency',
            isCorrect: false,
            explanation: 'Removing TLS breaks security and does not share session state across servers.',
          },
        ],
      },
      {
        id: 'cp-hld1-2',
        prompt: 'A user updates their profile avatar, refreshes 100ms later, and still sees the old avatar. Why did this happen with Read Replicas?',
        options: [
          {
            id: 'a',
            label: 'Async replication lag—the read hit a replica before the write propagated',
            isCorrect: true,
            explanation: 'Spot on! Solve read-your-own-writes by pinning that user\'s reads to the Primary for a few seconds after a write.',
          },
          {
            id: 'b',
            label: 'DNS cache expired mid-request',
            isCorrect: false,
            explanation: 'DNS maps hostnames to IPs, not database row versions.',
          },
          {
            id: 'c',
            label: 'L4 Load Balancer corrupted the SQL commit',
            isCorrect: false,
            explanation: 'Load balancers forward TCP/HTTP packets; they do not modify committed database state.',
          },
        ],
      },
    ],
  },
  {
    id: 'hld-2',
    unitNumber: 1,
    unitTitle: 'HLD Fundamentals',
    lessonNumber: '1.2',
    title: 'Databases, Indexing & Horizontal Sharding',
    level: 'Beginner',
    duration: '7 min',
    conceptHeadline: 'Fix slow queries with indexes first; shard horizontally only when single-node writes saturate.',
    conceptSummary:
      'Before reaching for complex distributed databases, understand how B-Trees and LSM-Trees store data on disk. A missing composite index forces a full table scan (O(N)). When write QPS exceeds ~15k/sec on one primary, horizontal sharding partitions data across independent primaries using a high-cardinality shard key.',
    keyTakeaways: [
      'PostgreSQL (B-Tree) is the default for ACID transactions; Cassandra/ScyllaDB (LSM-Tree) shines for 100k+ append writes/sec.',
      'Time-ordered UUIDv7 or Snowflake IDs prevent B-Tree page-split write amplification caused by random UUIDv4.',
      'Pick a high-cardinality shard key (tenant_id / user_id)—never shard by a low-cardinality column like country or date.',
    ],
    visualFlow: ['Query Filter', 'Composite B-Tree Index', 'UUIDv7 Sequential Key', 'Shard Router (hash(tenant_id))', 'Isolated DB Shards'],
    exercise: {
      kind: 'arch-builder',
      scenarioTitle: 'Mission: Fix 4-Second Queries & Write Hotspots',
      scenarioBrief:
        'A multi-tenant SaaS database has grown to 500M rows. Queries filtering by (workspace_id, created_at) take 4 seconds, and one shard is getting 80% of all writes.',
      incomingTrafficLabel: '40,000 Writes/sec · 500M Rows',
      slots: [
        {
          id: 'pk-strategy',
          slotName: 'Layer 1 · Primary Key Design',
          prompt: 'Which primary key preserves B-Tree insert locality at high write throughput?',
          options: [
            {
              id: 'uuid4',
              label: 'Random UUIDv4',
              detail: 'Uniformly random 128-bit IDs.',
              isCorrect: false,
              failureReason: 'Random UUIDv4 scatters inserts across random B-Tree leaf pages, causing heavy disk I/O and page splits.',
            },
            {
              id: 'uuid7',
              label: 'Time-Ordered UUIDv7 / Snowflake ID',
              detail: 'Monotonically increasing prefix keeps inserts appending sequentially.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'index-design',
          slotName: 'Layer 2 · Query Acceleration',
          prompt: 'Queries run WHERE workspace_id = ? ORDER BY created_at DESC. What fixes the 4s scan?',
          options: [
            {
              id: 'no-index',
              label: 'Increase App Server CPU Cores',
              detail: 'Scale stateless Node/Java pods from 8 to 32.',
              isCorrect: false,
              failureReason: 'Scaling app servers does nothing—the database is still performing an O(N) full table scan over 500M rows.',
            },
            {
              id: 'composite-idx',
              label: 'Composite Index (workspace_id, created_at DESC)',
              detail: 'Turns a 500M-row scan into an O(log N) index seek.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'shard-key',
          slotName: 'Layer 3 · Horizontal Shard Key',
          prompt: 'Which shard key spreads writes evenly across 8 database shards?',
          options: [
            {
              id: 'date-shard',
              label: 'Shard by created_date (Day)',
              detail: 'Put all of today\'s rows on one shard.',
              isCorrect: false,
              failureReason: 'Hot shard guaranteed! 100% of today\'s live writes hammer a single shard while the other 7 shards sit idle.',
            },
            {
              id: 'tenant-shard',
              label: 'Hash Shard by workspace_id',
              detail: 'Co-locates each customer\'s data on one shard while spreading tenants evenly.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'db-t1',
          name: 'Sequential B-Tree Write Locality',
          target: 'Zero random page-split thrashing',
          requiredSlotId: 'pk-strategy',
          passDetail: 'Time-ordered UUIDv7 appends cleanly to the rightmost B-Tree leaf page.',
        },
        {
          id: 'db-t2',
          name: 'Sub-10ms Filtered Feed Query',
          target: 'Eliminate O(N) table scan',
          requiredSlotId: 'index-design',
          passDetail: 'Composite index serves workspace timelines in ~3ms with index-only scans.',
        },
        {
          id: 'db-t3',
          name: 'Balanced Write Distribution',
          target: '< 20% load per shard',
          requiredSlotId: 'shard-key',
          passDetail: 'Consistent hashing on workspace_id distributes writes across all 8 shards.',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-hld2-1',
        prompt: 'Why is OFFSET 50000 LIMIT 20 dangerous on a table with millions of rows?',
        options: [
          {
            id: 'a',
            label: 'The database still scans and discards 50,000 rows, plus live inserts cause duplicate items',
            isCorrect: true,
            explanation: 'Exactly right! Always use cursor-based pagination (WHERE id < last_seen_id LIMIT 20) for O(log N) seeks.',
          },
          {
            id: 'b',
            label: 'SQL does not support OFFSET values above 10,000',
            isCorrect: false,
            explanation: 'SQL supports arbitrary OFFSETs, but performance degrades linearly as pages get deeper.',
          },
        ],
      },
    ],
  },
  {
    id: 'hld-3',
    unitNumber: 1,
    unitTitle: 'HLD Fundamentals',
    lessonNumber: '1.3',
    title: 'Caching, CDN & Stampede Defense',
    level: 'Beginner',
    duration: '6 min',
    conceptHeadline: 'Serve hot data in 1ms—and ensure cache expiration never melts your database.',
    conceptSummary:
      'Caching follows the 80/20 rule: 20% of objects receive 80% of traffic. Static assets and public pages belong at the CDN edge (~15ms), while dynamic hot records belong in Redis (~1ms). Senior engineers always guard against the Cache Stampede (Thundering Herd) when a popular key expires.',
    keyTakeaways: [
      'CDN offloads static files and media bytes before requests even reach your cloud region.',
      'Cache-Aside (Lazy Loading) keeps only actively requested items in RAM with explicit TTLs.',
      'Singleflight coalescing + jittered TTL prevents 5,000 simultaneous cache misses from hitting Postgres at once.',
    ],
    visualFlow: ['Client Browser', 'CDN Edge PoP (Static)', 'App Singleflight Lock', 'Redis L2 (Jittered TTL)', 'Database Fallback'],
    exercise: {
      kind: 'arch-builder',
      scenarioTitle: 'Mission: Defend Against a Viral Cache Stampede',
      scenarioBrief:
        'A trending product page gets 50,000 req/s. Every 5 minutes when its Redis key expires, your database freezes for 12 seconds. Configure all 3 caching tiers to eliminate the outage.',
      incomingTrafficLabel: '50,000 req/s · 98% Read Spike',
      slots: [
        {
          id: 'media-tier',
          slotName: 'Tier 1 · Product Images & Static Assets',
          prompt: 'How should 2 MB product photos be delivered globally?',
          options: [
            {
              id: 'api-stream',
              label: 'Stream Images Through App Servers',
              detail: 'Read blobs from DB/S3 inside API pods on every GET.',
              isCorrect: false,
              failureReason: 'Saturates API network bandwidth and adds 150ms cross-continent latency.',
            },
            {
              id: 'cdn-edge',
              label: 'Object Storage (S3) + Global CDN Edge',
              detail: 'Serve immutable hashed assets directly from edge PoPs.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'cache-pattern',
          slotName: 'Tier 2 · Dynamic API Caching Strategy',
          prompt: 'How should product metadata be cached in Redis?',
          options: [
            {
              id: 'no-ttl',
              label: 'Cache Forever with No TTL or Eviction',
              detail: 'Store every SKU in Redis indefinitely.',
              isCorrect: false,
              failureReason: 'Redis runs out of RAM (OOM crashes) and serves stale prices forever.',
            },
            {
              id: 'cache-aside-jitter',
              label: 'Cache-Aside + LRU Eviction + Jittered TTL',
              detail: 'Randomize TTL (e.g., 300s ± 30s) so keys never expire in lockstep.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'stampede-guard',
          slotName: 'Tier 3 · Hot-Key Expiration Protection',
          prompt: '5,000 requests miss on the exact same viral product key at once. How do you protect Postgres?',
          options: [
            {
              id: 'raw-miss',
              label: 'Let All 5,000 Requests Query Postgres',
              detail: 'Each miss runs SELECT * FROM products WHERE id = 42.',
              isCorrect: false,
              failureReason: 'Thundering Herd! 5,000 identical queries exhaust the DB connection pool and cause a cascading outage.',
            },
            {
              id: 'singleflight',
              label: 'Singleflight Coalescing / Mutex Refresh',
              detail: 'Only 1 request queries Postgres per key while the other 4,999 await its result.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'c-t1',
          name: 'Zero Media Bandwidth on API Fleet',
          target: 'Edge latency < 25ms',
          requiredSlotId: 'media-tier',
          passDetail: 'CDN absorbs 95%+ of image traffic close to users.',
        },
        {
          id: 'c-t2',
          name: 'Bounded Redis Memory & Freshness',
          target: 'Zero OOM / synchronized expiry spikes',
          requiredSlotId: 'cache-pattern',
          passDetail: 'Cache-Aside with LRU and jittered TTL keeps working set hot and bounded.',
        },
        {
          id: 'c-t3',
          name: 'Stampede Immunity',
          target: '1 DB query per expired hot key',
          requiredSlotId: 'stampede-guard',
          passDetail: 'Singleflight collapses 5,000 simultaneous misses into a single database read.',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-hld3-1',
        prompt: 'Which workload should NEVER use Write-Back (Write-Behind) caching?',
        options: [
          {
            id: 'a',
            label: 'Video view counters',
            isCorrect: false,
            explanation: 'View counters tolerate slight loss on crash and benefit massively from write batching.',
          },
          {
            id: 'b',
            label: 'Financial bank account transfers',
            isCorrect: true,
            explanation: 'Correct! If a Write-Back cache node crashes before flushing to disk, committed money transfers would be lost.',
          },
        ],
      },
    ],
  },
  {
    id: 'hld-4',
    unitNumber: 1,
    unitTitle: 'HLD Fundamentals',
    lessonNumber: '1.4',
    title: 'Async Queues, Outbox & Fault Resilience',
    level: 'Intermediate',
    duration: '7 min',
    conceptHeadline: 'Decouple slow work from user latency and eliminate dual-write data loss.',
    conceptSummary:
      'Whenever an API must save an order AND send an email AND update search, doing all three synchronously ties your uptime to the slowest dependency. Push slow side effects to Kafka/SQS—and use the Transactional Outbox pattern plus idempotent consumers so crashes never lose or duplicate events.',
    keyTakeaways: [
      'Return fast (HTTP 202 / 200) after committing primary state; process emails, indexing, and webhooks asynchronously.',
      'Never write to DB and publish to Kafka as two separate calls—a crash between them loses events (use Transactional Outbox).',
      'Always route repeatedly failing poison-pill messages to a Dead-Letter Queue (DLQ) so healthy messages keep moving.',
    ],
    visualFlow: ['API Commit + Outbox Row', 'CDC / Relay Worker', 'Kafka Partitioned Topic', 'Idempotent Consumers', 'Dead-Letter Queue (DLQ)'],
    exercise: {
      kind: 'arch-builder',
      scenarioTitle: 'Mission: Make Order Checkout Fast & Crash-Proof',
      scenarioBrief:
        'Right now, checkout calls Postgres, then synchronously calls SendGrid and Elasticsearch. When SendGrid slows down to 8 seconds, checkout times out and customers lose orders.',
      incomingTrafficLabel: '4,000 Checkouts/sec · Flaky Email Provider',
      slots: [
        {
          id: 'decouple',
          slotName: 'Step 1 · Checkout Response Path',
          prompt: 'How should checkout trigger confirmation emails and search updates?',
          options: [
            {
              id: 'sync-rpc',
              label: 'Synchronous HTTP Calls Inside Checkout',
              detail: 'Wait for SendGrid and Elasticsearch before returning 200 OK.',
              isCorrect: false,
              failureReason: 'SendGrid\'s 8-second slowdown stalls every checkout thread and causes platform-wide 504 timeouts.',
            },
            {
              id: 'kafka-async',
              label: 'Publish Event to Kafka Async Bus',
              detail: 'Return checkout response in 30ms; email/search workers process independently.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'dual-write',
          slotName: 'Step 2 · Crash Consistency (DB + Event)',
          prompt: 'What if the app crashes right after committing to Postgres but BEFORE publishing to Kafka?',
          options: [
            {
              id: 'two-calls',
              label: 'Separate DB.save() then Kafka.publish()',
              detail: 'Hope the server doesn\'t crash between lines 10 and 11.',
              isCorrect: false,
              failureReason: 'Dual-write bug! The order is charged in Postgres, but no Kafka event is emitted—customer never gets a receipt.',
            },
            {
              id: 'outbox',
              label: 'Transactional Outbox Table + CDC Relay',
              detail: 'Insert order + outbox event in ONE atomic SQL transaction; relay tails WAL to Kafka.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'poison-pill',
          slotName: 'Step 3 · Malformed Event Handling',
          prompt: 'One corrupted message throws an exception in your Email Worker. How do you stop it blocking the partition?',
          options: [
            {
              id: 'infinite-retry',
              label: 'Retry Forever on Same Partition',
              detail: 'Never advance Kafka offset until the message succeeds.',
              isCorrect: false,
              failureReason: 'Head-of-line blocking! One malformed JSON event freezes 100,000 valid customer emails behind it.',
            },
            {
              id: 'dlq',
              label: 'Bounded Retries + Dead-Letter Queue (DLQ)',
              detail: 'Retry 3x with backoff, then park in DLQ with alert so healthy traffic flows.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'q-t1',
          name: 'Checkout p99 Isolated from Email Outage',
          target: 'Checkout < 50ms even if SendGrid is down',
          requiredSlotId: 'decouple',
          passDetail: 'Kafka decouples critical checkout from slow third-party providers.',
        },
        {
          id: 'q-t2',
          name: 'Zero Lost Events on Server Crash',
          target: 'Atomic state + event emission',
          requiredSlotId: 'dual-write',
          passDetail: 'Transactional Outbox eliminates dual-write drift completely.',
        },
        {
          id: 'q-t3',
          name: 'Poison-Pill Resilience',
          target: 'Zero partition stalls',
          requiredSlotId: 'poison-pill',
          passDetail: 'DLQ quarantines bad payloads while healthy orders continue processing.',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-hld4-1',
        prompt: 'Because Kafka guarantees At-Least-Once delivery, what MUST every consumer worker implement?',
        options: [
          {
            id: 'a',
            label: 'Idempotency (deduplicating on event_id so processing twice has no duplicate side effects)',
            isCorrect: true,
            explanation: 'Correct! Network blips or consumer rebalances will redeliver events; idempotency makes retries completely safe.',
          },
          {
            id: 'b',
            label: 'Disable consumer acknowledgments',
            isCorrect: false,
            explanation: 'Disabling commits causes the entire topic to replay endlessly on restart.',
          },
        ],
      },
    ],
  },

  // ================= UNIT 2: MOST ASKED HLD BUILDS =================
  {
    id: 'hld-5',
    unitNumber: 2,
    unitTitle: 'HLD Builds',
    lessonNumber: '2.1',
    title: 'Build a URL Shortener (TinyURL)',
    level: 'Beginner',
    duration: '7 min',
    conceptHeadline: 'Zero-collision Base62 IDs + sub-15ms Redis redirects for a 100:1 read-heavy workload.',
    conceptSummary:
      'TinyURL is the #1 starter HLD interview question. With 62 characters (a-z, A-Z, 0-9), a 7-character code yields 62^7 = 3.5 trillion unique links. Avoid MD5 collision loops by issuing pre-allocated ID ranges encoded in Base62, caching hot links in Redis, and choosing HTTP 301 vs 302 intentionally.',
    keyTakeaways: [
      '100:1 Read:Write ratio means Redis Cache-Aside will serve ~90%+ of redirects in under 2ms.',
      'Distributed Range Counters (or Snowflake IDs) -> Base62 guarantee zero collisions without DB lookup loops.',
      'HTTP 301 lets browsers cache redirects (less load, no analytics); HTTP 302 hits your server every click (accurate analytics).',
    ],
    visualFlow: ['POST /shorten', 'Range Counter -> Base62', 'DB Write', 'GET /{code} -> Redis (1ms)', 'HTTP 302 + Async Kafka Click'],
    exercise: {
      kind: 'arch-builder',
      scenarioTitle: 'Build Challenge: TinyURL with Live Click Analytics',
      scenarioBrief:
        'Design TinyURL handling 12,000 peak redirects/sec with accurate click-count tracking and zero hash collisions.',
      incomingTrafficLabel: '12,000 Redirects/s · 120 Creates/s',
      slots: [
        {
          id: 'id-gen',
          slotName: 'Component 1 · Short Code Generator',
          prompt: 'How do you generate guaranteed-unique 7-character short codes at scale?',
          options: [
            {
              id: 'md5-trunc',
              label: 'Truncate MD5(url) to 7 Chars Without Check',
              detail: 'Hash URL and take first 7 chars blindly.',
              isCorrect: false,
              failureReason: 'Hash collisions silently overwrite another user\'s existing short link!',
            },
            {
              id: 'base62-range',
              label: 'Distributed ID Range Counter + Base62',
              detail: 'App nodes reserve disjoint ranges (1M–2M) and Base62-encode in memory.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'redirect-code',
          slotName: 'Component 2 · Redirect HTTP Status',
          prompt: 'Product requires accurate click analytics for every link. Which HTTP redirect do you return?',
          options: [
            {
              id: 'http-301',
              label: 'HTTP 301 Moved Permanently',
              detail: 'Browsers cache the redirect permanently and bypass our servers.',
              isCorrect: false,
              failureReason: 'Repeat clicks never reach our servers, breaking click analytics completely.',
            },
            {
              id: 'http-302',
              label: 'HTTP 302 Found + Async Kafka Click Event',
              detail: 'Hits Redis redirect tier cleanly and streams click events asynchronously.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'read-tier',
          slotName: 'Component 3 · Redirect Lookup Layer',
          prompt: 'How do you serve 12,000 redirects/sec in under 15ms?',
          options: [
            {
              id: 'direct-sql',
              label: 'Query Disk Database + Synchronous Click UPDATE',
              detail: 'Run SELECT then UPDATE clicks = clicks + 1 on every redirect.',
              isCorrect: false,
              failureReason: 'Row-lock contention on viral links turns a fast read endpoint into a write bottleneck.',
            },
            {
              id: 'redis-lookup',
              label: 'Redis Cache-Aside (short_code -> long_url)',
              detail: 'In-memory O(1) redirect lookup; DB only sees cold misses.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'url-t1',
          name: 'Zero Code Collisions',
          target: '3.5 trillion collision-free codes',
          requiredSlotId: 'id-gen',
          passDetail: 'Disjoint Base62 counter ranges eliminate collision checks entirely.',
        },
        {
          id: 'url-t2',
          name: 'Accurate Click Analytics',
          target: '100% clicks recorded asynchronously',
          requiredSlotId: 'redirect-code',
          passDetail: 'HTTP 302 routes through edge/app and logs clicks off the critical path.',
        },
        {
          id: 'url-t3',
          name: 'Sub-15ms Redirect p99',
          target: 'Zero DB write lock contention',
          requiredSlotId: 'read-tier',
          passDetail: 'Redis serves hot redirects in ~1.5ms without touching disk.',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-hld5-1',
        prompt: 'Why is a 7-character Base62 code preferred over Base10 (digits only)?',
        options: [
          {
            id: 'a',
            label: '62^7 gives 3.5 trillion combinations vs only 10 million for 7 digits',
            isCorrect: true,
            explanation: 'Exactly! Base62 packs over 350,000x more capacity into the same compact 7-character URL.',
          },
          {
            id: 'b',
            label: 'Browsers cannot parse numeric URLs',
            isCorrect: false,
            explanation: 'Browsers handle digits fine; Base62 is purely about compact keyspace density.',
          },
        ],
      },
    ],
  },
  {
    id: 'hld-6',
    unitNumber: 2,
    unitTitle: 'HLD Builds',
    lessonNumber: '2.2',
    title: 'Build a Distributed Rate Limiter',
    level: 'Beginner',
    duration: '6 min',
    conceptHeadline: 'Enforce sub-3ms API quotas atomically at the edge without race conditions.',
    conceptSummary:
      'Rate limiters sit on the hot path of every API request. Fixed Windows suffer from 2x spikes at minute boundaries; Sliding Window Logs consume too much RAM. Combining a Sliding Window Counter with an atomic Redis Lua script gives O(1) memory, sub-millisecond checks, and zero race conditions.',
    keyTakeaways: [
      'Always place rate limiting inside the API Gateway / Reverse Proxy before requests hit backend services.',
      'Use Redis Lua scripts so check-and-increment runs atomically—separate GET + INCR leaks bursts under concurrency.',
      'Decide Fail-Open (allow traffic with local fallback) vs Fail-Closed (block) when Redis is unreachable.',
    ],
    visualFlow: ['Client API Call', 'API Gateway Middleware', 'Atomic Redis Lua Script', 'Allow (200) or Reject (429)', 'Fail-Open Local Fallback'],
    exercise: {
      kind: 'arch-builder',
      scenarioTitle: 'Build Challenge: 1M Checks/sec API Gateway Limiter',
      scenarioBrief:
        'Protect your SaaS API from abusive scrapers without slowing down paying customers or leaking double-spikes at minute boundaries.',
      incomingTrafficLabel: '1,000,000 Checks/sec · Multi-Gateway',
      slots: [
        {
          id: 'algo',
          slotName: 'Component 1 · Rate Limiting Algorithm',
          prompt: 'Which algorithm prevents 2x boundary spikes while using O(1) memory per user?',
          options: [
            {
              id: 'fixed-window',
              label: 'Fixed 1-Minute Window Counter',
              detail: 'Reset counter sharply at :00 seconds.',
              isCorrect: false,
              failureReason: 'Burst exploit: attacker sends 100 reqs at 00:59 and 100 at 01:00 -> 200 reqs in 2 seconds!',
            },
            {
              id: 'sliding-counter',
              label: 'Sliding Window Counter',
              detail: 'Weighted blend of previous + current minute using just 2 integers.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'atomicity',
          slotName: 'Component 2 · Concurrency & Race Guard',
          prompt: '20 gateways check the same API key simultaneously. How do you prevent race conditions?',
          options: [
            {
              id: 'get-then-incr',
              label: 'Separate Redis GET then Redis INCR in App',
              detail: 'Read count over network, compare in JS/Go, then increment.',
              isCorrect: false,
              failureReason: 'Read-modify-write race condition! Concurrent gateways read 99 at once and let 15 extra requests slip through.',
            },
            {
              id: 'redis-lua',
              label: 'Atomic Redis Lua Script (Single RTT)',
              detail: 'Executes check + increment indivisibly on Redis\'s single thread.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'outage-policy',
          slotName: 'Component 3 · Redis Outage Behavior',
          prompt: 'Redis becomes unreachable for 30 seconds during a routine failover. What should gateways do for normal SaaS APIs?',
          options: [
            {
              id: 'block-all',
              label: 'Return HTTP 500 to Every Paying Customer',
              detail: 'Hard fail-closed across all endpoints.',
              isCorrect: false,
              failureReason: 'A 30-second cache blip turns into a total customer-facing outage.',
            },
            {
              id: 'fail-open-local',
              label: 'Fail-Open with Conservative Per-Node Local Cap',
              detail: 'Trip circuit breaker to local in-memory token bucket until Redis recovers.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'rl-t1',
          name: 'Boundary Burst Protection',
          target: 'No 2x window-edge spikes',
          requiredSlotId: 'algo',
          passDetail: 'Sliding Window Counter smooths boundary transitions in O(1) RAM.',
        },
        {
          id: 'rl-t2',
          name: 'Concurrent Race Safety',
          target: 'Strict atomic quota enforcement',
          requiredSlotId: 'atomicity',
          passDetail: 'Redis Lua script eliminates read-modify-write races across gateways.',
        },
        {
          id: 'rl-t3',
          name: 'High Availability During Redis Failover',
          target: 'Zero customer downtime on cache blip',
          requiredSlotId: 'outage-policy',
          passDetail: 'Circuit breaker smoothly falls back to local token buckets.',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-hld6-1',
        prompt: 'What HTTP status code and header should a well-behaved rate limiter return when rejecting a request?',
        options: [
          {
            id: 'a',
            label: 'HTTP 429 Too Many Requests with Retry-After and X-RateLimit-Remaining headers',
            isCorrect: true,
            explanation: 'Correct! Standard 429 + Retry-After lets well-behaved SDKs back off cleanly.',
          },
          {
            id: 'b',
            label: 'HTTP 404 Not Found',
            isCorrect: false,
            explanation: '404 misleads clients into thinking the endpoint was deleted.',
          },
        ],
      },
    ],
  },
  {
    id: 'hld-7',
    unitNumber: 2,
    unitTitle: 'HLD Builds',
    lessonNumber: '2.3',
    title: 'Build Real-Time Chat & Social News Feed',
    level: 'Intermediate',
    duration: '8 min',
    conceptHeadline: 'Combine stateful WebSockets for live chat with Hybrid Fan-Out for celebrity feeds.',
    conceptSummary:
      'Chat and Social Feeds are the two most common Intermediate HLD rounds. Chat requires persistent WebSockets mapped via Redis plus time-ordered LSM storage (Cassandra). Social Feeds require Hybrid Fan-Out: pre-push post IDs to Redis timelines for normal users, while merging celebrity posts live on read.',
    keyTakeaways: [
      'WebSocket Gateways are stateful; store user_id -> gateway_host in Redis to route incoming messages.',
      'Pure Fan-Out-on-Write breaks when a 50M-follower celebrity posts; Hybrid Fan-Out merges celebrities on read.',
      'Store only 8-byte post_ids in Redis timelines and hydrate full post bodies via bulk MGET.',
    ],
    visualFlow: ['WebSocket Gateway', 'Snowflake ID + Cassandra', 'Hybrid Fan-Out Split', 'Redis ZSET (IDs Only)', 'Read-Time Celebrity Merge'],
    exercise: {
      kind: 'arch-builder',
      scenarioTitle: 'Build Challenge: Celebrity-Proof Social Platform',
      scenarioBrief:
        'A celebrity with 40M followers just posted while 5M users are chatting live. Wire the transport, fan-out, and storage tiers so feeds load in <150ms and chat messages arrive in <100ms.',
      incomingTrafficLabel: '40M-Follower Post + 5M Live Chat Users',
      slots: [
        {
          id: 'chat-transport',
          slotName: 'Tier 1 · Live Chat Transport',
          prompt: 'How do clients send and receive real-time chat messages with <100ms latency?',
          options: [
            {
              id: 'short-poll',
              label: 'HTTP Polling Every 1 Second',
              detail: '5M clients fire GET /messages every second.',
              isCorrect: false,
              failureReason: '5,000,000 wasted HTTP requests/sec crush load balancers with empty responses.',
            },
            {
              id: 'websockets',
              label: 'Persistent WebSocket Gateways + Redis Registry',
              detail: 'Full-duplex connections routed via user_id -> gateway_id lookup.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'fanout-strategy',
          slotName: 'Tier 2 · Celebrity Feed Fan-Out',
          prompt: 'How do you deliver a 40M-follower celebrity\'s post without lagging timelines for 20 minutes?',
          options: [
            {
              id: 'pure-write',
              label: 'Pure Fan-Out-on-Write to All 40M Timelines',
              detail: 'Push post_id into 40M Redis keys immediately on publish.',
              isCorrect: false,
              failureReason: 'Celebrity hotkey meltdown! 40M Redis writes saturate worker queues and stall normal users.',
            },
            {
              id: 'hybrid-fanout',
              label: 'Hybrid Fan-Out (Write for Normal, Read-Merge for Celebrities)',
              detail: 'Normal users push on write; celebrity outbox merges dynamically at feed read time.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'timeline-payload',
          slotName: 'Tier 3 · Redis Timeline Storage Format',
          prompt: 'What should each user\'s Redis timeline Sorted Set store?',
          options: [
            {
              id: 'full-json',
              label: 'Full Duplicated Post JSON + Author Bio + Like Counts',
              detail: 'Copy 4 KB JSON object into every follower\'s Redis list.',
              isCorrect: false,
              failureReason: 'Explodes RAM costs by 500x and leaves stale edits/deleted posts stranded across millions of timelines.',
            },
            {
              id: 'ids-only',
              label: '8-Byte Snowflake post_ids + Bulk MGET Hydration',
              detail: 'Keep timelines tiny in RAM; hydrate fresh post payloads in one batch MGET.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'cf-t1',
          name: 'Sub-100ms Chat Delivery',
          target: 'Zero empty polling overhead',
          requiredSlotId: 'chat-transport',
          passDetail: 'Persistent WebSocket Gateways push messages instantly.',
        },
        {
          id: 'cf-t2',
          name: 'Celebrity Post Stability',
          target: 'Zero fan-out queue lag on 40M-follower post',
          requiredSlotId: 'fanout-strategy',
          passDetail: 'Hybrid Fan-Out bypasses 40M writes and merges celebrity posts in <15ms on read.',
        },
        {
          id: 'cf-t3',
          name: 'RAM Efficiency & Fresh Edits',
          target: '< 7 KB RAM per active timeline',
          requiredSlotId: 'timeline-payload',
          passDetail: 'ID-only timelines keep RAM tiny and reflect edits/deletes immediately.',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-hld7-1',
        prompt: 'Why is Cassandra/ScyllaDB often chosen over PostgreSQL for storing billions of chat messages?',
        options: [
          {
            id: 'a',
            label: 'LSM-Tree append writes handle huge write throughput and partition cleanly by (channel_id, message_id DESC)',
            isCorrect: true,
            explanation: 'Correct! Chat history is append-heavy and almost always queried by recent messages inside one channel.',
          },
          {
            id: 'b',
            label: 'Cassandra supports complex multi-table SQL joins faster than Postgres',
            isCorrect: false,
            explanation: 'Wide-column LSM stores do not support SQL joins—you denormalize by access pattern instead.',
          },
        ],
      },
    ],
  },
  {
    id: 'hld-8',
    unitNumber: 2,
    unitTitle: 'HLD Builds',
    lessonNumber: '2.4',
    title: 'Build Uber, Notion & Stripe Systems',
    level: 'Senior',
    duration: '8 min',
    conceptHeadline: 'Staff-level systems hinge on domain-specific primitives: H3 spatial grids, CRDT sync, and double-entry ledgers.',
    conceptSummary:
      'Top senior prompts move past generic CRUD. Uber needs in-memory H3 hexagonal spatial indexes + atomic driver locks; Notion needs recursive block trees + CRDT/fractional indexing; Stripe needs idempotency keys + immutable double-entry ledgers without holding DB transactions open across network calls.',
    keyTakeaways: [
      'Never write 500k/sec Uber GPS pings directly to SQL disk—update an in-memory H3/Redis Geo index.',
      'In Notion-like workspaces, use fractional indexing ("a0V") so dragging a block updates 1 row instead of 500.',
      'In Stripe-like payment flows, NEVER hold a Postgres transaction open while calling an external bank API.',
    ],
    visualFlow: ['H3 Hex Spatial Index', 'Atomic Driver Lock (NX EX)', 'Block Tree + Fractional Rank', 'Idempotency Key Guard', 'Double-Entry Integer Ledger'],
    exercise: {
      kind: 'arch-builder',
      scenarioTitle: 'Senior Challenge: Solve 3 Staff-Level Failure Modes',
      scenarioBrief:
        'You are in a final Senior/Staff loop. Solve the core bottleneck in Uber (spatial matching), Notion (block reordering), and Stripe (external bank calls).',
      incomingTrafficLabel: 'Staff Loop · 3 Hard Domain Constraints',
      slots: [
        {
          id: 'uber-geo',
          slotName: 'System 1 · Uber Live Driver Tracking (500k GPS/s)',
          prompt: 'Where should live driver GPS updates every 4 seconds be written and queried?',
          options: [
            {
              id: 'sql-latlng',
              label: 'UPDATE drivers SET lat=?, lng=? in PostgreSQL',
              detail: 'Query nearby drivers with full bounding-box SQL scans.',
              isCorrect: false,
              failureReason: '500k SQL UPDATEs/sec destroys disk IOPS and causes massive MVCC vacuum bloat.',
            },
            {
              id: 'h3-memory',
              label: 'Geo-Sharded In-Memory H3 / Redis GEO Index',
              detail: 'Update RAM cell index in <1ms; flush batched trip breadcrumbs async to Kafka.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'notion-order',
          slotName: 'System 2 · Notion Collaborative Block Reordering',
          prompt: 'A user drags a block to the top of a 1,000-block page. How do you avoid updating 1,000 rows?',
          options: [
            {
              id: 'int-pos',
              label: 'Dense Integer Positions (1, 2, 3... 1000)',
              detail: 'Shift position = position + 1 on all 999 sibling blocks.',
              isCorrect: false,
              failureReason: 'Locking and rewriting 999 rows causes huge write amplification and merge conflicts under concurrent edits.',
            },
            {
              id: 'fractional-idx',
              label: 'Fractional Indexing ("a0", "a0V", "a1")',
              detail: 'Generate a midpoint lexicographic rank string updating just 1 row in O(1).',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
        {
          id: 'stripe-psp',
          slotName: 'System 3 · Stripe External Bank Gateway Call',
          prompt: 'How do you structure the database transaction around an external 5-second Visa/PSP HTTP call?',
          options: [
            {
              id: 'open-tx',
              label: 'BEGIN TX -> Call Bank HTTP -> COMMIT TX',
              detail: 'Keep the PostgreSQL transaction open until the bank responds.',
              isCorrect: false,
              failureReason: 'Exhausts the DB connection pool in seconds if the bank slows down, crashing unrelated checkouts!',
            },
            {
              id: 'state-machine',
              label: 'Short TX (PENDING) -> Call PSP with Idempotency Key -> Short TX (CAPTURED)',
              detail: 'Zero DB locks held during external network I/O; safe across retries.',
              isCorrect: true,
              failureReason: '',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'sr-t1',
          name: 'Uber 500k GPS/sec Ingestion',
          target: 'Sub-50ms nearby driver radius search',
          requiredSlotId: 'uber-geo',
          passDetail: 'In-memory H3 spatial cells handle 500k writes/s and 7-cell neighbor lookups effortlessly.',
        },
        {
          id: 'sr-t2',
          name: 'Notion O(1) Block Reorder',
          target: '1 row updated per drag-and-drop',
          requiredSlotId: 'notion-order',
          passDetail: 'Fractional indexing eliminates cascading sibling updates and concurrent lock contention.',
        },
        {
          id: 'sr-t3',
          name: 'Stripe Connection Pool Safety',
          target: '0ms DB lock held during external HTTP',
          requiredSlotId: 'stripe-psp',
          passDetail: 'Durable payment state machine isolates external PSP latency from Postgres.',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-hld8-1',
        prompt: 'In an immutable double-entry ledger, how do you fix a $50 overcharge that was already posted?',
        options: [
          {
            id: 'a',
            label: 'Insert a new reversing journal entry for $50 rather than running SQL UPDATE/DELETE',
            isCorrect: true,
            explanation: 'Correct! Ledgers are strictly append-only for financial auditability and reconciliation.',
          },
          {
            id: 'b',
            label: 'Run DELETE FROM ledger_entries WHERE transaction_id = ...',
            isCorrect: false,
            explanation: 'Deleting posted financial records destroys audit trails and fails compliance/reconciliation.',
          },
        ],
      },
    ],
  },

  // ================= UNIT 3: LLD FUNDAMENTALS =================
  {
    id: 'lld-1',
    unitNumber: 3,
    unitTitle: 'LLD Fundamentals',
    lessonNumber: '3.1',
    title: 'OOP Pillars & Composition Over Inheritance',
    level: 'Beginner',
    duration: '6 min',
    conceptHeadline: 'Protect invariants with encapsulation and snap behaviors together via interfaces.',
    conceptSummary:
      'Low-Level Design evaluates how maintainable and bug-resistant your code is. Beginners often expose public mutable fields or create deep 4-level inheritance trees that break when requirements shift. Instead, enforce invariants inside private domain methods and compose pluggable interfaces.',
    keyTakeaways: [
      'Encapsulation prevents external callers from putting objects into invalid states (like negative balances).',
      'Program to interfaces (PaymentProcessor) instead of concrete classes (StripeClient).',
      'Prefer Composition ("has-a" Strategy) over deep Inheritance ("is-a" subclass explosions).',
    ],
    visualFlow: ['Private Domain State', 'Invariant-Guarded Methods', 'Small Clean Interfaces', 'Constructor Injection', 'Swappable Behaviors'],
    exercise: {
      kind: 'lld-code',
      scenarioTitle: 'Code Lab: Fix Unprotected Wallet & Rigid Subclassing',
      scenarioBrief:
        'A junior engineer wrote a Wallet class where any caller can set balance to -500, and hardcoded Stripe inside CheckoutService. Apply the 2 fixes below and run the unit test suite.',
      baseCodeTemplate: `class Wallet {
{{encapsulation_slot}}
}

class CheckoutService {
{{composition_slot}}
  checkout(wallet: Wallet, amountCents: number) {
    wallet.debit(amountCents);
    return this.processor.charge(amountCents);
  }
}`,
      slots: [
        {
          id: 'encapsulation_slot',
          label: 'Fix 1 · Protect Wallet Balance Invariant',
          bugDescription: 'Currently `public balanceCents` lets any caller set `wallet.balanceCents = -500`.',
          options: [
            {
              id: 'public-field',
              label: 'Keep public balanceCents field',
              codeReplacement: `  public balanceCents = 0;
  debit(amount: number) { this.balanceCents -= amount; }`,
              isCorrect: false,
              feedback: 'Callers can bypass validation and overdraft the wallet below zero!',
            },
            {
              id: 'private-guarded',
              label: 'Private balanceCents + guarded debit() validation',
              codeReplacement: `  private balanceCents = 0;
  debit(amount: number) {
    if (amount <= 0 || amount > this.balanceCents) throw new Error("Invalid debit");
    this.balanceCents -= amount;
  }`,
              isCorrect: true,
              feedback: 'Encapsulation guarantees the wallet can never enter a negative or invalid state.',
            },
          ],
        },
        {
          id: 'composition_slot',
          label: 'Fix 2 · Decouple Checkout from Concrete Stripe',
          bugDescription: 'Currently `private processor = new StripeClient()` breaks unit tests and blocks adding PayPal.',
          options: [
            {
              id: 'hardcoded-stripe',
              label: 'Instantiate `new StripeClient()` inside CheckoutService',
              codeReplacement: `  private processor = new StripeClient(); // Tightly coupled!`,
              isCorrect: false,
              feedback: 'Tight coupling prevents mocking in tests and forces editing CheckoutService to add PayPal.',
            },
            {
              id: 'inject-interface',
              label: 'Inject `PaymentProcessor` interface via constructor',
              codeReplacement: `  constructor(private readonly processor: PaymentProcessor) {}`,
              isCorrect: true,
              feedback: 'Dependency injection via interface makes CheckoutService extensible and trivially testable.',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'oop-t1',
          name: 'testRejectsOverdraftDebit()',
          assertion: 'wallet.debit(9999) throws Invalid debit error',
          requiredSlotId: 'encapsulation_slot',
        },
        {
          id: 'oop-t2',
          name: 'testSwapsMockPaymentProcessor()',
          assertion: 'CheckoutService accepts MockProcessor & PayPalProcessor without code edits',
          requiredSlotId: 'composition_slot',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-lld1-1',
        prompt: 'Why is Composition ("ParkingLot has a PricingStrategy") preferred over Inheritance ("WeekendParkingLot extends ParkingLot")?',
        options: [
          {
            id: 'a',
            label: 'You can mix and swap behaviors at runtime without creating a combinatorial explosion of subclasses',
            isCorrect: true,
            explanation: 'Spot on! Otherwise you end up with HolidayEvValetParkingLot extends EvValetParkingLot.',
          },
          {
            id: 'b',
            label: 'TypeScript and Java do not support inheritance',
            isCorrect: false,
            explanation: 'Both languages support inheritance, but shallow composition scales much cleaner in LLD.',
          },
        ],
      },
    ],
  },
  {
    id: 'lld-2',
    unitNumber: 3,
    unitTitle: 'LLD Fundamentals',
    lessonNumber: '3.2',
    title: 'SOLID Principles in Practice (SRP, OCP, DIP)',
    level: 'Beginner',
    duration: '7 min',
    conceptHeadline: 'Design modules that welcome new features without modifying battle-tested code.',
    conceptSummary:
      'SOLID is not academic trivia—it is the exact grading rubric interviewers use in LLD rounds. When an interviewer says "Now add Electric Vehicle discount pricing," Open/Closed (OCP) and Single Responsibility (SRP) determine whether you add 5 clean lines or break 3 existing classes.',
    keyTakeaways: [
      'SRP: Separate calculation, persistence, and notifications into distinct classes.',
      'OCP: Replace growing if/else type switches with polymorphic Strategy interfaces.',
      'LSP & ISP: Keep interfaces focused so no subclass has to throw NotImplementedError.',
    ],
    visualFlow: ['Spot Growing if/else', 'Extract Focused Interface', 'Add New Rule Class', 'Zero Edits to Core Engine', '100% Green Regression Tests'],
    exercise: {
      kind: 'lld-code',
      scenarioTitle: 'Code Lab: Refactor a Brittle Fee Engine to Pass SOLID',
      scenarioBrief:
        'Product wants to launch EV Surge Pricing next week. Refactor the brittle `if/else` switch and bloated printer interface to satisfy OCP and ISP.',
      baseCodeTemplate: `{{ocp_slot}}

{{isp_slot}}`,
      slots: [
        {
          id: 'ocp_slot',
          label: 'Fix 1 · Open/Closed Principle (OCP) for Vehicle Fees',
          bugDescription: 'Adding EV_CAR forces modifying the core `calculateFee()` switch every time.',
          options: [
            {
              id: 'if-else-fee',
              label: 'Add another `else if (type === "EV")` branch',
              codeReplacement: `function calculateFee(type: string, hours: number) {
  if (type === "CAR") return hours * 20;
  else if (type === "BIKE") return hours * 10;
  else if (type === "EV") return hours * 15; // Violates OCP!
}`,
              isCorrect: false,
              feedback: 'Every new vehicle type forces editing and re-testing the core pricing function.',
            },
            {
              id: 'polymorphic-fee',
              label: 'Polymorphic `FeeRule` interface + pluggable rule map',
              codeReplacement: `interface FeeRule { calculate(hours: number): number; }
class CarFeeRule implements FeeRule { calculate(h: number) { return h * 20; } }
class EvFeeRule  implements FeeRule { calculate(h: number) { return h * 15; } }`,
              isCorrect: true,
              feedback: 'Open for extension (add new rule class), closed for modification!',
            },
          ],
        },
        {
          id: 'isp_slot',
          label: 'Fix 2 · Interface Segregation (ISP) for Receipt Printers',
          bugDescription: 'EmailReceiptSender is forced to implement `printThermalPaper()` and throws an error.',
          options: [
            {
              id: 'fat-interface',
              label: 'Keep one fat `ReceiptOutput` interface and throw NotImplemented',
              codeReplacement: `interface ReceiptOutput { printThermalPaper(): void; sendEmail(): void; }
class EmailReceipt implements ReceiptOutput {
  printThermalPaper() { throw new Error("Not supported!"); }
  sendEmail() { /* ok */ }
}`,
              isCorrect: false,
              feedback: 'Violates both ISP and LSP—callers expecting a ReceiptOutput crash unexpectedly.',
            },
            {
              id: 'segregated-interface',
              label: 'Split into focused `PaperPrintable` and `EmailDeliverable`',
              codeReplacement: `interface PaperPrintable   { printThermalPaper(): void; }
interface EmailDeliverable { sendEmail(): void; }
class EmailReceipt implements EmailDeliverable { sendEmail() { /* clean */ } }`,
              isCorrect: true,
              feedback: 'Clean segregated interfaces eliminate unused stubs and runtime surprises.',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'solid-t1',
          name: 'testOcpExtendsWithoutModifyingCore()',
          assertion: 'Adding TruckFeeRule requires 0 edits to existing fee classes',
          requiredSlotId: 'ocp_slot',
        },
        {
          id: 'solid-t2',
          name: 'testIspNoUnsupportedStubMethods()',
          assertion: 'EmailReceipt implements only EmailDeliverable with zero thrown stubs',
          requiredSlotId: 'isp_slot',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-lld2-1',
        prompt: 'A `Penguin extends Bird` class overrides `fly()` by throwing `UnsupportedOperationException`. Which SOLID principle is broken?',
        options: [
          {
            id: 'a',
            label: 'Liskov Substitution Principle (LSP)',
            isCorrect: true,
            explanation: 'Correct! A subtype must honor the contract of its parent type without surprising callers with exceptions.',
          },
          {
            id: 'b',
            label: 'Single Responsibility Principle (SRP)',
            isCorrect: false,
            explanation: 'The issue here is broken substitutability of a subtype, which is specifically LSP.',
          },
        ],
      },
    ],
  },
  {
    id: 'lld-3',
    unitNumber: 3,
    unitTitle: 'LLD Fundamentals',
    lessonNumber: '3.3',
    title: 'Behavioral Patterns: Strategy, State & Observer',
    level: 'Intermediate',
    duration: '7 min',
    conceptHeadline: 'Turn tangled boolean state flags and manual notification loops into clean behavioral patterns.',
    conceptSummary:
      'Over 80% of LLD interview problems rely on just three behavioral patterns: Strategy (swappable algorithms like pricing/routing), State (clean lifecycle transitions like a Vending Machine), and Observer (event notifications like stock alerts or logger sinks).',
    keyTakeaways: [
      'Use State Pattern whenever an object behaves completely differently across lifecycle phases (Idle -> HasMoney -> Dispensing).',
      'Use Observer Pattern so producers notify N subscribers without hardcoding subscriber classes.',
      'Use Strategy Pattern when the algorithm changes independently of the host object.',
    ],
    visualFlow: ['IdleState', 'insertCoin() -> HasMoneyState', 'selectItem() -> DispensingState', 'Observer.notify(LOW_STOCK)'],
    exercise: {
      kind: 'lld-code',
      scenarioTitle: 'Code Lab: Refactor Vending Machine with State & Observer',
      scenarioBrief:
        'A Vending Machine uses 4 tangled booleans (`isIdle`, `hasCoin`, `isDispensing`, `isOutOfStock`) causing bugs where users dispense free snacks. Upgrade it to State + Observer.',
      baseCodeTemplate: `class VendingMachine {
  private state: VendingState = new IdleState();
{{state_transition_slot}}
{{observer_slot}}
}`,
      slots: [
        {
          id: 'state_transition_slot',
          label: 'Fix 1 · Delegate Actions to Active State Object',
          bugDescription: 'Boolean flags allowed `dispense()` to run before `insertCoin()` completed.',
          options: [
            {
              id: 'bool-flags',
              label: 'Use `if (this.hasCoin && !this.isDispensing)` flags',
              codeReplacement: `  dispense() {
    if (this.balance > 0) return this.dropItem(); // Forgot to check item selected!
  }`,
              isCorrect: false,
              feedback: 'Sprawling boolean checks easily miss illegal state transitions.',
            },
            {
              id: 'state-pattern',
              label: 'Delegate to `this.state.dispense(this)` (State Pattern)',
              codeReplacement: `  insertCoin(cents: number) { this.state.insertCoin(this, cents); }
  selectSlot(code: string)  { this.state.selectSlot(this, code); }
  dispense(): Item          { return this.state.dispense(this); }`,
              isCorrect: true,
              feedback: 'IdleState and HasMoneyState explicitly reject premature dispense() calls!',
            },
          ],
        },
        {
          id: 'observer_slot',
          label: 'Fix 2 · Decouple Restock & Analytics Alerts',
          bugDescription: 'Machine hardcodes `smsService.send()` inside dispense().',
          options: [
            {
              id: 'hardcode-alert',
              label: 'Call `new TwilioSms().send()` directly on low stock',
              codeReplacement: `  onLowStock(slot: string) { new TwilioSms().send("Refill " + slot); }`,
              isCorrect: false,
              feedback: 'Adding Slack or Dashboard alerts now forces editing core VendingMachine code.',
            },
            {
              id: 'observer-list',
              label: 'Maintain `StockObserver[]` list and broadcast events',
              codeReplacement: `  private observers: StockObserver[] = [];
  subscribe(obs: StockObserver) { this.observers.push(obs); }
  notifyLowStock(slot: string) { this.observers.forEach((o) => o.onLowStock(slot)); }`,
              isCorrect: true,
              feedback: 'Observer Pattern cleanly broadcasts stock alerts to any number of listeners.',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'pat-t1',
          name: 'testRejectsDispenseInIdleState()',
          assertion: 'machine.dispense() throws IllegalStateError before coin + selection',
          requiredSlotId: 'state_transition_slot',
        },
        {
          id: 'pat-t2',
          name: 'testNotifiesMultipleStockObservers()',
          assertion: 'Both OpsSlackObserver and InventoryDashboard receive low-stock event',
          requiredSlotId: 'observer_slot',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-lld3-1',
        prompt: 'What is the key structural difference between Strategy and State patterns?',
        options: [
          {
            id: 'a',
            label: 'Strategy is chosen externally by the caller and stays passive; State objects actively transition the context to the next state',
            isCorrect: true,
            explanation: 'Nailed it! That distinction is a favorite follow-up question in Senior LLD rounds.',
          },
          {
            id: 'b',
            label: 'Strategy is only for Creational logic while State is Structural',
            isCorrect: false,
            explanation: 'Both Strategy and State are Behavioral patterns.',
          },
        ],
      },
    ],
  },
  {
    id: 'lld-4',
    unitNumber: 3,
    unitTitle: 'LLD Fundamentals',
    lessonNumber: '3.4',
    title: 'Factory, Decorator, Chain & Thread Safety',
    level: 'Intermediate',
    duration: '6 min',
    conceptHeadline: 'Layer behaviors cleanly with Decorators and route multi-level pipelines with Chain of Responsibility.',
    conceptSummary:
      'Factory centralizes object creation, Decorator layers optional add-ons (like middleware or coffee toppings) without subclass explosions, and Chain of Responsibility powers Logging Frameworks and ATM cash dispensers.',
    keyTakeaways: [
      'Decorator wraps a shared interface so you can stack Logging(Auth(Retry(HttpClient))) in any order.',
      'Chain of Responsibility lets each handler process or forward a log message cleanly.',
      'Use fine-grained per-entity locks instead of one giant global lock to preserve concurrency throughput.',
    ],
    visualFlow: ['Factory.create()', 'Decorator Wrapper Stack', 'Chain: DEBUG -> INFO -> ERROR', 'Fine-Grained Entity Lock'],
    exercise: {
      kind: 'lld-code',
      scenarioTitle: 'Code Lab: Build a Stacked Decorator & Logger Chain',
      scenarioBrief:
        'Eliminate 16 coffee/middleware subclasses using Decorator and ensure ERROR logs propagate cleanly without blocking INFO handlers.',
      baseCodeTemplate: `interface Coffee { cost(): number; }
class Espresso implements Coffee { cost() { return 300; } }

{{decorator_slot}}

{{chain_slot}}`,
      slots: [
        {
          id: 'decorator_slot',
          label: 'Fix 1 · Stackable Add-Ons via Decorator Pattern',
          bugDescription: 'Creating EspressoWithOatMilkAndCaramel subclasses explodes combinatorially.',
          options: [
            {
              id: 'subclass-explosion',
              label: 'Create separate subclasses for every combo',
              codeReplacement: `class EspressoOatCaramel extends Espresso { cost() { return 475; } }`,
              isCorrect: false,
              feedback: 'With 5 add-ons you need 32 subclasses! Doesn\'t scale.',
            },
            {
              id: 'decorator-wrap',
              label: 'Wrap `Coffee` interface inside composable Decorators',
              codeReplacement: `class OatMilk implements Coffee {
  constructor(private readonly base: Coffee) {}
  cost() { return this.base.cost() + 100; }
}
// Stack dynamically: new Caramel(new OatMilk(new Espresso())).cost()`,
              isCorrect: true,
              feedback: 'Decorator supports arbitrary runtime combinations with just 1 tiny class per add-on.',
            },
          ],
        },
        {
          id: 'chain_slot',
          label: 'Fix 2 · Chain of Responsibility Forwarding',
          bugDescription: 'Handler chain stops early instead of forwarding higher-severity logs.',
          options: [
            {
              id: 'drop-next',
              label: 'Return immediately without calling `this.next`',
              codeReplacement: `abstract class LogHandler {
  handle(lvl: number, msg: string) { if (lvl === 1) console.log(msg); }
}`,
              isCorrect: false,
              feedback: 'WARN and ERROR logs are silently dropped because the chain never forwards!',
            },
            {
              id: 'forward-chain',
              label: 'Process if level matches AND forward to `this.next?.handle()`',
              codeReplacement: `abstract class LogHandler {
  protected next?: LogHandler;
  setNext(h: LogHandler) { this.next = h; return h; }
  handle(lvl: number, msg: string) {
    if (this.canHandle(lvl)) this.write(msg);
    this.next?.handle(lvl, msg);
  }
  abstract canHandle(lvl: number): boolean;
  abstract write(msg: string): void;
}`,
              isCorrect: true,
              feedback: 'Every eligible handler in the chain processes the log cleanly.',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'dc-t1',
          name: 'testDynamicDecoratorStacking()',
          assertion: 'new OatMilk(new OatMilk(new Espresso())).cost() === 500',
          requiredSlotId: 'decorator_slot',
        },
        {
          id: 'dc-t2',
          name: 'testChainForwardsErrorLogs()',
          assertion: 'ERROR log reaches both ConsoleHandler and PagerDutyErrorHandler',
          requiredSlotId: 'chain_slot',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-lld4-1',
        prompt: 'Why should an Async Log Sink wrap a File/Network sink in high-throughput apps?',
        options: [
          {
            id: 'a',
            label: 'So slow disk/network I/O never blocks the main HTTP request thread',
            isCorrect: true,
            explanation: 'Correct! Buffer logs in a bounded ring-buffer queue and flush on a background worker thread.',
          },
          {
            id: 'b',
            label: 'Because synchronous console logging cannot print strings',
            isCorrect: false,
            explanation: 'Sync logging works functionally, but adds unacceptable tail latency under load.',
          },
        ],
      },
    ],
  },

  // ================= UNIT 4: MOST ASKED LLD CODING CHALLENGES =================
  {
    id: 'lld-5',
    unitNumber: 4,
    unitTitle: 'LLD Builds',
    lessonNumber: '4.1',
    title: 'Code a Multi-Floor Parking Lot',
    level: 'Beginner',
    duration: '8 min',
    conceptHeadline: 'Combine atomic spot reservation with pluggable nearest-spot and pricing strategies.',
    conceptSummary:
      'Parking Lot is the classic starter LLD problem. Two cars entering Gate A and Gate B simultaneously must NEVER get assigned the same spot, and exit fee calculation must support Hourly, Flat-Day, or Weekend pricing via Strategy.',
    keyTakeaways: [
      'Separate EntranceGate, ParkingFloor, ParkingSpot, Ticket, and ExitGate cleanly.',
      'Reserve a spot atomically (tryReserve) BEFORE creating the Ticket to prevent race conditions.',
      'Release the spot ONLY after payment succeeds at ExitGate.',
    ],
    visualFlow: ['EntranceGate', 'SpotStrategy (MinHeap)', 'Atomic spot.tryReserve()', 'Issue Ticket', 'ExitGate -> PricingStrategy -> Release'],
    exercise: {
      kind: 'lld-code',
      scenarioTitle: 'LLD Challenge: Fix Gate Race Condition & Fee Extensibility',
      scenarioBrief:
        'Under concurrent load at Gate 1 and Gate 2, two cars occasionally receive tickets for Spot F1-04. Fix the reservation atomicity and extract PricingStrategy.',
      baseCodeTemplate: `class ParkingSpot {
  private occupied = false;
  constructor(public readonly id: string, public readonly type: SpotType) {}
{{spot_lock_slot}}
}

class ExitGate {
{{exit_pricing_slot}}
}`,
      slots: [
        {
          id: 'spot_lock_slot',
          label: 'Fix 1 · Atomic Spot Reservation Across Gates',
          bugDescription: 'Gates check `if (!spot.isOccupied)` then separately set `spot.occupied = true`, causing double assignment.',
          options: [
            {
              id: 'check-then-set',
              label: 'Keep separate `isOccupied` getter and `setOccupied(true)`',
              codeReplacement: `  isOccupied() { return this.occupied; }
  setOccupied(v: boolean) { this.occupied = v; }`,
              isCorrect: false,
              feedback: 'Check-then-act race! Gate 1 and Gate 2 both see isOccupied === false and assign the same spot.',
            },
            {
              id: 'atomic-reserve',
              label: 'Atomic `tryReserve()` check-and-claim method',
              codeReplacement: `  tryReserve(): boolean {
    if (this.occupied) return false; // Guarded by spot-level mutex in multi-threaded runtimes
    this.occupied = true;
    return true;
  }
  release(): void { this.occupied = false; }`,
              isCorrect: true,
              feedback: 'Atomic check-and-claim guarantees exactly one gate wins Spot F1-04.',
            },
          ],
        },
        {
          id: 'exit_pricing_slot',
          label: 'Fix 2 · Pluggable Exit Pricing & Safe Spot Release',
          bugDescription: 'ExitGate releases the spot BEFORE charging the card and hardcodes $5/hr.',
          options: [
            {
              id: 'release-first',
              label: 'Release spot first, then charge hardcoded $5 * hours',
              codeReplacement: `  checkout(ticket: Ticket) {
    ticket.spot.release(); // Bug: spot freed even if payment fails!
    return this.payments.charge(ticket.hours() * 5);
  }`,
              isCorrect: false,
              feedback: 'If the card declines, a new car gets directed to a spot that is still physically occupied!',
            },
            {
              id: 'strategy-then-release',
              label: 'Inject `PricingStrategy`, charge first, release spot only on PAID',
              codeReplacement: `  constructor(private readonly pricing: PricingStrategy, private readonly payments: PaymentProcessor) {}
  checkout(ticket: Ticket): Receipt {
    const fee = this.pricing.computeFee(ticket);
    const receipt = this.payments.charge(fee);
    ticket.markPaid();
    ticket.spot.release();
    return receipt;
  }`,
              isCorrect: true,
              feedback: 'Spot stays protected until payment succeeds, and pricing swaps cleanly.',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'pl-t1',
          name: 'testConcurrentGatesNeverDoubleAssignSpot()',
          assertion: 'Only 1 of 2 simultaneous gate requests claims Spot F1-04',
          requiredSlotId: 'spot_lock_slot',
        },
        {
          id: 'pl-t2',
          name: 'testSpotStaysOccupiedOnDeclinedCard()',
          assertion: 'Failed payment keeps spot occupied; WeekendPricingStrategy plugs in cleanly',
          requiredSlotId: 'exit_pricing_slot',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-lld5-1',
        prompt: 'How do you find the nearest free parking spot to Entrance Gate 2 in O(log N) instead of scanning every spot on every floor?',
        options: [
          {
            id: 'a',
            label: 'Maintain a Min-Heap of available spots ordered by distance from each entrance gate',
            isCorrect: true,
            explanation: 'Correct! Pop from the gate\'s Min-Heap in O(log N) on entry and push back on exit.',
          },
          {
            id: 'b',
            label: 'Run a triple nested loop over all buildings, floors, and spots on each car arrival',
            isCorrect: false,
            explanation: 'Linear scans do not scale well across massive multi-gate airport garages.',
          },
        ],
      },
    ],
  },
  {
    id: 'lld-6',
    unitNumber: 4,
    unitTitle: 'LLD Builds',
    lessonNumber: '4.2',
    title: 'Code Splitwise (Expense Sharing)',
    level: 'Intermediate',
    duration: '7 min',
    conceptHeadline: 'Eliminate floating-point penny drift and validate splits cleanly with Strategy.',
    conceptSummary:
      'Splitwise tests two things interviewers love: clean Strategy extensibility (Equal, Exact, Percentage) and financial precision. Splitting $10.00 across 3 people using floats yields 3.33 + 3.33 + 3.33 = $9.99 (1 cent vanishes!). Always work in integer cents and allocate remainder pennies deterministically.',
    keyTakeaways: [
      'Store all money as integer minor units (amountCents: number / BIGINT)—never floating point.',
      'Validate split invariants inside each SplitStrategy before mutating the balance sheet.',
      'Simplify group debts with two heaps (max creditor vs max debtor) to minimize transfer count.',
    ],
    visualFlow: ['Expense Input (Cents)', 'SplitStrategy.validate()', 'Integer Remainder Split', 'Atomic BalanceSheet Update', 'Two-Heap Debt Simplifier'],
    exercise: {
      kind: 'lld-code',
      scenarioTitle: 'LLD Challenge: Fix the Missing Penny & Invalid Percent Bug',
      scenarioBrief:
        'Splitting $10.00 (1000 cents) equally among 3 friends currently sums to 999 cents, and Percentage splits accept percentages totaling 120%. Fix both bugs and run tests.',
      baseCodeTemplate: `class EqualSplitStrategy implements SplitStrategy {
{{equal_cents_slot}}
}

class PercentSplitStrategy implements SplitStrategy {
{{percent_guard_slot}}
}`,
      slots: [
        {
          id: 'equal_cents_slot',
          label: 'Fix 1 · Exact Integer-Cent Equal Split (Zero Penny Loss)',
          bugDescription: 'Using `Math.floor(total / n)` loses remainder cents on $10 / 3.',
          options: [
            {
              id: 'float-div',
              label: 'Divide with `Math.floor(totalCents / users.length)`',
              codeReplacement: `  split(totalCents: number, users: string[]) {
    const share = Math.floor(totalCents / users.length); // 333 * 3 = 999!
    return users.map((u) => ({ userId: u, cents: share }));
  }`,
              isCorrect: false,
              feedback: '1 cent vanishes! 333 + 333 + 333 = 999 !== 1000 cents.',
            },
            {
              id: 'remainder-dist',
              label: 'Distribute remainder cents deterministically (334, 333, 333)',
              codeReplacement: `  split(totalCents: number, users: string[]) {
    const base = Math.floor(totalCents / users.length);
    let rem = totalCents - base * users.length;
    return users.map((u) => ({ userId: u, cents: base + (rem-- > 0 ? 1 : 0) }));
  }`,
              isCorrect: true,
              feedback: 'Sum is mathematically guaranteed to equal totalCents every single time!',
            },
          ],
        },
        {
          id: 'percent_guard_slot',
          label: 'Fix 2 · Enforce 100% Sum Invariant Before Splitting',
          bugDescription: 'Bad input `[60, 60]` overcharges group members by 20%.',
          options: [
            {
              id: 'no-check',
              label: 'Compute percentages directly without sum validation',
              codeReplacement: `  split(totalCents: number, users: string[], pcts: number[]) {
    return users.map((u, i) => ({ userId: u, cents: Math.round((totalCents * pcts[i]) / 100) }));
  }`,
              isCorrect: false,
              feedback: 'Accepts invalid percentage arrays summing to 80% or 120%, corrupting balances.',
            },
            {
              id: 'validate-100',
              label: 'Reject unless `pcts.length === users.length` and sum === 100',
              codeReplacement: `  split(totalCents: number, users: string[], pcts: number[]) {
    const sum = pcts.reduce((a, b) => a + b, 0);
    if (pcts.length !== users.length || sum !== 100) throw new Error("Percents must sum to 100");
    return users.map((u, i) => ({ userId: u, cents: Math.round((totalCents * pcts[i]) / 100) }));
  }`,
              isCorrect: true,
              feedback: 'Invalid splits fail fast before touching the balance sheet.',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'sw-t1',
          name: 'testEqualSplit1000CentsAcross3Users()',
          assertion: 'Shares [334, 333, 333] sum strictly to 1000 cents',
          requiredSlotId: 'equal_cents_slot',
        },
        {
          id: 'sw-t2',
          name: 'testRejectsInvalidPercentageSum()',
          assertion: 'split(1000, [u1, u2], [60, 60]) throws validation error',
          requiredSlotId: 'percent_guard_slot',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-lld6-1',
        prompt: 'In Splitwise debt simplification: Alice owes Bob $20 and Bob owes Carol $20. How does net-balance settlement simplify this?',
        options: [
          {
            id: 'a',
            label: 'Compute net balances (Alice: -20, Bob: 0, Carol: +20) -> 1 transfer: Alice pays Carol $20',
            isCorrect: true,
            explanation: 'Correct! Netting out intermediate zero-sum nodes cuts redundant payments dramatically.',
          },
          {
            id: 'b',
            label: 'Require all 3 users to pay each other $20 in a circle',
            isCorrect: false,
            explanation: 'That increases transactions instead of minimizing them.',
          },
        ],
      },
    ],
  },
  {
    id: 'lld-7',
    unitNumber: 4,
    unitTitle: 'LLD Builds',
    lessonNumber: '4.3',
    title: 'Code BookMyShow (Deadlock-Free Seat Locking)',
    level: 'Senior',
    duration: '8 min',
    conceptHeadline: 'Prevent double-booked seats AND circular multi-seat deadlocks under peak ticket drops.',
    conceptSummary:
      'BookMyShow is the premier Concurrency LLD problem. When two users try to book overlapping seats [A5, A6] and [A6, A5] simultaneously, unsorted lock acquisition causes a deadlock, and holding locks forever leaves abandoned carts blocking seats.',
    keyTakeaways: [
      'Always sort requested seatIds lexicographically before acquiring locks to make circular deadlocks impossible.',
      'Attach a 10-minute TTL to every temporary seat hold so abandoned checkouts release automatically.',
      'Before final booking commit, re-verify the user still owns valid non-expired locks on ALL requested seats.',
    ],
    visualFlow: ['Sort seatIds [A5, A6]', 'Verify None Locked (All-or-Nothing)', 'Acquire 10-Min TTL Lock', 'Process Payment', 'Verify Ownership -> BOOKED'],
    exercise: {
      kind: 'lld-code',
      scenarioTitle: 'LLD Challenge: Fix Multi-Seat Deadlock & Partial Lock Leak',
      scenarioBrief:
        'User 1 selects [A6, A5] while User 2 selects [A5, A6]. Fix the SeatLockManager so deadlocks are mathematically impossible and partial seat conflicts never leak locks.',
      baseCodeTemplate: `class SeatLockManager {
  private locks = new Map<string, { userId: string; expiresAt: number }>();

  lockSeats(showId: string, seatIds: string[], userId: string, ttlMs = 600_000): boolean {
    const now = Date.now();
{{canonical_sort_slot}}
{{all_or_nothing_slot}}
  }
}`,
      slots: [
        {
          id: 'canonical_sort_slot',
          label: 'Fix 1 · Eliminate Circular Wait Deadlocks',
          bugDescription: 'Locking seats in arbitrary user-click order `[A6, A5]` vs `[A5, A6]` causes deadlocks.',
          options: [
            {
              id: 'unsorted-order',
              label: 'Iterate over `seatIds` in user click order',
              codeReplacement: `    const keys = seatIds.map((id) => \`\${showId}:\${id}\`);`,
              isCorrect: false,
              feedback: 'Thread 1 locks A6 waiting for A5; Thread 2 locks A5 waiting for A6 -> classic deadlock!',
            },
            {
              id: 'sorted-order',
              label: 'Sort `seatIds` canonically before touching any lock',
              codeReplacement: `    const keys = [...seatIds].sort().map((id) => \`\${showId}:\${id}\`);`,
              isCorrect: true,
              feedback: 'Canonical global lock ordering makes circular wait mathematically impossible.',
            },
          ],
        },
        {
          id: 'all_or_nothing_slot',
          label: 'Fix 2 · Atomic All-or-Nothing Conflict Check + TTL',
          bugDescription: 'Locking Seat 1 before checking Seat 2 leaks Seat 1 if Seat 2 is already taken.',
          options: [
            {
              id: 'partial-lock',
              label: 'Lock each seat one-by-one and return false mid-loop on conflict',
              codeReplacement: `    for (const k of keys) {
      if (this.locks.has(k)) return false; // Leaked earlier seats & ignores expired TTL!
      this.locks.set(k, { userId, expiresAt: now + ttlMs });
    }
    return true;`,
              isCorrect: false,
              feedback: 'Leaks partial locks on conflict and fails to reclaim expired 10-minute holds!',
            },
            {
              id: 'validate-then-commit',
              label: 'Pre-validate ALL keys (respecting expired TTL) before writing locks',
              codeReplacement: `    for (const k of keys) {
      const cur = this.locks.get(k);
      if (cur && cur.expiresAt > now && cur.userId !== userId) return false;
    }
    for (const k of keys) this.locks.set(k, { userId, expiresAt: now + ttlMs });
    return true;`,
              isCorrect: true,
              feedback: 'Zero partial lock leaks, expired holds are reclaimed cleanly, and retries by same user succeed.',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'bms-t1',
          name: 'testZeroDeadlockOnReversedSeatSelection()',
          assertion: 'Concurrent [A6, A5] and [A5, A6] lock in identical canonical order',
          requiredSlotId: 'canonical_sort_slot',
        },
        {
          id: 'bms-t2',
          name: 'testNoPartialLockLeakAndReclaimsExpiredTTL()',
          assertion: 'Conflicting multi-seat request leaves 0 orphan locks; expired holds are reclaimable',
          requiredSlotId: 'all_or_nothing_slot',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-lld7-1',
        prompt: 'User A holds a 10-minute lock on Seat A5, takes 11 minutes to enter their card, and clicks Pay. What must BookingService verify before confirming?',
        options: [
          {
            id: 'a',
            label: 'Re-verify inside the booking transaction that User A still holds a valid non-expired lock on A5 (otherwise refund & reject)',
            isCorrect: true,
            explanation: 'Correct! User B may have legitimately acquired A5 at minute 10:05. Always re-verify lock ownership on commit.',
          },
          {
            id: 'b',
            label: 'Confirm the booking unconditionally since payment succeeded',
            isCorrect: false,
            explanation: 'That double-books Seat A5 to two different moviegoers!',
          },
        ],
      },
    ],
  },
  {
    id: 'lld-8',
    unitNumber: 4,
    unitTitle: 'LLD Builds',
    lessonNumber: '4.4',
    title: 'Code O(1) LRU Cache & Elevator LOOK Scheduler',
    level: 'Intermediate',
    duration: '7 min',
    conceptHeadline: 'Pair HashMap + Doubly Linked List for O(1) LRU eviction and dual heaps for starvation-free elevators.',
    conceptSummary:
      'Two evergreen algorithmic LLD problems: LRU Cache requires separating storage from an O(1) eviction policy without accidentally evicting on key updates; Elevator Control requires LOOK/SCAN scheduling so passengers on floor 10 never starve.',
    keyTakeaways: [
      'LRU Cache achieves O(1) get and put by pairing a HashMap (key -> Node) with a Doubly Linked List.',
      'Updating an existing key in LRU Cache must NEVER trigger capacity eviction.',
      'Elevator LOOK scheduling serves all stops in the current direction (Min-Heap UP / Max-Heap DOWN) before reversing.',
    ],
    visualFlow: ['HashMap<K, Node>', 'Doubly Linked List (MRU <-> LRU)', 'Elevator Up Min-Heap', 'Elevator Down Max-Heap'],
    exercise: {
      kind: 'lld-code',
      scenarioTitle: 'LLD Challenge: Fix LRU Update Eviction Bug & Elevator Starvation',
      scenarioBrief:
        'A full LRU cache is wrongly evicting keys when updating an existing key, and an elevator keeps bouncing between floors 1 and 2 while floor 10 waits forever. Fix both!',
      baseCodeTemplate: `class LruCache<K, V> {
  private map = new Map<K, V>(); // JS Map preserves insertion order for O(1) LRU!
  constructor(private readonly capacity: number) {}
{{lru_put_slot}}
}

class ElevatorScheduler {
{{elevator_slot}}
}`,
      slots: [
        {
          id: 'lru_put_slot',
          label: 'Fix 1 · Safe O(1) LRU put() Refresh & Eviction',
          bugDescription: 'Updating an existing key when cache is full wrongly evicts another entry.',
          options: [
            {
              id: 'buggy-put',
              label: 'Evict whenever `map.size >= capacity` even if key exists',
              codeReplacement: `  put(key: K, value: V) {
    if (this.map.size >= this.capacity) {
      const oldest = this.map.keys().next().value;
      if (oldest !== undefined) this.map.delete(oldest);
    }
    this.map.set(key, value); // Bug: evicted even on existing-key update & didn't refresh order!
  }`,
              isCorrect: false,
              feedback: 'Updating an existing key shrinks the cache unnecessarily and fails to move the key to MRU!',
            },
            {
              id: 'correct-put',
              label: 'Delete & re-insert existing key first; evict LRU only when inserting a new key at capacity',
              codeReplacement: `  put(key: K, value: V) {
    if (this.map.has(key)) {
      this.map.delete(key); // Refresh to Most Recently Used
    } else if (this.map.size >= this.capacity) {
      const oldest = this.map.keys().next().value;
      if (oldest !== undefined) this.map.delete(oldest);
    }
    this.map.set(key, value);
  }`,
              isCorrect: true,
              feedback: 'Strictly O(1) refresh and eviction with exact capacity preservation!',
            },
          ],
        },
        {
          id: 'elevator_slot',
          label: 'Fix 2 · Starvation-Free LOOK Scheduling',
          bugDescription: 'Always picking the nearest floor starves top-floor passengers during busy lobby hours.',
          options: [
            {
              id: 'greedy-nearest',
              label: 'Always jump to closest floor regardless of direction',
              codeReplacement: `  nextFloor(cur: number, requests: number[]) {
    return requests.sort((a, b) => Math.abs(a - cur) - Math.abs(b - cur))[0];
  }`,
              isCorrect: false,
              feedback: 'Starvation! Continuous requests on floors 1–3 trap the elevator away from floor 15 forever.',
            },
            {
              id: 'look-sweep',
              label: 'LOOK Algorithm: Finish all stops ahead in current direction before reversing',
              codeReplacement: `  nextFloor(cur: number, dir: "UP" | "DOWN", stops: number[]) {
    const ahead = dir === "UP"
      ? stops.filter((f) => f >= cur).sort((a, b) => a - b)
      : stops.filter((f) => f <= cur).sort((a, b) => b - a);
    return ahead.length > 0 ? ahead[0] : stops[0]; // Reverse only when direction cleared
  }`,
              isCorrect: true,
              feedback: 'LOOK guarantees bounded wait times and zero passenger starvation!',
            },
          ],
        },
      ],
      tests: [
        {
          id: 'le-t1',
          name: 'testLruUpdateDoesNotEvictOtherKeys()',
          assertion: 'put(A, 1), put(B, 2), put(A, 99) at cap=2 keeps both A and B, refreshes A to MRU',
          requiredSlotId: 'lru_put_slot',
        },
        {
          id: 'le-t2',
          name: 'testElevatorServesUpperFloorWithoutStarvation()',
          assertion: 'Moving UP at floor 4 with stops [2, 5, 10] visits 5 -> 10 before reversing to 2',
          requiredSlotId: 'elevator_slot',
        },
      ],
    },
    checkpoints: [
      {
        id: 'cp-lld8-1',
        prompt: 'In Java or C++ where HashMap does not maintain insertion order, which two data structures combine to build an O(1) LRU Cache?',
        options: [
          {
            id: 'a',
            label: 'HashMap<Key, Node> + Doubly Linked List',
            isCorrect: true,
            explanation: 'Correct! HashMap gives O(1) node lookup; Doubly Linked List gives O(1) detach and move-to-head.',
          },
          {
            id: 'b',
            label: 'ArrayList + Binary Search',
            isCorrect: false,
            explanation: 'Removing from the middle of an ArrayList takes O(N) shifts.',
          },
        ],
      },
    ],
  },
];

export const MOCK_DRILL_QUESTIONS: MockDrillQuestion[] = [
  {
    id: 'md-1',
    track: 'HLD',
    topic: 'Caching',
    difficulty: 'Beginner',
    prompt: 'Your e-commerce homepage has 98% reads and 2% writes. Product prices change once a day. Which caching pattern is the best default?',
    options: [
      { id: 'a', text: 'Cache-Aside (Lazy Loading) with jittered TTL', isCorrect: true, explanation: 'Only requested items occupy Redis RAM, and jittered TTL prevents synchronized expiration spikes.' },
      { id: 'b', text: 'Write-Back caching with 1-hour async flush', isCorrect: false, explanation: 'Unnecessary write-loss risk for a read-heavy catalog.' },
      { id: 'c', text: 'Skip caching and add 10 database shards', isCorrect: false, explanation: 'Premature sharding adds massive complexity when Redis solves 98% reads in 1ms.' },
    ],
  },
  {
    id: 'md-2',
    track: 'HLD',
    topic: 'Databases',
    difficulty: 'Beginner',
    prompt: 'Why should you avoid sharding a user activity table by `created_date` (today\'s date)?',
    options: [
      { id: 'a', text: 'All live writes hit today\'s single shard (write hotspot) while older shards sit idle', isCorrect: true, explanation: 'Spot on! Hash-shard by a high-cardinality key like user_id or tenant_id instead.' },
      { id: 'b', text: 'Dates cannot be indexed in SQL databases', isCorrect: false, explanation: 'Dates index fine; the issue is unbalanced write traffic across shards.' },
      { id: 'c', text: 'Sharding by date violates TCP ordering', isCorrect: false, explanation: 'TCP is a transport layer protocol unrelated to database partitioning.' },
    ],
  },
  {
    id: 'md-3',
    track: 'HLD',
    topic: 'Rate Limiting',
    difficulty: 'Intermediate',
    prompt: 'Two API gateways simultaneously execute Redis `GET` (reads 99/100) then `INCR` for the same API key. What bug occurs?',
    options: [
      { id: 'a', text: 'Race condition lets burst requests exceed the limit; fix with an atomic Redis Lua script', isCorrect: true, explanation: 'Lua runs atomically on Redis\'s single thread in one network round trip.' },
      { id: 'b', text: 'Redis deletes the key automatically', isCorrect: false, explanation: 'Redis executes both INCRs, resulting in 101/100 allowed requests.' },
      { id: 'c', text: 'Consistent hashing rebalances the ring', isCorrect: false, explanation: 'Key increments do not modify cluster topology.' },
    ],
  },
  {
    id: 'md-4',
    track: 'HLD',
    topic: 'Feeds & Scale',
    difficulty: 'Intermediate',
    prompt: 'In Twitter/Instagram, a celebrity with 60M followers posts a photo. Why does pure Fan-Out-on-Write fail?',
    options: [
      { id: 'a', text: 'Pushing 60M timeline writes per post saturates fan-out workers and delays feeds', isCorrect: true, explanation: 'Use Hybrid Fan-Out: skip write fan-out for celebrities and merge their outbox live at read time.' },
      { id: 'b', text: 'Redis cannot store more than 10,000 keys', isCorrect: false, explanation: 'Redis Clusters hold billions of keys; the bottleneck is write amplification per post.' },
      { id: 'c', text: 'CDNs cannot cache images from verified accounts', isCorrect: false, explanation: 'CDNs cache celebrity media easily; timeline fan-out is the metadata bottleneck.' },
    ],
  },
  {
    id: 'md-5',
    track: 'HLD',
    topic: 'Payments & ACID',
    difficulty: 'Senior',
    prompt: 'You commit an order to Postgres and then call Kafka.publish() on the next line. The pod crashes between the two lines. How do senior engineers prevent this?',
    options: [
      { id: 'a', text: 'Transactional Outbox Pattern (write order + outbox row in one SQL transaction, relay WAL to Kafka)', isCorrect: true, explanation: 'Eliminates dual-write inconsistency completely.' },
      { id: 'b', text: 'Wrap Kafka.publish() in a 5-second sleep', isCorrect: false, explanation: 'Sleeping does not survive process crashes.' },
      { id: 'c', text: 'Switch the database from PostgreSQL to Redis', isCorrect: false, explanation: 'Still suffers from dual-write crashes if two independent systems are updated sequentially.' },
    ],
  },
  {
    id: 'md-6',
    track: 'HLD',
    topic: 'Real-Time Sync',
    difficulty: 'Senior',
    prompt: '100,000 WebSocket clients disconnect simultaneously after a brief edge network blip. How do you stop them from DDoSing your own login servers?',
    options: [
      { id: 'a', text: 'Truncated exponential backoff with full random jitter on client reconnects', isCorrect: true, explanation: 'Full jitter spreads the reconnect storm smoothly over time instead of synchronized spikes.' },
      { id: 'b', text: 'Reconnect immediately every 50ms until connected', isCorrect: false, explanation: 'Aggressive unjittered retries amplify outages into a self-inflicted DDoS.' },
      { id: 'c', text: 'Force every user to clear browser cookies', isCorrect: false, explanation: 'Does not smooth the traffic wave and worsens UX.' },
    ],
  },
  {
    id: 'md-7',
    track: 'LLD',
    topic: 'SOLID Principles',
    difficulty: 'Beginner',
    prompt: 'Your `DiscountCalculator` has an 8-branch `if/else` checking customer tier (Silver, Gold, Platinum, Student...). Adding a new tier forces editing this file every sprint. What fixes this?',
    options: [
      { id: 'a', text: 'Apply Open/Closed Principle (OCP) using a `DiscountStrategy` interface', isCorrect: true, explanation: 'Each tier becomes a clean, testable Strategy class; new tiers require zero edits to the calculator.' },
      { id: 'b', text: 'Convert the `if/else` into a `switch` statement', isCorrect: false, explanation: 'A switch still violates OCP—you must modify the central switch for every new tier.' },
      { id: 'c', text: 'Make all fields public static globals', isCorrect: false, explanation: 'Breaks encapsulation and introduces thread-safety bugs.' },
    ],
  },
  {
    id: 'md-8',
    track: 'LLD',
    topic: 'Design Patterns',
    difficulty: 'Beginner',
    prompt: 'You are designing a Vending Machine with strict lifecycle transitions (Idle -> HasMoney -> Dispensing -> OutOfStock). Which pattern keeps transitions cleanest?',
    options: [
      { id: 'a', text: 'State Pattern (each lifecycle phase is a class enforcing its legal transitions)', isCorrect: true, explanation: 'Eliminates tangled boolean flags and makes invalid calls fail cleanly.' },
      { id: 'b', text: 'Singleton Pattern', isCorrect: false, explanation: 'Singleton only controls instance count, not lifecycle behavior.' },
      { id: 'c', text: 'Flyweight Pattern', isCorrect: false, explanation: 'Flyweight optimizes shared read-only memory, not state machines.' },
    ],
  },
  {
    id: 'md-9',
    track: 'LLD',
    topic: 'Concurrency',
    difficulty: 'Senior',
    prompt: 'In BookMyShow LLD, User A books seats [C8, C7] while User B books [C7, C8] at the exact same millisecond. How do you guarantee zero deadlocks?',
    options: [
      { id: 'a', text: 'Sort requested seat IDs in canonical ascending order [C7, C8] before acquiring any lock', isCorrect: true, explanation: 'Global canonical lock ordering breaks the circular-wait condition required for deadlock.' },
      { id: 'b', text: 'Allow both users to book and email one of them later', isCorrect: false, explanation: 'Fails the core strong-consistency booking requirement.' },
      { id: 'c', text: 'Lock seats in random order', isCorrect: false, explanation: 'Random ordering still permits circular waits.' },
    ],
  },
  {
    id: 'md-10',
    track: 'LLD',
    topic: 'Financial Precision',
    difficulty: 'Intermediate',
    prompt: 'In Splitwise LLD, why does storing balances as floating-point dollars (`10.00 / 3`) fail production accounting tests?',
    options: [
      { id: 'a', text: 'Binary float rounding loses pennies (3.33 × 3 = 9.99); store integer cents and distribute remainder cents', isCorrect: true, explanation: 'Integer minor units guarantee exact zero-sum balance sheets.' },
      { id: 'b', text: 'JavaScript and Java cannot divide floats by 3', isCorrect: false, explanation: 'They divide floats, but IEEE-754 binary representations cannot represent 0.1 or 1/3 exactly.' },
      { id: 'c', text: 'Floats require a Singleton pattern to work', isCorrect: false, explanation: 'Unrelated to precision arithmetic.' },
    ],
  },
  {
    id: 'md-11',
    track: 'LLD',
    topic: 'Data Structures',
    difficulty: 'Intermediate',
    prompt: 'How do you check for a win in O(1) time on an N×N Tic-Tac-Toe board after each move?',
    options: [
      { id: 'a', text: 'Maintain per-player counters for each row, column, main diagonal, and anti-diagonal', isCorrect: true, explanation: 'Incrementing 2–4 counters checks win status in O(1) regardless of board size N.' },
      { id: 'b', text: 'Run BFS across the entire N×N grid after every move', isCorrect: false, explanation: 'Full grid traversal is O(N^2) per turn.' },
      { id: 'c', text: 'Store every possible board permutation in a hash table', isCorrect: false, explanation: 'Combinatorially explodes for N > 3.' },
    ],
  },
  {
    id: 'md-12',
    track: 'LLD',
    topic: 'Extensible Libraries',
    difficulty: 'Intermediate',
    prompt: 'You are designing a Logging Framework that needs to write the same ERROR message to Console, Rotating File, and Cloud Datadog simultaneously. Which pattern fits best?',
    options: [
      { id: 'a', text: 'Observer Pattern (multiple pluggable LogSink subscribers) paired with Chain of Responsibility for log levels', isCorrect: true, explanation: 'Cleanly decouples log generation from any number of output sinks.' },
      { id: 'b', text: 'Deep inheritance: CloudAndFileAndConsoleLogger extends FileLogger', isCorrect: false, explanation: 'Creates a rigid subclass explosion whenever a new sink is requested.' },
      { id: 'c', text: 'Busy-wait polling loop on every thread', isCorrect: false, explanation: 'Wastes CPU and stalls application threads.' },
    ],
  },
];
