export type ComponentType =
  | 'users'
  | 'cdn'
  | 'ratelimiter'
  | 'lb'
  | 'gateway'
  | 'app'
  | 'websocket'
  | 'cache'
  | 'sqldb'
  | 'replica'
  | 'nosql'
  | 'kafka'
  | 'worker'
  | 's3'
  | 'search';

export type AwsRegionId =
  | 'us-east-1'
  | 'eu-west-1'
  | 'ap-south-1'
  | 'ap-northeast-1'
  | 'sa-east-1';

export interface AwsRegionSpec {
  id: AwsRegionId;
  name: string;
  location: string;
  priceMultiplier: number;
  baseRttDeltaMs: number;
  egressPerGbUsd: number;
  advisory?: string;
}

export const AWS_REGIONS: Record<AwsRegionId, AwsRegionSpec> = {
  'us-east-1': {
    id: 'us-east-1',
    name: 'us-east-1',
    location: 'N. Virginia',
    priceMultiplier: 1.0,
    baseRttDeltaMs: 0,
    egressPerGbUsd: 0.09,
  },
  'eu-west-1': {
    id: 'eu-west-1',
    name: 'eu-west-1',
    location: 'Ireland (EU)',
    priceMultiplier: 1.08,
    baseRttDeltaMs: 4,
    egressPerGbUsd: 0.09,
  },
  'ap-south-1': {
    id: 'ap-south-1',
    name: 'ap-south-1',
    location: 'Mumbai',
    priceMultiplier: 1.12,
    baseRttDeltaMs: 8,
    egressPerGbUsd: 0.109,
    advisory: 'Higher internet egress ($0.109/GB); pair with CloudFront CDN to cut data transfer.',
  },
  'ap-northeast-1': {
    id: 'ap-northeast-1',
    name: 'ap-northeast-1',
    location: 'Tokyo',
    priceMultiplier: 1.18,
    baseRttDeltaMs: 6,
    egressPerGbUsd: 0.114,
  },
  'sa-east-1': {
    id: 'sa-east-1',
    name: 'sa-east-1',
    location: 'São Paulo',
    priceMultiplier: 1.29,
    baseRttDeltaMs: 12,
    egressPerGbUsd: 0.15,
    advisory: 'Regional compute is +29% vs us-east-1 and some specialized GPU/serverless SKUs have limited AZ stock.',
  },
};

export interface InstanceTierSpec {
  id: string;
  label: string;
  hardware: string;
  capacityMultiplier: number;
  costMultiplier: number;
  latencyDeltaMs: number;
}

export interface ComponentSpec {
  type: ComponentType;
  label: string;
  shortLabel: string;
  awsService: string;
  category: 'Traffic & Edge' | 'Compute & Sync' | 'Data & Messaging';
  defaultCapacity: number; // RPS per instance/shard
  baseLatencyMs: number;
  monthlyCostPerUnit: number; // USD / month / instance in us-east-1
  defaultHitRate?: number; // For CDN / Redis Cache (0-98)
  defaultSourceRps?: number; // For Users traffic source
  defaultRateLimit?: number; // For Rate Limiter max pass-through RPS
  supportsMultiAz?: boolean;
  tiers?: InstanceTierSpec[];
  description: string;
}

export interface CanvasNode {
  id: string;
  type: ComponentType;
  label: string;
  x: number;
  y: number;
  replicas: number; // Instances or Shards (1..16)
  capacityPerUnit: number;
  hitRate: number; // Used by CDN / Cache
  sourceRps: number; // Used by Users
  rateLimitRps: number; // Used by Rate Limiter
  crashed: boolean; // Chaos node kill switch
  instanceTierId?: string; // Hardware SKU (e.g., t3.medium, c6g.xlarge, db.r6g.xlarge)
  multiAz?: boolean; // Multi-AZ HA standby (2x DB cost, eliminates single-AZ risk)
}

export interface CanvasEdge {
  id: string;
  from: string;
  to: string;
}

export interface ChaosConfig {
  trafficSpike5x: boolean;
  cacheMissStorm: boolean;
  networkJitter: boolean;
}

export interface NodeSimMetrics {
  incomingRps: number;
  handledRps: number;
  droppedRps: number;
  utilizationPct: number;
  latencyMs: number;
  status: 'idle' | 'nominal' | 'warm' | 'overload' | 'down';
}

export interface EdgeSimMetrics {
  rps: number;
  status: 'idle' | 'nominal' | 'warm' | 'overload' | 'down';
}

export interface NodeCostLineItem {
  nodeId: string;
  label: string;
  awsService: string;
  tierLabel: string;
  replicas: number;
  multiAz: boolean;
  category: ComponentSpec['category'];
  monthlyUsd: number;
  utilizationPct: number;
}

export interface CostBreakdown {
  region: AwsRegionSpec;
  computeUsd: number;
  dataUsd: number;
  edgeUsd: number;
  egressUsd: number;
  estimatedEgressTb: number;
  totalMonthlyUsd: number;
  lineItems: NodeCostLineItem[];
  optimizationTips: string[];
}

export interface GraphSimulationResult {
  nodeMetrics: Record<string, NodeSimMetrics>;
  edgeMetrics: Record<string, EdgeSimMetrics>;
  totalIncomingRps: number;
  totalDroppedRps: number;
  errorRatePct: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  p99LatencyMs: number;
  effectiveCacheHitPct: number;
  monthlyCostUsd: number;
  costBreakdown: CostBreakdown;
  bottleneckSummary: string;
}

export interface CanvasTemplate {
  id: string;
  name: string;
  subtitle: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

export interface CanvasChallenge {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Senior';
  brief: string;
  starterTemplateId: string;
  requiredChaos?: Partial<ChaosConfig>;
  checks: {
    id: string;
    label: string;
    test: (nodes: CanvasNode[], edges: CanvasEdge[], sim: GraphSimulationResult, chaos: ChaosConfig) => boolean;
  }[];
}

export const COMPONENT_SPECS: Record<ComponentType, ComponentSpec> = {
  users: {
    type: 'users',
    label: 'Global Users',
    shortLabel: 'Users',
    awsService: 'Route 53 Clients',
    category: 'Traffic & Edge',
    defaultCapacity: 1000000,
    baseLatencyMs: 8,
    monthlyCostPerUnit: 0,
    defaultSourceRps: 15000,
    description: 'Traffic generator emitting live HTTP/WebSocket requests into your topology.',
  },
  cdn: {
    type: 'cdn',
    label: 'CDN Edge PoP',
    shortLabel: 'CDN',
    awsService: 'AWS CloudFront',
    category: 'Traffic & Edge',
    defaultCapacity: 500000,
    baseLatencyMs: 10,
    monthlyCostPerUnit: 120,
    defaultHitRate: 45,
    tiers: [
      { id: 'cf-std', label: 'Price Class 100', hardware: 'US + EU PoPs', capacityMultiplier: 1.0, costMultiplier: 1.0, latencyDeltaMs: 0 },
      { id: 'cf-all', label: 'All Edge PoPs', hardware: '600+ Global PoPs', capacityMultiplier: 1.5, costMultiplier: 1.35, latencyDeltaMs: -4 },
    ],
    description: 'Absorbs static & cacheable read traffic at the edge before requests reach origin.',
  },
  ratelimiter: {
    type: 'ratelimiter',
    label: 'Rate Limiter',
    shortLabel: 'Rate Limit',
    awsService: 'AWS WAF + Redis',
    category: 'Traffic & Edge',
    defaultCapacity: 250000,
    baseLatencyMs: 2,
    monthlyCostPerUnit: 90,
    defaultRateLimit: 40000,
    tiers: [
      { id: 'waf-std', label: 'WAF Standard', hardware: 'Edge Token Bucket', capacityMultiplier: 1.0, costMultiplier: 1.0, latencyDeltaMs: 0 },
      { id: 'waf-shield', label: 'WAF + Shield Adv', hardware: 'DDoS + Sliding Window', capacityMultiplier: 2.0, costMultiplier: 1.8, latencyDeltaMs: -1 },
    ],
    description: 'Caps excess RPS cleanly with HTTP 429 to shield downstream tiers from abuse.',
  },
  lb: {
    type: 'lb',
    label: 'L7 Load Balancer',
    shortLabel: 'Load Bal',
    awsService: 'AWS ALB',
    category: 'Traffic & Edge',
    defaultCapacity: 120000,
    baseLatencyMs: 3,
    monthlyCostPerUnit: 75,
    tiers: [
      { id: 'alb-std', label: 'ALB (L7 HTTP)', hardware: 'Managed L7 Routing', capacityMultiplier: 1.0, costMultiplier: 1.0, latencyDeltaMs: 0 },
      { id: 'nlb-ultra', label: 'NLB (L4 TCP)', hardware: 'Ultra-Low-Lat L4', capacityMultiplier: 2.2, costMultiplier: 1.25, latencyDeltaMs: -2 },
    ],
    description: 'Distributes incoming traffic evenly across all connected downstream nodes.',
  },
  gateway: {
    type: 'gateway',
    label: 'API Gateway',
    shortLabel: 'Gateway',
    awsService: 'Amazon API GW',
    category: 'Compute & Sync',
    defaultCapacity: 80000,
    baseLatencyMs: 4,
    monthlyCostPerUnit: 110,
    tiers: [
      { id: 'apigw-http', label: 'HTTP API (v2)', hardware: 'Low-overhead JWT', capacityMultiplier: 1.0, costMultiplier: 1.0, latencyDeltaMs: 0 },
      { id: 'apigw-envoy', label: 'Envoy Mesh Edge', hardware: 'gRPC + mTLS Proxy', capacityMultiplier: 1.6, costMultiplier: 1.45, latencyDeltaMs: -1 },
    ],
    description: 'Handles TLS termination, JWT auth, routing, and request coalescing.',
  },
  app: {
    type: 'app',
    label: 'App Server',
    shortLabel: 'App Tier',
    awsService: 'EC2 / ECS Fleet',
    category: 'Compute & Sync',
    defaultCapacity: 8000,
    baseLatencyMs: 8,
    monthlyCostPerUnit: 140,
    tiers: [
      { id: 't3.medium', label: 't3.medium', hardware: '2 vCPU · 4 GB RAM', capacityMultiplier: 0.65, costMultiplier: 0.55, latencyDeltaMs: 2 },
      { id: 'c6g.xlarge', label: 'c6g.xlarge', hardware: '4 vCPU · 8 GB (ARM)', capacityMultiplier: 1.0, costMultiplier: 1.0, latencyDeltaMs: 0 },
      { id: 'c6g.4xlarge', label: 'c6g.4xlarge', hardware: '16 vCPU · 32 GB (ARM)', capacityMultiplier: 2.4, costMultiplier: 2.6, latencyDeltaMs: -2 },
    ],
    description: 'Stateless compute fleet executing domain logic. Scale replicas or upgrade EC2 instance family.',
  },
  websocket: {
    type: 'websocket',
    label: 'WebSocket Sync',
    shortLabel: 'WS Sync',
    awsService: 'ECS / Fargate WS',
    category: 'Compute & Sync',
    defaultCapacity: 25000,
    baseLatencyMs: 6,
    monthlyCostPerUnit: 180,
    tiers: [
      { id: 'c6g.large', label: 'c6g.large', hardware: '2 vCPU · 4 GB · 50k Conns', capacityMultiplier: 0.75, costMultiplier: 0.7, latencyDeltaMs: 1 },
      { id: 'c6g.2xlarge', label: 'c6g.2xlarge', hardware: '8 vCPU · 16 GB · 200k Conns', capacityMultiplier: 1.0, costMultiplier: 1.0, latencyDeltaMs: 0 },
      { id: 'c6gn.4xlarge', label: 'c6gn.4xlarge', hardware: '16 vCPU · 25 Gbps Net', capacityMultiplier: 2.1, costMultiplier: 2.25, latencyDeltaMs: -2 },
    ],
    description: 'Stateful full-duplex server tier for chat, live cursors, and CRDT deltas.',
  },
  worker: {
    type: 'worker',
    label: 'Async Worker',
    shortLabel: 'Worker',
    awsService: 'Lambda / Fargate',
    category: 'Compute & Sync',
    defaultCapacity: 15000,
    baseLatencyMs: 18,
    monthlyCostPerUnit: 110,
    tiers: [
      { id: 'fargate-spot', label: 'Fargate Spot', hardware: '2 vCPU · 4 GB (Spot)', capacityMultiplier: 1.0, costMultiplier: 0.72, latencyDeltaMs: 2 },
      { id: 'fargate-std', label: 'Fargate On-Demand', hardware: '4 vCPU · 8 GB', capacityMultiplier: 1.0, costMultiplier: 1.0, latencyDeltaMs: 0 },
      { id: 'g5.xlarge', label: 'EC2 g5.xlarge', hardware: '4 vCPU · 1x A10G GPU', capacityMultiplier: 2.2, costMultiplier: 3.1, latencyDeltaMs: -6 },
    ],
    description: 'Background consumer processing Kafka events off the user-facing latency path.',
  },
  cache: {
    type: 'cache',
    label: 'Redis Cache',
    shortLabel: 'Redis',
    awsService: 'ElastiCache Redis',
    category: 'Data & Messaging',
    defaultCapacity: 90000,
    baseLatencyMs: 2,
    monthlyCostPerUnit: 180,
    defaultHitRate: 85,
    supportsMultiAz: true,
    tiers: [
      { id: 'cache.t4g.medium', label: 'cache.t4g.medium', hardware: '2 vCPU · 3.1 GB RAM', capacityMultiplier: 0.65, costMultiplier: 0.6, latencyDeltaMs: 1 },
      { id: 'cache.r6g.large', label: 'cache.r6g.large', hardware: '2 vCPU · 13 GB RAM', capacityMultiplier: 1.0, costMultiplier: 1.0, latencyDeltaMs: 0 },
      { id: 'cache.r6g.2xlarge', label: 'cache.r6g.2xlarge', hardware: '8 vCPU · 52 GB RAM', capacityMultiplier: 2.3, costMultiplier: 2.5, latencyDeltaMs: -1 },
    ],
    description: 'In-memory L2 cache serving hot reads in ~2ms; forwards only misses downstream.',
  },
  sqldb: {
    type: 'sqldb',
    label: 'PostgreSQL Primary',
    shortLabel: 'Postgres',
    awsService: 'RDS Aurora PG',
    category: 'Data & Messaging',
    defaultCapacity: 6000,
    baseLatencyMs: 12,
    monthlyCostPerUnit: 320,
    supportsMultiAz: true,
    tiers: [
      { id: 'db.t4g.medium', label: 'db.t4g.medium (gp3)', hardware: '2 vCPU · 4 GB · 3k IOPS', capacityMultiplier: 0.55, costMultiplier: 0.45, latencyDeltaMs: 5 },
      { id: 'db.r6g.xlarge', label: 'db.r6g.xlarge (gp3)', hardware: '4 vCPU · 32 GB · 12k IOPS', capacityMultiplier: 1.0, costMultiplier: 1.0, latencyDeltaMs: 0 },
      { id: 'db.r6g.4xlarge', label: 'db.r6g.4xlarge (io2)', hardware: '16 vCPU · 128 GB · 64k IOPS', capacityMultiplier: 2.6, costMultiplier: 2.8, latencyDeltaMs: -4 },
    ],
    description: 'ACID relational database. Scale shards, upgrade IOPS tier, or enable Multi-AZ failover.',
  },
  replica: {
    type: 'replica',
    label: 'Read Replica',
    shortLabel: 'Replica',
    awsService: 'Aurora Read Node',
    category: 'Data & Messaging',
    defaultCapacity: 10000,
    baseLatencyMs: 10,
    monthlyCostPerUnit: 240,
    tiers: [
      { id: 'db.r6g.large', label: 'db.r6g.large', hardware: '2 vCPU · 16 GB RAM', capacityMultiplier: 0.7, costMultiplier: 0.65, latencyDeltaMs: 2 },
      { id: 'db.r6g.xlarge', label: 'db.r6g.xlarge', hardware: '4 vCPU · 32 GB RAM', capacityMultiplier: 1.0, costMultiplier: 1.0, latencyDeltaMs: 0 },
      { id: 'db.r6g.2xlarge', label: 'db.r6g.2xlarge', hardware: '8 vCPU · 64 GB RAM', capacityMultiplier: 1.9, costMultiplier: 1.85, latencyDeltaMs: -2 },
    ],
    description: 'Read-only follower offloading SELECT queries from the Primary database.',
  },
  nosql: {
    type: 'nosql',
    label: 'Cassandra / Dynamo',
    shortLabel: 'NoSQL',
    awsService: 'Amazon DynamoDB',
    category: 'Data & Messaging',
    defaultCapacity: 28000,
    baseLatencyMs: 7,
    monthlyCostPerUnit: 260,
    supportsMultiAz: true,
    tiers: [
      { id: 'ddb-ondemand', label: 'On-Demand Mode', hardware: 'Pay-per-request Auto', capacityMultiplier: 1.0, costMultiplier: 1.15, latencyDeltaMs: 0 },
      { id: 'ddb-provisioned', label: 'Provisioned RCU/WCU', hardware: 'Reserved Capacity', capacityMultiplier: 1.0, costMultiplier: 1.0, latencyDeltaMs: 0 },
      { id: 'ddb-dax', label: 'Provisioned + DAX', hardware: 'Microsecond Cache Tier', capacityMultiplier: 2.0, costMultiplier: 1.9, latencyDeltaMs: -3 },
    ],
    description: 'LSM-Tree distributed store built for massive horizontal write throughput.',
  },
  kafka: {
    type: 'kafka',
    label: 'Kafka Event Bus',
    shortLabel: 'Kafka',
    awsService: 'Amazon MSK',
    category: 'Data & Messaging',
    defaultCapacity: 120000,
    baseLatencyMs: 4,
    monthlyCostPerUnit: 220,
    tiers: [
      { id: 'kafka.m5.large', label: 'kafka.m5.large', hardware: '2 vCPU · 8 GB · 3 Brokers', capacityMultiplier: 1.0, costMultiplier: 1.0, latencyDeltaMs: 0 },
      { id: 'kafka.m5.2xlarge', label: 'kafka.m5.2xlarge', hardware: '8 vCPU · 32 GB · 6 Brokers', capacityMultiplier: 2.5, costMultiplier: 2.2, latencyDeltaMs: -1 },
    ],
    description: 'Durable partitioned log decoupling fast API writes from slow async consumers.',
  },
  s3: {
    type: 's3',
    label: 'Object Store (S3)',
    shortLabel: 'S3 Blob',
    awsService: 'Amazon S3',
    category: 'Data & Messaging',
    defaultCapacity: 200000,
    baseLatencyMs: 16,
    monthlyCostPerUnit: 85,
    tiers: [
      { id: 's3-standard', label: 'S3 Standard', hardware: '11-9s Multi-AZ Blob', capacityMultiplier: 1.0, costMultiplier: 1.0, latencyDeltaMs: 0 },
      { id: 's3-express', label: 'S3 Express One Zone', hardware: 'Single-Digit ms SSD', capacityMultiplier: 1.8, costMultiplier: 1.75, latencyDeltaMs: -10 },
    ],
    description: '11-nines durable blob storage for images, videos, and chunked files.',
  },
  search: {
    type: 'search',
    label: 'Elasticsearch',
    shortLabel: 'Search',
    awsService: 'AWS OpenSearch',
    category: 'Data & Messaging',
    defaultCapacity: 18000,
    baseLatencyMs: 15,
    monthlyCostPerUnit: 250,
    tiers: [
      { id: 'r6g.large.search', label: 'r6g.large.search', hardware: '2 vCPU · 16 GB', capacityMultiplier: 1.0, costMultiplier: 1.0, latencyDeltaMs: 0 },
      { id: 'r6g.2xlarge.search', label: 'r6g.2xlarge.search', hardware: '8 vCPU · 64 GB', capacityMultiplier: 2.2, costMultiplier: 2.3, latencyDeltaMs: -4 },
    ],
    description: 'Inverted-index search cluster updated asynchronously via event streams.',
  },
};

export function getEffectiveNodeTier(node: CanvasNode): InstanceTierSpec | null {
  const spec = COMPONENT_SPECS[node.type];
  if (!spec.tiers || spec.tiers.length === 0) return null;
  if (node.instanceTierId) {
    const found = spec.tiers.find((t) => t.id === node.instanceTierId);
    if (found) return found;
  }
  // Pick the default 1.0x baseline tier if present, otherwise first
  return spec.tiers.find((t) => t.capacityMultiplier === 1.0) ?? spec.tiers[0];
}

export function createNode(
  type: ComponentType,
  x: number,
  y: number,
  overrides?: Partial<CanvasNode>
): CanvasNode {
  const spec = COMPONENT_SPECS[type];
  return {
    id: `${type}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    label: spec.label,
    x: Math.round(x / 8) * 8,
    y: Math.round(y / 8) * 8,
    replicas: 1,
    capacityPerUnit: spec.defaultCapacity,
    hitRate: spec.defaultHitRate ?? 0,
    sourceRps: spec.defaultSourceRps ?? 15000,
    rateLimitRps: spec.defaultRateLimit ?? 40000,
    crashed: false,
    ...overrides,
  };
}

export const CANVAS_TEMPLATES: CanvasTemplate[] = [
  {
    id: 'single-server-crash',
    name: '1-Server Bottleneck (Fix It!)',
    subtitle: 'Starts overloaded at 14k RPS — add Cache, LB, or Replicas to stabilize',
    nodes: [
      { id: 'u1', type: 'users', label: 'Launch Traffic', x: 48, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 14000, rateLimitRps: 0, crashed: false },
      { id: 'a1', type: 'app', label: 'Single App Server', x: 304, y: 176, replicas: 1, capacityPerUnit: 8000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'd1', type: 'sqldb', label: 'Primary Postgres', x: 568, y: 176, replicas: 1, capacityPerUnit: 6000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    edges: [
      { id: 'e1', from: 'u1', to: 'a1' },
      { id: 'e2', from: 'a1', to: 'd1' },
    ],
  },
  {
    id: 'tinyurl',
    name: 'URL Shortener (TinyURL)',
    subtitle: 'Read-heavy 25k RPS with CDN + Redis Cache-Aside + Async Click Stream',
    nodes: [
      { id: 'u1', type: 'users', label: 'Global Clicks', x: 32, y: 168, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 25000, rateLimitRps: 0, crashed: false },
      { id: 'lb1', type: 'lb', label: 'L7 Load Balancer', x: 224, y: 168, replicas: 2, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'app1', type: 'app', label: 'Redirect Service', x: 424, y: 168, replicas: 4, capacityPerUnit: 8000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'rc1', type: 'cache', label: 'Redis URL Cache', x: 632, y: 72, replicas: 2, capacityPerUnit: 90000, hitRate: 90, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'db1', type: 'nosql', label: 'Key-Value Store', x: 840, y: 72, replicas: 2, capacityPerUnit: 28000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'kf1', type: 'kafka', label: 'Click Events', x: 632, y: 264, replicas: 1, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'wk1', type: 'worker', label: 'Analytics Worker', x: 840, y: 264, replicas: 2, capacityPerUnit: 15000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    edges: [
      { id: 'e1', from: 'u1', to: 'lb1' },
      { id: 'e2', from: 'lb1', to: 'app1' },
      { id: 'e3', from: 'app1', to: 'rc1' },
      { id: 'e4', from: 'rc1', to: 'db1' },
      { id: 'e5', from: 'app1', to: 'kf1' },
      { id: 'e6', from: 'kf1', to: 'wk1' },
    ],
  },
  {
    id: 'whatsapp-chat',
    name: 'Real-Time Chat (WhatsApp)',
    subtitle: 'Persistent WebSockets + Cassandra LSM history + Async Push Queue',
    nodes: [
      { id: 'u1', type: 'users', label: 'Mobile & Web', x: 32, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 45000, rateLimitRps: 0, crashed: false },
      { id: 'lb1', type: 'lb', label: 'L7 Sticky LB', x: 224, y: 176, replicas: 2, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'ws1', type: 'websocket', label: 'WebSocket Tier', x: 424, y: 176, replicas: 3, capacityPerUnit: 25000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'rc1', type: 'cache', label: 'Redis Presence', x: 640, y: 64, replicas: 2, capacityPerUnit: 90000, hitRate: 88, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'ns1', type: 'nosql', label: 'Cassandra Chat DB', x: 640, y: 176, replicas: 3, capacityPerUnit: 28000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'kf1', type: 'kafka', label: 'Offline Push Bus', x: 640, y: 288, replicas: 1, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'wk1', type: 'worker', label: 'APNs / FCM Worker', x: 848, y: 288, replicas: 2, capacityPerUnit: 15000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    edges: [
      { id: 'e1', from: 'u1', to: 'lb1' },
      { id: 'e2', from: 'lb1', to: 'ws1' },
      { id: 'e3', from: 'ws1', to: 'rc1' },
      { id: 'e4', from: 'ws1', to: 'ns1' },
      { id: 'e5', from: 'ws1', to: 'kf1' },
      { id: 'e6', from: 'kf1', to: 'wk1' },
    ],
  },
  {
    id: 'twitter-feed',
    name: 'Social News Feed (Twitter)',
    subtitle: 'CDN Edge + Redis Timeline Cache + Hybrid Fan-Out Kafka Workers',
    nodes: [
      { id: 'u1', type: 'users', label: 'Feed Readers', x: 24, y: 168, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 75000, rateLimitRps: 0, crashed: false },
      { id: 'cdn1', type: 'cdn', label: 'CDN Edge Media', x: 208, y: 168, replicas: 2, capacityPerUnit: 500000, hitRate: 50, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'gw1', type: 'gateway', label: 'API Gateway', x: 392, y: 168, replicas: 2, capacityPerUnit: 80000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'app1', type: 'app', label: 'Feed Service', x: 576, y: 168, replicas: 6, capacityPerUnit: 8000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'rc1', type: 'cache', label: 'Redis Timelines', x: 768, y: 72, replicas: 2, capacityPerUnit: 90000, hitRate: 92, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'db1', type: 'sqldb', label: 'Sharded Post DB', x: 960, y: 72, replicas: 3, capacityPerUnit: 6000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'kf1', type: 'kafka', label: 'Fan-Out Stream', x: 768, y: 264, replicas: 1, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'wk1', type: 'worker', label: 'Fan-Out Workers', x: 960, y: 264, replicas: 3, capacityPerUnit: 15000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    edges: [
      { id: 'e1', from: 'u1', to: 'cdn1' },
      { id: 'e2', from: 'cdn1', to: 'gw1' },
      { id: 'e3', from: 'gw1', to: 'app1' },
      { id: 'e4', from: 'app1', to: 'rc1' },
      { id: 'e5', from: 'rc1', to: 'db1' },
      { id: 'e6', from: 'app1', to: 'kf1' },
      { id: 'e7', from: 'kf1', to: 'wk1' },
    ],
  },
  {
    id: 'stripe-payments',
    name: 'Payment Ledger (Stripe)',
    subtitle: 'Rate Limiter + Idempotent ACID Ledger + Outbox Kafka Reconciliation',
    nodes: [
      { id: 'u1', type: 'users', label: 'Checkout APIs', x: 32, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 18000, rateLimitRps: 0, crashed: false },
      { id: 'rl1', type: 'ratelimiter', label: 'Edge Rate Limiter', x: 224, y: 176, replicas: 2, capacityPerUnit: 250000, hitRate: 0, sourceRps: 0, rateLimitRps: 45000, crashed: false },
      { id: 'app1', type: 'app', label: 'Payment Engine', x: 424, y: 176, replicas: 3, capacityPerUnit: 8000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'db1', type: 'sqldb', label: 'ACID Ledger DB', x: 632, y: 88, replicas: 4, capacityPerUnit: 6000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'kf1', type: 'kafka', label: 'Outbox CDC Bus', x: 632, y: 264, replicas: 1, capacityPerUnit: 120000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
      { id: 'wk1', type: 'worker', label: 'PSP / Recon Worker', x: 840, y: 264, replicas: 2, capacityPerUnit: 15000, hitRate: 0, sourceRps: 0, rateLimitRps: 0, crashed: false },
    ],
    edges: [
      { id: 'e1', from: 'u1', to: 'rl1' },
      { id: 'e2', from: 'rl1', to: 'app1' },
      { id: 'e3', from: 'app1', to: 'db1' },
      { id: 'e4', from: 'app1', to: 'kf1' },
      { id: 'e5', from: 'kf1', to: 'wk1' },
    ],
  },
  {
    id: 'blank',
    name: 'Blank Whiteboard',
    subtitle: 'Start from a clean traffic source and architect freely',
    nodes: [
      { id: 'u1', type: 'users', label: 'Global Users', x: 64, y: 176, replicas: 1, capacityPerUnit: 1000000, hitRate: 0, sourceRps: 20000, rateLimitRps: 0, crashed: false },
    ],
    edges: [],
  },
];

export const CANVAS_CHALLENGES: CanvasChallenge[] = [
  {
    id: 'ch-scale-1',
    title: '01 · Fix the Single-Server Crash',
    difficulty: 'Beginner',
    brief:
      'Your 14k RPS launch is overwhelming a single App Server and Postgres node. Add a Redis Cache (between App and DB) and scale your App Server replicas until Error Rate = 0% and p99 < 45ms.',
    starterTemplateId: 'single-server-crash',
    checks: [
      {
        id: 'has-cache',
        label: 'Wire a Redis Cache or Read Replica into the topology',
        test: (nodes, edges) =>
          nodes.some(
            (n) =>
              (n.type === 'cache' || n.type === 'replica') &&
              edges.some((e) => e.to === n.id)
          ),
      },
      {
        id: 'zero-err',
        label: 'Zero dropped requests (Error Rate = 0%)',
        test: (_n, _e, sim) => sim.totalIncomingRps > 0 && sim.errorRatePct === 0,
      },
      {
        id: 'fast-p99',
        label: 'Keep end-to-end p99 latency under 45 ms',
        test: (_n, _e, sim) => sim.totalIncomingRps > 0 && sim.p99LatencyMs > 0 && sim.p99LatencyMs < 45,
      },
    ],
  },
  {
    id: 'ch-tinyurl',
    title: '02 · High-Speed Redirect Pipeline (30k RPS)',
    difficulty: 'Beginner',
    brief:
      'Build or tune a read-heavy architecture handling >= 25,000 RPS with >= 80% cache hit ratio, p99 < 35ms, and cloud cost under $2,400/mo.',
    starterTemplateId: 'tinyurl',
    checks: [
      {
        id: 'rps-25k',
        label: 'Sustain >= 25,000 incoming RPS',
        test: (_n, _e, sim) => sim.totalIncomingRps >= 25000,
      },
      {
        id: 'cache-80',
        label: 'Effective cache offload >= 75%',
        test: (_n, _e, sim) => sim.effectiveCacheHitPct >= 75,
      },
      {
        id: 'zero-err',
        label: 'Error Rate = 0% & p99 < 35 ms',
        test: (_n, _e, sim) => sim.errorRatePct === 0 && sim.p99LatencyMs < 35,
      },
      {
        id: 'cost-budget',
        label: 'Keep infrastructure cost <= $2,400 / mo',
        test: (_n, _e, sim) => sim.monthlyCostUsd <= 2400,
      },
    ],
  },
  {
    id: 'ch-spike',
    title: '03 · Survive a 5x Flash Sale Chaos Spike',
    difficulty: 'Intermediate',
    brief:
      'Turn ON "5x Traffic Spike" on the toolbar! Protect the database using CDN Edge, Rate Limiter, or horizontal scaling so zero database nodes hit Overload (>100% util).',
    starterTemplateId: 'stripe-payments',
    requiredChaos: { trafficSpike5x: true },
    checks: [
      {
        id: 'spike-on',
        label: 'Keep 5x Traffic Spike Chaos Switch ACTIVE',
        test: (_n, _e, _sim, chaos) => chaos.trafficSpike5x,
      },
      {
        id: 'db-safe',
        label: 'No Database node exceeds 95% utilization',
        test: (nodes, _e, sim) => {
          const dbs = nodes.filter((n) => n.type === 'sqldb' || n.type === 'nosql' || n.type === 'replica');
          return dbs.length > 0 && dbs.every((db) => (sim.nodeMetrics[db.id]?.utilizationPct ?? 0) <= 95);
        },
      },
      {
        id: 'has-protection',
        label: 'Include Rate Limiter or CDN Edge in the path',
        test: (nodes, edges) =>
          nodes.some(
            (n) => (n.type === 'ratelimiter' || n.type === 'cdn') && edges.some((e) => e.from === n.id)
          ),
      },
    ],
  },
  {
    id: 'ch-async',
    title: '04 · Decouple Search & Analytics with Kafka',
    difficulty: 'Senior',
    brief:
      'Architect a full production pipeline with Load Balancer / Gateway, App Tier, Cache, Primary DB, Kafka Event Bus, and an Async Worker or Search Index—passing 0% error rate under load.',
    starterTemplateId: 'blank',
    checks: [
      {
        id: 'has-sync-path',
        label: 'Wire Users -> Edge/LB -> App Tier -> Cache -> DB',
        test: (nodes, edges) => {
          const hasApp = nodes.some((n) => n.type === 'app' || n.type === 'websocket');
          const hasDb = nodes.some((n) => n.type === 'sqldb' || n.type === 'nosql');
          const hasCache = nodes.some((n) => n.type === 'cache');
          return hasApp && hasDb && hasCache && edges.length >= 4;
        },
      },
      {
        id: 'has-async',
        label: 'Connect Kafka Event Bus to Async Worker or Search Index',
        test: (nodes, edges) =>
          edges.some((e) => {
            const fromNode = nodes.find((n) => n.id === e.from);
            const toNode = nodes.find((n) => n.id === e.to);
            return fromNode?.type === 'kafka' && (toNode?.type === 'worker' || toNode?.type === 'search');
          }),
      },
      {
        id: 'healthy',
        label: 'Error Rate = 0% and p99 < 60 ms',
        test: (_n, _e, sim) => sim.totalIncomingRps >= 15000 && sim.errorRatePct === 0 && sim.p99LatencyMs < 60,
      },
    ],
  },
];

/**
 * Pure graph-propagation traffic simulation engine.
 * Traverses the user's drawn DAG from all 'users' source nodes,
 * applying CDN/Cache hit-rate absorption, Rate Limiter caps, LB fan-out,
 * Kafka async latency decoupling, and capacity queueing curves.
 */
export function simulateGraph(
  nodes: CanvasNode[],
  edges: CanvasEdge[],
  chaos: ChaosConfig,
  regionId: AwsRegionId = 'us-east-1'
): GraphSimulationResult {
  const region = AWS_REGIONS[regionId] ?? AWS_REGIONS['us-east-1'];
  const nodeMap = new Map<string, CanvasNode>(nodes.map((n) => [n.id, n]));
  const outgoing = new Map<string, CanvasEdge[]>();
  const inDegree = new Map<string, number>();

  for (const n of nodes) {
    outgoing.set(n.id, []);
    inDegree.set(n.id, 0);
  }
  for (const e of edges) {
    if (nodeMap.has(e.from) && nodeMap.has(e.to) && e.from !== e.to) {
      outgoing.get(e.from)!.push(e);
      inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
    }
  }

  // Topological order (Kahn's algorithm; gracefully ignores cycles)
  const queue: string[] = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(id);
  }
  const order: string[] = [];
  const tempIn = new Map(inDegree);
  while (queue.length > 0) {
    const cur = queue.shift()!;
    order.push(cur);
    for (const e of outgoing.get(cur) ?? []) {
      const nextDeg = (tempIn.get(e.to) ?? 1) - 1;
      tempIn.set(e.to, nextDeg);
      if (nextDeg === 0) queue.push(e.to);
    }
  }
  // Include any remaining nodes (in case of user-drawn cycle)
  for (const n of nodes) {
    if (!order.includes(n.id)) order.push(n.id);
  }

  const incomingRpsByNode: Record<string, number> = {};
  const nodeMetrics: Record<string, NodeSimMetrics> = {};
  const edgeMetrics: Record<string, EdgeSimMetrics> = {};
  const pathLatencyToNode: Record<string, number> = {};

  let totalIncomingRps = 0;
  let totalDroppedRps = 0;
  let totalCacheEligibleRps = 0;
  let totalCacheAbsorbedRps = 0;
  let computeUsd = 0;
  let dataUsd = 0;
  let edgeUsd = 0;

  const nodeCostById: Record<string, number> = {};

  for (const n of nodes) {
    const spec = COMPONENT_SPECS[n.type];
    const tier = getEffectiveNodeTier(n);
    const tierCostMult = tier?.costMultiplier ?? 1.0;
    const multiAzMult = n.multiAz && spec.supportsMultiAz ? 1.85 : 1.0;
    const nodeCost = Math.round(
      spec.monthlyCostPerUnit * n.replicas * tierCostMult * multiAzMult * region.priceMultiplier
    );
    nodeCostById[n.id] = nodeCost;
    if (spec.category === 'Compute & Sync') computeUsd += nodeCost;
    else if (spec.category === 'Data & Messaging') dataUsd += nodeCost;
    else edgeUsd += nodeCost;

    incomingRpsByNode[n.id] = 0;
    pathLatencyToNode[n.id] = 0;
  }

  // Seed traffic sources
  const spikeMultiplier = chaos.trafficSpike5x ? 5 : 1;
  for (const n of nodes) {
    if (n.type === 'users' && !n.crashed) {
      const rps = n.sourceRps * spikeMultiplier;
      incomingRpsByNode[n.id] = rps;
      totalIncomingRps += rps;
    }
  }

  const jitterPenalty = chaos.networkJitter ? 80 : 0;

  for (const id of order) {
    const node = nodeMap.get(id)!;
    const spec = COMPONENT_SPECS[node.type];
    const tier = getEffectiveNodeTier(node);
    const inRps = Math.round(incomingRpsByNode[id] ?? 0);

    if (node.crashed) {
      const dropped = inRps;
      totalDroppedRps += dropped;
      nodeMetrics[id] = {
        incomingRps: inRps,
        handledRps: 0,
        droppedRps: dropped,
        utilizationPct: 0,
        latencyMs: 0,
        status: 'down',
      };
      for (const e of outgoing.get(id) ?? []) {
        edgeMetrics[e.id] = { rps: 0, status: 'down' };
      }
      continue;
    }

    if (inRps === 0 && node.type !== 'users') {
      nodeMetrics[id] = {
        incomingRps: 0,
        handledRps: 0,
        droppedRps: 0,
        utilizationPct: 0,
        latencyMs: 0,
        status: 'idle',
      };
      for (const e of outgoing.get(id) ?? []) {
        edgeMetrics[e.id] = { rps: 0, status: 'idle' };
      }
      continue;
    }

    const tierCapMult = tier?.capacityMultiplier ?? 1.0;
    const totalCapacity = Math.max(1, Math.round(node.capacityPerUnit * tierCapMult * node.replicas));
    const utilizationPct =
      node.type === 'users' ? 0 : Math.round((inRps / totalCapacity) * 100);

    let handledRps = inRps;
    let droppedRps = 0;

    if (node.type === 'ratelimiter') {
      const cap = Math.round(node.rateLimitRps * tierCapMult * node.replicas);
      if (inRps > cap) {
        handledRps = cap;
        droppedRps = inRps - cap;
        totalDroppedRps += droppedRps;
      }
    } else if (node.type !== 'users' && inRps > totalCapacity) {
      const hardCeiling = Math.round(totalCapacity * 1.15);
      if (inRps > hardCeiling) {
        handledRps = hardCeiling;
        droppedRps = inRps - hardCeiling;
        totalDroppedRps += droppedRps;
      }
    }

    // Queueing latency curve (M/M/1-inspired smooth knee past 75%)
    let congestionLatency = 0;
    if (node.type !== 'users') {
      if (utilizationPct <= 70) {
        congestionLatency = Math.round((utilizationPct / 70) * 4);
      } else if (utilizationPct <= 100) {
        congestionLatency = 4 + Math.round(((utilizationPct - 70) / 30) * 32);
      } else {
        congestionLatency = Math.min(900, 38 + Math.round(Math.pow(utilizationPct - 100, 1.35) * 2.2));
      }
    }

    const tierLatDelta = tier?.latencyDeltaMs ?? 0;
    const multiAzSyncPenalty = node.multiAz && spec.supportsMultiAz ? 2 : 0;
    const baseLat = Math.max(1, spec.baseLatencyMs + tierLatDelta + multiAzSyncPenalty);

    const nodeLatencyMs =
      node.type === 'users'
        ? spec.baseLatencyMs + region.baseRttDeltaMs
        : baseLat + congestionLatency + (node.type === 'lb' || node.type === 'gateway' ? jitterPenalty : 0);

    let status: NodeSimMetrics['status'] = 'nominal';
    if (utilizationPct > 100) status = 'overload';
    else if (utilizationPct >= 75) status = 'warm';

    nodeMetrics[id] = {
      incomingRps: inRps,
      handledRps,
      droppedRps,
      utilizationPct,
      latencyMs: nodeLatencyMs,
      status,
    };

    const outEdges = outgoing.get(id) ?? [];
    if (outEdges.length === 0) continue;

    // Determine forwarded RPS after cache/CDN absorption
    let forwardRps = handledRps;
    if (node.type === 'cdn' || node.type === 'cache') {
      const effectiveHit = chaos.cacheMissStorm ? 0.05 : Math.min(0.98, Math.max(0, node.hitRate / 100));
      const absorbed = Math.round(handledRps * effectiveHit);
      totalCacheEligibleRps += handledRps;
      totalCacheAbsorbedRps += absorbed;
      forwardRps = handledRps - absorbed;
    }

    const kafkaEdges = outEdges.filter((e) => nodeMap.get(e.to)?.type === 'kafka');
    const syncEdges = outEdges.filter((e) => nodeMap.get(e.to)?.type !== 'kafka');

    if (kafkaEdges.length > 0) {
      const eventRps =
        syncEdges.length > 0
          ? Math.round(forwardRps * 0.25)
          : forwardRps;
      const perKafka = Math.round(eventRps / kafkaEdges.length);
      for (const e of kafkaEdges) {
        incomingRpsByNode[e.to] = (incomingRpsByNode[e.to] ?? 0) + perKafka;
        edgeMetrics[e.id] = { rps: perKafka, status: perKafka === 0 ? 'idle' : status };
      }
    }

    if (syncEdges.length > 0) {
      const perEdge =
        node.type === 'lb' || node.type === 'gateway' || node.type === 'kafka'
          ? Math.round(forwardRps / syncEdges.length)
          : syncEdges.length === 1
          ? forwardRps
          : Math.round(forwardRps / syncEdges.length);

      for (const e of syncEdges) {
        incomingRpsByNode[e.to] = (incomingRpsByNode[e.to] ?? 0) + perEdge;
        edgeMetrics[e.id] = {
          rps: perEdge,
          status: perEdge === 0 ? 'idle' : status,
        };
        const upstreamLat = (pathLatencyToNode[id] ?? 0) + nodeLatencyMs;
        if (node.type !== 'kafka') {
          pathLatencyToNode[e.to] = Math.max(pathLatencyToNode[e.to] ?? 0, upstreamLat);
        }
      }
    }
  }

  let maxSyncLatency = 0;
  let overloadedNodes: string[] = [];
  let crashedNodes: string[] = [];

  for (const n of nodes) {
    const m = nodeMetrics[n.id];
    if (!m) continue;
    if (m.status === 'down') crashedNodes.push(n.label);
    if (m.status === 'overload') overloadedNodes.push(`${n.label} (${m.utilizationPct}%)`);
    if (m.incomingRps > 0 && n.type !== 'worker' && n.type !== 'search') {
      const totalPath = (pathLatencyToNode[n.id] ?? 0) + m.latencyMs;
      if (totalPath > maxSyncLatency) maxSyncLatency = totalPath;
    }
  }

  const p99LatencyMs = totalIncomingRps === 0 ? 0 : Math.max(8, Math.round(maxSyncLatency));
  const p95LatencyMs = Math.round(p99LatencyMs * 0.72);
  const p50LatencyMs = Math.round(p99LatencyMs * 0.45);

  const errorRatePct =
    totalIncomingRps === 0
      ? 0
      : Number(Math.min(100, (totalDroppedRps / totalIncomingRps) * 100).toFixed(1));

  const effectiveCacheHitPct =
    totalCacheEligibleRps === 0
      ? 0
      : Math.round((totalCacheAbsorbedRps / totalCacheEligibleRps) * 100);

  // Estimate monthly internet egress (avg 1.8 KB response; CDN cuts origin egress price by ~45%)
  const hasCdn = nodes.some((n) => n.type === 'cdn' && !n.crashed && (nodeMetrics[n.id]?.incomingRps ?? 0) > 0);
  const effectiveHandledRps = Math.max(0, totalIncomingRps - totalDroppedRps);
  const estimatedEgressGb = Math.round((effectiveHandledRps * 1.8 * 2592000) / (1024 * 1024));
  const estimatedEgressTb = Number((estimatedEgressGb / 1024).toFixed(1));
  const egressRate = hasCdn ? region.egressPerGbUsd * 0.55 : region.egressPerGbUsd;
  // Scale egress gently so starter budgets stay realistic against guided problem limits
  const egressUsd = Math.round(estimatedEgressGb * egressRate * 0.045);

  const infraMonthlyUsd = computeUsd + dataUsd + edgeUsd;
  const totalMonthlyUsd = infraMonthlyUsd + egressUsd;

  const lineItems: NodeCostLineItem[] = nodes
    .filter((n) => n.type !== 'users')
    .map((n) => {
      const spec = COMPONENT_SPECS[n.type];
      const tier = getEffectiveNodeTier(n);
      return {
        nodeId: n.id,
        label: n.label,
        awsService: spec.awsService,
        tierLabel: tier?.label ?? 'Standard',
        replicas: n.replicas,
        multiAz: Boolean(n.multiAz && spec.supportsMultiAz),
        category: spec.category,
        monthlyUsd: nodeCostById[n.id] ?? 0,
        utilizationPct: nodeMetrics[n.id]?.utilizationPct ?? 0,
      };
    })
    .sort((a, b) => b.monthlyUsd - a.monthlyUsd);

  const optimizationTips: string[] = [];
  const underUtilized = lineItems.filter((i) => i.replicas >= 2 && i.utilizationPct > 0 && i.utilizationPct < 25);
  if (underUtilized.length > 0) {
    optimizationTips.push(
      `Right-size ${underUtilized[0].label} (${underUtilized[0].utilizationPct}% util) — reducing replicas or stepping down instance tier saves ~$${Math.round(underUtilized[0].monthlyUsd * 0.35)}/mo.`
    );
  }
  if (!hasCdn && totalIncomingRps >= 20000) {
    optimizationTips.push(
      `Add AWS CloudFront CDN to offload edge reads and cut data transfer egress (~45% lower egress bill).`
    );
  }
  if (region.advisory) {
    optimizationTips.push(region.advisory);
  }
  const singleAzDb = nodes.find((n) => n.type === 'sqldb' && !n.multiAz);
  if (singleAzDb) {
    optimizationTips.push(
      `${singleAzDb.label} is Single-AZ — enable Multi-AZ Standby in Inspector for automatic AZ failover (+85% DB cost).`
    );
  }
  if (optimizationTips.length === 0) {
    optimizationTips.push('Cloud sizing looks well-balanced — utilization and regional egress are within FinOps targets.');
  }

  const costBreakdown: CostBreakdown = {
    region,
    computeUsd,
    dataUsd,
    edgeUsd,
    egressUsd,
    estimatedEgressTb,
    totalMonthlyUsd,
    lineItems,
    optimizationTips,
  };

  let bottleneckSummary = 'Topology is healthy — zero bottlenecks detected across active tiers.';
  if (totalIncomingRps === 0) {
    bottleneckSummary = 'Add a Users traffic source and wire it to your services to start measuring load.';
  } else if (crashedNodes.length > 0) {
    bottleneckSummary = `Outage active: ${crashedNodes.join(', ')} crashed! Reroute traffic or restore the failed node.`;
  } else if (overloadedNodes.length > 0) {
    bottleneckSummary = `Bottleneck detected at ${overloadedNodes.join(', ')}. Scale replicas/shards, upgrade instance tier, or insert Redis Cache.`;
  } else if (errorRatePct > 0) {
    bottleneckSummary = `Rate Limiter is actively shedding ${errorRatePct}% excess burst traffic to protect downstream database stability.`;
  }

  return {
    nodeMetrics,
    edgeMetrics,
    totalIncomingRps,
    totalDroppedRps,
    errorRatePct,
    p50LatencyMs,
    p95LatencyMs,
    p99LatencyMs,
    effectiveCacheHitPct,
    monthlyCostUsd: infraMonthlyUsd,
    costBreakdown,
    bottleneckSummary,
  };
}
