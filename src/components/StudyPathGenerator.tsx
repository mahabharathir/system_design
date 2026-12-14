import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calendar, Check, Compass, RotateCcw } from 'lucide-react';
import type { CourseDestination } from './CourseHomePage';

type FocusGoal = 'full-loop' | 'hld-scale' | 'lld-coding' | 'genai-systems';
type TimelineMode = '1-week' | '4-weeks' | '8-weeks';
type ExperienceLevel = 'beginner' | 'mid' | 'senior';

interface StudyStep {
  id: string;
  phase: string;
  title: string;
  detail: string;
  trackLabel: string;
  destination: CourseDestination;
  ctaLabel: string;
}

interface StudyPathGeneratorProps {
  onNavigate: (dest: CourseDestination) => void;
}

const PLAN_STORAGE_KEY = 'sf-study-path-checked-v1';

function buildPersonalizedPlan(
  goal: FocusGoal,
  timeline: TimelineMode,
  level: ExperienceLevel
): { cadence: string; summary: string; steps: StudyStep[] } {
  const phaseUnit =
    timeline === '1-week' ? 'Day' : timeline === '4-weeks' ? 'Week' : 'Weeks';

  const labelFor = (idx: number) => {
    if (timeline === '1-week') return `Day ${idx + 1}`;
    if (timeline === '4-weeks') return `Week ${idx + 1}`;
    return `Weeks ${idx * 2 + 1}–${idx * 2 + 2}`;
  };

  const cadence =
    timeline === '1-week'
      ? '90 min / day · Intensive 4-day sprint'
      : timeline === '4-weeks'
        ? '5 hrs / week · Structured 4-week plan'
        : '4 hrs / week · Deep 8-week mastery';

  if (goal === 'genai-systems') {
    return {
      cadence,
      summary:
        'Tailored for modern GenAI / LLM Systems interviews—covering vector indexing, Hybrid RAG grounding, Semantic Caching, GPU KV-cache serving, and distributed rate limiting.',
      steps: [
        {
          id: 'genai-1',
          phase: labelFor(0),
          title: 'RAG Pipeline, HNSW Indexes & Hybrid Reranking',
          detail:
            'Run HLD 24 (RAG & Vector Search) to benchmark HNSW vs Flat scans, Hybrid BM25 + dense fusion, and Cross-Encoder reranking.',
          trackLabel: 'HLD · GenAI Lab',
          destination: 'hld-visual',
          ctaLabel: 'Open GenAI Labs',
        },
        {
          id: 'genai-2',
          phase: labelFor(1),
          title: 'LLM Serving, Semantic Caching & SSE Token Streaming',
          detail:
            'Master HLD 25 (Semantic Cache + Continuous Batching) alongside Real-Time Protocols (SSE vs WebSockets) and Token Bucket Rate Limiting.',
          trackLabel: 'HLD · Serving & Edge',
          destination: 'hld-visual',
          ctaLabel: 'Launch Serving Labs',
        },
        {
          id: 'genai-3',
          phase: labelFor(2),
          title: 'Wire a Multi-Tier Cloud Architecture with FinOps',
          detail:
            'Use the AWS Simulator to balance GPU/compute tiers, caching layers, Multi-AZ failover, and monthly egress costs.',
          trackLabel: 'AWS Simulator',
          destination: 'simulator',
          ctaLabel: 'Open Simulator',
        },
        {
          id: 'genai-4',
          phase: labelFor(3),
          title: 'Defend Trade-Offs Under Timed Mock Pressure',
          detail:
            'Clear the Stage 05–06 Boss Checks in Quest Path and run a 45-minute timed Senior Mock Interview Drill.',
          trackLabel: 'Quest & Mock Drill',
          destination: 'drill',
          ctaLabel: 'Start Mock Drill',
        },
      ],
    };
  }

  if (goal === 'lld-coding') {
    return {
      cadence,
      summary:
        'Focused strictly on Low-Level Design (LLD) and 45-minute Machine Coding rounds—from SOLID interfaces and UML to deadlock-free concurrency.',
      steps: [
        {
          id: 'lld-plan-1',
          phase: labelFor(0),
          title:
            level === 'beginner'
              ? 'OOP Pillars, SOLID Bad vs Good & UML Basics'
              : 'SOLID Extensibility Audit & Strategy Patterns',
          detail:
            'Eliminate brittle if/else chains using Strategy, Factory, and Builder patterns in the interactive OOP & SOLID studio.',
          trackLabel: 'LLD Foundations',
          destination: 'lld-foundations',
          ctaLabel: 'Open SOLID Studio',
        },
        {
          id: 'lld-plan-2',
          phase: labelFor(1),
          title: 'State Machines, Deadlock Prevention & O(1) LRU Internals',
          detail:
            'Manipulate all 6 LLD visual playgrounds—especially Canonical Lock Ordering and HashMap + Doubly Linked List LRU eviction.',
          trackLabel: 'LLD Visuals (6)',
          destination: 'lld-visual',
          ctaLabel: 'Play LLD Visuals',
        },
        {
          id: 'lld-plan-3',
          phase: labelFor(2),
          title: 'Solve 8 Live Code Refactor & Concurrency Labs',
          detail:
            'Fix real extensibility bugs and multi-threaded race conditions across all 8 interactive TypeScript code labs.',
          trackLabel: 'LLD Code Labs (8)',
          destination: 'lld-code',
          ctaLabel: 'Open Code Labs',
        },
        {
          id: 'lld-plan-4',
          phase: labelFor(3),
          title: 'Rehearse Top 8 Machine Coding Prompts & Boss Checks',
          detail:
            'Practice Parking Lot, Rate Limiter, Splitwise, and Elevator blueprints—then clear LLD Stage 02 & Stage 04 Boss Checks.',
          trackLabel: 'Machine Coding (8)',
          destination: 'lld-machine-coding',
          ctaLabel: 'Top 8 Prompts',
        },
      ],
    };
  }

  if (goal === 'hld-scale') {
    return {
      cadence,
      summary:
        'Engineered for distributed High-Level Design rounds—covering capacity math, storage engines, consensus, GenAI RAG/LLM serving, and live AWS architecture.',
      steps: [
        {
          id: 'hld-plan-1',
          phase: labelFor(0),
          title:
            level === 'senior'
              ? 'Tail Latency p99, Availability Math & Edge Routing'
              : 'Single-Server Scaling, Load Balancers & Capacity Math',
          detail:
            'Master Chapters 01–02 in HLD Visual Labs and calibrate your 2-minute estimation instincts with the Capacity Estimator.',
          trackLabel: 'HLD Visuals + Math',
          destination: 'hld-visual',
          ctaLabel: 'Start HLD Visuals',
        },
        {
          id: 'hld-plan-2',
          phase: labelFor(1),
          title: 'Storage Engines, ACID Locks, Sharding & Cache Stampedes',
          detail:
            'Compare SQL vs LSM NoSQL, stop thundering herds with Singleflight, and pass the 8 HLD Architecture Build Labs.',
          trackLabel: 'HLD Build Labs (8)',
          destination: 'hld-builds',
          ctaLabel: 'Open Build Labs',
        },
        {
          id: 'hld-plan-3',
          phase: labelFor(2),
          title: 'Distributed Consensus, GenAI Systems & Live AWS Simulator',
          detail:
            'Simulate Raft elections, Saga + Outbox, RAG + Semantic Caching, and score 85+ on Guided AWS Simulator scenarios.',
          trackLabel: 'AWS Simulator',
          destination: 'simulator',
          ctaLabel: 'Launch Simulator',
        },
        {
          id: 'hld-plan-4',
          phase: labelFor(3),
          title: 'Top 12 Senior HLD Blueprints & 45-Min Mock Drill',
          detail:
            'Walk through WhatsApp, Uber, Stripe, and YouTube schemas, then defend trade-offs in a timed 45-minute Mock Drill.',
          trackLabel: 'HLD Blueprints (12)',
          destination: 'hld-cases',
          ctaLabel: 'Open Case Bank',
        },
      ],
    };
  }

  // Default: Full Loop (HLD + LLD + Quest)
  return {
    cadence,
    summary: `Complete end-to-end interview loop plan (${phaseUnit.toLowerCase()}-by-${phaseUnit.toLowerCase()}) balancing High-Level distributed architecture, Low-Level machine coding, and timed boss drills.`,
    steps: [
      {
        id: 'full-1',
        phase: labelFor(0),
        title:
          level === 'beginner'
            ? 'Core HLD Scaling + OOP/SOLID Foundations'
            : 'Performance Math, Edge APIs & SOLID Strategy Refactors',
        detail:
          'Complete HLD Chapters 01–02 visual labs and clear Stage 01 & Stage 02 Boss Checks on the Gamified Quest Path.',
        trackLabel: 'Quest · Stages 01–02',
        destination: 'quest',
        ctaLabel: 'Start Quest Path',
      },
      {
        id: 'full-2',
        phase: labelFor(1),
        title: 'Databases, Caching, Sharding & GenAI RAG/LLM Serving',
        detail:
          'Master B-Trees, ACID locking, Singleflight caching, RAG Hybrid Search, and LLM Semantic Caching in HLD Visual Labs.',
        trackLabel: 'HLD Track (25 Labs)',
        destination: 'hld-visual',
        ctaLabel: 'Open HLD Labs',
      },
      {
        id: 'full-3',
        phase: labelFor(2),
        title: 'LLD Concurrency, State Machines & Top 8 Machine Coding',
        detail:
          'Solve the 8 LLD code-refactoring labs and rehearse Parking Lot, Rate Limiter, Splitwise, and Elevator class designs.',
        trackLabel: 'LLD Track',
        destination: 'lld-code',
        ctaLabel: 'Open LLD Code Labs',
      },
      {
        id: 'full-4',
        phase: labelFor(3),
        title: 'Live AWS Cloud Simulator + 45-Min Final Boss Drill',
        detail:
          'Pass Guided AWS architectures with Multi-AZ + FinOps discipline, resolve Daily Incident Sprints, and ace the Mock Drill.',
        trackLabel: 'Simulator & Drill',
        destination: 'simulator',
        ctaLabel: 'Launch Simulator',
      },
    ],
  };
}

export const StudyPathGenerator: React.FC<StudyPathGeneratorProps> = ({ onNavigate }) => {
  const [goal, setGoal] = useState<FocusGoal>('full-loop');
  const [timeline, setTimeline] = useState<TimelineMode>('4-weeks');
  const [level, setLevel] = useState<ExperienceLevel>('mid');
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(PLAN_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // ignore storage errors
    }
  }, [checkedIds]);

  const plan = useMemo(
    () => buildPersonalizedPlan(goal, timeline, level),
    [goal, timeline, level]
  );

  const doneCount = plan.steps.filter((s) => checkedIds.includes(s.id)).length;

  const toggleStep = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-7">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-xs font-mono text-blue-700 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              Personalized Study Path Builder
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
              Generate your custom HLD, LLD &amp; GenAI prep roadmap
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Pick your interview focus, timeline, and experience level—we assemble an actionable checklist linked straight into the right interactive labs.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono text-slate-600 tabular-nums shrink-0">
            <Calendar className="w-4 h-4 text-blue-700" />
            <span>{plan.cadence}</span>
          </div>
        </div>

        {/* Interactive Parameter Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700">1. Target Track</div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['full-loop', 'Full Loop (HLD + LLD)'],
                  ['hld-scale', 'HLD & Cloud Scale'],
                  ['lld-coding', 'LLD Machine Coding'],
                  ['genai-systems', 'GenAI & LLM Systems'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setGoal(id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    goal === id
                      ? 'bg-slate-950 text-white border-slate-950'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700">2. Prep Timeline</div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['1-week', '1-Week Sprint'],
                  ['4-weeks', '4-Week Plan'],
                  ['8-weeks', '8-Week Mastery'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTimeline(id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    timeline === id
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700">3. Current Level</div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['beginner', 'Beginner'],
                  ['mid', 'Mid-Level'],
                  ['senior', 'Senior / Staff'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLevel(id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    level === id
                      ? 'bg-slate-950 text-white border-slate-950'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary & Progress */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-600">
          <p className="max-w-3xl leading-relaxed">{plan.summary}</p>
          <div className="flex items-center gap-3 font-mono tabular-nums shrink-0">
            <span className="font-semibold text-slate-900">
              {doneCount} / {plan.steps.length} milestones checked
            </span>
            {doneCount > 0 && (
              <button
                type="button"
                onClick={() => setCheckedIds([])}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Generated 4-Phase Interactive Roadmap */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plan.steps.map((step) => {
            const done = checkedIds.includes(step.id);
            return (
              <div
                key={step.id}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  done
                    ? 'bg-emerald-50/40 border-emerald-300'
                    : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-blue-700 font-semibold">
                      {step.phase} · {step.trackLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleStep(step.id)}
                      className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                        done ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {done ? 'Completed' : 'Mark Done'}
                    </button>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-950">{step.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.detail}</p>
                </div>

                <div className="pt-3 border-t border-slate-200/70 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => onNavigate(step.destination)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer whitespace-nowrap"
                  >
                    {step.ctaLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
