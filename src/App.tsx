import { useState, useEffect, useCallback, useRef } from 'react';
import {
  createInitialScene,
  INITIAL_MISSION_FLAGS,
  MISSIONS,
  NODE_TEMPLATES,
} from './data/initialScene';
import {
  EditorTool,
  LearningMode,
  MissionProgressFlags,
  NodeTemplate,
  NodeType,
  OutputLog,
  SceneNode,
  TourZoneId,
  ViewportCamera,
  WorkspaceTab,
} from './types/godot';
import { TopBar } from './components/TopBar';
import { LearningCoachBar } from './components/LearningCoachBar';
import { GodotMenuBar } from './components/GodotMenuBar';
import { SceneDock } from './components/SceneDock';
import { FileSystemDock } from './components/FileSystemDock';
import { Viewport2D } from './components/Viewport2D';
import { ScriptWorkspace } from './components/ScriptWorkspace';
import { AssetLibWorkspace } from './components/AssetLibWorkspace';
import { InspectorDock } from './components/InspectorDock';
import { OutputDock } from './components/OutputDock';
import { PlayModeModal } from './components/PlayModeModal';
import { CreateNodeModal } from './components/CreateNodeModal';
import { ShortcutsModal } from './components/ShortcutsModal';

const STORAGE_KEY = 'godot_interactive_lab_progress_v1';

function formatTime(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

function loadSavedProgress(): {
  flags: MissionProgressFlags;
  index: number;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { flags: INITIAL_MISSION_FLAGS, index: 0 };
    const parsed = JSON.parse(raw) as {
      flags?: Partial<MissionProgressFlags>;
      index?: number;
    };
    return {
      flags: { ...INITIAL_MISSION_FLAGS, ...(parsed.flags ?? {}) },
      index:
        typeof parsed.index === 'number'
          ? Math.max(0, Math.min(MISSIONS.length - 1, parsed.index))
          : 0,
    };
  } catch {
    return { flags: INITIAL_MISSION_FLAGS, index: 0 };
  }
}

export default function App() {
  const saved = useRef(loadSavedProgress()).current;

  const [nodes, setNodes] = useState<SceneNode[]>(() => createInitialScene());
  const [selectedNodeId, setSelectedNodeId] = useState<string>('world');
  const [tool, setTool] = useState<EditorTool>('select');
  const [workspace, setWorkspace] = useState<WorkspaceTab>('2D');
  const [learningMode, setLearningMode] = useState<LearningMode>('missions');

  const [camera, setCamera] = useState<ViewportCamera>({
    panX: 36,
    panY: 38,
    zoom: 0.92,
    snapEnabled: false,
    gridSize: 16,
    showCollisions: true,
  });

  const [logs, setLogs] = useState<OutputLog[]>(() => [
    {
      id: 'init-1',
      timestamp: formatTime(),
      level: 'info',
      message: 'Godot Engine 4.3 Interactive Simulator initialized.',
    },
    {
      id: 'init-2',
      timestamp: formatTime(),
      level: 'success',
      message: 'Loaded scene: res://scenes/main.tscn (12 nodes)',
    },
  ]);

  const [missionFlags, setMissionFlags] = useState<MissionProgressFlags>(saved.flags);
  const [currentMissionIndex, setCurrentMissionIndex] = useState<number>(saved.index);
  const [spotlightActive, setSpotlightActive] = useState<boolean>(false);
  const [activeTourZone, setActiveTourZone] = useState<TourZoneId>('viewport');

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showCreateNode, setShowCreateNode] = useState<boolean>(false);
  const [showShortcuts, setShowShortcuts] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  const addLog = useCallback(
    (message: string, level: OutputLog['level'] = 'info') => {
      setLogs((prev) => [
        ...prev.slice(-60),
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: formatTime(),
          level,
          message,
        },
      ]);
    },
    []
  );

  // Persist progress
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ flags: missionFlags, index: currentMissionIndex })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [missionFlags, currentMissionIndex]);

  // Turn off spotlight when current mission completes
  const activeMission = MISSIONS[currentMissionIndex] ?? MISSIONS[0];
  const isCurrentMissionComplete = activeMission.checkCompleted(missionFlags);

  useEffect(() => {
    if (isCurrentMissionComplete && spotlightActive) {
      setSpotlightActive(false);
    }
  }, [isCurrentMissionComplete, spotlightActive]);

  const markFlags = useCallback((patch: Partial<MissionProgressFlags>) => {
    setMissionFlags((prev) => {
      let changed = false;
      for (const key of Object.keys(patch) as (keyof MissionProgressFlags)[]) {
        if (patch[key] && !prev[key]) changed = true;
      }
      return changed ? { ...prev, ...patch } : prev;
    });
  }, []);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  const playerNode = nodes.find((n) => n.type === 'CharacterBody2D');

  const handleSelectNode = useCallback(
    (id: string) => {
      setSelectedNodeId(id);
      if (id === 'player') {
        markFlags({ selectedPlayer: true });
      }
    },
    [markFlags]
  );

  const handleUpdateNode = useCallback(
    (
      id: string,
      patch: Partial<SceneNode>,
      source: 'inspector' | 'script' | 'viewport' = 'inspector'
    ) => {
      setNodes((prev) =>
        prev.map((node) => (node.id === id ? { ...node, ...patch } : node))
      );

      if (source === 'inspector') {
        if (
          patch.modulate !== undefined ||
          patch.speed !== undefined ||
          patch.jumpVelocity !== undefined ||
          patch.gravity !== undefined
        ) {
          markFlags({ changedModulateOrPhysics: true });
        }
        if (patch.rotation !== undefined || patch.scale !== undefined) {
          markFlags({ transformedNode: true });
        }
      }
      if (source === 'script') {
        markFlags({ editedScriptParam: true, changedModulateOrPhysics: true });
      }
    },
    [markFlags]
  );

  const handleToolChange = useCallback(
    (nextTool: EditorTool) => {
      setTool(nextTool);
      if (nextTool === 'move') markFlags({ usedMoveTool: true });
      if (nextTool === 'rotate' || nextTool === 'scale') {
        markFlags({ usedRotateOrScale: true });
      }
    },
    [markFlags]
  );

  const handleCameraChange = useCallback(
    (patch: Partial<ViewportCamera>, didInteract = false) => {
      setCamera((prev) => ({ ...prev, ...patch }));
      if (didInteract) {
        markFlags({ pannedOrZoomed: true });
      }
      if (patch.snapEnabled === true) {
        markFlags({ enabledGridSnap: true });
        addLog('Grid Snap enabled (16px).', 'info');
      } else if (patch.snapEnabled === false) {
        addLog('Grid Snap disabled.', 'info');
      }
    },
    [markFlags, addLog]
  );

  const handleFocusSelection = useCallback(() => {
    const target =
      nodes.find((n) => n.id === selectedNodeId && n.id !== 'world') ??
      nodes.find((n) => n.id === 'player');
    if (!target) return;
    setCamera((prev) => ({
      ...prev,
      zoom: 1,
      panX: Math.round(420 - target.position.x),
      panY: Math.round(230 - target.position.y),
    }));
    markFlags({ framedSelection: true });
    addLog(`Focused viewport on ${target.name} (${target.position.x}, ${target.position.y}).`);
  }, [nodes, selectedNodeId, markFlags, addLog]);

  const handleToggleVisibility = useCallback(
    (id: string) => {
      setNodes((prev) =>
        prev.map((n) => (n.id === id ? { ...n, visible: !n.visible } : n))
      );
    },
    []
  );

  const handleToggleSignal = useCallback(
    (nodeId: string, signalName: string) => {
      setNodes((prev) =>
        prev.map((n) => {
          if (n.id !== nodeId || !n.signals) return n;
          return {
            ...n,
            signals: n.signals.map((s) =>
              s.signalName === signalName ? { ...s, connected: !s.connected } : s
            ),
          };
        })
      );
      addLog(`Toggled signal ${signalName} on node.`, 'signal');
    },
    [addLog]
  );

  const handleCreateNode = useCallback(
    (template: NodeTemplate, customName?: string) => {
      const baseName = customName ?? template.defaultName;
      const existingCount = nodes.filter((n) =>
        n.name.startsWith(baseName)
      ).length;
      const finalName =
        existingCount === 0 ? baseName : `${baseName}${existingCount + 1}`;
      const newId = `node_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;

      const offset = (nodes.length % 5) * 28;
      const newNode: SceneNode = {
        id: newId,
        name: finalName,
        type: template.type,
        parentId: 'world',
        position: { x: 240 + offset, y: 180 + (offset % 64) },
        rotation: 0,
        scale: { x: 1, y: 1 },
        visible: true,
        modulate: template.defaults.modulate ?? template.color,
        opacity: template.defaults.opacity ?? 1,
        ...template.defaults,
      };

      setNodes((prev) => [...prev, newNode]);
      setSelectedNodeId(newId);
      setWorkspace('2D');
      setShowCreateNode(false);
      markFlags({ addedNewNode: true });
      addLog(`Added node "${finalName}" (${template.type}) to World.`, 'success');
      showToast(`نود جدید ${finalName} اضافه شد`);
    },
    [nodes, markFlags, addLog, showToast]
  );

  const handleQuickAddPrefab = useCallback(
    (type: NodeType, name: string) => {
      const tpl = NODE_TEMPLATES.find((t) => t.type === type);
      if (tpl) handleCreateNode(tpl, name);
    },
    [handleCreateNode]
  );

  const handleDeleteNode = useCallback(
    (id: string) => {
      if (id === 'world' || id === 'player') {
        showToast('نود اصلی World یا Player قابل حذف نیست');
        return;
      }
      const target = nodes.find((n) => n.id === id);
      setNodes((prev) => prev.filter((n) => n.id !== id && n.parentId !== id));
      if (selectedNodeId === id) setSelectedNodeId('world');
      if (target) {
        addLog(`Deleted node "${target.name}" (${target.type}).`, 'warning');
      }
    },
    [nodes, selectedNodeId, addLog, showToast]
  );

  const handleDuplicateNode = useCallback(
    (id: string) => {
      if (id === 'world' || id === 'player') {
        showToast('نودهای کلیدی World و Player تکثیر نمی‌شوند');
        return;
      }
      const source = nodes.find((n) => n.id === id);
      if (!source) return;
      const copyId = `node_${Date.now()}`;
      const copy: SceneNode = {
        ...source,
        id: copyId,
        name: `${source.name}Copy`,
        position: {
          x: source.position.x + 32,
          y: source.position.y - 24,
        },
      };
      setNodes((prev) => [...prev, copy]);
      setSelectedNodeId(copyId);
      markFlags({ addedNewNode: true });
      addLog(`Duplicated "${source.name}" → "${copy.name}".`, 'info');
    },
    [nodes, markFlags, addLog, showToast]
  );

  const handleSaveScene = useCallback(() => {
    addLog('Scene saved: res://scenes/main.tscn', 'success');
    showToast('صحنه ذخیره شد (Ctrl+S)');
  }, [addLog, showToast]);

  const handleResetScene = useCallback(() => {
    setNodes(createInitialScene());
    setSelectedNodeId('world');
    setCamera({
      panX: 36,
      panY: 38,
      zoom: 0.92,
      snapEnabled: false,
      gridSize: 16,
      showCollisions: true,
    });
    addLog('Demo scene reset to default layout.', 'info');
    showToast('صحنه به حالت اولیه بازگشت');
  }, [addLog, showToast]);

  const handleRunGame = useCallback(
    (label: string) => {
      setIsPlaying(true);
      markFlags({ ranGame: true });
      addLog(`--- Running ${label}: res://scenes/main.tscn ---`, 'success');
    },
    [markFlags, addLog]
  );

  const handleWorkspaceChange = useCallback(
    (tab: WorkspaceTab) => {
      setWorkspace(tab);
      if (tab === 'Script') {
        markFlags({ openedScriptTab: true });
      }
    },
    [markFlags]
  );

  const handleOpenScript = useCallback(() => {
    setWorkspace('Script');
    markFlags({ openedScriptTab: true });
    addLog('Opened script: res://scripts/player.gd', 'info');
  }, [markFlags, addLog]);

  // Global Keyboard Shortcuts (matching authentic Godot 4 keys)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isTyping =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement;

      // Always allow F5, F6, F8, Escape
      if (e.key === 'F5') {
        e.preventDefault();
        handleRunGame('Project (F5)');
        return;
      }
      if (e.key === 'F6') {
        e.preventDefault();
        handleRunGame('Current Scene (F6)');
        return;
      }
      if (e.key === 'F8') {
        e.preventDefault();
        if (isPlaying) {
          setIsPlaying(false);
          addLog('--- Debugging process stopped (F8) ---', 'info');
        }
        return;
      }
      if (e.key === 'Escape') {
        if (isPlaying) {
          setIsPlaying(false);
          addLog('--- Debugging process stopped ---', 'info');
        } else if (showCreateNode) {
          setShowCreateNode(false);
        } else if (showShortcuts) {
          setShowShortcuts(false);
        }
        return;
      }

      if (isPlaying || showCreateNode || showShortcuts || isTyping) return;

      // Ctrl/Cmd combinations
      if (e.ctrlKey || e.metaKey) {
        const lower = e.key.toLowerCase();
        if (lower === 'a') {
          e.preventDefault();
          setShowCreateNode(true);
          return;
        }
        if (lower === 's') {
          e.preventDefault();
          handleSaveScene();
          return;
        }
        if (lower === 'd') {
          e.preventDefault();
          handleDuplicateNode(selectedNodeId);
          return;
        }
        return;
      }

      // Single-key Godot 2D Viewport shortcuts
      const key = e.key.toLowerCase();
      if (key === 'q') {
        handleToolChange('select');
      } else if (key === 'w') {
        handleToolChange('move');
      } else if (key === 'e') {
        handleToolChange('rotate');
      } else if (key === 's') {
        handleToolChange('scale');
      } else if (key === 'g') {
        handleCameraChange({ snapEnabled: !camera.snapEnabled }, false);
      } else if (key === 'f') {
        handleFocusSelection();
      } else if (e.key === 'Delete') {
        handleDeleteNode(selectedNodeId);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isPlaying,
    showCreateNode,
    showShortcuts,
    selectedNodeId,
    camera.snapEnabled,
    handleRunGame,
    handleSaveScene,
    handleDuplicateNode,
    handleToolChange,
    handleCameraChange,
    handleFocusSelection,
    handleDeleteNode,
    addLog,
  ]);

  const spotlightZone =
    learningMode === 'missions' && spotlightActive
      ? activeMission.spotlightZone
      : null;

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#1D2229] text-slate-100">
      {/* 1. Clean 3-Zone App Navigation Bar */}
      <TopBar
        mode={learningMode}
        onModeChange={(nextMode) => {
          setLearningMode(nextMode);
          setSpotlightActive(false);
        }}
        onOpenShortcuts={() => setShowShortcuts(true)}
      />

      {/* 2. Contextual Persian Learning Coach / Tour / Sandbox Bar */}
      <LearningCoachBar
        mode={learningMode}
        currentMissionIndex={currentMissionIndex}
        onSelectMissionIndex={(idx) => {
          setCurrentMissionIndex(idx);
          setSpotlightActive(false);
        }}
        missionFlags={missionFlags}
        spotlightActive={spotlightActive}
        onToggleSpotlight={() => setSpotlightActive((s) => !s)}
        activeTourZone={activeTourZone}
        onSelectTourZone={(zone) => setActiveTourZone(zone)}
        onResetScene={handleResetScene}
        onOpenCreateNode={() => setShowCreateNode(true)}
        onRunScene={() => handleRunGame('Current Scene (F6)')}
        onResetProgress={() => {
          setMissionFlags(INITIAL_MISSION_FLAGS);
          setCurrentMissionIndex(0);
          showToast('پیشرفت ماموریت‌ها بازنشانی شد');
        }}
      />

      {/* 3. Authentic Godot 4 Editor Simulator Workspace (LTR Layout) */}
      <main dir="ltr" className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Godot Menu, Workspace Tabs (2D / Script / AssetLib), and Playbar (F5/F6/F8) */}
        <GodotMenuBar
          workspace={workspace}
          onWorkspaceChange={handleWorkspaceChange}
          isPlaying={isPlaying}
          onRunProject={() => handleRunGame('Project (F5)')}
          onRunCurrentScene={() => handleRunGame('Current Scene (F6)')}
          onStopPlay={() => {
            setIsPlaying(false);
            addLog('--- Debugging process stopped ---', 'info');
          }}
          onSaveScene={handleSaveScene}
          onResetScene={handleResetScene}
          onOpenCreateNode={() => setShowCreateNode(true)}
          onOpenShortcuts={() => setShowShortcuts(true)}
          onToggleCollisions={() =>
            handleCameraChange({ showCollisions: !camera.showCollisions }, false)
          }
          showCollisions={camera.showCollisions}
          isSpotlight={spotlightZone === 'playbar'}
          learningMode={learningMode}
          activeTourZone={activeTourZone}
          onSelectTourZone={setActiveTourZone}
        />

        {/* Middle 3-Column Editor Split */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Left Dock Column: Scene Tree + FileSystem */}
          <aside className="w-64 shrink-0 flex flex-col border-r border-[#363F4D] bg-[#252B34] min-h-0">
            <SceneDock
              nodes={nodes}
              selectedNodeId={selectedNodeId}
              onSelectNode={handleSelectNode}
              onToggleVisibility={handleToggleVisibility}
              onOpenCreateNode={() => setShowCreateNode(true)}
              onDeleteNode={handleDeleteNode}
              onDuplicateNode={handleDuplicateNode}
              onOpenScript={handleOpenScript}
              isSpotlight={spotlightZone === 'scene'}
              learningMode={learningMode}
              activeTourZone={activeTourZone}
              onSelectTourZone={setActiveTourZone}
            />
            <FileSystemDock
              onOpenScript={handleOpenScript}
              onFocusScene={() => {
                setWorkspace('2D');
                addLog('Focused res://scenes/main.tscn in 2D Viewport.');
              }}
              onLog={(msg) => addLog(msg, 'info')}
              isSpotlight={spotlightZone === 'filesystem'}
              learningMode={learningMode}
              activeTourZone={activeTourZone}
              onSelectTourZone={setActiveTourZone}
            />
          </aside>

          {/* Center Column: Active Workspace (2D Viewport / Script / AssetLib) + Bottom Output Dock */}
          <div className="flex-1 flex flex-col min-w-0 min-h-0">
            {workspace === '2D' && (
              <Viewport2D
                nodes={nodes}
                selectedNodeId={selectedNodeId}
                onSelectNode={handleSelectNode}
                onUpdateNode={handleUpdateNode}
                tool={tool}
                onToolChange={handleToolChange}
                camera={camera}
                onCameraChange={handleCameraChange}
                onFocusSelection={handleFocusSelection}
                onNodeMovedWithMoveTool={() =>
                  markFlags({ movedNodeWithMoveTool: true })
                }
                onNodeTransformedWithGizmo={() =>
                  markFlags({ transformedNode: true })
                }
                isSpotlight={spotlightZone === 'viewport'}
                learningMode={learningMode}
                activeTourZone={activeTourZone}
                onSelectTourZone={setActiveTourZone}
              />
            )}

            {workspace === 'Script' && (
              <ScriptWorkspace
                playerNode={playerNode}
                onUpdatePlayer={(patch) => {
                  if (playerNode) handleUpdateNode(playerNode.id, patch, 'script');
                }}
                onRunScene={() => handleRunGame('Current Scene (F6)')}
              />
            )}

            {workspace === 'AssetLib' && (
              <AssetLibWorkspace
                onQuickAddPrefab={handleQuickAddPrefab}
                onBackTo2D={() => setWorkspace('2D')}
              />
            )}

            <OutputDock
              logs={logs}
              onClearLogs={() => setLogs([])}
              nodeCount={nodes.length}
              selectedNodeName={selectedNode?.name ?? 'None'}
              isSpotlight={spotlightZone === 'output'}
              learningMode={learningMode}
              activeTourZone={activeTourZone}
              onSelectTourZone={setActiveTourZone}
            />
          </div>

          {/* Right Dock Column: Inspector & Node (Signals) */}
          <InspectorDock
            selectedNode={selectedNode}
            onUpdateNode={handleUpdateNode}
            onToggleSignal={handleToggleSignal}
            isSpotlight={spotlightZone === 'inspector'}
            learningMode={learningMode}
            activeTourZone={activeTourZone}
            onSelectTourZone={setActiveTourZone}
          />
        </div>
      </main>

      {/* Modals */}
      {isPlaying && (
        <PlayModeModal
          nodes={nodes}
          onClose={() => {
            setIsPlaying(false);
            addLog('--- Debugging process exited ---', 'info');
          }}
          onCoinCollected={(coinName, value, signalConnected) => {
            markFlags({ collectedCoinInPlay: true });
            if (signalConnected) {
              addLog(
                `Signal [body_entered] from ${coinName} → Score +${value}!`,
                'signal'
              );
            } else {
              addLog(
                `Touched ${coinName} (body_entered signal disconnected).`,
                'info'
              );
            }
          }}
          onPlayerJumped={() => {
            addLog('Player.gd: velocity.y = JUMP_VELOCITY', 'info');
          }}
        />
      )}

      {showCreateNode && (
        <CreateNodeModal
          parentNodeName="World (Node2D)"
          onCreate={(tpl) => handleCreateNode(tpl)}
          onClose={() => setShowCreateNode(false)}
        />
      )}

      {showShortcuts && (
        <ShortcutsModal onClose={() => setShowShortcuts(false)} />
      )}

      {/* Subtle Persian Feedback Toast */}
      {toastMessage && (
        <div
          dir="rtl"
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-md bg-[#252B34] border border-[#478CBF] text-xs font-persian text-white shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
