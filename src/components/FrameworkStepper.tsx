import { useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { FRAMEWORK_STAGES } from '../data/curriculum';

interface FrameworkStepperProps {
  reviewedStages: string[];
  onToggleReviewed: (stageId: string) => void;
}

export function FrameworkStepper({ reviewedStages, onToggleReviewed }: FrameworkStepperProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const stage = FRAMEWORK_STAGES[activeIndex];
  const isReviewed = reviewedStages.includes(stage.id);

  return (
    <section id="framework" className="scroll-mt-24 py-20 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-blue-700 mb-2">
              01 · 45-Minute Interview Cadence
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              The Senior Engineer&apos;s 4-Stage Design Loop
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Senior candidates do not rush to draw boxes. They control the clock, isolate the single hardest
              constraint, and justify every infrastructure layer with concrete math and failure analysis.
            </p>
          </div>
          <div className="text-sm text-slate-600 font-mono tabular-nums whitespace-nowrap shrink-0">
            {reviewedStages.length} / {FRAMEWORK_STAGES.length} stages reviewed
          </div>
        </div>

        {/* Stage Selector Tabs */}
        <div
          role="tablist"
          aria-label="System design interview stages"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 p-1.5 bg-slate-100 rounded-xl border border-slate-200 mb-8"
        >
          {FRAMEWORK_STAGES.map((item, idx) => {
            const active = idx === activeIndex;
            const done = reviewedStages.includes(item.id);
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveIndex(idx)}
                className={`text-left px-4 py-3 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 border border-transparent'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums text-slate-500">
                  <span>
                    {item.number} · {item.window}
                  </span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-sans font-medium">
                      <Check className="w-3.5 h-3.5" />
                      Done
                    </span>
                  )}
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900 truncate">
                  {item.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Stage Workspace */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                <span>Stage {stage.number}</span>
                <span aria-hidden="true">·</span>
                <span>{stage.window}</span>
              </div>
              <h3 className="text-2xl font-semibold text-slate-900 mt-1">{stage.title}</h3>
              <p className="text-sm text-slate-600 mt-1.5 max-w-3xl">{stage.objective}</p>
            </div>
            <button
              type="button"
              onClick={() => onToggleReviewed(stage.id)}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                isReviewed
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              <Check className="w-4 h-4" />
              {isReviewed ? 'Stage Reviewed' : 'Mark Stage Reviewed'}
            </button>
          </div>

          {/* Mid-Level vs Senior Mindset Contrast */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-7 border-b border-slate-200">
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">Common Mid-Level Habit</p>
              <p className="text-sm text-slate-700 leading-relaxed">{stage.midLevelHabit}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-blue-700 mb-2">Senior Engineer Approach</p>
              <p className="text-sm text-slate-900 leading-relaxed font-medium">
                {stage.seniorApproach}
              </p>
            </div>
          </div>

          {/* Questions + Concrete Artifact */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-7">
            <div className="lg:col-span-6 space-y-6">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-3">
                  High-Signal Questions to Drive the Room
                </h4>
                <ul className="space-y-2.5">
                  {stage.clarifyingQuestions.map((q, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                      <span className="font-mono text-xs text-blue-700 mt-0.5 tabular-nums shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h4 className="text-sm font-semibold text-slate-900 mb-3">
                  Expected Whiteboard Deliverables
                </h4>
                <div className="space-y-3">
                  {stage.artifacts.map((art) => (
                    <div key={art.label} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 text-sm">
                      <span className="font-semibold text-slate-900 sm:w-48 shrink-0">
                        {art.label}
                      </span>
                      <span className="text-slate-600">{art.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-semibold text-slate-900">{stage.codeArtifactTitle}</h4>
                <span className="text-xs text-slate-500 font-mono">Reference Template</span>
              </div>
              <pre className="flex-1 bg-slate-900 text-slate-100 rounded-lg p-5 font-mono text-xs leading-relaxed overflow-x-auto border border-slate-800">
                <code>{stage.codeArtifact}</code>
              </pre>
            </div>
          </div>

          {/* Stage Footer Navigation */}
          <div className="flex items-center justify-between mt-8 pt-5 border-t border-slate-200">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              className="px-4 py-2 text-sm font-medium text-slate-700 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            >
              Previous Stage
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((i) => (i + 1 < FRAMEWORK_STAGES.length ? i + 1 : 0))
              }
              className="px-4 py-2 text-sm font-medium text-blue-700 rounded-lg border border-blue-200 bg-blue-50/60 hover:bg-blue-50 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {activeIndex + 1 < FRAMEWORK_STAGES.length ? 'Next Stage' : 'Restart Stage 01'}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
