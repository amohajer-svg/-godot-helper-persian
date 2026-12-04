import React, { useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  EyeOff,
  ScrollText,
  Trash2,
  Copy,
  ChevronDown,
  ChevronRight,
  User,
  Square,
  CircleDot,
  Image,
  BoxSelect,
  Camera,
  Type,
  Sun,
  GitBranch,
} from 'lucide-react';
import { LearningMode, NodeType, SceneNode, TourZoneId } from '../types/godot';

interface SceneDockProps {
  nodes: SceneNode[];
  selectedNodeId: string;
  onSelectNode: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onOpenCreateNode: () => void;
  onDeleteNode: (id: string) => void;
  onDuplicateNode: (id: string) => void;
  onOpenScript: () => void;
  isSpotlight: boolean;
  learningMode: LearningMode;
  activeTourZone: TourZoneId | null;
  onSelectTourZone: (zone: TourZoneId) => void;
}

export function getNodeIcon(type: NodeType) {
  switch (type) {
    case 'CharacterBody2D':
      return { Icon: User, color: 'text-[#5CA4DB]' };
    case 'StaticBody2D':
      return { Icon: Square, color: 'text-[#60A5FA]' };
    case 'Area2D':
      return { Icon: CircleDot, color: 'text-[#FBBF24]' };
    case 'Sprite2D':
      return { Icon: Image, color: 'text-[#38BDF8]' };
    case 'CollisionShape2D':
      return { Icon: BoxSelect, color: 'text-[#2DD4BF]' };
    case 'Camera2D':
      return { Icon: Camera, color: 'text-[#C084FC]' };
    case 'Label':
      return { Icon: Type, color: 'text-[#34D399]' };
    case 'PointLight2D':
      return { Icon: Sun, color: 'text-[#FDE047]' };
    default:
      return { Icon: GitBranch, color: 'text-[#93C5FD]' };
  }
}

export const SceneDock: React.FC<SceneDockProps> = ({
  nodes,
  selectedNodeId,
  onSelectNode,
  onToggleVisibility,
  onOpenCreateNode,
  onDeleteNode,
  onDuplicateNode,
  onOpenScript,
  isSpotlight,
  learningMode,
  activeTourZone,
  onSelectTourZone,
}) => {
  const [filterText, setFilterText] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const isTourSelected = learningMode === 'tour' && activeTourZone === 'scene';

  const toggleCollapse = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderTree = (parentId: string | null, depth: number): React.ReactNode => {
    const children = nodes.filter((n) => n.parentId === parentId);
    return children.map((node) => {
      const hasChildren = nodes.some((n) => n.parentId === node.id);
      const isCollapsed = !!collapsed[node.id];
      const matchesFilter =
        !filterText.trim() ||
        node.name.toLowerCase().includes(filterText.toLowerCase()) ||
        node.type.toLowerCase().includes(filterText.toLowerCase());
      const descendantMatches = nodes.some(
        (n) =>
          n.parentId === node.id &&
          (n.name.toLowerCase().includes(filterText.toLowerCase()) ||
            n.type.toLowerCase().includes(filterText.toLowerCase()))
      );

      if (!matchesFilter && !descendantMatches) return null;

      const isSelected = selectedNodeId === node.id;
      const { Icon, color } = getNodeIcon(node.type);

      return (
        <div key={node.id}>
          <div
            onClick={(e) => {
              e.stopPropagation();
              if (learningMode === 'tour') {
                onSelectTourZone('scene');
                return;
              }
              onSelectNode(node.id);
            }}
            style={{ paddingLeft: `${8 + depth * 14}px` }}
            className={`group flex items-center justify-between pr-2 py-1 text-xs cursor-pointer transition-colors ${
              isSelected
                ? 'bg-[#478CBF]/30 text-white font-medium'
                : 'text-slate-300 hover:bg-[#2E3642]'
            }`}
          >
            <div className="flex items-center gap-1.5 min-w-0">
              {hasChildren ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleCollapse(node.id);
                  }}
                  className="w-4 h-4 flex items-center justify-center text-slate-400 hover:text-white shrink-0 cursor-pointer"
                  aria-label={isCollapsed ? 'Expand node' : 'Collapse node'}
                >
                  {isCollapsed ? (
                    <ChevronRight className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                </button>
              ) : (
                <span className="w-4 shrink-0" />
              )}

              <Icon className={`w-3.5 h-3.5 shrink-0 ${color}`} aria-hidden="true" />
              <span className="truncate">{node.name}</span>
              <span className="text-[10px] text-slate-500 font-code truncate hidden xl:inline">
                {node.type}
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0 ml-1">
              {node.hasScript && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenScript();
                  }}
                  title="Open attached script (player.gd)"
                  className="p-0.5 text-[#34D399] hover:bg-[#34D399]/20 rounded cursor-pointer"
                >
                  <ScrollText className="w-3 h-3" />
                </button>
              )}

              {node.id !== 'world' && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDuplicateNode(node.id);
                    }}
                    title="Duplicate Node (Ctrl+D)"
                    className="p-0.5 text-slate-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteNode(node.id);
                    }}
                    title="Delete Node (Delete)"
                    className="p-0.5 text-slate-400 hover:text-[#F87171] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleVisibility(node.id);
                }}
                title={node.visible ? 'Hide Node' : 'Show Node'}
                className={`p-0.5 rounded cursor-pointer ${
                  node.visible
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-600 hover:text-slate-300'
                }`}
              >
                {node.visible ? (
                  <Eye className="w-3 h-3" />
                ) : (
                  <EyeOff className="w-3 h-3" />
                )}
              </button>
            </div>
          </div>

          {hasChildren && !isCollapsed && renderTree(node.id, depth + 1)}
        </div>
      );
    });
  };

  return (
    <section
      dir="ltr"
      onClick={() => {
        if (learningMode === 'tour') onSelectTourZone('scene');
      }}
      className={`flex flex-col flex-1 min-h-0 bg-[#252B34] border-b border-[#363F4D] font-editor select-none ${
        isSpotlight || isTourSelected ? 'godot-spotlight' : ''
      } ${learningMode === 'tour' ? 'cursor-pointer' : ''}`}
    >
      {/* Dock Tab Header */}
      <div className="h-8 px-2.5 flex items-center justify-between bg-[#20262E] border-b border-[#363F4D] shrink-0">
        <span className="text-xs font-semibold text-slate-200 border-b-2 border-[#478CBF] py-1.5">
          Scene
        </span>
        <span className="text-[11px] text-slate-400 font-code">main.tscn</span>
      </div>

      {/* Add Node + Filter Toolbar */}
      <div className="p-1.5 flex items-center gap-1.5 border-b border-[#303846] shrink-0">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (learningMode === 'tour') {
              onSelectTourZone('scene');
              return;
            }
            onOpenCreateNode();
          }}
          title="Add Child Node (Ctrl+A)"
          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#2E3642] hover:bg-[#478CBF] text-slate-200 hover:text-white text-xs transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="font-code text-[10px]">Ctrl+A</span>
        </button>

        <div className="relative flex-1 min-w-0">
          <Search
            className="w-3 h-3 text-slate-500 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter Nodes..."
            className="w-full pl-6 pr-2 py-1 text-xs bg-[#1A1F26] border border-[#303846] rounded text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-[#478CBF]"
          />
        </div>
      </div>

      {/* Hierarchical Tree */}
      <div className="flex-1 overflow-y-auto py-1">{renderTree(null, 0)}</div>
    </section>
  );
};
