import React, { useState } from 'react';
import {
  Sliders,
  Radio,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Link2,
  Unlink2,
} from 'lucide-react';
import { GODOT_MODULATE_SWATCHES } from '../data/initialScene';
import {
  InspectorTab,
  LearningMode,
  SceneNode,
  TourZoneId,
} from '../types/godot';
import { getNodeIcon } from './SceneDock';

interface InspectorDockProps {
  selectedNode: SceneNode | undefined;
  onUpdateNode: (
    id: string,
    patch: Partial<SceneNode>,
    source?: 'inspector' | 'script' | 'viewport'
  ) => void;
  onToggleSignal: (nodeId: string, signalName: string) => void;
  isSpotlight: boolean;
  learningMode: LearningMode;
  activeTourZone: TourZoneId | null;
  onSelectTourZone: (zone: TourZoneId) => void;
}

export const InspectorDock: React.FC<InspectorDockProps> = ({
  selectedNode,
  onUpdateNode,
  onToggleSignal,
  isSpotlight,
  learningMode,
  activeTourZone,
  onSelectTourZone,
}) => {
  const [tab, setTab] = useState<InspectorTab>('Inspector');
  const [openSections, setOpenSections] = useState({
    transform: true,
    visibility: true,
    physics: true,
    nodeProps: true,
  });

  const isTourSelected = learningMode === 'tour' && activeTourZone === 'inspector';

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderNumberInput = (
    label: string,
    value: number,
    onChange: (val: number) => void,
    step = 1,
    unit = ''
  ) => (
    <label className="flex items-center justify-between gap-2 text-xs">
      <span className="text-slate-400 shrink-0">{label}</span>
      <div className="flex items-center gap-1 w-28">
        <input
          type="number"
          step={step}
          value={Number.isFinite(value) ? Number(value.toFixed(2)) : 0}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value);
            if (!Number.isNaN(parsed)) onChange(parsed);
          }}
          className="w-full px-2 py-1 text-right font-code text-xs bg-[#1A1F26] border border-[#363F4D] rounded text-slate-100 focus:outline-none focus:border-[#478CBF]"
        />
        {unit && <span className="text-[10px] text-slate-500 font-code w-4">{unit}</span>}
      </div>
    </label>
  );

  const NodeIconInfo = selectedNode ? getNodeIcon(selectedNode.type) : null;

  return (
    <aside
      dir="ltr"
      onClick={() => {
        if (learningMode === 'tour') onSelectTourZone('inspector');
      }}
      className={`w-72 shrink-0 flex flex-col bg-[#252B34] border-l border-[#363F4D] font-editor select-none ${
        isSpotlight || isTourSelected ? 'godot-spotlight' : ''
      } ${learningMode === 'tour' ? 'cursor-pointer' : ''}`}
    >
      {/* Inspector / Node Tabs */}
      <div className="h-8 px-2 flex items-center gap-1 bg-[#20262E] border-b border-[#363F4D] shrink-0">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (learningMode === 'tour') {
              onSelectTourZone('inspector');
              return;
            }
            setTab('Inspector');
          }}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            tab === 'Inspector'
              ? 'border-[#478CBF] text-white'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Inspector</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (learningMode === 'tour') {
              onSelectTourZone('inspector');
              return;
            }
            setTab('Node');
          }}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            tab === 'Node'
              ? 'border-[#478CBF] text-white'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Radio className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Node</span>
        </button>
      </div>

      {!selectedNode ? (
        <div
          dir="rtl"
          className="flex-1 flex items-center justify-center p-5 text-center text-xs text-slate-400 font-persian"
        >
          یک نود از پنل Scene یا بوم ۲ بعدی انتخاب کنید تا ویژگی‌های آن اینجا نمایش داده شود.
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {/* Selected Node Banner */}
          <div className="px-3 py-2.5 bg-[#212730] border-b border-[#303846] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {NodeIconInfo && (
                <NodeIconInfo.Icon
                  className={`w-4 h-4 shrink-0 ${NodeIconInfo.color}`}
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <input
                  type="text"
                  value={selectedNode.name}
                  disabled={selectedNode.id === 'world'}
                  onChange={(e) =>
                    onUpdateNode(selectedNode.id, { name: e.target.value }, 'inspector')
                  }
                  className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none focus:bg-[#1A1F26] focus:px-1 rounded truncate"
                  aria-label="Node Name"
                />
                <div className="text-[11px] text-slate-400 font-code">
                  {selectedNode.type}
                </div>
              </div>
            </div>
          </div>

          {tab === 'Inspector' ? (
            <div className="divide-y divide-[#303846]">
              {/* Transform Section */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleSection('transform')}
                  className="w-full px-3 py-2 flex items-center justify-between bg-[#2A313C] hover:bg-[#303846] text-xs font-semibold text-slate-200 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    {openSections.transform ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    Transform
                  </span>
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateNode(
                        selectedNode.id,
                        { rotation: 0, scale: { x: 1, y: 1 } },
                        'inspector'
                      );
                    }}
                    title="Reset Rotation & Scale"
                    className="p-0.5 text-slate-400 hover:text-white rounded"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </span>
                </button>

                {openSections.transform && (
                  <div className="p-3 space-y-2.5 bg-[#222831]">
                    {renderNumberInput(
                      'Position X',
                      selectedNode.position.x,
                      (x) =>
                        onUpdateNode(
                          selectedNode.id,
                          { position: { ...selectedNode.position, x } },
                          'inspector'
                        ),
                      4,
                      'px'
                    )}
                    {renderNumberInput(
                      'Position Y',
                      selectedNode.position.y,
                      (y) =>
                        onUpdateNode(
                          selectedNode.id,
                          { position: { ...selectedNode.position, y } },
                          'inspector'
                        ),
                      4,
                      'px'
                    )}
                    {renderNumberInput(
                      'Rotation',
                      selectedNode.rotation,
                      (rotation) =>
                        onUpdateNode(selectedNode.id, { rotation }, 'inspector'),
                      5,
                      '°'
                    )}
                    {renderNumberInput(
                      'Scale X',
                      selectedNode.scale.x,
                      (x) =>
                        onUpdateNode(
                          selectedNode.id,
                          { scale: { ...selectedNode.scale, x: Math.max(0.2, x) } },
                          'inspector'
                        ),
                      0.1
                    )}
                    {renderNumberInput(
                      'Scale Y',
                      selectedNode.scale.y,
                      (y) =>
                        onUpdateNode(
                          selectedNode.id,
                          { scale: { ...selectedNode.scale, y: Math.max(0.2, y) } },
                          'inspector'
                        ),
                      0.1
                    )}
                  </div>
                )}
              </div>

              {/* Visibility & Modulate Section */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleSection('visibility')}
                  className="w-full px-3 py-2 flex items-center justify-between bg-[#2A313C] hover:bg-[#303846] text-xs font-semibold text-slate-200 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    {openSections.visibility ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    Visibility
                  </span>
                </button>

                {openSections.visibility && (
                  <div className="p-3 space-y-3 bg-[#222831]">
                    <label className="flex items-center justify-between text-xs cursor-pointer">
                      <span className="text-slate-400">Visible</span>
                      <input
                        type="checkbox"
                        checked={selectedNode.visible}
                        onChange={(e) =>
                          onUpdateNode(
                            selectedNode.id,
                            { visible: e.target.checked },
                            'inspector'
                          )
                        }
                        className="w-4 h-4 accent-[#478CBF] cursor-pointer"
                      />
                    </label>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Modulate</span>
                        <span className="font-code text-[11px] text-slate-300">
                          {selectedNode.modulate.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {GODOT_MODULATE_SWATCHES.map((swatch) => (
                          <button
                            key={swatch}
                            type="button"
                            onClick={() =>
                              onUpdateNode(
                                selectedNode.id,
                                { modulate: swatch },
                                'inspector'
                              )
                            }
                            style={{ backgroundColor: swatch }}
                            className={`w-5 h-5 rounded border transition-transform cursor-pointer ${
                              selectedNode.modulate.toLowerCase() === swatch.toLowerCase()
                                ? 'border-white scale-110 ring-1 ring-white/70'
                                : 'border-[#363F4D] hover:scale-105'
                            }`}
                            aria-label={`Set color ${swatch}`}
                          />
                        ))}
                        <input
                          type="color"
                          value={selectedNode.modulate}
                          onChange={(e) =>
                            onUpdateNode(
                              selectedNode.id,
                              { modulate: e.target.value },
                              'inspector'
                            )
                          }
                          className="w-5 h-5 rounded border border-[#363F4D] bg-transparent cursor-pointer"
                          title="Custom Color"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Opacity</span>
                        <span className="font-code text-[11px] text-slate-300">
                          {Math.round(selectedNode.opacity * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.15}
                        max={1}
                        step={0.05}
                        value={selectedNode.opacity}
                        onChange={(e) =>
                          onUpdateNode(
                            selectedNode.id,
                            { opacity: parseFloat(e.target.value) },
                            'inspector'
                          )
                        }
                        className="w-full accent-[#478CBF] cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Player Script Exports (@export) */}
              {selectedNode.type === 'CharacterBody2D' && (
                <div>
                  <button
                    type="button"
                    onClick={() => toggleSection('physics')}
                    className="w-full px-3 py-2 flex items-center justify-between bg-[#2A313C] hover:bg-[#303846] text-xs font-semibold text-[#34D399] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {openSections.physics ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                      player.gd (@export)
                    </span>
                  </button>

                  {openSections.physics && (
                    <div className="p-3 space-y-3 bg-[#222831]">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-300">Speed</span>
                          <span className="font-code text-[11px] text-[#5CA4DB]">
                            {selectedNode.speed ?? 260} px/s
                          </span>
                        </div>
                        <input
                          type="range"
                          min={120}
                          max={520}
                          step={10}
                          value={selectedNode.speed ?? 260}
                          onChange={(e) =>
                            onUpdateNode(
                              selectedNode.id,
                              { speed: parseInt(e.target.value, 10) },
                              'inspector'
                            )
                          }
                          className="w-full accent-[#478CBF] cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-300">Jump Velocity</span>
                          <span className="font-code text-[11px] text-[#34D399]">
                            {selectedNode.jumpVelocity ?? 460} px/s
                          </span>
                        </div>
                        <input
                          type="range"
                          min={280}
                          max={720}
                          step={10}
                          value={selectedNode.jumpVelocity ?? 460}
                          onChange={(e) =>
                            onUpdateNode(
                              selectedNode.id,
                              { jumpVelocity: parseInt(e.target.value, 10) },
                              'inspector'
                            )
                          }
                          className="w-full accent-[#34D399] cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-300">Gravity</span>
                          <span className="font-code text-[11px] text-slate-300">
                            {selectedNode.gravity ?? 1100} px/s²
                          </span>
                        </div>
                        <input
                          type="range"
                          min={500}
                          max={1800}
                          step={50}
                          value={selectedNode.gravity ?? 1100}
                          onChange={(e) =>
                            onUpdateNode(
                              selectedNode.id,
                              { gravity: parseInt(e.target.value, 10) },
                              'inspector'
                            )
                          }
                          className="w-full accent-[#478CBF] cursor-pointer"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* StaticBody2D Dimensions */}
              {selectedNode.type === 'StaticBody2D' && (
                <div className="p-3 space-y-2.5 bg-[#222831]">
                  <div className="text-xs font-semibold text-slate-200 mb-1">
                    Collision Box Size
                  </div>
                  {renderNumberInput(
                    'Width',
                    selectedNode.width ?? 140,
                    (width) =>
                      onUpdateNode(
                        selectedNode.id,
                        { width: Math.max(32, width) },
                        'inspector'
                      ),
                    8,
                    'px'
                  )}
                  {renderNumberInput(
                    'Height',
                    selectedNode.height ?? 28,
                    (height) =>
                      onUpdateNode(
                        selectedNode.id,
                        { height: Math.max(16, height) },
                        'inspector'
                      ),
                    4,
                    'px'
                  )}
                </div>
              )}

              {/* Label Text */}
              {selectedNode.type === 'Label' && (
                <div className="p-3 space-y-2 bg-[#222831]">
                  <label className="block text-xs text-slate-400">Text</label>
                  <input
                    type="text"
                    value={selectedNode.text ?? ''}
                    onChange={(e) =>
                      onUpdateNode(selectedNode.id, { text: e.target.value }, 'inspector')
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-[#1A1F26] border border-[#363F4D] rounded text-slate-100 focus:outline-none focus:border-[#478CBF]"
                  />
                </div>
              )}

              {/* Area2D Coin Value */}
              {selectedNode.type === 'Area2D' && (
                <div className="p-3 space-y-2 bg-[#222831]">
                  <div className="text-xs font-semibold text-[#FBBF24]">Area2D Item</div>
                  {renderNumberInput(
                    'Score Value',
                    selectedNode.coinValue ?? 10,
                    (coinValue) =>
                      onUpdateNode(
                        selectedNode.id,
                        { coinValue: Math.max(1, coinValue) },
                        'inspector'
                      ),
                    5,
                    'pts'
                  )}
                </div>
              )}

              {/* PointLight2D Properties */}
              {selectedNode.type === 'PointLight2D' && (
                <div className="p-3 space-y-2.5 bg-[#222831]">
                  <div className="text-xs font-semibold text-[#FDE047]">Light2D</div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Radius</span>
                      <span className="font-code text-[11px] text-slate-300">
                        {selectedNode.lightRadius ?? 100} px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={40}
                      max={220}
                      step={10}
                      value={selectedNode.lightRadius ?? 100}
                      onChange={(e) =>
                        onUpdateNode(
                          selectedNode.id,
                          { lightRadius: parseInt(e.target.value, 10) },
                          'inspector'
                        )
                      }
                      className="w-full accent-[#FBBF24] cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Node (Signals) Tab */
            <div className="p-3 space-y-3">
              <div
                dir="rtl"
                className="text-xs text-slate-300 font-persian leading-relaxed bg-[#1D2229] p-2.5 rounded border border-[#303846]"
              >
                سیگنال‌ها (Signals) در گودو پیام‌هایی هستند که یک نود هنگام رخ دادن یک اتفاق (مثل برخورد بازیکن) ارسال می‌کند.
              </div>

              {selectedNode.signals && selectedNode.signals.length > 0 ? (
                <div className="space-y-2">
                  {selectedNode.signals.map((sig) => (
                    <div
                      key={sig.signalName}
                      className="p-2.5 rounded bg-[#1D2229] border border-[#303846] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-code text-[11px] text-[#34D399] truncate">
                          {sig.signalName}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleSignal(selectedNode.id, sig.signalName)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors shrink-0 cursor-pointer ${
                            sig.connected
                              ? 'bg-[#34D399]/15 text-[#34D399] border border-[#34D399]/40 hover:bg-[#34D399]/25'
                              : 'bg-[#2E3642] text-slate-300 border border-[#3E4858] hover:text-white'
                          }`}
                        >
                          {sig.connected ? (
                            <>
                              <Link2 className="w-3 h-3" /> Connected
                            </>
                          ) : (
                            <>
                              <Unlink2 className="w-3 h-3" /> Connect
                            </>
                          )}
                        </button>
                      </div>
                      <div className="font-code text-[10px] text-slate-400">
                        → {sig.targetNode}.{sig.methodName}()
                      </div>
                      <div dir="rtl" className="font-persian text-[11px] text-slate-300">
                        {sig.descriptionFa}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  dir="rtl"
                  className="text-xs text-slate-400 font-persian py-6 text-center"
                >
                  برای دیدن سیگنال‌های فعال، نود <span className="font-code text-[#FBBF24]">Coin (Area2D)</span> یا <span className="font-code text-[#5CA4DB]">Player</span> را انتخاب کنید.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
