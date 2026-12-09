import * as THREE from "three";

export interface TimelineSample {
  masterTime: number; // 0..8.5
  stage: "idle" | "inserting" | "gears" | "opening" | "reveal";
  katanaY: number;
  katanaTiltZ: number;
  slotGlow: number;
  sparkIntensity: number;
  shockwaveT: number;
  gearAngle: number;
  gearHighlightOrder: number;
  doorSplit: number;
  godRayIntensity: number;
  treeReveal: number;
  cameraPos: THREE.Vector3;
  cameraTarget: THREE.Vector3;
  dofFocus: number;
}

export const TIMELINE_DURATION = 8.5;

function easeOutCubic(x: number): number {
  const c = THREE.MathUtils.clamp(x, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(x: number): number {
  const c = THREE.MathUtils.clamp(x, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutBack(x: number): number {
  const c = THREE.MathUtils.clamp(x, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

/**
 * Evaluates all animation channels deterministically from masterTime (seconds)
 * and ambientTime (continuous idle clock for breathing, lanterns, and sway).
 */
export function evaluateSanctumTimeline(
  masterTime: number,
  ambientTime: number
): TimelineSample {
  const t = THREE.MathUtils.clamp(masterTime, 0, TIMELINE_DURATION);

  let stage: TimelineSample["stage"] = "idle";
  if (t > 0 && t < 1.6) stage = "inserting";
  else if (t >= 1.6 && t < 4.4) stage = "gears";
  else if (t >= 4.4 && t < 6.4) stage = "opening";
  else if (t >= 6.4) stage = "reveal";

  // 1. Katana descent (0 -> 1.15s) with subtle hover when idle
  const hoverOffset = t === 0 ? Math.sin(ambientTime * 1.6) * 0.08 : 0;
  const insertT = THREE.MathUtils.clamp(t / 1.15, 0, 1);
  const katanaY = THREE.MathUtils.lerp(4.25, 2.78, easeOutCubic(insertT)) + hoverOffset;
  const katanaTiltZ =
    t === 0
      ? Math.sin(ambientTime * 1.1) * 0.035
      : Math.sin(insertT * Math.PI) * 0.06;

  // 2. Sparks & shockwave on seat (~1.1s -> 1.9s)
  const sparkWindow = THREE.MathUtils.clamp((t - 1.05) / 0.55, 0, 1);
  const sparkIntensity = t >= 1.05 && t <= 1.6 ? 1 - sparkWindow : 0;
  const shockwaveT = t >= 1.1 && t <= 2.3 ? (t - 1.1) / 1.2 : 0;
  const slotGlow = t < 1.05 ? 0.35 : 0.35 + 2.8 * Math.min(1, (t - 1.05) / 0.4);

  // 3. Gears turning (1.6s -> 6.4s)
  const gearT = THREE.MathUtils.clamp((t - 1.6) / 4.2, 0, 1);
  const gearAngle = easeInOutCubic(gearT) * Math.PI * 6.5;
  const gearHighlightOrder =
    t < 1.6 ? -1 : Math.floor(((t - 1.6) / 2.6) * 5);

  // 4. Heavy doors parting (4.4s -> 6.4s) with slight overshoot
  const doorRaw = THREE.MathUtils.clamp((t - 4.4) / 2.0, 0, 1);
  const doorSplit = doorRaw === 0 ? 0 : easeOutBack(doorRaw) * 2.15;
  const godRayIntensity = THREE.MathUtils.clamp((t - 4.6) / 1.5, 0, 1);

  // 5. Reflected Tree bloom reveal (5.2s -> 8.2s)
  const treeReveal = easeOutCubic(THREE.MathUtils.clamp((t - 5.2) / 2.4, 0, 1));

  // 6. Camera choreography
  const idlePush = t === 0 ? Math.sin(ambientTime * 0.25) * 0.35 : 0;
  const camIdle = new THREE.Vector3(0, 2.35, 8.6 - idlePush);
  const camInsert = new THREE.Vector3(0.45, 1.45, 5.2);
  const camGears = new THREE.Vector3(-0.35, 2.3, 6.1);
  const camOpen = new THREE.Vector3(0, 2.55, 8.2);
  const camReveal = new THREE.Vector3(0, 2.85, 9.8);

  const targetDoor = new THREE.Vector3(0, 2.55, 0);
  const targetSlot = new THREE.Vector3(0, 2.45, 0.25);
  const targetTree = new THREE.Vector3(0, 2.3, -3.2);

  const cameraPos = camIdle.clone();
  const cameraTarget = targetDoor.clone();
  let dofFocus = 8.6;

  if (t > 0 && t <= 1.6) {
    const k = easeInOutCubic(t / 1.6);
    cameraPos.lerpVectors(camIdle, camInsert, k);
    cameraTarget.lerpVectors(targetDoor, targetSlot, k);
    dofFocus = THREE.MathUtils.lerp(8.6, 5.1, k);
  } else if (t > 1.6 && t <= 4.4) {
    const k = easeInOutCubic((t - 1.6) / 2.8);
    cameraPos.lerpVectors(camInsert, camGears, k);
    cameraTarget.lerpVectors(targetSlot, targetDoor, k);
    dofFocus = THREE.MathUtils.lerp(5.1, 6.1, k);
  } else if (t > 4.4 && t <= 6.4) {
    const k = easeInOutCubic((t - 4.4) / 2.0);
    cameraPos.lerpVectors(camGears, camOpen, k);
    cameraTarget.lerpVectors(targetDoor, targetTree, k * 0.5);
    dofFocus = THREE.MathUtils.lerp(6.1, 9.0, k);
  } else if (t > 6.4) {
    const k = easeOutCubic((t - 6.4) / 2.1);
    cameraPos.lerpVectors(camOpen, camReveal, k);
    cameraTarget.lerpVectors(targetDoor.clone().lerp(targetTree, 0.5), targetTree, k);
    dofFocus = THREE.MathUtils.lerp(9.0, 12.5, k);
  }

  return {
    masterTime: t,
    stage,
    katanaY,
    katanaTiltZ,
    slotGlow,
    sparkIntensity,
    shockwaveT,
    gearAngle,
    gearHighlightOrder,
    doorSplit,
    godRayIntensity,
    treeReveal,
    cameraPos,
    cameraTarget,
    dofFocus,
  };
}
