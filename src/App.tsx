/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CourseHomePage, type CourseDestination } from './components/CourseHomePage';
import {
  GamifiedQuestTrack,
  computeTotalXp,
  type GamifiedProgressStats,
} from './components/GamifiedQuestTrack';
import { HldTrackHub, type HldSubTab } from './components/HldTrackHub';
import { LldTrackHub, type LldSubTab } from './components/LldTrackHub';
import { SystemCanvasStudio } from './components/SystemCanvasStudio';
import { MockInterviewDrill } from './components/MockInterviewDrill';
import { getRankForXp } from './data/gamifiedTrack';

type AppView = 'home' | 'quest' | 'hld' | 'lld' | 'simulator' | 'drill';

const STORAGE_KEYS = {
  solvedProblems: 'sd2026_guided_problems_solved',
  completedLessons: 'sd2026_course_completed_lessons',
  activeHldLesson: 'sd2026_course_active_hld_lesson',
  activeLldLesson: 'sd2026_course_active_lld_lesson',
  hldPracticed: 'sd2026_hld_questions_practiced',
  hldLearned: 'sd2026_hld_fundamentals_learned',
  lldPracticed: 'sd2026_lld_questions_practiced',
  masteredVisual: 'sf-visual-mastered-v1',
  clearedStages: 'sf-quest-cleared-stages-v1',
  clearedIncidents: 'sf-quest-cleared-incidents-v1',
  streak: 'sf-quest-streak-v1',
};

const LLD_VISUAL_IDS = new Set([
  'solid-strategy',
  'state-machine',
  'concurrency-deadlock',
  'observer-pattern',
  'factory-builder',
  'lru-cache',
]);

interface StreakRecord {
  days: number;
  lastActiveDate: string;
}

function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

function loadStreak(): StreakRecord {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.streak);
    if (!raw) return { days: 1, lastActiveDate: getTodayKey() };
    const parsed = JSON.parse(raw) as Partial<StreakRecord>;
    return {
      days: typeof parsed.days === 'number' && parsed.days > 0 ? parsed.days : 1,
      lastActiveDate:
        typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : getTodayKey(),
    };
  } catch {
    return { days: 1, lastActiveDate: getTodayKey() };
  }
}

function loadStringArray(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function loadString(key: string, fallback: string): string {
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function computeVisualCounts() {
  const all = loadStringArray(STORAGE_KEYS.masteredVisual);
  const lld = all.filter((id) => LLD_VISUAL_IDS.has(id)).length;
  const hld = all.length - lld;
  return { hld, lld };
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [hldSubTab, setHldSubTab] = useState<HldSubTab>('visual-hld');
  const [lldSubTab, setLldSubTab] = useState<LldSubTab>('visual-lld');

  const [solvedProblems, setSolvedProblems] = useState<string[]>(() =>
    loadStringArray(STORAGE_KEYS.solvedProblems)
  );
  const [activeHldLessonId, setActiveHldLessonId] = useState<string>(() =>
    loadString(STORAGE_KEYS.activeHldLesson, 'hld-1')
  );
  const [activeLldLessonId, setActiveLldLessonId] = useState<string>(() =>
    loadString(STORAGE_KEYS.activeLldLesson, 'lld-1')
  );
  const [completedLessons, setCompletedLessons] = useState<string[]>(() =>
    loadStringArray(STORAGE_KEYS.completedLessons)
  );
  const [hldPracticed, setHldPracticed] = useState<string[]>(() =>
    loadStringArray(STORAGE_KEYS.hldPracticed)
  );
  const [hldLearned, setHldLearned] = useState<string[]>(() =>
    loadStringArray(STORAGE_KEYS.hldLearned)
  );
  const [lldPracticed, setLldPracticed] = useState<string[]>(() =>
    loadStringArray(STORAGE_KEYS.lldPracticed)
  );
  const [clearedStageIds, setClearedStageIds] = useState<string[]>(() =>
    loadStringArray(STORAGE_KEYS.clearedStages)
  );
  const [clearedIncidentIds, setClearedIncidentIds] = useState<string[]>(() =>
    loadStringArray(STORAGE_KEYS.clearedIncidents)
  );
  const [streak, setStreak] = useState<StreakRecord>(() => loadStreak());
  const [visualCounts, setVisualCounts] = useState<{ hld: number; lld: number }>(() =>
    computeVisualCounts()
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.activeHldLesson, activeHldLessonId);
    } catch {
      // ignore
    }
  }, [activeHldLessonId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.activeLldLesson, activeLldLessonId);
    } catch {
      // ignore
    }
  }, [activeLldLessonId]);

  useEffect(() => saveJson(STORAGE_KEYS.solvedProblems, solvedProblems), [solvedProblems]);
  useEffect(() => saveJson(STORAGE_KEYS.completedLessons, completedLessons), [completedLessons]);
  useEffect(() => saveJson(STORAGE_KEYS.hldPracticed, hldPracticed), [hldPracticed]);
  useEffect(() => saveJson(STORAGE_KEYS.hldLearned, hldLearned), [hldLearned]);
  useEffect(() => saveJson(STORAGE_KEYS.lldPracticed, lldPracticed), [lldPracticed]);
  useEffect(() => saveJson(STORAGE_KEYS.clearedStages, clearedStageIds), [clearedStageIds]);
  useEffect(() => saveJson(STORAGE_KEYS.clearedIncidents, clearedIncidentIds), [clearedIncidentIds]);
  useEffect(() => saveJson(STORAGE_KEYS.streak, streak), [streak]);

  const touchStreak = useCallback(() => {
    const today = getTodayKey();
    setStreak((prev) => {
      if (prev.lastActiveDate === today) return prev;
      return { days: prev.days + 1, lastActiveDate: today };
    });
  }, []);

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<string[]>>) => (id: string) => {
    setter((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    touchStreak();
  };

  const handleCompleteLesson = (id: string) => {
    setCompletedLessons((prev) => (prev.includes(id) ? prev : [...prev, id]));
    touchStreak();
  };

  const handleProblemSolved = useCallback(
    (id: string) => {
      setSolvedProblems((prev) => (prev.includes(id) ? prev : [...prev, id]));
      touchStreak();
    },
    [touchStreak]
  );

  const handleClearStage = useCallback(
    (stageId: string) => {
      setClearedStageIds((prev) => (prev.includes(stageId) ? prev : [...prev, stageId]));
      touchStreak();
    },
    [touchStreak]
  );

  const handleClearIncident = useCallback(
    (incidentId: string) => {
      setClearedIncidentIds((prev) => (prev.includes(incidentId) ? prev : [...prev, incidentId]));
      touchStreak();
    },
    [touchStreak]
  );

  const switchView = (nextView: AppView) => {
    setVisualCounts(computeVisualCounts());
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCourseNavigate = (dest: CourseDestination) => {
    switch (dest) {
      case 'quest':
        switchView('quest');
        return;
      case 'hld-visual':
        setHldSubTab('visual-hld');
        switchView('hld');
        return;
      case 'hld-builds':
        setHldSubTab('hld-builds');
        switchView('hld');
        return;
      case 'hld-cases':
        setHldSubTab('hld-cases');
        switchView('hld');
        return;
      case 'hld-estimator':
        setHldSubTab('hld-estimator');
        switchView('hld');
        return;
      case 'lld-visual':
        setLldSubTab('visual-lld');
        switchView('lld');
        return;
      case 'lld-foundations':
        setLldSubTab('lld-foundations');
        switchView('lld');
        return;
      case 'lld-code':
        setLldSubTab('lld-code-labs');
        switchView('lld');
        return;
      case 'lld-machine-coding':
        setLldSubTab('lld-machine-coding');
        switchView('lld');
        return;
      case 'simulator':
        switchView('simulator');
        return;
      case 'drill':
        switchView('drill');
        return;
    }
  };

  const gamifiedStats: GamifiedProgressStats = useMemo(
    () => ({
      hldVisualCount: visualCounts.hld,
      lldVisualCount: visualCounts.lld,
      completedLessonsCount: completedLessons.length,
      solvedGuidedCount: solvedProblems.length,
      hldPracticedCount: hldPracticed.length,
      lldPracticedCount: lldPracticed.length,
      clearedStageIds,
      clearedIncidentIds,
      streakDays: streak.days,
    }),
    [
      visualCounts.hld,
      visualCounts.lld,
      completedLessons.length,
      solvedProblems.length,
      hldPracticed.length,
      lldPracticed.length,
      clearedStageIds,
      clearedIncidentIds,
      streak.days,
    ]
  );

  const { totalXp } = useMemo(() => computeTotalXp(gamifiedStats), [gamifiedStats]);
  const rankInfo = useMemo(() => getRankForXp(totalXp), [totalXp]);

  // Strict 5-Link Top Bar Contract
  const navItems: { id: AppView; label: string }[] = [
    { id: 'home', label: 'Course Home' },
    { id: 'quest', label: 'Quest Path' },
    { id: 'hld', label: 'HLD Track' },
    { id: 'lld', label: 'LLD Track' },
    { id: 'simulator', label: 'Simulator' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-5 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => switchView('home')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left cursor-pointer"
          >
            SystemForge Studio
          </button>

          {/* Zone 2: 5 concise single-line workspace links */}
          <nav
            aria-label="Primary workspaces"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active =
                view === item.id || (view === 'drill' && item.id === 'quest');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchView(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                    active
                      ? 'text-blue-700 border-blue-700 font-semibold'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() =>
                switchView(
                  view === 'home'
                    ? 'quest'
                    : view === 'simulator'
                      ? 'quest'
                      : 'simulator'
                )
              }
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              {view === 'home'
                ? 'Start Quest Path'
                : view === 'simulator'
                  ? 'Quest Path'
                  : 'Open Simulator'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Workspace Switcher */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 overflow-x-auto">
        <div className="flex items-center gap-1.5 w-max">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => switchView(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 ${
                view === item.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Active Workspace */}
      <main className="flex-1">
        {view === 'home' && (
          <CourseHomePage
            onNavigate={handleCourseNavigate}
            hldVisualMasteredCount={visualCounts.hld}
            lldVisualMasteredCount={visualCounts.lld}
            solvedGuidedCount={solvedProblems.length}
            totalXp={totalXp}
            rankTitle={`Lv.${rankInfo.current.level} ${rankInfo.current.title}`}
            clearedStagesCount={clearedStageIds.length}
            streakDays={streak.days}
          />
        )}

        {view === 'quest' && (
          <GamifiedQuestTrack
            stats={gamifiedStats}
            onClearStage={handleClearStage}
            onClearIncident={handleClearIncident}
            onNavigate={handleCourseNavigate}
          />
        )}

        {view === 'hld' && (
          <HldTrackHub
            initialTab={hldSubTab}
            activeLessonId={activeHldLessonId}
            onSelectLesson={(id) => {
              setActiveHldLessonId(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            completedLessons={completedLessons}
            onCompleteLesson={handleCompleteLesson}
            hldPracticed={hldPracticed}
            onToggleHldPracticed={toggleIn(setHldPracticed)}
            hldLearned={hldLearned}
            onToggleHldLearned={toggleIn(setHldLearned)}
            solvedGuidedCount={solvedProblems.length}
            hldVisualMasteredCount={visualCounts.hld}
            onOpenSimulator={() => switchView('simulator')}
            onSwitchToLld={() => switchView('lld')}
          />
        )}

        {view === 'lld' && (
          <LldTrackHub
            initialTab={lldSubTab}
            activeLessonId={activeLldLessonId}
            onSelectLesson={(id) => {
              setActiveLldLessonId(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            completedLessons={completedLessons}
            onCompleteLesson={handleCompleteLesson}
            lldPracticed={lldPracticed}
            onToggleLldPracticed={toggleIn(setLldPracticed)}
            lldVisualMasteredCount={visualCounts.lld}
            onSwitchToHld={() => switchView('hld')}
            onOpenMockDrill={() => switchView('drill')}
          />
        )}

        {view === 'simulator' && (
          <SystemCanvasStudio
            initialRightTab="guided"
            solvedProblems={solvedProblems}
            onProblemSolved={handleProblemSolved}
            onOpenVisualBasics={() => {
              setHldSubTab('visual-hld');
              switchView('hld');
            }}
          />
        )}

        {view === 'drill' && (
          <div>
            <div className="bg-white border-b border-slate-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-mono text-slate-600">
                  Final Boss Challenge · 45-Minute Timed Senior Interview Mock Drill
                </span>
                <button
                  type="button"
                  onClick={() => switchView('quest')}
                  className="text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer whitespace-nowrap"
                >
                  Back to Quest Path
                </button>
              </div>
            </div>
            <MockInterviewDrill />
          </div>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      {view !== 'simulator' && (
        <footer className="border-t border-slate-200 bg-white py-8 mt-auto">
          <div className="max-w-[1320px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
            <div>
              <span className="font-display font-semibold text-slate-800">
                SystemForge Studio
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Gamified Quest Path · Separate HLD &amp; LLD Tracks · Live Cloud Simulator</span>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchView(item.id)}
                  className="hover:text-slate-900 transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => switchView('drill')}
                className="hover:text-slate-900 transition-colors cursor-pointer"
              >
                Mock Drill
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
