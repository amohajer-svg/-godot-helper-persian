import React, { useState, useRef, useEffect } from 'react';
import { Terminal, Trash2, ChevronDown, ChevronUp, Bug } from 'lucide-react';
import { BottomTab, LearningMode, OutputLog, TourZoneId } from '../types/godot';

interface OutputDockProps {
  logs: OutputLog[];
  onClearLogs: () => void;
  nodeCount: number;
  selectedNodeName: string;
  isSpotlight: boolean;
  learningMode: LearningMode;
  activeTourZone: TourZoneId | null;
  onSelectTourZone: (zone: TourZoneId) => void;
}

export const OutputDock: React.FC<OutputDockProps> = ({
  logs,
  onClearLogs,
  nodeCount,
  selectedNodeName,
  isSpotlight,
  learningMode,
  activeTourZone,
  onSelectTourZone,
}) => {
  const [tab, setTab] = useState<BottomTab>('Output');
  const [collapsed, setCollapsed] = useState(false);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const isTourSelected = learningMode === 'tour' && activeTourZone === 'output';

  return (
    <section
      dir="ltr"
      onClick={() => {
        if (learningMode === 'tour') onSelectTourZone('output');
      }}
      className={`shrink-0 flex flex-col bg-[#20262E] border-t border-[#363F4D] font-editor select-none transition-all ${
        collapsed ? 'h-8' : 'h-32'
      } ${isSpotlight || isTourSelected ? 'godot-spotlight' : ''} ${
        learningMode === 'tour' ? 'cursor-pointer' : ''
      }`}
    >
      {/* Tab Header */}
      <div className="h-8 px-3 flex items-center justify-between border-b border-[#303846] shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (learningMode === 'tour') {
                onSelectTourZone('output');
                return;
              }
              setTab('Output');
              setCollapsed(false);
            }}
            className={`inline-flex items-center gap-1.5 text-xs font-medium py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'Output' && !collapsed
                ? 'border-[#478CBF] text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Output</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (learningMode === 'tour') {
                onSelectTourZone('output');
                return;
              }
              setTab('Debugger');
              setCollapsed(false);
            }}
            className={`inline-flex items-center gap-1.5 text-xs font-medium py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'Debugger' && !collapsed
                ? 'border-[#478CBF] text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bug className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Debugger</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {!collapsed && tab === 'Output' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClearLogs();
              }}
              title="Clear Output"
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] text-slate-400 hover:text-white hover:bg-[#2E3642] rounded cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCollapsed((c) => !c);
            }}
            className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
            aria-label={collapsed ? 'Expand Output Panel' : 'Collapse Output Panel'}
          >
            {collapsed ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Console Content */}
      {!collapsed && (
        <div className="flex-1 overflow-y-auto px-3 py-1.5 bg-[#181C22] font-code text-[11px] space-y-1">
          {tab === 'Output' ? (
            logs.length === 0 ? (
              <div className="text-slate-500">Output cleared.</div>
            ) : (
              <>
                {logs.map((entry) => (
                  <div key={entry.id} className="flex items-start gap-2 leading-relaxed">
                    <span className="text-slate-500 shrink-0">[{entry.timestamp}]</span>
                    <span
                      className={
                        entry.level === 'success'
                          ? 'text-[#34D399]'
                          : entry.level === 'signal'
                          ? 'text-[#FBBF24]'
                          : entry.level === 'warning'
                          ? 'text-[#F87171]'
                          : 'text-slate-300'
                      }
                    >
                      {entry.message}
                    </span>
                  </div>
                ))}
                <div ref={logEndRef} />
              </>
            )
          ) : (
            <div className="grid grid-cols-3 gap-4 py-1 text-slate-300">
              <div>
                <div className="text-slate-500 text-[10px]">Active Scene</div>
                <div className="text-[#5CA4DB]">res://scenes/main.tscn</div>
              </div>
              <div>
                <div className="text-slate-500 text-[10px]">Active Nodes</div>
                <div className="text-slate-100">{nodeCount}</div>
              </div>
              <div>
                <div className="text-slate-500 text-[10px]">Selected Object</div>
                <div className="text-[#34D399]">{selectedNodeName}</div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
