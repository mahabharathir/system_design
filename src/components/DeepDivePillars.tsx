import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { PILLAR_TOPICS } from '../data/curriculum';

export function DeepDivePillars() {
  const [selectedId, setSelectedId] = useState<string>(PILLAR_TOPICS[0].id);
  const [openProbes, setOpenProbes] = useState<Record<string, boolean>>({});

  const activeTopic = PILLAR_TOPICS.find((t) => t.id === selectedId) ?? PILLAR_TOPICS[0];

  const toggleProbe = (key: string) => {
    setOpenProbes((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section id="deep-dives" className="scroll-mt-24 py-20 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-blue-700 mb-2">
              03 · First-Principles Trade-Off Matrices
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              Core Distributed Systems Pillars
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Senior interviews reward trade-off fluency over memorized buzzwords. Compare storage engines,
              caching patterns, collaboration protocols, and resilience primitives side by side.
            </p>
          </div>
        </div>

        {/* Category Segmented Controls */}
        <div
          role="tablist"
          aria-label="Distributed system pillars"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl border border-slate-200 mb-8 w-fit"
        >
          {PILLAR_TOPICS.map((topic) => {
            const active = topic.id === activeTopic.id;
            return (
              <button
                key={topic.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedId(topic.id)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {topic.categoryLabel}
              </button>
            );
          })}
        </div>

        {/* Pillar Main Workspace */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
          <div className="pb-6 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{activeTopic.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{activeTopic.readTime}</span>
              <span aria-hidden="true">·</span>
              <span>{activeTopic.tradeOffMatrix.length} patterns compared</span>
            </div>
            <h3 className="text-2xl font-semibold text-slate-900 mt-1.5">{activeTopic.title}</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-3xl">
              {activeTopic.summary}
            </p>
            <div className="mt-4 p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed">
              <span className="font-semibold text-slate-900">Senior Mental Model: </span>
              {activeTopic.mentalModel}
            </div>
          </div>

          {/* Trade-Off Comparison Table */}
          <div className="mt-7 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 pr-4 w-[21%]">Pattern / Technology</th>
                  <th className="py-3 px-4 w-[24%]">Optimal Workload</th>
                  <th className="py-3 px-4 w-[22%]">Core Strength</th>
                  <th className="py-3 px-4 w-[21%]">Primary Failure Mode</th>
                  <th className="py-3 pl-4 w-[12%]">Production Use</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {activeTopic.tradeOffMatrix.map((row) => (
                  <tr key={row.option} className="align-top hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 pr-4 font-semibold text-slate-900">{row.option}</td>
                    <td className="py-4 px-4 text-slate-700 leading-relaxed">{row.bestFor}</td>
                    <td className="py-4 px-4 text-slate-700 leading-relaxed">{row.strengths}</td>
                    <td className="py-4 px-4 text-amber-900/90 leading-relaxed">{row.failureMode}</td>
                    <td className="py-4 pl-4 text-xs text-slate-500 leading-relaxed">
                      {row.realExample}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Expandable Interview Follow-Up Probes */}
          <div className="mt-8 pt-7 border-t border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-base font-semibold text-slate-900">
                Staff-Level Interviewer Follow-Up Probes
              </h4>
              <span className="text-xs text-slate-500">Click a question to reveal model response</span>
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-slate-50/60">
              {activeTopic.probes.map((probe, idx) => {
                const probeKey = `${activeTopic.id}-${idx}`;
                const expanded = !!openProbes[probeKey];
                return (
                  <div key={probeKey}>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => toggleProbe(probeKey)}
                      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-100/70 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-700"
                    >
                      <span className="text-sm font-medium text-slate-900 leading-snug">
                        {probe.question}
                      </span>
                      {expanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>
                    {expanded && (
                      <div className="px-5 pb-5 pt-1 text-sm text-slate-700 leading-relaxed bg-white border-t border-slate-100">
                        {probe.seniorAnswer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
