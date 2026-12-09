import type * as THREE from "three";

export type QualityTier = "low" | "medium" | "high" | "ultra" | "4k";

export type DoorwayPhase = "locked" | "inserting" | "gears" | "open";

export type SanctumMode = "natural" | "cosmic";

export interface QualityPreset {
  tier: QualityTier;
  label: string;
  maxDpr: number;
  baseResolutionScale: number;
  targetWidth?: number;
  targetHeight?: number;
  shadowMapSize: number;
  reflectorSize: number;
  enableShadows: boolean;
  enableReflector: boolean;
  enableBloom: boolean;
  enableBokeh: boolean;
  particleDensity: number;
}

export interface PerfStats {
  fps: number;
  frameTimeMs: number;
  resolutionScale: number;
  renderWidth: number;
  renderHeight: number;
  drawCalls: number;
  triangles: number;
  tier: QualityTier;
}

export interface DisposableRegistry {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  disposeAll: () => void;
}

export type CameraMode = "cinematic" | "orbit";

export interface SanctuaryDoorway3DProps {
  phase: DoorwayPhase;
  mode: SanctumMode;
  audioEnabled: boolean;
  cinemaMode?: boolean;
  onToggleAudio?: () => void;
  onInsertComplete?: () => void;
  onUnlock?: () => void;
  onPhaseSync?: (phase: DoorwayPhase) => void;
  onTimelineProgress?: (t: number) => void;
}
