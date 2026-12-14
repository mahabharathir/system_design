import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { LldCodeExercise } from '../data/interactiveCourse';

interface LldCodeLabProps {
  lessonId: string;
  exercise: LldCodeExercise;
  onPassed: () => void;
}

export function LldCodeLab({ lessonId, exercise, onPassed }: LldCodeLabProps) {
  // Default each slot to its initial buggy/first option so the learner sees live code right away
  const getInitialSelections = () => {
    const init: Record<string, string> = {};
    for (const slot of exercise.slots) {
      init[slot.id] = slot.options[0].id;
    }
    return init;
  };

  const [selections, setSelections] = useState<Record<string, string>>(getInitialSelections);
  const [hasRunTests, setHasRunTests] = useState(false);

  useEffect(() => {
    const init: Record<string, string> = {};
    for (const slot of exercise.slots) {
      init[slot.id] = slot.options[0].id;
    }
    setSelections(init);
    setHasRunTests(false);
  }, [lessonId, exercise.slots]);

  const renderedCode = useMemo(() => {
    let output = exercise.baseCodeTemplate;
    for (const slot of exercise.slots) {
      const chosenId = selections[slot.id];
      const opt = slot.options.find((o) => o.id === chosenId) ?? slot.options[0];
      output = output.replace(`{{${slot.id}}}`, opt.codeReplacement);
    }
    return output;
  }, [exercise, selections]);

  const testResults = exercise.tests.map((test) => {
    const slot = exercise.slots.find((s) => s.id === test.requiredSlotId);
    const chosenId = selections[test.requiredSlotId];
    const opt = slot?.options.find((o) => o.id === chosenId);
    const passed = Boolean(opt?.isCorrect);
    return {
      ...test,
      passed,
      feedback: opt?.feedback ?? '',
    };
  });

  const allPassed = hasRunTests && testResults.every((t) => t.passed);

  const handleRunTests = () => {
    setHasRunTests(true);
    if (testResults.every((t) => t.passed)) {
      onPassed();
    }
  };

  const handleReset = () => {
    setSelections(getInitialSelections());
    setHasRunTests(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-blue-700 font-semibold">
            Interactive LLD Code &amp; Concurrency Lab
          </p>
          <h4 className="text-xl font-semibold text-slate-900 mt-1">
            {exercise.scenarioTitle}
          </h4>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
            {exercise.scenarioBrief}
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0 self-start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Code
        </button>
      </div>

      {/* Refactor Decision Cards */}
      <div className="space-y-4">
        {exercise.slots.map((slot) => {
          const chosenId = selections[slot.id];
          return (
            <div key={slot.id} className="p-5 rounded-xl bg-white border border-slate-200">
              <div className="text-sm font-semibold text-slate-900">{slot.label}</div>
              <p className="text-xs text-amber-800 mt-1">{slot.bugDescription}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                {slot.options.map((opt) => {
                  const selected = chosenId === opt.id;
                  const showPass = hasRunTests && selected && opt.isCorrect;
                  const showFail = hasRunTests && selected && !opt.isCorrect;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSelections((prev) => ({ ...prev, [slot.id]: opt.id }));
                        setHasRunTests(false);
                      }}
                      className={`text-left p-3.5 rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                        showPass
                          ? 'bg-emerald-50/70 border-emerald-500'
                          : showFail
                          ? 'bg-red-50/70 border-red-400'
                          : selected
                          ? 'bg-blue-50/50 border-blue-600'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 leading-snug">
                          {opt.label}
                        </span>
                        {showPass && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        )}
                        {showFail && (
                          <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Assembled Code Preview */}
      <div>
        <div className="flex items-center justify-between mb-2 text-xs">
          <span className="font-semibold text-slate-800">Live Refactored Code Preview</span>
          <span className="font-mono text-slate-500">Updates instantly as you select fixes</span>
        </div>
        <pre className="bg-slate-900 text-slate-100 rounded-xl p-5 font-mono text-xs leading-relaxed overflow-x-auto border border-slate-800">
          <code>{renderedCode}</code>
        </pre>
      </div>

      {/* Run Tests Button */}
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={handleRunTests}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Play className="w-4 h-4" />
          Run Unit &amp; Concurrency Test Suite
        </button>
      </div>

      {/* Simulated Test Suite Output */}
      {hasRunTests && (
        <div
          className={`rounded-xl border p-5 space-y-3 ${
            allPassed
              ? 'bg-emerald-50/60 border-emerald-300'
              : 'bg-slate-900 text-slate-100 border-slate-800'
          }`}
        >
          <div className="text-sm font-semibold flex items-center gap-2 pb-2 border-b border-current/10">
            {allPassed ? (
              <span className="text-emerald-900 inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                All Unit &amp; Concurrency Assertions Passed ({testResults.length} /{' '}
                {testResults.length})
              </span>
            ) : (
              <span className="text-amber-300 inline-flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Test Failures Detected — Inspect Trace &amp; Refactor
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            {testResults.map((res) => (
              <div
                key={res.id}
                className={`p-3 rounded-lg text-xs leading-relaxed ${
                  allPassed
                    ? 'bg-white border border-emerald-200 text-slate-800'
                    : res.passed
                    ? 'bg-slate-800/80 text-emerald-300'
                    : 'bg-red-950/70 border border-red-800/70 text-red-200'
                }`}
              >
                <div className="font-mono font-semibold">
                  {res.passed ? 'PASS' : 'FAIL'} · {res.name}
                </div>
                <div className="font-mono text-[11px] opacity-80 mt-0.5">
                  Assertion: {res.assertion}
                </div>
                <p className="mt-1">{res.feedback}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
