import React, { useState } from 'react';
import {
  ArrowRight,
  Cpu,
  Database,
  Layers,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';

// ============================================================================
// HLD 24: RAG PIPELINE & VECTOR SEARCH (HNSW vs BRUTE FORCE + HYBRID RERANK)
// ============================================================================
export const RagVectorSearchVisualLab: React.FC = () => {
  const [indexMode, setIndexMode] = useState<'flat' | 'hnsw'>('hnsw');
  const [hybridSearch, setHybridSearch] = useState(true);
  const [rerankerOn, setRerankerOn] = useState(true);
  const [topK, setTopK] = useState<number>(5);
  const [lastRun, setLastRun] = useState<{
    query: string;
    embedMs: number;
    searchMs: number;
    rerankMs: number;
    llmMs: number;
    recallPct: number;
    hallucinationRisk: 'Low' | 'Medium' | 'High';
  } | null>(null);

  const corpusSize = '10M Chunks (1536-dim)';

  const runRagQuery = (queryType: 'exact-sku' | 'conceptual') => {
    const embedMs = 18;
    const searchMs = indexMode === 'flat' ? 680 : hybridSearch ? 24 : 14;
    const rerankMs = rerankerOn ? 42 + topK * 4 : 0;
    const llmMs = 420 + topK * 28;

    let recall = indexMode === 'flat' ? 99 : 95;
    if (queryType === 'exact-sku' && !hybridSearch) {
      recall -= 26; // Pure dense embeddings struggle on exact part numbers / error codes
    }
    if (rerankerOn) {
      recall = Math.min(99, recall + 3);
    }
    if (topK <= 2) {
      recall -= 11;
    }

    const hallucinationRisk: 'Low' | 'Medium' | 'High' =
      recall >= 92 ? 'Low' : recall >= 76 ? 'Medium' : 'High';

    setLastRun({
      query:
        queryType === 'exact-sku'
          ? '"Fix error code ERR_WAL_4092 on shard-3"'
          : '"How does Saga recover if Inventory fails?"',
      embedMs,
      searchMs,
      rerankMs,
      llmMs,
      recallPct: Math.max(45, recall),
      hallucinationRisk,
    });
  };

  const totalMs = lastRun
    ? lastRun.embedMs + lastRun.searchMs + lastRun.rerankMs + lastRun.llmMs
    : indexMode === 'flat'
      ? 1240
      : 540;

  return (
    <div className="space-y-4">
      {/* Control Deck */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">Vector Index:</span>
            {(['flat', 'hnsw'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setIndexMode(mode)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer whitespace-nowrap ${
                  indexMode === mode
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {mode === 'flat' ? 'Brute-Force Flat O(N)' : 'HNSW ANN Graph O(log N)'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setHybridSearch((v) => !v)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer whitespace-nowrap ${
                hybridSearch
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Hybrid BM25 + Vector: {hybridSearch ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => setRerankerOn((v) => !v)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer whitespace-nowrap ${
                rerankerOn
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Cross-Encoder Rerank: {rerankerOn ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="rag-topk" className="font-semibold text-slate-700">
              Retrieved Top-K Context Chunks
            </label>
            <span className="font-mono font-bold text-blue-700 tabular-nums">
              Top-{topK} (~{topK * 450} tokens)
            </span>
          </div>
          <input
            id="rag-topk"
            type="range"
            min={2}
            max={12}
            step={1}
            value={topK}
            onChange={(e) => setTopK(Number(e.target.value))}
            className="w-full accent-blue-700 cursor-pointer"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => runRagQuery('conceptual')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              Run Conceptual Query
            </button>
            <button
              type="button"
              onClick={() => runRagQuery('exact-sku')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5" />
              Run Exact Error-Code Query
            </button>
            <button
              type="button"
              onClick={() => setLastRun(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Interactive RAG Flow Diagram */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500">
          <span>Corpus: {corpusSize}</span>
          <span>
            End-to-End p95:{' '}
            <strong className={totalMs > 1000 ? 'text-rose-700' : 'text-emerald-700'}>
              {totalMs} ms
            </strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-stretch">
          {[
            {
              step: '01. Embed',
              icon: Cpu,
              title: 'Embedding Model',
              detail: '1536-dim dense vector',
              ms: lastRun ? `${lastRun.embedMs} ms` : '18 ms',
              active: Boolean(lastRun),
            },
            {
              step: '02. Retrieve',
              icon: Database,
              title: indexMode === 'hnsw' ? 'HNSW Vector DB' : 'Flat Full Scan',
              detail: hybridSearch ? 'Dense ANN + BM25 RRF' : 'Dense vector only',
              ms: lastRun ? `${lastRun.searchMs} ms` : indexMode === 'flat' ? '680 ms' : '24 ms',
              active: Boolean(lastRun),
            },
            {
              step: '03. Rerank',
              icon: Layers,
              title: rerankerOn ? 'Cross-Encoder' : 'Rerank Skipped',
              detail: rerankerOn ? `Top-50 → Top-${topK}` : `Raw Top-${topK} passed`,
              ms: lastRun ? `${lastRun.rerankMs} ms` : rerankerOn ? `${42 + topK * 4} ms` : '0 ms',
              active: Boolean(lastRun) && rerankerOn,
            },
            {
              step: '04. Generate',
              icon: Sparkles,
              title: 'Grounded LLM',
              detail: `${topK * 450} context tokens`,
              ms: lastRun ? `${lastRun.llmMs} ms` : `${420 + topK * 28} ms`,
              active: Boolean(lastRun),
            },
          ].map((node, idx) => {
            const Icon = node.icon;
            return (
              <div
                key={node.step}
                className={`relative rounded-xl border p-3.5 flex flex-col justify-between gap-2 ${
                  node.active
                    ? 'border-blue-300 bg-blue-50/40'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-blue-700 font-semibold">{node.step}</span>
                  <span className="text-slate-600 tabular-nums">{node.ms}</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Icon className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>{node.title}</span>
                </div>
                <div className="text-[11px] text-slate-600">{node.detail}</div>
                {idx < 3 && (
                  <ArrowRight className="hidden sm:block w-3.5 h-3.5 text-slate-400 absolute -right-2.5 top-1/2 -translate-y-1/2 bg-white rounded-full" />
                )}
              </div>
            );
          })}
        </div>

        {/* Live Telemetry Result */}
        {lastRun ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="font-mono text-slate-500">Executed Query: {lastRun.query}</div>
              <div className="text-slate-800 leading-relaxed">
                {lastRun.hallucinationRisk === 'Low'
                  ? 'Strong retrieval precision: exact relevant chunks landed in Top-K context with grounded citations.'
                  : lastRun.hallucinationRisk === 'Medium'
                    ? 'Partial recall: enabling Hybrid BM25 + Cross-Encoder Reranking or raising Top-K improves grounding.'
                    : 'High hallucination risk: pure dense search missed the exact error token ERR_WAL_4092. Turn Hybrid BM25 ON!'}
              </div>
            </div>
            <div className="flex items-center gap-4 shrink-0 font-mono tabular-nums">
              <div>
                <div className="text-[10px] text-slate-500">Recall@K</div>
                <div className="text-base font-bold text-slate-950">{lastRun.recallPct}%</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">Hallucination</div>
                <div
                  className={`text-base font-bold ${
                    lastRun.hallucinationRisk === 'Low'
                      ? 'text-emerald-700'
                      : lastRun.hallucinationRisk === 'Medium'
                        ? 'text-amber-700'
                        : 'text-rose-700'
                  }`}
                >
                  {lastRun.hallucinationRisk}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-xs text-slate-500 bg-slate-50 rounded-lg px-3.5 py-2.5 border border-slate-200">
            Click <strong>Run Exact Error-Code Query</strong> with Hybrid BM25 turned OFF vs ON to see why production RAG systems always combine lexical BM25 + dense vectors via Reciprocal Rank Fusion (RRF).
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// HLD 25: LLM INFERENCE, SEMANTIC CACHE & CONTINUOUS KV-CACHE BATCHING
// ============================================================================
export const LlmInferenceCacheVisualLab: React.FC = () => {
  const [semanticCacheOn, setSemanticCacheOn] = useState(true);
  const [continuousBatching, setContinuousBatching] = useState(true);
  const [concurrency, setConcurrency] = useState<number>(24);
  const [contextTokensK, setContextTokensK] = useState<number>(8);
  const [lastEvent, setLastEvent] = useState<{
    kind: 'cache-hit' | 'gpu-gen';
    ttftMs: number;
    totalMs: number;
    costUsd: string;
    note: string;
  } | null>(null);

  // Realistic GPU inference metrics (H100 80GB single-node model)
  const kvCachePct = Math.min(
    99,
    Math.round(
      ((concurrency * contextTokensK * (continuousBatching ? 0.52 : 0.95)) / 180) * 100
    )
  );
  const throughputTokSec = continuousBatching
    ? Math.round(Math.min(3400, 320 + concurrency * 58))
    : Math.round(Math.min(920, 180 + concurrency * 16));
  const estMonthlyGpuCost = Math.round(
    (concurrency / (continuousBatching ? 28 : 10)) * (semanticCacheOn ? 0.62 : 1) * 3200
  );

  const fireRequest = (isSimilarFaq: boolean) => {
    if (isSimilarFaq && semanticCacheOn) {
      setLastEvent({
        kind: 'cache-hit',
        ttftMs: 18,
        totalMs: 22,
        costUsd: '$0.0000',
        note: 'Cosine similarity 0.96 >= 0.92 threshold in Redis Vector Cache — served instantly with zero GPU tokens spent.',
      });
      return;
    }

    const queueDelay = continuousBatching
      ? Math.round(concurrency * 9)
      : Math.round(concurrency * 48);
    const prefillMs = Math.round(90 + contextTokensK * 38);
    const ttftMs = queueDelay + prefillMs;
    const decodeMs = continuousBatching ? 780 : 1450;

    setLastEvent({
      kind: 'gpu-gen',
      ttftMs,
      totalMs: ttftMs + decodeMs,
      costUsd: `$${(0.0018 * (contextTokensK / 4)).toFixed(4)}`,
      note:
        kvCachePct > 85
          ? 'KV-Cache VRAM saturated (>85%) — requests queued waiting for finished sequences to free GPU blocks.'
          : continuousBatching
            ? 'PagedAttention + Continuous Batching slotted the prompt immediately without waiting for slow sequences in the batch.'
            : 'Static Batching forced fast prompts to stall until the longest sequence in the batch finished decoding.',
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSemanticCacheOn((v) => !v)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer whitespace-nowrap ${
                semanticCacheOn
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Semantic Cache (≥0.92): {semanticCacheOn ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => setContinuousBatching((v) => !v)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer whitespace-nowrap ${
                continuousBatching
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Continuous Batching (vLLM): {continuousBatching ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fireRequest(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5" />
              Send Similar Repeat Prompt
            </button>
            <button
              type="button"
              onClick={() => fireRequest(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              Send Fresh Novel Prompt
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <label htmlFor="llm-concurrency" className="font-semibold text-slate-700">
                Concurrent Active Streams
              </label>
              <span className="font-mono font-bold text-blue-700 tabular-nums">
                {concurrency} users
              </span>
            </div>
            <input
              id="llm-concurrency"
              type="range"
              min={4}
              max={64}
              step={4}
              value={concurrency}
              onChange={(e) => setConcurrency(Number(e.target.value))}
              className="w-full accent-blue-700 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <label htmlFor="llm-ctx" className="font-semibold text-slate-700">
                Prompt Context Window
              </label>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {contextTokensK}k tokens
              </span>
            </div>
            <input
              id="llm-ctx"
              type="range"
              min={1}
              max={32}
              step={1}
              value={contextTokensK}
              onChange={(e) => setContextTokensK(Number(e.target.value))}
              className="w-full accent-slate-900 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Live GPU Cluster Telemetry */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5">
          <div className="text-xs text-slate-500">KV-Cache GPU VRAM Pressure</div>
          <div
            className={`font-mono text-2xl font-bold tabular-nums ${
              kvCachePct >= 85
                ? 'text-rose-700'
                : kvCachePct >= 65
                  ? 'text-amber-700'
                  : 'text-emerald-700'
            }`}
          >
            {kvCachePct}%
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-transform duration-200 origin-left ${
                kvCachePct >= 85
                  ? 'bg-rose-600'
                  : kvCachePct >= 65
                    ? 'bg-amber-500'
                    : 'bg-emerald-600'
              }`}
              style={{ transform: `scaleX(${kvCachePct / 100})` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1">
          <div className="text-xs text-slate-500">Cluster Decode Throughput</div>
          <div className="font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {throughputTokSec.toLocaleString()} tok/s
          </div>
          <div className="text-[11px] text-slate-500">
            {continuousBatching ? 'Iteration-level scheduling active' : 'Static batch padding waste'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1">
          <div className="text-xs text-slate-500">Est. Monthly GPU Spend</div>
          <div className="font-mono text-2xl font-bold text-blue-700 tabular-nums">
            ${estMonthlyGpuCost.toLocaleString()}/mo
          </div>
          <div className="text-[11px] text-slate-500">
            {semanticCacheOn ? '~38% repeat queries deflected' : '100% prompts hitting GPUs'}
          </div>
        </div>
      </div>

      {lastEvent && (
        <div
          className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
            lastEvent.kind === 'cache-hit'
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              : 'bg-white border-slate-200 text-slate-800'
          }`}
        >
          <div className="space-y-1">
            <div className="font-mono font-semibold">
              {lastEvent.kind === 'cache-hit'
                ? 'SEMANTIC CACHE HIT (Redis Vector)'
                : 'GPU INFERENCE STREAM (SSE Tokens)'}
            </div>
            <p className="leading-relaxed">{lastEvent.note}</p>
          </div>
          <div className="flex items-center gap-4 shrink-0 font-mono tabular-nums">
            <div>
              <div className="text-[10px] opacity-70">TTFT</div>
              <div className="text-sm font-bold">{lastEvent.ttftMs} ms</div>
            </div>
            <div>
              <div className="text-[10px] opacity-70">Total</div>
              <div className="text-sm font-bold">{lastEvent.totalMs} ms</div>
            </div>
            <div>
              <div className="text-[10px] opacity-70">Cost</div>
              <div className="text-sm font-bold">{lastEvent.costUsd}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
