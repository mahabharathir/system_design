import type {
  CanvasEdge,
  CanvasNode,
  ChaosConfig,
  ComponentType,
  GraphSimulationResult,
} from './graphSimulator';

export interface DimensionScore {
  name: 'Scalability' | 'Availability' | 'Latency' | 'Cost Efficiency' | 'Trade-offs';
  score: number; // 0..20
  max: 20;
  feedback: string;
}

export interface ArchitectureEvaluation {
  totalScore: number; // 0..100
  verdict: 'Needs Work' | 'Decent' | 'Good' | 'Excellent' | 'Architect Level';
  dimensions: DimensionScore[];
  nextActionTip: string;
}

export interface GuidedStep {
  id: string;
  instruction: string;
  hint: string;
  recommendedType?: ComponentType;
  check: (nodes: CanvasNode[], edges: CanvasEdge[], sim: GraphSimulationResult) => boolean;
}

export interface GuidedProblem {
  id: string;
  number: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Senior';
  targetRps: number;
  maxLatencyMs: number;
  maxCostUsd: number;
  brief: string;
  steps: GuidedStep[];
  starterNodes: CanvasNode[];
  starterEdges: CanvasEdge[];
  referenceNodes: CanvasNode[];
  referenceEdges: CanvasEdge[];
}

function hasConnectedType(nodes: CanvasNode[], edges: CanvasEdge[], types: ComponentType[]): boolean {
  return nodes.some(
    (n) =>
      types.includes(n.type) &&
      (edges.some((e) => e.to === n.id) || edges.some((e) => e.from === n.id))
  );
}

function hasEdgeBetween(
  nodes: CanvasNode[],
  edges: CanvasEdge[],
  fromTypes: ComponentType[],
  toTypes: ComponentType[]
): boolean {
  return edges.some((e) => {
    const a = nodes.find((n) => n.id === e.from);
    const b = nodes.find((n) => n.id === e.to);
    return Boolean(a && b && fromTypes.includes(a.type) && toTypes.includes(b.type));
  });
}

export const GUIDED_PROBLEMS: GuidedProblem[] = [
  {
    id: 'gp-starter',
    number: '01',
    title: 'Scale a Single Server (Zero to 20k RPS)',
    difficulty: 'Beginner',
    targetRps: 20000,
    maxLatencyMs: 45,
    maxCostUsd: 2200,
    brief:
      'Your startup launched on 1 App Server + 1 Postgres DB and immediately crashed at 20,000 req/s. Follow the 4 guided steps to eliminate bottlenecks and hit Architect Level.',
    starterNodes: [
      { id: 'u1', type: 'users', label: 'Launch Users', x: 40, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 20000, rateLimitRps: 0, crashed: false },
      { id: 'a1', type: 'app', label: 'App Server', x: 320, y: 176, replicas: 1, capacityPerUnit: 8000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'd1', type: 'sqldb', label: 'Primary Postgres', x: 600, y: 176, replicas: 1, capacityPerUnit: 6000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    starterEdges: [
      { id: 'e1', from: 'u1', to: 'a1' },
      { id: 'e2', from: 'a1', to: 'd1' },
    ],
    steps: [
      {
        id: 's1',
        instruction: 'Add a Load Balancer (or API Gateway) between Users and App Server',
        hint: 'Click "Load Bal" in the left palette, disconnect Users -> App, and wire Users -> Load Bal -> App Server.',
        recommendedType: 'lb',
        check: (n, e) => hasConnectedType(n, e, ['lb', 'gateway']),
      },
      {
        id: 's2',
        instruction: 'Scale App Server replicas horizontally (>= 3 replicas)',
        hint: 'Click App Server on the canvas -> open Node Inspector -> drag Horizontal Replicas to 3 or 4.',
        check: (n) => n.some((x) => x.type === 'app' && x.replicas >= 3),
      },
      {
        id: 's3',
        instruction: 'Insert a Redis Cache before Postgres to absorb read load',
        hint: 'Add "Redis" from Data & Messaging, remove App -> Postgres wire, and wire App -> Redis -> Postgres.',
        recommendedType: 'cache',
        check: (n, e) => hasEdgeBetween(n, e, ['app', 'gateway'], ['cache']),
      },
      {
        id: 's4',
        instruction: 'Achieve 0% Error Rate and p99 Latency < 45 ms',
        hint: 'Verify no red overloaded nodes remain and Redis has >= 80% hit rate.',
        check: (_n, _e, sim) => sim.totalIncomingRps >= 18000 && sim.errorRatePct === 0 && sim.p99LatencyMs < 45,
      },
    ],
    referenceNodes: [
      { id: 'u1', type: 'users', label: 'Launch Users', x: 32, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 20000, rateLimitRps: 0, crashed: false },
      { id: 'lb1', type: 'lb', label: 'L7 Load Balancer', x: 240, y: 176, replicas: 2, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'a1', type: 'app', label: 'Stateless App Tier', x: 448, y: 176, replicas: 3, capacityPerUnit: 8000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'rc1', type: 'cache', label: 'Redis Cache', x: 656, y: 176, replicas: 2, capacityPerUnit: 90000, hitRate: 88, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'd1', type: 'sqldb', label: 'Primary Postgres', x: 864, y: 176, replicas: 2, capacityPerUnit: 6000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    referenceEdges: [
      { id: 're1', from: 'u1', to: 'lb1' },
      { id: 're2', from: 'lb1', to: 'a1' },
      { id: 're3', from: 'a1', to: 'rc1' },
      { id: 're4', from: 'rc1', to: 'd1' },
    ],
  },
  {
    id: 'gp-tinyurl',
    number: '02',
    title: 'Design TinyURL (30k Read-Heavy Redirects)',
    difficulty: 'Beginner',
    targetRps: 30000,
    maxLatencyMs: 35,
    maxCostUsd: 2600,
    brief:
      'Handle 30,000 redirect clicks/sec in under 35ms while capturing click analytics asynchronously off the hot path.',
    starterNodes: [
      { id: 'u1', type: 'users', label: 'Link Clicks', x: 40, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 30000, rateLimitRps: 0, crashed: false },
      { id: 'lb1', type: 'lb', label: 'L7 Load Balancer', x: 248, y: 176, replicas: 2, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'a1', type: 'app', label: 'Redirect Service', x: 456, y: 176, replicas: 4, capacityPerUnit: 8000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    starterEdges: [
      { id: 'e1', from: 'u1', to: 'lb1' },
      { id: 'e2', from: 'lb1', to: 'a1' },
    ],
    steps: [
      {
        id: 'u-s1',
        instruction: 'Wire Redis Cache -> Key-Value / SQL Store from Redirect Service',
        hint: 'Add Redis + NoSQL (or Postgres), wire Redirect Service -> Redis -> DB.',
        recommendedType: 'cache',
        check: (n, e) => hasEdgeBetween(n, e, ['cache'], ['nosql', 'sqldb']),
      },
      {
        id: 'u-s2',
        instruction: 'Stream click analytics asynchronously via Kafka -> Worker',
        hint: 'Add Kafka and Async Worker. Wire Redirect Service -> Kafka -> Worker so analytics never add latency.',
        recommendedType: 'kafka',
        check: (n, e) => hasEdgeBetween(n, e, ['kafka'], ['worker']),
      },
      {
        id: 'u-s3',
        instruction: 'Hit 0% Error Rate and p99 < 35 ms at 30k RPS',
        hint: 'Tune Redis hit rate to 90% and ensure Redirect Service has >= 4 replicas.',
        check: (_n, _e, sim) => sim.totalIncomingRps >= 28000 && sim.errorRatePct === 0 && sim.p99LatencyMs < 35,
      },
    ],
    referenceNodes: [
      { id: 'u1', type: 'users', label: 'Link Clicks', x: 32, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 30000, rateLimitRps: 0, crashed: false },
      { id: 'lb1', type: 'lb', label: 'L7 Load Balancer', x: 224, y: 176, replicas: 2, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'a1', type: 'app', label: 'Redirect Service', x: 424, y: 176, replicas: 5, capacityPerUnit: 8000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'rc1', type: 'cache', label: 'Redis URL Cache', x: 632, y: 72, replicas: 2, capacityPerUnit: 90000, hitRate: 92, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'db1', type: 'nosql', label: 'Key-Value Store', x: 840, y: 72, replicas: 2, capacityPerUnit: 28000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'kf1', type: 'kafka', label: 'Click Event Bus', x: 632, y: 272, replicas: 2, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'wk1', type: 'worker', label: 'Analytics Worker', x: 840, y: 272, replicas: 2, capacityPerUnit: 15000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    referenceEdges: [
      { id: 're1', from: 'u1', to: 'lb1' },
      { id: 're2', from: 'lb1', to: 'a1' },
      { id: 're3', from: 'a1', to: 'rc1' },
      { id: 're4', from: 'rc1', to: 'db1' },
      { id: 're5', from: 'a1', to: 'kf1' },
      { id: 're6', from: 'kf1', to: 'wk1' },
    ],
  },
  {
    id: 'gp-instagram',
    number: '03',
    title: 'Design Instagram / Twitter News Feed (80k RPS)',
    difficulty: 'Intermediate',
    targetRps: 80000,
    maxLatencyMs: 50,
    maxCostUsd: 4500,
    brief:
      'Deliver media-heavy home feeds at 80k req/s. Offload media at the CDN edge, serve timelines from Redis, and fan-out posts asynchronously via Kafka.',
    starterNodes: [
      { id: 'u1', type: 'users', label: 'Feed Readers', x: 32, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 80000, rateLimitRps: 0, crashed: false },
      { id: 'gw1', type: 'gateway', label: 'API Gateway', x: 248, y: 176, replicas: 2, capacityPerUnit: 80000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'a1', type: 'app', label: 'Feed Service', x: 464, y: 176, replicas: 4, capacityPerUnit: 8000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'd1', type: 'sqldb', label: 'Post Database', x: 680, y: 176, replicas: 2, capacityPerUnit: 6000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    starterEdges: [
      { id: 'e1', from: 'u1', to: 'gw1' },
      { id: 'e2', from: 'gw1', to: 'a1' },
      { id: 'e3', from: 'a1', to: 'd1' },
    ],
    steps: [
      {
        id: 'ig-1',
        instruction: 'Place a CDN Edge PoP in front of API Gateway to offload 50% media/static reads',
        hint: 'Add CDN Edge, disconnect Users -> Gateway, and wire Users -> CDN -> Gateway.',
        recommendedType: 'cdn',
        check: (n, e) => hasEdgeBetween(n, e, ['users'], ['cdn']),
      },
      {
        id: 'ig-2',
        instruction: 'Insert Redis Timeline Cache between Feed Service and Post Database',
        hint: 'Add Redis Cache (90%+ hit rate) and route Feed Service -> Redis -> Post DB.',
        recommendedType: 'cache',
        check: (n, e) => hasEdgeBetween(n, e, ['app'], ['cache']),
      },
      {
        id: 'ig-3',
        instruction: 'Add Kafka + Async Fan-Out Workers for background timeline builds',
        hint: 'Add Kafka and Worker, then wire Feed Service -> Kafka -> Worker.',
        recommendedType: 'kafka',
        check: (n, e) => hasEdgeBetween(n, e, ['kafka'], ['worker']),
      },
      {
        id: 'ig-4',
        instruction: 'Scale Feed Service so Error Rate = 0% and p99 < 50 ms',
        hint: 'Increase Feed Service replicas to 6+ in Node Inspector.',
        check: (_n, _e, sim) => sim.totalIncomingRps >= 75000 && sim.errorRatePct === 0 && sim.p99LatencyMs < 50,
      },
    ],
    referenceNodes: [
      { id: 'u1', type: 'users', label: 'Feed Readers', x: 24, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 80000, rateLimitRps: 0, crashed: false },
      { id: 'cdn1', type: 'cdn', label: 'CDN Edge PoP', x: 208, y: 176, replicas: 2, capacityPerUnit: 500000, hitRate: 52, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'gw1', type: 'gateway', label: 'API Gateway', x: 392, y: 176, replicas: 2, capacityPerUnit: 80000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'a1', type: 'app', label: 'Feed Service', x: 576, y: 176, replicas: 6, capacityPerUnit: 8000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'rc1', type: 'cache', label: 'Redis Timelines', x: 768, y: 72, replicas: 2, capacityPerUnit: 90000, hitRate: 92, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'd1', type: 'sqldb', label: 'Post Database', x: 960, y: 72, replicas: 2, capacityPerUnit: 6000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'kf1', type: 'kafka', label: 'Fan-Out Stream', x: 768, y: 272, replicas: 2, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'wk1', type: 'worker', label: 'Fan-Out Workers', x: 960, y: 272, replicas: 2, capacityPerUnit: 15000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    referenceEdges: [
      { id: 're1', from: 'u1', to: 'cdn1' },
      { id: 're2', from: 'cdn1', to: 'gw1' },
      { id: 're3', from: 'gw1', to: 'a1' },
      { id: 're4', from: 'a1', to: 'rc1' },
      { id: 're5', from: 'rc1', to: 'd1' },
      { id: 're6', from: 'a1', to: 'kf1' },
      { id: 're7', from: 'kf1', to: 'wk1' },
    ],
  },
  {
    id: 'gp-whatsapp',
    number: '04',
    title: 'Design WhatsApp Real-Time Chat (50k Msg/s)',
    difficulty: 'Intermediate',
    targetRps: 50000,
    maxLatencyMs: 40,
    maxCostUsd: 3800,
    brief:
      'Support 50k concurrent messages/sec with WebSockets, LSM write-heavy storage (Cassandra), Redis presence routing, and async offline push notifications.',
    starterNodes: [
      { id: 'u1', type: 'users', label: 'Chat Clients', x: 32, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 50000, rateLimitRps: 0, crashed: false },
      { id: 'lb1', type: 'lb', label: 'L7 Sticky LB', x: 232, y: 176, replicas: 2, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    starterEdges: [{ id: 'e1', from: 'u1', to: 'lb1' }],
    steps: [
      {
        id: 'wa-1',
        instruction: 'Wire a scaled WebSocket Sync tier (>= 3 replicas) behind the Sticky LB',
        hint: 'Add "WS Sync" from Compute & Sync, scale to 3 replicas, and connect LB -> WS Sync.',
        recommendedType: 'websocket',
        check: (n, e) =>
          n.some((x) => x.type === 'websocket' && x.replicas >= 3) &&
          hasEdgeBetween(n, e, ['lb', 'gateway'], ['websocket']),
      },
      {
        id: 'wa-2',
        instruction: 'Persist chat history in Cassandra / NoSQL and track presence in Redis',
        hint: 'Add NoSQL (Cassandra) and Redis Cache; connect WS Sync to both.',
        recommendedType: 'nosql',
        check: (n, e) =>
          hasEdgeBetween(n, e, ['websocket'], ['nosql']) &&
          hasEdgeBetween(n, e, ['websocket'], ['cache']),
      },
      {
        id: 'wa-3',
        instruction: 'Add Kafka -> Push Notification Worker for offline recipients',
        hint: 'Connect WS Sync -> Kafka -> Worker.',
        recommendedType: 'kafka',
        check: (n, e) => hasEdgeBetween(n, e, ['kafka'], ['worker']),
      },
      {
        id: 'wa-4',
        instruction: 'Verify 0% Error Rate and p99 < 40 ms',
        hint: 'Scale Cassandra to 2+ shards if utilization is warm.',
        check: (_n, _e, sim) => sim.totalIncomingRps >= 45000 && sim.errorRatePct === 0 && sim.p99LatencyMs < 40,
      },
    ],
    referenceNodes: [
      { id: 'u1', type: 'users', label: 'Chat Clients', x: 32, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 50000, rateLimitRps: 0, crashed: false },
      { id: 'lb1', type: 'lb', label: 'L7 Sticky LB', x: 224, y: 176, replicas: 2, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'ws1', type: 'websocket', label: 'WebSocket Tier', x: 424, y: 176, replicas: 3, capacityPerUnit: 25000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'rc1', type: 'cache', label: 'Redis Presence', x: 640, y: 64, replicas: 2, capacityPerUnit: 90000, hitRate: 90, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'ns1', type: 'nosql', label: 'Cassandra History', x: 640, y: 176, replicas: 2, capacityPerUnit: 28000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'kf1', type: 'kafka', label: 'Offline Push Bus', x: 640, y: 288, replicas: 2, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'wk1', type: 'worker', label: 'APNs / FCM Worker', x: 848, y: 288, replicas: 2, capacityPerUnit: 15000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    referenceEdges: [
      { id: 're1', from: 'u1', to: 'lb1' },
      { id: 're2', from: 'lb1', to: 'ws1' },
      { id: 're3', from: 'ws1', to: 'rc1' },
      { id: 're4', from: 'ws1', to: 'ns1' },
      { id: 're5', from: 'ws1', to: 'kf1' },
      { id: 're6', from: 'kf1', to: 'wk1' },
    ],
  },
  {
    id: 'gp-stripe',
    number: '05',
    title: 'Design Stripe Payment Ledger (ACID + Rate Guard)',
    difficulty: 'Senior',
    targetRps: 24000,
    maxLatencyMs: 50,
    maxCostUsd: 3600,
    brief:
      'Protect checkout APIs with an edge Rate Limiter, persist balanced ledger transactions in sharded ACID Postgres, and relay bank webhooks via Outbox + Kafka.',
    starterNodes: [
      { id: 'u1', type: 'users', label: 'Merchant APIs', x: 32, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 24000, rateLimitRps: 0, crashed: false },
      { id: 'a1', type: 'app', label: 'Payment Engine', x: 344, y: 176, replicas: 2, capacityPerUnit: 8000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'd1', type: 'sqldb', label: 'ACID Ledger DB', x: 640, y: 176, replicas: 1, capacityPerUnit: 6000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    starterEdges: [
      { id: 'e1', from: 'u1', to: 'a1' },
      { id: 'e2', from: 'a1', to: 'd1' },
    ],
    steps: [
      {
        id: 'st-1',
        instruction: 'Add an Edge Rate Limiter between Merchant APIs and Payment Engine',
        hint: 'Add Rate Limiter, remove direct Users -> Payment wire, and wire Users -> Rate Limiter -> Payment Engine.',
        recommendedType: 'ratelimiter',
        check: (n, e) => hasEdgeBetween(n, e, ['users'], ['ratelimiter']),
      },
      {
        id: 'st-2',
        instruction: 'Scale Payment Engine (>= 4 replicas) and Shard ACID Ledger DB (>= 4 shards)',
        hint: 'Strong financial writes cannot skip the DB via Write-Back cache—scale ACID Postgres shards to 5.',
        check: (n) =>
          n.some((x) => x.type === 'app' && x.replicas >= 4) &&
          n.some((x) => x.type === 'sqldb' && x.replicas >= 4),
      },
      {
        id: 'st-3',
        instruction: 'Wire Outbox Kafka Bus -> PSP / Reconciliation Worker',
        hint: 'Add Kafka + Worker and wire Payment Engine -> Kafka -> Worker.',
        recommendedType: 'kafka',
        check: (n, e) => hasEdgeBetween(n, e, ['kafka'], ['worker']),
      },
      {
        id: 'st-4',
        instruction: 'Achieve 0% Error Rate and p99 < 50 ms at 24k TPS',
        hint: 'Ensure Rate Limiter ceiling is >= 30k req/s and Ledger DB has 5 shards.',
        check: (_n, _e, sim) => sim.totalIncomingRps >= 22000 && sim.errorRatePct === 0 && sim.p99LatencyMs < 50,
      },
    ],
    referenceNodes: [
      { id: 'u1', type: 'users', label: 'Merchant APIs', x: 32, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 24000, rateLimitRps: 0, crashed: false },
      { id: 'rl1', type: 'ratelimiter', label: 'Edge Rate Limiter', x: 232, y: 176, replicas: 2, capacityPerUnit: 250000, hitRate: 0, sourceRps: 0, rateLimitRps: 45000, crashed: false },
      { id: 'a1', type: 'app', label: 'Payment Engine', x: 432, y: 176, replicas: 4, capacityPerUnit: 8000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'd1', type: 'sqldb', label: 'ACID Ledger DB', x: 648, y: 88, replicas: 5, capacityPerUnit: 6000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'kf1', type: 'kafka', label: 'Outbox CDC Bus', x: 648, y: 264, replicas: 2, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'wk1', type: 'worker', label: 'PSP / Recon Worker', x: 856, y: 264, replicas: 2, capacityPerUnit: 15000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    referenceEdges: [
      { id: 're1', from: 'u1', to: 'rl1' },
      { id: 're2', from: 'rl1', to: 'a1' },
      { id: 're3', from: 'a1', to: 'd1' },
      { id: 're4', from: 'a1', to: 'kf1' },
      { id: 're5', from: 'kf1', to: 'wk1' },
    ],
  },
  {
    id: 'gp-notion',
    number: '06',
    title: 'Design Notion Workspace (Sync + Search Index)',
    difficulty: 'Senior',
    targetRps: 40000,
    maxLatencyMs: 45,
    maxCostUsd: 4200,
    brief:
      'Combine real-time WebSocket block sync, Redis ACL/block caching, sharded Postgres storage, and an async Kafka -> Elasticsearch full-text indexing pipeline.',
    starterNodes: [
      { id: 'u1', type: 'users', label: 'Workspace Editors', x: 32, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 40000, rateLimitRps: 0, crashed: false },
      { id: 'lb1', type: 'lb', label: 'L7 Sticky LB', x: 224, y: 176, replicas: 2, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'ws1', type: 'websocket', label: 'CRDT Sync Tier', x: 424, y: 176, replicas: 2, capacityPerUnit: 25000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    starterEdges: [
      { id: 'e1', from: 'u1', to: 'lb1' },
      { id: 'e2', from: 'lb1', to: 'ws1' },
    ],
    steps: [
      {
        id: 'nt-1',
        instruction: 'Wire Redis Block/ACL Cache -> Sharded Postgres DB from CRDT Sync Tier',
        hint: 'Add Redis Cache and Postgres, then connect CRDT Sync -> Redis -> Postgres.',
        recommendedType: 'cache',
        check: (n, e) => hasEdgeBetween(n, e, ['websocket'], ['cache']) && hasEdgeBetween(n, e, ['cache'], ['sqldb']),
      },
      {
        id: 'nt-2',
        instruction: 'Add Kafka -> Elasticsearch for permission-filtered full-text search',
        hint: 'Add Kafka and Search Index, then wire CRDT Sync -> Kafka -> Search.',
        recommendedType: 'search',
        check: (n, e) => hasEdgeBetween(n, e, ['kafka'], ['search']),
      },
      {
        id: 'nt-3',
        instruction: 'Reach 0% Error Rate and p99 < 45 ms at 40k RPS',
        hint: 'Scale CRDT Sync Tier to 2–3 replicas and set Redis hit rate >= 88%.',
        check: (_n, _e, sim) => sim.totalIncomingRps >= 36000 && sim.errorRatePct === 0 && sim.p99LatencyMs < 45,
      },
    ],
    referenceNodes: [
      { id: 'u1', type: 'users', label: 'Workspace Editors', x: 32, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 40000, rateLimitRps: 0, crashed: false },
      { id: 'lb1', type: 'lb', label: 'L7 Sticky LB', x: 224, y: 176, replicas: 2, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'ws1', type: 'websocket', label: 'CRDT Sync Tier', x: 424, y: 176, replicas: 3, capacityPerUnit: 25000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'rc1', type: 'cache', label: 'Redis ACL & Blocks', x: 632, y: 72, replicas: 2, capacityPerUnit: 90000, hitRate: 90, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'db1', type: 'sqldb', label: 'Sharded Block DB', x: 840, y: 72, replicas: 2, capacityPerUnit: 6000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'kf1', type: 'kafka', label: 'Block CDC Bus', x: 632, y: 272, replicas: 2, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'sr1', type: 'search', label: 'Elasticsearch', x: 840, y: 272, replicas: 2, capacityPerUnit: 18000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    referenceEdges: [
      { id: 're1', from: 'u1', to: 'lb1' },
      { id: 're2', from: 'lb1', to: 'ws1' },
      { id: 're3', from: 'ws1', to: 'rc1' },
      { id: 're4', from: 'rc1', to: 'db1' },
      { id: 're5', from: 'ws1', to: 'kf1' },
      { id: 're6', from: 'kf1', to: 'sr1' },
    ],
  },
];

/**
 * Connectivity-aware 100-Point Architecture Evaluator (inspired by SystemForge)
 * Grades the user's wired canvas across 5 interview dimensions (20 pts each).
 */
export function evaluateArchitecture(
  nodes: CanvasNode[],
  edges: CanvasEdge[],
  sim: GraphSimulationResult,
  chaos: ChaosConfig,
  problem?: GuidedProblem
): ArchitectureEvaluation {
  const nonUserNodes = nodes.filter((n) => n.type !== 'users');
  const activeNodes = nonUserNodes.filter((n) => (sim.nodeMetrics[n.id]?.incomingRps ?? 0) > 0);
  const overloaded = activeNodes.filter((n) => sim.nodeMetrics[n.id]?.status === 'overload');
  const crashed = nonUserNodes.filter((n) => n.crashed);

  // 1. Scalability (0..20)
  let scalability = 0;
  const hasLbOrGw = hasConnectedType(nodes, edges, ['lb', 'gateway']);
  const hasCacheOrCdn = hasConnectedType(nodes, edges, ['cache', 'cdn']);
  const hasKafka = hasConnectedType(nodes, edges, ['kafka']);
  const hasHorizontalCompute = nodes.some(
    (n) => (n.type === 'app' || n.type === 'websocket') && n.replicas >= 2
  );
  if (activeNodes.length >= 2) scalability += 4;
  if (hasLbOrGw) scalability += 5;
  if (hasHorizontalCompute) scalability += 5;
  if (hasCacheOrCdn || hasKafka) scalability += 4;
  if (overloaded.length === 0 && sim.totalIncomingRps > 0) scalability += 2;
  scalability = Math.min(20, scalability);

  // 2. Availability (0..20) — SPOF checks, redundancy, zero errors
  let availability = 0;
  const spofNodes = activeNodes.filter((n) => n.replicas === 1);
  if (crashed.length === 0) availability += 5;
  if (sim.errorRatePct === 0 && sim.totalIncomingRps > 0) availability += 7;
  else if (sim.errorRatePct < 5 && sim.totalIncomingRps > 0) availability += 3;
  if (activeNodes.length > 0) {
    const redundantRatio = (activeNodes.length - spofNodes.length) / activeNodes.length;
    availability += Math.round(redundantRatio * 8);
  }
  availability = Math.min(20, availability);

  // 3. Latency (0..20)
  const targetLat = problem?.maxLatencyMs ?? 50;
  let latency = 0;
  if (sim.totalIncomingRps > 0 && activeNodes.length > 0) {
    if (sim.p99LatencyMs <= targetLat) latency = 16;
    else if (sim.p99LatencyMs <= targetLat * 1.6) latency = 11;
    else if (sim.p99LatencyMs <= targetLat * 2.5) latency = 6;
    else latency = 2;

    if (hasCacheOrCdn) latency += 4;
  }
  latency = Math.min(20, latency);

  // 4. Cost Efficiency (0..20)
  const budget = problem?.maxCostUsd ?? 3500;
  let cost = 0;
  if (sim.totalIncomingRps > 0 && activeNodes.length > 0) {
    if (sim.monthlyCostUsd <= budget) cost = 16;
    else if (sim.monthlyCostUsd <= budget * 1.4) cost = 11;
    else cost = 6;

    // Penalize idle un-wired nodes wasting cloud spend
    const idleWaste = nonUserNodes.length - activeNodes.length;
    if (idleWaste === 0) cost += 4;
    else cost = Math.max(2, cost - idleWaste * 2);
  }
  cost = Math.min(20, cost);

  // 5. Trade-offs & Defense-in-Depth (0..20)
  let tradeoffs = 0;
  const hasDb = hasConnectedType(nodes, edges, ['sqldb', 'nosql', 'replica', 's3']);
  const hasDefense = hasConnectedType(nodes, edges, ['ratelimiter', 'cdn']);
  const hasAsyncDecouple = hasEdgeBetween(nodes, edges, ['kafka'], ['worker', 'search']);
  const hasCacheBeforeDb = hasEdgeBetween(nodes, edges, ['cache'], ['sqldb', 'nosql', 'replica']);
  if (hasDb) tradeoffs += 5;
  if (hasCacheBeforeDb || hasDefense) tradeoffs += 6;
  if (hasAsyncDecouple) tradeoffs += 5;
  if (overloaded.length === 0 && (chaos.trafficSpike5x || sim.totalIncomingRps >= 15000)) tradeoffs += 4;
  tradeoffs = Math.min(20, tradeoffs);

  const totalScore = scalability + availability + latency + cost + tradeoffs;

  let verdict: ArchitectureEvaluation['verdict'] = 'Needs Work';
  if (totalScore >= 86) verdict = 'Architect Level';
  else if (totalScore >= 71) verdict = 'Excellent';
  else if (totalScore >= 51) verdict = 'Good';
  else if (totalScore >= 31) verdict = 'Decent';

  let nextActionTip = 'Architect-level topology! Try enabling a Chaos Switch to stress-test failover.';
  if (overloaded.length > 0) {
    nextActionTip = `Fix overload on ${overloaded[0].label} by scaling replicas/shards or adding Redis Cache ahead of it.`;
  } else if (!hasLbOrGw) {
    nextActionTip = 'Add an L7 Load Balancer or API Gateway to remove ingress single points of failure.';
  } else if (spofNodes.length > 0) {
    nextActionTip = `Eliminate SPOF: scale ${spofNodes[0].label} to at least 2 replicas for high availability.`;
  } else if (!hasAsyncDecouple) {
    nextActionTip = 'Decouple background tasks (analytics/search/push) via Kafka -> Worker to boost Trade-offs score.';
  }

  return {
    totalScore,
    verdict,
    nextActionTip,
    dimensions: [
      {
        name: 'Scalability',
        score: scalability,
        max: 20,
        feedback: hasLbOrGw && hasHorizontalCompute ? 'Load balanced & horizontally scaled' : 'Add LB & scale compute replicas >= 2',
      },
      {
        name: 'Availability',
        score: availability,
        max: 20,
        feedback: spofNodes.length === 0 && sim.errorRatePct === 0 ? 'Zero SPOFs & 0% errors' : `${spofNodes.length} SPOF node(s) with 1 replica`,
      },
      {
        name: 'Latency',
        score: latency,
        max: 20,
        feedback: sim.p99LatencyMs <= targetLat ? `p99 ${sim.p99LatencyMs}ms meets <=${targetLat}ms SLA` : `p99 ${sim.p99LatencyMs}ms exceeds ${targetLat}ms target`,
      },
      {
        name: 'Cost Efficiency',
        score: cost,
        max: 20,
        feedback: sim.monthlyCostUsd <= budget ? `$${sim.monthlyCostUsd}/mo within $${budget} budget` : `$${sim.monthlyCostUsd}/mo exceeds $${budget} budget`,
      },
      {
        name: 'Trade-offs',
        score: tradeoffs,
        max: 20,
        feedback: hasCacheBeforeDb || hasAsyncDecouple ? 'Strong cache/async separation' : 'Add Cache-before-DB, Rate Limiter, or Kafka',
      },
    ],
  };
}
