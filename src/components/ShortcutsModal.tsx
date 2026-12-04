import React from 'react';
import { Keyboard, X } from 'lucide-react';
import { SHORTCUT_GROUPS } from '../data/initialScene';

interface ShortcutsModalProps {
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ onClose }) => {
  return (
    <div
      dir="rtl"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 font-persian"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#212730] border border-[#3E4858] rounded-lg shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-[#1A1F26] border-b border-[#363F4D] flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <Keyboard className="w-4 h-4 text-[#5CA4DB]" />
            <h2 className="text-sm font-bold">
              راهنمای کلیدهای میانبر Godot 4 (فعال در شبیه‌ساز)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
            aria-label="بستن پنجره میانبرها"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[75vh] overflow-y-auto space-y-5">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.groupFa} className="space-y-2.5">
              <h3 className="text-xs font-semibold text-[#5CA4DB] border-b border-[#303846] pb-1.5">
                {group.groupFa}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {group.items.map((item) => (
                  <div
                    key={item.keys}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded bg-[#181C22] border border-[#303846]"
                  >
                    <div className="min-w-0">
                      <div className="text-xs text-slate-100 font-medium">
                        {item.actionFa}
                      </div>
                      <div className="font-editor text-[11px] text-slate-400">
                        {item.actionEn}
                      </div>
                    </div>
                    <kbd
                      dir="ltr"
                      className="px-2 py-1 rounded bg-[#252B34] border border-[#3E4858] font-code text-[11px] text-[#FBBF24] shrink-0"
                    >
                      {item.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
