export interface HldFundamental {
  id: string;
  step: string;
  level: 'Zero / Start Here' | 'Core Foundation' | 'Scale Essentials';
  title: string;
  tagline: string;
  readTime: string;
  eli5: string;
  coreConcepts: { term: string; explanation: string }[];
  whenToUse: string;
  commonMistake: string;
  diagramSteps: string[];
}

export interface HldQuestion {
  id: string;
  number: string;
  title: string;
  companies: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  category: string;
  summary: string;
  functionalReqs: string[];
  nonFunctionalReqs: string[];
  estimationSummary: string;
  coreComponents: { name: string; role: string }[];
  dataModelTitle: string;
  dataModelSnippet: string;
  keyTradeOffs: { topic: string; decision: string }[];
  followUpQuestion: string;
  followUpAnswer: string;
}

export const HLD_FUNDAMENTALS: HldFundamental[] = [
  {
    id: 'networking-web',
    step: '01',
    level: 'Zero / Start Here',
    title: 'How the Web Works: DNS, HTTP, TCP & APIs',
    tagline: 'Trace what happens the moment a user types a URL and hits Enter.',
    readTime: '5 min',
    eli5:
      'Think of DNS as the internet\'s phonebook translating human names (example.com) into IP addresses, TCP as a reliable certified mail courier that resends lost packets, and HTTP/REST/gRPC as the agreed language your browser and server speak.',
    coreConcepts: [
      {
        term: 'DNS Resolution',
        explanation:
          'Resolves domain names to IP addresses via recursive lookup (Browser cache -> OS -> ISP Resolver -> Root -> TLD -> Authoritative NS).',
      },
      {
        term: 'TCP vs UDP',
        explanation:
          'TCP guarantees ordered, lossless delivery (3-way handshake)—ideal for APIs, payments, and chat. UDP skips delivery guarantees for minimal latency—ideal for video calls, gaming, and DNS.',
      },
      {
        term: 'REST vs GraphQL vs gRPC',
        explanation:
          'REST uses standard HTTP verbs over JSON (best for public APIs). GraphQL lets clients request exact fields (prevents over-fetching on mobile). gRPC uses HTTP/2 + binary Protobuf (fastest for internal microservice-to-microservice calls).',
      },
      {
        term: 'HTTP/2, WebSockets & SSE',
        explanation:
          'Standard HTTP is client-initiated request/response. Use SSE for one-way server push (live feeds) and WebSockets for full-duplex real-time interaction (chat, collaborative editing).',
      },
    ],
    whenToUse:
      'Start every interview by explicitly naming the client-server transport protocol (REST for CRUD, WebSockets for real-time, gRPC between internal services).',
    commonMistake:
      'Using HTTP polling every second for a chat app instead of WebSockets, or exposing raw gRPC directly to public browsers without a gateway.',
    diagramSteps: ['Browser / Mobile App', 'DNS Lookup -> IP', 'TLS + TCP Handshake', 'API Gateway (HTTP/REST or WSS)', 'Internal Services (gRPC)'],
  },
  {
    id: 'scaling-lb',
    step: '02',
    level: 'Zero / Start Here',
    title: 'Scaling & Load Balancing (1 Server to 10M Users)',
    tagline: 'Move from a single machine to stateless horizontal fleets behind L4/L7 Load Balancers.',
    readTime: '5 min',
    eli5:
      'Vertical scaling buys a bigger delivery truck; horizontal scaling buys a fleet of trucks. A Load Balancer is the traffic dispatcher standing at the gate routing incoming orders to whichever server is healthy and least busy.',
    coreConcepts: [
      {
        term: 'Vertical vs Horizontal Scaling',
        explanation:
          'Vertical (Scale Up) adds CPU/RAM to one machine—simple, zero code changes, but hits hardware ceilings and remains a single point of failure. Horizontal (Scale Out) adds more commodity machines behind a load balancer.',
      },
      {
        term: 'Stateless App Tier',
        explanation:
          'Never store user sessions on local web server RAM/disk. Move session state to Redis or JWTs so any app server can handle any request and autoscale cleanly.',
      },
      {
        term: 'L4 vs L7 Load Balancers',
        explanation:
          'L4 (Transport layer) routes fast using only IP and TCP port. L7 (Application layer, e.g., Nginx/Envoy/ALB) inspects HTTP URLs, headers, and cookies to route /images vs /api or terminate SSL.',
      },
      {
        term: 'Routing Algorithms',
        explanation:
          'Round Robin (equal servers), Weighted Round Robin (mixed hardware), Least Connections (long-lived WebSockets), and Consistent Hashing (sticky cache locality).',
      },
    ],
    whenToUse:
      'Place an L7 Load Balancer in front of every stateless service tier and configure active-passive or active-active LBs to remove single points of failure.',
    commonMistake:
      'Putting 10 web servers behind a load balancer while keeping user login sessions in local server memory (causing random logouts when requests bounce between nodes).',
    diagramSteps: ['Global Users', 'Active-Active L7 Load Balancer', 'Health Check Probe', 'Stateless App Fleet (Auto-Scaled)', 'Shared Session Store (Redis)'],
  },
  {
    id: 'databases-101',
    step: '03',
    level: 'Core Foundation',
    title: 'Databases 101: SQL vs NoSQL, Indexing & Sharding',
    tagline: 'Understand how data is stored on disk, queried fast with indexes, and split across machines.',
    readTime: '7 min',
    eli5:
      'An index is like the alphabetical index at the back of a textbook—you jump straight to page 312 instead of flipping through all 800 pages. Replication makes copies of the book for more readers; sharding splits the encyclopedia into A–M and N–Z volumes across separate shelves.',
    coreConcepts: [
      {
        term: 'SQL (Relational) vs NoSQL',
        explanation:
          'SQL (PostgreSQL, MySQL) enforces structured schemas, joins, and ACID transactions—default choice for most apps. NoSQL (DynamoDB, Cassandra, MongoDB) trades joins for massive horizontal write scale or flexible documents.',
      },
      {
        term: 'B-Tree vs LSM-Tree Indexes',
        explanation:
          'B-Trees (Postgres/MySQL) excel at balanced reads and range queries. LSM-Trees (Cassandra/RocksDB) append writes sequentially in memory/disk for blazing write throughput at the cost of extra read merging.',
      },
      {
        term: 'Master-Slave (Leader-Follower) Replication',
        explanation:
          'All writes go to the Primary (Leader); reads spread across Read Replicas (Followers). Improves read throughput and durability, but introduces brief replication lag.',
      },
      {
        term: 'Horizontal Sharding (Partitioning)',
        explanation:
          'Splits rows across multiple independent database instances using a Shard Key (e.g., user_id or workspace_id). Beware of cross-shard joins and hot shards (celebrity problem).',
      },
    ],
    whenToUse:
      'Start with PostgreSQL + proper composite indexes -> add Read Replicas when read-heavy -> add Vertical Partitioning / Sharding only when write QPS or single-node disk capacity maxes out.',
    commonMistake:
      'Jumping straight to Cassandra or sharding on day one for a simple app with 500 writes/sec, or forgetting to mention what shard key you are partitioning on.',
    diagramSteps: ['App Server', 'Shard Router (hash(tenant_id))', 'Shard Primary (Writes + ACID)', 'Async WAL Stream', 'Read Replicas (Scaled Reads)'],
  },
  {
    id: 'caching-cdn',
    step: '04',
    level: 'Core Foundation',
    title: 'Caching, CDN & Eviction Policies',
    tagline: 'Serve hot data in under 2 milliseconds and protect your database from repetitive read traffic.',
    readTime: '6 min',
    eli5:
      'Instead of driving to the library warehouse (database) every time someone asks for today\'s bestselling book, keep the top 20% most popular books right on the front counter (Redis) and at neighborhood kiosks (CDN).',
    coreConcepts: [
      {
        term: 'CDN (Content Delivery Network)',
        explanation:
          'Geographically distributed edge servers that cache static files (images, video chunks, JS/CSS) and public pages physically close to the user, cutting latency from 120ms to ~15ms.',
      },
      {
        term: 'Cache-Aside (Lazy Loading)',
        explanation:
          'App checks Redis first. On miss, reads from DB, writes to Redis with a TTL, and returns data. Most common pattern because only actively requested data fills RAM.',
      },
      {
        term: 'Write-Through vs Write-Back',
        explanation:
          'Write-Through updates cache and DB synchronously together (strong freshness, slower writes). Write-Back writes to cache only and flushes to DB asynchronously (ultra-fast writes, risk of data loss on crash).',
      },
      {
        term: 'Eviction Policies & Stampede Protection',
        explanation:
          'When RAM is full, LRU (Least Recently Used) or LFU (Least Frequently Used) evicts cold keys. Always attach jittered TTLs and singleflight locks to prevent cache stampedes.',
      },
    ],
    whenToUse:
      'Whenever reads significantly outnumber writes (e.g., 10:1 or 100:1) and slight staleness (seconds) is acceptable.',
    commonMistake:
      'Caching rapidly changing financial balances, forgetting TTL expiration (causing unbounded memory growth), or ignoring what happens if Redis restarts cold.',
    diagramSteps: ['User Request', 'CDN Edge (Static/Public)', 'App Server', 'Redis L2 Cache (1ms Hit)', 'Database Fallback (On Miss)'],
  },
  {
    id: 'queues-async',
    step: '05',
    level: 'Scale Essentials',
    title: 'Message Queues, Event Streams & Async Processing',
    tagline: 'Decouple slow work from user requests so your API stays fast even during traffic spikes.',
    readTime: '6 min',
    eli5:
      'At a busy coffee shop, the cashier takes your order and drops a ticket on the bar (Message Queue) instead of making your latte themselves while 50 people wait in line. Baristas (Worker Fleet) process tickets asynchronously at their own pace.',
    coreConcepts: [
      {
        term: 'Synchronous vs Asynchronous Paths',
        explanation:
          'Keep the synchronous path tiny (validate + persist core intent -> return 202 Accepted). Push slow tasks (video transcoding, emails, search indexing, feed fan-out) onto an async queue.',
      },
      {
        term: 'RabbitMQ (Task Queue) vs Kafka (Event Log)',
        explanation:
          'RabbitMQ deletes messages once acknowledged—great for background job queues. Kafka persists an ordered, replayable log on disk—great for multi-consumer event streaming and audit pipelines.',
      },
      {
        term: 'Delivery Guarantees & Idempotency',
        explanation:
          'Most distributed queues provide At-Least-Once delivery (messages can arrive twice after retries). Consumers must be idempotent so processing the same event twice never double-charges or corrupts state.',
      },
      {
        term: 'Dead-Letter Queue (DLQ)',
        explanation:
          'When a corrupted message fails processing 3–5 times, route it to a DLQ so it doesn\'t block healthy messages behind it in the partition.',
      },
    ],
    whenToUse:
      'Use for burst smoothing (load leveling), fan-out to multiple downstream microservices, and any job taking longer than ~200ms.',
    commonMistake:
      'Using a message queue for a synchronous action where the user needs an immediate result (like checking if a username is taken during signup).',
    diagramSteps: ['Producer API (Fast 202)', 'Durable Broker (Kafka / SQS)', 'Partitioned Consumer Group', 'Idempotent Worker Fleet', 'Dead-Letter Queue (Poison Pills)'],
  },
  {
    id: 'cap-consistency',
    step: '06',
    level: 'Scale Essentials',
    title: 'CAP Theorem, Consistent Hashing & Rate Limiting',
    tagline: 'Master the distributed trade-offs that separate junior diagrams from production architectures.',
    readTime: '6 min',
    eli5:
      'When a fiber cable snaps between two data centers (Partition), you must choose: stop accepting edits so nobody sees stale data (Consistency), or let both sides keep working and reconcile differences later (Availability).',
    coreConcepts: [
      {
        term: 'CAP & PACELC Theorems',
        explanation:
          'During a network Partition (P), choose Consistency (CP: banking, inventory locks) or Availability (AP: social feeds, shopping carts). Even without partitions (E), you still trade Latency (L) vs Consistency (C).',
      },
      {
        term: 'Consistent Hashing',
        explanation:
          'Maps both servers and keys onto a hash ring (0 to 2^32-1) with Virtual Nodes. Adding or removing a cache/DB node only moves ~1/N keys instead of invalidating the entire cluster.',
      },
      {
        term: 'Forward Proxy vs Reverse Proxy',
        explanation:
          'Forward proxies sit in front of clients (VPNs, corporate filters). Reverse proxies (Nginx, Cloudflare, API Gateway) sit in front of servers to handle TLS, caching, compression, and routing.',
      },
      {
        term: 'Rate Limiting & Backpressure',
        explanation:
          'Protects services from abuse and cascading failure using Token Bucket or Sliding Window Counter algorithms, returning HTTP 429 Too Many Requests with Retry-After.',
      },
    ],
    whenToUse:
      'State your CP vs AP choice right after requirements gathering—it anchors every database, cache, and replication decision that follows.',
    commonMistake:
      'Saying "We will make the system both 100% strongly consistent and 100% available globally with <10ms latency" (violates CAP and the speed of light).',
    diagramSteps: ['Edge Rate Limiter', 'Consistent Hash Ring', 'CP Path (Quorum / ACID)', 'AP Path (Eventual + CRDT)', 'Circuit Breaker Fallback'],
  },
];

export const HLD_QUESTIONS: HldQuestion[] = [
  {
    id: 'url-shortener',
    number: '01',
    title: 'Design a URL Shortener (TinyURL / Bit.ly)',
    companies: 'Amazon · Google · Microsoft · Meta',
    difficulty: 'Beginner',
    category: 'Read-Heavy · Hashing',
    summary:
      'The quintessential beginner HLD problem: generate compact 7-character short aliases and redirect millions of clicks per day with sub-20ms latency.',
    functionalReqs: [
      'Given a long URL, generate a unique 7-character short URL (e.g., sho.rt/aB9x2Kq).',
      'Redirect users hitting the short URL to the original URL with HTTP 301 or 302.',
      'Optional custom aliases and automatic link expiration (TTL).',
    ],
    nonFunctionalReqs: [
      '100:1 Read-to-Write ratio; high availability (99.99%) on redirects.',
      'Redirect latency p99 < 20ms globally.',
      'Short codes must be unpredictable (avoid sequential enumeration if security matters).',
    ],
    estimationSummary:
      '100M new URLs/month (~40 writes/sec) -> 10B redirects/month (~4,000 read QPS, 12,000 peak). 5 years = 6B URLs × 500 bytes ≈ 3 TB total storage.',
    coreComponents: [
      { name: 'Key Generation Service (KGS) or Base62 Counter', role: 'Allocates unique 64-bit Snowflake/range IDs and Base62-encodes them (62^7 = 3.5 trillion unique links) with zero hash collisions.' },
      { name: 'Redis Read Cache', role: 'Caches top 20% hot short_code -> long_url mappings in RAM (~90%+ hit rate) for <2ms lookups.' },
      { name: 'NoSQL / Sharded Postgres DB', role: 'Key-value lookup on short_code primary key; easy horizontal scaling.' },
      { name: 'Async Analytics Pipeline', role: 'Clicks fire lightweight Kafka events so analytics writes never slow down redirects.' },
    ],
    dataModelTitle: 'URL Mapping Table',
    dataModelSnippet: `TABLE urls (
  short_code   VARCHAR(10) PRIMARY KEY, -- Base62 encoded ID (e.g., "aB9x2Kq")
  long_url     TEXT NOT NULL,
  user_id      BIGINT,
  created_at   TIMESTAMP NOT NULL,
  expires_at   TIMESTAMP
);`,
    keyTradeOffs: [
      { topic: 'HTTP 301 vs 302 Redirect', decision: '301 (Permanent) lets browsers cache the redirect—reduces server load, but breaks click analytics. Use 302 (Temporary) if you need accurate click tracking.' },
      { topic: 'MD5 Hash vs Base62 Counter', decision: 'Hashing (MD5 truncated to 7 chars) risks collisions requiring DB checks. Distributed range counters (ZooKeeper/Redis ranges -> Base62) guarantee zero collisions.' },
    ],
    followUpQuestion: 'What happens if two users shorten the exact same long URL?',
    followUpAnswer:
      'Either return distinct short codes (simpler, enables per-user analytics and custom expiry) or maintain a secondary index on hash(long_url) to deduplicate anonymous links.',
  },
  {
    id: 'rate-limiter',
    number: '02',
    title: 'Design a Distributed Rate Limiter',
    companies: 'Stripe · Cloudflare · Uber · Amazon',
    difficulty: 'Beginner',
    category: 'Edge · Atomicity',
    summary:
      'Throttle abusive traffic and enforce per-tenant API quotas across distributed gateways with <3ms overhead.',
    functionalReqs: [
      'Enforce rules like "100 requests/minute per API key" or "10 logins/hour per IP".',
      'Return HTTP 429 Too Many Requests with X-RateLimit-Remaining and Retry-After headers.',
      'Support dynamic quota rule updates without restarting API gateways.',
    ],
    nonFunctionalReqs: [
      'Ultra-low latency (< 3ms) since it runs on every API request.',
      'High fault tolerance: fail-open with local fallback if Redis goes down.',
      'Minimal memory footprint per user key.',
    ],
    estimationSummary:
      '1M active keys × 64 bytes/key ≈ 64 MB RAM—easily fits in a small Redis Cluster handling 100k+ atomic ops/sec per shard.',
    coreComponents: [
      { name: 'API Gateway Middleware (Envoy / Nginx)', role: 'Intercepts incoming requests and reads quota configs from local memory.' },
      { name: 'Redis Cluster + Atomic Lua Script', role: 'Runs Sliding Window Counter or Token Bucket check-and-increment atomically in one RTT.' },
      { name: 'Rule Control Plane + Pub/Sub', role: 'Broadcasts updated tenant tiers to all gateway nodes within seconds.' },
    ],
    dataModelTitle: 'Sliding Window Counter (Atomic Redis Lua)',
    dataModelSnippet: `-- Keys: rl:{user}:{cur_min}, rl:{user}:{prev_min}
local prev = tonumber(redis.call("GET", KEYS[2]) or "0")
local curr = tonumber(redis.call("GET", KEYS[1]) or "0")
local est  = math.floor(prev * tonumber(ARGV[2]) + curr)
if est >= tonumber(ARGV[1]) then return 0 end -- Reject 429
redis.call("INCR", KEYS[1])
redis.call("EXPIRE", KEYS[1], 120)
return 1 -- Allow`,
    keyTradeOffs: [
      { topic: 'Token Bucket vs Sliding Window Counter', decision: 'Token Bucket allows smooth controlled bursts; Sliding Window Counter prevents fixed-window boundary double-spikes in O(1) memory.' },
      { topic: 'Fail-Open vs Fail-Closed', decision: 'Fail-open for general SaaS APIs (don\'t block paying users if Redis blips); fail-closed for high-risk endpoints like OTP/login brute-force protection.' },
    ],
    followUpQuestion: 'Why not do Redis GET then Redis INCR in application code?',
    followUpAnswer:
      'Two concurrent requests can both read count=99 before either increments, causing a race condition that lets extra requests slip through. A Redis Lua script executes atomically on Redis\'s single thread.',
  },
  {
    id: 'pastebin-kv',
    number: '03',
    title: 'Design a Distributed Key-Value Store (Dynamo / Pastebin)',
    companies: 'Amazon · Meta · LinkedIn',
    difficulty: 'Beginner',
    category: 'Storage · Consistent Hashing',
    summary:
      'Build a horizontally scalable, fault-tolerant key-value store supporting put(k, v) and get(k) across commodity servers.',
    functionalReqs: [
      'put(key, value) and get(key) with configurable consistency.',
      'Automatic horizontal scaling when adding or removing storage nodes.',
      'Survive single-machine or single-rack hardware failures without losing data.',
    ],
    nonFunctionalReqs: [
      'High availability (AP tunable to CP via quorum parameters).',
      'Even data distribution with minimal key movement on node churn.',
      'Fast p99 read/write (< 10ms intra-region).',
    ],
    estimationSummary:
      '100 TB raw data × 3x replication = 300 TB across 100 nodes (3 TB NVMe each). Consistent hashing ring with 150 virtual nodes per physical server.',
    coreComponents: [
      { name: 'Consistent Hashing Ring + Virtual Nodes', role: 'Maps keys to the next N clockwise physical nodes (preference list) while balancing heterogeneous hardware.' },
      { name: 'Quorum Coordinator (W + R > N)', role: 'With N=3 replicas, setting W=2 and R=2 guarantees strong read-your-writes overlap; W=1, R=1 favors ultra-low latency.' },
      { name: 'LSM-Tree Local Storage Engine', role: 'Write-Ahead Log (WAL) + in-memory MemTable flushed to immutable SSTables for fast writes.' },
      { name: 'Gossip Protocol + Merkle Trees', role: 'Detects dead nodes peer-to-peer and runs anti-entropy sync to repair drifted replicas.' },
    ],
    dataModelTitle: 'Quorum & Vector Clock Version Entry',
    dataModelSnippet: `RECORD {
  key:           "user:4821:prefs",
  value:         "<binary_payload>",
  vector_clock:  { "node_A": 3, "node_B": 1 }, // Detects concurrent conflicts
  ttl_epoch:     1798000000
}`,
    keyTradeOffs: [
      { topic: 'Strong Quorum (W=2, R=2) vs Fast Writes (W=1, R=3)', decision: 'W+R > N ensures overlap for consistency, whereas W=1 maximizes write availability with eventual reconciliation.' },
      { topic: 'Sloppy Quorum & Hinted Handoff', decision: 'Accepts writes on healthy backup nodes during temporary outages and hands them back when the primary node recovers.' },
    ],
    followUpQuestion: 'How do you detect and resolve conflicting concurrent writes in a leaderless store?',
    followUpAnswer:
      'Attach a Vector Clock (list of [node, counter] pairs) to each value. If neither version dominates the other, return both siblings to the client (or apply Last-Write-Wins if slight data loss is acceptable).',
  },
  {
    id: 'chat-system',
    number: '04',
    title: 'Design a Real-Time Chat System (WhatsApp / Slack)',
    companies: 'Meta · Slack · Discord · Microsoft',
    difficulty: 'Intermediate',
    category: 'Real-Time · WebSockets',
    summary:
      'Architect 1-on-1 and group messaging with live delivery receipts, online presence, offline push notifications, and durable history.',
    functionalReqs: [
      '1-on-1 chat and group chats (up to 500 members) with ordered message history.',
      'Delivered / Read receipts and live Online / Last Seen presence.',
      'Multi-device sync (mobile + web) and offline push notifications.',
    ],
    nonFunctionalReqs: [
      'Message delivery latency < 100ms for online recipients.',
      'Strict message ordering within a conversation.',
      'Zero lost messages even across flaky mobile networks.',
    ],
    estimationSummary:
      '50M DAU × 40 messages/day = 2B messages/day (~23k writes/sec, ~70k peak). 10M concurrent WebSockets across ~200 stateful chat gateway servers (50k conns/node).',
    coreComponents: [
      { name: 'Stateful WebSocket Chat Gateways', role: 'Maintain persistent client connections; map user_id -> gateway_server_id in Redis.' },
      { name: 'Message Service & Snowflake ID Generator', role: 'Assigns monotonically increasing time-sortable IDs per conversation and persists messages.' },
      { name: 'Cassandra / ScyllaDB (LSM Store)', role: 'Partitioned by (channel_id), clustered by (message_id DESC) for blazing append writes and fast paginated scrollback.' },
      { name: 'Presence & Push Service', role: 'Periodic client heartbeats update Redis TTL keys (30s) for Online status; offline users route to APNs/FCM via Kafka.' },
    ],
    dataModelTitle: 'Chat Messages Table (Wide-Column / Partitioned)',
    dataModelSnippet: `CREATE TABLE messages (
  channel_id   UUID,
  message_id   BIGINT,         -- Time-sortable Snowflake ID
  sender_id    UUID,
  body         TEXT,
  media_url    TEXT,
  PRIMARY KEY ((channel_id), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC);`,
    keyTradeOffs: [
      { topic: 'Pull vs Push for Group Chats', decision: 'Small groups (<500) push directly to online members via Redis pub/sub. Huge Discord/Slack channels fan-out via channel-level pub/sub only to active viewers.' },
      { topic: 'Presence Heartbeat Storms', decision: 'Never broadcast every user\'s online status to all friends constantly. Fetch presence lazily when a user opens a chat or friend list.' },
    ],
    followUpQuestion: 'How do you guarantee a message is never duplicated when a client retries after a network timeout?',
    followUpAnswer:
      'Clients generate a unique client_msg_id (UUID) before sending. The server deduplicates on (channel_id, client_msg_id) before persisting and returns the already-committed message_id on retry.',
  },
  {
    id: 'news-feed',
    number: '05',
    title: 'Design a Social News Feed (Twitter / Instagram)',
    companies: 'Meta · X · LinkedIn · ByteDance',
    difficulty: 'Intermediate',
    category: 'Fan-Out · Caching',
    summary:
      'Deliver personalized home timelines in <150ms while gracefully handling both everyday users and 50M-follower celebrities.',
    functionalReqs: [
      'Publish posts (text, images, video) and follow/unfollow accounts.',
      'View a ranked or reverse-chronological home feed of followed accounts.',
      'Smooth infinite scrolling without missing or duplicating posts.',
    ],
    nonFunctionalReqs: [
      '100:1 Read-heavy; home feed load p99 < 150ms.',
      'Eventual consistency: new posts appear in followers\' feeds within 2–5 seconds.',
      'Media served via CDN without touching API servers.',
    ],
    estimationSummary:
      '50M DAU, 200M feed reads/day (~7k peak QPS), 10M posts/day. Pre-computed Redis timelines store 800 post_ids (8 bytes each) ≈ 6.4 KB/active user.',
    coreComponents: [
      { name: 'Post Service + Pre-Signed S3 Media', role: 'Client uploads media directly to S3 -> CDN; Post Service saves metadata + emits PostCreated to Kafka.' },
      { name: 'Hybrid Fan-Out Workers', role: 'Fan-Out-on-Write pushes post_id into Redis Sorted Sets for normal users (<10k followers); skips inactive users.' },
      { name: 'Celebrity Outbox (Fan-Out-on-Read)', role: 'Celebrities (>10k followers) never trigger millions of writes; their recent posts are merged live at read time.' },
      { name: 'Timeline Hydration & Cursor Pagination', role: 'Merges pre-computed IDs + celebrity IDs, ranks top 25, and fetches post bodies in one Redis MGET.' },
    ],
    dataModelTitle: 'Redis Sorted Set Timeline + Cursor Query',
    dataModelSnippet: `-- Push post ID on write (capped to latest 800)
ZADD timeline:{user_id} <snowflake_id> <post_id>
ZREMRANGEBYRANK timeline:{user_id} 0 -801

-- Cursor-based read (immune to OFFSET drift)
ZREVRANGEBYSCORE timeline:{user_id} (<last_cursor_id> -inf LIMIT 0 25`,
    keyTradeOffs: [
      { topic: 'Fan-Out-on-Write vs Fan-Out-on-Read', decision: 'Pure write fan-out collapses on celebrities (50M writes per tweet); pure read fan-out is slow when following 2,000 accounts. Hybrid solves both.' },
      { topic: 'Store IDs vs Full JSON in Timeline Cache', decision: 'Store only 8-byte post_ids in Redis timelines so edits/deletions update in one place and RAM stays tiny.' },
    ],
    followUpQuestion: 'Why use Cursor Pagination instead of SQL LIMIT 20 OFFSET 1000?',
    followUpAnswer:
      'OFFSET forces the database to scan and discard 1,000 rows (O(N)) and causes duplicate posts to appear if new items are inserted at the top while scrolling. Cursor pagination seeks directly in O(log N).',
  },
  {
    id: 'notification-system',
    number: '06',
    title: 'Design a Scalable Notification System',
    companies: 'Amazon · Uber · Airbnb · Stripe',
    difficulty: 'Intermediate',
    category: 'Async Queues · Reliability',
    summary:
      'Deliver millions of push notifications, emails, and SMS alerts reliably without spamming users or getting throttled by third-party providers.',
    functionalReqs: [
      'Support iOS Push (APNs), Android Push (FCM), Email (SES/SendGrid), and SMS (Twilio).',
      'Respect user opt-out preferences, quiet hours, and per-user frequency caps.',
      'Prioritize transactional OTPs/security alerts ahead of promotional marketing blasts.',
    ],
    nonFunctionalReqs: [
      'At-least-once delivery with deduplication to avoid sending duplicate SMS.',
      'High throughput (10M+ notifications/hour during flash promotions).',
      'Third-party provider outages must not drop notifications.',
    ],
    estimationSummary:
      '50M notifications/day (~600 avg/s, 15,000 peak during marketing drops). Separate Kafka priority topics prevent marketing campaigns from delaying 2FA OTPs.',
    coreComponents: [
      { name: 'Notification API & Template Engine', role: 'Validates payload, checks Redis user preferences & frequency caps, renders localized templates.' },
      { name: 'Priority & Channel-Specific Kafka Topics', role: 'Isolates P0 (OTP/Fraud) from P2 (Promo) and isolates SMS workers from Push workers (Bulkhead pattern).' },
      { name: 'Provider Adapter Workers + Retry/DLQ', role: 'Calls APNs/FCM/Twilio with exponential backoff; routes permanent bounces to Dead-Letter Queue.' },
      { name: 'Notification Log & Deduplication Store', role: 'Tracks event_id idempotency key and delivery status (Queued -> Sent -> Delivered).' },
    ],
    dataModelTitle: 'Notification Event & Idempotency Schema',
    dataModelSnippet: `TABLE notification_logs (
  event_id        UUID PRIMARY KEY, -- Idempotency key preventing double-send
  user_id         UUID NOT NULL,
  channel         VARCHAR(16),      -- 'PUSH' | 'EMAIL' | 'SMS'
  priority        SMALLINT,         -- 0 = Critical OTP, 2 = Marketing
  status          VARCHAR(16),      -- 'QUEUED' | 'SENT' | 'FAILED'
  created_at      TIMESTAMPTZ
);`,
    keyTradeOffs: [
      { topic: 'Single Queue vs Per-Channel Priority Queues', decision: 'A single queue allows a slow SMS provider or 5M-user promo blast to starve urgent 2FA codes. Separate queues provide strict isolation.' },
      { topic: 'Rate Limiting per User', decision: 'Use a Redis sliding counter per (user_id, category) to prevent notification fatigue from buggy upstream triggers.' },
    ],
    followUpQuestion: 'What happens if Twilio goes down for 20 minutes while OTP alerts are flowing?',
    followUpAnswer:
      'Use a circuit breaker on Twilio and automatically fail over to a secondary SMS provider (e.g., AWS SNS or Vonage) for P0 messages, while queueing P2 messages for delayed retry.',
  },
  {
    id: 'typeahead-search',
    number: '07',
    title: 'Design Search Autocomplete / Typeahead',
    companies: 'Google · Amazon · Netflix · LinkedIn',
    difficulty: 'Intermediate',
    category: 'Trie · Low Latency',
    summary:
      'Return the top 5 most popular search suggestions on every keystroke within 50ms across billions of queries.',
    functionalReqs: [
      'Return top 5 ranked suggestions matching the user\'s typed prefix.',
      'Adapt rankings over time as trending queries surge.',
      'Support typo tolerance and filtering of offensive suggestions.',
    ],
    nonFunctionalReqs: [
      'Keystroke response latency p99 < 50ms.',
      'High availability and low bandwidth overhead (debounce client keystrokes).',
      'Eventual freshness (rankings refreshed hourly or every 15 minutes).',
    ],
    estimationSummary:
      '10M DAU × 10 searches × 6 keystrokes = 600M prefix requests/day (~7k avg QPS, ~21k peak). Top 5 cached per prefix node keeps full Trie easily in < 20 GB RAM.',
    coreComponents: [
      { name: 'Client Debouncing + Browser Cache', role: 'Waits 100ms between keystrokes and caches common 1–2 char prefixes locally.' },
      { name: 'In-Memory Prefix Trie Servers (Sharded by Prefix)', role: 'Each Trie node pre-stores its Top 5 ranked completions so lookup is O(prefix_length), never traversing subtrees at read time.' },
      { name: 'Async Aggregation Pipeline (Kafka + Spark/Flink)', role: 'Samples search logs, aggregates query frequencies with time decay, and builds new Trie snapshots offline.' },
      { name: 'Atomic Snapshot Swap', role: 'Trie servers pull freshly built snapshots from S3 and swap memory pointers without blocking live reads.' },
    ],
    dataModelTitle: 'Pre-Computed Top-K Trie Node Structure',
    dataModelSnippet: `TrieNode {
  char: 's',
  children: Map<char, TrieNode>,
  // Pre-computed offline -> O(1) read once prefix node is reached!
  top_suggestions: [
    { query: "system design", score: 98420 },
    { query: "system design interview", score: 74110 },
    { query: "solid principles", score: 51200 }
  ]
}`,
    keyTradeOffs: [
      { topic: 'Real-Time Trie Mutation vs Periodic Snapshot Rebuild', decision: 'Mutating a live Trie on every search causes lock contention and slows reads. Offline/streaming rebuilds + atomic pointer swap keep reads lock-free.' },
      { topic: 'Prefix Sharding Strategy', decision: 'Don\'t shard blindly by first letter (letter "s" is 20x bigger than "x"). Analyze historical distribution and map ranges like "a-ar", "as-az", "s-sh", "si-sz".' },
    ],
    followUpQuestion: 'How do you handle a sudden breaking news event that needs to appear in autocomplete within 2 minutes?',
    followUpAnswer:
      'Run a lightweight real-time Flink stream calculating 5-minute trending query spikes into a small Redis overlay merged with the main Trie\'s Top 5 at query time.',
  },
  {
    id: 'google-drive',
    number: '08',
    title: 'Design Google Drive / Dropbox (Cloud File Sync)',
    companies: 'Dropbox · Google · Microsoft · Box',
    difficulty: 'Advanced',
    category: 'Chunking · Sync · Blob Storage',
    summary:
      'Synchronize large files reliably across desktop and mobile devices with resumable uploads, deduplication, and version history.',
    functionalReqs: [
      'Upload, download, share, and restore previous versions of files up to 50 GB.',
      'Automatic background sync across multiple linked devices.',
      'Only upload modified portions of a file (delta sync) to save bandwidth.',
    ],
    nonFunctionalReqs: [
      '99.999999999% (11 nines) file durability via Object Storage (S3).',
      'Strong consistency for file metadata (never overwrite silently—create conflict copy).',
      'Resumable uploads after Wi-Fi disconnects.',
    ],
    estimationSummary:
      '50M users × 10 GB avg = 500 PB raw blob storage -> content-addressable chunk deduplication cuts footprint by 30–50%.',
    coreComponents: [
      { name: 'Client Chunker & Content Hasher', role: 'Splits files into 4 MB chunks, computes SHA-256 hash of each chunk, and skips uploading chunks S3 already has.' },
      { name: 'Block Service + Pre-Signed S3 URLs', role: 'Clients upload/download encrypted chunks directly to S3/CDN bypassing app compute.' },
      { name: 'Metadata DB (Sharded PostgreSQL)', role: 'Stores folder hierarchy, file versions, and ordered list of chunk SHA-256 hashes (ACID transactions).' },
      { name: 'Sync Notification Service (Long Polling / SSE)', role: 'Pushes lightweight metadata change events to other online devices so they pull only missing chunks.' },
    ],
    dataModelTitle: 'File Version & Ordered Chunk Manifest',
    dataModelSnippet: `TABLE file_versions (
  version_id    UUID PRIMARY KEY,
  file_id       UUID NOT NULL,
  version_num   INT NOT NULL,
  chunk_hashes  TEXT[] NOT NULL, -- Ordered SHA-256 list: ["a1f9...", "c40b..."]
  checksum      CHAR(64) NOT NULL,
  created_at    TIMESTAMPTZ
);`,
    keyTradeOffs: [
      { topic: 'Fixed 4MB Chunks vs Content-Defined Chunking (Rolling Hash)', decision: 'Fixed chunks shift every byte if you insert 1 word at the start of a file. Rabin fingerprinting (content-defined chunks) isolates edits to just 1–2 changed chunks.' },
      { topic: 'Cold Storage Tiering', decision: 'Move untouched file versions older than 90 days from S3 Standard to S3 Glacier/Infrequent Access to cut storage bills by 70%.' },
    ],
    followUpQuestion: 'What happens if two offline laptops edit the same document and come online simultaneously?',
    followUpAnswer:
      'Use optimistic concurrency control (base_version check). The first commit advances version 5 -> 6; the second sees base_version mismatch and saves a conflicted copy ("Report (Alex\'s conflicted copy).pdf") so zero work is ever lost.',
  },
  {
    id: 'uber-ride-sharing',
    number: '09',
    title: 'Design Uber / Lyft (Geo-Spatial Dispatch)',
    companies: 'Uber · Lyft · DoorDash · Grab',
    difficulty: 'Advanced',
    category: 'Geospatial · High Write QPS',
    summary:
      'Ingest millions of live driver GPS pings per second and match riders to the nearest available driver without double-booking.',
    functionalReqs: [
      'Track live driver GPS coordinates every 3–4 seconds while online.',
      'Show nearby available drivers on the rider\'s map with ETA estimates.',
      'Match a ride request atomically to one driver and track trip status end-to-end.',
    ],
    nonFunctionalReqs: [
      'High location write throughput (500k+ GPS updates/sec globally).',
      'Nearby driver lookup latency < 100ms.',
      'Strong consistency on ride assignment (a driver cannot accept two trips at once).',
    ],
    estimationSummary:
      '2M active drivers sending GPS every 4s = 500,000 location writes/sec. Each driver location entry is ~64 bytes -> 128 MB total active RAM across geo-sharded clusters.',
    coreComponents: [
      { name: 'Location Ingestion Service (Geo-Sharded)', role: 'Receives driver GPS pings over persistent connections and updates in-memory spatial indexes.' },
      { name: 'Spatial Index (H3 Hexagons / Redis GEO / Quadtree)', role: 'Maps lat/lng to hierarchical H3 hex cells so "find drivers within 3km" queries only 7 neighboring cells in O(1).' },
      { name: 'Dispatch & Matching Service', role: 'Queries nearby available drivers, computes road-network ETA via Routing Engine, and acquires a short Redis/DB lock on the candidate driver.' },
      { name: 'Trip State Machine (PostgreSQL)', role: 'Persists durable trip lifecycle (REQUESTED -> MATCHED -> IN_PROGRESS -> COMPLETED) + emits billing events.' },
    ],
    dataModelTitle: 'Spatial Index + Atomic Driver Assignment Lock',
    dataModelSnippet: `-- Redis Geo / H3 Cell Index (Updated every 4s, expires in 15s if driver drops)
GEOADD drivers:city_sf  -122.4194  37.7749  "driver_8821"

-- Atomic exclusive dispatch lock (15-second acceptance timeout)
SET lock:driver:8821 "trip_99402" NX EX 15`,
    keyTradeOffs: [
      { topic: 'Geohash vs Uber H3 Hexagons vs Quadtree', decision: 'Geohash rectangles have uneven diagonal neighbor distances. Hexagonal grids (H3) have equidistant neighbors and smooth radius search without edge artifacts.' },
      { topic: 'Write Every GPS Ping to SQL vs In-Memory First', decision: 'Writing 500k GPS updates/sec to Postgres destroys disk IOPS. Keep live locations in RAM (Redis/in-memory shards) and flush batched trip breadcrumbs to Cassandra/Kafka every 30s.' },
    ],
    followUpQuestion: 'What happens if two riders request a trip at the exact same millisecond near the only available driver?',
    followUpAnswer:
      'Use an atomic distributed lock (SET NX EX 15) or conditional DB update (WHERE status = AVAILABLE) keyed on driver_id. Exactly one trip wins the offer; the other falls back to the second-nearest driver immediately.',
  },
  {
    id: 'notion-workspace',
    number: '10',
    title: 'Design a Collaborative Workspace (Notion / Google Docs)',
    companies: 'Notion · Figma · Linear · Google',
    difficulty: 'Advanced',
    category: 'Block Tree · CRDT Sync',
    summary:
      'Model recursive nested content blocks, sync concurrent multi-user edits in <120ms, and enforce inherited permissions.',
    functionalReqs: [
      'Everything is a composable Block (pages, text, toggles, database rows).',
      'Real-time multi-user editing with live cursors and offline merge support.',
      'Workspace and page-level inherited permissions + full-text search.',
    ],
    nonFunctionalReqs: [
      'Keystroke sync p99 < 120ms intra-region.',
      'Strong consistency on permission revocations (< 1s).',
      'Zero lost user edits across concurrent offline reconnects.',
    ],
    estimationSummary:
      '20M DAU, 30k peak read QPS, 3k peak block-op write QPS. Active page CRDT state held in sticky Sync Worker RAM; compacted snapshots flushed to PostgreSQL every 2s.',
    coreComponents: [
      { name: 'Recursive Block Store (Sharded Postgres + JSONB)', role: 'Partitioned by workspace_id using UUIDv7 primary keys and fractional indexing ("a0", "a0V") for O(1) drag-and-drop reorders.' },
      { name: 'Sticky Sync Workers (WebSockets + CRDT/OT)', role: 'Consistent-hash routed by page_id; merges concurrent deltas in memory and broadcasts to room peers in <20ms.' },
      { name: 'ACL Permission Cache (Redis)', role: 'Evaluates inherited ancestor permissions fast; invalidated immediately via workspace ACL epoch on revoke.' },
      { name: 'Async Search Pipeline (Outbox -> Kafka -> Elasticsearch)', role: 'Indexes updated block text along with ancestor page IDs for permission-filtered full-text search.' },
    ],
    dataModelTitle: 'Composable Block Tree Schema',
    dataModelSnippet: `CREATE TABLE blocks (
  block_id      UUID PRIMARY KEY,     -- UUIDv7 for B-Tree locality
  workspace_id  UUID NOT NULL,        -- Shard key
  parent_id     UUID,
  root_page_id  UUID NOT NULL,        -- Single-query page hydration!
  type          VARCHAR(32) NOT NULL, -- 'page' | 'paragraph' | 'db_row'
  rank          TEXT NOT NULL,        -- Fractional index for O(1) reorder
  properties    JSONB NOT NULL
);`,
    keyTradeOffs: [
      { topic: 'CRDT vs Operational Transformation (OT)', decision: 'OT needs a central server for complex transform matrices. CRDTs guarantee mathematical convergence for nested block trees and offline edits at the cost of periodic tombstone compaction.' },
      { topic: 'Denormalized root_page_id vs Recursive SQL CTE', decision: 'Recursive SQL queries stall on deeply nested pages. Storing root_page_id fetches an entire page subtree in one indexed partition scan.' },
    ],
    followUpQuestion: 'How do you reorder a block among 500 siblings without updating 500 rows in the database?',
    followUpAnswer:
      'Use fractional indexing (lexicographic strings like inserting "a0V" between "a0" and "a1") so reordering updates only 1 row in O(1) time.',
  },
  {
    id: 'payment-ledger',
    number: '11',
    title: 'Design a Payment System & Ledger (Stripe / PayPal)',
    companies: 'Stripe · PayPal · Block · Coinbase',
    difficulty: 'Advanced',
    category: 'ACID · Idempotency · Ledger',
    summary:
      'Process money movement with zero double-charges, immutable double-entry accounting, and resilient external bank webhooks.',
    functionalReqs: [
      'Execute buyer-to-merchant payments, partial refunds, and scheduled payouts.',
      'Guarantee zero duplicate charges even if mobile clients retry 5 times.',
      'Maintain an immutable double-entry ledger and automated nightly PSP reconciliation.',
    ],
    nonFunctionalReqs: [
      'Strict ACID / Serializable isolation on balance updates (CP system).',
      'Append-only audit trail (never UPDATE or DELETE posted journal rows).',
      'Never hold DB locks open while waiting on slow external PSP HTTP calls.',
    ],
    estimationSummary:
      '10M transactions/day (~120 avg TPS, ~1,000 peak TPS). Easily fits in vertically scaled PostgreSQL with synchronous standby + strict canonical lock ordering.',
    coreComponents: [
      { name: 'Idempotency Guard Middleware', role: 'Locks client-supplied Idempotency-Key + request hash in Postgres before mutating state; retries return cached outcome.' },
      { name: 'Payment State Machine + Outbox', role: 'Transitions PENDING -> AUTHORIZED -> CAPTURED via short transactions; never holds DB locks during external network calls.' },
      { name: 'Immutable Double-Entry Ledger', role: 'Every movement inserts balanced Debit + Credit rows in integer minor units (cents, never floating point!).' },
      { name: 'Webhook & Reconciliation Engine', role: 'Verifies HMAC signatures idempotently and diffs internal ledger vs bank settlement files nightly.' },
    ],
    dataModelTitle: 'Double-Entry Ledger (Integer Cents Only)',
    dataModelSnippet: `CREATE TABLE ledger_entries (
  entry_id        UUID PRIMARY KEY,
  transaction_id  UUID NOT NULL,
  account_id      UUID NOT NULL,
  direction       CHAR(1) CHECK (direction IN ('D', 'C')),
  amount_cents    BIGINT NOT NULL CHECK (amount_cents > 0),
  currency        CHAR(3) NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`,
    keyTradeOffs: [
      { topic: 'Two-Phase Commit (2PC) vs Saga + Reconciliation', decision: '2PC across external payment gateways is impossible/blocking. Use a durable local state machine + idempotent retries + nightly reconciliation.' },
      { topic: 'Preventing Account Transfer Deadlocks', decision: 'Always acquire row locks in canonical sorted account_id order (smaller UUID first) so circular waits cannot happen.' },
    ],
    followUpQuestion: 'Why must you NEVER store currency amounts as FLOAT or DOUBLE?',
    followUpAnswer:
      'Binary floating point introduces rounding errors (e.g., 0.1 + 0.2 = 0.30000000000000004), causing ledger imbalances. Always store integer minor units (BIGINT cents) alongside an ISO currency code.',
  },
  {
    id: 'video-streaming',
    number: '12',
    title: 'Design YouTube / Netflix (Video Streaming)',
    companies: 'Netflix · Google · Meta · TikTok',
    difficulty: 'Advanced',
    category: 'CDN · Transcoding DAG · Streaming',
    summary:
      'Ingest massive raw creator uploads, transcode into adaptive bitrates asynchronously, and stream smoothly to millions worldwide.',
    functionalReqs: [
      'Upload large videos (up to 10 GB) with resumable chunked uploads.',
      'Stream smoothly across flaky 4G and 4K fiber via Adaptive Bitrate (ABR).',
      'Support video metadata, thumbnails, and view count tracking.',
    ],
    nonFunctionalReqs: [
      'Time-to-first-frame < 1.5s globally with minimal rebuffering.',
      'Extremely bandwidth-heavy (95%+ bytes must be served from CDN edge PoPs).',
      'Eventual consistency for view counts and newly uploaded video availability.',
    ],
    estimationSummary:
      '500 hours of video uploaded/minute; 1B hours watched/day. Storing 5 resolutions per video across S3 + serving hot 20% from global CDN edges (Open Connect / CloudFront).',
    coreComponents: [
      { name: 'Chunked Upload -> Raw S3 Bucket', role: 'Clients upload chunks directly via pre-signed URLs; resume cleanly from last uploaded chunk.' },
      { name: 'DAG Transcoding Pipeline (Kafka + GPU/CPU Workers)', role: 'Splits video into 4-second GOP segments and transcodes in parallel into 360p/720p/1080p/4K (H.264/AV1) + HLS/DASH manifests.' },
      { name: 'Global CDN Edge Distribution', role: 'Pre-warms popular/trending video chunks at ISP edge PoPs overnight; origin S3 only serves long-tail cache misses.' },
      { name: 'Adaptive Bitrate (ABR) Player', role: 'Client switches smoothly between 480p and 4K chunk-by-chunk based on real-time measured throughput.' },
    ],
    dataModelTitle: 'HLS / DASH Manifest & Video Metadata',
    dataModelSnippet: `TABLE videos (
  video_id      UUID PRIMARY KEY,
  creator_id    UUID NOT NULL,
  status        VARCHAR(16), -- 'UPLOADING' | 'TRANSCODING' | 'READY'
  manifest_url  TEXT,        -- https://cdn.example.com/v/{id}/master.m3u8
  duration_sec  INT,
  created_at    TIMESTAMPTZ
);`,
    keyTradeOffs: [
      { topic: 'Sequential vs Parallel Chunk Transcoding', decision: 'Transcoding a 2-hour 4K video sequentially takes hours. Splitting into independent 4-second GOP chunks lets 50 workers finish in ~2 minutes.' },
      { topic: 'View Counter Scaling', decision: 'Don\'t run UPDATE videos SET views = views + 1 on Postgres. Batch increments in Redis/Kafka and flush aggregated counts to DB every 30 seconds.' },
    ],
    followUpQuestion: 'How does Netflix avoid paying massive transit bills during peak evening hours?',
    followUpAnswer:
      'They deploy custom edge cache appliances (Open Connect) directly inside local ISPs and proactively push popular titles during off-peak overnight hours, keeping 95%+ traffic off the public internet backbone.',
  },
];
