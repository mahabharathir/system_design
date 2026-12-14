import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Clock,
  Database,
  Layers,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  Server,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

// ============================================================================
// HLD 19: Latency vs. Throughput & Tail Latency (p50 / p95 / p99 + Fan-Out)
// ============================================================================
export const LatencyThroughputVisualLab: React.FC = () => {
  const [workers, setWorkers] = useState(4);
  const [incomingRps, setIncomingRps] = useState(320);
  const [gcPauseEnabled, setGcPauseEnabled] = useState(true);
  const [fanoutServices, setFanoutServices] = useState(1);

  // Each worker handles ~100 RPS at 18ms baseline
  const maxThroughput = workers * 100;
  const utilization = Math.min(180, Math.round((incomingRps / maxThroughput) * 100));
  const achievedThroughput = Math.min(incomingRps, maxThroughput);
  const queuedRps = Math.max(0, incomingRps - maxThroughput);

  // Little's Law & M/M/1 knee
  const queuePenalty =
    utilization <= 70
      ? Math.round((utilization / 70) * 6)
      : utilization <= 98
      ? 6 + Math.round(((utilization - 70) / 28) * 55)
      : 65 + Math.round((utilization - 98) * 3.8);

  const singleP50 = 18 + Math.round(queuePenalty * 0.45);
  const singleP95 = 32 + Math.round(queuePenalty * 1.15) + (gcPauseEnabled ? 45 : 0);
  const singleP99 = 42 + Math.round(queuePenalty * 1.8) + (gcPauseEnabled ? 190 : 0);

  // Tail latency amplification: P(all N fast) = (0.99)^N => slow prob = 1 - 0.99^N
  const slowProbPct = Number(((1 - Math.pow(0.99, fanoutServices)) * 100).toFixed(1));
  const effectiveP99 = Math.round(singleP99 + (fanoutServices - 1) * (gcPauseEnabled ? 22 : 6));

  // Generate 20 deterministic sample bars to visualize the percentile distribution
  const sampleLatencies = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => {
      if (i === 19) return effectiveP99;
      if (i === 18) return singleP95;
      const jitter = ((i * 7) % 9) - 3;
      return Math.max(10, singleP50 + jitter + (i > 14 ? Math.round(queuePenalty * 0.5) : 0));
    });
  }, [effectiveP99, singleP95, singleP50, queuePenalty]);

  const maxBar = Math.max(120, effectiveP99);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-slate-700">Incoming Load</span>
            <span className="font-mono font-semibold text-blue-700 tabular-nums">{incomingRps} RPS</span>
          </div>
          <input
            type="range"
            min={80}
            max={900}
            step={20}
            value={incomingRps}
            onChange={(e) => setIncomingRps(Number(e.target.value))}
            className="w-full accent-blue-700 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-slate-700">Server Workers</span>
            <span className="font-mono font-semibold text-blue-700 tabular-nums">
              {workers} ({maxThroughput} max RPS)
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={workers}
            onChange={(e) => setWorkers(Number(e.target.value))}
            className="w-full accent-blue-700 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-slate-700">Parallel Fan-Out Calls</span>
            <span className="font-mono font-semibold text-blue-700 tabular-nums">
              {fanoutServices} {fanoutServices === 1 ? 'service' : 'services'}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={20}
            step={1}
            value={fanoutServices}
            onChange={(e) => setFanoutServices(Number(e.target.value))}
            className="w-full accent-blue-700 cursor-pointer"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setGcPauseEnabled((g) => !g)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
            gcPauseEnabled
              ? 'bg-amber-50 text-amber-900 border-amber-300'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          1% Slow GC Pause / Disk Stall: {gcPauseEnabled ? 'ON' : 'OFF'}
        </button>

        <div className="text-xs font-mono text-slate-600 tabular-nums">
          Chance a fan-out request hits ≥1 slow node:{' '}
          <strong className={slowProbPct > 8 ? 'text-rose-700' : 'text-emerald-700'}>
            {slowProbPct}%
          </strong>{' '}
          (1 − 0.99^{fanoutServices})
        </div>
      </div>

      {/* Latency Histogram SVG */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-semibold text-slate-800">
            20 Sampled Requests Sorted by Latency (Notice p50 vs p99 Tail Spike)
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            Utilization: <strong className={utilization > 90 ? 'text-rose-700' : 'text-slate-900'}>{utilization}%</strong>
          </span>
        </div>

        <svg viewBox="0 0 680 175" className="w-full h-44">
          {/* Baseline grid */}
          <line x1="36" y1="140" x2="660" y2="140" stroke="#CBD5E1" strokeWidth="1" />
          <line x1="36" y1="30" x2="660" y2="30" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="4 4" />
          <text x="6" y="34" fontSize="10" fill="#64748B" fontFamily="monospace">
            {maxBar}ms
          </text>
          <text x="12" y="143" fontSize="10" fill="#64748B" fontFamily="monospace">
            0ms
          </text>

          {sampleLatencies.map((lat, idx) => {
            const barH = Math.max(8, Math.round((lat / maxBar) * 108));
            const x = 44 + idx * 30.5;
            const y = 140 - barH;
            const isP99 = idx === 19;
            const isP95 = idx === 18;
            const isP50 = idx === 9;
            const fill = isP99
              ? '#DC2626'
              : isP95
              ? '#D97706'
              : isP50
              ? '#0284C7'
              : '#94A3B8';

            return (
              <g key={idx}>
                <rect x={x} y={y} width="22" height={barH} rx="3" fill={fill} />
                {(isP50 || isP95 || isP99) && (
                  <>
                    <text
                      x={x + 11}
                      y={y - 5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill={fill}
                      fontFamily="monospace"
                    >
                      {lat}ms
                    </text>
                    <text
                      x={x + 11}
                      y="156"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill={fill}
                      fontFamily="monospace"
                    >
                      {isP99 ? 'p99' : isP95 ? 'p95' : 'p50'}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live Metrics Readout */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-[11px] font-sans text-slate-500">Achieved Throughput</div>
          <div className="text-base font-bold text-slate-900 mt-0.5">{achievedThroughput} RPS</div>
          <div className="text-[10px] text-slate-500">
            {queuedRps > 0 ? `+${queuedRps} RPS queued!` : 'Within worker capacity'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-[11px] font-sans text-slate-500">Median (p50)</div>
          <div className="text-base font-bold text-sky-700 mt-0.5">{singleP50} ms</div>
          <div className="text-[10px] text-slate-500">Hides tail spikes</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-[11px] font-sans text-slate-500">95th Percentile (p95)</div>
          <div className="text-base font-bold text-amber-700 mt-0.5">{singleP95} ms</div>
          <div className="text-[10px] text-slate-500">1 in 20 users</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-[11px] font-sans text-slate-500">Tail Latency (p99)</div>
          <div className={`text-base font-bold mt-0.5 ${effectiveP99 > 150 ? 'text-rose-700' : 'text-emerald-700'}`}>
            {effectiveP99} ms
          </div>
          <div className="text-[10px] text-slate-500">SLA target metric</div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// HLD 20: Availability Nines (99% vs 99.99%), Series vs Parallel Redundancy
// ============================================================================
export const AvailabilityNinesVisualLab: React.FC = () => {
  const [mode, setMode] = useState<'series' | 'parallel'>('series');
  const [componentAvail, setComponentAvail] = useState<number>(99.0);
  const [nodeCount, setNodeCount] = useState<number>(3);
  const [failedIdx, setFailedIdx] = useState<number | null>(null);

  const p = componentAvail / 100;
  const combinedAvail =
    mode === 'series'
      ? Math.pow(p, nodeCount)
      : 1 - Math.pow(1 - p, nodeCount);

  const combinedPct = Number((combinedAvail * 100).toFixed(4));
  const downtimeMinPerYear = (1 - combinedAvail) * 525600;

  const formatDowntime = (mins: number) => {
    if (mins >= 1440) return `${(mins / 1440).toFixed(1)} days / yr`;
    if (mins >= 60) return `${(mins / 60).toFixed(1)} hours / yr`;
    if (mins >= 1) return `${mins.toFixed(1)} min / yr`;
    return `${(mins * 60).toFixed(1)} sec / yr`;
  };

  const systemUpAfterFault = failedIdx === null || mode === 'parallel';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('series');
              setFailedIdx(null);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              mode === 'series' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
            }`}
          >
            In Series (Chained Dependencies)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('parallel');
              setFailedIdx(null);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              mode === 'parallel' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
            }`}
          >
            In Parallel (Active Redundancy)
          </button>
        </div>

        <button
          type="button"
          onClick={() => setFailedIdx(failedIdx === 1 ? null : 1)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
            failedIdx !== null
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-rose-50 text-rose-800 border-rose-300'
          }`}
        >
          {failedIdx !== null ? <RefreshCw className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
          {failedIdx !== null ? 'Restore Node 2' : 'Inject Node 2 Crash'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-slate-700">Single Node Availability</span>
            <span className="font-mono font-semibold text-blue-700 tabular-nums">{componentAvail}%</span>
          </div>
          <div className="flex gap-1.5">
            {[95, 99, 99.5, 99.9].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setComponentAvail(val)}
                className={`flex-1 py-1 text-xs font-mono rounded border cursor-pointer ${
                  componentAvail === val
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {val}%
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-slate-700">
              {mode === 'series' ? 'Chained Hops (N)' : 'Redundant Replicas (N)'}
            </span>
            <span className="font-mono font-semibold text-blue-700 tabular-nums">{nodeCount} nodes</span>
          </div>
          <input
            type="range"
            min={2}
            max={4}
            step={1}
            value={nodeCount}
            onChange={(e) => {
              setNodeCount(Number(e.target.value));
              setFailedIdx(null);
            }}
            className="w-full accent-blue-700 cursor-pointer"
          />
        </div>
      </div>

      {/* Topology Diagram SVG */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <svg viewBox="0 0 680 185" className="w-full h-44">
          {/* Client */}
          <rect x="18" y="68" width="82" height="46" rx="8" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
          <text x="59" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">Client</text>
          <text x="59" y="103" textAnchor="middle" fontSize="9.5" fill="#64748B" fontFamily="monospace">Traffic</text>

          {mode === 'series' ? (
            <>
              {Array.from({ length: nodeCount }, (_, idx) => {
                const x = 138 + idx * 124;
                const isFailed = failedIdx === idx;
                const prevFailed = failedIdx !== null && idx > failedIdx;
                return (
                  <g key={idx}>
                    <line
                      x1={idx === 0 ? 100 : x - 28}
                      y1="91"
                      x2={x}
                      y2="91"
                      stroke={isFailed || prevFailed ? '#DC2626' : '#0284C7'}
                      strokeWidth="2"
                      strokeDasharray={isFailed || prevFailed ? '4 4' : undefined}
                    />
                    <rect
                      x={x}
                      y="64"
                      width="96"
                      height="54"
                      rx="8"
                      fill={isFailed ? '#FEF2F2' : '#FFFFFF'}
                      stroke={isFailed ? '#DC2626' : '#0284C7'}
                      strokeWidth="2"
                    />
                    <text x={x + 48} y="86" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
                      Tier {idx + 1}
                    </text>
                    <text
                      x={x + 48}
                      y="104"
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="monospace"
                      fill={isFailed ? '#DC2626' : '#0369A1'}
                    >
                      {isFailed ? 'CRASHED' : `${componentAvail}%`}
                    </text>
                  </g>
                );
              })}
            </>
          ) : (
            <>
              {/* Load Balancer */}
              <rect x="136" y="68" width="84" height="46" rx="8" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
              <text x="178" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A8A">LB</text>
              <text x="178" y="103" textAnchor="middle" fontSize="9.5" fill="#1D4ED8" fontFamily="monospace">Failover</text>
              <line x1="100" y1="91" x2="136" y2="91" stroke="#0284C7" strokeWidth="2" />

              {Array.from({ length: nodeCount }, (_, idx) => {
                const gap = 152 / nodeCount;
                const y = 16 + idx * gap + (gap - 34) / 2;
                const isFailed = failedIdx === idx;
                return (
                  <g key={idx}>
                    <path
                      d={`M 220 91 C 255 91, 265 ${y + 17}, 305 ${y + 17}`}
                      fill="none"
                      stroke={isFailed ? '#DC2626' : '#059669'}
                      strokeWidth="2"
                      strokeDasharray={isFailed ? '4 4' : undefined}
                    />
                    <rect
                      x="305"
                      y={y}
                      width="136"
                      height="34"
                      rx="7"
                      fill={isFailed ? '#FEF2F2' : '#ECFDF5'}
                      stroke={isFailed ? '#DC2626' : '#059669'}
                      strokeWidth="1.75"
                    />
                    <text x="373" y={y + 21} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0F172A" fontFamily="monospace">
                      Node {idx + 1} · {isFailed ? 'DOWN' : `${componentAvail}%`}
                    </text>
                    <path
                      d={`M 441 ${y + 17} C 480 ${y + 17}, 490 91, 535 91`}
                      fill="none"
                      stroke={isFailed ? '#CBD5E1' : '#059669'}
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </>
          )}

          {/* System Outcome */}
          <rect
            x="540"
            y="64"
            width="124"
            height="54"
            rx="8"
            fill={systemUpAfterFault ? '#ECFDF5' : '#FEF2F2'}
            stroke={systemUpAfterFault ? '#059669' : '#DC2626'}
            strokeWidth="2"
          />
          <text
            x="602"
            y="86"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill={systemUpAfterFault ? '#065F46' : '#991B1B'}
          >
            {systemUpAfterFault ? 'SYSTEM UP' : 'OUTAGE (503)'}
          </text>
          <text x="602" y="104" textAnchor="middle" fontSize="9.5" fill="#475569" fontFamily="monospace">
            {systemUpAfterFault ? 'Serving 100%' : 'SPOF triggered'}
          </text>
        </svg>
      </div>

      {/* SLA & Math Readout */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono tabular-nums">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-[11px] font-sans text-slate-500">Formula</div>
          <div className="text-xs font-semibold text-slate-900 mt-1">
            {mode === 'series'
              ? `A = (${componentAvail}%)^${nodeCount}`
              : `A = 1 − (1 − ${componentAvail}%)^${nodeCount}`}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-[11px] font-sans text-slate-500">Effective Availability</div>
          <div
            className={`text-base font-bold mt-0.5 ${
              combinedPct >= 99.9 ? 'text-emerald-700' : combinedPct >= 99 ? 'text-amber-700' : 'text-rose-700'
            }`}
          >
            {combinedPct}%
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-[11px] font-sans text-slate-500">Max Allowed Downtime</div>
          <div className="text-base font-bold text-slate-900 mt-0.5">
            {formatDowntime(downtimeMinPerYear)}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// HLD 21: ACID Transactions & Isolation Anomalies (Lost Update vs Row Locks)
// ============================================================================
export const AcidIsolationVisualLab: React.FC = () => {
  const [isolationMode, setIsolationMode] = useState<'none' | 'pessimistic' | 'optimistic'>('none');
  const [step, setStep] = useState<number>(0);

  const runNext = () => setStep((s) => (s >= 4 ? 0 : s + 1));

  const balanceAfter =
    step < 3
      ? 100
      : isolationMode === 'none'
      ? 60 // Lost update! Both read 100, TxA wrote 60, TxB overwrote with 60 ($40 vanished!)
      : step === 3
      ? 60
      : isolationMode === 'pessimistic'
      ? 20 // TxB waited for lock, read 60, subtracted 40 -> 20
      : 60; // Optimistic lock rejected TxB's stale version=1, prompting clean retry

  const anomalyDetected = step >= 4 && isolationMode === 'none';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-100 p-1 gap-1">
          {([
            ['none', 'Read Committed (No Lock)'],
            ['pessimistic', 'SELECT FOR UPDATE (Row Lock)'],
            ['optimistic', 'Optimistic Lock (version++)'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setIsolationMode(id);
                setStep(0);
              }}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                isolationMode === id ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={runNext}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            {step === 0 ? 'Start Race Condition' : step < 4 ? `Step ${step + 1} / 4` : 'Replay'}
          </button>
          <button
            type="button"
            onClick={() => setStep(0)}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
            title="Reset timeline"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Concurrent Timeline Visual */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs pb-2 border-b border-slate-100">
          <span className="font-semibold text-slate-800">
            Scenario: Wallet starts at $100 · Tx A withdraws $40 &amp; Tx B withdraws $40 simultaneously
          </span>
          <span className="font-mono text-xs font-bold tabular-nums">
            DB Balance:{' '}
            <span className={anomalyDetected ? 'text-rose-700' : 'text-emerald-700'}>
              ${balanceAfter}
            </span>{' '}
            (Expected: {isolationMode === 'optimistic' && step >= 4 ? '$60 + Tx B Retry' : '$20'})
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {/* Tx A */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
            <div className="font-mono font-bold text-blue-700">Transaction A (Withdraw $40)</div>
            <div className={`p-2 rounded border ${step >= 1 ? 'bg-white border-blue-300 text-slate-900' : 'bg-slate-100/60 border-transparent text-slate-400'}`}>
              1. {isolationMode === 'pessimistic' ? 'SELECT balance FROM wallet FOR UPDATE -> $100 (LOCKED)' : 'SELECT balance, version -> $100 (v1)'}
            </div>
            <div className={`p-2 rounded border ${step >= 3 ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium' : 'bg-slate-100/60 border-transparent text-slate-400'}`}>
              3. {isolationMode === 'optimistic' ? 'UPDATE SET bal=60, v=2 WHERE v=1 -> COMMIT' : 'UPDATE SET bal=60 -> COMMIT (releases lock)'}
            </div>
          </div>

          {/* Tx B */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
            <div className="font-mono font-bold text-indigo-700">Transaction B (Withdraw $40)</div>
            <div className={`p-2 rounded border ${step >= 2 ? (isolationMode === 'pessimistic' ? 'bg-amber-50 border-amber-300 text-amber-950' : 'bg-white border-indigo-300 text-slate-900') : 'bg-slate-100/60 border-transparent text-slate-400'}`}>
              2.{' '}
              {isolationMode === 'pessimistic'
                ? 'SELECT ... FOR UPDATE -> BLOCKED waiting for Tx A lock!'
                : 'SELECT balance, version -> reads stale $100 (v1)'}
            </div>
            <div
              className={`p-2 rounded border ${
                step >= 4
                  ? isolationMode === 'none'
                    ? 'bg-rose-50 border-rose-400 text-rose-950 font-semibold'
                    : isolationMode === 'optimistic'
                    ? 'bg-amber-50 border-amber-300 text-amber-950 font-medium'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium'
                  : 'bg-slate-100/60 border-transparent text-slate-400'
              }`}
            >
              4.{' '}
              {isolationMode === 'none'
                ? 'UPDATE SET bal=60 -> LOST UPDATE! $40 created out of thin air!'
                : isolationMode === 'pessimistic'
                ? 'Acquires lock, reads $60, writes $20 -> COMMIT (Safe!)'
                : 'UPDATE ... WHERE v=1 -> 0 ROWS AFFECTED (Version Conflict -> Retry!)'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs pt-1">
          {anomalyDetected ? (
            <>
              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="text-rose-800 font-medium">
                ACID Isolation broken: Lost Update anomaly allowed two $40 withdrawals while leaving $60 in the account.
              </span>
            </>
          ) : step >= 4 ? (
            <>
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-emerald-900 font-medium">
                {isolationMode === 'pessimistic'
                  ? 'Row-level pessimistic lock serialized Tx B safely — final ledger balance is exact ($20).'
                  : 'Optimistic version guard detected the stale write with zero DB lock waiting; app safely retries Tx B.'}
              </span>
            </>
          ) : (
            <>
              <Lock className="w-4 h-4 text-slate-500 shrink-0" />
              <span className="text-slate-600">
                Click the step button to watch how two concurrent writes collide under each isolation strategy.
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// HLD 22: Back-of-the-Envelope Capacity Estimation Workbench
// ============================================================================
export const CapacityEstimationVisualLab: React.FC = () => {
  const [dauMillions, setDauMillions] = useState(20); // 20M DAU
  const [readsPerUser, setReadsPerUser] = useState(30);
  const [writesPerUser, setWritesPerUser] = useState(2);
  const [payloadKb, setPayloadKb] = useState(5);

  const secondsPerDay = 86400; // ~10^5 shortcut in interviews
  const dau = dauMillions * 1_000_000;
  const avgReadQps = Math.round((dau * readsPerUser) / secondsPerDay);
  const peakReadQps = Math.round(avgReadQps * 2.5);
  const avgWriteQps = Math.round((dau * writesPerUser) / secondsPerDay);
  const dailyStorageGb = Math.round((dau * writesPerUser * payloadKb) / (1024 * 1024));
  const fiveYearStorageTb = Number(((dailyStorageGb * 365 * 5) / 1024).toFixed(1));
  const hotCacheRamGb = Math.max(1, Math.round(dailyStorageGb * 0.2)); // 80/20 rule
  const peakBandwidthGbps = Number(((peakReadQps * payloadKb * 8) / (1024 * 1024)).toFixed(2));
  const appServersNeeded = Math.max(2, Math.ceil(peakReadQps / 10000));

  const applyPreset = (d: number, r: number, w: number, kb: number) => {
    setDauMillions(d);
    setReadsPerUser(r);
    setWritesPerUser(w);
    setPayloadKb(kb);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500">Interview Presets:</span>
        <button
          type="button"
          onClick={() => applyPreset(10, 20, 1, 1)}
          className="px-2.5 py-1 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          URL Shortener (10M DAU)
        </button>
        <button
          type="button"
          onClick={() => applyPreset(50, 40, 2, 4)}
          className="px-2.5 py-1 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Twitter Feed (50M DAU)
        </button>
        <button
          type="button"
          onClick={() => applyPreset(100, 15, 2, 250)}
          className="px-2.5 py-1 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Instagram Photos (100M DAU)
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-slate-700">Daily Active Users (DAU)</span>
            <span className="font-mono font-semibold text-blue-700 tabular-nums">{dauMillions}M</span>
          </div>
          <input
            type="range"
            min={1}
            max={200}
            step={1}
            value={dauMillions}
            onChange={(e) => setDauMillions(Number(e.target.value))}
            className="w-full accent-blue-700 cursor-pointer"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-slate-700">Reads / User / Day</span>
            <span className="font-mono font-semibold text-blue-700 tabular-nums">{readsPerUser}</span>
          </div>
          <input
            type="range"
            min={2}
            max={100}
            step={2}
            value={readsPerUser}
            onChange={(e) => setReadsPerUser(Number(e.target.value))}
            className="w-full accent-blue-700 cursor-pointer"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-slate-700">Writes / User / Day</span>
            <span className="font-mono font-semibold text-blue-700 tabular-nums">{writesPerUser}</span>
          </div>
          <input
            type="range"
            min={1}
            max={20}
            step={1}
            value={writesPerUser}
            onChange={(e) => setWritesPerUser(Number(e.target.value))}
            className="w-full accent-blue-700 cursor-pointer"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-slate-700">Avg Record / Media Size</span>
            <span className="font-mono font-semibold text-blue-700 tabular-nums">{payloadKb} KB</span>
          </div>
          <input
            type="range"
            min={1}
            max={500}
            step={1}
            value={payloadKb}
            onChange={(e) => setPayloadKb(Number(e.target.value))}
            className="w-full accent-blue-700 cursor-pointer"
          />
        </div>
      </div>

      {/* Live Output Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 font-mono tabular-nums">
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="text-[11px] font-sans text-slate-500">Avg / Peak Read QPS</div>
          <div className="text-base font-bold text-slate-900 mt-0.5">
            {avgReadQps.toLocaleString()} / <span className="text-blue-700">{peakReadQps.toLocaleString()}</span>
          </div>
          <div className="text-[10px] text-slate-500">Peak = 2.5× Avg · ~{appServersNeeded} app nodes</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="text-[11px] font-sans text-slate-500">Write QPS (Read:Write)</div>
          <div className="text-base font-bold text-slate-900 mt-0.5">
            {avgWriteQps.toLocaleString()} /s
          </div>
          <div className="text-[10px] text-slate-500">
            Ratio {Math.round(readsPerUser / writesPerUser)}:1 (Read-heavy)
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="text-[11px] font-sans text-slate-500">5-Year Storage</div>
          <div className="text-base font-bold text-indigo-700 mt-0.5">{fiveYearStorageTb} TB</div>
          <div className="text-[10px] text-slate-500">{dailyStorageGb.toLocaleString()} GB/day raw</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="text-[11px] font-sans text-slate-500">80/20 Hot Cache RAM</div>
          <div className="text-base font-bold text-emerald-700 mt-0.5">{hotCacheRamGb} GB</div>
          <div className="text-[10px] text-slate-500">20% of daily hot data in Redis</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="text-[11px] font-sans text-slate-500">Peak Egress Bandwidth</div>
          <div className="text-base font-bold text-amber-700 mt-0.5">{peakBandwidthGbps} Gbps</div>
          <div className="text-[10px] text-slate-500">
            {peakBandwidthGbps > 10 ? 'CDN offload mandatory' : 'Single region manageable'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-900 text-white p-3">
          <div className="text-[11px] font-sans text-slate-300 flex items-center gap-1">
            <Calculator className="w-3 h-3" /> Mental Shortcut
          </div>
          <div className="text-xs font-semibold text-sky-300 mt-1">1 day ≈ 10⁵ sec (86,400)</div>
          <div className="text-[10px] text-slate-300 mt-0.5">1M req/day ≈ 12 QPS</div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// HLD 23: API Design & Pagination (Offset Drift vs Cursor Keyset + N+1)
// ============================================================================
export const ApiPaginationVisualLab: React.FC = () => {
  const [strategy, setStrategy] = useState<'offset' | 'cursor'>('offset');
  const [feed, setFeed] = useState<Array<{ id: number; title: string }>>([
    { id: 105, title: 'Post #105' },
    { id: 104, title: 'Post #104' },
    { id: 103, title: 'Post #103' },
    { id: 102, title: 'Post #102' },
    { id: 101, title: 'Post #101' },
    { id: 100, title: 'Post #100' },
  ]);
  const [page1Ids, setPage1Ids] = useState<number[]>([105, 104, 103]);
  const [page2Ids, setPage2Ids] = useState<number[] | null>(null);
  const [newPostInserted, setNewPostInserted] = useState(false);

  const insertNewPostAtTop = () => {
    const nextId = feed[0].id + 1;
    setFeed((prev) => [{ id: nextId, title: `Post #${nextId} (NEW)` }, ...prev]);
    setNewPostInserted(true);
    setPage2Ids(null);
  };

  const fetchPage2 = () => {
    if (strategy === 'offset') {
      // OFFSET 3 LIMIT 3 — shifts when new post was inserted!
      setPage2Ids(feed.slice(3, 6).map((p) => p.id));
    } else {
      // WHERE id < 103 ORDER BY id DESC LIMIT 3
      const lastSeenId = page1Ids[page1Ids.length - 1];
      setPage2Ids(feed.filter((p) => p.id < lastSeenId).slice(0, 3).map((p) => p.id));
    }
  };

  const resetLab = () => {
    setFeed([
      { id: 105, title: 'Post #105' },
      { id: 104, title: 'Post #104' },
      { id: 103, title: 'Post #103' },
      { id: 102, title: 'Post #102' },
      { id: 101, title: 'Post #101' },
      { id: 100, title: 'Post #100' },
    ]);
    setPage1Ids([105, 104, 103]);
    setPage2Ids(null);
    setNewPostInserted(false);
  };

  const duplicatedIds = page2Ids ? page2Ids.filter((id) => page1Ids.includes(id)) : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setStrategy('offset');
              setPage2Ids(null);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              strategy === 'offset' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
            }`}
          >
            OFFSET / LIMIT (Classic SQL)
          </button>
          <button
            type="button"
            onClick={() => {
              setStrategy('cursor');
              setPage2Ids(null);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              strategy === 'cursor' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
            }`}
          >
            Cursor / Keyset Pagination
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={insertNewPostAtTop}
            className="px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-xs font-semibold text-blue-800 hover:bg-blue-100 cursor-pointer"
          >
            1. Insert New Post at Top
          </button>
          <button
            type="button"
            onClick={fetchPage2}
            className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          >
            2. Fetch Page 2
          </button>
          <button
            type="button"
            onClick={resetLab}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
            title="Reset feed"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
          {strategy === 'offset'
            ? 'Query for Page 2: SELECT * FROM posts ORDER BY id DESC LIMIT 3 OFFSET 3  -- O(N) scan!'
            : 'Query for Page 2: SELECT * FROM posts WHERE id < 103 ORDER BY id DESC LIMIT 3  -- O(log N) B-Tree seek!'}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Live DB Table */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-700 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-blue-700" />
              Live DB Table ({feed.length} rows)
            </div>
            {feed.map((row, idx) => (
              <div
                key={row.id}
                className={`flex items-center justify-between px-2 py-1 rounded text-xs font-mono ${
                  row.id > 105
                    ? 'bg-blue-100 text-blue-900 font-semibold'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                <span>idx {idx}</span>
                <span>{row.title}</span>
              </div>
            ))}
          </div>

          {/* Page 1 Already Rendered */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-700 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-600" />
              Page 1 (User Already Saw)
            </div>
            {page1Ids.map((id) => (
              <div
                key={id}
                className="px-2 py-1 rounded bg-white border border-slate-200 text-xs font-mono text-slate-800"
              >
                Post #{id}
              </div>
            ))}
            <div className="text-[10px] text-slate-500 pt-1">
              Last cursor seen: <span className="font-mono font-semibold">id = 103</span>
            </div>
          </div>

          {/* Page 2 Returned */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-700 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-emerald-700" />
              Page 2 Returned to Client
            </div>
            {!page2Ids ? (
              <div className="text-xs text-slate-500 py-4 text-center">
                {newPostInserted
                  ? 'New post inserted! Now click "2. Fetch Page 2".'
                  : 'Click "1. Insert New Post" then "2. Fetch Page 2".'}
              </div>
            ) : (
              page2Ids.map((id) => {
                const isDup = duplicatedIds.includes(id);
                return (
                  <div
                    key={id}
                    className={`flex items-center justify-between px-2 py-1 rounded text-xs font-mono ${
                      isDup
                        ? 'bg-rose-100 border border-rose-300 text-rose-900 font-bold'
                        : 'bg-emerald-50 border border-emerald-200 text-emerald-900 font-medium'
                    }`}
                  >
                    <span>Post #{id}</span>
                    {isDup && <span>DUPLICATE!</span>}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs pt-1">
          {duplicatedIds.length > 0 ? (
            <>
              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="text-rose-800 font-medium">
                Pagination Drift Bug: Inserting a new post shifted row offsets, so Page 2 returned duplicate Post #{duplicatedIds.join(', #')}!
              </span>
            </>
          ) : page2Ids ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-emerald-900 font-medium">
                Zero duplicates! Cursor pagination anchored strictly on <code>id &lt; 103</code> and used an O(log N) index seek.
              </span>
            </>
          ) : (
            <>
              <Activity className="w-4 h-4 text-slate-500 shrink-0" />
              <span className="text-slate-600">
                Simulate a live social feed: insert a new post while a user scrolls from Page 1 to Page 2.
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
