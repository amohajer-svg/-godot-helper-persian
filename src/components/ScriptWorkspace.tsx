import React, { useState } from 'react';
import { FileCode2, Info, Play, RotateCcw } from 'lucide-react';
import { SceneNode } from '../types/godot';

interface ScriptWorkspaceProps {
  playerNode: SceneNode | undefined;
  onUpdatePlayer: (patch: Partial<SceneNode>) => void;
  onRunScene: () => void;
}

interface AnnotatedLine {
  lineNo: number;
  code: React.ReactNode;
  explanationFa?: string;
}

export const ScriptWorkspace: React.FC<ScriptWorkspaceProps> = ({
  playerNode,
  onUpdatePlayer,
  onRunScene,
}) => {
  const [selectedLine, setSelectedLine] = useState<number>(3);

  const speed = playerNode?.speed ?? 260;
  const jumpVelocity = playerNode?.jumpVelocity ?? 460;
  const gravity = playerNode?.gravity ?? 1100;

  const lines: AnnotatedLine[] = [
    {
      lineNo: 1,
      code: (
        <>
          <span className="text-[#F87171]">extends</span>{' '}
          <span className="text-[#34D399]">CharacterBody2D</span>
        </>
      ),
      explanationFa:
        'این خط مشخص می‌کند که اسکریپت به یک نود از نوع CharacterBody2D متصل است و تمام قابلیت‌های حرکتی و برخورد آن را به ارث می‌برد.',
    },
    { lineNo: 2, code: <span className="text-slate-500">&nbsp;</span> },
    {
      lineNo: 3,
      code: (
        <>
          <span className="text-[#FBBF24]">@export</span>{' '}
          <span className="text-[#F87171]">var</span>{' '}
          <span className="text-slate-100">SPEED</span>:{' '}
          <span className="text-[#38BDF8]">float</span> ={' '}
          <span className="text-[#34D399] font-semibold">{speed.toFixed(1)}</span>
        </>
      ),
      explanationFa:
        'کلمه @export باعث می‌شود متغیر SPEED در پنل Inspector نیز نمایش داده شود تا بدون تغییر کد، سرعت حرکت کاراکتر را تنظیم کنید.',
    },
    {
      lineNo: 4,
      code: (
        <>
          <span className="text-[#FBBF24]">@export</span>{' '}
          <span className="text-[#F87171]">var</span>{' '}
          <span className="text-slate-100">JUMP_VELOCITY</span>:{' '}
          <span className="text-[#38BDF8]">float</span> ={' '}
          <span className="text-[#34D399] font-semibold">-{jumpVelocity.toFixed(1)}</span>
        </>
      ),
      explanationFa:
        'در گودو ۲ بعدی محور Y به سمت پایین مثبت است؛ به همین دلیل برای پرش به سمت بالا، مقدار JUMP_VELOCITY با علامت منفی تعریف می‌شود.',
    },
    {
      lineNo: 5,
      code: (
        <>
          <span className="text-[#FBBF24]">@export</span>{' '}
          <span className="text-[#F87171]">var</span>{' '}
          <span className="text-slate-100">GRAVITY</span>:{' '}
          <span className="text-[#38BDF8]">float</span> ={' '}
          <span className="text-[#34D399] font-semibold">{gravity.toFixed(1)}</span>
        </>
      ),
      explanationFa:
        'شتاب جاذبه که هر فریم بازیکن را به سمت پایین (زمین و سکوها) می‌کشد.',
    },
    { lineNo: 6, code: <span className="text-slate-500">&nbsp;</span> },
    {
      lineNo: 7,
      code: (
        <>
          <span className="text-[#F87171]">func</span>{' '}
          <span className="text-[#5CA4DB]">_physics_process</span>(
          <span className="text-slate-200">delta</span>:{' '}
          <span className="text-[#38BDF8]">float</span>) -&gt;{' '}
          <span className="text-[#38BDF8]">void</span>:
        </>
      ),
      explanationFa:
        'تابع _physics_process در هر فریم فیزیک (معمولاً ۶۰ بار در ثانیه) اجرا می‌شود. پارامتر delta فاصله زمانی بین دو فریم است.',
    },
    {
      lineNo: 8,
      code: (
        <>
          {'    '}
          <span className="text-[#F87171]">if not</span>{' '}
          <span className="text-[#5CA4DB]">is_on_floor</span>():
        </>
      ),
      explanationFa:
        'بررسی می‌کند آیا بازیکن روی زمین یا سکو ایستاده است یا در هواست تا جاذبه روی او اعمال شود.',
    },
    {
      lineNo: 9,
      code: (
        <>
          {'        '}
          <span className="text-slate-100">velocity.y</span> +={' '}
          <span className="text-slate-100">GRAVITY</span> *{' '}
          <span className="text-slate-200">delta</span>
        </>
      ),
      explanationFa: 'سرعت عمودی بازیکن در هوا را متناسب با جاذبه و delta افزایش می‌دهد.',
    },
    { lineNo: 10, code: <span className="text-slate-500">&nbsp;</span> },
    {
      lineNo: 11,
      code: (
        <>
          {'    '}
          <span className="text-[#F87171]">if</span>{' '}
          <span className="text-[#38BDF8]">Input</span>.
          <span className="text-[#5CA4DB]">is_action_just_pressed</span>(
          <span className="text-[#FBBF24]">&quot;ui_accept&quot;</span>){' '}
          <span className="text-[#F87171]">and</span>{' '}
          <span className="text-[#5CA4DB]">is_on_floor</span>():
        </>
      ),
      explanationFa:
        'اگر بازیکن روی زمین باشد و کلید پرش (Space یا ui_accept) فشرده شود، شرط پرش فعال می‌شود.',
    },
    {
      lineNo: 12,
      code: (
        <>
          {'        '}
          <span className="text-slate-100">velocity.y</span> ={' '}
          <span className="text-slate-100">JUMP_VELOCITY</span>
        </>
      ),
      explanationFa: 'سرعت رو به بالای پرش را به بازیکن اعمال می‌کند.',
    },
    { lineNo: 13, code: <span className="text-slate-500">&nbsp;</span> },
    {
      lineNo: 14,
      code: (
        <>
          {'    '}
          <span className="text-[#F87171]">var</span>{' '}
          <span className="text-slate-200">direction</span> :={' '}
          <span className="text-[#38BDF8]">Input</span>.
          <span className="text-[#5CA4DB]">get_axis</span>(
          <span className="text-[#FBBF24]">&quot;ui_left&quot;</span>,{' '}
          <span className="text-[#FBBF24]">&quot;ui_right&quot;</span>)
        </>
      ),
      explanationFa:
        'جهت حرکت چپ (-1)، راست (+1) یا توقف (0) را از کلیدهای جهت‌نما یا A/D می‌خواند.',
    },
    {
      lineNo: 15,
      code: (
        <>
          {'    '}
          <span className="text-slate-100">velocity.x</span> ={' '}
          <span className="text-slate-200">direction</span> *{' '}
          <span className="text-slate-100">SPEED</span>
        </>
      ),
      explanationFa: 'جهت حرکت را در SPEED ضرب می‌کند تا سرعت افقی بازیکن محاسبه شود.',
    },
    {
      lineNo: 16,
      code: (
        <>
          {'    '}
          <span className="text-[#5CA4DB]">move_and_slide</span>()
        </>
      ),
      explanationFa:
        'مهم‌ترین تابع حرکتی در CharacterBody2D؛ کاراکتر را جابه‌جا می‌کند و به‌طور خودکار برخورد با دیوارها و سکوها را مدیریت می‌کند.',
    },
  ];

  const activeExplanation =
    lines.find((l) => l.lineNo === selectedLine)?.explanationFa ??
    'روی هر خط از کد کلیک کنید تا توضیح فارسی و کاربرد آن در GDScript نمایش داده شود.';

  return (
    <div dir="ltr" className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#181C22] font-editor">
      {/* Script Top Bar */}
      <div className="h-9 px-3 flex items-center justify-between bg-[#232932] border-b border-[#363F4D] shrink-0">
        <div className="flex items-center gap-2 text-xs text-slate-200">
          <FileCode2 className="w-3.5 h-3.5 text-[#34D399]" />
          <span className="font-code">res://scripts/player.gd</span>
          <span className="text-slate-500">·</span>
          <span className="text-slate-400">GDScript</span>
        </div>

        <button
          type="button"
          onClick={onRunScene}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-[#34D399]/15 hover:bg-[#34D399]/25 text-[#34D399] border border-[#34D399]/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Play className="w-3 h-3 fill-current" />
          <span>Test Script (F6)</span>
        </button>
      </div>

      {/* Main Split: Code Editor + Interactive Parameter & Persian Concept Guide */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Code Lines */}
        <div className="flex-1 overflow-y-auto p-3 font-code text-xs leading-6 bg-[#181C22]">
          {lines.map((line) => {
            const isSelected = selectedLine === line.lineNo;
            const hasNote = Boolean(line.explanationFa);
            return (
              <div
                key={line.lineNo}
                onClick={() => hasNote && setSelectedLine(line.lineNo)}
                className={`flex items-start px-2 rounded transition-colors ${
                  hasNote ? 'cursor-pointer' : ''
                } ${
                  isSelected
                    ? 'bg-[#478CBF]/20'
                    : hasNote
                    ? 'hover:bg-[#252B34]'
                    : ''
                }`}
              >
                <span className="w-7 text-right pr-3 text-slate-500 select-none shrink-0">
                  {line.lineNo}
                </span>
                <pre className="whitespace-pre text-slate-200 flex-1 overflow-x-auto">
                  {line.code}
                </pre>
                {hasNote && (
                  <span
                    className={`w-2 h-2 mt-2 rounded-full shrink-0 ${
                      isSelected ? 'bg-[#FBBF24]' : 'bg-[#363F4D]'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Right Side Panel: Live Variable Controls + Persian Line Concept */}
        <div
          dir="rtl"
          className="w-72 shrink-0 bg-[#212730] border-l border-[#363F4D] p-4 flex flex-col gap-4 overflow-y-auto font-persian"
        >
          {/* Line Explanation */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#FBBF24]">
              <span className="inline-flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5" />
                توضیح خط {selectedLine}
              </span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed bg-[#181C22] p-3 rounded-md border border-[#303846]">
              {activeExplanation}
            </p>
          </div>

          {/* Interactive Live Code Variables */}
          <div className="space-y-3 pt-2 border-t border-[#303846]">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-white">
                تغییر زنده متغیرهای کد
              </h3>
              <button
                type="button"
                onClick={() =>
                  onUpdatePlayer({ speed: 260, jumpVelocity: 460, gravity: 1100 })
                }
                title="بازگردانی به مقادیر پیش‌فرض"
                className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              تغییر هر اسلایدر مستقیماً کد GDScript و پنل Inspector را به‌روزرسانی می‌کند.
            </p>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-code text-slate-200">SPEED</span>
                <span className="font-code text-[#34D399]">{speed} px/s</span>
              </div>
              <input
                type="range"
                min={120}
                max={520}
                step={10}
                value={speed}
                onChange={(e) => {
                  setSelectedLine(3);
                  onUpdatePlayer({ speed: parseInt(e.target.value, 10) });
                }}
                className="w-full accent-[#478CBF] cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-code text-slate-200">JUMP_VELOCITY</span>
                <span className="font-code text-[#34D399]">-{jumpVelocity} px/s</span>
              </div>
              <input
                type="range"
                min={280}
                max={720}
                step={10}
                value={jumpVelocity}
                onChange={(e) => {
                  setSelectedLine(4);
                  onUpdatePlayer({ jumpVelocity: parseInt(e.target.value, 10) });
                }}
                className="w-full accent-[#34D399] cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-code text-slate-200">GRAVITY</span>
                <span className="font-code text-[#5CA4DB]">{gravity} px/s²</span>
              </div>
              <input
                type="range"
                min={500}
                max={1800}
                step={50}
                value={gravity}
                onChange={(e) => {
                  setSelectedLine(5);
                  onUpdatePlayer({ gravity: parseInt(e.target.value, 10) });
                }}
                className="w-full accent-[#478CBF] cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
