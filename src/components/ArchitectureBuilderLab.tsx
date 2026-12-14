import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import type { ArchitectureBuilderExercise } from '../data/interactiveCourse';

interface ArchitectureBuilderLabProps {
  lessonId: string;
  exercise: ArchitectureBuilderExercise;
  onPassed: () => void;
}

export function ArchitectureBuilderLab({
  lessonId,
  exercise,
  onPassed,
}: ArchitectureBuilderLabProps) {
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [hasTested, setHasTested] = useState(false);

  // Reset state cleanly when switching lessons
  useEffect(() => {
    setSelections({});
    setHasTested(false);
  }, [lessonId]);

  const allSelected = exercise.slots.every((s) => Boolean(selections[s.id]));

  const evaluateSlot = (slotId: string) => {
    const slot = exercise.slots.find((s) => s.id === slotId);
    const chosenId = selections[slotId];
    const option = slot?.options.find((o) => o.id === chosenId);
    return { slot, option };
  };

  const testResults = exercise.tests.map((test) => {
    const { option } = evaluateSlot(test.requiredSlotId);
    const passed = Boolean(option?.isCorrect);
    return {
      ...test,
      passed,
      message: passed
        ? test.passDetail
        : option?.failureReason || 'Select a component for this tier first.',
    };
  });

  const allPassed = hasTested && allSelected && testResults.every((r) => r.passed);

  const handleRunTest = () => {
    if (!allSelected) return;
    setHasTested(true);
    if (testResults.every((r) => r.passed)) {
      onPassed();
    }
  };

  const handleReset = () => {
    setSelections({});
    setHasTested(false);
  };

  return (
    <div className="space-y-6">
      {/* Lab Prompt Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-blue-700 font-semibold">
            Interactive Architecture Build Lab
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
          Reset Build
        </button>
      </div>

      {/* Live Visual Pipeline Canvas */}
      <div className="p-5 rounded-xl bg-slate-50 blueprint-grid border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200/80 text-xs">
          <span className="font-mono font-semibold text-slate-700">
            Incoming Load: {exercise.incomingTrafficLabel}
          </span>
          <span className="text-slate-500">
            {hasTested
              ? allPassed
                ? 'All architecture constraints verified'
                : 'Bottleneck detected — adjust red tiers and re-run'
              : 'Configure each tier below, then run traffic simulation'}
          </span>
        </div>

        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Source Node */}
          <div className="px-3.5 py-3 rounded-lg bg-white border border-slate-300 md:w-36 shrink-0">
            <div className="text-[11px] font-mono text-slate-500">Traffic Source</div>
            <div className="text-xs font-semibold text-slate-900 mt-0.5">Live Users</div>
          </div>

          {exercise.slots.map((slot) => {
            const { option } = evaluateSlot(slot.id);
            const status = !hasTested
              ? option
                ? 'selected'
                : 'empty'
              : option?.isCorrect
              ? 'pass'
              : 'fail';

            return (
              <div key={slot.id} className="flex flex-col md:flex-row items-center gap-3 flex-1 min-w-0">
                <ArrowRight
                  className={`w-4 h-4 shrink-0 rotate-90 md:rotate-0 ${
                    status === 'pass'
                      ? 'text-emerald-600'
                      : status === 'fail'
                      ? 'text-red-600'
                      : 'text-blue-600'
                  }`}
                  aria-hidden="true"
                />
                <div
                  className={`w-full px-3.5 py-3 rounded-lg border transition-colors ${
                    status === 'pass'
                      ? 'bg-emerald-50/70 border-emerald-400'
                      : status === 'fail'
                      ? 'bg-red-50/80 border-red-400'
                      : status === 'selected'
                      ? 'bg-white border-blue-500'
                      : 'bg-white/70 border-dashed border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[11px] font-mono text-slate-500">
                    <span className="truncate">{slot.slotName}</span>
                    {status === 'pass' && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    )}
                    {status === 'fail' && (
                      <ShieldAlert className="w-3.5 h-3.5 text-red-700 shrink-0" />
                    )}
                  </div>
                  <div className="text-xs font-semibold text-slate-900 mt-1 leading-snug">
                    {option ? option.label : 'Choose component below'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Component Slot Selectors */}
      <div className="space-y-4">
        {exercise.slots.map((slot) => {
          const chosenId = selections[slot.id];
          return (
            <div key={slot.id} className="p-5 rounded-xl bg-white border border-slate-200">
              <div className="text-xs font-mono text-slate-500">{slot.slotName}</div>
              <p className="text-sm font-semibold text-slate-900 mt-0.5 mb-3">{slot.prompt}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {slot.options.map((opt) => {
                  const selected = chosenId === opt.id;
                  const showPass = hasTested && selected && opt.isCorrect;
                  const showFail = hasTested && selected && !opt.isCorrect;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSelections((prev) => ({ ...prev, [slot.id]: opt.id }));
                        setHasTested(false);
                      }}
                      className={`text-left p-4 rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                        showPass
                          ? 'bg-emerald-50/70 border-emerald-500'
                          : showFail
                          ? 'bg-red-50/70 border-red-400'
                          : selected
                          ? 'bg-blue-50/50 border-blue-600'
                          : 'bg-slate-50/60 border-slate-200 hover:bg-slate-100/70 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">{opt.label}</span>
                        {showPass && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Pass
                          </span>
                        )}
                        {showFail && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 shrink-0">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Fails Load
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{opt.detail}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <span className="text-xs text-slate-500 font-mono tabular-nums">
          {Object.keys(selections).length} / {exercise.slots.length} tiers configured
        </span>
        <button
          type="button"
          disabled={!allSelected}
          onClick={handleRunTest}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
        >
          <Play className="w-4 h-4" />
          Run Traffic &amp; Failure Simulation
        </button>
      </div>

      {/* Automated Constraint Verification Console */}
      {hasTested && (
        <div
          className={`rounded-xl border p-5 space-y-3 ${
            allPassed
              ? 'bg-emerald-50/60 border-emerald-300'
              : 'bg-slate-900 text-slate-100 border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-current/10">
            <span
              className={`text-sm font-semibold inline-flex items-center gap-2 ${
                allPassed ? 'text-emerald-900' : 'text-amber-300'
              }`}
            >
              {allPassed ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  Production Traffic Test Passed (3 / 3 Constraints)
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  Simulation Found Architectural Bottlenecks
                </>
              )}
            </span>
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
                <div className="flex items-center justify-between gap-2 font-mono font-semibold">
                  <span>
                    {res.passed ? 'PASS' : 'FAIL'} · {res.name}
                  </span>
                  <span className="opacity-75">{res.target}</span>
                </div>
                <p className="mt-1 opacity-90">{res.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
