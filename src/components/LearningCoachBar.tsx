import React from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  RotateCcw,
  Plus,
  Play,
  Compass,
  Sparkles,
} from 'lucide-react';
import { MISSIONS, TOUR_ZONES } from '../data/initialScene';
import {
  LearningMode,
  MissionProgressFlags,
  TourZoneId,
} from '../types/godot';

interface LearningCoachBarProps {
  mode: LearningMode;
  currentMissionIndex: number;
  onSelectMissionIndex: (idx: number) => void;
  missionFlags: MissionProgressFlags;
  spotlightActive: boolean;
  onToggleSpotlight: () => void;
  activeTourZone: TourZoneId;
  onSelectTourZone: (zone: TourZoneId) => void;
  onResetScene: () => void;
  onOpenCreateNode: () => void;
  onRunScene: () => void;
  onResetProgress: () => void;
}

export const LearningCoachBar: React.FC<LearningCoachBarProps> = ({
  mode,
  currentMissionIndex,
  onSelectMissionIndex,
  missionFlags,
  spotlightActive,
  onToggleSpotlight,
  activeTourZone,
  onSelectTourZone,
  onResetScene,
  onOpenCreateNode,
  onRunScene,
  onResetProgress,
}) => {
  if (mode === 'missions') {
    const mission = MISSIONS[currentMissionIndex] ?? MISSIONS[0];
    const completedCount = MISSIONS.filter((m) =>
      m.checkCompleted(missionFlags)
    ).length;
    const isCurrentDone = mission.checkCompleted(missionFlags);
    const allDone = completedCount === MISSIONS.length;

    return (
      <section
        dir="rtl"
        className="shrink-0 px-4 py-2.5 bg-[#1B222C] border-b border-[#363F4D] font-persian"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Mission Step & Instruction */}
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
              {isCurrentDone ? (
                <CheckCircle2 className="w-5 h-5 text-[#34D399]" aria-hidden="true" />
              ) : (
                <span className="w-5 h-5 rounded-full bg-[#478CBF] text-white font-code text-xs font-semibold flex items-center justify-center">
                  {mission.number}
                </span>
              )}
            </div>

            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-white">
                  مرحله {mission.number} از {MISSIONS.length}: {mission.titleFa}
                </span>
                <span className="text-slate-500" aria-hidden="true">
                  ·
                </span>
                <span className="font-editor text-[11px] text-[#5CA4DB]">
                  {mission.subtitleEn}
                </span>
                {isCurrentDone && (
                  <>
                    <span className="text-slate-500" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#34D399] font-semibold">
                      تکمیل شد!
                    </span>
                  </>
                )}
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {mission.instructionFa}{' '}
                <span className="text-slate-400">({mission.hintFa})</span>
              </p>
            </div>
          </div>

          {/* Right Controls: Shortcuts, Spotlight, Step Navigation */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden xl:flex items-center gap-1 text-[11px] text-slate-400 ml-1">
              {mission.shortcuts.map((sc) => (
                <kbd
                  key={sc}
                  dir="ltr"
                  className="px-1.5 py-0.5 rounded bg-[#252B34] border border-[#3E4858] font-code text-[10px] text-slate-200"
                >
                  {sc}
                </kbd>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleSpotlight}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                spotlightActive
                  ? 'bg-[#FBBF24]/20 text-[#FBBF24] border-[#FBBF24]/60'
                  : 'bg-[#252B34] text-slate-200 border-[#363F4D] hover:border-[#FBBF24]/60 hover:text-[#FBBF24]'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
              <span>نشان بده کجاست</span>
            </button>

            <div className="flex items-center gap-1 border-r border-[#363F4D] pr-2">
              <button
                type="button"
                disabled={currentMissionIndex === 0}
                onClick={() => onSelectMissionIndex(Math.max(0, currentMissionIndex - 1))}
                className="p-1.5 rounded bg-[#252B34] hover:bg-[#2E3642] disabled:opacity-40 text-slate-200 cursor-pointer disabled:cursor-not-allowed"
                aria-label="مرحله قبلی"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                disabled={currentMissionIndex >= MISSIONS.length - 1}
                onClick={() =>
                  onSelectMissionIndex(
                    Math.min(MISSIONS.length - 1, currentMissionIndex + 1)
                  )
                }
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  isCurrentDone && currentMissionIndex < MISSIONS.length - 1
                    ? 'bg-[#34D399] text-[#0F172A] hover:bg-[#4ADE80]'
                    : 'bg-[#252B34] hover:bg-[#2E3642] text-slate-200'
                }`}
              >
                <span>مرحله بعد</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Clean Minimal Progress Strip */}
        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1 flex-1">
            {MISSIONS.map((m, idx) => {
              const done = m.checkCompleted(missionFlags);
              const active = idx === currentMissionIndex;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMissionIndex(idx)}
                  title={`${m.number}. ${m.titleFa}`}
                  className={`h-1.5 flex-1 rounded-full transition-colors cursor-pointer ${
                    done
                      ? 'bg-[#34D399]'
                      : active
                      ? 'bg-[#478CBF]'
                      : 'bg-[#2E3642] hover:bg-[#3E4858]'
                  }`}
                  aria-label={`رفتن به مرحله ${m.number}: ${m.titleFa}`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-400 shrink-0">
            <span className="font-code">
              {completedCount}/{MISSIONS.length}
            </span>
            {allDone && (
              <span className="inline-flex items-center gap-1 text-[#34D399] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                همه مراحل کامل شد!
              </span>
            )}
            {completedCount > 0 && (
              <button
                type="button"
                onClick={onResetProgress}
                className="text-slate-500 hover:text-slate-200 underline cursor-pointer"
              >
                شروع مجدد
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (mode === 'tour') {
    const zoneIndex = TOUR_ZONES.findIndex((z) => z.id === activeTourZone);
    const zone = TOUR_ZONES[zoneIndex] ?? TOUR_ZONES[0];

    return (
      <section
        dir="rtl"
        className="shrink-0 px-4 py-2.5 bg-[#1B222C] border-b border-[#363F4D] font-persian"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Compass className="w-4 h-4 text-[#FBBF24] shrink-0" aria-hidden="true" />
              <span className="font-semibold text-white">{zone.titleFa}</span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="font-editor text-[11px] text-[#5CA4DB]">
                {zone.titleEn}
              </span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="text-[11px] text-slate-400">
                روی هر پنل ادیتور کلیک کنید تا توضیح آن باز شود
              </span>
            </div>

            <p className="text-xs text-slate-200 leading-relaxed">
              {zone.detailsFa}{' '}
              <span className="text-[#FBBF24]">نکته حرفه‌ای:</span>{' '}
              <span className="text-slate-300">{zone.workflowTipFa}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden lg:flex items-center gap-1.5">
              {zone.shortcuts.slice(0, 3).map((s) => (
                <span
                  key={s.keys}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-300"
                >
                  <kbd
                    dir="ltr"
                    className="px-1.5 py-0.5 rounded bg-[#252B34] border border-[#3E4858] font-code text-[10px] text-white"
                  >
                    {s.keys}
                  </kbd>
                  <span className="text-slate-400">{s.labelFa}</span>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-1 border-r border-[#363F4D] pr-2">
              <button
                type="button"
                onClick={() => {
                  const prev = (zoneIndex - 1 + TOUR_ZONES.length) % TOUR_ZONES.length;
                  onSelectTourZone(TOUR_ZONES[prev].id);
                }}
                className="p-1.5 rounded bg-[#252B34] hover:bg-[#2E3642] text-slate-200 cursor-pointer"
                aria-label="بخش قبلی"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="font-code text-xs text-slate-300 px-1.5">
                {zoneIndex + 1}/{TOUR_ZONES.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = (zoneIndex + 1) % TOUR_ZONES.length;
                  onSelectTourZone(TOUR_ZONES[next].id);
                }}
                className="p-1.5 rounded bg-[#252B34] hover:bg-[#2E3642] text-slate-200 cursor-pointer"
                aria-label="بخش بعدی"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Sandbox Mode Bar
  return (
    <section
      dir="rtl"
      className="shrink-0 px-4 py-2 bg-[#1B222C] border-b border-[#363F4D] flex flex-wrap items-center justify-between gap-3 font-persian"
    >
      <div className="text-xs text-slate-300">
        <span className="font-semibold text-white">حالت تمرین آزاد (Sandbox):</span>{' '}
        آزادانه نود اضافه کنید، سکوها را بچینید، فیزیک بازیکن را در Inspector تغییر دهید و با F6 بازی بسازید.
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenCreateNode}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[#252B34] hover:bg-[#2E3642] text-slate-100 border border-[#363F4D] rounded transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5 text-[#5CA4DB]" />
          <span>نود جدید (Ctrl+A)</span>
        </button>

        <button
          type="button"
          onClick={onRunScene}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[#34D399]/15 hover:bg-[#34D399]/25 text-[#34D399] border border-[#34D399]/40 rounded transition-colors cursor-pointer whitespace-nowrap"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>اجرای بازی (F6)</span>
        </button>

        <button
          type="button"
          onClick={onResetScene}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[#252B34] hover:bg-[#2E3642] text-slate-300 hover:text-white border border-[#363F4D] rounded transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>بازنشانی صحنه</span>
        </button>
      </div>
    </section>
  );
};
