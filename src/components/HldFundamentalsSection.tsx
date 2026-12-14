import { useState } from 'react';
import { ArrowRight, Check, ChevronRight } from 'lucide-react';
import { HLD_FUNDAMENTALS } from '../data/hldFundamentals';

interface HldFundamentalsSectionProps {
  learnedIds: string[];
  onToggleLearned: (id: string) => void;
}

export function HldFundamentalsSection({
  learnedIds,
  onToggleLearned,
}: HldFundamentalsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const lesson = HLD_FUNDAMENTALS[activeIndex];
  const isLearned = learnedIds.includes(lesson.id);

  return (
    <section id="hld-fundamentals" className="scroll-mt-20 py-20 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-blue-700 mb-2">
              Track 01 · High-Level Design Foundations
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              HLD Fundamentals: From One Server to Millions of Users
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Starting from zero? Master these six foundational building blocks in order before
              tackling full interview problems. Every lesson connects plain-English intuition to
              real engineering decisions.
            </p>
          </div>
          <div className="text-sm font-mono tabular-nums text-slate-600 whitespace-nowrap shrink-0">
            {learnedIds.length} / {HLD_FUNDAMENTALS.length} lessons completed
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Lesson List */}
          <div
            role="tablist"
            aria-label="HLD fundamental lessons"
            className="lg:col-span-4 space-y-2"
          >
            {HLD_FUNDAMENTALS.map((item, idx) => {
              const active = idx === activeIndex;
              const done = learnedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                    active
                      ? 'bg-white border-blue-600 shadow-xs'
                      : 'bg-white/60 border-slate-200 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums">
                      {item.step} · {item.level}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <Check className="w-3.5 h-3.5" />
                        Learned
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-900 leading-snug">
                    {item.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Lesson Content Pane */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 md:p-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">Lesson {lesson.step}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lesson.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lesson.readTime} read</span>
                </div>
                <h3 className="text-2xl font-semibold text-slate-900 mt-1.5">{lesson.title}</h3>
                <p className="text-sm text-slate-600 mt-1.5">{lesson.tagline}</p>
              </div>
              <button
                type="button"
                onClick={() => onToggleLearned(lesson.id)}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                  isLearned
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {isLearned ? 'Lesson Learned' : 'Mark Learned'}
              </button>
            </div>

            {/* Plain-English Intuition */}
            <div className="mt-6 p-5 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs font-semibold text-blue-700 mb-1.5">
                Start Here: Plain-English Intuition
              </p>
              <p className="text-sm text-slate-800 leading-relaxed">{lesson.eli5}</p>
            </div>

            {/* Visual Request Flow Chain */}
            <div className="mt-6">
              <p className="text-xs font-semibold text-slate-500 mb-3">
                Mental Model Flow
              </p>
              <div className="flex flex-wrap items-center gap-2 p-4 rounded-lg bg-slate-50 blueprint-grid border border-slate-200">
                {lesson.diagramSteps.map((stepLabel, idx) => (
                  <div key={stepLabel} className="flex items-center gap-2">
                    <span className="px-3 py-1.5 bg-white border border-slate-200 rounded-md text-xs font-mono font-medium text-slate-800">
                      {stepLabel}
                    </span>
                    {idx < lesson.diagramSteps.length - 1 && (
                      <ArrowRight className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Core Building Blocks */}
            <div className="mt-7">
              <h4 className="text-sm font-semibold text-slate-900 mb-4">
                Key Concepts You Must Know
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {lesson.coreConcepts.map((c) => (
                  <div key={c.term} className="p-4 rounded-lg border border-slate-200 bg-white">
                    <div className="text-sm font-semibold text-slate-900">{c.term}</div>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{c.explanation}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* When to Use vs Common Mistake */}
            <div className="mt-7 pt-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <p className="text-xs font-semibold text-emerald-700 mb-1.5">
                  When to Reach for This in Interviews
                </p>
                <p className="text-slate-700 leading-relaxed">{lesson.whenToUse}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-amber-700 mb-1.5">
                  Common Beginner Mistake to Avoid
                </p>
                <p className="text-slate-700 leading-relaxed">{lesson.commonMistake}</p>
              </div>
            </div>

            {/* Bottom Nav */}
            <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                className="px-4 py-2 text-sm font-medium text-slate-700 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                Previous Lesson
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((i) => (i + 1 < HLD_FUNDAMENTALS.length ? i + 1 : 0))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-blue-700 rounded-lg border border-blue-200 bg-blue-50/60 hover:bg-blue-50 whitespace-nowrap shrink-0"
              >
                {activeIndex + 1 < HLD_FUNDAMENTALS.length ? 'Next Lesson' : 'Back to Lesson 01'}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
