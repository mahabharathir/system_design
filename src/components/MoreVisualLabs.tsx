import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  Globe,
  Layers,
  Play,
  Plus,
  Radio,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Wifi,
  WifiOff,
  XCircle,
  Zap,
} from 'lucide-react';

// ============================================================================
// HLD 06: DNS, CDN EDGE & ANYCAST ROUTING
// ============================================================================
type Region = 'tokyo' | 'london' | 'nyc';

export function CdnDnsVisualLab() {
  const [region, setRegion] = useState<Region>('tokyo');
  const [cdnEnabled, setCdnEnabled] = useState(true);
  const [edgeWarmed, setEdgeWarmed] = useState(true);
  const [dnsCached, setDnsCached] = useState(true);
  const [originHits, setOriginHits] = useState(1);
  const [edgeHits, setEdgeHits] = useState(4);
  const [lastLatency, setLastLatency] = useState(16);
  const [lastPath, setLastPath] = useState<'edge' | 'origin' | null>(null);
  const [animKey, setAnimKey] = useState(0);
  const [status, setStatus] = useState('Click "Fetch Asset" to compare CDN Edge hit vs cross-ocean Origin pull.');

  const regionConfig: Record<Region, { label: string; pop: string; edgeMs: number; originMs: number }> = {
    tokyo: { label: 'User (Tokyo)', pop: 'Tokyo Edge PoP', edgeMs: 14, originMs: 192 },
    london: { label: 'User (London)', pop: 'London Edge PoP', edgeMs: 12, originMs: 108 },
    nyc: { label: 'User (New York)', pop: 'NYC Edge PoP', edgeMs: 9, originMs: 28 },
  };

  const cfg = regionConfig[region];

  const fetchAsset = (isStatic: boolean) => {
    const dnsOverhead = dnsCached ? 2 : 38;
    setAnimKey((k) => k + 1);

    if (cdnEnabled && isStatic && edgeWarmed) {
      setLastPath('edge');
      setEdgeHits((h) => h + 1);
      setLastLatency(cfg.edgeMs + dnsOverhead);
      setStatus(
        `CDN EDGE HIT (${cfg.edgeMs + dnsOverhead}ms): Anycast routed ${cfg.label} straight to ${cfg.pop}. Origin server in US-East stayed untouched!`
      );
    } else if (cdnEnabled && isStatic && !edgeWarmed) {
      setLastPath('origin');
      setOriginHits((h) => h + 1);
      setEdgeWarmed(true);
      setLastLatency(cfg.originMs + dnsOverhead);
      setStatus(
        `CDN EDGE MISS → POPULATED (${cfg.originMs + dnsOverhead}ms): ${cfg.pop} pulled asset from US-East Origin and cached it with Cache-Control: max-age=86400.`
      );
    } else {
      setLastPath('origin');
      setOriginHits((h) => h + 1);
      setLastLatency(cfg.originMs + dnsOverhead);
      setStatus(
        !cdnEnabled
          ? `NO CDN (${cfg.originMs + dnsOverhead}ms): Request crossed the globe to US-East Origin directly.`
          : `DYNAMIC API BYPASS (${cfg.originMs + dnsOverhead}ms): Personalized /api/checkout bypassed CDN cache to hit US-East Origin.`
      );
    }
  };

  const offloadPct = Math.round((edgeHits / Math.max(1, edgeHits + originHits)) * 100);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['tokyo', 'london', 'nyc'] as Region[]).map((r) => (
            <button
              key={r}
              onClick={() => setRegion(r)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                region === r
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {regionConfig[r].label}
            </button>
          ))}
          <button
            onClick={() => setCdnEnabled((c) => !c)}
            className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              cdnEnabled ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}
          >
            CDN Edge: {cdnEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={() => setDnsCached((d) => !d)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              dnsCached ? 'bg-blue-50 text-blue-800 border-blue-200' : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            DNS TTL: {dnsCached ? 'Cached (2ms)' : 'Cold (38ms)'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => fetchAsset(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            Fetch Static Asset
          </button>
          <button
            onClick={() => fetchAsset(false)}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
          >
            Fetch Dynamic API
          </button>
          <button
            onClick={() => {
              setEdgeWarmed(false);
              setStatus('Edge cache purged! Next static request will miss at the PoP and pull once from Origin.');
            }}
            className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Purge Edge
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        <svg viewBox="0 0 740 270" className="w-full min-w-[600px] h-[250px]">
          {/* User -> DNS lookup dashed */}
          <path d="M 90 105 L 90 52 L 220 52" fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 4" />
          {/* User -> CDN Edge */}
          <path
            d="M 155 150 L 285 150"
            fill="none"
            stroke={cdnEnabled ? '#059669' : '#cbd5e1'}
            strokeWidth={cdnEnabled ? 2.8 : 1.5}
            strokeDasharray={cdnEnabled ? undefined : '5 5'}
          />
          {/* CDN Edge -> Origin */}
          <path
            d="M 455 150 L 560 150"
            fill="none"
            stroke={lastPath === 'origin' ? '#d97706' : '#94a3b8'}
            strokeWidth={lastPath === 'origin' ? 2.8 : 1.8}
            strokeDasharray="6 4"
          />
          {/* Direct bypass path if CDN is OFF */}
          {!cdnEnabled && (
            <path d="M 155 182 C 260 238, 460 238, 560 182" fill="none" stroke="#e11d48" strokeWidth="2.8" />
          )}

          {/* Animated pulse */}
          {lastPath === 'edge' && (
            <circle key={`cdn-e-${animKey}`} r="6" fill="#059669">
              <animateMotion dur="0.5s" repeatCount="1" path="M 155 150 L 285 150" />
            </circle>
          )}
          {lastPath === 'origin' && (
            <circle key={`cdn-o-${animKey}`} r="6" fill={cdnEnabled ? '#d97706' : '#e11d48'}>
              <animateMotion
                dur="1.0s"
                repeatCount="1"
                path={cdnEnabled ? 'M 155 150 L 560 150' : 'M 155 182 C 260 238, 460 238, 560 182'}
              />
            </circle>
          )}

          {/* DNS Box */}
          <g transform="translate(220, 22)">
            <rect width="235" height="54" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
            <text x="14" y="23" className="fill-slate-900 text-[11px] font-semibold">
              Anycast DNS Resolver
            </text>
            <text x="14" y="41" className="fill-slate-500 text-[10px] font-mono">
              {dnsCached ? 'TTL HIT: 2ms → Nearest PoP IP' : 'RECURSIVE LOOKUP: 38ms'}
            </text>
          </g>

          {/* User Node */}
          <g transform="translate(20, 108)">
            <rect width="135" height="84" rx="10" fill="#ffffff" stroke="#2563eb" strokeWidth="1.8" />
            <text x="67" y="30" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
              {cfg.label}
            </text>
            <text x="67" y="50" textAnchor="middle" className="fill-blue-700 text-[11px] font-mono font-bold">
              Last: {lastLatency} ms
            </text>
            <text x="67" y="70" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
              Offload: {offloadPct}%
            </text>
          </g>

          {/* CDN Edge PoP */}
          <g transform="translate(285, 106)">
            <rect
              width="170"
              height="88"
              rx="10"
              fill={cdnEnabled ? '#0f172a' : '#f1f5f9'}
              stroke={cdnEnabled ? '#10b981' : '#cbd5e1'}
              strokeWidth="2"
            />
            <text
              x="85"
              y="28"
              textAnchor="middle"
              className={`text-[12px] font-semibold ${cdnEnabled ? 'fill-white' : 'fill-slate-400'}`}
            >
              {cfg.pop}
            </text>
            <text
              x="85"
              y="48"
              textAnchor="middle"
              className={`text-[10px] font-mono ${cdnEnabled ? 'fill-emerald-400' : 'fill-slate-400'}`}
            >
              {!cdnEnabled ? 'DISABLED' : edgeWarmed ? `WARM CACHE (~${cfg.edgeMs}ms)` : 'EMPTY (MISS NEXT)'}
            </text>
            <text
              x="85"
              y="70"
              textAnchor="middle"
              className={`text-[10px] font-mono ${cdnEnabled ? 'fill-sky-300' : 'fill-slate-400'}`}
            >
              Edge Hits: {edgeHits}
            </text>
          </g>

          {/* Origin Server */}
          <g transform="translate(560, 106)">
            <rect width="162" height="88" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" />
            <text x="81" y="28" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
              US-East Origin
            </text>
            <text x="81" y="48" textAnchor="middle" className="fill-amber-700 text-[10px] font-mono">
              RTT ~{cfg.originMs}ms
            </text>
            <text x="81" y="70" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
              Origin Hits: {originHits}
            </text>
          </g>
        </svg>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800">
        {status}
      </div>
    </div>
  );
}

// ============================================================================
// HLD 07: CAP THEOREM & NETWORK PARTITION
// ============================================================================
export function CapTheoremVisualLab() {
  const [mode, setMode] = useState<'CP' | 'AP'>('CP');
  const [partitioned, setPartitioned] = useState(false);
  const [node1Val, setNode1Val] = useState('v1 ($100)');
  const [node2Val, setNode2Val] = useState('v1 ($100)');
  const [node2Blocked, setNode2Blocked] = useState(false);
  const [version, setVersion] = useState(1);
  const [log, setLog] = useState('Network is healthy. Cut the network link to force a CAP Theorem trade-off!');

  const togglePartition = () => {
    const next = !partitioned;
    setPartitioned(next);
    if (!next) {
      // Healing reconciles state
      setNode2Val(node1Val);
      setNode2Blocked(false);
      setLog(`PARTITION HEALED: Nodes reconnected and reconciled to ${node1Val}.`);
    } else {
      setLog(
        `NETWORK PARTITION! Fiber link between US-East and EU-West is severed. Now try writing to Node 1 or reading from Node 2 in ${mode} mode.`
      );
    }
  };

  const writeNode1 = () => {
    const nextV = version + 1;
    const val = `v${nextV} ($${100 + nextV * 25})`;
    setVersion(nextV);

    if (!partitioned) {
      setNode1Val(val);
      setNode2Val(val);
      setNode2Blocked(false);
      setLog(`HEALTHY WRITE: Committed ${val} to both Node 1 and Node 2 synchronously.`);
      return;
    }

    if (mode === 'CP') {
      setNode2Blocked(true);
      setLog(
        `CP MODE (Consistency First): Cannot reach quorum across partition! Write rejected with 503 UNAVAILABLE so Node 1 and Node 2 NEVER diverge.`
      );
    } else {
      setNode1Val(val);
      setNode2Blocked(false);
      setLog(
        `AP MODE (Availability First): Node 1 accepted ${val} (200 OK), while isolated Node 2 still serves stale ${node2Val} — Split-Brain divergence!`
      );
    }
  };

  const readNode2 = () => {
    if (!partitioned) {
      setLog(`READ NODE 2: Returned fresh ${node2Val} (200 OK).`);
      return;
    }
    if (mode === 'CP') {
      setNode2Blocked(true);
      setLog('CP MODE READ REJECTED (503): Node 2 refuses reads because it cannot verify it has the latest committed value.');
    } else {
      const stale = node2Val !== node1Val;
      setLog(
        stale
          ? `AP MODE STALE READ (200 OK): Node 2 stayed available and returned ${node2Val}, even though Node 1 already wrote ${node1Val}!`
          : `AP MODE READ (200 OK): Node 2 returned ${node2Val}. Write on Node 1 first to observe divergence.`
      );
    }
  };

  const diverged = node1Val !== node2Val;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => {
              setMode('CP');
              setNode2Blocked(false);
              setLog('Switched to CP (Consistency + Partition Tolerance, e.g. Raft/Spanner/HBase).');
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              mode === 'CP' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            CP (Consistent)
          </button>
          <button
            onClick={() => {
              setMode('AP');
              setNode2Blocked(false);
              setLog('Switched to AP (Availability + Partition Tolerance, e.g. Cassandra/DynamoDB).');
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              mode === 'AP' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            AP (Available)
          </button>
          <button
            onClick={togglePartition}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              partitioned
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700'
            }`}
          >
            {partitioned ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            {partitioned ? 'Heal Partition' : 'Cut Network Cable'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={writeNode1}
            className="px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            Write to Node 1
          </button>
          <button
            onClick={readNode2}
            className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            Read from Node 2
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        <svg viewBox="0 0 740 245" className="w-full min-w-[580px] h-[225px]">
          {/* Sync Link */}
          <path
            d="M 270 122 L 470 122"
            fill="none"
            stroke={partitioned ? '#e11d48' : '#059669'}
            strokeWidth="3"
            strokeDasharray={partitioned ? '8 6' : undefined}
          />
          {partitioned ? (
            <g transform="translate(310, 96)">
              <rect width="120" height="52" rx="8" fill="#e11d48" />
              <text x="60" y="22" textAnchor="middle" className="fill-white text-[10.5px] font-mono font-bold">
                PARTITION
              </text>
              <text x="60" y="39" textAnchor="middle" className="fill-rose-100 text-[9.5px] font-mono">
                0% Packets Pass
              </text>
            </g>
          ) : (
            <text x="370" y="108" textAnchor="middle" className="fill-emerald-700 text-[10.5px] font-mono font-semibold">
              SYNC REPLICATION OK
            </text>
          )}

          {/* Node 1 */}
          <g transform="translate(40, 68)">
            <rect width="230" height="108" rx="12" fill="#0f172a" stroke="#2563eb" strokeWidth="2" />
            <text x="16" y="28" className="fill-white text-[12px] font-semibold">
              Node 1 (US-East)
            </text>
            <text x="214" y="28" textAnchor="end" className="fill-sky-300 text-[10px] font-mono font-semibold">
              MODE: {mode}
            </text>
            <text x="16" y="58" className="fill-emerald-400 text-[12px] font-mono font-bold">
              Data: {node1Val}
            </text>
            <text x="16" y="84" className="fill-slate-400 text-[10px] font-mono">
              {partitioned && mode === 'CP' ? 'STATUS: WRITE BLOCKED (NO QUORUM)' : 'STATUS: ACCEPTING TRAFFIC'}
            </text>
          </g>

          {/* Node 2 */}
          <g transform="translate(470, 68)">
            <rect
              width="230"
              height="108"
              rx="12"
              fill={node2Blocked ? '#fff1f2' : diverged ? '#fffbeb' : '#ffffff'}
              stroke={node2Blocked ? '#e11d48' : diverged ? '#f59e0b' : '#cbd5e1'}
              strokeWidth="2"
            />
            <text x="16" y="28" className="fill-slate-900 text-[12px] font-semibold">
              Node 2 (EU-West)
            </text>
            <text
              x="214"
              y="28"
              textAnchor="end"
              className={`text-[10px] font-mono font-bold ${
                node2Blocked ? 'fill-rose-600' : diverged ? 'fill-amber-700' : 'fill-emerald-700'
              }`}
            >
              {node2Blocked ? '503 BLOCKED' : diverged ? 'STALE / DIVERGED' : 'IN SYNC'}
            </text>
            <text x="16" y="58" className="fill-slate-800 text-[12px] font-mono font-bold">
              Data: {node2Val}
            </text>
            <text x="16" y="84" className="fill-slate-500 text-[10px] font-mono">
              {node2Blocked
                ? 'Sacrificed Availability for C'
                : diverged
                  ? 'Sacrificed Consistency for A'
                  : 'Both C & A satisfied'}
            </text>
          </g>
        </svg>
      </div>

      <div
        className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
          node2Blocked
            ? 'bg-rose-50 border-rose-200 text-rose-800'
            : diverged
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        {diverged || node2Blocked ? (
          <AlertTriangle className="w-4 h-4 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        )}
        <span>{log}</span>
      </div>
    </div>
  );
}

// ============================================================================
// HLD 08: DATABASE INDEXING — B-TREE VS FULL TABLE SCAN
// ============================================================================
export function DbIndexingVisualLab() {
  const [indexed, setIndexed] = useState(true);
  const [runCount, setRunCount] = useState(0);
  const [lastOp, setLastOp] = useState<'read' | 'write' | null>(null);

  const runQuery = () => {
    setLastOp('read');
    setRunCount((c) => c + 1);
  };

  const runInsert = () => {
    setLastOp('write');
    setRunCount((c) => c + 1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setIndexed(true);
              setLastOp(null);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              indexed ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            With B-Tree Index (O(log N))
          </button>
          <button
            onClick={() => {
              setIndexed(false);
              setLastOp(null);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              !indexed ? 'bg-rose-700 text-white border-rose-700' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            No Index — Full Table Scan (O(N))
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={runQuery}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            SELECT WHERE id = 524,810
          </button>
          <button
            onClick={runInsert}
            className="px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
          >
            INSERT Row (Write Cost)
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        {indexed ? (
          <svg viewBox="0 0 740 265" className="w-full min-w-[580px] h-[245px]">
            {/* Tree Edges */}
            <path d="M 370 64 L 220 112" fill="none" stroke="#cbd5e1" strokeWidth="2" />
            <path d="M 370 64 L 370 112" fill="none" stroke="#059669" strokeWidth="2.8" />
            <path d="M 370 64 L 520 112" fill="none" stroke="#cbd5e1" strokeWidth="2" />
            <path d="M 370 156 L 370 194" fill="none" stroke="#059669" strokeWidth="2.8" />
            <path d="M 465 218 L 545 218" fill="none" stroke="#2563eb" strokeWidth="2.8" />

            {lastOp === 'read' && (
              <circle key={`idx-r-${runCount}`} r="6" fill="#059669">
                <animateMotion dur="0.75s" repeatCount="1" path="M 370 40 L 370 218 L 545 218" />
              </circle>
            )}
            {lastOp === 'write' && (
              <circle key={`idx-w-${runCount}`} r="6" fill="#d97706">
                <animateMotion dur="0.75s" repeatCount="1" path="M 545 218 L 370 218 L 370 40" />
              </circle>
            )}

            {/* Root */}
            <g transform="translate(275, 16)">
              <rect width="190" height="48" rx="8" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
              <text x="95" y="21" textAnchor="middle" className="fill-sky-300 text-[9.5px] font-mono">
                LEVEL 1: ROOT PAGE
              </text>
              <text x="95" y="38" textAnchor="middle" className="fill-white text-[11px] font-mono font-bold">
                [ 330k | 660k ]
              </text>
            </g>

            {/* Branches */}
            <g transform="translate(135, 112)">
              <rect width="145" height="44" rx="8" fill="#ffffff" stroke="#cbd5e1" />
              <text x="72" y="27" textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
                1 .. 330k (Skipped)
              </text>
            </g>
            <g transform="translate(295, 112)">
              <rect width="150" height="44" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
              <text x="75" y="20" textAnchor="middle" className="fill-emerald-800 text-[9.5px] font-mono font-bold">
                LEVEL 2: BRANCH
              </text>
              <text x="75" y="35" textAnchor="middle" className="fill-emerald-900 text-[10.5px] font-mono">
                [ 450k | 550k ]
              </text>
            </g>
            <g transform="translate(460, 112)">
              <rect width="145" height="44" rx="8" fill="#ffffff" stroke="#cbd5e1" />
              <text x="72" y="27" textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
                660k .. 1M (Skipped)
              </text>
            </g>

            {/* Leaf */}
            <g transform="translate(275, 194)">
              <rect width="190" height="52" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
              <text x="95" y="20" textAnchor="middle" className="fill-emerald-800 text-[9.5px] font-mono font-bold">
                LEVEL 3: LEAF PAGE
              </text>
              <text x="95" y="39" textAnchor="middle" className="fill-emerald-950 text-[10.5px] font-mono font-bold">
                id=524,810 → ptr#8842
              </text>
            </g>

            {/* Heap Row */}
            <g transform="translate(545, 194)">
              <rect width="175" height="52" rx="8" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
              <text x="87" y="21" textAnchor="middle" className="fill-blue-700 text-[10px] font-mono font-bold">
                TABLE HEAP ROW
              </text>
              <text x="87" y="39" textAnchor="middle" className="fill-slate-800 text-[10.5px] font-mono">
                3 Pages Read · 1.8ms
              </text>
            </g>
          </svg>
        ) : (
          <svg viewBox="0 0 740 265" className="w-full min-w-[580px] h-[245px]">
            <text x="370" y="32" textAnchor="middle" className="fill-rose-700 text-[12px] font-mono font-bold">
              SEQUENTIAL FULL TABLE SCAN — READING ALL 1,000,000 ROWS (~480 ms)
            </text>
            {Array.from({ length: 18 }).map((_, i) => {
              const col = i % 6;
              const row = Math.floor(i / 6);
              const isMatch = i === 14;
              return (
                <g key={i} transform={`translate(${45 + col * 110}, ${56 + row * 62})`}>
                  <rect
                    width="98"
                    height="46"
                    rx="7"
                    fill={isMatch ? '#ecfdf5' : lastOp === 'read' ? '#fff1f2' : '#ffffff'}
                    stroke={isMatch ? '#059669' : lastOp === 'read' ? '#fda4af' : '#cbd5e1'}
                    strokeWidth={isMatch ? 2.2 : 1.4}
                  />
                  <text
                    x="49"
                    y="20"
                    textAnchor="middle"
                    className={`text-[9.5px] font-mono ${isMatch ? 'fill-emerald-800 font-bold' : 'fill-slate-600'}`}
                  >
                    Page #{(i + 1) * 400}
                  </text>
                  <text
                    x="49"
                    y="36"
                    textAnchor="middle"
                    className={`text-[9px] font-mono ${isMatch ? 'fill-emerald-700 font-bold' : 'fill-rose-600'}`}
                  >
                    {isMatch ? 'MATCH 524,810' : lastOp === 'read' ? 'SCANNED' : 'DISK BLOCK'}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800">
        {lastOp === 'read'
          ? indexed
            ? 'B-TREE HIT (1.8ms): Traversed only 3 sorted disk pages out of 1,000,000 rows — 260× faster than a table scan!'
            : 'FULL TABLE SCAN (480ms): Without an index on user_id, Postgres had to load thousands of disk pages sequentially, pegging CPU/IO.'
          : lastOp === 'write'
            ? indexed
              ? 'INDEX WRITE TRADE-OFF: INSERT wrote the heap row AND had to update + rebalance the B-Tree index (+extra disk I/O & RAM). Don’t over-index write-heavy tables!'
              : 'FAST APPEND WRITE: Without secondary indexes, INSERT simply appends to the end of the table heap quickly.'
            : 'Click SELECT or INSERT above to observe the Read vs Write trade-off of B-Tree indexing.'}
      </div>
    </div>
  );
}

// ============================================================================
// HLD 09: CIRCUIT BREAKER & RETRY STORM PREVENTION
// ============================================================================
type BreakerState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export function CircuitBreakerVisualLab() {
  const [downstreamDown, setDownstreamDown] = useState(false);
  const [breaker, setBreaker] = useState<BreakerState>('CLOSED');
  const [consecutiveFails, setConsecutiveFails] = useState(0);
  const [fastFallbacks, setFastFallbacks] = useState(0);
  const [timeouts, setTimeouts] = useState(0);
  const [msg, setMsg] = useState('Breaker is CLOSED. Break the Payment Service and send 3 requests to watch it trip OPEN!');

  const sendReq = () => {
    if (breaker === 'OPEN') {
      setFastFallbacks((f) => f + 1);
      setMsg('CIRCUIT OPEN — FAIL FAST (2ms): Returned cached fallback immediately without waiting 5,000ms for dead Payment Service!');
      return;
    }

    if (breaker === 'HALF_OPEN') {
      if (downstreamDown) {
        setBreaker('OPEN');
        setTimeouts((t) => t + 1);
        setMsg('HALF-OPEN PROBE FAILED: Payment Service is still dead → tripped immediately back to OPEN!');
      } else {
        setBreaker('CLOSED');
        setConsecutiveFails(0);
        setMsg('HALF-OPEN PROBE SUCCEEDED (200 OK): Payment Service recovered → Circuit Breaker reset to CLOSED!');
      }
      return;
    }

    // CLOSED state
    if (downstreamDown) {
      const nextFails = consecutiveFails + 1;
      setConsecutiveFails(nextFails);
      setTimeouts((t) => t + 1);
      if (nextFails >= 3) {
        setBreaker('OPEN');
        setMsg('FAILURE THRESHOLD HIT (3/3): Circuit Breaker TRIPPED TO OPEN! Future calls fail-fast in 2ms to prevent thread pool exhaustion.');
      } else {
        setMsg(`TIMEOUT (${nextFails}/3 failures): Request hung 5,000ms waiting on Payment Service.`);
      }
    } else {
      setConsecutiveFails(0);
      setMsg('200 OK (24ms): Request passed through CLOSED breaker to healthy Payment Service.');
    }
  };

  const enterHalfOpen = () => {
    if (breaker !== 'OPEN') return;
    setBreaker('HALF_OPEN');
    setMsg('COOLDOWN ELAPSED → HALF-OPEN: Breaker will allow 1 canary probe request through to test recovery.');
  };

  const reset = () => {
    setDownstreamDown(false);
    setBreaker('CLOSED');
    setConsecutiveFails(0);
    setFastFallbacks(0);
    setTimeouts(0);
    setMsg('Reset Circuit Breaker to healthy CLOSED state.');
  };

  const breakerColor =
    breaker === 'OPEN' ? '#e11d48' : breaker === 'HALF_OPEN' ? '#d97706' : '#059669';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setDownstreamDown((d) => !d)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              downstreamDown
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700'
            }`}
          >
            {downstreamDown ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
            {downstreamDown ? 'Revive Payment Service' : 'Break Payment Service'}
          </button>
          <button
            onClick={sendReq}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            Send API Request
          </button>
          <button
            onClick={enterHalfOpen}
            disabled={breaker !== 'OPEN'}
            className="px-3 py-1.5 text-xs font-semibold rounded-md border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 disabled:opacity-40 cursor-pointer"
          >
            Trigger Cooldown → Half-Open
          </button>
          <button
            onClick={reset}
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <span className="text-xs font-mono text-slate-600 tabular-nums">
          Timeouts: {timeouts} · Fast Fallbacks: {fastFallbacks}
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        <svg viewBox="0 0 740 240" className="w-full min-w-[580px] h-[220px]">
          <path d="M 162 120 L 265 120" fill="none" stroke="#334155" strokeWidth="2.4" />
          <path
            d="M 475 120 L 560 120"
            fill="none"
            stroke={breaker === 'OPEN' ? '#cbd5e1' : downstreamDown ? '#e11d48' : '#059669'}
            strokeWidth="2.6"
            strokeDasharray={breaker === 'OPEN' ? '6 6' : undefined}
          />
          {breaker === 'OPEN' && (
            <path d="M 370 175 L 370 218" fill="none" stroke="#2563eb" strokeWidth="2.4" strokeDasharray="4 4" />
          )}

          {/* Caller */}
          <g transform="translate(22, 80)">
            <rect width="140" height="80" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" />
            <text x="70" y="34" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
              Checkout API
            </text>
            <text x="70" y="54" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
              Thread Pool: Safe
            </text>
          </g>

          {/* Circuit Breaker */}
          <g transform="translate(265, 65)">
            <rect width="210" height="110" rx="12" fill="#0f172a" stroke={breakerColor} strokeWidth="2.6" />
            <text x="105" y="28" textAnchor="middle" className="fill-white text-[12px] font-semibold">
              Circuit Breaker
            </text>
            <text x="105" y="54" textAnchor="middle" fill={breakerColor} className="text-[14px] font-mono font-bold">
              STATE: {breaker}
            </text>
            <text x="105" y="78" textAnchor="middle" className="fill-slate-300 text-[10px] font-mono">
              Consecutive Fails: {consecutiveFails} / 3
            </text>
            <text x="105" y="96" textAnchor="middle" className="fill-sky-300 text-[9.5px] font-mono">
              {breaker === 'OPEN' ? 'SHORT-CIRCUITING (2ms FALLBACK)' : breaker === 'HALF_OPEN' ? 'TESTING 1 PROBE REQ' : 'PASSING TRAFFIC'}
            </text>
          </g>

          {breaker === 'OPEN' && (
            <text x="382" y="214" className="fill-blue-700 text-[10.5px] font-mono font-semibold">
              Fast Fallback Returned ({fastFallbacks}× saved)
            </text>
          )}

          {/* Downstream */}
          <g transform="translate(560, 80)">
            <rect
              width="160"
              height="80"
              rx="10"
              fill={downstreamDown ? '#fff1f2' : '#ffffff'}
              stroke={downstreamDown ? '#e11d48' : '#10b981'}
              strokeWidth="1.8"
            />
            <text x="80" y="32" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
              Payment Service
            </text>
            <text
              x="80"
              y="55"
              textAnchor="middle"
              className={`text-[10.5px] font-mono font-bold ${downstreamDown ? 'fill-rose-600' : 'fill-emerald-700'}`}
            >
              {downstreamDown ? 'TIMEOUT (5,000ms)' : 'HEALTHY (24ms)'}
            </text>
          </g>
        </svg>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800">
        {msg}
      </div>
    </div>
  );
}

// ============================================================================
// HLD 10: REAL-TIME PROTOCOLS — POLLING VS LONG POLLING VS SSE VS WEBSOCKETS
// ============================================================================
type ProtoMode = 'short-poll' | 'long-poll' | 'sse' | 'websocket';

export function RealtimeProtocolsVisualLab() {
  const [proto, setProto] = useState<ProtoMode>('short-poll');
  const [events, setEvents] = useState<Array<{ id: number; dir: 'c2s' | 's2c'; label: string; wasted?: boolean }>>([
    { id: 1, dir: 'c2s', label: 'GET /messages' },
    { id: 2, dir: 's2c', label: '204 No New Data (Wasted)', wasted: true },
  ]);

  const switchProto = (next: ProtoMode) => {
    setProto(next);
    if (next === 'short-poll') {
      setEvents([
        { id: 1, dir: 'c2s', label: 'GET /messages (every 2s)' },
        { id: 2, dir: 's2c', label: '204 Empty (Wasted)', wasted: true },
      ]);
    } else if (next === 'long-poll') {
      setEvents([{ id: 1, dir: 'c2s', label: 'GET /messages (Held open until event...)' }]);
    } else if (next === 'sse') {
      setEvents([{ id: 1, dir: 'c2s', label: 'GET /stream (Accept: text/event-stream)' }]);
    } else {
      setEvents([{ id: 1, dir: 'c2s', label: 'HTTP 101 Upgrade → Persistent Full-Duplex TCP' }]);
    }
  };

  const triggerServerEvent = () => {
    setEvents((prev) => {
      const nextId = prev.length + 1;
      if (proto === 'short-poll') {
        return [
          ...prev.slice(-4),
          { id: nextId, dir: 'c2s', label: 'GET /messages (Next poll tick)' },
          { id: nextId + 1, dir: 's2c', label: '200 OK: { msg: "Price $142" }' },
        ];
      }
      if (proto === 'long-poll') {
        return [
          ...prev.slice(-4),
          { id: nextId, dir: 's2c', label: '200 OK: { msg: "Price $142" } (Closes)' },
          { id: nextId + 1, dir: 'c2s', label: 'GET /messages (Immediately re-opens)' },
        ];
      }
      return [
        ...prev.slice(-5),
        {
          id: nextId,
          dir: 's2c',
          label: proto === 'sse' ? 'SSE Push: data: {"price": 142}' : 'WS Frame ← {"price": 142} (1ms)',
        },
      ];
    });
  };

  const tickIdle = () => {
    setEvents((prev) => {
      const nextId = prev.length + 1;
      if (proto === 'short-poll') {
        return [
          ...prev.slice(-4),
          { id: nextId, dir: 'c2s', label: 'GET /messages (Polling timer)' },
          { id: nextId + 1, dir: 's2c', label: '204 No Content (Wasted CPU/BW)', wasted: true },
        ];
      }
      return [
        ...prev.slice(-5),
        { id: nextId, dir: 's2c', label: 'Connection stays quiet — 0 wasted requests!' },
      ];
    });
  };

  const sendClientMsg = () => {
    setEvents((prev) => {
      const nextId = prev.length + 1;
      if (proto === 'websocket') {
        return [
          ...prev.slice(-5),
          { id: nextId, dir: 'c2s', label: 'WS Frame → {"chat": "Hello!"} (Same TCP socket)' },
        ];
      }
      return [
        ...prev.slice(-5),
        { id: nextId, dir: 'c2s', label: 'Separate HTTP POST /send (SSE/Polling are 1-way push)' },
      ];
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['short-poll', 'Short Polling'],
            ['long-poll', 'Long Polling'],
            ['sse', 'SSE (1-Way Stream)'],
            ['websocket', 'WebSockets (2-Way)'],
          ] as [ProtoMode, string][]).map(([id, label]) => (
            <button
              key={id}
              onClick={() => switchProto(id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                proto === id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={tickIdle}
            className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Wait 2s (No Event)
          </button>
          <button
            onClick={triggerServerEvent}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            <Radio className="w-3.5 h-3.5" />
            Server Emits Event
          </button>
          <button
            onClick={sendClientMsg}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
          >
            Client Sends Msg
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        <svg viewBox="0 0 740 270" className="w-full min-w-[580px] h-[245px]">
          {/* Vertical lifelines */}
          <line x1="120" y1="54" x2="120" y2="256" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 4" />
          <line x1="620" y1="54" x2="620" y2="256" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 4" />

          {/* Client / Server Header Boxes */}
          <rect x="45" y="14" width="150" height="40" rx="8" fill="#0f172a" />
          <text x="120" y="39" textAnchor="middle" className="fill-white text-[12px] font-semibold">
            Browser / Mobile
          </text>

          <rect x="545" y="14" width="150" height="40" rx="8" fill="#0f172a" />
          <text x="620" y="39" textAnchor="middle" className="fill-white text-[12px] font-semibold">
            Backend Server
          </text>

          {/* Persistent Pipe Highlight for SSE & WS */}
          {(proto === 'sse' || proto === 'websocket') && (
            <rect x="122" y="64" width="496" height="186" rx="8" fill="#ecfdf5" opacity="0.45" />
          )}

          {/* Sequence Messages */}
          {events.slice(-5).map((ev, idx) => {
            const y = 84 + idx * 34;
            const isC2S = ev.dir === 'c2s';
            const color = ev.wasted ? '#e11d48' : isC2S ? '#2563eb' : '#059669';
            return (
              <g key={ev.id}>
                <line
                  x1={isC2S ? 125 : 615}
                  y1={y}
                  x2={isC2S ? 610 : 130}
                  y2={y}
                  stroke={color}
                  strokeWidth="2.2"
                  strokeDasharray={ev.wasted ? '5 4' : undefined}
                />
                <polygon
                  points={
                    isC2S
                      ? `615,${y} 605,${y - 5} 605,${y + 5}`
                      : `125,${y} 135,${y - 5} 135,${y + 5}`
                  }
                  fill={color}
                />
                <rect x="215" y={y - 16} width="310" height="20" rx="4" fill="#ffffff" stroke="#e2e8f0" />
                <text
                  x="370"
                  y={y - 2}
                  textAnchor="middle"
                  className="text-[10px] font-mono font-medium"
                  fill={color}
                >
                  {ev.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// ============================================================================
// LLD 04: OBSERVER PATTERN (PUB-SUB NOTIFICATION BUS)
// ============================================================================
export function ObserverPatternVisualLab() {
  const [subs, setSubs] = useState([
    { id: 'email', name: 'EmailService', action: 'sendReceipt()', active: true, count: 0 },
    { id: 'inv', name: 'InventoryService', action: 'deductStock()', active: true, count: 0 },
    { id: 'analytics', name: 'AnalyticsTracker', action: 'trackRevenue()', active: true, count: 0 },
    { id: 'sms', name: 'SMSNotifier', action: 'sendOrderSMS()', active: false, count: 0 },
  ]);
  const [orderNum, setOrderNum] = useState(9041);
  const [pulseId, setPulseId] = useState(0);

  const toggleSub = (id: string) => {
    setSubs((prev) => prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s)));
  };

  const publishEvent = () => {
    setOrderNum((n) => n + 1);
    setPulseId((p) => p + 1);
    setSubs((prev) => prev.map((s) => (s.active ? { ...s, count: s.count + 1 } : s)));
  };

  const ys = [44, 108, 172, 236];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {subs.map((s) => (
            <button
              key={s.id}
              onClick={() => toggleSub(s.id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                s.active
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {s.active ? '✓ ' : '+ '}
              {s.name}
            </button>
          ))}
        </div>

        <button
          onClick={publishEvent}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          notifyObservers(Order #{orderNum + 1})
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        <svg viewBox="0 0 740 280" className="w-full min-w-[580px] h-[255px]">
          {subs.map((s, idx) => {
            const y = ys[idx];
            const pathD = `M 255 140 C 330 140, 360 ${y}, 465 ${y}`;
            return (
              <g key={s.id}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={s.active ? '#059669' : '#cbd5e1'}
                  strokeWidth={s.active ? 2.4 : 1.5}
                  strokeDasharray={s.active ? undefined : '5 5'}
                />
                {pulseId > 0 && s.active && (
                  <circle key={`obs-${pulseId}-${s.id}`} r="5.5" fill="#2563eb">
                    <animateMotion dur="0.55s" repeatCount="1" path={pathD} />
                  </circle>
                )}
                <g transform={`translate(465, ${y - 24})`}>
                  <rect
                    width="245"
                    height="48"
                    rx="8"
                    fill={s.active ? '#ffffff' : '#f8fafc'}
                    stroke={s.active ? '#10b981' : '#cbd5e1'}
                    strokeWidth={s.active ? 1.8 : 1.2}
                  />
                  <text
                    x="14"
                    y="20"
                    className={`text-[11px] font-mono font-semibold ${
                      s.active ? 'fill-slate-900' : 'fill-slate-400'
                    }`}
                  >
                    {s.name}
                  </text>
                  <text
                    x="232"
                    y="20"
                    textAnchor="end"
                    className={`text-[9.5px] font-mono font-bold ${
                      s.active ? 'fill-emerald-700' : 'fill-slate-400'
                    }`}
                  >
                    {s.active ? `SUBSCRIBED (${s.count})` : 'DETACHED'}
                  </text>
                  <text x="14" y="37" className="fill-slate-500 text-[9.5px] font-mono">
                    update(evt) → {s.action}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Subject / Publisher */}
          <g transform="translate(24, 84)">
            <rect width="231" height="112" rx="12" fill="#0f172a" stroke="#2563eb" strokeWidth="2" />
            <text x="16" y="28" className="fill-sky-300 text-[10px] font-mono">
              «Subject / Publisher»
            </text>
            <text x="16" y="48" className="fill-white text-[13px] font-semibold font-mono">
              OrderService
            </text>
            <text x="16" y="72" className="fill-slate-300 text-[10px] font-mono">
              observers: OrderObserver[]
            </text>
            <text x="16" y="94" className="fill-emerald-400 text-[10px] font-mono">
              Last Event: Order #{orderNum}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

// ============================================================================
// LLD 05: FACTORY & BUILDER PATTERNS
// ============================================================================
export function FactoryBuilderVisualLab() {
  const [sub, setSub] = useState<'factory' | 'builder'>('factory');
  const [channel, setChannel] = useState<'EMAIL' | 'SMS' | 'PUSH'>('EMAIL');
  const [builtOpts, setBuiltOpts] = useState({ auth: true, timeout: true, retries: false, gzip: false });
  const [pulse, setPulse] = useState(0);

  const toggleOpt = (k: keyof typeof builtOpts) => {
    setBuiltOpts((prev) => ({ ...prev, [k]: !prev[k] }));
    setPulse((p) => p + 1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSub('factory')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              sub === 'factory' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Factory Pattern
          </button>
          <button
            onClick={() => setSub('builder')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              sub === 'builder' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Builder Pattern
          </button>
        </div>

        {sub === 'factory' ? (
          <div className="flex items-center gap-1.5">
            {(['EMAIL', 'SMS', 'PUSH'] as const).map((ch) => (
              <button
                key={ch}
                onClick={() => {
                  setChannel(ch);
                  setPulse((p) => p + 1);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                  channel === ch ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                create(&quot;{ch}&quot;)
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['auth', '.withBearerAuth()'],
                ['timeout', '.withTimeout(5s)'],
                ['retries', '.withRetry(3)'],
                ['gzip', '.withGzip()'],
              ] as [keyof typeof builtOpts, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                onClick={() => toggleOpt(k)}
                className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded-md border cursor-pointer ${
                  builtOpts[k]
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        {sub === 'factory' ? (
          <svg viewBox="0 0 740 245" className="w-full min-w-[580px] h-[225px]">
            <path d="M 185 122 L 265 122" fill="none" stroke="#2563eb" strokeWidth="2.4" />
            {(['EMAIL', 'SMS', 'PUSH'] as const).map((ch, idx) => {
              const y = 48 + idx * 74;
              const active = channel === ch;
              const p = `M 445 122 C 490 122, 495 ${y}, 540 ${y}`;
              return (
                <g key={ch}>
                  <path d={p} fill="none" stroke={active ? '#059669' : '#cbd5e1'} strokeWidth={active ? 2.8 : 1.5} />
                  {active && (
                    <circle key={`fac-${pulse}`} r="5.5" fill="#059669">
                      <animateMotion dur="0.5s" repeatCount="1" path={p} />
                    </circle>
                  )}
                  <g transform={`translate(540, ${y - 24})`}>
                    <rect
                      width="178"
                      height="48"
                      rx="8"
                      fill={active ? '#ecfdf5' : '#ffffff'}
                      stroke={active ? '#10b981' : '#cbd5e1'}
                      strokeWidth={active ? 2 : 1.4}
                    />
                    <text x="14" y="21" className="fill-slate-900 text-[11px] font-mono font-semibold">
                      {ch === 'EMAIL' ? 'EmailNotifier' : ch === 'SMS' ? 'TwilioSmsNotifier' : 'FcmPushNotifier'}
                    </text>
                    <text x="14" y="38" className="fill-slate-500 text-[9.5px] font-mono">
                      implements INotifier
                    </text>
                  </g>
                </g>
              );
            })}

            <g transform="translate(22, 82)">
              <rect width="163" height="80" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" />
              <text x="14" y="28" className="fill-slate-900 text-[12px] font-semibold">
                AlertController
              </text>
              <text x="14" y="48" className="fill-slate-500 text-[10px] font-mono">
                Knows ONLY INotifier
              </text>
              <text x="14" y="66" className="fill-blue-700 text-[10px] font-mono">
                zero &quot;new&quot; calls!
              </text>
            </g>

            <g transform="translate(265, 76)">
              <rect width="180" height="92" rx="10" fill="#0f172a" stroke="#2563eb" strokeWidth="2" />
              <text x="90" y="26" textAnchor="middle" className="fill-sky-300 text-[9.5px] font-mono">
                «Factory»
              </text>
              <text x="90" y="46" textAnchor="middle" className="fill-white text-[12px] font-semibold font-mono">
                NotifierFactory
              </text>
              <text x="90" y="72" textAnchor="middle" className="fill-emerald-400 text-[10.5px] font-mono">
                create(&quot;{channel}&quot;)
              </text>
            </g>
          </svg>
        ) : (
          <svg viewBox="0 0 740 245" className="w-full min-w-[580px] h-[225px]">
            <path d="M 390 122 L 465 122" fill="none" stroke="#059669" strokeWidth="2.6" />
            <g transform="translate(24, 34)">
              <rect width="366" height="176" rx="12" fill="#0f172a" stroke="#1e293b" strokeWidth="1.6" />
              <text x="18" y="28" className="fill-sky-300 text-[10px] font-mono">
                Fluent Builder Chain (Readable &amp; Self-Documenting)
              </text>
              <text x="18" y="56" className="fill-white text-[11px] font-mono">
                const client = new HttpClientBuilder(&quot;/api&quot;)
              </text>
              <text x="28" y="80" className={`text-[11px] font-mono ${builtOpts.auth ? 'fill-emerald-400' : 'fill-slate-600'}`}>
                {builtOpts.auth ? '.withBearerAuth(token)' : '// auth skipped'}
              </text>
              <text x="28" y="102" className={`text-[11px] font-mono ${builtOpts.timeout ? 'fill-emerald-400' : 'fill-slate-600'}`}>
                {builtOpts.timeout ? '.withTimeout(5000)' : '// default timeout'}
              </text>
              <text x="28" y="124" className={`text-[11px] font-mono ${builtOpts.retries ? 'fill-emerald-400' : 'fill-slate-600'}`}>
                {builtOpts.retries ? '.withRetry(3)' : '// retries disabled'}
              </text>
              <text x="28" y="146" className={`text-[11px] font-mono ${builtOpts.gzip ? 'fill-emerald-400' : 'fill-slate-600'}`}>
                {builtOpts.gzip ? '.withGzip(true)' : '// uncompressed'}
              </text>
              <text x="28" y="168" className="fill-amber-300 text-[11px] font-mono font-bold">
                .build();
              </text>
            </g>

            <g transform="translate(465, 48)">
              <rect width="250" height="148" rx="12" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
              <text x="16" y="28" className="fill-slate-900 text-[12px] font-semibold font-mono">
                Immutable HttpClient
              </text>
              <text x="16" y="54" className="fill-slate-700 text-[10.5px] font-mono">
                auth: {builtOpts.auth ? 'Bearer JWT' : 'None'}
              </text>
              <text x="16" y="76" className="fill-slate-700 text-[10.5px] font-mono">
                timeoutMs: {builtOpts.timeout ? '5000' : '30000 (default)'}
              </text>
              <text x="16" y="98" className="fill-slate-700 text-[10.5px] font-mono">
                retries: {builtOpts.retries ? '3 (exp backoff)' : '0'}
              </text>
              <text x="16" y="120" className="fill-slate-700 text-[10.5px] font-mono">
                compression: {builtOpts.gzip ? 'gzip' : 'none'}
              </text>
            </g>
          </svg>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// LLD 06: LRU CACHE INTERNALS (HASHMAP + DOUBLY LINKED LIST)
// ============================================================================
interface LruEntry {
  key: string;
  val: string;
}

export function LruCacheVisualLab() {
  const CAP = 4;
  const [list, setList] = useState<LruEntry[]>([
    { key: 'D', val: '40' },
    { key: 'C', val: '30' },
    { key: 'B', val: '20' },
    { key: 'A', val: '10' },
  ]);
  const [highlightKey, setHighlightKey] = useState<string | null>(null);
  const [evictedKey, setEvictedKey] = useState<string | null>(null);
  const [msg, setMsg] = useState('HEAD (left) = Most Recently Used · TAIL (right) = Next to Evict. Try GET(A) or PUT(E)!');

  const handleGet = (key: string) => {
    const idx = list.findIndex((x) => x.key === key);
    if (idx === -1) {
      setHighlightKey(null);
      setEvictedKey(null);
      setMsg(`GET(${key}) → CACHE MISS (-1). Key not found in HashMap in O(1).`);
      return;
    }
    const item = list[idx];
    const next = [item, ...list.filter((x) => x.key !== key)];
    setList(next);
    setHighlightKey(key);
    setEvictedKey(null);
    setMsg(`GET(${key}) → HIT (${item.val}) in O(1)! HashMap jumped straight to node ${key} and promoted it to HEAD (MRU).`);
  };

  const handlePut = (key: string, val: string) => {
    const existing = list.find((x) => x.key === key);
    if (existing) {
      const next = [{ key, val }, ...list.filter((x) => x.key !== key)];
      setList(next);
      setHighlightKey(key);
      setEvictedKey(null);
      setMsg(`PUT(${key}, ${val}): Updated existing node via HashMap pointer and moved ${key} to HEAD.`);
      return;
    }

    if (list.length >= CAP) {
      const lru = list[list.length - 1];
      const next = [{ key, val }, ...list.slice(0, CAP - 1)];
      setList(next);
      setHighlightKey(key);
      setEvictedKey(lru.key);
      setMsg(
        `PUT(${key}, ${val}) — CACHE FULL! Evicted TAIL node "${lru.key}" (LRU) from Doubly Linked List + HashMap in O(1), then inserted "${key}" at HEAD.`
      );
    } else {
      setList([{ key, val }, ...list]);
      setHighlightKey(key);
      setEvictedKey(null);
      setMsg(`PUT(${key}, ${val}): Inserted at HEAD in O(1).`);
    }
  };

  const reset = () => {
    setList([
      { key: 'D', val: '40' },
      { key: 'C', val: '30' },
      { key: 'B', val: '20' },
      { key: 'A', val: '10' },
    ]);
    setHighlightKey(null);
    setEvictedKey(null);
    setMsg('Reset LRU Cache (Capacity = 4).');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {['A', 'B', 'C', 'D'].map((k) => (
            <button
              key={k}
              onClick={() => handleGet(k)}
              className="px-2.5 py-1.5 text-xs font-mono font-semibold rounded-md border border-slate-200 bg-white text-slate-800 hover:bg-blue-50 hover:border-blue-300 cursor-pointer"
            >
              GET({k})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handlePut('E', '50')}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-mono font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            PUT(E, 50)
          </button>
          <button
            onClick={() => handlePut('F', '60')}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-mono font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            PUT(F, 60)
          </button>
          <button
            onClick={reset}
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        <svg viewBox="0 0 740 250" className="w-full min-w-[600px] h-[230px]">
          {/* HashMap Table */}
          <g transform="translate(20, 26)">
            <rect width="175" height="196" rx="10" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
            <text x="14" y="24" className="fill-sky-300 text-[10px] font-mono font-bold">
              HashMap (O(1) Lookup)
            </text>
            {list.map((entry, idx) => (
              <g key={entry.key} transform={`translate(12, ${38 + idx * 36})`}>
                <rect
                  width="151"
                  height="28"
                  rx="6"
                  fill={highlightKey === entry.key ? '#1d4ed8' : '#1e293b'}
                />
                <text x="12" y="18" className="fill-white text-[10.5px] font-mono">
                  &quot;{entry.key}&quot; → *Node({entry.key})
                </text>
              </g>
            ))}
          </g>

          {/* Doubly Linked List Header */}
          <text x="235" y="44" className="fill-emerald-700 text-[10.5px] font-mono font-bold">
            HEAD (Most Recently Used)
          </text>
          <text x="710" y="44" textAnchor="end" className="fill-rose-600 text-[10.5px] font-mono font-bold">
            TAIL (Evict Next)
          </text>

          {/* Doubly Linked List Nodes */}
          {list.map((entry, idx) => {
            const x = 235 + idx * 124;
            const isHead = idx === 0;
            const isTail = idx === list.length - 1;
            const isHl = highlightKey === entry.key;
            return (
              <g key={entry.key}>
                {idx < list.length - 1 && (
                  <g>
                    <line x1={x + 100} y1="115" x2={x + 122} y2="115" stroke="#64748b" strokeWidth="2" />
                    <line x1={x + 100} y1="129" x2={x + 122} y2="129" stroke="#94a3b8" strokeWidth="2" />
                  </g>
                )}
                <g transform={`translate(${x}, 78)`}>
                  <rect
                    width="100"
                    height="88"
                    rx="10"
                    fill={isHl ? '#eff6ff' : '#ffffff'}
                    stroke={isHl ? '#2563eb' : isTail ? '#f43f5e' : isHead ? '#10b981' : '#cbd5e1'}
                    strokeWidth={isHl || isHead || isTail ? 2.2 : 1.5}
                  />
                  <text x="50" y="24" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                    {isHead ? 'MRU' : isTail ? 'LRU' : `POS ${idx + 1}`}
                  </text>
                  <text x="50" y="50" textAnchor="middle" className="fill-slate-900 text-[16px] font-mono font-bold">
                    {entry.key}
                  </text>
                  <text x="50" y="72" textAnchor="middle" className="fill-blue-700 text-[10px] font-mono">
                    val: {entry.val}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Evicted indicator */}
          {evictedKey && (
            <g transform="translate(530, 190)">
              <rect width="185" height="32" rx="6" fill="#fff1f2" stroke="#fda4af" />
              <text x="92" y="20" textAnchor="middle" className="fill-rose-700 text-[10.5px] font-mono font-bold">
                EVICTED TAIL: Key &quot;{evictedKey}&quot;
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800">
        {msg}
      </div>
    </div>
  );
}
