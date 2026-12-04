import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  MousePointer2,
  Move,
  RotateCw,
  Maximize2,
  Grid,
  Crosshair,
  ZoomIn,
  ZoomOut,
  BoxSelect,
  Hand,
} from 'lucide-react';
import {
  EditorTool,
  LearningMode,
  SceneNode,
  TourZoneId,
  ViewportCamera,
} from '../types/godot';

interface Viewport2DProps {
  nodes: SceneNode[];
  selectedNodeId: string;
  onSelectNode: (id: string) => void;
  onUpdateNode: (
    id: string,
    patch: Partial<SceneNode>,
    source?: 'inspector' | 'script' | 'viewport'
  ) => void;
  tool: EditorTool;
  onToolChange: (tool: EditorTool) => void;
  camera: ViewportCamera;
  onCameraChange: (patch: Partial<ViewportCamera>, didInteract?: boolean) => void;
  onFocusSelection: () => void;
  onNodeMovedWithMoveTool: () => void;
  onNodeTransformedWithGizmo: () => void;
  isSpotlight: boolean;
  learningMode: LearningMode;
  activeTourZone: TourZoneId | null;
  onSelectTourZone: (zone: TourZoneId) => void;
}

type DragMode =
  | null
  | { type: 'pan'; startX: number; startY: number; origPanX: number; origPanY: number }
  | {
      type: 'move';
      nodeId: string;
      axis: 'xy' | 'x' | 'y';
      startWorldX: number;
      startWorldY: number;
      origX: number;
      origY: number;
    }
  | {
      type: 'rotate';
      nodeId: string;
      centerX: number;
      centerY: number;
      startAngle: number;
      origRotation: number;
    }
  | {
      type: 'scale';
      nodeId: string;
      axis: 'xy' | 'x' | 'y';
      startWorldX: number;
      startWorldY: number;
      origScaleX: number;
      origScaleY: number;
    };

export const Viewport2D: React.FC<Viewport2DProps> = ({
  nodes,
  selectedNodeId,
  onSelectNode,
  onUpdateNode,
  tool,
  onToolChange,
  camera,
  onCameraChange,
  onFocusSelection,
  onNodeMovedWithMoveTool,
  onNodeTransformedWithGizmo,
  isSpotlight,
  learningMode,
  activeTourZone,
  onSelectTourZone,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<DragMode>(null);
  const [spacePressed, setSpacePressed] = useState(false);
  const [mouseWorld, setMouseWorld] = useState({ x: 0, y: 0 });
  const [viewportSize, setViewportSize] = useState({ w: 800, h: 520 });

  const isTourSelected = learningMode === 'tour' && activeTourZone === 'viewport';

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setViewportSize({
          w: entry.contentRect.width,
          h: entry.contentRect.height,
        });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
      ) {
        setSpacePressed(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpacePressed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const screenToWorld = useCallback(
    (clientX: number, clientY: number) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return {
        x: (sx - camera.panX) / camera.zoom,
        y: (sy - camera.panY) / camera.zoom,
      };
    },
    [camera.panX, camera.panY, camera.zoom]
  );

  const snapValue = useCallback(
    (v: number) => {
      if (!camera.snapEnabled) return Math.round(v);
      return Math.round(v / camera.gridSize) * camera.gridSize;
    },
    [camera.snapEnabled, camera.gridSize]
  );

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (learningMode === 'tour') {
      onSelectTourZone('viewport');
      return;
    }
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    const nextZoom = Math.min(2.8, Math.max(0.35, camera.zoom * factor));
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const worldX = (mx - camera.panX) / camera.zoom;
    const worldY = (my - camera.panY) / camera.zoom;
    const nextPanX = mx - worldX * nextZoom;
    const nextPanY = my - worldY * nextZoom;
    onCameraChange({ zoom: nextZoom, panX: nextPanX, panY: nextPanY }, true);
  };

  const startPan = (e: React.MouseEvent) => {
    setDrag({
      type: 'pan',
      startX: e.clientX,
      startY: e.clientY,
      origPanX: camera.panX,
      origPanY: camera.panY,
    });
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (learningMode === 'tour') {
      onSelectTourZone('viewport');
      return;
    }
    // Middle click, right click, or Space + left click => Pan
    if (e.button === 1 || e.button === 2 || (e.button === 0 && spacePressed)) {
      e.preventDefault();
      startPan(e);
    }
  };

  const handleNodeMouseDown = (e: React.MouseEvent, node: SceneNode) => {
    e.stopPropagation();
    if (learningMode === 'tour') {
      onSelectTourZone('viewport');
      return;
    }
    if (e.button === 1 || e.button === 2 || spacePressed) {
      startPan(e);
      return;
    }
    onSelectNode(node.id);
    if (node.id === 'world') return;

    const worldPt = screenToWorld(e.clientX, e.clientY);
    if (tool === 'select' || tool === 'move') {
      setDrag({
        type: 'move',
        nodeId: node.id,
        axis: 'xy',
        startWorldX: worldPt.x,
        startWorldY: worldPt.y,
        origX: node.position.x,
        origY: node.position.y,
      });
    } else if (tool === 'rotate') {
      const startAngle =
        (Math.atan2(worldPt.y - node.position.y, worldPt.x - node.position.x) * 180) /
        Math.PI;
      setDrag({
        type: 'rotate',
        nodeId: node.id,
        centerX: node.position.x,
        centerY: node.position.y,
        startAngle,
        origRotation: node.rotation,
      });
    } else if (tool === 'scale') {
      setDrag({
        type: 'scale',
        nodeId: node.id,
        axis: 'xy',
        startWorldX: worldPt.x,
        startWorldY: worldPt.y,
        origScaleX: node.scale.x,
        origScaleY: node.scale.y,
      });
    }
  };

  const handleGizmoMoveDown = (
    e: React.MouseEvent,
    node: SceneNode,
    axis: 'xy' | 'x' | 'y'
  ) => {
    e.stopPropagation();
    const worldPt = screenToWorld(e.clientX, e.clientY);
    setDrag({
      type: 'move',
      nodeId: node.id,
      axis,
      startWorldX: worldPt.x,
      startWorldY: worldPt.y,
      origX: node.position.x,
      origY: node.position.y,
    });
  };

  const handleGizmoRotateDown = (e: React.MouseEvent, node: SceneNode) => {
    e.stopPropagation();
    const worldPt = screenToWorld(e.clientX, e.clientY);
    const startAngle =
      (Math.atan2(worldPt.y - node.position.y, worldPt.x - node.position.x) * 180) /
      Math.PI;
    setDrag({
      type: 'rotate',
      nodeId: node.id,
      centerX: node.position.x,
      centerY: node.position.y,
      startAngle,
      origRotation: node.rotation,
    });
  };

  const handleGizmoScaleDown = (
    e: React.MouseEvent,
    node: SceneNode,
    axis: 'xy' | 'x' | 'y'
  ) => {
    e.stopPropagation();
    const worldPt = screenToWorld(e.clientX, e.clientY);
    setDrag({
      type: 'scale',
      nodeId: node.id,
      axis,
      startWorldX: worldPt.x,
      startWorldY: worldPt.y,
      origScaleX: node.scale.x,
      origScaleY: node.scale.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const wp = screenToWorld(e.clientX, e.clientY);
    setMouseWorld({ x: Math.round(wp.x), y: Math.round(wp.y) });

    if (!drag) return;

    if (drag.type === 'pan') {
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      onCameraChange(
        { panX: drag.origPanX + dx, panY: drag.origPanY + dy },
        true
      );
    } else if (drag.type === 'move') {
      const dx = wp.x - drag.startWorldX;
      const dy = wp.y - drag.startWorldY;
      const nextX = drag.axis === 'y' ? drag.origX : snapValue(drag.origX + dx);
      const nextY = drag.axis === 'x' ? drag.origY : snapValue(drag.origY + dy);
      onUpdateNode(drag.nodeId, { position: { x: nextX, y: nextY } }, 'viewport');
      if (tool === 'move' && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
        onNodeMovedWithMoveTool();
      }
    } else if (drag.type === 'rotate') {
      const curAngle =
        (Math.atan2(wp.y - drag.centerY, wp.x - drag.centerX) * 180) / Math.PI;
      let nextRot = drag.origRotation + (curAngle - drag.startAngle);
      if (camera.snapEnabled) {
        nextRot = Math.round(nextRot / 15) * 15;
      } else {
        nextRot = Math.round(nextRot);
      }
      onUpdateNode(drag.nodeId, { rotation: nextRot }, 'viewport');
      if (Math.abs(curAngle - drag.startAngle) > 4) {
        onNodeTransformedWithGizmo();
      }
    } else if (drag.type === 'scale') {
      const dx = (wp.x - drag.startWorldX) / 80;
      const dy = (wp.y - drag.startWorldY) / 80;
      const nextSX =
        drag.axis === 'y'
          ? drag.origScaleX
          : Math.max(0.3, Math.min(3.5, Number((drag.origScaleX + dx).toFixed(2))));
      const nextSY =
        drag.axis === 'x'
          ? drag.origScaleY
          : Math.max(
              0.3,
              Math.min(
                3.5,
                Number((drag.origScaleY + (drag.axis === 'xy' ? dx : dy)).toFixed(2))
              )
            );
      onUpdateNode(drag.nodeId, { scale: { x: nextSX, y: nextSY } }, 'viewport');
      if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
        onNodeTransformedWithGizmo();
      }
    }
  };

  const handleMouseUp = () => {
    setDrag(null);
  };

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  const renderableNodes = nodes.filter(
    (n) =>
      n.visible &&
      n.id !== 'world' &&
      n.parentId !== 'player' // Sprite2D & CollisionShape2D render as part of Player
  );

  // Subtle helper to check if Player child Sprite2D / CollisionShape2D is visible
  const playerSprite = nodes.find((n) => n.id === 'player_sprite');
  const playerCollision = nodes.find((n) => n.id === 'player_collision');

  const gridStep = camera.gridSize * camera.zoom;
  const majorGridStep = gridStep * 4;

  return (
    <div
      dir="ltr"
      className={`flex-1 flex flex-col min-w-0 min-h-0 bg-[#181C22] font-editor select-none ${
        isSpotlight || isTourSelected ? 'godot-spotlight' : ''
      }`}
    >
      {/* 2D Viewport Toolbar */}
      <div className="h-9 px-2.5 flex items-center justify-between gap-2 bg-[#232932] border-b border-[#363F4D] shrink-0">
        {/* Left: Transform Tools (Q / W / E / S) + Snap (G) + Focus (F) */}
        <div className="flex items-center gap-1">
          {(
            [
              { id: 'select', key: 'Q', label: 'Select', Icon: MousePointer2 },
              { id: 'move', key: 'W', label: 'Move', Icon: Move },
              { id: 'rotate', key: 'E', label: 'Rotate', Icon: RotateCw },
              { id: 'scale', key: 'S', label: 'Scale', Icon: Maximize2 },
            ] as const
          ).map(({ id, key, label, Icon }) => {
            const active = tool === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onToolChange(id)}
                title={`${label} Mode (${key})`}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#478CBF] text-white'
                    : 'text-slate-300 hover:bg-[#2E3642] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="font-code text-[10px] opacity-85">{key}</span>
              </button>
            );
          })}

          <div className="w-px h-4 bg-[#363F4D] mx-1" />

          <button
            type="button"
            onClick={() =>
              onCameraChange({ snapEnabled: !camera.snapEnabled }, false)
            }
            title="Use Grid Snap (G)"
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              camera.snapEnabled
                ? 'bg-[#FBBF24]/20 text-[#FBBF24] border border-[#FBBF24]/50'
                : 'text-slate-400 hover:bg-[#2E3642] hover:text-white border border-transparent'
            }`}
          >
            <Grid className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="font-code text-[10px]">G</span>
          </button>

          <button
            type="button"
            onClick={onFocusSelection}
            title="Center / Focus Selection (F)"
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-slate-300 hover:bg-[#2E3642] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="font-code text-[10px]">F</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onCameraChange({ showCollisions: !camera.showCollisions }, false)
            }
            title="Toggle Collision Shapes Overlay"
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              camera.showCollisions
                ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/40'
                : 'text-slate-400 hover:bg-[#2E3642] hover:text-white border border-transparent'
            }`}
          >
            <BoxSelect className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Right: Zoom Controls & Live Coordinates */}
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="hidden lg:inline-flex items-center gap-1 text-[11px] text-slate-400 font-code">
            <Hand className="w-3 h-3 text-slate-500" />
            Space+Drag
          </span>

          <div className="flex items-center gap-0.5 bg-[#1A1F26] border border-[#303846] rounded px-1 py-0.5">
            <button
              type="button"
              onClick={() =>
                onCameraChange(
                  { zoom: Math.max(0.35, Number((camera.zoom - 0.15).toFixed(2))) },
                  true
                )
              }
              className="p-0.5 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onCameraChange({ zoom: 1 }, true)}
              className="px-1.5 font-code text-[11px] text-slate-200 hover:text-white cursor-pointer"
              title="Reset Zoom to 100%"
            >
              {Math.round(camera.zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() =>
                onCameraChange(
                  { zoom: Math.min(2.8, Number((camera.zoom + 0.15).toFixed(2))) },
                  true
                )
              }
              className="p-0.5 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="font-code text-[11px] text-slate-400 w-28 text-right">
            ({mouseWorld.x}, {mouseWorld.y})
          </span>
        </div>
      </div>

      {/* Interactive SVG 2D Canvas */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onContextMenu={(e) => e.preventDefault()}
        className={`relative flex-1 overflow-hidden ${
          drag?.type === 'pan'
            ? 'cursor-grabbing'
            : spacePressed
            ? 'cursor-grab'
            : learningMode === 'tour'
            ? 'cursor-pointer'
            : 'cursor-default'
        }`}
      >
        <svg
          width={viewportSize.w}
          height={viewportSize.h}
          className="block w-full h-full"
        >
          <defs>
            {/* Minor Grid Pattern */}
            <pattern
              id="godot-grid-minor"
              width={Math.max(8, gridStep)}
              height={Math.max(8, gridStep)}
              patternUnits="userSpaceOnUse"
              x={camera.panX % Math.max(8, gridStep)}
              y={camera.panY % Math.max(8, gridStep)}
            >
              <path
                d={`M ${Math.max(8, gridStep)} 0 L 0 0 0 ${Math.max(8, gridStep)}`}
                fill="none"
                stroke="#252C37"
                strokeWidth="1"
              />
            </pattern>
            {/* Major Grid Pattern */}
            <pattern
              id="godot-grid-major"
              width={Math.max(32, majorGridStep)}
              height={Math.max(32, majorGridStep)}
              patternUnits="userSpaceOnUse"
              x={camera.panX % Math.max(32, majorGridStep)}
              y={camera.panY % Math.max(32, majorGridStep)}
            >
              <path
                d={`M ${Math.max(32, majorGridStep)} 0 L 0 0 0 ${Math.max(
                  32,
                  majorGridStep
                )}`}
                fill="none"
                stroke="#2E3746"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          {/* Background Grid */}
          <rect width="100%" height="100%" fill="#181C22" />
          <rect width="100%" height="100%" fill="url(#godot-grid-minor)" />
          <rect width="100%" height="100%" fill="url(#godot-grid-major)" />

          {/* World Transform Group */}
          <g transform={`translate(${camera.panX}, ${camera.panY}) scale(${camera.zoom})`}>
            {/* Godot Coordinate Origin Axes (Red X, Green Y) */}
            <line
              x1={-2500}
              y1={0}
              x2={2500}
              y2={0}
              stroke="#F87171"
              strokeWidth={1.2 / camera.zoom}
              strokeOpacity="0.65"
            />
            <line
              x1={0}
              y1={-2500}
              x2={0}
              y2={2500}
              stroke="#34D399"
              strokeWidth={1.2 / camera.zoom}
              strokeOpacity="0.65"
            />
            <text
              x={8}
              y={-6}
              fill="#F87171"
              fontSize={10 / camera.zoom}
              className="font-code"
              opacity="0.8"
            >
              +X
            </text>
            <text
              x={6}
              y={14 / camera.zoom}
              fill="#34D399"
              fontSize={10 / camera.zoom}
              className="font-code"
              opacity="0.8"
            >
              +Y
            </text>

            {/* Godot Default Game Viewport Frame (800 x 450) */}
            <rect
              x={0}
              y={0}
              width={800}
              height={450}
              fill="#1E2530"
              fillOpacity="0.32"
              stroke="#478CBF"
              strokeWidth={1.5 / camera.zoom}
              strokeDasharray={`${6 / camera.zoom} ${4 / camera.zoom}`}
            />
            <text
              x={8}
              y={-8}
              fill="#5CA4DB"
              fontSize={11 / camera.zoom}
              className="font-code"
            >
              Viewport (800 × 450)
            </text>

            {/* Render PointLights First (Additive Glow Backplate) */}
            {renderableNodes
              .filter((n) => n.type === 'PointLight2D')
              .map((light) => {
                const r = light.lightRadius ?? 100;
                const gradId = `light-grad-${light.id}`;
                return (
                  <g
                    key={light.id}
                    transform={`translate(${light.position.x}, ${light.position.y}) scale(${light.scale.x}, ${light.scale.y})`}
                    onMouseDown={(e) => handleNodeMouseDown(e, light)}
                    className="cursor-pointer"
                  >
                    <defs>
                      <radialGradient id={gradId}>
                        <stop
                          offset="0%"
                          stopColor={light.modulate}
                          stopOpacity={0.38 * light.opacity}
                        />
                        <stop
                          offset="100%"
                          stopColor={light.modulate}
                          stopOpacity="0"
                        />
                      </radialGradient>
                    </defs>
                    <circle r={r} fill={`url(#${gradId})`} />
                    <circle
                      r={10}
                      fill="#1D2229"
                      stroke={light.modulate}
                      strokeWidth={1.5}
                    />
                    <circle r={4} fill={light.modulate} />
                  </g>
                );
              })}

            {/* Render All Other Scene Nodes */}
            {renderableNodes
              .filter((n) => n.type !== 'PointLight2D')
              .map((node) => {
                const isSelected = node.id === selectedNodeId;
                const transformStr = `translate(${node.position.x}, ${node.position.y}) rotate(${node.rotation}) scale(${node.scale.x}, ${node.scale.y})`;

                if (node.type === 'Camera2D') {
                  const cw = node.width ?? 800;
                  const ch = node.height ?? 450;
                  return (
                    <g
                      key={node.id}
                      transform={transformStr}
                      onMouseDown={(e) => handleNodeMouseDown(e, node)}
                      className="cursor-pointer"
                      opacity={node.opacity}
                    >
                      <rect
                        x={-cw / 2}
                        y={-ch / 2}
                        width={cw}
                        height={ch}
                        fill="none"
                        stroke="#C084FC"
                        strokeWidth={(isSelected ? 2 : 1.2) / camera.zoom}
                        strokeOpacity={isSelected ? 0.9 : 0.45}
                      />
                      <circle
                        r={8}
                        fill="#1D2229"
                        stroke="#C084FC"
                        strokeWidth={1.5}
                      />
                      <text
                        y={-12}
                        textAnchor="middle"
                        fill="#C084FC"
                        fontSize={10}
                        className="font-code"
                      >
                        Camera2D
                      </text>
                    </g>
                  );
                }

                if (node.type === 'StaticBody2D') {
                  const w = node.width ?? 140;
                  const h = node.height ?? 28;
                  return (
                    <g
                      key={node.id}
                      transform={transformStr}
                      onMouseDown={(e) => handleNodeMouseDown(e, node)}
                      className="cursor-pointer"
                      opacity={node.opacity}
                    >
                      <rect
                        x={-w / 2}
                        y={-h / 2}
                        width={w}
                        height={h}
                        rx={4}
                        fill={node.modulate}
                        stroke={isSelected ? '#FBBF24' : '#64748B'}
                        strokeWidth={isSelected ? 2 : 1.2}
                      />
                      {/* Top grass/surface trim */}
                      <rect
                        x={-w / 2 + 2}
                        y={-h / 2 + 2}
                        width={w - 4}
                        height={5}
                        rx={2}
                        fill="#34D399"
                        fillOpacity="0.6"
                      />
                      {camera.showCollisions && (
                        <rect
                          x={-w / 2}
                          y={-h / 2}
                          width={w}
                          height={h}
                          fill="#38BDF8"
                          fillOpacity="0.18"
                          stroke="#38BDF8"
                          strokeWidth={1}
                        />
                      )}
                    </g>
                  );
                }

                if (node.type === 'CharacterBody2D') {
                  const w = node.width ?? 44;
                  const h = node.height ?? 52;
                  const showSprite = playerSprite ? playerSprite.visible : true;
                  const showCol =
                    camera.showCollisions &&
                    (playerCollision ? playerCollision.visible : true);

                  return (
                    <g
                      key={node.id}
                      transform={transformStr}
                      onMouseDown={(e) => handleNodeMouseDown(e, node)}
                      className="cursor-pointer"
                      opacity={node.opacity}
                    >
                      {showSprite && (
                        <g>
                          {/* Godot-inspired crisp geometric robot character */}
                          <rect
                            x={-w / 2}
                            y={-h / 2 + 6}
                            width={w}
                            height={h - 10}
                            rx={10}
                            fill={node.modulate}
                            stroke="#F8FAFC"
                            strokeWidth={1.5}
                          />
                          {/* Head gear notches */}
                          <rect
                            x={-10}
                            y={-h / 2}
                            width={20}
                            height={8}
                            rx={3}
                            fill={node.modulate}
                            stroke="#F8FAFC"
                            strokeWidth={1.2}
                          />
                          {/* Visor */}
                          <rect
                            x={-14}
                            y={-h / 2 + 16}
                            width={28}
                            height={13}
                            rx={5}
                            fill="#0F172A"
                          />
                          {/* Eyes */}
                          <circle cx={-6} cy={-h / 2 + 22.5} r={3.2} fill="#F8FAFC" />
                          <circle cx={6} cy={-h / 2 + 22.5} r={3.2} fill="#F8FAFC" />
                          {/* Feet */}
                          <rect
                            x={-13}
                            y={h / 2 - 6}
                            width={9}
                            height={6}
                            rx={2}
                            fill="#0F172A"
                          />
                          <rect
                            x={4}
                            y={h / 2 - 6}
                            width={9}
                            height={6}
                            rx={2}
                            fill="#0F172A"
                          />
                        </g>
                      )}

                      {showCol && (
                        <rect
                          x={-w / 2}
                          y={-h / 2}
                          width={w}
                          height={h}
                          rx={4}
                          fill="#38BDF8"
                          fillOpacity="0.22"
                          stroke="#38BDF8"
                          strokeWidth={1.5}
                          strokeDasharray="4 2"
                        />
                      )}
                    </g>
                  );
                }

                if (node.type === 'Area2D') {
                  const r = (node.width ?? 28) / 2;
                  return (
                    <g
                      key={node.id}
                      transform={transformStr}
                      onMouseDown={(e) => handleNodeMouseDown(e, node)}
                      className="cursor-pointer"
                      opacity={node.opacity}
                    >
                      <circle
                        r={r + 5}
                        fill={node.modulate}
                        fillOpacity="0.14"
                      />
                      <circle
                        r={r}
                        fill={node.modulate}
                        stroke="#FEF3C7"
                        strokeWidth={2}
                      />
                      <circle
                        r={r - 4}
                        fill="none"
                        stroke="#92400E"
                        strokeWidth={1.2}
                      />
                      <text
                        y={4}
                        textAnchor="middle"
                        fill="#78350F"
                        fontSize={11}
                        fontWeight="700"
                        className="font-code"
                      >
                        ★
                      </text>
                      {camera.showCollisions && (
                        <circle
                          r={r + 3}
                          fill="#FBBF24"
                          fillOpacity="0.16"
                          stroke="#FBBF24"
                          strokeDasharray="3 2"
                        />
                      )}
                    </g>
                  );
                }

                if (node.type === 'Sprite2D') {
                  const w = node.width ?? 40;
                  const h = node.height ?? 40;
                  return (
                    <g
                      key={node.id}
                      transform={transformStr}
                      onMouseDown={(e) => handleNodeMouseDown(e, node)}
                      className="cursor-pointer"
                      opacity={node.opacity}
                    >
                      <rect
                        x={-w / 2}
                        y={-h / 2}
                        width={w}
                        height={h}
                        rx={5}
                        fill={node.modulate}
                        stroke="#E2E8F0"
                        strokeWidth={1.5}
                      />
                      <line
                        x1={-w / 2 + 5}
                        y1={-h / 2 + 5}
                        x2={w / 2 - 5}
                        y2={h / 2 - 5}
                        stroke="#0F172A"
                        strokeOpacity="0.35"
                        strokeWidth={2}
                      />
                      <line
                        x1={w / 2 - 5}
                        y1={-h / 2 + 5}
                        x2={-w / 2 + 5}
                        y2={h / 2 - 5}
                        stroke="#0F172A"
                        strokeOpacity="0.35"
                        strokeWidth={2}
                      />
                    </g>
                  );
                }

                if (node.type === 'Label') {
                  return (
                    <g
                      key={node.id}
                      transform={transformStr}
                      onMouseDown={(e) => handleNodeMouseDown(e, node)}
                      className="cursor-pointer"
                      opacity={node.opacity}
                    >
                      <rect
                        x={-96}
                        y={-18}
                        width={192}
                        height={34}
                        rx={4}
                        fill={isSelected ? '#478CBF' : '#0F172A'}
                        fillOpacity={isSelected ? 0.25 : 0.35}
                        stroke={isSelected ? '#5CA4DB' : 'transparent'}
                        strokeDasharray="4 2"
                      />
                      <text
                        y={4}
                        textAnchor="middle"
                        fill={node.modulate}
                        fontSize={16}
                        fontWeight="700"
                        className="font-editor tracking-wide"
                      >
                        {node.text || 'Label'}
                      </text>
                    </g>
                  );
                }

                // Default Node2D marker
                return (
                  <g
                    key={node.id}
                    transform={transformStr}
                    onMouseDown={(e) => handleNodeMouseDown(e, node)}
                    className="cursor-pointer"
                  >
                    <circle
                      r={10}
                      fill="#1D2229"
                      stroke={node.modulate}
                      strokeWidth={2}
                    />
                    <line
                      x1={-14}
                      y1={0}
                      x2={14}
                      y2={0}
                      stroke={node.modulate}
                      strokeWidth={1.5}
                    />
                    <line
                      x1={0}
                      y1={-14}
                      x2={0}
                      y2={14}
                      stroke={node.modulate}
                      strokeWidth={1.5}
                    />
                  </g>
                );
              })}

            {/* Interactive Godot Transform Gizmos for Selected Node */}
            {selectedNode &&
              selectedNode.id !== 'world' &&
              selectedNode.parentId !== 'player' && (
                <g
                  transform={`translate(${selectedNode.position.x}, ${selectedNode.position.y})`}
                >
                  {/* Selection Bounding Halo */}
                  <rect
                    x={-((selectedNode.width ?? 44) * selectedNode.scale.x) / 2 - 6}
                    y={-((selectedNode.height ?? 44) * selectedNode.scale.y) / 2 - 6}
                    width={(selectedNode.width ?? 44) * selectedNode.scale.x + 12}
                    height={(selectedNode.height ?? 44) * selectedNode.scale.y + 12}
                    rx={4}
                    fill="none"
                    stroke="#5CA4DB"
                    strokeWidth={1.5 / camera.zoom}
                    strokeDasharray={`${4 / camera.zoom} ${3 / camera.zoom}`}
                    pointerEvents="none"
                  />

                  {/* Selected Node Name Tag */}
                  <text
                    x={0}
                    y={-((selectedNode.height ?? 44) * selectedNode.scale.y) / 2 - 12}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize={11 / camera.zoom}
                    className="font-code"
                    pointerEvents="none"
                  >
                    {selectedNode.name}
                  </text>

                  {/* MOVE GIZMO (W) */}
                  {tool === 'move' && (
                    <g>
                      {/* X Axis Red Arrow */}
                      <g
                        onMouseDown={(e) => handleGizmoMoveDown(e, selectedNode, 'x')}
                        className="cursor-ew-resize"
                      >
                        <line
                          x1={0}
                          y1={0}
                          x2={64 / camera.zoom}
                          y2={0}
                          stroke="#F87171"
                          strokeWidth={3 / camera.zoom}
                        />
                        <polygon
                          points={`${64 / camera.zoom},${-6 / camera.zoom} ${
                            78 / camera.zoom
                          },0 ${64 / camera.zoom},${6 / camera.zoom}`}
                          fill="#F87171"
                        />
                      </g>

                      {/* Y Axis Green Arrow */}
                      <g
                        onMouseDown={(e) => handleGizmoMoveDown(e, selectedNode, 'y')}
                        className="cursor-ns-resize"
                      >
                        <line
                          x1={0}
                          y1={0}
                          x2={0}
                          y2={64 / camera.zoom}
                          stroke="#34D399"
                          strokeWidth={3 / camera.zoom}
                        />
                        <polygon
                          points={`${-6 / camera.zoom},${64 / camera.zoom} 0,${
                            78 / camera.zoom
                          } ${6 / camera.zoom},${64 / camera.zoom}`}
                          fill="#34D399"
                        />
                      </g>

                      {/* Center XY Free Move Handle */}
                      <rect
                        x={-7 / camera.zoom}
                        y={-7 / camera.zoom}
                        width={14 / camera.zoom}
                        height={14 / camera.zoom}
                        rx={2 / camera.zoom}
                        fill="#FBBF24"
                        stroke="#181C22"
                        strokeWidth={1.5 / camera.zoom}
                        onMouseDown={(e) => handleGizmoMoveDown(e, selectedNode, 'xy')}
                        className="cursor-move"
                      />
                    </g>
                  )}

                  {/* ROTATE GIZMO (E) */}
                  {tool === 'rotate' && (
                    <g
                      onMouseDown={(e) => handleGizmoRotateDown(e, selectedNode)}
                      className="cursor-grab"
                    >
                      <circle
                        r={52 / camera.zoom}
                        fill="none"
                        stroke="#FBBF24"
                        strokeWidth={2 / camera.zoom}
                        strokeDasharray={`${5 / camera.zoom} ${3 / camera.zoom}`}
                      />
                      <g transform={`rotate(${selectedNode.rotation})`}>
                        <line
                          x1={0}
                          y1={0}
                          x2={52 / camera.zoom}
                          y2={0}
                          stroke="#FBBF24"
                          strokeWidth={2 / camera.zoom}
                        />
                        <circle
                          cx={52 / camera.zoom}
                          cy={0}
                          r={7 / camera.zoom}
                          fill="#FBBF24"
                          stroke="#181C22"
                          strokeWidth={1.5 / camera.zoom}
                        />
                      </g>
                      <text
                        x={0}
                        y={68 / camera.zoom}
                        textAnchor="middle"
                        fill="#FBBF24"
                        fontSize={11 / camera.zoom}
                        className="font-code"
                      >
                        {selectedNode.rotation}°
                      </text>
                    </g>
                  )}

                  {/* SCALE GIZMO (S) */}
                  {tool === 'scale' && (
                    <g>
                      {/* Scale X */}
                      <g
                        onMouseDown={(e) => handleGizmoScaleDown(e, selectedNode, 'x')}
                        className="cursor-ew-resize"
                      >
                        <line
                          x1={0}
                          y1={0}
                          x2={56 / camera.zoom}
                          y2={0}
                          stroke="#F87171"
                          strokeWidth={2.5 / camera.zoom}
                        />
                        <rect
                          x={52 / camera.zoom}
                          y={-6 / camera.zoom}
                          width={12 / camera.zoom}
                          height={12 / camera.zoom}
                          fill="#F87171"
                          stroke="#181C22"
                          strokeWidth={1.2 / camera.zoom}
                        />
                      </g>

                      {/* Scale Y */}
                      <g
                        onMouseDown={(e) => handleGizmoScaleDown(e, selectedNode, 'y')}
                        className="cursor-ns-resize"
                      >
                        <line
                          x1={0}
                          y1={0}
                          x2={0}
                          y2={56 / camera.zoom}
                          stroke="#34D399"
                          strokeWidth={2.5 / camera.zoom}
                        />
                        <rect
                          x={-6 / camera.zoom}
                          y={52 / camera.zoom}
                          width={12 / camera.zoom}
                          height={12 / camera.zoom}
                          fill="#34D399"
                          stroke="#181C22"
                          strokeWidth={1.2 / camera.zoom}
                        />
                      </g>

                      {/* Uniform Scale Handle */}
                      <rect
                        x={-7 / camera.zoom}
                        y={-7 / camera.zoom}
                        width={14 / camera.zoom}
                        height={14 / camera.zoom}
                        fill="#5CA4DB"
                        stroke="#181C22"
                        strokeWidth={1.5 / camera.zoom}
                        onMouseDown={(e) => handleGizmoScaleDown(e, selectedNode, 'xy')}
                        className="cursor-nwse-resize"
                      />
                    </g>
                  )}
                </g>
              )}
          </g>
        </svg>

        {/* Subtle Bottom-Left Viewport Active Tool Indicator */}
        <div className="pointer-events-none absolute bottom-2.5 left-3 flex items-center gap-2 text-[11px] font-code text-slate-400 bg-[#161A20]/85 border border-[#303846] px-2.5 py-1 rounded">
          <span className="text-[#5CA4DB]">
            {tool === 'select'
              ? 'Select (Q)'
              : tool === 'move'
              ? 'Move (W)'
              : tool === 'rotate'
              ? 'Rotate (E)'
              : 'Scale (S)'}
          </span>
          <span aria-hidden="true">·</span>
          <span>Snap: {camera.snapEnabled ? `ON (${camera.gridSize}px)` : 'OFF'}</span>
        </div>
      </div>
    </div>
  );
};
