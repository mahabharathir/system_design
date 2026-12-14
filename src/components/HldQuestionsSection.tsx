import { useMemo, useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronUp, Copy, Search } from 'lucide-react';
import { HLD_QUESTIONS, type HldQuestion } from '../data/hldFundamentals';

interface HldQuestionsSectionProps {
  practicedIds: string[];
  onTogglePracticed: (id: string) => void;
  onOpenSimulator?: () => void;
}

type DifficultyFilter = 'All' | HldQuestion['difficulty'];
type SolutionTab = 'overview' | 'architecture' | 'tradeoffs';

export function HldQuestionsSection({
  practicedIds,
  onTogglePracticed,
  onOpenSimulator,
}: HldQuestionsSectionProps) {
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(HLD_QUESTIONS[0].id);
  const [activeTab, setActiveTab] = useState<SolutionTab>('overview');
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopySnippet = (id: string, snippet: string) => {
    try {
      navigator.clipboard?.writeText(snippet);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // ignore clipboard errors in restricted frames
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HLD_QUESTIONS.filter((item) => {
      const matchesDiff = difficulty === 'All' || item.difficulty === difficulty;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.companies.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q);
      return matchesDiff && matchesQuery;
    });
  }, [difficulty, query]);

  const activeQuestion =
    filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? HLD_QUESTIONS[0];

  const isPracticed = practicedIds.includes(activeQuestion.id);

  return (
    <section id="hld-questions" className="scroll-mt-20 py-10 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-mono text-blue-700 mb-1.5">
              HLD Case Bank · 12 Senior System Design Blueprints
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Top 12 Most-Asked High-Level Design Interviews
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              From foundational URL Shorteners and Distributed Rate Limiters to Staff-level Uber, Stripe, Notion, and YouTube architectures—complete with scope, math, schema, and follow-up drills.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <span className="text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap">
              {practicedIds.length} / {HLD_QUESTIONS.length} practiced
            </span>
            {onOpenSimulator && (
              <button
                type="button"
                onClick={onOpenSimulator}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 whitespace-nowrap cursor-pointer"
              >
                Draw on Live Simulator
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl border border-slate-200 w-fit">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficulty(level)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  difficulty === level
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {level}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by topic or company..."
              aria-label="Search HLD interview questions"
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center bg-slate-50 border border-slate-200 rounded-xl">
            <p className="text-sm font-medium text-slate-800">
              No HLD questions match &ldquo;{query}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setDifficulty('All');
              }}
              className="mt-3 px-4 py-2 text-xs font-semibold text-blue-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Question List */}
            <div className="lg:col-span-4 space-y-2 lg:max-h-[700px] lg:overflow-y-auto lg:pr-1">
              {filtered.map((q) => {
                const active = q.id === activeQuestion.id;
                const done = practicedIds.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(q.id);
                      setActiveTab('overview');
                      setShowFollowUp(false);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50/70 text-slate-900 border-slate-200 hover:bg-slate-100/70'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between gap-2 text-xs ${
                        active ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      <span className="font-mono tabular-nums">
                        {q.number} · {q.difficulty}
                      </span>
                      {done && (
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            active ? 'text-emerald-300' : 'text-emerald-700'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          Done
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-sm font-semibold leading-snug">{q.title}</div>
                    <div
                      className={`mt-1 text-xs truncate ${
                        active ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {q.category}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Solution Blueprint Workbench */}
            <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-6 md:p-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-blue-700">{activeQuestion.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeQuestion.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeQuestion.companies}</span>
                  </div>
                  <h3 className="text-2xl font-semibold text-slate-900 mt-1.5">
                    {activeQuestion.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {activeQuestion.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onTogglePracticed(activeQuestion.id)}
                  className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                    isPracticed
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-white text-slate-900 border border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  {isPracticed ? 'Practiced' : 'Mark Practiced'}
                </button>
              </div>

              {/* Solution Section Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg w-fit mt-5 mb-6">
                {(
                  [
                    { id: 'overview', label: 'Requirements & Math' },
                    { id: 'architecture', label: 'Architecture & Schema' },
                    { id: 'tradeoffs', label: 'Trade-Offs & Follow-Up' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === tab.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white border border-slate-200 rounded-lg p-5">
                      <h4 className="text-xs font-semibold text-slate-500 mb-3">
                        Functional Requirements
                      </h4>
                      <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                        {activeQuestion.functionalReqs.map((r, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="font-mono text-xs text-blue-700 mt-0.5 tabular-nums">
                              0{i + 1}.
                            </span>
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-lg p-5">
                      <h4 className="text-xs font-semibold text-slate-500 mb-3">
                        Non-Functional Targets
                      </h4>
                      <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                        {activeQuestion.nonFunctionalReqs.map((r, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="font-mono text-xs text-emerald-700 mt-0.5 tabular-nums">
                              0{i + 1}.
                            </span>
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="bg-slate-900 text-slate-100 rounded-lg p-5">
                    <div className="text-xs font-mono text-slate-400 mb-1.5">
                      Back-of-the-Envelope Scale Estimate
                    </div>
                    <p className="font-mono text-xs leading-relaxed text-sky-200">
                      {activeQuestion.estimationSummary}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'architecture' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activeQuestion.coreComponents.map((comp) => (
                      <div
                        key={comp.name}
                        className="bg-white border border-slate-200 rounded-lg p-4"
                      >
                        <div className="text-sm font-semibold text-slate-900">{comp.name}</div>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{comp.role}</p>
                      </div>
                    ))}
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h4 className="text-xs font-semibold text-slate-500">
                        {activeQuestion.dataModelTitle}
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopySnippet(activeQuestion.id, activeQuestion.dataModelSnippet)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        {copiedId === activeQuestion.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy Schema
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="bg-slate-900 text-slate-100 rounded-lg p-5 font-mono text-xs leading-relaxed overflow-x-auto border border-slate-800">
                      <code>{activeQuestion.dataModelSnippet}</code>
                    </pre>
                  </div>
                </div>
              )}

              {activeTab === 'tradeoffs' && (
                <div className="space-y-5">
                  {activeQuestion.keyTradeOffs.map((t) => (
                    <div key={t.topic} className="bg-white border border-slate-200 rounded-lg p-5">
                      <h4 className="text-sm font-semibold text-slate-900">{t.topic}</h4>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{t.decision}</p>
                    </div>
                  ))}

                  <div className="border border-slate-200 rounded-lg bg-white overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={showFollowUp}
                      onClick={() => setShowFollowUp((s) => !s)}
                      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
                    >
                      <div>
                        <div className="text-xs font-semibold text-blue-700 mb-0.5">
                          Common Interviewer Follow-Up
                        </div>
                        <div className="text-sm font-medium text-slate-900">
                          {activeQuestion.followUpQuestion}
                        </div>
                      </div>
                      {showFollowUp ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>
                    {showFollowUp && (
                      <div className="px-5 pb-5 pt-2 text-sm text-slate-700 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                        {activeQuestion.followUpAnswer}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
