import React, { useState } from 'react';
import { ArrowRight, Calculator, Cpu, Layers, Workflow } from 'lucide-react';
import { VisualFundamentalsLab } from './VisualFundamentalsLab';
import { CoursePlayer } from './CoursePlayer';
import { HldQuestionsSection } from './HldQuestionsSection';
import { CapacityEstimator } from './CapacityEstimator';
import { HldFundamentalsSection } from './HldFundamentalsSection';

export type HldSubTab = 'visual-hld' | 'hld-builds' | 'hld-cases' | 'hld-estimator';

interface HldTrackHubProps {
  initialTab?: HldSubTab;
  activeLessonId: string;
  onSelectLesson: (id: string) => void;
  completedLessons: string[];
  onCompleteLesson: (id: string) => void;
  hldPracticed: string[];
  onToggleHldPracticed: (id: string) => void;
  hldLearned: string[];
  onToggleHldLearned: (id: string) => void;
  solvedGuidedCount: number;
  hldVisualMasteredCount: number;
  onOpenSimulator: () => void;
  onSwitchToLld: () => void;
}

const HLD_PACING_STEPS = [
  {
    step: '01',
    time: '0–5 min',
    title: 'Scope & Constraints',
    detail: 'Pin down 3 core user flows, read/write ratio, consistency vs availability, and latency SLOs.',
  },
  {
    step: '02',
    time: '5–10 min',
    title: 'Back-of-Envelope Math',
    detail: 'Convert DAU into average & peak QPS, cache RAM footprint, and 5-year storage growth.',
  },
  {
    step: '03',
    time: '10–25 min',
    title: 'High-Level Topology',
    detail: 'Draw API Gateway, stateless services, storage schema, read/write paths, and CDN/cache layers.',
  },
  {
    step: '04',
    time: '25–45 min',
    title: 'Bottlenecks & Failover',
    detail: 'Defend sharding keys, hot-key mitigation, multi-AZ resilience, idempotency, and AWS cloud cost.',
  },
];

export const HldTrackHub: React.FC<HldTrackHubProps> = ({
  initialTab = 'visual-hld',
  activeLessonId,
  onSelectLesson,
  completedLessons,
  onCompleteLesson,
  hldPracticed,
  onToggleHldPracticed,
  hldLearned,
  onToggleHldLearned,
  solvedGuidedCount,
  hldVisualMasteredCount,
  onOpenSimulator,
  onSwitchToLld,
}) => {
  const [subTab, setSubTab] = useState<HldSubTab>(initialTab);

  // Sync if caller switches tab programmatically (e.g. from Course Home syllabus)
  React.useEffect(() => {
    setSubTab(initialTab);
  }, [initialTab]);

  const hldBuildCompletedCount = completedLessons.filter((id) => id.startsWith('hld-')).length;

  const tabs: { id: HldSubTab; label: string; count: string }[] = [
    { id: 'visual-hld', label: 'Visual HLD Labs', count: '25' },
    { id: 'hld-builds', label: 'Architecture Build Labs', count: '8' },
    { id: 'hld-cases', label: 'Top 12 HLD Blueprints', count: '12' },
    { id: 'hld-estimator', label: 'Foundations & Capacity Math', count: '6+' },
  ];

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Dedicated HLD Track Overview Header */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-7 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-2">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono">
                <span className="text-blue-700 font-semibold">
                  Track 01 · High-Level Design (HLD)
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-slate-500">Distributed Systems, Storage &amp; Cloud Scale</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-950 text-balance">
                High-Level Design Track: From Single Server to Global Multi-AZ Scale
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                Master multi-service architecture, storage engines, caching, consensus, and real-world system blueprints—completely separated from class-level LLD coding so you can focus on distributed trade-offs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenSimulator}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Workflow className="w-4 h-4" />
                Open Live AWS Simulator
              </button>
              <button
                type="button"
                onClick={onSwitchToLld}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Switch to LLD Track
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 4-Step HLD Interview Framework Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-5 border-t border-slate-200">
            {HLD_PACING_STEPS.map((item) => (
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
              aria-label="HLD track sections"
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
              <span>Visual: {hldVisualMasteredCount}/25</span>
              <span aria-hidden="true">·</span>
              <span>Builds: {hldBuildCompletedCount}/8</span>
              <span aria-hidden="true">·</span>
              <span>Cases: {hldPracticed.length}/12</span>
              <span aria-hidden="true">·</span>
              <span>AWS Sim: {solvedGuidedCount}/6</span>
            </div>
          </div>
        </div>
      </section>

      {/* Active HLD Sub-Workspace */}
      <div>
        {subTab === 'visual-hld' && (
          <VisualFundamentalsLab
            lockedTrack="hld"
            onJumpToSimulator={onOpenSimulator}
          />
        )}

        {subTab === 'hld-builds' && (
          <CoursePlayer
            trackFilter="hld"
            activeLessonId={activeLessonId}
            onSelectLesson={onSelectLesson}
            completedLessons={completedLessons}
            onCompleteLesson={onCompleteLesson}
          />
        )}

        {subTab === 'hld-cases' && (
          <div className="bg-white">
            <HldQuestionsSection
              practicedIds={hldPracticed}
              onTogglePracticed={onToggleHldPracticed}
              onOpenSimulator={onOpenSimulator}
            />
          </div>
        )}

        {subTab === 'hld-estimator' && (
          <div className="bg-slate-50">
            <CapacityEstimator />
            <HldFundamentalsSection
              learnedIds={hldLearned}
              onToggleLearned={onToggleHldLearned}
            />
          </div>
        )}
      </div>

      {/* Bottom HLD Action Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-blue-700 font-semibold flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              Ready to test your HLD architecture under 5x traffic spikes?
            </div>
            <p className="text-sm text-slate-600">
              Drag AWS-mapped services, configure Multi-AZ failover, and get graded on a 100-point rubric in the live simulator—or jump to the LLD track for machine coding.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSimulator}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <Cpu className="w-3.5 h-3.5" />
              Launch AWS Simulator
            </button>
            <button
              type="button"
              onClick={() => setSubTab('hld-estimator')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5" />
              Capacity Math Tool
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
