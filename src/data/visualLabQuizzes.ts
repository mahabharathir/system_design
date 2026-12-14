export type ChapterId =
  | 'getting-started'
  | 'networking-apis'
  | 'data-storage'
  | 'distributed-systems'
  | 'genai-llm'
  | 'lld-mastery';

export interface LearningChapter {
  id: ChapterId;
  order: string;
  title: string;
  subtitle: string;
}

export const LEARNING_CHAPTERS: LearningChapter[] = [
  {
    id: 'getting-started',
    order: '01',
    title: 'Getting Started & Performance',
    subtitle: 'Scaling, latency percentiles, availability nines, capacity math',
  },
  {
    id: 'networking-apis',
    order: '02',
    title: 'Networking, Edge & APIs',
    subtitle: 'Load balancers, DNS/CDN, API Gateway, pagination, WebSockets',
  },
  {
    id: 'data-storage',
    order: '03',
    title: 'Data, Storage & Transactions',
    subtitle: 'SQL vs NoSQL, B-Tree indexes, ACID isolation, sharding, caching',
  },
  {
    id: 'distributed-systems',
    order: '04',
    title: 'Distributed Systems & Resilience',
    subtitle: 'CAP, consistent hashing, Kafka, Saga, Raft, Snowflake, gRPC',
  },
  {
    id: 'genai-llm',
    order: '05',
    title: 'GenAI & LLM Systems',
    subtitle: 'RAG vector pipelines, hybrid search, semantic caching, KV-cache batching',
  },
  {
    id: 'lld-mastery',
    order: '06',
    title: 'Low-Level Design (LLD)',
    subtitle: 'SOLID, Strategy, State Machine, Deadlocks, Observer, LRU internals',
  },
];

export interface LabQuiz {
  chapter: ChapterId;
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
}

export const VISUAL_LAB_QUIZZES: Record<string, LabQuiz> = {
  'scaling-storage': {
    chapter: 'getting-started',
    question: 'Why should users upload 50 MB videos directly to S3 via Presigned URLs instead of streaming through your API server?',
    options: [
      'Presigned URLs bypass API worker bandwidth and memory saturation while keeping auth server-controlled.',
      'API servers cannot accept binary multipart/form-data requests over HTTPS.',
      'S3 automatically transcodes videos into HLS chunks only when using Presigned URLs.',
    ],
    correctIndex: 0,
    explanation: 'Generating a 1 KB signed URL takes ~2ms on your API server, letting the client upload the 50 MB blob directly to S3 with zero compute bottlenecks.',
  },
  'latency-throughput': {
    chapter: 'getting-started',
    question: 'A gateway calls 10 backend microservices in parallel, each with 99% fast responses and 1% slow tail responses. Roughly what % of user requests will experience slow tail latency?',
    options: [
      'Still 1%, because the calls happen in parallel.',
      'About 9.6% (1 − 0.99¹⁰), because the gateway waits for the slowest single call.',
      'Exactly 10% divided by 2 (5% average).',
    ],
    correctIndex: 1,
    explanation: 'Tail latency amplifies exponentially across fan-out calls: 1 − 0.99¹⁰ ≈ 9.6%. Use hedged requests, timeouts, and caching to tame p99.',
  },
  'availability-nines': {
    chapter: 'getting-started',
    question: 'Two critical services each have 99% availability. If a request MUST succeed through BOTH in series (no fallback), what is the combined availability?',
    options: [
      '99.99% because two services share the load.',
      '99.0% because availability equals the slowest component.',
      '98.01% (0.99 × 0.99), which is WORSE than either service alone.',
    ],
    correctIndex: 2,
    explanation: 'Series dependencies multiply availability downward (0.99 × 0.99 = 98.01%), whereas parallel redundant replicas raise it (1 − 0.01² = 99.99%).',
  },
  'capacity-estimation': {
    chapter: 'getting-started',
    question: 'A service has 10 Million DAU and each user makes ~10 reads/day. What is the quick back-of-the-envelope Average Read QPS?',
    options: [
      '~1,000–1,200 QPS (100M reads / ~86,400 sec ≈ 1,157 QPS).',
      '~100,000 QPS.',
      '~12 QPS.',
    ],
    correctIndex: 0,
    explanation: 'Remember the golden interview shortcut: 1 day ≈ 10⁵ seconds (86,400). So 100M daily requests ÷ 86,400 ≈ 1,157 QPS average (~3,000 QPS peak).',
  },
  'load-balancer': {
    chapter: 'networking-apis',
    question: 'When does Least Connections outperform simple Round Robin on a Load Balancer?',
    options: [
      'When every request takes an identical 2ms to complete.',
      'When request durations vary widely (e.g., mix of fast 5ms reads and slow 800ms report queries).',
      'When you only have one backend server behind the Load Balancer.',
    ],
    correctIndex: 1,
    explanation: 'Round Robin blindly keeps sending work to a server already bogged down with slow requests; Least Connections steers new traffic to freer workers.',
  },
  'cdn-dns': {
    chapter: 'networking-apis',
    question: 'How does Anycast DNS/CDN routing reduce latency for a user in Tokyo accessing a US-hosted website?',
    options: [
      'It upgrades the user’s home fiber connection automatically.',
      'BGP advertises the same IP from global edge PoPs so packets hit the nearest Tokyo cache instead of crossing the Pacific.',
      'It compresses TCP headers so light travels faster across undersea cables.',
    ],
    correctIndex: 1,
    explanation: 'Anycast routes the user to the topologically closest Edge PoP (e.g. Tokyo, ~12ms) to serve cached content locally instead of a 160ms trans-Pacific roundtrip.',
  },
  'api-gateway-auth': {
    chapter: 'networking-apis',
    question: 'What is the main security catch with pure long-lived Stateless JWTs (e.g. 24-hour expiry)?',
    options: [
      'JWT payloads are encrypted so the API Gateway cannot read user roles.',
      'You cannot instantly revoke a stolen JWT before expiry without adding a stateful check (short expiry + refresh rotation or denylist).',
      'JWTs require a PostgreSQL JOIN on every single HTTP request.',
    ],
    correctIndex: 1,
    explanation: 'Because stateless JWTs are verified solely via signature without hitting a DB, compromised tokens stay valid until expiry unless paired with short TTLs (5–15m) and revocable Refresh Tokens.',
  },
  'api-pagination': {
    chapter: 'networking-apis',
    question: 'Why do high-scale feeds (Twitter, Instagram, Slack) use Cursor / Keyset pagination instead of SQL OFFSET?',
    options: [
      'OFFSET skips rows slowly in O(N) time and causes duplicate or missing posts when new items are inserted at the top.',
      'SQL databases forbid using LIMIT and OFFSET together in production.',
      'Cursor pagination returns the entire database in a single JSON array.',
    ],
    correctIndex: 0,
    explanation: 'Cursor pagination (`WHERE id < last_id LIMIT 20`) uses an O(log N) B-Tree seek and never duplicates/skips rows when live inserts happen.',
  },
  'realtime-protocols': {
    chapter: 'networking-apis',
    question: 'You are building a live AI token streaming UI or stock ticker where ONLY the server pushes updates to the browser. What is the cleanest protocol?',
    options: [
      'Short Polling every 200ms.',
      'Server-Sent Events (SSE) over standard HTTP/2 with automatic reconnect.',
      'Raw UDP packets directly from the browser.',
    ],
    correctIndex: 1,
    explanation: 'SSE is lightweight, works over standard HTTP/2 + firewalls, and auto-reconnects — reserving WebSockets for true bidirectional high-frequency chatter like chat or gaming.',
  },
  'sql-vs-nosql': {
    chapter: 'data-storage',
    question: 'Which database family is purpose-built for 500k+ sequential writes/sec (like IoT telemetry or chat message logs) using an append-only MemTable + SSTables?',
    options: [
      'Wide-Column LSM-Tree stores (Cassandra, ScyllaDB, DynamoDB).',
      'Single-node Graph Database (Neo4j).',
      'Unindexed CSV files on local disk.',
    ],
    correctIndex: 0,
    explanation: 'LSM-Tree Wide-Column databases turn random disk writes into fast sequential appends in memory + commit log, scaling horizontally across partitions.',
  },
  'db-indexing': {
    chapter: 'data-storage',
    question: 'What is the hidden trade-off of adding 10 secondary B-Tree indexes onto a write-heavy SQL table?',
    options: [
      'SELECT queries stop using the primary key.',
      'Every INSERT/UPDATE/DELETE must update all 10 B-Trees, slowing writes and inflating storage/RAM usage.',
      'B-Tree indexes cannot index string columns.',
    ],
    correctIndex: 1,
    explanation: 'Indexes speed up reads from O(N) to O(log N), but every extra index adds write amplification and page-split overhead on mutations.',
  },
  'acid-isolation': {
    chapter: 'data-storage',
    question: 'Two concurrent bank withdrawals both read $100 and write back $60, losing one $40 debit. How do you prevent this Lost Update anomaly in SQL?',
    options: [
      'Add a CDN in front of the PostgreSQL primary.',
      'Use row-level pessimistic locking (`SELECT ... FOR UPDATE`) or optimistic concurrency control (`WHERE version = ?`).',
      'Switch the database isolation level to READ UNCOMMITTED.',
    ],
    correctIndex: 1,
    explanation: 'Either serialize conflicting row updates with `SELECT ... FOR UPDATE` or reject stale writes atomically via a version counter (`UPDATE ... SET bal=60, ver=2 WHERE id=1 AND ver=1`).',
  },
  'replication-sharding': {
    chapter: 'data-storage',
    question: 'A user updates their profile photo on the Primary DB and refreshes 20ms later, seeing their OLD photo from an async Read Replica. What is this called and how do you fix it?',
    options: [
      'Replication lag (stale read) — route the user’s own reads to Primary briefly (Read-Your-Writes consistency).',
      'A DNS cache poisoning attack — flush Cloudflare.',
      'B-Tree fragmentation — rebuild the index.',
    ],
    correctIndex: 0,
    explanation: 'Async replicas lag behind the primary by milliseconds to seconds. Use Read-Your-Writes routing (pin the modifying user to Primary for a few seconds or track LSN/timestamp).',
  },
  caching: {
    chapter: 'data-storage',
    question: 'A viral celebrity profile key expires in Redis and 10,000 concurrent requests all miss and slam PostgreSQL simultaneously. What is this failure mode called?',
    options: [
      'Cache Stampede (Thundering Herd) — solved with Singleflight/mutex locking, jittered TTLs, or probabilistic early refresh.',
      'Split-Brain Consensus — solved with Raft.',
      'N+1 Query Problem — solved with GraphQL.',
    ],
    correctIndex: 0,
    explanation: 'A Cache Stampede happens when a hot key expires under heavy concurrency. Request coalescing (Singleflight) lets only ONE request query the DB while the rest await its result.',
  },
  'cap-theorem': {
    chapter: 'distributed-systems',
    question: 'During a real network partition (P) between two database datacenters, what concrete trade-off does CAP Theorem force?',
    options: [
      'You can disable P (Partitions) by buying faster fiber cables.',
      'You must choose between rejecting writes on the minority side (CP — Consistency) or accepting potentially divergent writes on both sides (AP — Availability).',
      'You must switch from SQL to GraphQL.',
    ],
    correctIndex: 1,
    explanation: 'Network partitions are unavoidable in distributed systems, so when P occurs you explicitly choose CP (e.g., payments/locks) or AP (e.g., shopping cart/social likes).',
  },
  'consistent-hashing': {
    chapter: 'distributed-systems',
    question: 'Why does Consistent Hashing add Virtual Nodes (vnodes) per physical cache server on the hash ring?',
    options: [
      'To encrypt keys using SHA-256.',
      'To smooth out uneven key distribution (hotspots) and spread failover load evenly when one server crashes.',
      'To allow keys to be stored without a hash function.',
    ],
    correctIndex: 1,
    explanation: 'With only 1 point per server, key arcs are wildly uneven. Placing 100–200 virtual nodes per server balances key ownership and distributes load cleanly on node failure.',
  },
  'rate-limiter': {
    chapter: 'distributed-systems',
    question: 'Why do senior engineers put Kafka / SQS in front of slow downstream workers during a 10x traffic spike?',
    options: [
      'Kafka absorbs burst writes into a durable disk log so workers consume at their steady max rate (load leveling) without crashing the DB.',
      'Kafka executes SQL JOINs faster than PostgreSQL.',
      'Kafka automatically scales browser CPU cores.',
    ],
    correctIndex: 0,
    explanation: 'Message queues decouple fast ingestion from slow processing, absorbing spikes safely and allowing independent retry/DLQ handling.',
  },
  'circuit-breaker': {
    chapter: 'distributed-systems',
    question: 'What happens when a Circuit Breaker transitions to the OPEN state after repeated downstream timeouts?',
    options: [
      'It retries failed requests 10x faster to force the downstream service back up.',
      'It immediately fails fast locally without calling the broken dependency, freeing threads and giving the downstream service time to recover.',
      'It permanently deletes the downstream microservice from Kubernetes.',
    ],
    correctIndex: 1,
    explanation: 'Failing fast in OPEN prevents thread-pool exhaustion and cascading outages across your whole system, then HALF-OPEN sends a probe to check recovery.',
  },
  'saga-outbox': {
    chapter: 'distributed-systems',
    question: 'What is the "Dual-Write Bug" that the Transactional Outbox pattern solves?',
    options: [
      'Writing to both RAM and L1 CPU cache at the same time.',
      'Your service commits to its local DB, then crashes BEFORE publishing the event to Kafka — leaving downstream services permanently out of sync.',
      'Running two SQL SELECT queries inside the same function.',
    ],
    correctIndex: 1,
    explanation: 'By inserting the domain row AND the outbox event row inside the SAME local ACID transaction, a CDC relay (Debezium) guarantees at-least-once Kafka publishing.',
  },
  idempotency: {
    chapter: 'distributed-systems',
    question: 'A mobile client calls POST /charge, the server charges $49.99, but the HTTP 200 ACK drops on a flaky 4G network. How does an Idempotency-Key prevent a double charge on retry?',
    options: [
      'The server looks up the unique client Idempotency-Key in its transaction store, sees it already succeeded, and replays the original cached receipt without charging again.',
      'The client switches from POST to GET on retry.',
      'The Load Balancer blocks all mobile retries automatically.',
    ],
    correctIndex: 0,
    explanation: 'Storing the client-generated Idempotency-Key atomically with the payment commit guarantees retries return the exact same result with zero duplicate side effects.',
  },
  'raft-consensus': {
    chapter: 'distributed-systems',
    question: 'Why are production Raft / etcd clusters deployed with 5 nodes instead of 4 nodes?',
    options: [
      '4-node clusters are illegal in Raft.',
      'Both 3 and 4 nodes tolerate only 1 failure (4 needs Quorum=3, risking 2-2 ties), whereas 5 nodes tolerate 2 simultaneous failures.',
      '5 nodes run 5x faster than 4 nodes.',
    ],
    correctIndex: 1,
    explanation: 'Quorum = floor(N/2) + 1. A 4-node cluster needs 3 nodes alive (F=1, same as 3 nodes!) while costing more; a 5-node cluster needs 3 alive, surviving 2 crashes.',
  },
  'snowflake-bloom': {
    chapter: 'distributed-systems',
    question: 'When a Bloom Filter checks an incoming user ID and returns "0 (Definitely Not Present)", how accurate is that answer?',
    options: [
      '100% accurate — Bloom Filters have ZERO false negatives, so you can skip the DB lookup safely.',
      'Only 50% accurate — you still must query PostgreSQL.',
      'It only works if the key is a 64-bit integer.',
    ],
    correctIndex: 0,
    explanation: 'Bloom Filters can have a tiny tunable false-positive rate ("maybe present"), but NEVER a false negative — making them ideal shields against cache-penetration attacks.',
  },
  'microservices-grpc': {
    chapter: 'distributed-systems',
    question: 'Why do large engineering orgs often expose REST/JSON at the public edge while using gRPC/Protobuf internally between microservices?',
    options: [
      'Browsers and external partners integrate effortlessly with REST/JSON, while internal east-west calls benefit from compact binary Protobuf and HTTP/2 multiplexing.',
      'gRPC cannot run over TCP.',
      'REST does not support TLS encryption.',
    ],
    correctIndex: 0,
    explanation: 'REST maximizes external interoperability and CDN caching, whereas gRPC cuts internal serialization CPU and payload size by ~60–75% with strict schemas.',
  },
  'solid-strategy': {
    chapter: 'lld-mastery',
    question: 'How does the Strategy Pattern satisfy the Open-Closed Principle (OCP) in a Parking Lot pricing engine?',
    options: [
      'By adding another `else if` branch inside the core Checkout class for every vehicle type.',
      'Checkout depends on a `PricingStrategy` interface, so new rules (e.g. EV Charging) are added as new classes with zero edits to Checkout.',
      'By making all fields `public static`.',
    ],
    correctIndex: 1,
    explanation: 'Dependency on abstractions lets you extend behavior by plugging in new strategy classes without modifying battle-tested core orchestration code.',
  },
  'state-machine': {
    chapter: 'lld-mastery',
    question: 'Why is the State Pattern preferred over scattered boolean flags (`isPaid`, `isDispensing`, `isOutOfStock`) in a Vending Machine LLD?',
    options: [
      'Each concrete State explicitly defines valid transitions and rejects illegal actions, eliminating impossible flag combinations.',
      'Booleans are deprecated in TypeScript and Java.',
      'State machines bypass memory allocation.',
    ],
    correctIndex: 0,
    explanation: 'Encapsulating state-specific behavior into discrete State objects prevents tangled conditionals and makes illegal transitions impossible by design.',
  },
  'concurrency-deadlock': {
    chapter: 'lld-mastery',
    question: 'Thread A locks Account 1 then waits for Account 2; Thread B locks Account 2 then waits for Account 1. What is the cleanest way to eliminate this deadlock?',
    options: [
      'Increase the thread sleep timeout.',
      'Enforce canonical lock ordering: always acquire locks in ascending account ID order (lower ID first, higher ID second).',
      'Remove all locks from bank transfers.',
    ],
    correctIndex: 1,
    explanation: 'Ordering locks consistently breaks the "Circular Wait" Coffman condition, making AB-BA deadlocks mathematically impossible.',
  },
  'observer-pattern': {
    chapter: 'lld-mastery',
    question: 'How does the Observer (Pub/Sub) pattern keep an OrderService decoupled from Email, SMS, and Inventory notifications?',
    options: [
      'OrderService publishes an `OrderPlaced` event to subscribed listeners without knowing concrete notifier implementations.',
      'OrderService directly imports and awaits every notification SDK synchronously.',
      'Each notifier polls the OrderService constructor every millisecond.',
    ],
    correctIndex: 0,
    explanation: 'Inverting control via subscriptions lets you add or remove downstream observers at runtime with zero changes to the publisher.',
  },
  'factory-builder': {
    chapter: 'lld-mastery',
    question: 'When should you choose the Builder Pattern over a Factory Method?',
    options: [
      'When constructing a complex immutable object with many optional parameters (e.g. HttpRequest with headers, timeout, retries, auth) to avoid telescoping constructors.',
      'Whenever you only have a single required parameter.',
      'Only for database connection pools.',
    ],
    correctIndex: 0,
    explanation: 'Factories encapsulate WHICH subtype to instantiate; Builders construct complex multi-field objects step-by-step with readable validation before `.build()`.',
  },
  'rag-vector-search': {
    chapter: 'genai-llm',
    question:
      'Why do production RAG architectures pair Dense Vector Search (HNSW) with lexical BM25 keyword search (Hybrid Search)?',
    options: [
      'Dense embeddings capture semantic meaning well but often miss exact identifiers like error codes, SKUs, or function names—BM25 catches exact token matches.',
      'Vector databases cannot store strings longer than 128 bytes.',
      'BM25 eliminates the need for an LLM entirely.',
    ],
    correctIndex: 0,
    explanation:
      'Hybrid search merges HNSW semantic matches and BM25 exact lexical matches via Reciprocal Rank Fusion (RRF), then a Cross-Encoder reranks the top candidates for maximum grounding.',
  },
  'llm-inference-cache': {
    chapter: 'genai-llm',
    question:
      'Why does Continuous Batching with PagedAttention dramatically increase LLM serving throughput compared to static batching?',
    options: [
      'It compresses every LLM weight down to 1-bit integers automatically.',
      'It avoids GPU idle padding by inserting new requests as soon as any sequence finishes and eliminates KV-cache memory fragmentation.',
      'It runs LLM decoding inside browser JavaScript instead of GPUs.',
    ],
    correctIndex: 1,
    explanation:
      'In static batching, short prompts wait idly for the longest prompt in the batch. Continuous batching schedules at the token iteration level, while PagedAttention prevents wasted KV-cache VRAM.',
  },
  'lru-cache': {
    chapter: 'lld-mastery',
    question: 'Why does an O(1) LRU Cache combine BOTH a HashMap AND a Doubly Linked List?',
    options: [
      'HashMap gives O(1) key lookup to the node pointer, and Doubly Linked List gives O(1) removal & move-to-head/evict-tail without shifting elements.',
      'Arrays cannot store integers in memory.',
      'A singly linked list cannot store keys.',
    ],
    correctIndex: 0,
    explanation: 'A HashMap alone has no recency order, and a Linked List alone requires O(N) search; combining HashMap<Key, DLLNode> achieves strict O(1) `get` and `put`.',
  },
};
