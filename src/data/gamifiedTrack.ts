import type { CourseDestination } from '../components/CourseHomePage';

export interface ArchitectRank {
  level: number;
  title: string;
  minXp: number;
  maxXp: number;
  summary: string;
}

export interface BossQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuestStage {
  id: string;
  order: string;
  track: 'HLD' | 'LLD' | 'BOSS';
  title: string;
  subtitle: string;
  xpReward: number;
  estimatedTime: string;
  workspaceLabel: string;
  workspaceDest: CourseDestination;
  secondaryLabel: string;
  secondaryDest: CourseDestination;
  objectives: string[];
  bossTitle: string;
  bossQuestions: BossQuestion[];
}

export interface IncidentSprintQuestion {
  id: string;
  track: 'HLD' | 'LLD';
  incidentCode: string;
  severity: 'SEV-1' | 'SEV-2';
  title: string;
  symptom: string;
  options: string[];
  correctIndex: number;
  postmortem: string;
}

export const ARCHITECT_RANKS: ArchitectRank[] = [
  {
    level: 1,
    title: 'Junior Builder',
    minXp: 0,
    maxXp: 300,
    summary: 'Learning single-server bottlenecks, OOP basics, and clean API boundaries.',
  },
  {
    level: 2,
    title: 'Backend Engineer',
    minXp: 300,
    maxXp: 750,
    summary: 'Applying load balancers, caching, SOLID principles, and indexing cleanly.',
  },
  {
    level: 3,
    title: 'Systems Designer',
    minXp: 750,
    maxXp: 1500,
    summary: 'Designing sharded databases, state machines, and concurrency-safe services.',
  },
  {
    level: 4,
    title: 'Senior Architect',
    minXp: 1500,
    maxXp: 2600,
    summary: 'Defending CAP trade-offs, AWS Multi-AZ failover, and full machine-coding rounds.',
  },
  {
    level: 5,
    title: 'Staff Engineer',
    minXp: 2600,
    maxXp: 4000,
    summary: 'Orchestrating Raft quorums, Sagas, cloud FinOps optimization, and timed drills.',
  },
  {
    level: 6,
    title: 'Principal Fellow',
    minXp: 4000,
    maxXp: 6000,
    summary: 'Complete mastery across High-Level distributed architecture and Low-Level code craft.',
  },
];

export function getRankForXp(xp: number): {
  current: ArchitectRank;
  next: ArchitectRank | null;
  pctToNext: number;
} {
  let current = ARCHITECT_RANKS[0];
  for (const rank of ARCHITECT_RANKS) {
    if (xp >= rank.minXp) {
      current = rank;
    }
  }
  const idx = ARCHITECT_RANKS.findIndex((r) => r.level === current.level);
  const next = idx + 1 < ARCHITECT_RANKS.length ? ARCHITECT_RANKS[idx + 1] : null;
  if (!next) {
    return { current, next: null, pctToNext: 100 };
  }
  const span = Math.max(1, next.minXp - current.minXp);
  const pctToNext = Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / span) * 100)));
  return { current, next, pctToNext };
}

export const QUEST_STAGES: QuestStage[] = [
  {
    id: 'stage-1-hld-foundations',
    order: 'Stage 01',
    track: 'HLD',
    title: 'Single-Server Escape & Edge Routing',
    subtitle: 'Eliminate single points of failure with stateless fleets, L7 load balancers, CDN edge caching, and capacity math.',
    xpReward: 150,
    estimatedTime: '35 min',
    workspaceLabel: 'Play HLD Visual Labs',
    workspaceDest: 'hld-visual',
    secondaryLabel: 'Open Capacity Math',
    secondaryDest: 'hld-estimator',
    objectives: [
      'Move user sessions out of local server RAM into Redis or signed tokens',
      'Calculate average & peak QPS from DAU and read/write ratios',
      'Route variable-duration traffic with Least Connections + health probes',
    ],
    bossTitle: 'Stage 01 Boss Check: Traffic Spike Readiness',
    bossQuestions: [
      {
        id: 's1-q1',
        prompt: 'Your 4 app servers sit behind an ALB, but users get randomly logged out on every second click. What is the root cause?',
        options: [
          'DNS TTL is set too low on the root domain',
          'Session state is stored in local server RAM instead of a shared Redis store',
          'Round Robin requires WebSockets for login cookies',
        ],
        correctIndex: 1,
        explanation: 'Horizontal scaling requires stateless app servers. Moving sessions into Redis (or signed stateless JWTs) lets any healthy server serve any request.',
      },
      {
        id: 's1-q2',
        prompt: 'A single request fans out in parallel to 20 microservices, each with a 99% chance of finishing under 50 ms. What happens to overall p99 latency?',
        options: [
          'It stays at 50 ms because calls run in parallel',
          'Tail latency amplifies sharply—the odds of at least one slow call jump to ~18%',
          'It drops by 20x due to concurrency',
        ],
        correctIndex: 1,
        explanation: '1 - (0.99^20) ≈ 18.2% of requests hit at least one slow tail node. This is why hedged requests, timeouts, and caching matter on fan-out paths.',
      },
      {
        id: 's1-q3',
        prompt: 'Users upload 100 MB videos to your API servers, exhausting worker threads and bandwidth. What is the production fix?',
        options: [
          'Increase NGINX request timeout to 10 minutes',
          'Issue short-lived S3 Presigned URLs so clients upload directly to Object Storage',
          'Store raw MP4 binary blobs inside PostgreSQL BYTEA columns',
        ],
        correctIndex: 1,
        explanation: 'Presigned URLs bypass app compute completely—clients stream bytes directly to S3/GCS while app servers only record lightweight metadata.',
      },
    ],
  },
  {
    id: 'stage-2-lld-solid',
    order: 'Stage 02',
    track: 'LLD',
    title: 'Clean Code Forge: OOP, SOLID & UML',
    subtitle: 'Replace brittle god-classes and giant if/else blocks with composable interfaces and extensible domain models.',
    xpReward: 150,
    estimatedTime: '40 min',
    workspaceLabel: 'Open OOP & SOLID Studio',
    workspaceDest: 'lld-foundations',
    secondaryLabel: 'Play LLD Visuals',
    secondaryDest: 'lld-visual',
    objectives: [
      'Apply Open-Closed Principle by injecting pluggable Strategy interfaces',
      'Prefer composition ("has-a") over deep rigid inheritance chains',
      'Model Composition vs Aggregation cleanly before coding',
    ],
    bossTitle: 'Stage 02 Boss Check: SOLID Architecture Defense',
    bossQuestions: [
      {
        id: 's2-q1',
        prompt: 'Every time Product adds a new payment method (UPI, Apple Pay, Crypto), you must edit a 200-line switch block inside CheckoutService. Which principle is violated?',
        options: [
          'Open-Closed Principle (OCP) — extract a PaymentStrategy interface',
          'Single-threaded Event Loop Principle',
          'CAP Partition Tolerance Principle',
        ],
        correctIndex: 0,
        explanation: 'Classes should be open for extension but closed for modification. Injecting a PaymentStrategy lets you add new providers without touching CheckoutService.',
      },
      {
        id: 's2-q2',
        prompt: 'In a Parking Lot LLD round, why should ParkingLot compose a PricingStrategy rather than subclassing HourlyParkingLot and FlatRateParkingLot?',
        options: [
          'TypeScript does not support class inheritance',
          'Composition lets pricing rules vary independently from spot assignment without class explosion',
          'Subclasses cannot hold private fields',
        ],
        correctIndex: 1,
        explanation: 'Composition avoids combinatorial subclasses (WeekendHourlyCompactParkingLot) and makes runtime strategy swaps trivial.',
      },
      {
        id: 's2-q3',
        prompt: 'What is the UML distinction between Composition and Aggregation?',
        options: [
          'Composition implies strong lifecycle ownership (destroying Order destroys OrderItems); Aggregation allows independent lifecycles',
          'Aggregation is only used for databases; Composition is only for UI',
          'There is no lifecycle difference—both are synonyms for inheritance',
        ],
        correctIndex: 0,
        explanation: 'In Composition (filled diamond), child parts cannot exist meaningfully without the whole; in Aggregation (hollow diamond), referenced objects outlive the container.',
      },
    ],
  },
  {
    id: 'stage-3-hld-data',
    order: 'Stage 03',
    track: 'HLD',
    title: 'Data, Storage Engines & Cache Fortress',
    subtitle: 'Master SQL vs LSM NoSQL, B-Tree indexing, ACID locking, Read-Your-Writes, sharding, and cache stampede protection.',
    xpReward: 175,
    estimatedTime: '50 min',
    workspaceLabel: 'Build HLD Topologies (8)',
    workspaceDest: 'hld-builds',
    secondaryLabel: 'Play Storage Visuals',
    secondaryDest: 'hld-visual',
    objectives: [
      'Stop 50-request cold-key thundering herds with Singleflight request coalescing',
      'Eliminate lost updates on concurrent inventory writes using row locks or optimistic versions',
      'Fix celebrity hot shards with key salting and consistent hashing vNodes',
    ],
    bossTitle: 'Stage 03 Boss Check: Database Under Fire',
    bossQuestions: [
      {
        id: 's3-q1',
        prompt: 'A viral celebrity profile key expires in Redis while 2,000 requests/sec arrive, crashing PostgreSQL. What is the cleanest fix?',
        options: [
          'Turn off Redis TTL completely so keys never expire',
          'Use Singleflight coalescing (or probabilistic early refresh) so only 1 request queries Postgres per expired key',
          'Switch from HTTP/2 to HTTP/1.1',
        ],
        correctIndex: 1,
        explanation: 'Singleflight collapses thousands of simultaneous cache-miss queries for the same key into a single in-flight database call.',
      },
      {
        id: 's3-q2',
        prompt: 'A user updates their profile bio and immediately refreshes, seeing their old bio from an async read replica. How do you guarantee Read-Your-Writes?',
        options: [
          'Force all global users to read from Primary forever',
          'Pin that user’s reads to Primary (or track LSN/replication watermark) for a short window after their write',
          'Increase replica count from 2 to 10',
        ],
        correctIndex: 1,
        explanation: 'Session/author pinning routes the writer’s immediate reads to Primary (or a caught-up replica via LSN) while keeping 99% of other reads on replicas.',
      },
      {
        id: 's3-q3',
        prompt: 'Why does OFFSET 500000 LIMIT 20 get painfully slow on a 10M-row feed table, and how do you fix it?',
        options: [
          'SQL must scan and discard 500,000 rows first; replace with keyset cursor pagination (WHERE id < last_id ORDER BY id DESC LIMIT 20)',
          'LIMIT 20 disables B-Tree indexes in PostgreSQL',
          'UUIDs cannot be sorted in relational databases',
        ],
        correctIndex: 0,
        explanation: 'Keyset (cursor) pagination jumps straight to the B-Tree index entry in O(log N) time and avoids duplicate/skipped items when new rows insert.',
      },
    ],
  },
  {
    id: 'stage-4-lld-concurrency',
    order: 'Stage 04',
    track: 'LLD',
    title: 'Concurrency & Machine Coding Gauntlet',
    subtitle: 'Prevent thread deadlocks, implement O(1) LRU caches, refactor real code labs, and ace Top 8 machine coding rounds.',
    xpReward: 175,
    estimatedTime: '55 min',
    workspaceLabel: 'Solve 8 Code Refactor Labs',
    workspaceDest: 'lld-code',
    secondaryLabel: 'Top 8 Machine Coding',
    secondaryDest: 'lld-machine-coding',
    objectives: [
      'Break circular wait deadlocks via strict canonical lock ordering (min(id) → max(id))',
      'Model complex lifecycles (Order, Elevator, Vending Machine) with the State Pattern',
      'Combine HashMap + Doubly Linked List for O(1) get/put LRU Cache',
    ],
    bossTitle: 'Stage 04 Boss Check: Thread-Safe Machine Coding',
    bossQuestions: [
      {
        id: 's4-q1',
        prompt: 'Thread A locks Account 101 then waits for Account 205; Thread B locks Account 205 then waits for Account 101. How do you eliminate this deadlock?',
        options: [
          'Add Thread.sleep(100) before every transfer',
          'Enforce canonical lock ordering: always acquire the lock with the smaller accountId first',
          'Make account balances floating-point numbers',
        ],
        correctIndex: 1,
        explanation: 'Canonical ordering breaks the circular-wait Coffman condition mathematically, guaranteeing deadlock-free transfers without coarse global locks.',
      },
      {
        id: 's4-q2',
        prompt: 'Why does an O(1) LRU Cache require a Doubly Linked List paired with a HashMap instead of a Singly Linked List?',
        options: [
          'Singly Linked Lists cannot store strings',
          'Moving an accessed node to the head or evicting the tail in O(1) requires updating both prev and next pointers directly',
          'Doubly Linked Lists use half the memory',
        ],
        correctIndex: 1,
        explanation: 'Without a prev pointer, removing a middle node found via HashMap takes O(N) traversal to locate its predecessor.',
      },
      {
        id: 's4-q3',
        prompt: 'In a multi-entry Parking Lot machine coding round, two cars enter simultaneously when only 1 Compact spot remains. How do you avoid double-booking?',
        options: [
          'Check spot.isFree() in the controller and mark occupied 5 lines later',
          'Guard spot reservation atomically inside the Floor/SpotAssignment lock (or CAS) so check-and-reserve is indivisible',
          'Let both cars park and resolve it at exit billing',
        ],
        correctIndex: 1,
        explanation: 'Checking and reserving must happen atomically under fine-grained per-floor or per-spot synchronization to prevent TOCTOU race conditions.',
      },
    ],
  },
  {
    id: 'stage-5-hld-distributed',
    order: 'Stage 05',
    track: 'HLD',
    title: 'Distributed Consensus, Sagas & AWS FinOps',
    subtitle: 'Survive network partitions, enforce payment idempotency, wire live Multi-AZ AWS graphs, and cut wasted cloud spend.',
    xpReward: 200,
    estimatedTime: '60 min',
    workspaceLabel: 'Launch AWS Simulator',
    workspaceDest: 'simulator',
    secondaryLabel: 'Top 12 HLD Blueprints',
    secondaryDest: 'hld-cases',
    objectives: [
      'Guarantee safe payment retries with client-generated Idempotency Keys + Transactional Outbox',
      'Survive AZ outages in the AWS Simulator while keeping monthly FinOps cost lean',
      'Explain Raft majority quorums (3/5) and Saga compensating transactions',
    ],
    bossTitle: 'Stage 05 Boss Check: Staff Distributed Systems',
    bossQuestions: [
      {
        id: 's5-q1',
        prompt: 'A mobile client retries POST /payments after a cellular timeout, even though the first charge already succeeded. How do you prevent double-charging?',
        options: [
          'Reject all retries for 24 hours per user',
          'Require a client-generated Idempotency-Key stored with a unique constraint alongside the ledger write so retries return the original receipt',
          'Use UDP instead of TCP for payment requests',
        ],
        correctIndex: 1,
        explanation: 'Storing the Idempotency-Key atomically in the same DB transaction as the charge makes network retries completely safe and deterministic.',
      },
      {
        id: 's5-q2',
        prompt: 'In a 5-node Raft cluster, a network partition isolates 2 nodes (including the old Leader) from the other 3 nodes. What happens?',
        options: [
          'Both sides accept writes simultaneously and merge later',
          'The 3-node majority elects a new Leader for Term N+1; the isolated 2-node minority cannot commit writes',
          'The entire 5-node cluster halts until all 5 nodes reconnect',
        ],
        correctIndex: 1,
        explanation: 'Raft requires a strict majority quorum (floor(N/2)+1 = 3). This prevents split-brain while staying available on the majority partition.',
      },
      {
        id: 's5-q3',
        prompt: 'Your AWS Simulator bill shows 65% of monthly spend going to NAT Gateway + cross-AZ egress between EC2 and S3. What is the FinOps fix?',
        options: [
          'Downgrade your database to a single AZ with no backups',
          'Attach an S3 VPC Gateway Endpoint (free) and place CloudFront in front of public media',
          'Switch all EC2 instances to GPU instances',
        ],
        correctIndex: 1,
        explanation: 'S3 Gateway Endpoints eliminate NAT Gateway data-processing charges for S3 traffic, and CloudFront cuts direct origin egress dramatically.',
      },
    ],
  },
  {
    id: 'stage-6-final-boss',
    order: 'Stage 06',
    track: 'BOSS',
    title: 'Final Boss: Full Staff Interview Gauntlet',
    subtitle: 'Combine HLD distributed resilience with LLD code extensibility under timed pressure to claim your Staff Architect certification.',
    xpReward: 250,
    estimatedTime: '45 min',
    workspaceLabel: 'Enter 45-Min Mock Drill',
    workspaceDest: 'drill',
    secondaryLabel: 'Practice AWS Simulator',
    secondaryDest: 'simulator',
    objectives: [
      'Pass the cross-track HLD + LLD Final Boss decision challenge below',
      'Complete a timed 45-minute structured Senior Mock Interview Drill',
      'Defend trade-offs clearly across latency, durability, extensibility, and cost',
    ],
    bossTitle: 'Final Boss Raid: HLD + LLD Combined Defense',
    bossQuestions: [
      {
        id: 's6-q1',
        prompt: 'OrderService saves an Order to Postgres and then publishes an event to Kafka—but crashes between the two calls. How do you guarantee eventual delivery?',
        options: [
          'Wrap Kafka and Postgres in a 2-minute HTTP retry loop on the client',
          'Use the Transactional Outbox Pattern: write the event to an outbox table in the same Postgres transaction and tail it via CDC/Debezium',
          'Ignore lost events because Kafka is durable',
        ],
        correctIndex: 1,
        explanation: 'Dual writes across two systems are never atomic. Writing to an Outbox table inside the DB transaction guarantees atomic capture and at-least-once relay to Kafka.',
      },
      {
        id: 's6-q2',
        prompt: 'You are asked to design a Rate Limiter in BOTH an LLD round and an HLD round. How should your solution differ?',
        options: [
          'Draw AWS API Gateway in both rounds and skip writing classes',
          'In LLD, design clean RateLimiterStrategy interfaces, thread-safe TokenBucket classes, and clock injection; in HLD, focus on Redis Lua atomic scripts, edge placement, and failure mode (fail-open vs fail-closed)',
          'Use the exact same single-machine HashMap in both rounds',
        ],
        correctIndex: 1,
        explanation: 'Great candidates calibrate altitude instantly: LLD proves clean OOP, testability, and local thread safety; HLD proves distributed state atomicity, latency, and blast radius.',
      },
      {
        id: 's6-q3',
        prompt: 'During a flash sale, a downstream Fraud API starts hanging for 30 seconds per request, stalling all Checkout threads. What protects Checkout?',
        options: [
          'Increase thread pool size from 200 to 20,000',
          'Combine tight timeouts, bulkheads, and a Circuit Breaker (Closed → Open → Half-Open) with a graceful fallback policy',
          'Disable TLS encryption to save CPU',
        ],
        correctIndex: 1,
        explanation: 'Circuit Breakers fail fast once error/timeout thresholds trip, preserving thread pools and letting the degraded downstream recover without cascading collapse.',
      },
    ],
  },
];

export const DAILY_INCIDENT_SPRINTS: IncidentSprintQuestion[] = [
  {
    id: 'inc-1',
    track: 'HLD',
    incidentCode: 'INC-401',
    severity: 'SEV-1',
    title: 'Checkout Latency Spikes from 45 ms to 12,000 ms',
    symptom:
      'Postgres CPU hits 100% right after a marketing push. Active queries show thousands of identical SELECT * FROM products WHERE slug = "flash-deal-1" running concurrently.',
    options: [
      'Add a read replica immediately and wait 15 minutes for snapshot hydration',
      'Enable Singleflight coalescing + short jittered TTL caching on the hot product key',
      'Switch the product table from PostgreSQL to MongoDB mid-incident',
    ],
    correctIndex: 1,
    postmortem:
      'Classic cache stampede on a hot key expiration. Singleflight collapses concurrent misses into 1 DB query, and TTL jitter prevents synchronized expirations.',
  },
  {
    id: 'inc-2',
    track: 'LLD',
    incidentCode: 'INC-402',
    severity: 'SEV-1',
    title: 'Wallet Transfer Workers Frozen at 0% CPU',
    symptom:
      'Thread dumps show 64 worker threads parked in BLOCKED state waiting on ReentrantLock instances across pairs of UserWallet objects.',
    options: [
      'Double the JVM heap size to 32 GB',
      'Enforce deterministic lock acquisition ordering by sorting wallet IDs before locking',
      'Remove all locks from the transfer method so threads never wait',
    ],
    correctIndex: 1,
    postmortem:
      '0% CPU with BLOCKED threads is a textbook circular deadlock. Acquiring locks in ascending walletId order eliminates circular wait completely.',
  },
  {
    id: 'inc-3',
    track: 'HLD',
    incidentCode: 'INC-403',
    severity: 'SEV-2',
    title: 'Duplicate Order Charges After Mobile Network Hiccup',
    symptom:
      '2.4% of commuters on subway connections are charged twice when their app retries timed-out checkout requests.',
    options: [
      'Implement client-generated Idempotency-Key deduplication inside the payment transaction',
      'Disable automatic HTTP retries on the mobile client entirely',
      'Cache the POST response inside CloudFront CDN for 10 minutes',
    ],
    correctIndex: 0,
    postmortem:
      'Networks drop ACKs all the time. Idempotency keys stored atomically with the payment record ensure retries safely replay the original receipt.',
  },
  {
    id: 'inc-4',
    track: 'LLD',
    incidentCode: 'INC-404',
    severity: 'SEV-2',
    title: 'New Discount Campaign Breaks Core Billing Tests',
    symptom:
      'Adding a "Buy 2 Get 1" promo required modifying 4 existing if/else chains inside InvoiceCalculator, introducing regressions in Enterprise tax rules.',
    options: [
      'Copy-paste InvoiceCalculator into InvoiceCalculatorV2 for every campaign',
      'Refactor discount calculation behind a composable DiscountRuleStrategy interface (Open-Closed Principle)',
      'Move all discount math into raw SQL triggers',
    ],
    correctIndex: 1,
    postmortem:
      'Injecting a list of isolated DiscountRuleStrategy implementations keeps core billing closed for modification and allows unit testing each promo independently.',
  },
  {
    id: 'inc-5',
    track: 'HLD',
    incidentCode: 'INC-405',
    severity: 'SEV-1',
    title: 'Shard #3 Melts Down While Shards #1, #2, #4 Sit at 12% CPU',
    symptom:
      'A celebrity with 40M followers posts a live poll. Every vote writes to shard = hash(celebrity_id) % 4, saturating Shard #3 disk IOPS.',
    options: [
      'Append a random salt suffix (0..15) to celebrity partition keys and fan-in aggregate counts asynchronously',
      'Add a B-Tree index on the vote timestamp column',
      'Turn off database durability (fsync = off) on Shard #3',
    ],
    correctIndex: 0,
    postmortem:
      'Write key salting splits one hot logical key across multiple physical shards, trading slightly more complex read aggregation for linear write scale.',
  },
  {
    id: 'inc-6',
    track: 'LLD',
    incidentCode: 'INC-406',
    severity: 'SEV-2',
    title: 'Illegal Order Transitions (SHIPPED → PENDING) Reaching Production',
    symptom:
      'Different microservices mutate order.status = "CANCELLED" directly via public setters, causing refunded items to still ship.',
    options: [
      'Add a boolean flag isActuallyShipped alongside status',
      'Encapsulate transitions inside a strict OrderStateMachine (State Pattern) and remove public status setters',
      'Run a nightly cron job to delete inconsistent orders',
    ],
    correctIndex: 1,
    postmortem:
      'Encapsulation plus the State Pattern makes invalid state transitions impossible at the domain layer, enforcing invariants in one single place.',
  },
];
