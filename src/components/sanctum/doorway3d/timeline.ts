import * as THREE from "three";

export interface TimelineSample {
  masterTime: number; // 0..15.0
  stage: "idle" | "pushin" | "katana" | "gears" | "gate" | "reveal";
  katanaY: number;
  katanaZ: number;
  katanaRotX: number;
  katanaRotY: number;
  katanaTiltZ: number;
  slotGlow: number;
  sparkIntensity: number;
  shockwaveT: number;
  steamJetIntensity: number;
  gearAngle: number;
  gearHighlightOrder: number;
  boltRetract: number;
  grooveGlow: number;
  doorSwingRad: number;
  godRayIntensity: number;
  treeReveal: number;
  cameraPos: THREE.Vector3;
  cameraTarget: THREE.Vector3;
  dofFocus: number;
}

export const TIMELINE_DURATION = 15.0;

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function easeOutCubic(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(x: number): number {
  const c = clamp01(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutBack(x: number): number {
  const c = clamp01(x);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

/**
 * Exact 15.0-second deterministic timeline driven by one master clock:
 * - Idle (t === 0): gentle hover & breathing
 * - 0.0-3.5s: Establishing push-in
 * - 3.5-7.0s: Katana entry + seat flash + shockwave
 * - 7.0-11.0s: Katana turns 90° like a key, 32 gears cascade, bolts retract
 * - 11.0-13.0s: Hinged double-leaf gates swing open + god rays flood hall
 * - 13.0-15.0s: Wide heroic hold revealing the Reflected Tree over water
 */
export function evaluateSanctumTimeline(
  masterTime: number,
  ambientTime: number
): TimelineSample {
  const t = THREE.MathUtils.clamp(masterTime, 0, TIMELINE_DURATION);

  let stage: TimelineSample["stage"] = "idle";
  if (t > 0 && t < 3.5) stage = "pushin";
  else if (t >= 3.5 && t < 7.0) stage = "katana";
  else if (t >= 7.0 && t < 11.0) stage = "gears";
  else if (t >= 11.0 && t < 13.0) stage = "gate";
  else if (t >= 13.0) stage = "reveal";

  // 1. Katana: hovers vertically above vault -> pitches forward & plunges (-Z) into central keyhole -> turns 90° like a key
  const hoverOffset = t === 0 ? Math.sin(ambientTime * 1.6) * 0.08 : 0;
  const pitchP = easeInOutCubic((t - 3.5) / 0.85);
  const plungeP = easeOutCubic((t - 4.1) / 1.4);
  const katanaY = THREE.MathUtils.lerp(4.32, 2.55, pitchP) + hoverOffset;
  const katanaZ = THREE.MathUtils.lerp(0.48, 2.15, pitchP) - plungeP * 1.52;
  const katanaRotX = -pitchP * (Math.PI * 0.5);
  const katanaRotY = 0;
  const katanaTiltZ =
    t === 0
      ? Math.sin(ambientTime * 1.1) * 0.03
      : easeInOutCubic((t - 7.0) / 0.8) * (Math.PI * 0.5);

  // 2. Sparks, steam jets & shockwave on seat (~5.5s -> 6.6s) + camera shake
  const sparkWin = clamp01((t - 5.45) / 0.65);
  const sparkIntensity = t >= 5.45 && t <= 6.1 ? 1 - sparkWin : 0;
  const shockwaveT = t >= 5.5 && t <= 6.8 ? (t - 5.5) / 1.3 : 0;
  const slotGlow = t < 5.45 ? 0.55 : 0.55 + 2.2 * clamp01((t - 5.45) / 0.45);
  const steamJetIntensity = t >= 7.2 && t <= 12.6 ? Math.sin(clamp01((t - 7.2) / 5.4) * Math.PI) : 0;

  // 3. Cascading gears (7.2 -> 11.6s), bolts retract (8.0 -> 10.6s)
  const gearSpinP = clamp01((t - 7.2) / 4.2);
  const gearAngle = easeInOutCubic(gearSpinP) * Math.PI * 7.2;
  const gearHighlightOrder = t < 7.2 ? -1 : Math.floor(((t - 7.2) / 3.2) * 6);
  const boltRetract = easeInOutCubic((t - 8.0) / 2.6);
  const grooveGlow = t >= 7.2 && t <= 12.2 ? Math.sin(clamp01((t - 7.2) / 5.0) * Math.PI) * 1.8 : 0;

  // 4. Hinged double-leaf gates swing open (11.0 -> 13.0s) with slight overshoot
  const gateP = clamp01((t - 11.0) / 2.0);
  const doorSwingRad = gateP === 0 ? 0 : easeOutBack(gateP) * (Math.PI * 0.44);
  const godRayIntensity = Math.sin(clamp01((t - 11.1) / 2.6) * Math.PI * 0.85) + clamp01((t - 13.0) / 2.0) * 0.35;

  // 5. Reflected Tree bloom reveal (11.6 -> 14.5s)
  const treeReveal = easeOutCubic((t - 11.6) / 2.6);

  // 6. Camera choreography
  const shakeEnv = t >= 5.5 && t <= 6.05 ? Math.exp(-(t - 5.5) * 8.0) : 0;
  const shakeX = Math.sin(t * 68) * shakeEnv * 0.08;
  const shakeY = Math.cos(t * 59) * shakeEnv * 0.06;

  const camIdle = new THREE.Vector3(0, 2.25, 9.8 + Math.sin(ambientTime * 0.35) * 0.16);
  const camPushEnd = new THREE.Vector3(0, 2.35, 7.2);
  const camKatanaClose = new THREE.Vector3(0.55, 1.85, 4.4);
  const camGearsOrbit = new THREE.Vector3(-0.75, 2.5, 6.8);
  const camGateOpen = new THREE.Vector3(0, 2.55, 8.6);
  const camRevealHold = new THREE.Vector3(0, 2.95, 10.6);

  const targetDoor = new THREE.Vector3(0, 2.52, 0);
  const targetSlot = new THREE.Vector3(0, 2.48, 0.24);
  const targetTree = new THREE.Vector3(0, 2.35, -3.5);

  const cameraPos = camIdle.clone();
  const cameraTarget = targetDoor.clone();
  let dofFocus = 9.4;

  if (t > 0 && t <= 3.5) {
    const k = easeInOutCubic(t / 3.5);
    cameraPos.lerpVectors(camIdle, camPushEnd, k);
    dofFocus = THREE.MathUtils.lerp(9.4, 7.2, k);
  } else if (t > 3.5 && t <= 7.0) {
    const k = easeInOutCubic((t - 3.5) / 3.5);
    cameraPos.lerpVectors(camPushEnd, camKatanaClose, k);
    cameraTarget.lerpVectors(targetDoor, targetSlot, k);
    dofFocus = THREE.MathUtils.lerp(7.2, 4.4, k);
  } else if (t > 7.0 && t <= 11.0) {
    const k = easeInOutCubic((t - 7.0) / 4.0);
    cameraPos.lerpVectors(camKatanaClose, camGearsOrbit, k);
    cameraTarget.lerpVectors(targetSlot, targetDoor, k);
    dofFocus = THREE.MathUtils.lerp(4.4, 6.8, k);
  } else if (t > 11.0 && t <= 13.0) {
    const k = easeInOutCubic((t - 11.0) / 2.0);
    cameraPos.lerpVectors(camGearsOrbit, camGateOpen, k);
    cameraTarget.lerpVectors(targetDoor, targetTree, k * 0.55);
    dofFocus = THREE.MathUtils.lerp(6.8, 9.2, k);
  } else if (t > 13.0) {
    const k = easeOutCubic((t - 13.0) / 2.0);
    cameraPos.lerpVectors(camGateOpen, camRevealHold, k);
    cameraTarget.lerpVectors(targetDoor.clone().lerp(targetTree, 0.55), targetTree, k);
    dofFocus = THREE.MathUtils.lerp(9.2, 13.5, k);
  }

  cameraPos.x += shakeX;
  cameraPos.y += shakeY;

  return {
    masterTime: t,
    stage,
    katanaY,
    katanaZ,
    katanaRotX,
    katanaRotY,
    katanaTiltZ,
    slotGlow,
    sparkIntensity,
    shockwaveT,
    steamJetIntensity,
    gearAngle,
    gearHighlightOrder,
    boltRetract,
    grooveGlow,
    doorSwingRad,
    godRayIntensity,
    treeReveal,
    cameraPos,
    cameraTarget,
    dofFocus,
  };
}
