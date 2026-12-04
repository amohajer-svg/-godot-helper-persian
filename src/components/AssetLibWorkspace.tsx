import React from 'react';
import { Package, Plus, Layers, CircleDot, Sun, Type } from 'lucide-react';
import { NodeType } from '../types/godot';

interface AssetLibWorkspaceProps {
  onQuickAddPrefab: (type: NodeType, name: string) => void;
  onBackTo2D: () => void;
}

const STARTER_PACKS: {
  id: string;
  titleEn: string;
  titleFa: string;
  category: string;
  descFa: string;
  nodeType: NodeType;
  nodeName: string;
  Icon: React.ComponentType<{ className?: string }>;
  accent: string;
}[] = [
  {
    id: 'pack_platform',
    titleEn: '2D Platform Block',
    titleFa: 'سکوی پرش آماده',
    category: 'StaticBody2D · Physics',
    descFa: 'یک سکوی فیزیکی آماده به صحنه اضافه می‌کند تا مسیر پرش جدید بسازید.',
    nodeType: 'StaticBody2D',
    nodeName: 'JumpPlatform',
    Icon: Layers,
    accent: 'text-[#60A5FA]',
  },
  {
    id: 'pack_coin',
    titleEn: 'Collectible Gold Coin',
    titleFa: 'سکه امتیازدهی (Area2D)',
    category: 'Area2D · Signal Ready',
    descFa: 'سکه آماده با سیگنال متصل‌شده body_entered برای جمع‌آوری در حالت Play.',
    nodeType: 'Area2D',
    nodeName: 'GoldCoin',
    Icon: CircleDot,
    accent: 'text-[#FBBF24]',
  },
  {
    id: 'pack_light',
    titleEn: 'Ambient Glow Light',
    titleFa: 'نور نقطه‌ای ۲ بعدی',
    category: 'PointLight2D · Atmosphere',
    descFa: 'منبع نور نرم برای برجسته کردن مسیرها یا سکه‌های ویژه در صحنه.',
    nodeType: 'PointLight2D',
    nodeName: 'StageLight',
    Icon: Sun,
    accent: 'text-[#FDE047]',
  },
  {
    id: 'pack_label',
    titleEn: 'Stage Banner Label',
    titleFa: 'برچسب متنی مرحله',
    category: 'Label · UI',
    descFa: 'متن راهنما یا عنوان مرحله که مستقیماً روی بوم ۲ بعدی نمایش داده می‌شود.',
    nodeType: 'Label',
    nodeName: 'StageSign',
    Icon: Type,
    accent: 'text-[#34D399]',
  },
];

export const AssetLibWorkspace: React.FC<AssetLibWorkspaceProps> = ({
  onQuickAddPrefab,
  onBackTo2D,
}) => {
  return (
    <div
      dir="rtl"
      className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#181C22] overflow-y-auto p-6 font-persian"
    >
      <div className="max-w-3xl mx-auto w-full space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#303846] pb-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#5CA4DB] font-editor text-xs font-semibold">
              <Package className="w-4 h-4" />
              <span>AssetLib · کتابخانه دارایی‌های رایگان Godot</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              بسته‌های آماده برای ساخت سریع مرحله
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              در نرم‌افزار واقعی Godot، بخش AssetLib محل دانلود پلاگین‌ها، شیدرها و صحنه‌های متن‌باز جامعه گودو است. اینجا می‌توانید با یک کلیک آبجکت‌های آماده به صحنه ۲ بعدی خود اضافه کنید.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackTo2D}
            className="px-3.5 py-2 text-xs font-medium bg-[#2E3642] hover:bg-[#3A4454] text-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            بازگشت به نمای 2D
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {STARTER_PACKS.map((pack) => (
            <div
              key={pack.id}
              className="p-4 rounded-lg bg-[#252B34] border border-[#363F4D] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-editor text-xs text-slate-400">
                    {pack.category}
                  </span>
                  <pack.Icon className={`w-4 h-4 ${pack.accent}`} />
                </div>
                <h3 className="text-sm font-semibold text-white">
                  {pack.titleFa}{' '}
                  <span className="font-editor text-xs text-slate-400 font-normal">
                    ({pack.titleEn})
                  </span>
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {pack.descFa}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onQuickAddPrefab(pack.nodeType, pack.nodeName)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#478CBF] hover:bg-[#569CD1] rounded-md transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>افزودن به صحنه 2D</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
