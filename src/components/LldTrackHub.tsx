import React, { useState } from 'react';
import { ArrowRight, Code2, Layers, ShieldCheck, Terminal } from 'lucide-react';
import { VisualFundamentalsLab } from './VisualFundamentalsLab';
import { LldFundamentalsSection } from './LldFundamentalsSection';
import { CoursePlayer } from './CoursePlayer';
import { LldQuestionsSection } from './LldQuestionsSection';

export type LldSubTab = 'visual-lld' | 'lld-foundations' | 'lld-code-labs' | 'lld-machine-coding';

interface LldTrackHubProps {
  initialTab?: LldSubTab;
  activeLessonId: string;
  onSelectLesson: (id: string) => void;
  completedLessons: string[];
  onCompleteLesson: (id: string) => void;
  lldPracticed: string[];
  onToggleLldPracticed: (id: string) => void;
  lldVisualMasteredCount: number;
  onSwitchToHld: () => void;
  onOpenMockDrill: () => void;
}

const LLD_PACING_STEPS = [
  {
    step: '01',
    time: '0–5 min',
    title: 'Actors & Core Use Cases',
    detail: 'Confirm 4–5 concrete actions, out-of-scope features, and whether multi-threaded concurrency is required.',
  },
  {
    step: '02',
    time: '5–15 min',
    title: 'Domain Entities & UML',
    detail: 'Extract crisp classes, immutable value objects, and Composition vs Aggregation boundaries.',
  },
  {
    step: '03',
    time: '15–25 min',
    title: 'SOLID & Design Patterns',
    detail: 'Apply Strategy, State, Observer, or Factory only where real variation exists—never over-engineer.',
  },
  {
    step: '04',
    time: '25–45 min',
    title: 'Clean Code & Thread Safety',
    detail: 'Write testable interfaces, validate edge cases, and guard shared state with fine-grained locks.',
  },
];

export const LldTrackHub: React.FC<LldTrackHubProps> = ({
  initialTab = 'visual-lld',
  activeLessonId,
  onSelectLesson,
  completedLessons,
  onCompleteLesson,
  lldPracticed,
  onToggleLldPracticed,
  lldVisualMasteredCount,
  onSwitchToHld,
  onOpenMockDrill,
}) => {
  const [subTab, setSubTab] = useState<LldSubTab>(initialTab);

  React.useEffect(() => {
    setSubTab(initialTab);
  }, [initialTab]);

  const lldCodeCompletedCount = completedLessons.filter((id) => id.startsWith('lld-')).length;

  const tabs: { id: LldSubTab; label: string; count: string }[] = [
    { id: 'visual-lld', label: 'Visual Pattern Labs', count: '6' },
    { id: 'lld-foundations', label: 'OOP, SOLID & Patterns', count: '4' },
    { id: 'lld-code-labs', label: 'Interactive Code Labs', count: '8' },
    { id: 'lld-machine-coding', label: 'Top 8 Machine Coding', count: '8' },
  ];

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Dedicated LLD Track Overview Header */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-7 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-2">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono">
                <span className="text-blue-700 font-semibold">
                  Track 02 · Low-Level Design (LLD) &amp; Machine Coding
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-slate-500">Object-Oriented Design, Patterns &amp; Concurrency</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-950 text-balance">
                Low-Level Design Track: Extensible Class Architecture &amp; Thread-Safe Code
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                Focus exclusively on inside-the-service design: SOLID refactoring, GoF design patterns, deadlock-free locking, and clean machine-coding implementations for Parking Lot, Rate Limiter, Splitwise, and Elevator rounds.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setSubTab('lld-code-labs')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Code2 className="w-4 h-4" />
                Start Code Refactor Labs
              </button>
              <button
                type="button"
                onClick={onSwitchToHld}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Switch to HLD Track
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 4-Step LLD Machine Coding Pacing Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-5 border-t border-slate-200">
            {LLD_PACING_STEPS.map((item) => (
              <div key={item.step} className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="text-blue-700 font-semibold">{item.step}.</span>
                  <span className="text-slate-500 tabular-nums">{item.time}</span>
                </div>
                <div className="text-sm font-semibold text-slate-900">{item.title}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>

          {/* Track Sub-Navigation & Live Progress Summary */}
          <div className="pt-5 border-t border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="LLD track sections"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200 w-fit"
            >
              {tabs.map((tab) => {
                const active = subTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setSubTab(tab.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                      active
                        ? 'bg-white text-slate-950 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-blue-700' : 'text-slate-400'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-500 tabular-nums">
              <span>Visual: {lldVisualMasteredCount}/6</span>
              <span aria-hidden="true">·</span>
              <span>Code Labs: {lldCodeCompletedCount}/8</span>
              <span aria-hidden="true">·</span>
              <span>Machine Coding: {lldPracticed.length}/8</span>
            </div>
          </div>
        </div>
      </section>

      {/* Active LLD Sub-Workspace */}
      <div>
        {subTab === 'visual-lld' && <VisualFundamentalsLab lockedTrack="lld" />}

        {subTab === 'lld-foundations' && (
          <div className="bg-slate-50">
            <LldFundamentalsSection />
          </div>
        )}

        {subTab === 'lld-code-labs' && (
          <CoursePlayer
            trackFilter="lld"
            activeLessonId={activeLessonId}
            onSelectLesson={onSelectLesson}
            completedLessons={completedLessons}
            onCompleteLesson={onCompleteLesson}
          />
        )}

        {subTab === 'lld-machine-coding' && (
          <div className="bg-white">
            <LldQuestionsSection
              practicedIds={lldPracticed}
              onTogglePracticed={onToggleLldPracticed}
            />
          </div>
        )}
      </div>

      {/* Bottom LLD Action Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-blue-700 font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Ready to test both LLD &amp; HLD under timed interview conditions?
            </div>
            <p className="text-sm text-slate-600">
              Practice our 45-minute structured interview drill or jump into the High-Level Design track to scale services across multiple regions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenMockDrill}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5" />
              Launch Mock Drill
            </button>
            <button
              type="button"
              onClick={onSwitchToHld}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              Explore HLD Track
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
