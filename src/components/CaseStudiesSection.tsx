import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { CASE_STUDIES } from '../data/curriculum';
import { ResilientImage } from './ResilientImage';

type DetailTab = 'requirements' | 'schema' | 'flow' | 'probes';

function NewsFeedFanOutSvg() {
  return (
    <div className="w-full h-full min-h-[240px] bg-slate-50 blueprint-grid flex items-center justify-center p-5">
      <svg
        viewBox="0 0 540 220"
        role="img"
        aria-label="Hybrid fan-out news feed architecture diagram"
        className="w-full max-w-[520px] h-auto"
      >
        <defs>
          <marker id="nf-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7" />
          </marker>
        </defs>
        {/* Author -> Post Service */}
        <rect x="14" y="82" width="102" height="56" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        <text x="65" y="106" textAnchor="middle" className="fill-slate-900 font-semibold text-[11px]">Author Post</text>
        <text x="65" y="123" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">Snowflake ID</text>

        <path d="M 116 100 L 176 58" fill="none" stroke="#0284C7" strokeWidth="2" markerEnd="url(#nf-arrow)" />
        <path d="M 116 120 L 176 164" fill="none" stroke="#D97706" strokeWidth="2" markerEnd="url(#nf-arrow)" />

        {/* Standard User Fan-Out-on-Write */}
        <rect x="180" y="24" width="154" height="62" rx="8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.5" />
        <text x="257" y="48" textAnchor="middle" className="fill-slate-900 font-semibold text-[11px]">Standard (&lt;10k)</text>
        <text x="257" y="65" textAnchor="middle" className="fill-blue-700 font-mono text-[9.5px]">Fan-Out on Write</text>
        <text x="257" y="78" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">Push IDs to Redis ZSET</text>

        {/* Celebrity Fan-Out-on-Read */}
        <rect x="180" y="134" width="154" height="62" rx="8" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.5" />
        <text x="257" y="158" textAnchor="middle" className="fill-slate-900 font-semibold text-[11px]">Celebrity (50M+)</text>
        <text x="257" y="175" textAnchor="middle" className="fill-amber-700 font-mono text-[9.5px]">Fan-Out on Read</text>
        <text x="257" y="188" textAnchor="middle" className="fill-slate-600 font-mono text-[8.5px]">Store in Celebrity Outbox</text>

        <path d="M 334 55 L 394 98" fill="none" stroke="#0284C7" strokeWidth="2" markerEnd="url(#nf-arrow)" />
        <path d="M 334 165 L 394 122" fill="none" stroke="#D97706" strokeWidth="2" markerEnd="url(#nf-arrow)" />

        {/* Feed Merger */}
        <rect x="398" y="76" width="128" height="68" rx="8" fill="#FFFFFF" stroke="#059669" strokeWidth="1.75" />
        <text x="462" y="101" textAnchor="middle" className="fill-slate-900 font-semibold text-[11px]">Read-Time Merge</text>
        <text x="462" y="117" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px]">Rank + MGET</text>
        <text x="462" y="132" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">p99 &lt; 150 ms</text>
      </svg>
    </div>
  );
}

export function CaseStudiesSection() {
  const [selectedId, setSelectedId] = useState<string>(CASE_STUDIES[0].id);
  const [activeTab, setActiveTab] = useState<DetailTab>('requirements');
  const [expandedProbes, setExpandedProbes] = useState<Record<string, boolean>>({});

  const activeCase = CASE_STUDIES.find((c) => c.id === selectedId) ?? CASE_STUDIES[0];

  const toggleProbe = (key: string) => {
    setExpandedProbes((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section id="case-studies" className="scroll-mt-24 py-20 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-medium text-blue-700 mb-2">
            05 · Production Architecture Blueprints
          </p>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
            4 High-Frequency Senior Case Studies
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Walk through end-to-end designs—starting with a Notion-style collaborative block workspace—complete
            with concrete schemas, API contracts, request lifecycles, and interviewer probes.
          </p>
        </div>

        {/* Case Study Selector Tabs */}
        <div
          role="tablist"
          aria-label="Production system design case studies"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 p-1.5 bg-slate-100 rounded-xl border border-slate-200 mb-8"
        >
          {CASE_STUDIES.map((cs) => {
            const active = cs.id === activeCase.id;
            return (
              <button
                key={cs.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setSelectedId(cs.id);
                  setActiveTab('requirements');
                }}
                className={`text-left px-4 py-3 rounded-lg transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 border border-transparent'
                }`}
              >
                <div className="text-xs text-slate-500">{cs.difficulty}</div>
                <div className="mt-0.5 text-sm font-semibold text-slate-900 truncate">
                  {cs.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Case Study Workspace */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Editorial Header Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch border-b border-slate-200">
            <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{activeCase.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span>{activeCase.interviewFocus}</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-semibold text-slate-900 mt-2">
                {activeCase.title}
              </h3>
              <p className="text-base text-slate-600 mt-2 leading-relaxed">
                {activeCase.subtitle}
              </p>

              {/* Sub-navigation tabs */}
              <div className="flex flex-wrap items-center gap-1.5 mt-6 p-1 bg-slate-100 rounded-lg w-fit border border-slate-200/70">
                {(
                  [
                    { id: 'requirements', label: 'Scope & SLAs' },
                    { id: 'schema', label: 'Schema & APIs' },
                    { id: 'flow', label: 'Request Lifecycle' },
                    { id: 'probes', label: 'Deep-Dive Probes' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === tab.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 min-h-[240px]">
              {activeCase.image ? (
                <ResilientImage
                  src={activeCase.image}
                  alt={activeCase.imageAlt}
                  title={activeCase.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <NewsFeedFanOutSvg />
              )}
            </div>
          </div>

          {/* Detail Panel Content */}
          <div className="p-6 md:p-8">
            {activeTab === 'requirements' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-6">
                  <h4 className="text-sm font-semibold text-slate-900 mb-3">
                    Core Functional Scope
                  </h4>
                  <ul className="space-y-3">
                    {activeCase.functionalRequirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                        <span className="font-mono text-xs text-blue-700 mt-0.5 tabular-nums shrink-0">
                          0{idx + 1}.
                        </span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-6">
                  <h4 className="text-sm font-semibold text-slate-900 mb-3">
                    Non-Functional SLA Targets
                  </h4>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                    {activeCase.nonFunctionalTargets.map((item) => (
                      <div key={item.metric} className="p-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                        <div>
                          <div className="text-sm font-medium text-slate-900">{item.metric}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{item.rationale}</div>
                        </div>
                        <div className="font-mono text-xs font-semibold text-blue-700 whitespace-nowrap shrink-0 tabular-nums">
                          {item.target}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'schema' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7">
                  <h4 className="text-sm font-semibold text-slate-900 mb-2">
                    {activeCase.schemaTitle}
                  </h4>
                  <pre className="bg-slate-900 text-slate-100 rounded-lg p-5 font-mono text-xs leading-relaxed overflow-x-auto border border-slate-800">
                    <code>{activeCase.schemaSnippet}</code>
                  </pre>
                </div>

                <div className="lg:col-span-5">
                  <h4 className="text-sm font-semibold text-slate-900 mb-2">
                    Key API & Transport Contracts
                  </h4>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-slate-50/70">
                    {activeCase.apiContracts.map((api) => (
                      <div key={api.path} className="p-4">
                        <div className="flex items-center gap-2 font-mono text-xs">
                          <span className="font-semibold text-blue-700">{api.method}</span>
                          <span className="text-slate-900 break-all">{api.path}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {api.purpose}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'flow' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activeCase.architectureSteps.map((st) => (
                  <div key={st.step} className="p-5 rounded-lg bg-slate-50 border border-slate-200">
                    <h4 className="text-sm font-semibold text-slate-900">{st.step}</h4>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{st.detail}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'probes' && (
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-slate-50/60">
                {activeCase.deepDiveProbes.map((probe, idx) => {
                  const key = `${activeCase.id}-${idx}`;
                  const open = !!expandedProbes[key];
                  return (
                    <div key={key}>
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => toggleProbe(key)}
                        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-100/70 transition-colors"
                      >
                        <span className="text-sm font-medium text-slate-900">{probe.question}</span>
                        {open ? (
                          <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                        )}
                      </button>
                      {open && (
                        <div className="px-5 pb-5 pt-1 text-sm text-slate-700 leading-relaxed bg-white border-t border-slate-100">
                          {probe.seniorAnswer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
