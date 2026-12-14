import { useState } from 'react';
import {
  DESIGN_PATTERNS,
  LLD_RELATIONSHIPS,
  OOP_CONCEPTS,
  SOLID_PRINCIPLES,
  type DesignPattern,
} from '../data/lldCurriculum';

type LldTab = 'oop' | 'solid' | 'patterns' | 'uml';
type PatternCategory = 'All' | DesignPattern['category'];

const LLD_INTERVIEW_STEPS = [
  { step: '01', title: 'Clarify Use Cases & Scope (5m)', detail: 'List 4–5 concrete user actions, actors, and explicitly confirm if concurrency or persistence is required.' },
  { step: '02', title: 'Identify Core Entities & Relationships (10m)', detail: 'Extract nouns as domain classes (ParkingSpot, Ticket, Payment) and map Composition vs Aggregation cleanly.' },
  { step: '03', title: 'Apply SOLID & Design Patterns (10m)', detail: 'Introduce Strategy/State/Factory only where real extensibility exists—never force patterns unnecessarily.' },
  { step: '04', title: 'Write Clean Code & Guard Concurrency (20m)', detail: 'Implement clean interfaces, validate edge cases, and protect shared resources (locks, canonical ordering, atomic state).' },
];

export function LldFundamentalsSection() {
  const [activeTab, setActiveTab] = useState<LldTab>('oop');
  const [solidIdx, setSolidIdx] = useState(0);
  const [patternCat, setPatternCat] = useState<PatternCategory>('All');
  const [selectedPatternId, setSelectedPatternId] = useState<string>(DESIGN_PATTERNS[0].id);

  const solid = SOLID_PRINCIPLES[solidIdx];
  const filteredPatterns =
    patternCat === 'All'
      ? DESIGN_PATTERNS
      : DESIGN_PATTERNS.filter((p) => p.category === patternCat);
  const activePattern =
    filteredPatterns.find((p) => p.id === selectedPatternId) ?? filteredPatterns[0];

  return (
    <section id="lld-fundamentals" className="scroll-mt-20 py-20 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-medium text-blue-700 mb-2">
            Track 03 · Low-Level Design &amp; Machine Coding Foundations
          </p>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
            LLD Fundamentals: OOP, SOLID, Design Patterns &amp; Concurrency
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            While HLD designs distributed architecture across servers, LLD tests how cleanly you
            structure classes, interfaces, extensibility, and thread safety inside a single service.
          </p>
        </div>

        {/* Main LLD Fundamentals Segmented Tabs */}
        <div
          role="tablist"
          aria-label="LLD fundamental topics"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl border border-slate-200 mb-8 w-fit"
        >
          {(
            [
              { id: 'oop', label: '01. OOP Pillars' },
              { id: 'solid', label: '02. SOLID (Bad vs Good)' },
              { id: 'patterns', label: '03. Design Patterns' },
              { id: 'uml', label: '04. Class Relations & Approach' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: OOP PILLARS */}
        {activeTab === 'oop' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {OOP_CONCEPTS.map((item) => (
              <div
                key={item.name}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-xl font-semibold text-slate-900">{item.name}</h3>
                  <p className="text-xs text-blue-700 mt-1.5 font-medium">
                    Analogy: {item.analogy}
                  </p>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">{item.definition}</p>
                  <p className="text-xs text-slate-700 mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 leading-relaxed">
                    <span className="font-semibold text-slate-900">Interview Tip: </span>
                    {item.interviewTip}
                  </p>
                </div>
                <pre className="mt-4 bg-slate-900 text-slate-100 rounded-lg p-4 font-mono text-xs leading-relaxed overflow-x-auto">
                  <code>{item.codeSnippet}</code>
                </pre>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: SOLID PRINCIPLES (BAD VS GOOD) */}
        {activeTab === 'solid' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
            <div className="flex flex-wrap items-center gap-2 pb-6 border-b border-slate-200">
              {SOLID_PRINCIPLES.map((item, idx) => (
                <button
                  key={item.letter}
                  type="button"
                  onClick={() => setSolidIdx(idx)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 ${
                    idx === solidIdx
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span className="font-mono text-xs opacity-80">{item.letter}</span>
                  <span>{item.name.split(' (')[0]}</span>
                </button>
              ))}
            </div>

            <div className="py-6">
              <div className="text-xs font-mono text-blue-700 mb-1">
                Principle {solid.letter} of SOLID
              </div>
              <h3 className="text-2xl font-semibold text-slate-900">{solid.name}</h3>
              <p className="text-base font-medium text-slate-800 mt-1.5">{solid.oneLiner}</p>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed max-w-3xl">
                {solid.whyItMatters}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <div className="text-xs font-semibold text-red-700 mb-2">
                  Violation (Brittle Design)
                </div>
                <pre className="bg-slate-900 text-slate-100 rounded-lg p-5 font-mono text-xs leading-relaxed overflow-x-auto border border-red-900/40">
                  <code>{solid.badCode}</code>
                </pre>
              </div>
              <div>
                <div className="text-xs font-semibold text-emerald-700 mb-2">
                  Clean Refactor (Interview-Ready)
                </div>
                <pre className="bg-slate-900 text-slate-100 rounded-lg p-5 font-mono text-xs leading-relaxed overflow-x-auto border border-emerald-900/40">
                  <code>{solid.goodCode}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ESSENTIAL DESIGN PATTERNS */}
        {activeTab === 'patterns' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
                {(['All', 'Creational', 'Structural', 'Behavioral'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPatternCat(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      patternCat === cat
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {filteredPatterns.length} interview-critical patterns
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6">
              <div className="lg:col-span-4 space-y-2">
                {filteredPatterns.map((p) => {
                  const active = p.id === activePattern.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPatternId(p.id)}
                      className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-900 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className={`text-xs ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                        {p.category}
                      </div>
                      <div className="text-sm font-semibold mt-0.5">{p.name}</div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-6">
                <div className="text-xs text-slate-500">
                  {activePattern.category} Pattern
                </div>
                <h3 className="text-2xl font-semibold text-slate-900 mt-1">
                  {activePattern.name}
                </h3>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">
                  {activePattern.intent}
                </p>

                <div className="mt-4 p-4 bg-white border border-slate-200 rounded-lg text-sm">
                  <span className="font-semibold text-blue-700">Where to Use in LLD Interviews: </span>
                  <span className="text-slate-700">{activePattern.lldUseCases}</span>
                </div>

                <pre className="mt-5 bg-slate-900 text-slate-100 rounded-lg p-5 font-mono text-xs leading-relaxed overflow-x-auto">
                  <code>{activePattern.codeSnippet}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CLASS RELATIONSHIPS & 4-STEP LLD INTERVIEW APPROACH */}
        {activeTab === 'uml' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {LLD_RELATIONSHIPS.map((rel) => (
                <div
                  key={rel.title}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="font-mono text-sm font-semibold text-blue-700 mb-2">
                      {rel.symbol}
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">{rel.title}</h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">{rel.meaning}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                    <span className="font-medium text-slate-800">Example: </span>
                    {rel.example}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
              <h3 className="text-xl font-semibold text-slate-900 mb-1">
                How to Structure Any 45-Minute LLD / Machine Coding Interview
              </h3>
              <p className="text-sm text-slate-600 mb-6">
                Follow this repeatable blueprint so you never freeze when asked to design a class
                hierarchy on a blank IDE or whiteboard.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {LLD_INTERVIEW_STEPS.map((s) => (
                  <div key={s.step} className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="font-mono text-xs text-blue-700 font-semibold">
                      Step {s.step}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 mt-1">{s.title}</div>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{s.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
