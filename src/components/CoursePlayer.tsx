import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Code2,
  Layers,
  XCircle,
} from 'lucide-react';
import { COURSE_LESSONS, type CourseLesson } from '../data/interactiveCourse';
import { ArchitectureBuilderLab } from './ArchitectureBuilderLab';
import { LldCodeLab } from './LldCodeLab';

type LessonStep = 'concept' | 'lab' | 'checkpoint';

interface CoursePlayerProps {
  activeLessonId: string;
  onSelectLesson: (id: string) => void;
  completedLessons: string[];
  onCompleteLesson: (id: string) => void;
  trackFilter?: 'all' | 'hld' | 'lld';
}

const ALL_UNITS = [
  { num: 1, track: 'hld' as const, title: 'Unit 1 · HLD Core Architecture Foundations' },
  { num: 2, track: 'hld' as const, title: 'Unit 2 · Senior HLD Production Builds' },
  { num: 3, track: 'lld' as const, title: 'Unit 3 · LLD Foundations (OOP, SOLID, Patterns)' },
  { num: 4, track: 'lld' as const, title: 'Unit 4 · Top LLD Machine Coding Refactors' },
];

export function CoursePlayer({
  activeLessonId,
  onSelectLesson,
  completedLessons,
  onCompleteLesson,
  trackFilter = 'all',
}: CoursePlayerProps) {
  const [step, setStep] = useState<LessonStep>('concept');
  const [labPassedMap, setLabPassedMap] = useState<Record<string, boolean>>({});
  const [checkpointAnswers, setCheckpointAnswers] = useState<Record<string, string>>({});

  const visibleUnits =
    trackFilter === 'all' ? ALL_UNITS : ALL_UNITS.filter((u) => u.track === trackFilter);
  const allowedUnitNums = new Set(visibleUnits.map((u) => u.num));
  const scopedLessons = COURSE_LESSONS.filter((l) => allowedUnitNums.has(l.unitNumber));

  const foundIdx = scopedLessons.findIndex((l) => l.id === activeLessonId);
  const activeIndex = foundIdx >= 0 ? foundIdx : 0;
  const lesson: CourseLesson = scopedLessons[activeIndex] ?? COURSE_LESSONS[0];
  const nextLesson = scopedLessons[activeIndex + 1];

  useEffect(() => {
    setStep('concept');
  }, [lesson.id]);

  const isLabPassed = Boolean(labPassedMap[lesson.id]) || completedLessons.includes(lesson.id);

  const allCheckpointsCorrect = lesson.checkpoints.every((cp) => {
    const chosenId = checkpointAnswers[cp.id];
    const opt = cp.options.find((o) => o.id === chosenId);
    return Boolean(opt?.isCorrect);
  });

  const isLessonComplete = completedLessons.includes(lesson.id);
  const completedInTrack = scopedLessons.filter((l) => completedLessons.includes(l.id)).length;
  const progressPct =
    scopedLessons.length > 0 ? Math.round((completedInTrack / scopedLessons.length) * 100) : 0;

  const handleSelectCheckpointOption = (cpId: string, optionId: string) => {
    const updated = { ...checkpointAnswers, [cpId]: optionId };
    setCheckpointAnswers(updated);

    const passedAll = lesson.checkpoints.every((cp) => {
      const chosen = updated[cp.id];
      return Boolean(cp.options.find((o) => o.id === chosen)?.isCorrect);
    });
    if (passedAll) {
      onCompleteLesson(lesson.id);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Compact Course Progress Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 mb-8 border-b border-slate-200">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
            <span className="font-mono font-semibold text-blue-700">
              {trackFilter === 'hld'
                ? 'HLD Interactive Build Labs'
                : trackFilter === 'lld'
                  ? 'LLD Live Refactor & Concurrency Labs'
                  : 'Interactive Course · Zero to Hero'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{scopedLessons.length} Guided Labs</span>
            <span aria-hidden="true">·</span>
            <span>
              {trackFilter === 'hld'
                ? 'Wire components & pass scale constraints'
                : trackFilter === 'lld'
                  ? 'Fix design flaws & pass unit/thread-safety tests'
                  : 'HLD + LLD Hands-On Track'}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {trackFilter === 'hld'
              ? 'Architect Distributed Topologies Against Real Bottlenecks'
              : trackFilter === 'lld'
                ? 'Refactor Real Codebases for SOLID Extensibility & Thread Safety'
                : 'Learn System Design by Building, Refactoring & Debugging'}
          </h2>
        </div>

        <div className="w-full md:w-72 shrink-0">
          <div className="flex items-center justify-between text-xs font-mono tabular-nums mb-1.5">
            <span className="text-slate-600">
              {trackFilter === 'hld'
                ? 'HLD Lab Mastery'
                : trackFilter === 'lld'
                  ? 'LLD Lab Mastery'
                  : 'Course Mastery'}
            </span>
            <span className="font-semibold text-slate-900">
              {completedInTrack} / {scopedLessons.length} ({progressPct}%)
            </span>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-700 transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${progressPct / 100})` }}
            />
          </div>
        </div>
      </div>

      {/* Main Two-Column Course Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Syllabus Navigation Rail */}
        <aside
          aria-label="Course syllabus"
          className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)] lg:overflow-y-auto space-y-5"
        >
          {visibleUnits.map((unit) => {
            const unitLessons = scopedLessons.filter((l) => l.unitNumber === unit.num);
            const unitDoneCount = unitLessons.filter((l) =>
              completedLessons.includes(l.id)
            ).length;

            return (
              <div key={unit.num}>
                <div className="flex items-center justify-between gap-2 px-2 mb-2">
                  <h3 className="text-xs font-semibold text-slate-800">{unit.title}</h3>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                    {unitDoneCount}/{unitLessons.length}
                  </span>
                </div>
                <div className="space-y-1">
                  {unitLessons.map((item) => {
                    const active = item.id === lesson.id;
                    const done = completedLessons.includes(item.id);
                    const isArch = item.exercise.kind === 'arch-builder';
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectLesson(item.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-start gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                          active
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] font-mono ${
                            done
                              ? active
                                ? 'bg-emerald-500 text-white'
                                : 'bg-emerald-100 text-emerald-700'
                              : active
                              ? 'bg-slate-700 text-slate-200'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {done ? <Check className="w-3 h-3" /> : item.lessonNumber.split('.')[1]}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold leading-snug truncate">
                            {item.lessonNumber} {item.title}
                          </div>
                          <div
                            className={`flex items-center gap-1.5 text-[11px] mt-0.5 ${
                              active ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            <span>{item.level}</span>
                            <span aria-hidden="true">·</span>
                            <span>{isArch ? 'Build Lab' : 'Code Lab'}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.duration}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>

        {/* Right Interactive Lesson Stage */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Lesson Top Banner & 3-Step Switcher */}
          <div className="p-6 md:p-8 border-b border-slate-200 bg-slate-50/70">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-blue-700">
                  Lesson {lesson.lessonNumber}
                </span>
                <span aria-hidden="true">·</span>
                <span>{lesson.unitTitle}</span>
                <span aria-hidden="true">·</span>
                <span>{lesson.level}</span>
                <span aria-hidden="true">·</span>
                <span>{lesson.duration}</span>
              </div>
              {isLessonComplete && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  Completed
                </span>
              )}
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
              {lesson.title}
            </h2>

            {/* 3-Step Active Learning Stepper */}
            <div
              role="tablist"
              aria-label="Lesson interactive steps"
              className="mt-5 grid grid-cols-3 gap-2 p-1 bg-slate-200/70 rounded-xl"
            >
              {(
                [
                  { id: 'concept', num: '1', label: 'Visual Concept', done: true },
                  {
                    id: 'lab',
                    num: '2',
                    label: lesson.exercise.kind === 'arch-builder' ? 'Build Architecture' : 'Refactor & Test Code',
                    done: isLabPassed,
                  },
                  {
                    id: 'checkpoint',
                    num: '3',
                    label: 'Interview Check',
                    done: isLessonComplete || allCheckpointsCorrect,
                  },
                ] as const
              ).map((tab) => {
                const active = step === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setStep(tab.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span className="font-mono text-[11px] opacity-70">{tab.num}.</span>
                    <span className="truncate">{tab.label}</span>
                    {tab.done && tab.id !== 'concept' && (
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step Body */}
          <div className="p-6 md:p-8">
            {/* STEP 1: BITE-SIZED VISUAL CONCEPT */}
            {step === 'concept' && (
              <div className="space-y-7">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 leading-snug">
                    {lesson.conceptHeadline}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {lesson.conceptSummary}
                  </p>
                </div>

                {/* Visual Mental Model Diagram */}
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-3">
                    Visual Blueprint Flow
                  </p>
                  <div className="flex flex-wrap items-center gap-2 p-5 rounded-xl bg-slate-50 blueprint-grid border border-slate-200">
                    {lesson.visualFlow.map((node, idx) => (
                      <div key={node} className="flex items-center gap-2">
                        <span className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-mono font-medium text-slate-900 shadow-2xs">
                          {node}
                        </span>
                        {idx < lesson.visualFlow.length - 1 && (
                          <ArrowRight className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3 Concise Takeaways */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-slate-500">
                    Core Principles Before You Build
                  </p>
                  {lesson.keyTakeaways.map((point, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3 text-sm text-slate-800 leading-relaxed"
                    >
                      <span className="font-mono text-xs font-semibold text-blue-700 mt-0.5 tabular-nums shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{point}</span>
                    </div>
                  ))}
                </div>

                {/* Primary CTA into Hands-On Lab */}
                <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
                  <div className="inline-flex items-center gap-2 text-xs text-slate-500">
                    {lesson.exercise.kind === 'arch-builder' ? (
                      <>
                        <Layers className="w-4 h-4 text-blue-700" />
                        <span>Next: Wire &amp; stress-test the architecture live</span>
                      </>
                    ) : (
                      <>
                        <Code2 className="w-4 h-4 text-blue-700" />
                        <span>Next: Fix bugs &amp; pass unit/concurrency tests</span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep('lab')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    Start Hands-On Lab
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: HANDS-ON INTERACTIVE LAB */}
            {step === 'lab' && (
              <div className="space-y-6">
                {lesson.exercise.kind === 'arch-builder' ? (
                  <ArchitectureBuilderLab
                    lessonId={lesson.id}
                    exercise={lesson.exercise}
                    onPassed={() =>
                      setLabPassedMap((prev) => ({ ...prev, [lesson.id]: true }))
                    }
                  />
                ) : (
                  <LldCodeLab
                    lessonId={lesson.id}
                    exercise={lesson.exercise}
                    onPassed={() =>
                      setLabPassedMap((prev) => ({ ...prev, [lesson.id]: true }))
                    }
                  />
                )}

                <div className="pt-5 border-t border-slate-200 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setStep('concept')}
                    className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    Back to Concept
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('checkpoint')}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      isLabPassed
                        ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {isLabPassed ? 'Lab Passed · Go to Interview Check' : 'Proceed to Interview Check'}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: INTERVIEWER DECISION CHECKPOINT */}
            {step === 'checkpoint' && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-mono font-semibold text-blue-700">
                    Interviewer Follow-Up Checkpoint
                  </p>
                  <h3 className="text-xl font-semibold text-slate-900 mt-1">
                    Defend Your Design Under Interview Pressure
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Answer the scenario question{lesson.checkpoints.length > 1 ? 's' : ''} below to
                    complete Lesson {lesson.lessonNumber}.
                  </p>
                </div>

                <div className="space-y-5">
                  {lesson.checkpoints.map((cp, idx) => {
                    const selectedId = checkpointAnswers[cp.id];
                    const selectedOpt = cp.options.find((o) => o.id === selectedId);

                    return (
                      <div
                        key={cp.id}
                        className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                      >
                        <p className="text-sm font-semibold text-slate-900 leading-snug">
                          <span className="font-mono text-xs text-blue-700 mr-2">
                            Q{idx + 1}.
                          </span>
                          {cp.prompt}
                        </p>

                        <div className="space-y-2">
                          {cp.options.map((opt) => {
                            const chosen = selectedId === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => handleSelectCheckpointOption(cp.id, opt.id)}
                                className={`w-full text-left p-3.5 rounded-lg border text-sm transition-colors flex items-start justify-between gap-3 ${
                                  chosen && opt.isCorrect
                                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium'
                                    : chosen && !opt.isCorrect
                                    ? 'bg-red-50 border-red-400 text-red-950'
                                    : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                                }`}
                              >
                                <span>{opt.label}</span>
                                {chosen && opt.isCorrect && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                                )}
                                {chosen && !opt.isCorrect && (
                                  <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {selectedOpt && (
                          <div
                            className={`p-3.5 rounded-lg text-xs leading-relaxed border ${
                              selectedOpt.isCorrect
                                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                                : 'bg-amber-50/80 border-amber-200 text-amber-950'
                            }`}
                          >
                            <span className="font-semibold">
                              {selectedOpt.isCorrect ? 'Strong Signal: ' : 'Try Again: '}
                            </span>
                            {selectedOpt.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Completion Banner & Next Lesson Navigation */}
                <div className="pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setStep('lab')}
                    className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    Back to Lab
                  </button>

                  <div className="flex items-center gap-3">
                    {!isLessonComplete && (
                      <button
                        type="button"
                        onClick={() => onCompleteLesson(lesson.id)}
                        className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 whitespace-nowrap shrink-0"
                      >
                        Mark Complete
                      </button>
                    )}
                    {nextLesson && (
                      <button
                        type="button"
                        onClick={() => onSelectLesson(nextLesson.id)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        Next: {nextLesson.lessonNumber} {nextLesson.title}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
