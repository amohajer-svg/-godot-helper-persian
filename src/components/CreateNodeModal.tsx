import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, X } from 'lucide-react';
import { NODE_TEMPLATES } from '../data/initialScene';
import { NodeTemplate } from '../types/godot';
import { getNodeIcon } from './SceneDock';

interface CreateNodeModalProps {
  parentNodeName: string;
  onCreate: (template: NodeTemplate) => void;
  onClose: () => void;
}

export const CreateNodeModal: React.FC<CreateNodeModalProps> = ({
  parentNodeName,
  onCreate,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>(NODE_TEMPLATES[0].type);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filtered = NODE_TEMPLATES.filter(
    (t) =>
      t.type.toLowerCase().includes(query.toLowerCase()) ||
      t.defaultName.toLowerCase().includes(query.toLowerCase()) ||
      t.descriptionFa.includes(query)
  );

  const selectedTemplate =
    filtered.find((t) => t.type === selectedType) ?? filtered[0] ?? null;

  return (
    <div
      dir="ltr"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#252B34] border border-[#3E4858] rounded-lg shadow-2xl overflow-hidden font-editor"
      >
        {/* Header */}
        <div className="px-4 py-3 bg-[#1E232B] border-b border-[#363F4D] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Create New Node</h2>
            <p className="text-[11px] text-slate-400">
              Parent: <span className="font-code text-[#5CA4DB]">{parentNodeName}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
            aria-label="Close Create New Node Dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-3 border-b border-[#303846] bg-[#212730]">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search node type (e.g. StaticBody2D, Area2D, Label)..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#181C22] border border-[#363F4D] rounded text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#478CBF]"
            />
          </div>
        </div>

        {/* Node List */}
        <div className="max-h-64 overflow-y-auto divide-y divide-[#303846]/70">
          {filtered.map((tpl) => {
            const { Icon, color } = getNodeIcon(tpl.type);
            const isSelected = selectedTemplate?.type === tpl.type;
            return (
              <div
                key={tpl.type}
                onClick={() => setSelectedType(tpl.type)}
                onDoubleClick={() => onCreate(tpl)}
                className={`px-4 py-2.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[#478CBF]/25 text-white'
                    : 'hover:bg-[#2E3642] text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${color}`} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold">{tpl.type}</div>
                    <div className="text-[11px] text-slate-400 font-persian">
                      {tpl.category}
                    </div>
                  </div>
                </div>
                <span className="font-code text-[11px] text-slate-400 shrink-0">
                  {tpl.defaultName}
                </span>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div dir="rtl" className="p-6 text-center text-xs text-slate-400 font-persian">
              نودی با این نام پیدا نشد.
            </div>
          )}
        </div>

        {/* Persian Description Box */}
        {selectedTemplate && (
          <div
            dir="rtl"
            className="px-4 py-3 bg-[#1D2229] border-t border-[#363F4D] font-persian"
          >
            <div className="text-[11px] text-[#5CA4DB] font-semibold mb-1">
              کاربرد نود {selectedTemplate.type}:
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {selectedTemplate.descriptionFa}
            </p>
          </div>
        )}

        {/* Footer Actions */}
        <div className="px-4 py-3 bg-[#1E232B] border-t border-[#363F4D] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-[#2E3642] hover:bg-[#3A4454] rounded transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selectedTemplate}
            onClick={() => selectedTemplate && onCreate(selectedTemplate)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-[#478CBF] hover:bg-[#569CD1] disabled:opacity-50 rounded transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create</span>
          </button>
        </div>
      </div>
    </div>
  );
};
