import { useMemo, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import { LLD_QUESTIONS, type LldQuestion } from '../data/lldCurriculum';

interface LldQuestionsSectionProps {
  practicedIds: string[];
  onTogglePracticed: (id: string) => void;
}

type DiffFilter = 'All' | LldQuestion['difficulty'];
type LldDetailTab = 'entities' | 'concurrency' | 'code';

export function LldQuestionsSection({
  practicedIds,
  onTogglePracticed,
}: LldQuestionsSectionProps) {
  const [difficulty, setDifficulty] = useState<DiffFilter>('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(LLD_QUESTIONS[0].id);
  const [activeTab, setActiveTab] = useState<LldDetailTab>('entities');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyCode = (id: string, snippet: string) => {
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
    return LLD_QUESTIONS.filter((item) => {
      const matchDiff = difficulty === 'All' || item.difficulty === difficulty;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.patternsUsed.some((p) => p.toLowerCase().includes(q)) ||
        item.companies.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q);
      return matchDiff && matchQuery;
    });
  }, [difficulty, query]);

  const activeQuestion =
    filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? LLD_QUESTIONS[0];
  const isPracticed = practicedIds.includes(activeQuestion.id);

  return (
    <section id="lld-questions" className="scroll-mt-20 py-10 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-mono text-blue-700 mb-1.5">
              LLD Machine Coding Bank · 8 Production OOP Blueprints
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Top 8 Most-Asked Low-Level Design &amp; Machine Coding Rounds
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Study clean domain classes, UML relationships, thread-safety race conditions, and interview-ready TypeScript blueprints for Parking Lot, Rate Limiter, Splitwise, Elevator, Chess, and more.
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap shrink-0">
            {practicedIds.length} / {LLD_QUESTIONS.length} practiced
          </div>
        </div>

        {/* Filter + Search */}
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
              placeholder="Search problem or pattern..."
              aria-label="Search LLD interview questions"
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center bg-slate-50 border border-slate-200 rounded-xl">
            <p className="text-sm font-medium text-slate-800">
              No LLD questions match &ldquo;{query}&rdquo;.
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
            {/* Left Question Selector */}
            <div className="lg:col-span-4 space-y-2">
              {filtered.map((q) => {
                const active = q.id === activeQuestion.id;
                const done = practicedIds.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(q.id);
                      setActiveTab('entities');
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
                      {q.patternsUsed.join(' · ')}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Blueprint Workbench */}
            <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-6 md:p-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-blue-700">{activeQuestion.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span>Patterns: {activeQuestion.patternsUsed.join(', ')}</span>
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

              {/* Detail Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg w-fit mt-5 mb-6">
                {(
                  [
                    { id: 'entities', label: 'Requirements & Entities' },
                    { id: 'concurrency', label: 'Concurrency & Edge Cases' },
                    { id: 'code', label: 'Clean Code Blueprint' },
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

              {activeTab === 'entities' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-lg p-5">
                    <h4 className="text-xs font-semibold text-slate-500 mb-3">
                      Functional Requirements to Clarify First
                    </h4>
                    <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                      {activeQuestion.requirements.map((req, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="font-mono text-xs text-blue-700 mt-0.5 tabular-nums">
                            0{idx + 1}.
                          </span>
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 mb-3">
                      Core Classes, Responsibilities &amp; Relationships
                    </h4>
                    <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white">
                      <table className="w-full text-left border-collapse min-w-[540px]">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                            <th className="py-2.5 px-4 w-[28%]">Class / Interface</th>
                            <th className="py-2.5 px-4 w-[48%]">Core Responsibility</th>
                            <th className="py-2.5 px-4 w-[24%]">Relationship</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {activeQuestion.coreEntities.map((ent) => (
                            <tr key={ent.className} className="align-top">
                              <td className="py-3 px-4 font-mono font-semibold text-slate-900">
                                {ent.className}
                              </td>
                              <td className="py-3 px-4 text-slate-700 leading-relaxed">
                                {ent.responsibilities}
                              </td>
                              <td className="py-3 px-4 font-mono text-blue-700">
                                {ent.relationships}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'concurrency' && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-500">
                    Addressing these failure scenarios and multi-threaded race conditions turns a
                    borderline LLD round into a strong hire signal.
                  </p>
                  {activeQuestion.concurrencyAndEdgeCases.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-slate-200 rounded-lg p-5 flex items-start gap-3"
                    >
                      <span className="font-mono text-xs font-semibold text-amber-700 mt-0.5 tabular-nums shrink-0">
                        0{idx + 1}.
                      </span>
                      <p className="text-sm text-slate-800 leading-relaxed">{item}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'code' && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h4 className="text-sm font-semibold text-slate-900">
                      {activeQuestion.codeTitle}
                    </h4>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-slate-500">TypeScript Blueprint</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyCode(activeQuestion.id, activeQuestion.codeSnippet)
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
                            Copy Code
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <pre className="bg-slate-900 text-slate-100 rounded-lg p-5 font-mono text-xs leading-relaxed overflow-x-auto border border-slate-800">
                    <code>{activeQuestion.codeSnippet}</code>
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
