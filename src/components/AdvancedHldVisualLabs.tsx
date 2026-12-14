import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Database,
  Key,
  Layers,
  Lock,
  Play,
  Plus,
  RotateCcw,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';

// ============================================================================
// HLD 11: SQL VS NOSQL & DATA MODELING
// ============================================================================
type WorkloadId = 'bank' | 'feed' | 'catalog' | 'social';

const WORKLOADS: Record<
  WorkloadId,
  {
    label: string;
    query: string;
    best: 'sql' | 'doc' | 'wide' | 'graph';
    engines: Record<'sql' | 'doc' | 'wide' | 'graph', { status: 'IDEAL' | 'OK' | 'POOR'; ms: string; note: string }>;
  }
> = {
  bank: {
    label: 'Bank Transfer (ACID)',
    query: 'BEGIN; DEBIT A -$50; CREDIT B +$50; COMMIT;',
    best: 'sql',
    engines: {
      sql: { status: 'IDEAL', ms: '6 ms', note: 'Strict ACID + Foreign Keys + Serializable isolation' },
      doc: { status: 'OK', ms: '18 ms', note: 'Multi-doc transactions slower across shards' },
      wide: { status: 'POOR', ms: 'N/A', note: 'Eventual consistency — no multi-row ACID JOINs' },
      graph: { status: 'POOR', ms: '24 ms', note: 'Overkill for tabular double-entry ledgers' },
    },
  },
  feed: {
    label: 'Chat / IoT (100k Writes/s)',
    query: 'INSERT INTO messages (chat_id, ts, body) VALUES (...)',
    best: 'wide',
    engines: {
      sql: { status: 'POOR', ms: '240 ms', note: 'Single primary B-Tree write lock saturates' },
      doc: { status: 'OK', ms: '42 ms', note: 'Sharded cluster works but higher RAM overhead' },
      wide: { status: 'IDEAL', ms: '3 ms', note: 'LSM-Tree append-only writes scale linearly across nodes' },
      graph: { status: 'POOR', ms: '190 ms', note: 'Not built for massive append-only time-series' },
    },
  },
  catalog: {
    label: 'E-Commerce Catalog',
    query: 'GET /products/sku-99 (Shoes have size, Laptops have RAM/CPU)',
    best: 'doc',
    engines: {
      sql: { status: 'OK', ms: '22 ms', note: 'Needs sparse columns, EAV tables, or JSONB' },
      doc: { status: 'IDEAL', ms: '4 ms', note: 'Flexible nested JSON documents match varying attributes' },
      wide: { status: 'OK', ms: '14 ms', note: 'Rigid partition-key access patterns only' },
      graph: { status: 'POOR', ms: '35 ms', note: 'Document hierarchies don’t need graph traversal' },
    },
  },
  social: {
    label: 'LinkedIn 3rd-Degree Graph',
    query: 'MATCH (me)-[:KNOWS*1..3]->(friend) RETURN friend',
    best: 'graph',
    engines: {
      sql: { status: 'POOR', ms: '890 ms', note: '3× self-JOIN explodes exponentially on millions of edges' },
      doc: { status: 'POOR', ms: '620 ms', note: 'Multiple recursive $lookup hops stall' },
      wide: { status: 'POOR', ms: '450 ms', note: 'Requires precomputed adjacency fan-out tables' },
      graph: { status: 'IDEAL', ms: '5 ms', note: 'Index-free adjacency follows direct memory pointers' },
    },
  },
};

export function SqlVsNosqlVisualLab() {
  const [workload, setWorkload] = useState<WorkloadId>('bank');
  const w = WORKLOADS[workload];

  const cards: Array<{ id: 'sql' | 'doc' | 'wide' | 'graph'; name: string; ex: string; x: number; y: number }> = [
    { id: 'sql', name: 'Relational SQL', ex: 'PostgreSQL / MySQL', x: 24, y: 84 },
    { id: 'doc', name: 'Document NoSQL', ex: 'MongoDB / Firestore', x: 382, y: 84 },
    { id: 'wide', name: 'Wide-Column LSM', ex: 'Cassandra / ScyllaDB', x: 24, y: 184 },
    { id: 'graph', name: 'Graph DB', ex: 'Neo4j / Neptune', x: 382, y: 184 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-3">
        {(Object.keys(WORKLOADS) as WorkloadId[]).map((id) => (
          <button
            key={id}
            onClick={() => setWorkload(id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              workload === id
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {WORKLOADS[id].label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        <svg viewBox="0 0 740 280" className="w-full min-w-[600px] h-[255px]">
          {/* Active Query Banner */}
          <rect x="24" y="14" width="692" height="50" rx="10" fill="#0f172a" />
          <text x="42" y="34" className="fill-sky-300 text-[10px] font-mono">
            WORKLOAD QUERY:
          </text>
          <text x="155" y="34" className="fill-white text-[11px] font-mono font-semibold">
            {w.query}
          </text>
          <text x="42" y="53" className="fill-emerald-400 text-[10px] font-mono">
            Best Fit Highlighted in Emerald — Compare latency &amp; schema fit across all 4 database families
          </text>

          {cards.map((c) => {
            const res = w.engines[c.id];
            const isIdeal = res.status === 'IDEAL';
            const isPoor = res.status === 'POOR';
            return (
              <g key={c.id} transform={`translate(${c.x}, ${c.y})`}>
                <rect
                  width="334"
                  height="84"
                  rx="10"
                  fill={isIdeal ? '#ecfdf5' : isPoor ? '#fff1f2' : '#ffffff'}
                  stroke={isIdeal ? '#059669' : isPoor ? '#fda4af' : '#cbd5e1'}
                  strokeWidth={isIdeal ? 2.4 : 1.5}
                />
                <text x="14" y="24" className="fill-slate-900 text-[12px] font-semibold">
                  {c.name}
                </text>
                <text x="14" y="40" className="fill-slate-500 text-[10px] font-mono">
                  {c.ex}
                </text>
                <text
                  x="320"
                  y="24"
                  textAnchor="end"
                  className={`text-[10.5px] font-mono font-bold ${
                    isIdeal ? 'fill-emerald-700' : isPoor ? 'fill-rose-600' : 'fill-amber-700'
                  }`}
                >
                  {res.status} · {res.ms}
                </text>
                <text x="14" y="64" className="fill-slate-700 text-[10px] font-sans">
                  {res.note}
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
// HLD 12: DISTRIBUTED TRANSACTIONS — 2PC VS SAGA & OUTBOX PATTERN
// ============================================================================
export function SagaOutboxVisualLab() {
  const [pattern, setPattern] = useState<'2pc' | 'saga'>('saga');
  const [failInventory, setFailInventory] = useState(true);
  const [step, setStep] = useState(0); // 0..4

  const advance = () => setStep((s) => (s >= 4 ? 0 : s + 1));
  const reset = () => setStep(0);

  const orderState =
    step === 0
      ? 'IDLE'
      : pattern === '2pc'
        ? step <= 2
          ? 'LOCKED (PREPARED)'
          : failInventory
            ? 'ABORTED (HELD LOCKS)'
            : 'COMMITTED'
        : step === 1
          ? 'PENDING'
          : step <= 3
            ? 'ORDER CREATED'
            : failInventory
              ? 'COMPENSATED: CANCELLED'
              : 'CONFIRMED';

  const payState =
    step < 2
      ? 'IDLE'
      : pattern === '2pc'
        ? step === 2
          ? 'ROW LOCKED (WAITING)'
          : failInventory
            ? 'ROLLED BACK'
            : 'COMMITTED'
        : step <= 3
          ? 'CHARGED $49'
          : failInventory
            ? 'COMPENSATED: REFUNDED'
            : 'SETTLED $49';

  const invState =
    step < 3
      ? 'IDLE'
      : failInventory
        ? 'FAIL: OUT OF STOCK!'
        : pattern === '2pc'
          ? step === 3
            ? 'PREPARED'
            : 'COMMITTED'
          : 'RESERVED SKU';

  const statusMsg = (() => {
    if (step === 0) {
      return pattern === 'saga'
        ? 'Saga Pattern: Each service commits its own local DB transaction + Outbox event — zero cross-service locks!'
        : '2-Phase Commit (2PC): Coordinator holds distributed locks across all 3 databases until everyone votes YES.';
    }
    if (step === 1) return 'STEP 1: Order Service creates Order #501.';
    if (step === 2)
      return pattern === '2pc'
        ? 'STEP 2 (2PC LOCK): Payment Service locks customer row and waits for Coordinator PREPARE vote — throughput blocked!'
        : 'STEP 2 (SAGA): Payment Service commits $49 charge locally and publishes PaymentSucceeded via Outbox → Kafka.';
    if (step === 3)
      return failInventory
        ? 'STEP 3 — FAILURE! Inventory Service sees stock = 0 and rejects the reservation!'
        : 'STEP 3: Inventory Service reserves stock successfully!';
    return failInventory
      ? pattern === '2pc'
        ? 'STEP 4 (2PC ABORT): Coordinator broadcasts ROLLBACK after holding blocking locks across all 3 DBs.'
        : 'STEP 4 (SAGA ROLLBACK): Inventory emits OutOfStock → Payment runs compensating refundPayment() → Order runs cancelOrder(). Eventually consistent, zero global locks!'
      : 'STEP 4 — SUCCESS! All 3 microservices finalized cleanly.';
  })();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => {
              setPattern('saga');
              setStep(0);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              pattern === 'saga' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Saga + Outbox (Async)
          </button>
          <button
            onClick={() => {
              setPattern('2pc');
              setStep(0);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              pattern === '2pc' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            2-Phase Commit (2PC Locks)
          </button>
          <button
            onClick={() => {
              setFailInventory((f) => !f);
              setStep(0);
            }}
            className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              failInventory ? 'bg-rose-50 text-rose-700 border-rose-300' : 'bg-emerald-50 text-emerald-800 border-emerald-300'
            }`}
          >
            Inventory Failure: {failInventory ? 'ON (Test Rollback)' : 'OFF (Happy Path)'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={advance}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            {step >= 4 ? 'Restart' : `Step (${step}/4)`}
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
        <svg viewBox="0 0 740 230" className="w-full min-w-[580px] h-[210px]">
          {/* Forward arrows */}
          <path d="M 218 98 L 270 98" fill="none" stroke="#2563eb" strokeWidth="2.4" />
          <path d="M 468 98 L 520 98" fill="none" stroke="#2563eb" strokeWidth="2.4" />

          {/* Compensating reverse arrow on Saga Step 4 failure */}
          {pattern === 'saga' && failInventory && step === 4 && (
            <>
              <path
                d="M 615 155 C 520 205, 220 205, 120 155"
                fill="none"
                stroke="#d97706"
                strokeWidth="2.8"
                strokeDasharray="6 4"
              />
              <text x="370" y="210" textAnchor="middle" className="fill-amber-700 text-[10.5px] font-mono font-bold">
                ← COMPENSATING EVENTS: refundPayment() → cancelOrder()
              </text>
            </>
          )}

          {/* 3 Microservice Boxes */}
          {[
            { name: '1. Order Service', st: orderState, x: 20, active: step >= 1 },
            { name: '2. Payment Service', st: payState, x: 270, active: step >= 2 },
            { name: '3. Inventory Service', st: invState, x: 520, active: step >= 3 },
          ].map((svc) => {
            const isFail = svc.st.includes('FAIL') || svc.st.includes('ABORT');
            const isComp = svc.st.includes('COMPENSATED') || svc.st.includes('LOCKED');
            return (
              <g key={svc.name} transform={`translate(${svc.x}, 48)`}>
                <rect
                  width="198"
                  height="102"
                  rx="10"
                  fill={isFail ? '#fff1f2' : isComp ? '#fffbeb' : svc.active ? '#ffffff' : '#f8fafc'}
                  stroke={isFail ? '#e11d48' : isComp ? '#f59e0b' : svc.active ? '#2563eb' : '#cbd5e1'}
                  strokeWidth={svc.active ? 2.2 : 1.4}
                />
                <text x="14" y="28" className="fill-slate-900 text-[12px] font-semibold">
                  {svc.name}
                </text>
                <text x="14" y="52" className="fill-slate-500 text-[9.5px] font-mono">
                  {pattern === 'saga' ? 'Local DB + Outbox Table' : 'XA 2PC Lock Participant'}
                </text>
                <text
                  x="14"
                  y="82"
                  className={`text-[10px] font-mono font-bold ${
                    isFail ? 'fill-rose-600' : isComp ? 'fill-amber-700' : 'fill-emerald-700'
                  }`}
                >
                  {svc.st}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800">
        {statusMsg}
      </div>
    </div>
  );
}

// ============================================================================
// HLD 13: API GATEWAY & AUTH (STATELESS JWT VS STATEFUL SESSIONS)
// ============================================================================
export function ApiGatewayAuthVisualLab() {
  const [authMode, setAuthMode] = useState<'jwt' | 'session'>('jwt');
  const [revoked, setRevoked] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string }>({
    ok: true,
    text: 'Send a valid request, tampered token, or revoke a user to compare Stateless JWT vs Stateful Session Cookies!',
  });
  const [animSeq, setAnimSeq] = useState(0);

  const sendValid = () => {
    setAnimSeq((n) => n + 1);
    if (revoked) {
      if (authMode === 'session') {
        setResult({
          ok: true,
          text: 'SESSION REVOKED (401 BLOCKED): Gateway checked Redis Session Store → session deleted → instant logout works!',
        });
      } else {
        setResult({
          ok: false,
          text: 'JWT REVOCATION TRAP (200 ALLOWED!): Stateless JWT signature is STILL cryptographically valid until exp (15 min) — stolen token stayed active unless you add a Redis denylist!',
        });
      }
      return;
    }

    setResult({
      ok: true,
      text:
        authMode === 'jwt'
          ? 'STATELESS JWT VERIFIED (0.2ms): API Gateway verified HMAC/RSA signature locally in CPU — ZERO Redis/DB calls needed!'
          : 'STATEFUL SESSION VERIFIED (2.5ms): API Gateway looked up session_id in Redis before routing to Orders Service.',
    });
  };

  const sendTampered = () => {
    setAnimSeq((n) => n + 1);
    setResult({
      ok: true,
      text: '401 UNAUTHORIZED AT GATEWAY: Modified payload {"role":"admin"} failed signature check — downstream microservices never even saw the request!',
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => {
              setAuthMode('jwt');
              setRevoked(false);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              authMode === 'jwt' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Stateless JWT
          </button>
          <button
            onClick={() => {
              setAuthMode('session');
              setRevoked(false);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              authMode === 'session' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Stateful Session (Redis)
          </button>
          <button
            onClick={() => setRevoked((r) => !r)}
            className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              revoked ? 'bg-rose-50 text-rose-700 border-rose-300' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Force Logout / Ban User: {revoked ? 'ACTIVE' : 'OFF'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={sendValid}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            <Key className="w-3.5 h-3.5" />
            Send API Call
          </button>
          <button
            onClick={sendTampered}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
          >
            Tamper Role → Admin
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        <svg viewBox="0 0 740 245" className="w-full min-w-[580px] h-[225px]">
          <path d="M 150 115 L 250 115" fill="none" stroke="#2563eb" strokeWidth="2.4" />
          <path d="M 455 95 L 555 62" fill="none" stroke="#059669" strokeWidth="2.2" />
          <path d="M 455 135 L 555 168" fill="none" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 4" />
          {authMode === 'session' && (
            <path d="M 352 162 L 352 192" fill="none" stroke="#d97706" strokeWidth="2.4" strokeDasharray="4 3" />
          )}

          {animSeq > 0 && (
            <circle key={`gw-${animSeq}`} r="5.5" fill="#2563eb">
              <animateMotion dur="0.55s" repeatCount="1" path="M 150 115 L 455 115" />
            </circle>
          )}

          {/* Client */}
          <g transform="translate(18, 76)">
            <rect width="132" height="78" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" />
            <text x="66" y="30" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
              Web / Mobile
            </text>
            <text x="66" y="52" textAnchor="middle" className="fill-blue-700 text-[9.5px] font-mono">
              {authMode === 'jwt' ? 'Bearer eyJhbG...' : 'Cookie: sid=9f2a'}
            </text>
          </g>

          {/* API Gateway */}
          <g transform="translate(250, 62)">
            <rect width="205" height="100" rx="12" fill="#0f172a" stroke="#2563eb" strokeWidth="2" />
            <text x="102" y="26" textAnchor="middle" className="fill-white text-[12px] font-semibold">
              API Gateway (Edge)
            </text>
            <text x="102" y="48" textAnchor="middle" className="fill-sky-300 text-[10px] font-mono">
              TLS + Rate Limit + Auth
            </text>
            <text x="102" y="72" textAnchor="middle" className="fill-emerald-400 text-[10px] font-mono">
              {authMode === 'jwt' ? 'Verify RSA PubKey (0.2ms)' : 'Lookup sid in Redis (2.5ms)'}
            </text>
          </g>

          {/* Redis Session Store */}
          <g transform="translate(250, 192)">
            <rect
              width="205"
              height="42"
              rx="8"
              fill={authMode === 'session' ? '#fffbeb' : '#f1f5f9'}
              stroke={authMode === 'session' ? '#f59e0b' : '#cbd5e1'}
            />
            <text
              x="102"
              y="25"
              textAnchor="middle"
              className={`text-[10px] font-mono font-semibold ${
                authMode === 'session' ? 'fill-amber-900' : 'fill-slate-400'
              }`}
            >
              {authMode === 'session'
                ? revoked
                  ? 'Redis: sid=9f2a DELETED'
                  : 'Redis Session Store: ACTIVE'
                : 'Redis Not Queried (Stateless)'}
            </text>
          </g>

          {/* Services */}
          <g transform="translate(555, 34)">
            <rect width="165" height="58" rx="8" fill="#ffffff" stroke="#10b981" strokeWidth="1.6" />
            <text x="82" y="25" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-semibold">
              Orders Service
            </text>
            <text x="82" y="44" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">
              /api/orders/*
            </text>
          </g>
          <g transform="translate(555, 138)">
            <rect width="165" height="58" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="82" y="25" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-semibold">
              Billing Service
            </text>
            <text x="82" y="44" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">
              /api/billing/*
            </text>
          </g>
        </svg>
      </div>

      <div
        className={`rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
          result.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}
      >
        {result.text}
      </div>
    </div>
  );
}

// ============================================================================
// HLD 14: IDEMPOTENCY KEYS & EXACTLY-ONCE PAYMENTS
// ============================================================================
export function IdempotencyVisualLab() {
  const [enabled, setEnabled] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [chargedTotal, setChargedTotal] = useState(0);
  const [storedKey, setStoredKey] = useState(false);
  const [msg, setMsg] = useState('Click "Send / Retry $50 Payment" 3 times to simulate a flaky mobile timeout!');

  const sendPayment = () => {
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);

    if (!enabled) {
      const nextTotal = chargedTotal + 50;
      setChargedTotal(nextTotal);
      setMsg(
        nextAttempt === 1
          ? 'Attempt #1: Server charged $50, but 4G dropped before the response reached the phone!'
          : `DOUBLE CHARGE BUG! Attempt #${nextAttempt} had no Idempotency-Key — customer has now been charged $${nextTotal} for ONE $50 order!`
      );
    } else {
      if (!storedKey) {
        setStoredKey(true);
        setChargedTotal(50);
        setMsg('Attempt #1 (Key: pay_9x72): Charged $50 ONCE and saved receipt in Idempotency Store. 4G response dropped.');
      } else {
        setMsg(
          `SAFE RETRY #${nextAttempt} (Key: pay_9x72): Server found existing key in Idempotency Store → returned cached receipt WITHOUT charging card again! Total remains $50.`
        );
      }
    }
  };

  const reset = () => {
    setAttempts(0);
    setChargedTotal(0);
    setStoredKey(false);
    setMsg('Reset payment simulation.');
  };

  const isDoubleCharged = chargedTotal > 50;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setEnabled(false);
              reset();
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              !enabled ? 'bg-rose-700 text-white border-rose-700' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Idempotency-Key: OFF (Bug)
          </button>
          <button
            onClick={() => {
              setEnabled(true);
              reset();
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              enabled ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Idempotency-Key: ON (Stripe Pattern)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={sendPayment}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            {attempts === 0 ? 'POST /charge ($50)' : `Retry POST /charge (#${attempts + 1})`}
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
        <svg viewBox="0 0 740 220" className="w-full min-w-[580px] h-[200px]">
          <path d="M 185 110 L 275 110" fill="none" stroke="#2563eb" strokeWidth="2.4" />
          <path d="M 485 110 L 555 110" fill="none" stroke={isDoubleCharged ? '#e11d48' : '#059669'} strokeWidth="2.4" />

          <g transform="translate(20, 62)">
            <rect width="165" height="96" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" />
            <text x="14" y="28" className="fill-slate-900 text-[12px] font-semibold">
              Checkout App
            </text>
            <text x="14" y="50" className="fill-slate-500 text-[10px] font-mono">
              Attempts Sent: {attempts}
            </text>
            <text x="14" y="72" className="fill-blue-700 text-[9.5px] font-mono">
              {enabled ? 'Header: Key=pay_9x72' : 'Header: (none)'}
            </text>
          </g>

          <g transform="translate(275, 54)">
            <rect width="210" height="112" rx="12" fill="#0f172a" stroke={enabled ? '#10b981' : '#e11d48'} strokeWidth="2" />
            <text x="105" y="28" textAnchor="middle" className="fill-white text-[12px] font-semibold">
              Payment API + Store
            </text>
            <text x="105" y="54" textAnchor="middle" className="fill-sky-300 text-[10px] font-mono">
              {enabled ? 'UNIQUE(idempotency_key)' : 'NO DEDUP CHECK'}
            </text>
            <text x="105" y="82" textAnchor="middle" className="fill-emerald-400 text-[10px] font-mono">
              {storedKey ? 'CACHED: pay_9x72 → OK' : 'Store: Empty'}
            </text>
          </g>

          <g transform="translate(555, 62)">
            <rect
              width="165"
              height="96"
              rx="10"
              fill={isDoubleCharged ? '#fff1f2' : '#ffffff'}
              stroke={isDoubleCharged ? '#e11d48' : '#10b981'}
              strokeWidth="2"
            />
            <text x="82" y="28" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
              Customer Card
            </text>
            <text
              x="82"
              y="58"
              textAnchor="middle"
              className={`text-[18px] font-mono font-bold ${isDoubleCharged ? 'fill-rose-600' : 'fill-emerald-700'}`}
            >
              ${chargedTotal}
            </text>
            <text x="82" y="80" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">
              {isDoubleCharged ? 'OVERCHARGED!' : chargedTotal === 50 ? 'EXACTLY ONCE' : 'NOT CHARGED'}
            </text>
          </g>
        </svg>
      </div>

      <div
        className={`rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
          isDoubleCharged ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        {msg}
      </div>
    </div>
  );
}

// ============================================================================
// HLD 15: CONSENSUS & LEADER ELECTION (RAFT QUORUM)
// ============================================================================
export function RaftConsensusVisualLab() {
  const [term, setTerm] = useState(1);
  const [leaderId, setLeaderId] = useState<number | null>(1);
  const [deadNodes, setDeadNodes] = useState<number[]>([]);
  const [log, setLog] = useState('Term 1: Node 1 is Leader sending heartbeats. Kill Node 1 to trigger a live Raft election!');

  const aliveCount = 5 - deadNodes.length;
  const hasQuorum = aliveCount >= 3;

  const toggleNodeCrash = (id: number) => {
    const isDead = deadNodes.includes(id);
    const nextDead = isDead ? deadNodes.filter((n) => n !== id) : [...deadNodes, id];
    const nextAlive = [1, 2, 3, 4, 5].filter((n) => !nextDead.includes(n));
    setDeadNodes(nextDead);

    if (nextAlive.length < 3) {
      setLeaderId(null);
      setLog(
        `QUORUM LOST (${nextAlive.length}/5 alive, need 3): Cluster stops accepting writes to prevent Split-Brain! Revive a node to recover.`
      );
      return;
    }

    if (leaderId === id || leaderId === null) {
      const newLeader = nextAlive[0];
      const nextTerm = term + 1;
      setTerm(nextTerm);
      setLeaderId(newLeader);
      setLog(
        `ELECTION COMPLETE (Term ${nextTerm}): Node ${newLeader} won ${nextAlive.length}/5 majority votes and became the new Raft Leader!`
      );
    } else {
      setLog(
        isDead
          ? `Node ${id} recovered and rejoined Term ${term} as Follower (syncing WAL from Leader Node ${leaderId}).`
          : `Follower Node ${id} crashed, but quorum holds (${nextAlive.length}/5 >= 3) — Leader Node ${leaderId} keeps serving writes!`
      );
    }
  };

  const reset = () => {
    setTerm(1);
    setLeaderId(1);
    setDeadNodes([]);
    setLog('Reset 5-node Raft cluster to Term 1.');
  };

  const positions = [
    { id: 1, x: 370, y: 46 },
    { id: 2, x: 560, y: 112 },
    { id: 3, x: 495, y: 218 },
    { id: 4, x: 245, y: 218 },
    { id: 5, x: 180, y: 112 },
  ];

  const leaderPos = positions.find((p) => p.id === leaderId);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((id) => {
            const dead = deadNodes.includes(id);
            return (
              <button
                key={id}
                onClick={() => toggleNodeCrash(id)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                  dead
                    ? 'bg-rose-50 text-rose-700 border-rose-300'
                    : leaderId === id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {dead ? `Revive N${id}` : leaderId === id ? `Kill Leader N${id}` : `Kill N${id}`}
              </button>
            );
          })}
          <button
            onClick={reset}
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <span className="text-xs font-mono text-slate-600 tabular-nums">
          Term {term} · Alive: {aliveCount}/5 · Quorum: {hasQuorum ? 'OK (>=3)' : 'LOST'}
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        <svg viewBox="0 0 740 265" className="w-full min-w-[580px] h-[245px]">
          {/* Heartbeat lines from leader to alive followers */}
          {leaderPos &&
            positions
              .filter((p) => p.id !== leaderId && !deadNodes.includes(p.id))
              .map((p) => (
                <line
                  key={p.id}
                  x1={leaderPos.x}
                  y1={leaderPos.y}
                  x2={p.x}
                  y2={p.y}
                  stroke="#059669"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
              ))}

          {/* Center Quorum Readout */}
          <text x="370" y="138" textAnchor="middle" className="fill-slate-800 text-[11px] font-mono font-bold">
            {hasQuorum ? `QUORUM OK (${aliveCount}/5)` : `NO QUORUM (${aliveCount}/5)`}
          </text>
          <text x="370" y="155" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">
            Majority = ⌊N/2⌋ + 1 = 3
          </text>

          {positions.map((p) => {
            const dead = deadNodes.includes(p.id);
            const isLeader = leaderId === p.id;
            return (
              <g
                key={p.id}
                transform={`translate(${p.x - 56}, ${p.y - 28})`}
                onClick={() => toggleNodeCrash(p.id)}
                className="cursor-pointer"
              >
                <rect
                  width="112"
                  height="56"
                  rx="10"
                  fill={dead ? '#fff1f2' : isLeader ? '#0f172a' : '#ffffff'}
                  stroke={dead ? '#e11d48' : isLeader ? '#2563eb' : '#10b981'}
                  strokeWidth={isLeader ? 2.4 : 1.6}
                />
                <text
                  x="56"
                  y="23"
                  textAnchor="middle"
                  className={`text-[11.5px] font-mono font-bold ${
                    dead ? 'fill-rose-700' : isLeader ? 'fill-white' : 'fill-slate-900'
                  }`}
                >
                  Node {p.id}
                </text>
                <text
                  x="56"
                  y="41"
                  textAnchor="middle"
                  className={`text-[9.5px] font-mono font-semibold ${
                    dead ? 'fill-rose-600' : isLeader ? 'fill-emerald-400' : 'fill-slate-500'
                  }`}
                >
                  {dead ? 'CRASHED' : isLeader ? 'LEADER' : 'FOLLOWER'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div
        className={`rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
          hasQuorum ? 'bg-white border-slate-200 text-slate-800' : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}
      >
        {log}
      </div>
    </div>
  );
}

// ============================================================================
// HLD 16: DISTRIBUTED IDs (SNOWFLAKE 64-BIT) & BLOOM FILTERS
// ============================================================================
export function SnowflakeBloomVisualLab() {
  const [sub, setSub] = useState<'snowflake' | 'bloom'>('snowflake');
  // Snowflake state
  const [machineId, setMachineId] = useState(14);
  const [seq, setSeq] = useState(0);
  const [tsOffset, setTsOffset] = useState(418920312);

  // Bloom Filter state (12-bit array)
  const [bits, setBits] = useState<number[]>([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0]);
  const [inserted, setInserted] = useState<string[]>(['alice']);
  const [bloomMsg, setBloomMsg] = useState('Bit array initialized with "alice". Insert more keys or test a missing key (0 DB hits)!');

  const hashIndices = (key: string): number[] => {
    const map: Record<string, number[]> = {
      alice: [1, 4, 7],
      bob: [2, 7, 10],
      charlie: [0, 4, 11],
      ghost: [3, 6, 9], // Definite NO
      false_pos: [1, 2, 4], // Bits 1,2,4 all set after alice+bob -> False Positive!
    };
    return map[key] ?? [0, 5, 8];
  };

  const insertBloom = (key: string) => {
    const idxs = hashIndices(key);
    setBits((prev) => prev.map((b, i) => (idxs.includes(i) ? 1 : b)));
    if (!inserted.includes(key)) setInserted((prev) => [...prev, key]);
    setBloomMsg(`INSERT "${key}": Set bits [${idxs.join(', ')}] = 1 via 3 independent hash functions.`);
  };

  const checkBloom = (key: string) => {
    const idxs = hashIndices(key);
    const allOne = idxs.every((i) => bits[i] === 1);
    if (!allOne) {
      setBloomMsg(
        `QUERY "${key}" → DEFINITELY NOT IN DB (0% false negatives)! Bit(s) at [${idxs.join(', ')}] contain a 0 → blocked before touching disk!`
      );
    } else if (inserted.includes(key)) {
      setBloomMsg(`QUERY "${key}" → PROBABLY EXISTS (True Positive). Bits [${idxs.join(', ')}] are all 1 → proceed to check DB.`);
    } else {
      setBloomMsg(
        `QUERY "${key}" → FALSE POSITIVE! "${key}" was NEVER inserted, but bits [${idxs.join(', ')}] were already set by other keys — DB check returns null safely.`
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSub('snowflake')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              sub === 'snowflake' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Snowflake 64-Bit ID
          </button>
          <button
            onClick={() => setSub('bloom')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              sub === 'bloom' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Bloom Filter (Cache Shield)
          </button>
        </div>

        {sub === 'snowflake' ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSeq((s) => (s + 1) % 4096)}
              className="px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              Generate in Same ms (+seq)
            </button>
            <button
              onClick={() => {
                setTsOffset((t) => t + 1);
                setSeq(0);
              }}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-slate-900 text-white cursor-pointer"
            >
              Advance +1 ms
            </button>
            <button
              onClick={() => setMachineId((m) => (m === 14 ? 42 : 14))}
              className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 cursor-pointer"
            >
              Switch Node #{machineId}
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => insertBloom('bob')}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white cursor-pointer"
            >
              + Insert &quot;bob&quot;
            </button>
            <button
              onClick={() => checkBloom('ghost')}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-emerald-600 text-white cursor-pointer"
            >
              Check &quot;ghost&quot; (No)
            </button>
            <button
              onClick={() => checkBloom('false_pos')}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-amber-600 text-white cursor-pointer"
            >
              Test False Positive
            </button>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        {sub === 'snowflake' ? (
          <svg viewBox="0 0 740 205" className="w-full min-w-[580px] h-[185px]">
            <text x="24" y="30" className="fill-slate-800 text-[12px] font-semibold">
              64-Bit K-Sortable Unique ID (Zero Central Coordinator — 4,096 IDs/ms per Node)
            </text>
            {/* 4 Bit Segments */}
            <g transform="translate(24, 52)">
              <rect width="46" height="72" rx="8" fill="#e2e8f0" stroke="#94a3b8" />
              <text x="23" y="28" textAnchor="middle" className="fill-slate-700 text-[10px] font-mono font-bold">1b</text>
              <text x="23" y="50" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">0</text>
            </g>
            <g transform="translate(78, 52)">
              <rect width="320" height="72" rx="8" fill="#0f172a" stroke="#2563eb" strokeWidth="2" />
              <text x="160" y="26" textAnchor="middle" className="fill-sky-300 text-[10px] font-mono font-bold">
                41 Bits: Millisecond Timestamp
              </text>
              <text x="160" y="52" textAnchor="middle" className="fill-white text-[13px] font-mono font-bold">
                ts = {tsOffset} ms (69 yrs)
              </text>
            </g>
            <g transform="translate(406, 52)">
              <rect width="145" height="72" rx="8" fill="#eff6ff" stroke="#3b82f6" strokeWidth="1.8" />
              <text x="72" y="26" textAnchor="middle" className="fill-blue-700 text-[10px] font-mono font-bold">
                10 Bits: Node ID
              </text>
              <text x="72" y="52" textAnchor="middle" className="fill-slate-900 text-[13px] font-mono font-bold">
                node = {machineId}
              </text>
            </g>
            <g transform="translate(559, 52)">
              <rect width="157" height="72" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.8" />
              <text x="78" y="26" textAnchor="middle" className="fill-emerald-700 text-[10px] font-mono font-bold">
                12 Bits: Sequence
              </text>
              <text x="78" y="52" textAnchor="middle" className="fill-emerald-950 text-[13px] font-mono font-bold">
                seq = #{seq}
              </text>
            </g>

            <text x="24" y="164" className="fill-slate-700 text-[11px] font-mono">
              Generated 64-bit Decimal ID: <tspan className="fill-blue-700 font-bold">{(BigInt(tsOffset) << 22n | BigInt(machineId) << 12n | BigInt(seq)).toString()}</tspan>
            </text>
          </svg>
        ) : (
          <svg viewBox="0 0 740 195" className="w-full min-w-[580px] h-[180px]">
            <text x="24" y="28" className="fill-slate-800 text-[12px] font-semibold">
              12-Bit Bloom Filter Array (Inserted: {inserted.join(', ')})
            </text>
            {bits.map((b, i) => (
              <g key={i} transform={`translate(${24 + i * 58}, 54)`}>
                <rect
                  width="50"
                  height="64"
                  rx="8"
                  fill={b === 1 ? '#0f172a' : '#ffffff'}
                  stroke={b === 1 ? '#2563eb' : '#cbd5e1'}
                  strokeWidth="1.8"
                />
                <text x="25" y="22" textAnchor="middle" className="fill-slate-400 text-[9.5px] font-mono">
                  idx {i}
                </text>
                <text
                  x="25"
                  y="48"
                  textAnchor="middle"
                  className={`text-[16px] font-mono font-bold ${b === 1 ? 'fill-emerald-400' : 'fill-slate-300'}`}
                >
                  {b}
                </text>
              </g>
            ))}
            <text x="24" y="156" className="fill-slate-600 text-[11px] font-mono">
              Memory: ~10 bits per key (10M keys ≈ 12 MB RAM!) · Blocks Cache Penetration attacks
            </text>
          </svg>
        )}
      </div>

      {sub === 'bloom' && (
        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800">
          {bloomMsg}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// HLD 17: MICROSERVICES, SERVICE DISCOVERY & GRPC VS REST
// ============================================================================
export function MicroservicesGrpcVisualLab() {
  const [arch, setArch] = useState<'monolith' | 'micro'>('micro');
  const [protocol, setProtocol] = useState<'rest' | 'grpc'>('grpc');
  const [calls, setCalls] = useState(0);

  const latency = arch === 'monolith' ? '0.02 ms (In-Memory)' : protocol === 'grpc' ? '2.4 ms (HTTP/2 Binary)' : '8.6 ms (JSON Parse)';
  const payload = arch === 'monolith' ? 'Direct Pointer (0B)' : protocol === 'grpc' ? '42 bytes (Protobuf)' : '184 bytes (REST JSON)';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setArch('monolith')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              arch === 'monolith' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Modular Monolith
          </button>
          <button
            onClick={() => setArch('micro')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              arch === 'micro' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Microservices + Discovery
          </button>
          {arch === 'micro' && (
            <>
              <button
                onClick={() => setProtocol('rest')}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                  protocol === 'rest' ? 'bg-amber-50 text-amber-900 border-amber-300' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                REST JSON (184B)
              </button>
              <button
                onClick={() => setProtocol('grpc')}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                  protocol === 'grpc' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                gRPC Protobuf (42B)
              </button>
            </>
          )}
        </div>

        <button
          onClick={() => setCalls((c) => c + 1)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          Invoke getUserProfile()
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        {arch === 'monolith' ? (
          <svg viewBox="0 0 740 215" className="w-full min-w-[580px] h-[195px]">
            <rect x="40" y="24" width="660" height="168" rx="14" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            <text x="64" y="52" className="fill-slate-900 text-[13px] font-bold">
              Single Deployable Process (Modular Monolith)
            </text>
            <g transform="translate(76, 74)">
              <rect width="210" height="86" rx="10" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.6" />
              <text x="105" y="34" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
                Orders Module
              </text>
              <text x="105" y="56" textAnchor="middle" className="fill-blue-700 text-[10px] font-mono">
                userModule.getProfile()
              </text>
            </g>
            <path d="M 286 117 L 454 117" fill="none" stroke="#059669" strokeWidth="3" />
            <text x="370" y="106" textAnchor="middle" className="fill-emerald-700 text-[10px] font-mono font-bold">
              In-Memory Call (0.02ms)
            </text>
            {calls > 0 && (
              <circle key={`m-${calls}`} r="5.5" fill="#059669">
                <animateMotion dur="0.35s" repeatCount="1" path="M 286 117 L 454 117" />
              </circle>
            )}
            <g transform="translate(454, 74)">
              <rect width="210" height="86" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.6" />
              <text x="105" y="34" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
                Users Module
              </text>
              <text x="105" y="56" textAnchor="middle" className="fill-emerald-700 text-[10px] font-mono">
                Shared Memory · 0 Network Hops
              </text>
            </g>
          </svg>
        ) : (
          <svg viewBox="0 0 740 215" className="w-full min-w-[580px] h-[195px]">
            {/* Discovery lookup */}
            <path d="M 135 110 L 135 50 L 265 50" fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 4" />
            {/* RPC call */}
            <path d="M 235 142 L 505 142" fill="none" stroke={protocol === 'grpc' ? '#059669' : '#d97706'} strokeWidth="2.8" />
            {calls > 0 && (
              <circle key={`rpc-${calls}`} r="6" fill={protocol === 'grpc' ? '#059669' : '#d97706'}>
                <animateMotion dur={protocol === 'grpc' ? '0.45s' : '0.85s'} repeatCount="1" path="M 235 142 L 505 142" />
              </circle>
            )}

            <g transform="translate(265, 18)">
              <rect width="210" height="58" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="105" y="24" textAnchor="middle" className="fill-slate-900 text-[11px] font-semibold">
                Service Discovery (K8s DNS / Consul)
              </text>
              <text x="105" y="43" textAnchor="middle" className="fill-blue-700 text-[9.5px] font-mono">
                users-svc → 10.0.4.18:50051
              </text>
            </g>

            <g transform="translate(28, 102)">
              <rect width="207" height="82" rx="10" fill="#0f172a" stroke="#2563eb" strokeWidth="1.8" />
              <text x="103" y="30" textAnchor="middle" className="fill-white text-[12px] font-semibold">
                Orders Pod
              </text>
              <text x="103" y="54" textAnchor="middle" className="fill-sky-300 text-[10px] font-mono">
                Independent Deploy &amp; Scale
              </text>
            </g>

            <text x="370" y="130" textAnchor="middle" className="fill-slate-800 text-[10.5px] font-mono font-bold">
              {payload} · {latency}
            </text>

            <g transform="translate(505, 102)">
              <rect width="207" height="82" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="1.8" />
              <text x="103" y="30" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
                Users Pod (×8 Replicas)
              </text>
              <text x="103" y="54" textAnchor="middle" className="fill-emerald-700 text-[10px] font-mono">
                {protocol === 'grpc' ? 'gRPC HTTP/2 Stream' : 'REST HTTP/1.1 JSON'}
              </text>
            </g>
          </svg>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 flex flex-wrap justify-between gap-2">
        <span>
          {arch === 'monolith'
            ? 'Start with a Modular Monolith when team < 25 engineers: zero network serialization or distributed debugging overhead.'
            : protocol === 'grpc'
              ? 'gRPC uses compact binary Protobuf + HTTP/2 multiplexing — 4× smaller payloads & strong typed contracts between internal microservices.'
              : 'REST JSON is human-readable and browser-native — best for public external APIs, heavier for chatty internal hops.'}
        </span>
        <span className="font-mono text-slate-500">{latency}</span>
      </div>
    </div>
  );
}

// ============================================================================
// HLD 18: VERTICAL VS HORIZONTAL SCALING & OBJECT STORAGE (S3)
// ============================================================================
export function ScalingStorageVisualLab() {
  const [strategy, setStrategy] = useState<'vertical' | 'horizontal'>('vertical');
  const [rps, setRps] = useState(10000);

  const verticalLimit = 40000;
  const verticalOverloaded = strategy === 'vertical' && rps > verticalLimit;
  const replicasNeeded = Math.max(1, Math.ceil(rps / 15000));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setStrategy('vertical')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              strategy === 'vertical' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Vertical Scale-Up (1 Giant Box)
          </button>
          <button
            onClick={() => setStrategy('horizontal')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
              strategy === 'horizontal' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Horizontal Scale-Out (Stateless + S3)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setRps((r) => Math.min(160000, r * 2))}
            disabled={rps >= 160000}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Double Traffic (×2)
          </button>
          <button
            onClick={() => setRps(10000)}
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
            title="Reset Traffic"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 blueprint-grid p-4 overflow-x-auto">
        {strategy === 'vertical' ? (
          <svg viewBox="0 0 740 215" className="w-full min-w-[580px] h-[195px]">
            <path d="M 165 108 L 280 108" fill="none" stroke={verticalOverloaded ? '#e11d48' : '#2563eb'} strokeWidth="2.8" />
            <g transform="translate(22, 68)">
              <rect width="143" height="80" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" />
              <text x="71" y="32" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
                Incoming Load
              </text>
              <text x="71" y="56" textAnchor="middle" className="fill-blue-700 text-[13px] font-mono font-bold">
                {(rps / 1000).toFixed(0)}k RPS
              </text>
            </g>
            <g transform="translate(280, 32)">
              <rect
                width="420"
                height="152"
                rx="14"
                fill={verticalOverloaded ? '#fff1f2' : '#0f172a'}
                stroke={verticalOverloaded ? '#e11d48' : '#2563eb'}
                strokeWidth="2.4"
              />
              <text
                x="22"
                y="34"
                className={`text-[13px] font-bold ${verticalOverloaded ? 'fill-rose-800' : 'fill-white'}`}
              >
                Single Giant Machine (Local Disk + Local Sessions)
              </text>
              <text
                x="22"
                y="62"
                className={`text-[11px] font-mono ${verticalOverloaded ? 'fill-rose-700 font-bold' : 'fill-sky-300'}`}
              >
                Hardware Max Ceiling: 40k RPS · Current: {(rps / 1000).toFixed(0)}k RPS
              </text>
              <rect x="22" y="84" width="376" height="16" rx="8" fill={verticalOverloaded ? '#fecdd3' : '#1e293b'} />
              <rect
                x="22"
                y="84"
                width={Math.min(376, (376 * rps) / verticalLimit)}
                height="16"
                rx="8"
                fill={verticalOverloaded ? '#e11d48' : '#10b981'}
              />
              <text
                x="22"
                y="128"
                className={`text-[10.5px] font-mono ${verticalOverloaded ? 'fill-rose-700 font-bold' : 'fill-amber-300'}`}
              >
                {verticalOverloaded
                  ? 'HARD WALL HIT! Cannot buy a bigger CPU + Single Point of Failure (SPOF)!'
                  : 'WARNING: 1 machine = Single Point of Failure + downtime during upgrades.'}
              </text>
            </g>
          </svg>
        ) : (
          <svg viewBox="0 0 740 215" className="w-full min-w-[580px] h-[195px]">
            <g transform="translate(20, 68)">
              <rect width="125" height="80" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" />
              <text x="62" y="32" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-semibold">
                Load Balancer
              </text>
              <text x="62" y="54" textAnchor="middle" className="fill-blue-700 text-[12px] font-mono font-bold">
                {(rps / 1000).toFixed(0)}k RPS
              </text>
            </g>
            <path d="M 145 108 L 210 108" fill="none" stroke="#059669" strokeWidth="2.4" />
            <path d="M 480 108 L 535 108" fill="none" stroke="#2563eb" strokeWidth="2.2" />

            {/* Auto-Scaled Stateless Fleet */}
            <g transform="translate(210, 26)">
              <rect width="270" height="164" rx="12" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.8" />
              <text x="14" y="24" className="fill-emerald-950 text-[11px] font-bold">
                Stateless Auto-Scale Group ({replicasNeeded} Nodes)
              </text>
              {Array.from({ length: Math.min(12, replicasNeeded) }).map((_, i) => {
                const col = i % 4;
                const row = Math.floor(i / 4);
                return (
                  <g key={i} transform={`translate(${14 + col * 62}, ${38 + row * 40})`}>
                    <rect width="54" height="32" rx="6" fill="#0f172a" />
                    <text x="27" y="20" textAnchor="middle" className="fill-emerald-400 text-[9.5px] font-mono font-bold">
                      Pod {i + 1}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* External Shared State (Redis + S3) */}
            <g transform="translate(535, 34)">
              <rect width="185" height="66" rx="10" fill="#ffffff" stroke="#2563eb" strokeWidth="1.6" />
              <text x="14" y="25" className="fill-slate-900 text-[11px] font-semibold">
                Shared Session / DB
              </text>
              <text x="14" y="46" className="fill-slate-500 text-[9.5px] font-mono">
                Externalized State
              </text>
            </g>
            <g transform="translate(535, 114)">
              <rect width="185" height="66" rx="10" fill="#ffffff" stroke="#059669" strokeWidth="1.6" />
              <text x="14" y="25" className="fill-slate-900 text-[11px] font-semibold">
                Object Storage (S3)
              </text>
              <text x="14" y="46" className="fill-emerald-700 text-[9.5px] font-mono">
                11 Nines Durability · ∞ Scale
              </text>
            </g>
          </svg>
        )}
      </div>
    </div>
  );
}
