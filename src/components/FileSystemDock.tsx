import React, { useState } from 'react';
import {
  Folder,
  FolderOpen,
  FileCode2,
  Clapperboard,
  Image as ImageIcon,
} from 'lucide-react';
import { FILESYSTEM_TREE } from '../data/initialScene';
import { FileSystemItem, LearningMode, TourZoneId } from '../types/godot';

interface FileSystemDockProps {
  onOpenScript: () => void;
  onFocusScene: () => void;
  onLog: (msg: string) => void;
  isSpotlight: boolean;
  learningMode: LearningMode;
  activeTourZone: TourZoneId | null;
  onSelectTourZone: (zone: TourZoneId) => void;
}

export const FileSystemDock: React.FC<FileSystemDockProps> = ({
  onOpenScript,
  onFocusScene,
  onLog,
  isSpotlight,
  learningMode,
  activeTourZone,
  onSelectTourZone,
}) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    fs_root: true,
    fs_scenes: true,
    fs_scripts: true,
    fs_assets: true,
  });
  const [selectedItem, setSelectedItem] = useState<FileSystemItem | null>(null);

  const isTourSelected = learningMode === 'tour' && activeTourZone === 'filesystem';

  const handleItemClick = (item: FileSystemItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (learningMode === 'tour') {
      onSelectTourZone('filesystem');
      return;
    }
    setSelectedItem(item);
    if (item.kind === 'folder') {
      setExpanded((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
    } else if (item.kind === 'script') {
      onOpenScript();
    } else if (item.kind === 'scene') {
      onFocusScene();
    } else {
      onLog(`Selected asset: ${item.path}`);
    }
  };

  const renderNode = (item: FileSystemItem, depth: number) => {
    const isOpen = !!expanded[item.id];
    const isSelected = selectedItem?.id === item.id;

    return (
      <div key={item.id}>
        <div
          onClick={(e) => handleItemClick(item, e)}
          style={{ paddingLeft: `${8 + depth * 12}px` }}
          className={`flex items-center gap-1.5 pr-2 py-1 text-xs cursor-pointer transition-colors ${
            isSelected
              ? 'bg-[#478CBF]/25 text-white'
              : 'text-slate-300 hover:bg-[#2E3642]'
          }`}
        >
          {item.kind === 'folder' &&
            (isOpen ? (
              <FolderOpen className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
            ) : (
              <Folder className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
            ))}
          {item.kind === 'scene' && (
            <Clapperboard className="w-3.5 h-3.5 text-[#5CA4DB] shrink-0" />
          )}
          {item.kind === 'script' && (
            <FileCode2 className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
          )}
          {item.kind === 'asset' && (
            <ImageIcon className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
          )}
          <span className="truncate font-code text-[11px]">{item.name}</span>
        </div>

        {item.kind === 'folder' &&
          isOpen &&
          item.children?.map((child) => renderNode(child, depth + 1))}
      </div>
    );
  };

  return (
    <section
      dir="ltr"
      onClick={() => {
        if (learningMode === 'tour') onSelectTourZone('filesystem');
      }}
      className={`flex flex-col h-52 shrink-0 bg-[#252B34] font-editor select-none ${
        isSpotlight || isTourSelected ? 'godot-spotlight' : ''
      } ${learningMode === 'tour' ? 'cursor-pointer' : ''}`}
    >
      <div className="h-8 px-2.5 flex items-center justify-between bg-[#20262E] border-b border-[#363F4D] shrink-0">
        <span className="text-xs font-semibold text-slate-200 border-b-2 border-[#478CBF] py-1.5">
          FileSystem
        </span>
        <span className="text-[11px] text-slate-400 font-code">res://</span>
      </div>

      <div className="flex-1 overflow-y-auto py-1">
        {FILESYSTEM_TREE.map((item) => renderNode(item, 0))}
      </div>

      {selectedItem && (
        <div
          dir="rtl"
          className="px-2.5 py-1.5 bg-[#1D2229] border-t border-[#363F4D] text-[11px] text-slate-300 font-persian leading-snug"
        >
          {selectedItem.descriptionFa}
        </div>
      )}
    </section>
  );
};
