import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Square,
  Clapperboard,
  Code2,
  Layers,
  Package,
  Save,
  RotateCcw,
  Plus,
  Keyboard,
} from 'lucide-react';
import { LearningMode, TourZoneId, WorkspaceTab } from '../types/godot';

interface GodotMenuBarProps {
  workspace: WorkspaceTab;
  onWorkspaceChange: (tab: WorkspaceTab) => void;
  isPlaying: boolean;
  onRunProject: () => void;
  onRunCurrentScene: () => void;
  onStopPlay: () => void;
  onSaveScene: () => void;
  onResetScene: () => void;
  onOpenCreateNode: () => void;
  onOpenShortcuts: () => void;
  onToggleCollisions: () => void;
  showCollisions: boolean;
  isSpotlight: boolean;
  learningMode: LearningMode;
  activeTourZone: TourZoneId | null;
  onSelectTourZone: (zone: TourZoneId) => void;
}

type OpenMenu = 'Scene' | 'Project' | 'Debug' | 'Editor' | 'Help' | null;

export const GodotMenuBar: React.FC<GodotMenuBarProps> = ({
  workspace,
  onWorkspaceChange,
  isPlaying,
  onRunProject,
  onRunCurrentScene,
  onStopPlay,
  onSaveScene,
  onResetScene,
  onOpenCreateNode,
  onOpenShortcuts,
  onToggleCollisions,
  showCollisions,
  isSpotlight,
  learningMode,
  activeTourZone,
  onSelectTourZone,
}) => {
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isTourSelected = learningMode === 'tour' && activeTourZone === 'playbar';

  return (
    <div
      dir="ltr"
      onClick={() => {
        if (learningMode === 'tour') onSelectTourZone('playbar');
      }}
      className={`h-10 shrink-0 flex items-center justify-between px-3 bg-[#212730] border-b border-[#363F4D] font-editor select-none transition-shadow ${
        isSpotlight || isTourSelected ? 'godot-spotlight' : ''
      } ${learningMode === 'tour' ? 'cursor-pointer hover:bg-[#272E3A]' : ''}`}
    >
      {/* Left: Authentic Godot Menus */}
      <div ref={menuRef} className="relative flex items-center gap-0.5 text-xs text-slate-300">
        {/* Godot minimal emblem SVG */}
        <div
          className="w-6 h-6 mr-1.5 flex items-center justify-center rounded bg-[#2A3240] text-[#5CA4DB] shrink-0"
          title="Godot 4 Simulator"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
            <path d="M4.5 6.5L7 4l2.2 1.8c.9-.2 1.8-.3 2.8-.3s1.9.1 2.8.3L17 4l2.5 2.5-1.2 2.4c.5.9.7 2 .7 3.1v4.5c0 2.5-3.1 4-7 4s-7-1.5-7-4V12c0-1.1.2-2.2.7-3.1L4.5 6.5zm4.5 6a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm6 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm-5 4.8h4v1.2h-4v-1.2z" />
          </svg>
        </div>

        {(['Scene', 'Project', 'Debug', 'Editor', 'Help'] as const).map((menuName) => (
          <div key={menuName} className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (learningMode === 'tour') {
                  onSelectTourZone('playbar');
                  return;
                }
                setOpenMenu(openMenu === menuName ? null : menuName);
              }}
              className={`px-2 py-1 rounded text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                openMenu === menuName
                  ? 'bg-[#363F4D] text-white'
                  : 'hover:bg-[#2E3642] text-slate-300'
              }`}
            >
              {menuName}
            </button>

            {openMenu === menuName && (
              <div className="absolute left-0 top-full mt-1 w-56 bg-[#252B34] border border-[#3E4858] rounded-md shadow-xl py-1 z-50 text-xs text-slate-200">
                {menuName === 'Scene' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenCreateNode();
                        setOpenMenu(null);
                      }}
                      className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-[#478CBF] hover:text-white cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Plus className="w-3.5 h-3.5" /> Add Child Node
                      </span>
                      <span className="font-code text-[11px] opacity-75">Ctrl+A</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSaveScene();
                        setOpenMenu(null);
                      }}
                      className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-[#478CBF] hover:text-white cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Save className="w-3.5 h-3.5" /> Save Scene
                      </span>
                      <span className="font-code text-[11px] opacity-75">Ctrl+S</span>
                    </button>
                    <div className="my-1 border-t border-[#363F4D]" />
                    <button
                      type="button"
                      onClick={() => {
                        onResetScene();
                        setOpenMenu(null);
                      }}
                      className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-[#478CBF] hover:text-white cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Scene
                      </span>
                    </button>
                  </>
                )}

                {menuName === 'Project' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onRunProject();
                        setOpenMenu(null);
                      }}
                      className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-[#478CBF] hover:text-white cursor-pointer"
                    >
                      <span>Run Project</span>
                      <span className="font-code text-[11px] opacity-75">F5</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onRunCurrentScene();
                        setOpenMenu(null);
                      }}
                      className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-[#478CBF] hover:text-white cursor-pointer"
                    >
                      <span>Run Current Scene</span>
                      <span className="font-code text-[11px] opacity-75">F6</span>
                    </button>
                  </>
                )}

                {menuName === 'Debug' && (
                  <button
                    type="button"
                    onClick={() => {
                      onToggleCollisions();
                      setOpenMenu(null);
                    }}
                    className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-[#478CBF] hover:text-white cursor-pointer"
                  >
                    <span>Visible Collision Shapes</span>
                    <span className="font-code text-[11px]">
                      {showCollisions ? 'ON' : 'OFF'}
                    </span>
                  </button>
                )}

                {menuName === 'Editor' && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenShortcuts();
                      setOpenMenu(null);
                    }}
                    className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-[#478CBF] hover:text-white cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Keyboard className="w-3.5 h-3.5" /> Editor Shortcuts
                    </span>
                  </button>
                )}

                {menuName === 'Help' && (
                  <div className="px-3 py-2 text-right font-persian text-slate-300 leading-relaxed" dir="rtl">
                    این محیط شبیه‌ساز آموزشی موتور بازی‌سازی Godot 4 است. برای تغییر حالت آموزش از نوار بالایی استفاده کنید.
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Center: Workspace Switcher (2D | Script | AssetLib) */}
      <div className="flex items-center gap-1 bg-[#1A1F26] p-0.5 rounded-md border border-[#303846]">
        {(
          [
            { id: '2D', label: '2D', icon: Layers },
            { id: 'Script', label: 'Script', icon: Code2 },
            { id: 'AssetLib', label: 'AssetLib', icon: Package },
          ] as const
        ).map(({ id, label, icon: Icon }) => {
          const active = workspace === id;
          return (
            <button
              key={id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (learningMode === 'tour') {
                  onSelectTourZone('playbar');
                  return;
                }
                onWorkspaceChange(id);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#478CBF] text-white'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-[#272F3B]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Right: Authentic Play Controls (F5 / Stop F8 / Run Current Scene F6) */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (learningMode === 'tour') {
              onSelectTourZone('playbar');
              return;
            }
            onRunProject();
          }}
          title="Run Project (F5) — اجرای کل پروژه"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-[#2A3240] hover:bg-[#34D399]/20 text-[#34D399] border border-[#363F4D] hover:border-[#34D399]/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          <span className="font-code text-[11px]">F5</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (learningMode === 'tour') {
              onSelectTourZone('playbar');
              return;
            }
            onStopPlay();
          }}
          disabled={!isPlaying}
          title="Stop Running Project (F8) — توقف بازی"
          className={`p-1.5 rounded border transition-colors cursor-pointer ${
            isPlaying
              ? 'bg-[#F87171]/20 border-[#F87171]/60 text-[#F87171] hover:bg-[#F87171]/30'
              : 'bg-[#252B34] border-[#303846] text-slate-600 cursor-not-allowed'
          }`}
          aria-label="Stop Running Game"
        >
          <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (learningMode === 'tour') {
              onSelectTourZone('playbar');
              return;
            }
            onRunCurrentScene();
          }}
          title="Run Current Scene (F6) — اجرای صحنه فعلی"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-[#2A3240] hover:bg-[#478CBF]/25 text-[#5CA4DB] border border-[#363F4D] hover:border-[#478CBF]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Clapperboard className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="font-code text-[11px]">F6</span>
        </button>
      </div>
    </div>
  );
};
