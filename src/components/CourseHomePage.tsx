import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Flame,
  Layers,
  Play,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import heroBlueprintImg from '../assets/images/hero_architecture_studio_1797227859299.jpg';
import studioDeskImg from '../assets/images/course_simulator_showcase_1797227863428.jpg';
import { StudyPathGenerator } from './StudyPathGenerator';

export type CourseDestination =
  | 'quest'
  | 'hld-visual'
  | 'hld-builds'
  | 'hld-cases'
  | 'hld-estimator'
  | 'lld-visual'
  | 'lld-foundations'
  | 'lld-code'
  | 'lld-machine-coding'
  | 'simulator'
  | 'drill';

interface CourseHomePageProps {
  onNavigate: (dest: CourseDestination) => void;
  hldVisualMasteredCount: number;
  lldVisualMasteredCount: number;
  solvedGuidedCount: number;
  totalXp: number;
  rankTitle: string;
  clearedStagesCount: number;
  streakDays: number;
}

interface SyllabusModule {
  code: string;
  track: 'HLD' | 'LLD';
  title: string;
  summary: string;
  duration: string;
  destination: CourseDestination;
  lessons: string[];
}

const SYLLABUS_MODULES: SyllabusModule[] = [
  {
    code: 'HLD 01',
    track: 'HLD',
    title: 'Scaling, Tail Latency & Capacity Math',
    summary:
      'Move from a single web server to stateless auto-scaling fleets while mastering p99 fan-out amplification, availability nines, and 2-minute estimation math.',
    duration: '4 visual labs + calculator · 45 min',
    destination: 'hld-visual',
    lessons: [
      'Vertical vs Horizontal Scaling & Direct S3 Presigned Uploads',
      'Latency vs Throughput, Queueing Knees & Fan-Out p99 Amplification',
      'Availability Nines (99.9% vs 99.999%) & Series vs Parallel Redundancy',
      'Back-of-the-Envelope Capacity Workbench (DAU → Peak QPS → 5-Year Storage)',
    ],
  },
  {
    code: 'HLD 02',
    track: 'HLD',
    title: 'Networking, Load Balancing, CDN & APIs',
    summary:
      'Architect resilient edge routing with L4/L7 load balancers, Anycast CDN shielding, API Gateway JWT revocation, keyset pagination, and real-time protocols.',
    duration: '5 visual labs · 60 min',
    destination: 'hld-visual',
    lessons: [
      'Load Balancing Algorithms (Round Robin, Least Connections, Health Checks)',
      'DNS Resolution, Anycast CDN Edge PoPs & Origin Cache Shielding',
      'API Gateway, Stateless JWT vs Redis Sessions & Token Revocation',
      'API Pagination: Fixing SQL Offset Drift with Keyset Cursors',
      'Short Polling vs Long Polling vs SSE vs Full-Duplex WebSockets',
    ],
  },
  {
    code: 'HLD 03',
    track: 'HLD',
    title: 'Databases, Storage Engines, ACID & Caching',
    summary:
      'Pick the right database engine for any read/write profile, eliminate lost updates with locking, tame replica lag, and stop 50-request cache stampedes.',
    duration: '5 visual labs · 75 min',
    destination: 'hld-visual',
    lessons: [
      'SQL vs Document vs Wide-Column LSM vs Graph Workload Benchmarks',
      'Database Indexing: B-Tree Seeks vs Full Table Scans & Write Amplification',
      'ACID Transactions, Lost Updates, SELECT FOR UPDATE & Optimistic Locking',
      'Primary-Replica Lag, Read-Your-Writes & Horizontal Sharding with Salting',
      'Cache-Aside, Write-Through & Singleflight Cache Stampede Protection',
    ],
  },
  {
    code: 'HLD 04',
    track: 'HLD',
    title: 'Distributed Systems, GenAI / LLM Scale, AWS Simulator & Top 12 Case Studies',
    summary:
      'Handle partitions, Saga rollbacks, Raft consensus, RAG vector search, and LLM KV-cache serving—then wire live AWS topologies with real EC2/RDS SKUs and study 12 senior HLD blueprints.',
    duration: '11 visual labs + 8 build labs + 6 AWS scenarios + 12 blueprints',
    destination: 'simulator',
    lessons: [
      'CAP Theorem, Consistent Hashing vNodes, Rate Limiters & Circuit Breakers',
      '2PC vs Saga + Outbox, Idempotent Payment Retries & Raft Leader Election',
      'RAG & Vector Search (HNSW vs Flat, Hybrid BM25 + Cross-Encoder Rerank)',
      'LLM Serving Architecture: Semantic Cache, Continuous Batching & KV-Cache VRAM',
      '6 Guided AWS Simulator Architectures with 100-Point Rubric & FinOps Bill',
      '8 Interactive HLD Architecture Build Labs + Top 12 Senior HLD Blueprints',
    ],
  },
  {
    code: 'LLD 01',
    track: 'LLD',
    title: 'OOP Pillars, SOLID Principles & UML Class Modeling',
    summary:
      'Break out of rigid god-classes and nested if/else chains by modeling crisp domain entities, interfaces, composition boundaries, and clean UML relationships.',
    duration: 'Interactive OOP/SOLID Studio + visual lab · 50 min',
    destination: 'lld-foundations',
    lessons: [
      'Encapsulation, Abstraction, Polymorphism & Composition Over Inheritance',
      'SOLID Side-by-Side (Bad vs Good Code for SRP, OCP, LSP, ISP, DIP)',
      'Visual SOLID Strategy Refactoring Playground (Plug-in Payment Providers)',
      'UML Class Relationships: Composition, Aggregation, Association & Dependency',
    ],
  },
  {
    code: 'LLD 02',
    track: 'LLD',
    title: 'GoF Design Patterns & Thread-Safe Concurrency',
    summary:
      'Visualize exactly when Strategy, State, Observer, Factory, and Builder clarify real systems—and prevent multi-threaded deadlocks and cache races.',
    duration: '5 visual pattern labs + pattern catalog · 65 min',
    destination: 'lld-visual',
    lessons: [
      'State Machine Pattern Visualizer (Vending Machine & Order Lifecycles)',
      'Concurrency Deadlock Simulator vs Canonical Lock Ordering',
      'Observer Pub/Sub Event Bus & Decoupled Notification Pipelines',
      'Factory Method & Fluent Builder Patterns for Complex Domain Objects',
      'O(1) LRU Cache Internals (HashMap + Doubly Linked List Live Tracer)',
    ],
  },
  {
    code: 'LLD 03',
    track: 'LLD',
    title: '8 Code Refactor Labs & Top 8 Machine Coding Prompts',
    summary:
      'Fix real concurrency bugs and extensibility flaws in interactive TypeScript labs, then master the 8 machine-coding rounds asked at top engineering orgs.',
    duration: '8 interactive code labs + 8 full machine coding blueprints',
    destination: 'lld-code',
    lessons: [
      '8 Guided Code Refactoring & Unit/Concurrency Testing Labs',
      'Design a Multi-Floor Parking Lot (Strategy + Atomic Spot Allocation)',
      'Design a Thread-Safe Distributed Rate Limiter (Token Bucket / Sliding Window)',
      'Design Splitwise Expense Sharing & Minimum-Cash-Flow Settlement',
      'Design an Elevator Dispatch Controller (SCAN Scheduling + State Machine)',
      'Design Chess, Logging Framework, Pub-Sub Queue & Movie Ticket Booking',
    ],
  },
];

const FAQS = [
  {
    q: 'Why are High-Level Design (HLD) and Low-Level Design (LLD) separated into two dedicated tracks?',
    a: 'Interview loops evaluate them completely differently. HLD tests distributed architecture across machines—databases, caching, sharding, consensus, p99 latency, and cloud costs. LLD tests clean class architecture inside a single service—SOLID extensibility, GoF design patterns, domain modeling, and thread-safe locks. Separating them lets you focus deeply on whichever round is next.',
  },
  {
    q: 'How is SystemForge Studio different from passive video courses or PDF books?',
    a: 'Reading diagrams feels easy until an interviewer asks what breaks at 5x load or under two concurrent threads. Here, every HLD and LLD concept is an interactive playground: you trigger cache stampedes, kill Raft leaders, fix real SOLID/deadlock bugs in code labs, and wire live AWS topologies graded on a 100-point rubric.',
  },
  {
    q: 'Is this built for mid-level engineers starting from zero, or Senior / Staff loops?',
    a: 'Both. Module HLD 01 and LLD 01 start from first principles—single-server scaling, p99 latency math, and OOP/SOLID basics—then progress all the way into Raft consensus, Saga + Outbox, AWS FinOps instance sizing, multi-threaded machine coding, and 45-minute mock drills.',
  },
  {
    q: 'How does the Gamified Quest Path track my progress across HLD and LLD?',
    a: 'Every interactive visual lab, build lab, code refactor lab, AWS simulator scenario, Stage Boss Check, and Production Incident Sprint awards verifiable XP. Your XP, Architect Rank (Lv.1–Lv.6), study streak, and 8 Mastery Medals update automatically as you practice.',
  },
  {
    q: 'Do I need to install anything or set up an AWS account to start?',
    a: 'No. Every distributed simulation, cloud architecture canvas, LLD code refactoring lab, and timed mock drill runs directly inside your browser with your progress saved locally.',
  },
];

const ENROLL_STORAGE_KEY = 'sf-course-early-access-v1';

export const CourseHomePage: React.FC<CourseHomePageProps> = ({
  onNavigate,
  hldVisualMasteredCount,
  lldVisualMasteredCount,
  solvedGuidedCount,
  totalXp,
  rankTitle,
  clearedStagesCount,
  streakDays,
}) => {
  const [syllabusTrack, setSyllabusTrack] = useState<'ALL' | 'HLD' | 'LLD'>('ALL');
  const [openModuleCode, setOpenModuleCode] = useState<string>('HLD 01');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const [email, setEmail] = useState('');
  const [role, setRole] = useState('HLD + LLD Full Loop Prep');
  const [formError, setFormError] = useState<string | null>(null);
  const [reservedEmail, setReservedEmail] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(ENROLL_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const visibleModules =
    syllabusTrack === 'ALL'
      ? SYLLABUS_MODULES
      : SYLLABUS_MODULES.filter((m) => m.track === syllabusTrack);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSyllabusFilter = (next: 'ALL' | 'HLD' | 'LLD') => {
    setSyllabusTrack(next);
    const matching =
      next === 'ALL' ? SYLLABUS_MODULES : SYLLABUS_MODULES.filter((m) => m.track === next);
    if (matching.length > 0 && !matching.some((m) => m.code === openModuleCode)) {
      setOpenModuleCode(matching[0].code);
    }
  };

  const handleReserveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!emailValid) {
      setFormError('Enter a valid work or personal email address.');
      return;
    }
    setFormError(null);
    setReservedEmail(trimmed);
    try {
      window.localStorage.setItem(ENROLL_STORAGE_KEY, trimmed);
    } catch {
      // ignore storage issues
    }
  };

  return (
    <div className="bg-slate-50 text-slate-900">
      {/* ===================================================================== */}
      {/* 1. HERO SECTION: Balanced 2-Column Split + 4-Column Proof Strip       */}
      {/* ===================================================================== */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-12 pb-14 lg:pt-16 lg:pb-16 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-mono text-blue-700 tracking-wide">
                Two Dedicated Engineering Tracks · High-Level Design (HLD) &amp; Low-Level Design (LLD)
              </p>

              <h1
                className="font-display font-bold tracking-tight text-slate-950 leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.25rem, 3.8vw, 3.45rem)',
                  textWrap: 'balance',
                }}
              >
                Master Both HLD Architecture and LLD Machine Coding by Building Live.
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                Stop piecing together outdated PDFs and disconnected YouTube playlists. Train on two cleanly separated tracks—an interactive distributed-systems HLD studio with live AWS simulation, and a hands-on LLD machine-coding workbench for SOLID, patterns, and thread-safe code.
              </p>

              {/* Single Dominant Primary CTA + Quiet Secondary Link */}
              <div className="flex flex-wrap items-center gap-5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('quest')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <Play className="w-4 h-4" />
                  Start Gamified Quest Path
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('tracks-section')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Compare HLD vs LLD Tracks
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Quiet Unboxed Progress / Trust Metadata */}
              <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span>Runs in browser with zero setup</span>
                <span aria-hidden="true">·</span>
                <span>Gamified XP ranks &amp; Stage Boss checks</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-emerald-700 font-medium tabular-nums">
                  {rankTitle} · {totalXp.toLocaleString()} XP · HLD {hldVisualMasteredCount}/25 · LLD{' '}
                  {lldVisualMasteredCount}/6 · AWS {solvedGuidedCount}/6
                </span>
              </div>
            </div>

            {/* Right Focal Visual */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="relative flex-1 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 flex flex-col justify-between min-h-[300px]">
                <img
                  src={heroBlueprintImg}
                  alt="Isometric distributed cloud architecture blueprint showing multi-AZ regions, load balancers, cache tiers, and replicated databases"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover flex-1"
                />
                <div className="bg-white/95 border-t border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-900">Live HLD AWS Simulator</span>
                    <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                    <span className="font-mono text-[11px]">EC2/RDS SKUs · Multi-AZ · 5x Chaos</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('simulator')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap cursor-pointer"
                  >
                    Open Live Canvas
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Quantitative Proof Strip Below Hero Split */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-slate-200">
            <div>
              <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums">
                25 + 12
              </div>
              <div className="text-sm font-semibold text-slate-800 mt-1">
                HLD &amp; GenAI Labs + Case Studies
              </div>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Live distributed &amp; LLM serving simulations plus Top 12 senior HLD blueprints.
              </p>
            </div>

            <div>
              <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums">
                6 + 100pt
              </div>
              <div className="text-sm font-semibold text-slate-800 mt-1">
                Guided AWS Cloud Scenarios
              </div>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Real AWS hardware tiers, Multi-AZ failover, regional pricing, and FinOps bills.
              </p>
            </div>

            <div>
              <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums">
                14 + 8
              </div>
              <div className="text-sm font-semibold text-slate-800 mt-1">
                LLD Visual, Code &amp; Coding Rounds
              </div>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                6 pattern visualizers, 8 live code refactor labs, and Top 8 machine coding designs.
              </p>
            </div>

            <div>
              <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums">
                45 min
              </div>
              <div className="text-sm font-semibold text-slate-800 mt-1">
                Timed Mock Interview Drill
              </div>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Rehearse real scope framing, estimation math, and follow-up trade-off defense.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. TWO SEPARATED FLAGSHIP TRACKS: HLD TRACK vs LLD TRACK              */}
      {/* ===================================================================== */}
      <section id="tracks-section" className="max-w-[1320px] mx-auto px-5 sm:px-8 py-18 space-y-10">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-mono text-blue-700">Two Distinct Interview Rounds</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            Cleanly separated HLD and LLD tracks—each with its own interactive engine
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            High-Level Design evaluates how services scale across machines; Low-Level Design evaluates how cleanly classes collaborate inside one service. Train each skill in a dedicated studio built specifically for it.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* TRACK 01: HIGH-LEVEL DESIGN (HLD) */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-7 sm:p-8 flex flex-col justify-between gap-7">
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-blue-700 font-semibold">Track 01 · High-Level Design (HLD)</span>
                <span className="text-slate-500">Macro Architecture · Cloud Scale</span>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-2xl font-bold text-slate-950">
                  Distributed Systems, Storage Engines &amp; AWS Architecture
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Master how production systems handle 100k+ RPS, network partitions, hot shards, cache stampedes, and regional failovers while staying inside cloud cost budgets.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-100 text-xs">
                <div>
                  <div className="font-mono font-bold text-lg text-slate-950 tabular-nums">25 Labs</div>
                  <div className="text-slate-600">Interactive HLD &amp; GenAI visual labs across 5 chapters</div>
                </div>
                <div>
                  <div className="font-mono font-bold text-lg text-slate-950 tabular-nums">8 Builds</div>
                  <div className="text-slate-600">Guided topology wiring labs with constraint tests</div>
                </div>
                <div>
                  <div className="font-mono font-bold text-lg text-slate-950 tabular-nums">6 AWS</div>
                  <div className="text-slate-600">Live cloud simulator scenarios with 100-pt rubric</div>
                </div>
                <div>
                  <div className="font-mono font-bold text-lg text-slate-950 tabular-nums">12 Cases</div>
                  <div className="text-slate-600">WhatsApp, Uber, Twitter, Stripe, YouTube &amp; more</div>
                </div>
              </div>

              <ul className="space-y-2 text-xs text-slate-700">
                {[
                  'Scaling, p99 latency math, availability nines & capacity estimator',
                  'Load balancers, Anycast CDN, JWT auth, cursor pagination & WebSockets',
                  'SQL vs LSM NoSQL, B-Tree indexing, ACID locks, sharding & Singleflight',
                  'CAP, Raft consensus, Saga + Outbox, RAG Vector Search & LLM Semantic Cache',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigate('hld-visual')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Layers className="w-4 h-4" />
                Enter HLD Track
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('simulator')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap cursor-pointer"
              >
                Open AWS Simulator
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* TRACK 02: LOW-LEVEL DESIGN (LLD) */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-7 sm:p-8 flex flex-col justify-between gap-7">
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-blue-700 font-semibold">Track 02 · Low-Level Design (LLD)</span>
                <span className="text-slate-500">Class Design · Machine Coding</span>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-2xl font-bold text-slate-950">
                  SOLID OOP Architecture, Design Patterns &amp; Thread-Safe Code
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Learn how to turn ambiguous 45-minute machine-coding prompts into clean, extensible class hierarchies with zero lock deadlocks and rock-solid edge-case handling.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-100 text-xs">
                <div>
                  <div className="font-mono font-bold text-lg text-slate-950 tabular-nums">6 Visuals</div>
                  <div className="text-slate-600">Animated SOLID, State, Deadlock, Observer &amp; LRU labs</div>
                </div>
                <div>
                  <div className="font-mono font-bold text-lg text-slate-950 tabular-nums">4 Guides</div>
                  <div className="text-slate-600">OOP pillars, SOLID Bad vs Good, GoF Patterns &amp; UML</div>
                </div>
                <div>
                  <div className="font-mono font-bold text-lg text-slate-950 tabular-nums">8 Code Labs</div>
                  <div className="text-slate-600">Live refactoring &amp; thread-safety test challenges</div>
                </div>
                <div>
                  <div className="font-mono font-bold text-lg text-slate-950 tabular-nums">8 Prompts</div>
                  <div className="text-slate-600">Parking Lot, Rate Limiter, Splitwise, Elevator &amp; Chess</div>
                </div>
              </div>

              <ul className="space-y-2 text-xs text-slate-700">
                {[
                  'OOP Pillars & Composition over Inheritance with interview tips',
                  'SOLID refactoring with side-by-side bad vs clean production code',
                  'Strategy, State Machine, Observer, Factory, Builder & O(1) LRU Cache',
                  'Concurrency edge cases: canonical lock ordering & atomic reservations',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigate('lld-visual')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Code2 className="w-4 h-4" />
                Enter LLD Track
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('lld-machine-coding')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap cursor-pointer"
              >
                Browse Top 8 Machine Coding
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Gamified Learning Track Spotlight Banner */}
        <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="text-blue-700 font-semibold">
                  Gamified Progression Engine · Zero-to-Staff Campaign
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-slate-500">6 Stages · 3-Shield Boss Checks · Incident Sprints</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-slate-950">
                Stay consistent with XP ranks, daily incident sprints, and playable stage bosses
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Most self-paced courses stall in week two. Our Gamified Quest Path links both your HLD and LLD tracks into a 6-stage engineering campaign—awarding verifiable XP for every lab mastered, challenging you with 3-shield Stage Boss Checks, and sharpening on-call instincts with daily SEV-1/SEV-2 incident sprints.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('quest')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Trophy className="w-4 h-4" />
                  Open Gamified Quest Path
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  Your Status: {rankTitle} ({totalXp.toLocaleString()} XP) · {clearedStagesCount}/6
                  Stages · {streakDays}d Streak
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4 pt-4 lg:pt-0 lg:pl-8 lg:border-l border-slate-200">
              <div className="space-y-1">
                <div className="text-xs font-mono text-blue-700 font-semibold flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5" />
                  6 Architect Ranks
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Climb from Lv.1 Junior Builder to Lv.6 Principal Fellow with transparent XP ledgers.
                </p>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-mono text-blue-700 font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  3-Shield Bosses
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Defend 3 rapid architecture &amp; concurrency scenarios per stage without losing SLA.
                </p>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-mono text-amber-700 font-semibold flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  Incident Sprints
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Triage live cache stampedes, thread deadlocks &amp; shard hotspots for +75 XP.
                </p>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-mono text-emerald-700 font-semibold flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  8 Mastery Medals
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Unlock dual-track credentials backed by actual lab and simulator completions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. PROOF / COMPARISON: Why Interactive Beats Static Courses           */}
      {/* ===================================================================== */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col">
              <div className="flex-1 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[280px]">
                <img
                  src={studioDeskImg}
                  alt="Minimalist engineering desk with hand-drawn architecture sketches and drafting pen"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-mono text-blue-700">Built for Real Interview Loops</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                  Stop memorizing box-and-arrow diagrams that fall apart on the first follow-up
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  HLD interviewers probe what breaks at 5x traffic or double the AWS bill. LLD interviewers change a requirement mid-session to see if your classes bend or break. SystemForge trains both instincts interactively.
                </p>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                      <th className="py-3 px-4">Interview Dimension</th>
                      <th className="py-3 px-4">Static Video / PDF Courses</th>
                      <th className="py-3 px-4 text-blue-800">SystemForge Studio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-900">HLD &amp; GenAI Fundamentals</td>
                      <td className="py-3 px-4 text-slate-500">Frozen slides &amp; text blocks</td>
                      <td className="py-3 px-4 text-slate-900 font-medium">
                        25 live distributed &amp; LLM playgrounds + study notes &amp; quizzes
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-900">Cloud Sizing &amp; Cost</td>
                      <td className="py-3 px-4 text-slate-500">Hand-waved or omitted</td>
                      <td className="py-3 px-4 text-slate-900 font-medium">
                        Real AWS SKUs, Multi-AZ, regions &amp; FinOps bill
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-900">LLD &amp; Machine Coding</td>
                      <td className="py-3 px-4 text-slate-500">Sold separately as static code dumps</td>
                      <td className="py-3 px-4 text-slate-900 font-medium">
                        Dedicated LLD track: 6 visualizers + 8 refactor labs + Top 8 prompts
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-900">Interview Pacing</td>
                      <td className="py-3 px-4 text-slate-500">No timed rehearsal or grading</td>
                      <td className="py-3 px-4 text-slate-900 font-medium">
                        100-pt simulator rubric + 45-min timed mock drill
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3B. PERSONALIZED STUDY PATH GENERATOR                                 */}
      {/* ===================================================================== */}
      <section id="study-path-section" className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-18">
          <StudyPathGenerator onNavigate={onNavigate} />
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. FILTERABLE 7-MODULE SYLLABUS EXPLORER (HLD & LLD SEPARATED)        */}
      {/* ===================================================================== */}
      <section
        id="curriculum-section"
        className="max-w-[1320px] mx-auto px-5 sm:px-8 py-18 space-y-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-mono text-blue-700">Complete Course Syllabus</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
              7 structured modules: 4 HLD architecture modules + 3 LLD coding modules
            </h2>
            <p className="text-sm text-slate-600">
              Filter by track to inspect every interactive lab inside HLD or LLD, and click any module to jump straight into its live workspace.
            </p>
          </div>

          {/* Interactive Track Syllabus Filter */}
          <div className="inline-flex items-center p-1 rounded-xl bg-white border border-slate-200 self-start">
            {(
              [
                ['ALL', 'All Modules (7)'],
                ['HLD', 'HLD Track (4)'],
                ['LLD', 'LLD Track (3)'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => handleSyllabusFilter(key)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  syllabusTrack === key
                    ? 'bg-slate-950 text-white'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {visibleModules.map((mod) => {
            const isOpen = openModuleCode === mod.code;
            return (
              <div
                key={mod.code}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenModuleCode(isOpen ? '' : mod.code)}
                  className="w-full px-6 py-5 flex items-start sm:items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-mono">
                      <span className="text-blue-700 font-semibold">{mod.code}</span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="text-slate-700 font-medium">
                        {mod.track === 'HLD' ? 'High-Level Design' : 'Low-Level Design'}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="text-slate-500">{mod.duration}</span>
                    </div>
                    <div className="font-display text-lg font-bold text-slate-950">{mod.title}</div>
                    <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                      {mod.summary}
                    </p>
                  </div>
                  <div className="shrink-0 text-slate-400 mt-1 sm:mt-0">
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-5 pt-2 border-t border-slate-100 bg-slate-50/50 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {mod.lessons.map((lesson, lIdx) => (
                        <div
                          key={lesson}
                          className="flex items-start gap-2.5 text-xs text-slate-700 py-1.5"
                        >
                          <span className="font-mono text-[11px] font-semibold text-blue-700 shrink-0 mt-0.5 tabular-nums">
                            {mod.code}.{lIdx + 1}
                          </span>
                          <span className="leading-relaxed">{lesson}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70">
                      <span className="text-xs text-slate-500">
                        {mod.track === 'HLD'
                          ? 'Includes live distributed simulation, trade-off table, and interview quiz.'
                          : 'Includes interactive pattern visualizer, clean TypeScript code, and edge-case checklist.'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate(mod.destination)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                      >
                        Launch {mod.track} Module
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. FAQ + EARLY ACCESS & NEW LAB UPDATES                               */}
      {/* ===================================================================== */}
      <section id="enroll-section" className="bg-white border-t border-slate-200">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left: Engineering Learner FAQs */}
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-mono text-blue-700">Frequently Asked Questions</p>
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950">
                  Common questions about the HLD, LLD &amp; Quest tracks
                </h2>
              </div>

              <div className="divide-y divide-slate-200 border border-slate-200 bg-white rounded-xl overflow-hidden">
                {FAQS.map((item, idx) => {
                  const open = openFaqIdx === idx;
                  return (
                    <div key={item.q} className="px-5">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(open ? null : idx)}
                        className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                      >
                        <span className="text-sm font-semibold text-slate-900">{item.q}</span>
                        {open ? (
                          <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                      </button>
                      {open && (
                        <p className="pb-4 text-xs text-slate-600 leading-relaxed">{item.a}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Course Updates & Early-Access Capture Card */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-7 space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-mono text-blue-700 font-semibold">
                  Course Updates &amp; New Lab Releases
                </p>
                <h3 className="font-display text-xl font-bold text-slate-950">
                  Get notified when new HLD &amp; LLD modules drop
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Explore the full HLD Track (including GenAI RAG &amp; LLM serving labs), LLD Track, Personalized Study Path, Gamified Quest Path, and AWS Simulator right now—leave your email for notifications as new capstone simulations drop.
                </p>
              </div>

              {reservedEmail ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    Subscribed for updates ({reservedEmail})
                  </div>
                  <p className="text-xs text-emerald-900/80 leading-relaxed">
                    You&apos;re on the list for new interactive scenarios and course releases. Jump straight into any workspace below.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate('quest')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                    >
                      Start Quest Path
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('hld-visual')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                    >
                      HLD Track
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReservedEmail(null);
                        setEmail('');
                        try {
                          window.localStorage.removeItem(ENROLL_STORAGE_KEY);
                        } catch {
                          // ignore
                        }
                      }}
                      className="text-xs text-slate-500 hover:text-slate-800 px-2 py-1 cursor-pointer"
                    >
                      Use different email
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleReserveSubmit} noValidate className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="course-email"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Work or personal email
                    </label>
                    <input
                      id="course-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="engineer@company.com"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                    />
                    {formError && (
                      <p className="text-xs text-rose-600 font-medium">{formError}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="course-goal"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      What track are you focusing on?
                    </label>
                    <select
                      id="course-goal"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-blue-600"
                    >
                      <option value="HLD + LLD Full Loop Prep">HLD + LLD Full Interview Loop</option>
                      <option value="HLD Distributed Systems & AWS">High-Level Design &amp; Cloud Scale</option>
                      <option value="LLD Machine Coding & Patterns">Low-Level Design &amp; Machine Coding</option>
                      <option value="Gamified Quest Campaign">Gamified Quest Path &amp; Mock Drills</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors cursor-pointer"
                  >
                    Join Release Updates
                  </button>

                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Zero spam. Only major new HLD, LLD, and simulator lab releases.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
