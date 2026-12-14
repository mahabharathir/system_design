import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { MOCK_DRILL_QUESTIONS } from '../data/interactiveCourse';

type DrillTrack = 'All' | 'HLD' | 'LLD';

export function MockInterviewDrill() {
  const [track, setTrack] = useState<DrillTrack>('All');
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);

  const pool = useMemo(() => {
    if (track === 'All') return MOCK_DRILL_QUESTIONS;
    return MOCK_DRILL_QUESTIONS.filter((q) => q.track === track);
  }, [track]);

  const currentQ = pool[index];
  const selectedOptId = currentQ ? answers[currentQ.id] : undefined;
  const selectedOpt = currentQ?.options.find((o) => o.id === selectedOptId);

  const score = useMemo(() => {
    return pool.reduce((acc, q) => {
      const chosen = answers[q.id];
      const ok = q.options.find((o) => o.id === chosen)?.isCorrect;
      return acc + (ok ? 1 : 0);
    }, 0);
  }, [pool, answers]);

  const handleStart = (chosenTrack: DrillTrack) => {
    setTrack(chosenTrack);
    setAnswers({});
    setIndex(0);
    setFinished(false);
    setStarted(true);
  };

  const handleNext = () => {
    if (index + 1 < pool.length) {
      setIndex((i) => i + 1);
    } else {
      setFinished(true);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="mb-8">
        <p className="text-xs font-semibold text-blue-700 mb-1.5">
          Interactive Practice · Rapid-Fire Interview Simulation
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          HLD &amp; LLD Mock Interview Drill
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
          Test your instincts under realistic interviewer follow-ups across caching, sharding,
          rate limiting, SOLID principles, design patterns, and concurrency deadlocks.
        </p>
      </div>

      {/* Start Lobby */}
      {!started && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Choose Your Interview Track</h2>
            <p className="text-sm text-slate-600 mt-1">
              Every question gives immediate architectural trade-off feedback and tracks mastery by topic.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(
              [
                {
                  id: 'All',
                  title: 'Full Loop (HLD + LLD)',
                  count: `${MOCK_DRILL_QUESTIONS.length} scenarios`,
                  desc: 'Mixed distributed systems and object-oriented concurrency rounds.',
                },
                {
                  id: 'HLD',
                  title: 'HLD Architecture Loop',
                  count: `${MOCK_DRILL_QUESTIONS.filter((q) => q.track === 'HLD').length} scenarios`,
                  desc: 'Caching, sharding, rate limiters, celebrity fan-out, outbox pattern.',
                },
                {
                  id: 'LLD',
                  title: 'LLD Machine Coding Loop',
                  count: `${MOCK_DRILL_QUESTIONS.filter((q) => q.track === 'LLD').length} scenarios`,
                  desc: 'SOLID refactoring, State/Observer patterns, penny precision, deadlocks.',
                },
              ] as const
            ).map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => handleStart(card.id)}
                className="text-left p-5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-blue-600 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-mono text-blue-700 font-semibold">{card.count}</div>
                  <div className="text-base font-semibold text-slate-900 mt-1">{card.title}</div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{card.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                  Start Drill
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active Drill Question */}
      {started && !finished && currentQ && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-blue-700">
                {currentQ.track} · {currentQ.topic}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentQ.difficulty}</span>
            </div>
            <div className="font-mono text-xs tabular-nums text-slate-600">
              Question {index + 1} / {pool.length} · Score: {score}
            </div>
          </div>

          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-700 transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${(index + 1) / pool.length})` }}
            />
          </div>

          <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-snug">
            {currentQ.prompt}
          </h2>

          <div className="space-y-3">
            {currentQ.options.map((opt) => {
              const isSelected = selectedOptId === opt.id;
              const revealed = Boolean(selectedOptId);
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={revealed}
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [currentQ.id]: opt.id }))
                  }
                  className={`w-full text-left p-4 rounded-xl border text-sm transition-colors flex items-start justify-between gap-3 ${
                    revealed && opt.isCorrect
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium'
                      : revealed && isSelected && !opt.isCorrect
                      ? 'bg-red-50 border-red-400 text-red-950'
                      : 'bg-slate-50/70 border-slate-200 text-slate-800 hover:bg-white hover:border-blue-500 disabled:hover:bg-slate-50/70 disabled:hover:border-slate-200'
                  }`}
                >
                  <span>{opt.text}</span>
                  {revealed && opt.isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  )}
                  {revealed && isSelected && !opt.isCorrect && (
                    <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedOpt && (
            <div
              className={`p-4 rounded-xl border text-sm leading-relaxed ${
                selectedOpt.isCorrect
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                  : 'bg-amber-50/80 border-amber-200 text-amber-950'
              }`}
            >
              <span className="font-semibold">
                {selectedOpt.isCorrect ? 'Hire Signal: ' : 'Interviewer Feedback: '}
              </span>
              {selectedOpt.explanation}
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStarted(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Change Track
            </button>
            <button
              type="button"
              disabled={!selectedOptId}
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            >
              {index + 1 < pool.length ? 'Next Question' : 'View Debrief Report'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Debrief Summary */}
      {started && finished && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-mono text-slate-500">
                  {track === 'All' ? 'Full HLD + LLD Loop' : `${track} Track`} Debrief
                </div>
                <h2 className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                  {score} / {pool.length} Correct ({Math.round((score / pool.length) * 100)}%)
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStarted(false)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Run Another Drill
            </button>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Question-by-Question Review</h3>
            {pool.map((q, idx) => {
              const chosenId = answers[q.id];
              const chosen = q.options.find((o) => o.id === chosenId);
              const correct = q.options.find((o) => o.isCorrect);
              const passed = Boolean(chosen?.isCorrect);
              return (
                <div
                  key={q.id}
                  className={`p-4 rounded-lg border text-xs leading-relaxed ${
                    passed ? 'bg-slate-50 border-slate-200' : 'bg-amber-50/50 border-amber-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono font-semibold mb-1">
                    <span className="text-slate-700">
                      Q{idx + 1} · {q.track} · {q.topic}
                    </span>
                    <span className={passed ? 'text-emerald-700' : 'text-red-700'}>
                      {passed ? 'PASS' : 'REVIEW'}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-900">{q.prompt}</p>
                  {!passed && correct && (
                    <p className="mt-1.5 text-emerald-800">
                      <span className="font-semibold">Senior Answer: </span>
                      {correct.text} — {correct.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
