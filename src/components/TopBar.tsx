import React from 'react';
import { Keyboard } from 'lucide-react';
import { LearningMode } from '../types/godot';

interface TopBarProps {
  mode: LearningMode;
  onModeChange: (mode: LearningMode) => void;
  onOpenShortcuts: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  mode,
  onModeChange,
  onOpenShortcuts,
}) => {
  return (
    <header
      dir="rtl"
      className="h-12 shrink-0 flex items-center justify-between gap-8 px-5 bg-[#161A20] border-b border-[#303846]"
    >
      {/* Zone 1: Single text element wordmark */}
      <button
        type="button"
        onClick={() => onModeChange('missions')}
        className="font-editor text-base font-bold tracking-tight text-slate-100 hover:text-[#5CA4DB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        Godot Interactive Lab
      </button>

      {/* Zone 2: Clean single-line navigation links */}
      <nav
        aria-label="حالت‌های یادگیری"
        className="flex items-center gap-6 text-sm font-medium"
      >
        <button
          type="button"
          onClick={() => onModeChange('missions')}
          className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            mode === 'missions'
              ? 'border-[#478CBF] text-white'
              : 'border-transparent text-slate-400 hover:text-slate-100'
          }`}
        >
          ماموریت‌های عملی
        </button>
        <button
          type="button"
          onClick={() => onModeChange('tour')}
          className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            mode === 'tour'
              ? 'border-[#478CBF] text-white'
              : 'border-transparent text-slate-400 hover:text-slate-100'
          }`}
        >
          شناخت بخش‌ها
        </button>
        <button
          type="button"
          onClick={() => onModeChange('sandbox')}
          className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            mode === 'sandbox'
              ? 'border-[#478CBF] text-white'
              : 'border-transparent text-slate-400 hover:text-slate-100'
          }`}
        >
          تمرین آزاد
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onOpenShortcuts}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium text-white bg-[#478CBF] hover:bg-[#569CD1] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CA4DB]"
        >
          <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
          <span>راهنمای میانبرها</span>
        </button>
      </div>
    </header>
  );
};
