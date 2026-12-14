import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Flame,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Target,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  ARCHITECT_RANKS,
  DAILY_INCIDENT_SPRINTS,
  QUEST_STAGES,
  getRankForXp,
  type QuestStage,
} from '../data/gamifiedTrack';
import type { CourseDestination } from './CourseHomePage';

export interface GamifiedProgressStats {
  hldVisualCount: number;
  lldVisualCount: number;
  completedLessonsCount: number;
  solvedGuidedCount: number;
  hldPracticedCount: number;
  lldPracticedCount: number;
  clearedStageIds: string[];
  clearedIncidentIds: string[];
  streakDays: number;
}

interface GamifiedQuestTrackProps {
  stats: GamifiedProgressStats;
  onClearStage: (stageId: string) => void;
  onClearIncident: (incidentId: string) => void;
  onNavigate: (dest: CourseDestination) => void;
}

type QuestSubTab = 'campaign' | 'incident' | 'medals';
type TrackFilter = 'ALL' | 'HLD' | 'LLD' | 'BOSS';

export function computeTotalXp(stats: GamifiedProgressStats): {
  totalXp: number;
  breakdown: { label: string; xp: number; count: string }[];
} {
  const visualXp = (stats.hldVisualCount + stats.lldVisualCount) * 50;
  const labsXp = stats.completedLessonsCount * 120;
  const simulatorXp = stats.solvedGuidedCount * 200;
  const blueprintXp = (stats.hldPracticedCount + stats.lldPracticedCount) * 40;
  const stageXp = QUEST_STAGES.filter((s) => stats.clearedStageIds.includes(s.id)).reduce(
    (sum, s) => sum + s.xpReward,
    0
  );
  const incidentXp = stats.clearedIncidentIds.length * 75;
  const totalXp = visualXp + labsXp + simulatorXp + blueprintXp + stageXp + incidentXp;

  return {
    totalXp,
    breakdown: [
      {
        label: 'Visual Labs',
        xp: visualXp,
        count: `${stats.hldVisualCount + stats.lldVisualCount}/31`,
      },
      {
        label: 'Build & Code Labs',
        xp: labsXp,
        count: `${stats.completedLessonsCount}/16`,
      },
      {
        label: 'AWS Simulator',
        xp: simulatorXp,
        count: `${stats.solvedGuidedCount}/6`,
      },
      {
        label: 'HLD & LLD Blueprints',
        xp: blueprintXp,
        count: `${stats.hldPracticedCount + stats.lldPracticedCount}/20`,
      },
      {
        label: 'Stage Boss Checks',
        xp: stageXp,
        count: `${stats.clearedStageIds.length}/6`,
      },
      {
        label: 'Incident Sprints',
        xp: incidentXp,
        count: `${stats.clearedIncidentIds.length}/6`,
      },
    ],
  };
}

export const GamifiedQuestTrack: React.FC<GamifiedQuestTrackProps> = ({
  stats,
  onClearStage,
  onClearIncident,
  onNavigate,
}) => {
  const [subTab, setSubTab] = useState<QuestSubTab>('campaign');
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('ALL');
  const [selectedStageId, setSelectedStageId] = useState<string>(() => {
    const firstUncleared = QUEST_STAGES.find((s) => !stats.clearedStageIds.includes(s.id));
    return firstUncleared ? firstUncleared.id : QUEST_STAGES[0].id;
  });

  // Active Stage Boss Quiz State
  const [bossActive, setBossActive] = useState(false);
  const [bossQIdx, setBossQIdx] = useState(0);
  const [bossChoice, setBossChoice] = useState<number | null>(null);
  const [bossShields, setBossShields] = useState(3);
  const [bossCorrectCount, setBossCorrectCount] = useState(0);
  const [bossResult, setBossResult] = useState<'none' | 'won' | 'failed'>('none');

  // Incident Sprint State
  const [incidentIdx, setIncidentIdx] = useState(0);
  const [incidentChoice, setIncidentChoice] = useState<number | null>(null);

  const { totalXp, breakdown } = useMemo(() => computeTotalXp(stats), [stats]);
  const rankInfo = useMemo(() => getRankForXp(totalXp), [totalXp]);

  const filteredStages = useMemo(() => {
    if (trackFilter === 'ALL') return QUEST_STAGES;
    return QUEST_STAGES.filter((s) => s.track === trackFilter);
  }, [trackFilter]);

  const activeStage: QuestStage =
    filteredStages.find((s) => s.id === selectedStageId) ?? filteredStages[0] ?? QUEST_STAGES[0];
  const isActiveStageCleared = stats.clearedStageIds.includes(activeStage.id);

  const nextStage = useMemo(() => {
    const idx = QUEST_STAGES.findIndex((s) => s.id === activeStage.id);
    if (idx === -1 || idx + 1 >= QUEST_STAGES.length) return null;
    return QUEST_STAGES[idx + 1];
  }, [activeStage.id]);

  const medals = useMemo(
    () => [
      {
        id: 'first-boss',
        title: 'First Stage Cleared',
        description: 'Pass your first Stage Boss Check on the Quest Path.',
        progress: Math.min(1, stats.clearedStageIds.length),
        target: 1,
        unlocked: stats.clearedStageIds.length >= 1,
      },
      {
        id: 'incident-responder',
        title: 'On-Call Responder',
        description: 'Resolve at least 2 production incidents in the Incident Sprint.',
        progress: Math.min(2, stats.clearedIncidentIds.length),
        target: 2,
        unlocked: stats.clearedIncidentIds.length >= 2,
      },
      {
        id: 'hld-explorer',
        title: 'Distributed Explorer',
        description: 'Master 5 or more interactive HLD Visual Labs.',
        progress: Math.min(5, stats.hldVisualCount),
        target: 5,
        unlocked: stats.hldVisualCount >= 5,
      },
      {
        id: 'lld-craft',
        title: 'SOLID Craftsperson',
        description: 'Master 2+ LLD Pattern Visuals or practice 2+ Machine Coding rounds.',
        progress: Math.min(2, stats.lldVisualCount + stats.lldPracticedCount),
        target: 2,
        unlocked: stats.lldVisualCount + stats.lldPracticedCount >= 2,
      },
      {
        id: 'cloud-finops',
        title: 'Cloud Architect',
        description: 'Pass at least 1 Guided AWS Simulator scenario on the 100-pt rubric.',
        progress: Math.min(1, stats.solvedGuidedCount),
        target: 1,
        unlocked: stats.solvedGuidedCount >= 1,
      },
      {
        id: 'dual-track',
        title: 'Dual-Track Builder',
        description: 'Clear at least 1 HLD Stage Boss and 1 LLD Stage Boss.',
        progress:
          (stats.clearedStageIds.some((id) => id.includes('-hld-')) ? 1 : 0) +
          (stats.clearedStageIds.some((id) => id.includes('-lld-')) ? 1 : 0),
        target: 2,
        unlocked:
          stats.clearedStageIds.some((id) => id.includes('-hld-')) &&
          stats.clearedStageIds.some((id) => id.includes('-lld-')),
      },
      {
        id: 'senior-rank',
        title: 'Senior Architect Rank',
        description: 'Reach 1,500+ cumulative XP across labs, bosses, and blueprints.',
        progress: Math.min(1500, totalXp),
        target: 1500,
        unlocked: totalXp >= 1500,
      },
      {
        id: 'campaign-master',
        title: 'Staff Campaign Finisher',
        description: 'Clear all 6 stages including the Final Staff Interview Boss.',
        progress: stats.clearedStageIds.length,
        target: 6,
        unlocked: stats.clearedStageIds.length >= 6,
      },
    ],
    [stats, totalXp]
  );

  const unlockedMedalCount = medals.filter((m) => m.unlocked).length;

  const resetBossRun = () => {
    setBossQIdx(0);
    setBossChoice(null);
    setBossShields(3);
    setBossCorrectCount(0);
    setBossResult('none');
  };

  const handleSelectStage = (stageId: string) => {
    setSelectedStageId(stageId);
    setBossActive(false);
    resetBossRun();
  };

  const handleStartBoss = () => {
    resetBossRun();
    setBossActive(true);
  };

  const handlePickBossOption = (optionIndex: number) => {
    if (bossChoice !== null || bossResult !== 'none') return;
    const question = activeStage.bossQuestions[bossQIdx];
    setBossChoice(optionIndex);

    if (optionIndex === question.correctIndex) {
      setBossCorrectCount((c) => c + 1);
    } else {
      const remaining = bossShields - 1;
      setBossShields(remaining);
      if (remaining <= 0) {
        setBossResult('failed');
      }
    }
  };

  const handleNextBossStep = () => {
    if (bossResult === 'failed') {
      resetBossRun();
      return;
    }
    if (bossQIdx + 1 < activeStage.bossQuestions.length) {
      setBossQIdx((i) => i + 1);
      setBossChoice(null);
    } else {
      setBossResult('won');
      onClearStage(activeStage.id);
    }
  };

  const activeIncident = DAILY_INCIDENT_SPRINTS[incidentIdx];
  const isIncidentSolved = stats.clearedIncidentIds.includes(activeIncident.id);

  const handlePickIncidentOption = (idx: number) => {
    if (incidentChoice !== null) return;
    setIncidentChoice(idx);
    if (idx === activeIncident.correctIndex) {
      onClearIncident(activeIncident.id);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* ===================================================================== */}
      {/* TOP GAMIFIED ARCHITECT COMMAND HEADER                                 */}
      {/* ===================================================================== */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-7 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-2">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono">
                <span className="text-blue-700 font-semibold">
                  Gamified Learning Track · Zero-to-Staff Campaign
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-slate-500">HLD + LLD Quests, XP Ranks &amp; Incident Sprints</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-950 text-balance">
                Level Up From Junior Builder to Principal Architect
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                Follow a structured 6-stage campaign across HLD and LLD. Earn verifiable XP from every lab you master, clear Stage Boss Checks with 3 SLA shields, and triage real production outages to keep your streak alive.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setSubTab('incident')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                Play Incident Sprint (+75 XP)
              </button>
              <button
                type="button"
                onClick={() => onNavigate('drill')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                45-Min Boss Mock Drill
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Live Architect Rank & XP Telemetry Strip */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-5 border-t border-slate-200 items-center">
            {/* Rank & XP Bar */}
            <div className="lg:col-span-6 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-blue-700 shrink-0" />
                  <span className="font-display text-base font-bold text-slate-950">
                    Lv.{rankInfo.current.level} · {rankInfo.current.title}
                  </span>
                </div>
                <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                  {totalXp.toLocaleString()} XP
                  {rankInfo.next ? ` / ${rankInfo.next.minXp.toLocaleString()} XP` : ' · MAX RANK'}
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-700 transition-transform duration-300 origin-left"
                  style={{ transform: `scaleX(${Math.max(0.03, rankInfo.pctToNext / 100)})` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>{rankInfo.current.summary}</span>
                {rankInfo.next && (
                  <span className="font-mono text-[11px] tabular-nums shrink-0">
                    {(rankInfo.next.minXp - totalXp).toLocaleString()} XP to {rankInfo.next.title}
                  </span>
                )}
              </div>
            </div>

            {/* 3 Unboxed Metric Counters */}
            <div className="lg:col-span-6 grid grid-cols-3 gap-4 lg:pl-6 lg:border-l border-slate-200">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Flame className="w-3.5 h-3.5 text-amber-600" />
                  <span>Study Streak</span>
                </div>
                <div className="font-mono text-xl font-bold text-slate-950 tabular-nums mt-0.5">
                  {stats.streakDays} {stats.streakDays === 1 ? 'Day' : 'Days'}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Target className="w-3.5 h-3.5 text-blue-700" />
                  <span>Bosses Cleared</span>
                </div>
                <div className="font-mono text-xl font-bold text-slate-950 tabular-nums mt-0.5">
                  {stats.clearedStageIds.length} / {QUEST_STAGES.length}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Award className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Medals</span>
                </div>
                <div className="font-mono text-xl font-bold text-slate-950 tabular-nums mt-0.5">
                  {unlockedMedalCount} / {medals.length}
                </div>
              </div>
            </div>
          </div>

          {/* Sub-Navigation Tabs */}
          <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Quest path modes"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200 w-fit"
            >
              {(
                [
                  { id: 'campaign', label: '01. Campaign Map', count: `${stats.clearedStageIds.length}/6` },
                  {
                    id: 'incident',
                    label: '02. Incident Sprint',
                    count: `${stats.clearedIncidentIds.length}/6`,
                  },
                  { id: 'medals', label: '03. Medals & Ranks', count: `${unlockedMedalCount}/8` },
                ] as const
              ).map((tab) => {
                const active = subTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setSubTab(tab.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                      active
                        ? 'bg-white text-slate-950 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-blue-700' : 'text-slate-400'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="text-xs font-mono text-slate-500 tabular-nums">
              Every HLD lab, LLD lab, AWS scenario &amp; boss check adds live XP
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* TAB 1: INTERACTIVE 6-STAGE CAMPAIGN MAP + STAGE BOSS CHECKS           */}
      {/* ===================================================================== */}
      {subTab === 'campaign' && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* Track Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-xl">
              {(
                [
                  ['ALL', 'Full Campaign (6)'],
                  ['HLD', 'HLD Quests (3)'],
                  ['LLD', 'LLD Quests (2)'],
                  ['BOSS', 'Final Boss (1)'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTrackFilter(id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    trackFilter === id
                      ? 'bg-slate-950 text-white'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <span className="text-xs text-slate-500">
              Select any stage to train in its live workspace or clear its Boss Check for bonus XP.
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Connected Vertical Campaign Roadmap */}
            <div className="lg:col-span-5 space-y-3">
              {filteredStages.map((stage, idx) => {
                const selected = stage.id === activeStage.id;
                const cleared = stats.clearedStageIds.includes(stage.id);
                return (
                  <div key={stage.id} className="relative">
                    {idx < filteredStages.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="hidden sm:block absolute left-6 top-full w-px h-3 bg-slate-300"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => handleSelectStage(stage.id)}
                      className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-slate-950 text-white border-slate-950 shadow-sm'
                          : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono">
                        <span className={selected ? 'text-sky-300 font-semibold' : 'text-blue-700 font-semibold'}>
                          {stage.order} · {stage.track}
                        </span>
                        <span className="flex items-center gap-2 tabular-nums">
                          <span className={selected ? 'text-slate-300' : 'text-slate-500'}>
                            +{stage.xpReward} XP
                          </span>
                          {cleared && (
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                selected ? 'text-emerald-300' : 'text-emerald-700'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Cleared
                            </span>
                          )}
                        </span>
                      </div>

                      <div className="font-display text-base font-bold mt-1.5 leading-snug">
                        {stage.title}
                      </div>
                      <p
                        className={`text-xs mt-1 leading-relaxed line-clamp-2 ${
                          selected ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        {stage.subtitle}
                      </p>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Right: Mission Briefing & Playable Stage Boss Challenge */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <span className="text-blue-700 font-semibold">
                      {activeStage.order} · {activeStage.track === 'BOSS' ? 'HLD + LLD Final Boss' : `${activeStage.track} Track`}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="text-slate-500">{activeStage.estimatedTime}</span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="text-slate-700 font-semibold tabular-nums">
                      Reward: +{activeStage.xpReward} XP
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-slate-950">
                    {activeStage.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{activeStage.subtitle}</p>
                </div>

                {isActiveStageCleared && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-700 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    Stage Cleared
                  </div>
                )}
              </div>

              {/* Mission Objectives */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-500">
                  Stage Mastery Objectives
                </div>
                <div className="space-y-2">
                  {activeStage.objectives.map((obj, idx) => (
                    <div
                      key={obj}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-xs text-slate-800 leading-relaxed"
                    >
                      <span className="font-mono font-semibold text-blue-700 shrink-0 tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span>{obj}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Direct Live Workspace Launchers */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate(activeStage.workspaceDest)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  {activeStage.workspaceLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(activeStage.secondaryDest)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {activeStage.secondaryLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Interactive Playable Stage Boss Challenge */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-xs font-mono font-semibold text-blue-700 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" />
                      {activeStage.bossTitle}
                    </div>
                    <p className="text-xs text-slate-600">
                      Clear 3 real interview scenarios with your 3 SLA shields intact to earn +{activeStage.xpReward} XP.
                    </p>
                  </div>

                  {!bossActive ? (
                    <button
                      type="button"
                      onClick={handleStartBoss}
                      className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {isActiveStageCleared ? 'Replay Boss Check' : 'Start Boss Check'}
                    </button>
                  ) : (
                    <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                      <span className="text-slate-600">
                        Q {bossQIdx + 1}/{activeStage.bossQuestions.length}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-800 font-semibold">
                        {[0, 1, 2].map((s) => (
                          <Shield
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s < bossShields ? 'text-blue-700 fill-blue-700/15' : 'text-slate-300'
                            }`}
                          />
                        ))}
                        <span className="ml-1">{bossShields} SLA</span>
                      </span>
                    </div>
                  )}
                </div>

                {bossActive && bossResult === 'none' && (
                  <div className="space-y-3 pt-2 border-t border-slate-200">
                    <p className="text-sm font-semibold text-slate-900 leading-snug">
                      {activeStage.bossQuestions[bossQIdx].prompt}
                    </p>

                    <div className="space-y-2">
                      {activeStage.bossQuestions[bossQIdx].options.map((opt, idx) => {
                        const picked = bossChoice === idx;
                        const isRight = idx === activeStage.bossQuestions[bossQIdx].correctIndex;
                        const answered = bossChoice !== null;

                        let style = 'bg-white border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50';
                        if (answered) {
                          if (isRight) {
                            style = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium';
                          } else if (picked) {
                            style = 'bg-rose-50 border-rose-400 text-rose-950';
                          } else {
                            style = 'bg-white border-slate-200 text-slate-400';
                          }
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={answered}
                            onClick={() => handlePickBossOption(idx)}
                            className={`w-full text-left px-4 py-3 rounded-xl border text-xs leading-relaxed transition-colors flex items-start justify-between gap-3 cursor-pointer disabled:cursor-default ${style}`}
                          >
                            <span className="flex items-start gap-2.5">
                              <span className="font-mono font-semibold shrink-0">
                                {String.fromCharCode(65 + idx)}.
                              </span>
                              <span>{opt}</span>
                            </span>
                            {answered && isRight && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                            )}
                            {answered && picked && !isRight && (
                              <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {bossChoice !== null && (
                      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-xs text-slate-700 leading-relaxed flex-1">
                          <strong
                            className={
                              bossChoice === activeStage.bossQuestions[bossQIdx].correctIndex
                                ? 'text-emerald-700'
                                : 'text-rose-700'
                            }
                          >
                            {bossChoice === activeStage.bossQuestions[bossQIdx].correctIndex
                              ? 'Shield Held — '
                              : 'SLA Hit (-1 Shield) — '}
                          </strong>
                          {activeStage.bossQuestions[bossQIdx].explanation}
                        </p>
                        <button
                          type="button"
                          onClick={handleNextBossStep}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {bossQIdx + 1 < activeStage.bossQuestions.length
                            ? 'Next Scenario'
                            : 'Finish Boss Check'}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {bossActive && bossResult === 'won' && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                      <Trophy className="w-4 h-4 text-emerald-700" />
                      {activeStage.order} Cleared — +{activeStage.xpReward} XP Earned
                    </div>
                    <p className="text-xs text-emerald-900/80 leading-relaxed">
                      You finished with {bossCorrectCount}/{activeStage.bossQuestions.length} correct and {bossShields}/3 SLA shields intact. Your Architect Rank and streak have been updated.
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {nextStage && (
                        <button
                          type="button"
                          onClick={() => handleSelectStage(nextStage.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                        >
                          Advance to {nextStage.order}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleStartBoss}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-300 bg-white text-emerald-900 text-xs font-semibold hover:bg-emerald-50 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Replay
                      </button>
                    </div>
                  </div>
                )}

                {bossActive && bossResult === 'failed' && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-rose-900">
                      <ShieldAlert className="w-4 h-4 text-rose-700" />
                      All 3 SLA Shields Depleted
                    </div>
                    <p className="text-xs text-rose-900/80 leading-relaxed">
                      Review the concepts in {activeStage.workspaceLabel}, then retry the Stage Boss Check to claim +{activeStage.xpReward} XP.
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleStartBoss}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Retry Boss Check
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate(activeStage.workspaceDest)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-300 bg-white text-rose-900 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                      >
                        Train in {activeStage.workspaceLabel}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: DAILY PRODUCTION INCIDENT SPRINT                               */}
      {/* ===================================================================== */}
      {subTab === 'incident' && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Incident Queue */}
            <div className="lg:col-span-4 space-y-2">
              <div className="text-xs font-mono text-slate-500 px-1 pb-1">
                6 Production Outage &amp; Code Regression Scenarios · +75 XP Each
              </div>
              {DAILY_INCIDENT_SPRINTS.map((inc, idx) => {
                const active = idx === incidentIdx;
                const solved = stats.clearedIncidentIds.includes(inc.id);
                return (
                  <button
                    key={inc.id}
                    type="button"
                    onClick={() => {
                      setIncidentIdx(idx);
                      setIncidentChoice(null);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-950 text-white border-slate-950'
                        : 'bg-white text-slate-900 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className={active ? 'text-amber-300 font-semibold' : 'text-amber-700 font-semibold'}>
                        {inc.incidentCode} · {inc.severity} · {inc.track}
                      </span>
                      {solved && (
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            active ? 'text-emerald-300' : 'text-emerald-700'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Resolved
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-semibold mt-1 leading-snug">{inc.title}</div>
                  </button>
                );
              })}
            </div>

            {/* Right Active Incident Triage Console */}
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <span className="text-amber-700 font-semibold inline-flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {activeIncident.incidentCode} · {activeIncident.severity}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="text-blue-700 font-semibold">{activeIncident.track} Incident</span>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="text-slate-500">+75 XP Reward</span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-slate-950">
                    {activeIncident.title}
                  </h2>
                </div>

                {isIncidentSolved && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Postmortem Logged
                  </span>
                )}
              </div>

              <div className="rounded-xl bg-slate-900 text-slate-100 p-5 space-y-1.5">
                <div className="text-xs font-mono text-amber-300">Observed Telemetry &amp; Symptoms</div>
                <p className="text-sm text-slate-100 leading-relaxed">{activeIncident.symptom}</p>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-500">
                  Pick the Production Fix That Solves Root Cause
                </div>
                {activeIncident.options.map((opt, idx) => {
                  const picked = incidentChoice === idx;
                  const isRight = idx === activeIncident.correctIndex;
                  const answered = incidentChoice !== null;

                  let style = 'bg-slate-50/70 border-slate-200 text-slate-800 hover:bg-slate-100';
                  if (answered) {
                    if (isRight) {
                      style = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium';
                    } else if (picked) {
                      style = 'bg-rose-50 border-rose-400 text-rose-950';
                    } else {
                      style = 'bg-white border-slate-200 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answered}
                      onClick={() => handlePickIncidentOption(idx)}
                      className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm leading-relaxed transition-colors flex items-start justify-between gap-3 cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-semibold mt-0.5 shrink-0">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span>{opt}</span>
                      </span>
                      {answered && isRight && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      )}
                      {answered && picked && !isRight && (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {incidentChoice !== null && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs text-slate-700 leading-relaxed flex-1">
                    <strong
                      className={
                        incidentChoice === activeIncident.correctIndex
                          ? 'text-emerald-700'
                          : 'text-rose-700'
                      }
                    >
                      {incidentChoice === activeIncident.correctIndex
                        ? 'Incident Resolved (+75 XP) — '
                        : 'Still Degraded — '}
                    </strong>
                    {activeIncident.postmortem}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {incidentChoice !== activeIncident.correctIndex && (
                      <button
                        type="button"
                        onClick={() => setIncidentChoice(null)}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                      >
                        Try Again
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setIncidentIdx((i) => (i + 1) % DAILY_INCIDENT_SPRINTS.length);
                        setIncidentChoice(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                    >
                      Next Incident
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: MASTERY MEDALS, XP BREAKDOWN & ARCHITECT RANK LADDER           */}
      {/* ===================================================================== */}
      {subTab === 'medals' && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* XP Breakdown Table */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-slate-950">
                Live XP Ledger Across All Workspaces
              </h2>
              <span className="font-mono text-sm font-bold text-blue-700 tabular-nums">
                Total: {totalXp.toLocaleString()} XP
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 pt-2 border-t border-slate-100">
              {breakdown.map((row) => (
                <div key={row.label} className="space-y-0.5">
                  <div className="text-xs text-slate-500">{row.label}</div>
                  <div className="font-mono text-lg font-bold text-slate-950 tabular-nums">
                    +{row.xp} XP
                  </div>
                  <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                    Completed: {row.count}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 8 Unlockable Medals Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-950">
                Engineering Mastery Medals
              </h2>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {unlockedMedalCount} / {medals.length} unlocked
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {medals.map((medal) => {
                const pct = Math.min(100, Math.round((medal.progress / medal.target) * 100));
                return (
                  <div
                    key={medal.id}
                    className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${
                      medal.unlocked
                        ? 'bg-white border-emerald-300'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span
                          className={
                            medal.unlocked
                              ? 'text-emerald-700 font-semibold inline-flex items-center gap-1'
                              : 'text-slate-400'
                          }
                        >
                          {medal.unlocked ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Unlocked
                            </>
                          ) : (
                            'In Progress'
                          )}
                        </span>
                        <span className="text-slate-500 tabular-nums">
                          {medal.progress}/{medal.target}
                        </span>
                      </div>
                      <div className="font-display text-base font-bold text-slate-950">
                        {medal.title}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{medal.description}</p>
                    </div>

                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-transform duration-300 origin-left ${
                          medal.unlocked ? 'bg-emerald-600' : 'bg-blue-700'
                        }`}
                        style={{ transform: `scaleX(${Math.max(0.02, pct / 100)})` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6-Tier Architect Rank Ladder */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-950">
              Architect Rank Ladder
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-[11px] font-semibold text-slate-600">
                    <th className="py-2.5 px-4">Level</th>
                    <th className="py-2.5 px-4">Architect Rank</th>
                    <th className="py-2.5 px-4">XP Threshold</th>
                    <th className="py-2.5 px-4">Engineering Capability</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {ARCHITECT_RANKS.map((rank) => {
                    const isCurrent = rank.level === rankInfo.current.level;
                    const isAchieved = totalXp >= rank.minXp;
                    return (
                      <tr key={rank.level} className={isCurrent ? 'bg-blue-50/40' : ''}>
                        <td className="py-3 px-4 font-mono font-semibold text-slate-700 tabular-nums">
                          Lv.{rank.level}
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-950">{rank.title}</td>
                        <td className="py-3 px-4 font-mono text-slate-600 tabular-nums">
                          {rank.minXp.toLocaleString()} XP
                        </td>
                        <td className="py-3 px-4 text-slate-600">{rank.summary}</td>
                        <td className="py-3 px-4 font-mono font-semibold whitespace-nowrap">
                          {isCurrent ? (
                            <span className="text-blue-700">Current Rank</span>
                          ) : isAchieved ? (
                            <span className="text-emerald-700">Achieved</span>
                          ) : (
                            <span className="text-slate-400">Locked</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
