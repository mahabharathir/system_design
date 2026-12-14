import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { LATENCY_REFERENCES } from '../data/curriculum';

interface EstimatorPreset {
  id: string;
  label: string;
  dauMillions: number;
  readsPerUser: number;
  writesPerUser: number;
  payloadKb: number;
  retentionYears: number;
}

const ESTIMATOR_PRESETS: EstimatorPreset[] = [
  {
    id: 'workspace',
    label: 'Collaborative Workspace',
    dauMillions: 20,
    readsPerUser: 45,
    writesPerUser: 12,
    payloadKb: 8,
    retentionYears: 5,
  },
  {
    id: 'shortener',
    label: 'URL Shortener',
    dauMillions: 100,
    readsPerUser: 20,
    writesPerUser: 0.2,
    payloadKb: 1,
    retentionYears: 5,
  },
  {
    id: 'feed',
    label: 'Social News Feed',
    dauMillions: 50,
    readsPerUser: 60,
    writesPerUser: 2,
    payloadKb: 12,
    retentionYears: 3,
  },
  {
    id: 'chat',
    label: 'Team Messaging',
    dauMillions: 15,
    readsPerUser: 80,
    writesPerUser: 40,
    payloadKb: 2,
    retentionYears: 5,
  },
];

function formatBytes(gb: number): string {
  if (gb >= 1000) {
    return `${(gb / 1000).toFixed(2)} TB`;
  }
  if (gb < 1) {
    return `${(gb * 1024).toFixed(0)} MB`;
  }
  return `${gb.toFixed(1)} GB`;
}

export function CapacityEstimator() {
  const [presetId, setPresetId] = useState<string>('workspace');
  const [dauMillions, setDauMillions] = useState<number>(20);
  const [readsPerUser, setReadsPerUser] = useState<number>(45);
  const [writesPerUser, setWritesPerUser] = useState<number>(12);
  const [payloadKb, setPayloadKb] = useState<number>(8);
  const [retentionYears, setRetentionYears] = useState<number>(5);

  const loadPreset = (p: EstimatorPreset) => {
    setPresetId(p.id);
    setDauMillions(p.dauMillions);
    setReadsPerUser(p.readsPerUser);
    setWritesPerUser(p.writesPerUser);
    setPayloadKb(p.payloadKb);
    setRetentionYears(p.retentionYears);
  };

  const calc = useMemo(() => {
    const dau = dauMillions * 1_000_000;
    const secondsPerDay = 86_400;

    const avgReadQps = Math.round((dau * readsPerUser) / secondsPerDay);
    const avgWriteQps = Math.round((dau * writesPerUser) / secondsPerDay);
    const peakReadQps = avgReadQps * 3;
    const peakWriteQps = avgWriteQps * 3;

    const egressMbps = ((peakReadQps * payloadKb) / 1024).toFixed(1);
    const ingressMbps = ((peakWriteQps * payloadKb) / 1024).toFixed(1);

    const dailyWriteGb = (dau * writesPerUser * payloadKb) / (1024 * 1024);
    const rawRetentionGb = dailyWriteGb * 365 * retentionYears;
    const replicatedRetentionGb = rawRetentionGb * 3; // 3x replication factor

    // 80/20 cache rule: cache 20% of daily read working set (unique hot objects approximated at 25% of daily reads)
    const recommendedCacheGb = Math.max(
      4,
      (dau * readsPerUser * 0.2 * 0.25 * payloadKb) / (1024 * 1024)
    );

    const shardRecommendation =
      peakWriteQps > 12000
        ? `Shard horizontally (~${Math.max(2, Math.ceil(peakWriteQps / 10000))} write shards)`
        : 'Single scaled primary + 2 read replicas';

    return {
      avgReadQps,
      avgWriteQps,
      peakReadQps,
      peakWriteQps,
      egressMbps,
      ingressMbps,
      dailyWriteGb,
      rawRetentionGb,
      replicatedRetentionGb,
      recommendedCacheGb,
      shardRecommendation,
    };
  }, [dauMillions, readsPerUser, writesPerUser, payloadKb, retentionYears]);

  return (
    <section id="estimator" className="scroll-mt-24 py-20 border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-medium text-blue-700 mb-2">
            04 · Back-of-the-Envelope Engineering Math
          </p>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
            Capacity Estimator & Latency Reference
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Practice translating product scale into QPS, bandwidth, cache RAM, and 3x-replicated disk
            footprints. Every metric immediately surfaces the resulting infrastructure trigger.
          </p>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl border border-slate-200 mb-8 w-fit">
          {ESTIMATOR_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => loadPreset(p)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                presetId === p.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Inputs */}
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
              <Calculator className="w-4 h-4 text-blue-700" />
              <h3 className="text-base font-semibold text-slate-900">Workload Assumptions</h3>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label htmlFor="est-dau" className="font-medium text-slate-800">
                  Daily Active Users (DAU)
                </label>
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                  {dauMillions}M users
                </span>
              </div>
              <input
                id="est-dau"
                type="range"
                min={1}
                max={200}
                step={1}
                value={dauMillions}
                onChange={(e) => {
                  setPresetId('custom');
                  setDauMillions(Number(e.target.value));
                }}
                className="w-full accent-blue-700 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label htmlFor="est-reads" className="font-medium text-slate-800">
                  Read Actions / User / Day
                </label>
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                  {readsPerUser} reads
                </span>
              </div>
              <input
                id="est-reads"
                type="range"
                min={2}
                max={150}
                step={2}
                value={readsPerUser}
                onChange={(e) => {
                  setPresetId('custom');
                  setReadsPerUser(Number(e.target.value));
                }}
                className="w-full accent-blue-700 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label htmlFor="est-writes" className="font-medium text-slate-800">
                  Write Actions / User / Day
                </label>
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                  {writesPerUser} writes
                </span>
              </div>
              <input
                id="est-writes"
                type="range"
                min={0.2}
                max={60}
                step={0.2}
                value={writesPerUser}
                onChange={(e) => {
                  setPresetId('custom');
                  setWritesPerUser(Number(e.target.value));
                }}
                className="w-full accent-blue-700 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label htmlFor="est-payload" className="font-medium text-slate-800">
                  Average Record Payload
                </label>
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                  {payloadKb} KB
                </span>
              </div>
              <input
                id="est-payload"
                type="range"
                min={1}
                max={64}
                step={1}
                value={payloadKb}
                onChange={(e) => {
                  setPresetId('custom');
                  setPayloadKb(Number(e.target.value));
                }}
                className="w-full accent-blue-700 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label htmlFor="est-years" className="font-medium text-slate-800">
                  Data Retention Horizon
                </label>
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                  {retentionYears} {retentionYears === 1 ? 'year' : 'years'}
                </span>
              </div>
              <input
                id="est-years"
                type="range"
                min={1}
                max={10}
                step={1}
                value={retentionYears}
                onChange={(e) => {
                  setPresetId('custom');
                  setRetentionYears(Number(e.target.value));
                }}
                className="w-full accent-blue-700 cursor-pointer"
              />
            </div>
          </div>

          {/* Right Live Output Breakdown */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">Peak Read Throughput (3x Avg)</p>
                <p className="font-mono text-2xl font-semibold text-slate-900 mt-1 tabular-nums">
                  {calc.peakReadQps.toLocaleString()} req/s
                </p>
                <p className="font-mono text-xs text-slate-500 mt-1 tabular-nums">
                  Avg: {calc.avgReadQps.toLocaleString()}/s · Egress {calc.egressMbps} MB/s
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">Peak Write Throughput (3x Avg)</p>
                <p className="font-mono text-2xl font-semibold text-slate-900 mt-1 tabular-nums">
                  {calc.peakWriteQps.toLocaleString()} req/s
                </p>
                <p className="font-mono text-xs text-slate-500 mt-1 tabular-nums">
                  Avg: {calc.avgWriteQps.toLocaleString()}/s · Ingress {calc.ingressMbps} MB/s
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">
                  {retentionYears}-Year Storage (3x Replication)
                </p>
                <p className="font-mono text-2xl font-semibold text-slate-900 mt-1 tabular-nums">
                  {formatBytes(calc.replicatedRetentionGb)}
                </p>
                <p className="font-mono text-xs text-slate-500 mt-1 tabular-nums">
                  Daily raw: {formatBytes(calc.dailyWriteGb)} · Raw total: {formatBytes(calc.rawRetentionGb)}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">Hot Working-Set Redis Cache</p>
                <p className="font-mono text-2xl font-semibold text-slate-900 mt-1 tabular-nums">
                  {formatBytes(calc.recommendedCacheGb)}
                </p>
                <p className="font-mono text-xs text-slate-500 mt-1 tabular-nums">
                  80/20 rule · {Math.max(1, Math.ceil(calc.recommendedCacheGb / 64))} × 64GB nodes
                </p>
              </div>
            </div>

            {/* Resulting Architectural Trigger */}
            <div className="bg-slate-900 text-slate-100 rounded-xl p-5 font-mono text-xs leading-relaxed">
              <div className="text-slate-400 mb-2">Derived Architecture Trigger</div>
              <div>
                Primary DB Strategy: <span className="text-sky-300">{calc.shardRecommendation}</span>
              </div>
              <div className="mt-1">
                Read Path Strategy:{' '}
                <span className="text-emerald-300">
                  {calc.peakReadQps > 15000
                    ? 'CDN Edge + Redis Cache-Aside (target >= 90% hit rate)'
                    : 'Redis Cache-Aside + Read Replica'}
                </span>
              </div>
              <div className="mt-1">
                Mental Shortcut:{' '}
                <span className="text-slate-300">
                  1M daily ops ≈ 12 avg QPS · 100M daily ops ≈ 1,150 avg QPS (~3,500 peak QPS)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 2026 Latency Numbers Every Senior Engineer Should Know */}
        <div className="mt-14 pt-12 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
            <h3 className="text-xl font-semibold text-slate-900">
              Latency Numbers Every Senior Engineer Should Know (2026)
            </h3>
            <span className="text-xs text-slate-500 font-mono">
              Logarithmic order-of-magnitude scale
            </span>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-4 w-[32%]">Operation</th>
                  <th className="py-3 px-4 w-[16%]">Typical Latency</th>
                  <th className="py-3 px-4 w-[24%]">Relative Magnitude</th>
                  <th className="py-3 px-4 w-[28%]">Design Implication</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm bg-white">
                {LATENCY_REFERENCES.map((item) => {
                  const logWidth = Math.max(
                    4,
                    Math.min(100, Math.round(((Math.log10(item.microseconds) + 4) / 9.5) * 100))
                  );
                  return (
                    <tr key={item.operation} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 font-medium text-slate-900">{item.operation}</td>
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-blue-700 tabular-nums">
                        {item.latency}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{ width: `${logWidth}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">{item.implication}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
