export type NodeType =
  | 'Node2D'
  | 'CharacterBody2D'
  | 'StaticBody2D'
  | 'Area2D'
  | 'Sprite2D'
  | 'CollisionShape2D'
  | 'Camera2D'
  | 'Label'
  | 'PointLight2D';

export type EditorTool = 'select' | 'move' | 'rotate' | 'scale';

export type WorkspaceTab = '2D' | 'Script' | 'AssetLib';

export type LearningMode = 'missions' | 'tour' | 'sandbox';

export type InspectorTab = 'Inspector' | 'Node';

export type BottomTab = 'Output' | 'Debugger';

export type TourZoneId =
  | 'playbar'
  | 'scene'
  | 'filesystem'
  | 'viewport'
  | 'inspector'
  | 'output';

export interface SignalConnection {
  signalName: string;
  targetNode: string;
  methodName: string;
  connected: boolean;
  descriptionFa: string;
}

export interface SceneNode {
  id: string;
  name: string;
  type: NodeType;
  parentId: string | null;
  position: { x: number; y: number };
  rotation: number; // degrees
  scale: { x: number; y: number };
  visible: boolean;
  modulate: string;
  opacity: number;
  hasScript?: boolean;
  scriptPath?: string;
  // Type-specific properties
  width?: number;
  height?: number;
  speed?: number;
  jumpVelocity?: number;
  gravity?: number;
  text?: string;
  coinValue?: number;
  lightRadius?: number;
  lightEnergy?: number;
  signals?: SignalConnection[];
}

export interface ViewportCamera {
  panX: number;
  panY: number;
  zoom: number;
  snapEnabled: boolean;
  gridSize: number;
  showCollisions: boolean;
}

export interface OutputLog {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'warning' | 'signal';
  message: string;
}

export interface FileSystemItem {
  id: string;
  name: string;
  path: string;
  kind: 'folder' | 'scene' | 'script' | 'asset';
  children?: FileSystemItem[];
  descriptionFa: string;
}

export interface NodeTemplate {
  type: NodeType;
  category: string;
  defaultName: string;
  color: string;
  descriptionFa: string;
  defaults: Partial<SceneNode>;
}

export interface MissionProgressFlags {
  selectedPlayer: boolean;
  pannedOrZoomed: boolean;
  framedSelection: boolean;
  usedMoveTool: boolean;
  enabledGridSnap: boolean;
  movedNodeWithMoveTool: boolean;
  usedRotateOrScale: boolean;
  transformedNode: boolean;
  changedModulateOrPhysics: boolean;
  addedNewNode: boolean;
  openedScriptTab: boolean;
  editedScriptParam: boolean;
  ranGame: boolean;
  collectedCoinInPlay: boolean;
}

export interface MissionStep {
  id: string;
  number: number;
  titleFa: string;
  subtitleEn: string;
  instructionFa: string;
  hintFa: string;
  shortcuts: string[];
  spotlightZone: TourZoneId;
  checkCompleted: (flags: MissionProgressFlags) => boolean;
}

export interface TourZone {
  id: TourZoneId;
  titleEn: string;
  titleFa: string;
  summaryFa: string;
  detailsFa: string;
  workflowTipFa: string;
  shortcuts: { keys: string; labelFa: string }[];
}

export interface ShortcutGroup {
  groupFa: string;
  items: { keys: string; actionEn: string; actionFa: string }[];
}
