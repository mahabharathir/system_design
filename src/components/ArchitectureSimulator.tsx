import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  Sliders,
} from 'lucide-react';

type NodeId = 'client' | 'cdn' | 'lb' | 'app' | 'cache' | 'db' | 'kafka';

interface ArchitectureNodeInfo {
  id: NodeId;
  name: string;
  role: string;
  keyDecision: string;
  failureMode: string;
  seniorTip: string;
}

const NODE_DETAILS: Record<NodeId, ArchitectureNodeInfo> = {
  client: {
    id: 'client',
    name: 'Global Clients',
    role: 'Web, iOS, and Android apps issuing HTTPS reads and WebSocket delta sync mutations.',
    keyDecision: 'Use exponential backoff with full jitter on retries to prevent thundering herds after blips.',
    failureMode: 'Aggressive unjittered client retry loops multiply traffic by 5x–10x during brownouts.',
    seniorTip: 'Always specify client-side ETag caching and Idempotency-Key generation at the edge.',
  },
  cdn: {
    id: 'cdn',
    name: 'CDN & Edge PoP',
    role: 'Terminates TLS close to users and caches static assets, public pages, and read-heavy GETs.',
    keyDecision: 'Offloads 60%–85% of public read traffic before it ever touches origin compute.',
    failureMode: 'Cache key misconfiguration (e.g., ignoring Vary headers) can leak private tenant responses.',
    seniorTip: 'Mention pre-signed S3 upload/download URLs so media bytes bypass your API servers entirely.',
  },
  lb: {
    id: 'lb',
    name: 'L7 Load Balancer & Gateway',
    role: 'Routes HTTP/WebSocket traffic, enforces Redis-backed rate limits, and validates JWT auth.',
    keyDecision: 'Least-connections routing for stateful WebSockets; round-robin/EWMA for stateless REST.',
    failureMode: 'Single-AZ LB or slow downstream auth checks can bottleneck ingress throughput.',
    seniorTip: 'Pair gateway rate limiting with load shedding (HTTP 503) when app CPU exceeds 85%.',
  },
  app: {
    id: 'app',
    name: 'Stateless App Tier',
    role: 'Horizontally autoscaled compute nodes executing business logic, singleflight coalescing, and ACL checks.',
    keyDecision: 'Keep request handlers stateless so any instance can die without dropping user sessions.',
    failureMode: 'Thread-pool exhaustion when synchronous downstream DB queries stall under lock contention.',
    seniorTip: 'Enforce strict per-dependency timeouts and circuit breakers so one slow service cannot stall all threads.',
  },
  cache: {
    id: 'cache',
    name: 'Redis Cluster (L2 Cache)',
    role: 'In-memory sub-millisecond key-value layer serving hot working sets (top 20% keys = 80% reads).',
    keyDecision: 'Cache-aside with jittered TTLs and singleflight request coalescing to block stampedes.',
    failureMode: 'Total cache outage or eviction storms send 100% of read misses straight into the primary database.',
    seniorTip: 'Never design a database that collapses at 0% cache hit rate without a circuit breaker or read-shedding plan.',
  },
  db: {
    id: 'db',
    name: 'Sharded Primary DB',
    role: 'Durable ACID storage partitioned by tenant_id / workspace_id with synchronous standby replicas.',
    keyDecision: 'Single primary safely handles ~10k–15k writes/sec; horizontal sharding scales write capacity linearly.',
    failureMode: 'Hot partition skew or random UUIDv4 page splits saturate disk IOPS and spike p99 latency.',
    seniorTip: 'Write domain mutations and outbox events in the same transaction to eliminate dual-write bugs.',
  },
  kafka: {
    id: 'kafka',
    name: 'Kafka Event Bus & Workers',
    role: 'Decouples write-path latency from async search indexing, notifications, and analytics pipelines.',
    keyDecision: 'Partition by aggregate_id (e.g., page_id) to guarantee strict per-entity event ordering.',
    failureMode: 'Poison-pill messages block a partition unless routed to a Dead-Letter Queue after bounded retries.',
    seniorTip: 'Always require idempotent consumers since Kafka delivers at-least-once during consumer rebalances.',
  },
};

interface PresetConfig {
  id: string;
  label: string;
  rps: number;
  readRatio: number;
  cacheHitRate: number;
  dbShards: number;
  cdnEnabled: boolean;
  cacheOutage: boolean;
  circuitBreaker: boolean;
}

const PRESETS: PresetConfig[] = [
  {
    id: 'feed',
    label: 'Read-Heavy Feed',
    rps: 60000,
    readRatio: 94,
    cacheHitRate: 92,
    dbShards: 4,
    cdnEnabled: true,
    cacheOutage: false,
    circuitBreaker: true,
  },
  {
    id: 'collab',
    label: 'Collaborative Workspace',
    rps: 35000,
    readRatio: 72,
    cacheHitRate: 85,
    dbShards: 6,
    cdnEnabled: true,
    cacheOutage: false,
    circuitBreaker: true,
  },
  {
    id: 'spike',
    label: 'Flash Sale Spike',
    rps: 180000,
    readRatio: 65,
    cacheHitRate: 80,
    dbShards: 4,
    cdnEnabled: true,
    cacheOutage: false,
    circuitBreaker: false,
  },
  {
    id: 'stampede',
    label: 'Cache Outage',
    rps: 85000,
    readRatio: 90,
    cacheHitRate: 92,
    dbShards: 3,
    cdnEnabled: false,
    cacheOutage: true,
    circuitBreaker: false,
  },
];

export function ArchitectureSimulator() {
  const [activePreset, setActivePreset] = useState<string>('spike');
  const [rps, setRps] = useState<number>(180000);
  const [readRatio, setReadRatio] = useState<number>(65);
  const [cacheHitRate, setCacheHitRate] = useState<number>(80);
  const [dbShards, setDbShards] = useState<number>(4);
  const [cdnEnabled, setCdnEnabled] = useState<boolean>(true);
  const [cacheOutage, setCacheOutage] = useState<boolean>(false);
  const [circuitBreaker, setCircuitBreaker] = useState<boolean>(false);
  const [selectedNode, setSelectedNode] = useState<NodeId>('db');

  const applyPreset = (preset: PresetConfig) => {
    setActivePreset(preset.id);
    setRps(preset.rps);
    setReadRatio(preset.readRatio);
    setCacheHitRate(preset.cacheHitRate);
    setDbShards(preset.dbShards);
    setCdnEnabled(preset.cdnEnabled);
    setCacheOutage(preset.cacheOutage);
    setCircuitBreaker(preset.circuitBreaker);
  };

  const resetDefaults = () => applyPreset(PRESETS[1]);

  const metrics = useMemo(() => {
    const readRps = Math.round(rps * (readRatio / 100));
    const writeRps = rps - readRps;

    const cdnOffloadRate = cdnEnabled ? 0.45 : 0;
    const cdnServedRps = Math.round(readRps * cdnOffloadRate);
    const originReadRps = readRps - cdnServedRps;
    const originTotalRps = originReadRps + writeRps;

    const effectiveCacheHit = cacheOutage ? 0 : cacheHitRate / 100;
    const cacheHits = Math.round(originReadRps * effectiveCacheHit);
    const cacheMisses = originReadRps - cacheHits;

    // DB receives cache misses (reads) + all writes (writes cost ~2.2x capacity units vs reads)
    const rawDbReads = cacheMisses;
    const rawDbWrites = writeRps;
    const weightedDbUnits = rawDbReads + rawDbWrites * 2.2;
    const shardCapacityUnits = 12000; // Per-shard comfortable capacity ceiling
    const loadPerShard = Math.round(weightedDbUnits / dbShards);
    const shardUtilization = Math.round((loadPerShard / shardCapacityUnits) * 100);

    // Circuit breaker sheds excess traffic past 100% shard capacity instead of letting latency explode
    const shedPercentage =
      circuitBreaker && shardUtilization > 100
        ? Math.min(85, Math.round(((shardUtilization - 100) / shardUtilization) * 100))
        : 0;

    // Compute p99 latency model (ms)
    let baseLatency = 14; // Edge + LB + App baseline
    const cacheLatency = cacheOutage ? 18 : 2;
    const dbBaseLatency = 6;
    let dbCongestionPenalty = 0;

    if (shardUtilization <= 70) {
      dbCongestionPenalty = Math.round((shardUtilization / 70) * 8);
    } else if (shardUtilization <= 100) {
      dbCongestionPenalty = 8 + Math.round(((shardUtilization - 70) / 30) * 45);
    } else if (circuitBreaker) {
      // Load shedding keeps admitted requests fast
      dbCongestionPenalty = 62;
    } else {
      // Queueing explosion without backpressure
      dbCongestionPenalty = Math.min(2400, 55 + Math.round(Math.pow(shardUtilization - 100, 1.45) * 2.1));
    }

    const p99LatencyMs = Math.round(baseLatency + cacheLatency + dbBaseLatency + dbCongestionPenalty);

    let health: 'nominal' | 'elevated' | 'degraded' | 'critical' = 'nominal';
    if (shardUtilization > 115 && !circuitBreaker) {
      health = 'critical';
    } else if (shardUtilization > 100 || cacheOutage) {
      health = 'degraded';
    } else if (shardUtilization > 75 || p99LatencyMs > 90) {
      health = 'elevated';
    }

    let diagnosis =
      'Architecture is balanced. Edge offload, Redis hit ratio, and shard count keep p99 latency comfortably under senior SLA targets.';
    if (health === 'critical') {
      diagnosis = cacheOutage
        ? 'Cascading database meltdown: Redis outage sent 100% of origin read misses into the primary shards without backpressure. Enable Circuit Breaker, turn on CDN Edge Caching, or add shards immediately.'
        : `Write/read saturation (${loadPerShard.toLocaleString()} units/shard exceeds 12,000 limit). Without load shedding, connection pools queue and p99 explodes. Increase DB Shards or enable Circuit Breaker.`;
    } else if (health === 'degraded') {
      diagnosis = circuitBreaker && shardUtilization > 100
        ? `Graceful degradation active: Circuit Breaker is shedding ~${shedPercentage}% excess requests with HTTP 503 to protect core database stability and keep admitted p99 bounded at ${p99LatencyMs} ms.`
        : 'Redis cache outage detected. Origin shards are absorbing raw read misses; raise DB shard count or restore cache tier to recover headroom.';
    } else if (health === 'elevated') {
      diagnosis = `Primary shards are running warm (${shardUtilization}% utilization). During a 2x traffic burst this tier will tip over—pre-shard or raise cache hit rate above 90%.`;
    }

    return {
      readRps,
      writeRps,
      cdnServedRps,
      originTotalRps,
      cacheHits,
      cacheMisses,
      loadPerShard,
      shardUtilization,
      shedPercentage,
      p99LatencyMs,
      health,
      diagnosis,
    };
  }, [rps, readRatio, cacheHitRate, dbShards, cdnEnabled, cacheOutage, circuitBreaker]);

  const flowClass =
    rps > 110000 ? 'animate-flow-fast' : rps > 45000 ? 'animate-flow-medium' : 'animate-flow-slow';

  const dbStroke =
    metrics.health === 'critical'
      ? '#DC2626'
      : metrics.health === 'degraded' || metrics.health === 'elevated'
      ? '#D97706'
      : '#0284C7';

  const cacheStroke = cacheOutage ? '#DC2626' : '#059669';

  const activeNodeInfo = NODE_DETAILS[selectedNode];

  const [activeMissionId, setActiveMissionId] = useState<string | null>('mission-flash');
  const [solvedMissions, setSolvedMissions] = useState<string[]>([]);

  const MISSIONS = [
    {
      id: 'mission-flash',
      title: 'Mission 1 · Survive 180k Flash Sale',
      goal: 'Keep traffic >= 180k req/s, bring p99 < 80ms and Shard Util <= 95% without dropping reads.',
      setup: PRESETS[2],
      check: () => rps >= 180000 && !cacheOutage && metrics.p99LatencyMs < 80 && metrics.shardUtilization <= 95,
    },
    {
      id: 'mission-outage',
      title: 'Mission 2 · Survive Total Redis Outage',
      goal: 'Keep Redis Outage ON at >= 85k req/s and stop Cascading Failure (p99 <= 110ms).',
      setup: PRESETS[3],
      check: () => rps >= 85000 && cacheOutage && metrics.health !== 'critical' && metrics.p99LatencyMs <= 110,
    },
    {
      id: 'mission-write',
      title: 'Mission 3 · Scale Write-Heavy 100k/s',
      goal: 'Handle 100k req/s at <= 60% Read (40%+ Writes) while keeping Health = Nominal.',
      setup: {
        id: 'write-heavy',
        label: 'Write Heavy',
        rps: 100000,
        readRatio: 60,
        cacheHitRate: 80,
        dbShards: 4,
        cdnEnabled: false,
        cacheOutage: false,
        circuitBreaker: false,
      },
      check: () => rps >= 100000 && readRatio <= 60 && metrics.health === 'nominal',
    },
  ];

  const activeMission = MISSIONS.find((m) => m.id === activeMissionId) ?? null;
  const activeMissionSolved = activeMission ? activeMission.check() : false;

  useEffect(() => {
    if (activeMission && activeMissionSolved) {
      setSolvedMissions((prev) => (prev.includes(activeMission.id) ? prev : [...prev, activeMission.id]));
    }
  }, [activeMission, activeMissionSolved]);

  const startMission = (mission: (typeof MISSIONS)[number]) => {
    setActiveMissionId(mission.id);
    applyPreset(mission.setup);
  };

  return (
    <section id="simulator" className="scroll-mt-20 py-12 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-blue-700 mb-1.5">
              Interactive Debugging Missions · Live Topology
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Fix Live Production Outages in Real Time
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              Select a broken production mission below and tune shards, cache hit rate, CDN, or
              circuit breakers until the mission passes automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Sliders
          </button>
        </div>

        {/* Auto-Graded Engineering Missions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {MISSIONS.map((m) => {
            const isSelected = activeMissionId === m.id;
            const isSolved = solvedMissions.includes(m.id) || (isSelected && activeMissionSolved);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => startMission(m)}
                className={`text-left p-4 rounded-xl border transition-colors ${
                  isSolved
                    ? 'bg-emerald-50/60 border-emerald-400'
                    : isSelected
                    ? 'bg-blue-50/40 border-blue-600'
                    : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono font-semibold">
                  <span className={isSolved ? 'text-emerald-800' : 'text-blue-700'}>
                    {m.title}
                  </span>
                  {isSolved && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                </div>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{m.goal}</p>
                <div className="mt-2 text-[11px] font-semibold">
                  {isSolved ? (
                    <span className="text-emerald-700">Mission Accomplished</span>
                  ) : isSelected ? (
                    <span className="text-blue-700">Active Mission — Adjust Controls Below</span>
                  ) : (
                    <span className="text-slate-500">Click to Load Broken State</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Free-Play Scenario Presets */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl border border-slate-200 mb-6 w-fit">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setActiveMissionId(null);
                applyPreset(preset);
              }}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activePreset === preset.id && !activeMissionId
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Two-Zone Sandbox Layout (65% Interactive Canvas / 35% Control Deck) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Zone: Interactive SVG Stage + Node Inspector */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="bg-slate-50 blueprint-grid border border-slate-200 rounded-xl p-5 flex flex-col">
              {/* Live Health Banner */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-200/80">
                <div className="flex items-center gap-2.5">
                  {metrics.health === 'nominal' && (
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      Nominal Health
                    </span>
                  )}
                  {metrics.health === 'elevated' && (
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700">
                      <AlertTriangle className="w-4 h-4" />
                      Elevated Shard Load
                    </span>
                  )}
                  {metrics.health === 'degraded' && (
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700">
                      <AlertTriangle className="w-4 h-4" />
                      Degraded / Shedding Active
                    </span>
                  )}
                  {metrics.health === 'critical' && (
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700">
                      <ShieldAlert className="w-4 h-4" />
                      Cascading Failure Risk
                    </span>
                  )}
                  <span className="text-slate-300" aria-hidden="true">·</span>
                  <span className="text-xs text-slate-600">
                    Click any component below to inspect trade-offs
                  </span>
                </div>

                <div className="flex items-center gap-5 font-mono text-xs tabular-nums">
                  <div>
                    <span className="text-slate-500">p99 Latency: </span>
                    <span
                      className={`font-semibold ${
                        metrics.p99LatencyMs > 250
                          ? 'text-red-700'
                          : metrics.p99LatencyMs > 90
                          ? 'text-amber-700'
                          : 'text-slate-900'
                      }`}
                    >
                      {metrics.p99LatencyMs} ms
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Shard Util: </span>
                    <span
                      className={`font-semibold ${
                        metrics.shardUtilization > 100
                          ? 'text-red-700'
                          : metrics.shardUtilization > 75
                          ? 'text-amber-700'
                          : 'text-slate-900'
                      }`}
                    >
                      {metrics.shardUtilization}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Interactive SVG Topology Diagram */}
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox="0 0 760 360"
                  role="img"
                  aria-label="Interactive distributed system architecture flow diagram"
                  className="w-full min-w-[620px] h-auto select-none"
                >
                  <defs>
                    <marker
                      id="arrow-blue"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7" />
                    </marker>
                    <marker
                      id="arrow-green"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
                    </marker>
                    <marker
                      id="arrow-alert"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill={dbStroke} />
                    </marker>
                  </defs>

                  {/* Flow Connections */}
                  {/* Client -> CDN */}
                  <path
                    d="M 118 175 L 175 110"
                    fill="none"
                    stroke={cdnEnabled ? '#0284C7' : '#CBD5E1'}
                    strokeWidth={cdnEnabled ? 2.5 : 1.5}
                    className={cdnEnabled ? flowClass : ''}
                    markerEnd="url(#arrow-blue)"
                  />
                  {/* Client -> LB */}
                  <path
                    d="M 118 185 L 175 245"
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                    className={flowClass}
                    markerEnd="url(#arrow-blue)"
                  />
                  {/* CDN -> LB (cache miss) */}
                  <path
                    d="M 240 138 L 240 212"
                    fill="none"
                    stroke={cdnEnabled ? '#64748B' : '#CBD5E1'}
                    strokeWidth="1.75"
                    strokeDasharray="4 4"
                    markerEnd="url(#arrow-blue)"
                  />
                  {/* LB -> App Tier */}
                  <path
                    d="M 308 245 L 365 185"
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                    className={flowClass}
                    markerEnd="url(#arrow-blue)"
                  />
                  {/* App -> Redis Cache */}
                  <path
                    d="M 498 155 L 575 82"
                    fill="none"
                    stroke={cacheStroke}
                    strokeWidth="2.5"
                    className={cacheOutage ? '' : flowClass}
                    strokeDasharray={cacheOutage ? '3 5' : undefined}
                    markerEnd="url(#arrow-green)"
                  />
                  {/* App -> Sharded DB */}
                  <path
                    d="M 505 180 L 575 180"
                    fill="none"
                    stroke={dbStroke}
                    strokeWidth={metrics.shardUtilization > 100 ? 3.5 : 2.5}
                    className={flowClass}
                    markerEnd="url(#arrow-alert)"
                  />
                  {/* App -> Kafka Async Bus */}
                  <path
                    d="M 498 205 L 575 280"
                    fill="none"
                    stroke="#475569"
                    strokeWidth="2"
                    className="animate-flow-slow"
                    markerEnd="url(#arrow-blue)"
                  />

                  {/* Edge Flow Annotations */}
                  <text x="115" y="130" className="fill-slate-600 font-mono text-[10px]">
                    {cdnEnabled ? `${(metrics.cdnServedRps / 1000).toFixed(1)}k hit` : 'CDN Off'}
                  </text>
                  <text x="316" y="198" className="fill-slate-600 font-mono text-[10px]">
                    {(metrics.originTotalRps / 1000).toFixed(1)}k/s
                  </text>
                  <text x="510" y="106" className="fill-slate-600 font-mono text-[10px]">
                    {cacheOutage ? 'OUTAGE' : `${cacheHitRate}% hit`}
                  </text>
                  <text x="508" y="170" className="fill-slate-700 font-mono text-[10px] font-medium">
                    {(metrics.loadPerShard / 1000).toFixed(1)}k/sh
                  </text>
                  <text x="506" y="264" className="fill-slate-500 font-mono text-[10px]">
                    {(metrics.writeRps / 1000).toFixed(1)}k evt/s
                  </text>

                  {/* Node 1: Clients */}
                  <g
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedNode('client')}
                    onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('client')}
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      x="14"
                      y="144"
                      width="104"
                      height="72"
                      rx="10"
                      fill="#FFFFFF"
                      stroke={selectedNode === 'client' ? '#1D4ED8' : '#CBD5E1'}
                      strokeWidth={selectedNode === 'client' ? 2.5 : 1.5}
                    />
                    <text x="66" y="172" textAnchor="middle" className="fill-slate-900 font-semibold text-xs">
                      Clients
                    </text>
                    <text x="66" y="191" textAnchor="middle" className="fill-blue-700 font-mono text-[11px]">
                      {(rps / 1000).toFixed(0)}k req/s
                    </text>
                    <text x="66" y="206" textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
                      {readRatio}R / {100 - readRatio}W
                    </text>
                  </g>

                  {/* Node 2: CDN */}
                  <g
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedNode('cdn')}
                    onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('cdn')}
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      x="178"
                      y="64"
                      width="126"
                      height="72"
                      rx="10"
                      fill={cdnEnabled ? '#FFFFFF' : '#F1F5F9'}
                      stroke={selectedNode === 'cdn' ? '#1D4ED8' : cdnEnabled ? '#0284C7' : '#CBD5E1'}
                      strokeWidth={selectedNode === 'cdn' ? 2.5 : 1.5}
                    />
                    <text x="241" y="92" textAnchor="middle" className="fill-slate-900 font-semibold text-xs">
                      CDN Edge PoP
                    </text>
                    <text x="241" y="111" textAnchor="middle" className="fill-slate-600 font-mono text-[11px]">
                      {cdnEnabled ? 'Active · 45% off' : 'Bypassed'}
                    </text>
                  </g>

                  {/* Node 3: Load Balancer */}
                  <g
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedNode('lb')}
                    onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('lb')}
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      x="178"
                      y="214"
                      width="126"
                      height="72"
                      rx="10"
                      fill="#FFFFFF"
                      stroke={selectedNode === 'lb' ? '#1D4ED8' : '#CBD5E1'}
                      strokeWidth={selectedNode === 'lb' ? 2.5 : 1.5}
                    />
                    <text x="241" y="242" textAnchor="middle" className="fill-slate-900 font-semibold text-xs">
                      API Gateway / LB
                    </text>
                    <text x="241" y="261" textAnchor="middle" className="fill-slate-600 font-mono text-[11px]">
                      {circuitBreaker ? 'Breaker: ON' : 'Breaker: OFF'}
                    </text>
                    {metrics.shedPercentage > 0 && (
                      <text x="241" y="276" textAnchor="middle" className="fill-amber-700 font-mono text-[10px]">
                        Shedding {metrics.shedPercentage}%
                      </text>
                    )}
                  </g>

                  {/* Node 4: App Tier */}
                  <g
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedNode('app')}
                    onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('app')}
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      x="368"
                      y="140"
                      width="136"
                      height="80"
                      rx="10"
                      fill="#FFFFFF"
                      stroke={selectedNode === 'app' ? '#1D4ED8' : '#CBD5E1'}
                      strokeWidth={selectedNode === 'app' ? 2.5 : 1.5}
                    />
                    <text x="436" y="170" textAnchor="middle" className="fill-slate-900 font-semibold text-xs">
                      Stateless App Tier
                    </text>
                    <text x="436" y="190" textAnchor="middle" className="fill-blue-700 font-mono text-[11px]">
                      {(metrics.originTotalRps / 1000).toFixed(1)}k origin/s
                    </text>
                    <text x="436" y="206" textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
                      Singleflight + ACLs
                    </text>
                  </g>

                  {/* Node 5: Redis Cache */}
                  <g
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedNode('cache')}
                    onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('cache')}
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      x="580"
                      y="40"
                      width="162"
                      height="76"
                      rx="10"
                      fill={cacheOutage ? '#FEF2F2' : '#FFFFFF'}
                      stroke={selectedNode === 'cache' ? '#1D4ED8' : cacheStroke}
                      strokeWidth={selectedNode === 'cache' ? 2.5 : 1.75}
                    />
                    <text x="661" y="68" textAnchor="middle" className="fill-slate-900 font-semibold text-xs">
                      Redis L2 Cluster
                    </text>
                    <text
                      x="661"
                      y="87"
                      textAnchor="middle"
                      className={`font-mono text-[11px] ${cacheOutage ? 'fill-red-700 font-semibold' : 'fill-emerald-700'}`}
                    >
                      {cacheOutage ? 'DOWN (0% hit)' : `${(metrics.cacheHits / 1000).toFixed(1)}k hits/s`}
                    </text>
                    <text x="661" y="103" textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
                      ~1.2 ms avg lookup
                    </text>
                  </g>

                  {/* Node 6: Sharded Primary DB */}
                  <g
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedNode('db')}
                    onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('db')}
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      x="580"
                      y="142"
                      width="162"
                      height="80"
                      rx="10"
                      fill={
                        metrics.health === 'critical'
                          ? '#FEF2F2'
                          : metrics.shardUtilization > 80
                          ? '#FFFBEB'
                          : '#FFFFFF'
                      }
                      stroke={selectedNode === 'db' ? '#1D4ED8' : dbStroke}
                      strokeWidth={selectedNode === 'db' ? 2.5 : 2}
                    />
                    <text x="661" y="170" textAnchor="middle" className="fill-slate-900 font-semibold text-xs">
                      Sharded Primary DB
                    </text>
                    <text
                      x="661"
                      y="189"
                      textAnchor="middle"
                      className={`font-mono text-[11px] font-semibold ${
                        metrics.shardUtilization > 100
                          ? 'fill-red-700'
                          : metrics.shardUtilization > 75
                          ? 'fill-amber-700'
                          : 'fill-slate-800'
                      }`}
                    >
                      {dbShards} Shards · {metrics.shardUtilization}% load
                    </text>
                    <text x="661" y="206" textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
                      {metrics.loadPerShard.toLocaleString()} u/shard
                    </text>
                  </g>

                  {/* Node 7: Kafka Async Bus */}
                  <g
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedNode('kafka')}
                    onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('kafka')}
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      x="580"
                      y="248"
                      width="162"
                      height="74"
                      rx="10"
                      fill="#FFFFFF"
                      stroke={selectedNode === 'kafka' ? '#1D4ED8' : '#CBD5E1'}
                      strokeWidth={selectedNode === 'kafka' ? 2.5 : 1.5}
                    />
                    <text x="661" y="276" textAnchor="middle" className="fill-slate-900 font-semibold text-xs">
                      Kafka + Search Workers
                    </text>
                    <text x="661" y="295" textAnchor="middle" className="fill-slate-600 font-mono text-[11px]">
                      Async Outbox Relay
                    </text>
                    <text x="661" y="310" textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
                      Decoupled from p99
                    </text>
                  </g>
                </svg>
              </div>

              {/* Dynamic Diagnostic Explanation */}
              <div
                className={`mt-4 p-4 rounded-lg border text-sm leading-relaxed ${
                  metrics.health === 'critical'
                    ? 'bg-red-50/70 border-red-200 text-red-950'
                    : metrics.health === 'degraded' || metrics.health === 'elevated'
                    ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <span className="font-semibold text-slate-900">Senior Engineer Diagnosis: </span>
                {metrics.diagnosis}
              </div>
            </div>

            {/* Selected Node Deep-Dive Inspector */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
                <div>
                  <p className="text-xs text-slate-500">Selected Component Inspector</p>
                  <h3 className="text-lg font-semibold text-slate-900 mt-0.5">
                    {activeNodeInfo.name}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(NODE_DETAILS) as NodeId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedNode(id)}
                      className={`px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        selectedNode === id
                          ? 'bg-slate-900 text-white font-medium'
                          : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
                      }`}
                    >
                      {NODE_DETAILS[id].name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 text-sm">
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Core Responsibility</p>
                  <p className="text-slate-700 leading-relaxed">{activeNodeInfo.role}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-amber-700 mb-1">Primary Failure Mode</p>
                  <p className="text-slate-700 leading-relaxed">{activeNodeInfo.failureMode}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-blue-700 mb-1">Interview Talking Point</p>
                  <p className="text-slate-900 leading-relaxed">{activeNodeInfo.seniorTip}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Zone: Control & Parameter Deck */}
          <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 pb-4 border-b border-slate-200 mb-5">
                <Sliders className="w-4 h-4 text-blue-700" />
                <h3 className="text-base font-semibold text-slate-900">Traffic & Scale Controls</h3>
              </div>

              <div className="space-y-6">
                {/* Traffic Load Slider */}
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <label htmlFor="sim-rps" className="font-medium text-slate-800">
                      Total Traffic Load
                    </label>
                    <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                      {rps.toLocaleString()} req/s
                    </span>
                  </div>
                  <input
                    id="sim-rps"
                    type="range"
                    min={5000}
                    max={250000}
                    step={5000}
                    value={rps}
                    onChange={(e) => {
                      setActivePreset('custom');
                      setRps(Number(e.target.value));
                    }}
                    className="w-full accent-blue-700 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1 tabular-nums">
                    <span>5k/s</span>
                    <span>125k/s</span>
                    <span>250k/s</span>
                  </div>
                </div>

                {/* Read / Write Ratio Slider */}
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <label htmlFor="sim-read" className="font-medium text-slate-800">
                      Read / Write Ratio
                    </label>
                    <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                      {readRatio}% Read · {100 - readRatio}% Write
                    </span>
                  </div>
                  <input
                    id="sim-read"
                    type="range"
                    min={40}
                    max={98}
                    step={2}
                    value={readRatio}
                    onChange={(e) => {
                      setActivePreset('custom');
                      setReadRatio(Number(e.target.value));
                    }}
                    className="w-full accent-blue-700 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1 tabular-nums">
                    <span>40% Write-Heavy</span>
                    <span>98% Read-Heavy</span>
                  </div>
                </div>

                {/* Cache Hit Rate Slider */}
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <label htmlFor="sim-cache" className="font-medium text-slate-800">
                      Redis Cache Hit Rate
                    </label>
                    <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                      {cacheOutage ? '0% (Outage)' : `${cacheHitRate}%`}
                    </span>
                  </div>
                  <input
                    id="sim-cache"
                    type="range"
                    min={20}
                    max={98}
                    step={2}
                    disabled={cacheOutage}
                    value={cacheHitRate}
                    onChange={(e) => {
                      setActivePreset('custom');
                      setCacheHitRate(Number(e.target.value));
                    }}
                    className="w-full accent-blue-700 cursor-pointer disabled:opacity-40"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1 tabular-nums">
                    <span>20% Cold</span>
                    <span>98% Hot Working Set</span>
                  </div>
                </div>

                {/* Database Shards Slider */}
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <label htmlFor="sim-shards" className="font-medium text-slate-800">
                      Database Shards
                    </label>
                    <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                      {dbShards} {dbShards === 1 ? 'Shard' : 'Shards'}
                    </span>
                  </div>
                  <input
                    id="sim-shards"
                    type="range"
                    min={1}
                    max={16}
                    step={1}
                    value={dbShards}
                    onChange={(e) => {
                      setActivePreset('custom');
                      setDbShards(Number(e.target.value));
                    }}
                    className="w-full accent-blue-700 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1 tabular-nums">
                    <span>1 Primary</span>
                    <span>8 Shards</span>
                    <span>16 Shards</span>
                  </div>
                </div>
              </div>

              {/* Architectural & Fault Injection Toggles */}
              <div className="mt-7 pt-5 border-t border-slate-200 space-y-3">
                <p className="text-xs font-semibold text-slate-500">
                  Resilience & Fault Injection
                </p>

                <label className="flex items-center justify-between gap-3 cursor-pointer py-1.5">
                  <span className="text-sm text-slate-800">CDN Edge Read Caching</span>
                  <input
                    type="checkbox"
                    checked={cdnEnabled}
                    onChange={(e) => {
                      setActivePreset('custom');
                      setCdnEnabled(e.target.checked);
                    }}
                    className="w-4 h-4 accent-blue-700 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 cursor-pointer py-1.5">
                  <span className="text-sm text-slate-800">Circuit Breaker & Load Shedding</span>
                  <input
                    type="checkbox"
                    checked={circuitBreaker}
                    onChange={(e) => {
                      setActivePreset('custom');
                      setCircuitBreaker(e.target.checked);
                    }}
                    className="w-4 h-4 accent-blue-700 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 cursor-pointer py-1.5">
                  <span className="text-sm font-medium text-red-700">Inject Redis Cluster Outage</span>
                  <input
                    type="checkbox"
                    checked={cacheOutage}
                    onChange={(e) => {
                      setActivePreset('custom');
                      setCacheOutage(e.target.checked);
                    }}
                    className="w-4 h-4 accent-red-600 rounded cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Derived Live Telemetry Readout */}
            <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-2 gap-4 font-mono tabular-nums">
              <div>
                <p className="text-[11px] font-sans text-slate-500">DB Read Misses</p>
                <p className="text-base font-semibold text-slate-900 mt-0.5">
                  {metrics.cacheMisses.toLocaleString()}/s
                </p>
              </div>
              <div>
                <p className="text-[11px] font-sans text-slate-500">DB Write QPS</p>
                <p className="text-base font-semibold text-slate-900 mt-0.5">
                  {metrics.writeRps.toLocaleString()}/s
                </p>
              </div>
              <div>
                <p className="text-[11px] font-sans text-slate-500">CDN Offloaded</p>
                <p className="text-base font-semibold text-slate-900 mt-0.5">
                  {metrics.cdnServedRps.toLocaleString()}/s
                </p>
              </div>
              <div>
                <p className="text-[11px] font-sans text-slate-500">Weighted / Shard</p>
                <p className="text-base font-semibold text-slate-900 mt-0.5">
                  {metrics.loadPerShard.toLocaleString()} u
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
