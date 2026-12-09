import * as THREE from "three";
import type { SanctumMaterialLibrary } from "../materials";
import type { DisposableRegistry } from "../types";

export interface GearSpec3D {
  id: string;
  side: "left" | "right";
  x: number;
  y: number;
  z: number;
  radius: number;
  thickness: number;
  teeth: number;
  /** Angular velocity multiplier = ±(14 / teeth) for true meshed gear ratios */
  ratio: number;
  phaseOffset: number;
  kind: "gold" | "red" | "bronze" | "teal";
  order: number;
}

export interface GearInstance {
  spec: GearSpec3D;
  group: THREE.Group;
  trailRing: THREE.Mesh;
  material: THREE.MeshPhysicalMaterial;
}

export interface LockingBolt {
  mesh: THREE.Mesh;
  side: "left" | "right";
  restX: number;
  retractDx: number;
}

export interface DoorsAndGearsHandles {
  root: THREE.Group;
  leftDoorPivot: THREE.Group;
  rightDoorPivot: THREE.Group;
  gears: GearInstance[];
  concentricRings: THREE.Mesh[];
  lockingBolts: LockingBolt[];
  grooveMats: THREE.MeshStandardMaterial[];
  slotChannelMat: THREE.MeshStandardMaterial;
  slotPointLight: THREE.PointLight;
}

function makeGear(
  id: string,
  side: "left" | "right",
  x: number,
  y: number,
  z: number,
  radius: number,
  thickness: number,
  teeth: number,
  dir: 1 | -1,
  kind: GearSpec3D["kind"],
  order: number,
  phaseOffset = 0
): GearSpec3D {
  return {
    id,
    side,
    x,
    y,
    z,
    radius,
    thickness,
    teeth,
    ratio: dir * (14 / teeth),
    phaseOffset,
    kind,
    order,
  };
}

/**
 * 10 hero butterfly gears + 22 supporting planetary/chain gears (32 total)
 * with exact inverse-tooth-count angular velocities & alternating directions.
 */
const GEAR_SPECS: GearSpec3D[] = [
  // --- 10 HERO GEARS (Symmetric Butterfly Layout) ---
  makeGear("h_gold_L", "left", -1.16, 2.48, 0.18, 0.44, 0.085, 14, 1, "gold", 1, 0),
  makeGear("h_gold_R", "right", 1.16, 2.48, 0.18, 0.44, 0.085, 14, -1, "gold", 1, Math.PI / 14),

  makeGear("h_red_L", "left", -0.49, 2.82, 0.18, 0.31, 0.08, 10, -1, "red", 2, Math.PI / 10),
  makeGear("h_red_R", "right", 0.49, 2.82, 0.18, 0.31, 0.08, 10, 1, "red", 2, 0),

  makeGear("h_bronze_L", "left", -0.46, 2.06, 0.18, 0.37, 0.085, 12, -1, "bronze", 3, 0),
  makeGear("h_bronze_R", "right", 0.46, 2.06, 0.18, 0.37, 0.085, 12, 1, "bronze", 3, Math.PI / 12),

  makeGear("h_teal_L", "left", -1.68, 3.08, 0.18, 0.25, 0.075, 9, -1, "teal", 0, Math.PI / 9),
  makeGear("h_teal_R", "right", 1.68, 3.08, 0.18, 0.25, 0.075, 9, 1, "teal", 0, 0),

  makeGear("h_gold_bot_L", "left", -1.64, 1.84, 0.18, 0.28, 0.08, 10, -1, "gold", 4, 0),
  makeGear("h_gold_bot_R", "right", 1.64, 1.84, 0.18, 0.28, 0.08, 10, 1, "gold", 4, Math.PI / 10),

  // --- 22 SUPPORTING GEARS (Planetary, Lintel & Threshold Trains) ---
  makeGear("s_01", "left", -0.82, 3.35, 0.15, 0.21, 0.06, 8, 1, "bronze", 2),
  makeGear("s_02", "right", 0.82, 3.35, 0.15, 0.21, 0.06, 8, -1, "bronze", 2, Math.PI / 8),
  makeGear("s_03", "left", -1.25, 3.58, 0.14, 0.24, 0.06, 9, -1, "gold", 3),
  makeGear("s_04", "right", 1.25, 3.58, 0.14, 0.24, 0.06, 9, 1, "gold", 3),
  makeGear("s_05", "left", -1.78, 2.48, 0.15, 0.20, 0.055, 8, -1, "bronze", 2),
  makeGear("s_06", "right", 1.78, 2.48, 0.15, 0.20, 0.055, 8, 1, "bronze", 2),
  makeGear("s_07", "left", -0.88, 1.55, 0.15, 0.23, 0.06, 9, 1, "gold", 3),
  makeGear("s_08", "right", 0.88, 1.55, 0.15, 0.23, 0.06, 9, -1, "gold", 3),
  makeGear("s_09", "left", -0.40, 1.38, 0.14, 0.18, 0.055, 7, -1, "bronze", 4),
  makeGear("s_10", "right", 0.40, 1.38, 0.14, 0.18, 0.055, 7, 1, "bronze", 4),
  makeGear("s_11", "left", -1.32, 1.25, 0.14, 0.22, 0.06, 8, 1, "bronze", 4),
  makeGear("s_12", "right", 1.32, 1.25, 0.14, 0.22, 0.06, 8, -1, "bronze", 4),
  makeGear("s_13", "left", -1.76, 3.72, 0.14, 0.19, 0.05, 8, 1, "gold", 4),
  makeGear("s_14", "right", 1.76, 3.72, 0.14, 0.19, 0.05, 8, -1, "gold", 4),
  makeGear("s_15", "left", -0.46, 3.68, 0.14, 0.17, 0.05, 7, -1, "gold", 3),
  makeGear("s_16", "right", 0.46, 3.68, 0.14, 0.17, 0.05, 7, 1, "gold", 3),
  makeGear("s_17", "left", -1.76, 1.18, 0.14, 0.18, 0.055, 8, -1, "gold", 5),
  makeGear("s_18", "right", 1.76, 1.18, 0.14, 0.18, 0.055, 8, 1, "gold", 5),
  makeGear("s_19", "left", -0.95, 2.98, 0.22, 0.15, 0.05, 7, 1, "bronze", 2),
  makeGear("s_20", "right", 0.95, 2.98, 0.22, 0.15, 0.05, 7, -1, "bronze", 2),
  makeGear("s_21", "left", -0.96, 1.98, 0.22, 0.15, 0.05, 7, -1, "bronze", 3),
  makeGear("s_22", "right", 0.96, 1.98, 0.22, 0.15, 0.05, 7, 1, "bronze", 3),
];

/**
 * Builds an involute-style toothed gear geometry with center bore and spoke cutouts.
 */
function buildInvoluteGearGeometry(
  radius: number,
  thickness: number,
  teeth: number,
  registry: DisposableRegistry
): THREE.ExtrudeGeometry {
  const rootR = radius * 0.84;
  const pitchR = radius * 0.96;
  const tipR = radius * 1.07;
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const aBase = i * step;
    const a0 = aBase;
    const a1 = aBase + step * 0.14;
    const a2 = aBase + step * 0.26;
    const a3 = aBase + step * 0.46;
    const a4 = aBase + step * 0.58;
    const a5 = aBase + step * 0.78;

    const pts: [number, number][] = [
      [Math.cos(a0) * rootR, Math.sin(a0) * rootR],
      [Math.cos(a1) * pitchR, Math.sin(a1) * pitchR],
      [Math.cos(a2) * tipR, Math.sin(a2) * tipR],
      [Math.cos(a3) * tipR, Math.sin(a3) * tipR],
      [Math.cos(a4) * pitchR, Math.sin(a4) * pitchR],
      [Math.cos(a5) * rootR, Math.sin(a5) * rootR],
    ];
    pts.forEach(([px, py], idx) => {
      if (i === 0 && idx === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    });
  }
  shape.closePath();

  // Center axle hole + 4 decorative spoke cutouts
  const axle = new THREE.Path();
  axle.absarc(0, 0, radius * 0.21, 0, Math.PI * 2, true);
  shape.holes.push(axle);

  for (let s = 0; s < 4; s++) {
    const ang = (s * Math.PI) / 2;
    const hole = new THREE.Path();
    hole.absarc(Math.cos(ang) * radius * 0.51, Math.sin(ang) * radius * 0.51, radius * 0.135, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.01,
    bevelThickness: 0.01,
  });
  geo.center();
  registry.geometries.push(geo);
  return geo;
}

export function buildDoorsAndGears(
  mats: SanctumMaterialLibrary,
  registry: DisposableRegistry
): DoorsAndGearsHandles {
  const root = new THREE.Group();

  // Outer hinge pivots at x = -2.15 and x = +2.15 so doors physically swing open
  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-2.15, 0, 0);
  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(2.15, 0, 0);
  root.add(leftDoorPivot, rightDoorPivot);

  const doorPanelGeo = new THREE.BoxGeometry(2.15, 4.38, 0.22);
  const frameVGeo = new THREE.BoxGeometry(0.14, 4.38, 0.26);
  const frameHGeo = new THREE.BoxGeometry(2.15, 0.16, 0.26);
  const crossBeamGeo = new THREE.BoxGeometry(2.05, 0.14, 0.25);
  const studGeo = new THREE.SphereGeometry(0.036, 10, 8);
  const plateGeo = new THREE.BoxGeometry(0.46, 0.46, 0.04);
  const slotFrameGeo = new THREE.BoxGeometry(0.30, 1.38, 0.14);
  const slotChannelGeo = new THREE.BoxGeometry(0.085, 1.18, 0.16);
  const pinGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.15, 10);
  const boltGeo = new THREE.BoxGeometry(0.65, 0.11, 0.11);
  const grooveGeo = new THREE.BoxGeometry(1.72, 0.028, 0.03);

  registry.geometries.push(
    doorPanelGeo,
    frameVGeo,
    frameHGeo,
    crossBeamGeo,
    studGeo,
    plateGeo,
    slotFrameGeo,
    slotChannelGeo,
    pinGeo,
    boltGeo,
    grooveGeo
  );

  const lockingBolts: LockingBolt[] = [];
  const grooveMats: THREE.MeshStandardMaterial[] = [];

  for (const side of ["left", "right"] as const) {
    const pivot = side === "left" ? leftDoorPivot : rightDoorPivot;
    // Local center of each leaf relative to outer hinge (±2.15)
    const cx = side === "left" ? 1.075 : -1.075;
    const sign = side === "left" ? -1 : 1;

    const panel = new THREE.Mesh(doorPanelGeo, mats.hinokiWood);
    panel.position.set(cx, 2.55, 0);
    panel.castShadow = true;
    panel.receiveShadow = true;
    pivot.add(panel);

    // Black lacquer trim rails & gilded horizontal crossbeams
    for (const fx of [cx - 1.0, cx + 1.0]) {
      const fv = new THREE.Mesh(frameVGeo, mats.blackLacquer);
      fv.position.set(fx, 2.55, 0);
      pivot.add(fv);
    }
    for (const fy of [0.44, 4.66]) {
      const fh = new THREE.Mesh(frameHGeo, mats.blackLacquer);
      fh.position.set(cx, fy, 0);
      pivot.add(fh);
    }
    for (const by of [1.1, 3.92]) {
      const cb = new THREE.Mesh(crossBeamGeo, mats.agedGold);
      cb.position.set(cx, by, 0.02);
      pivot.add(cb);
    }

    // Gold kazari-kanagu corner plates & black-iron studs
    for (const py of [0.78, 4.28]) {
      const plate = new THREE.Mesh(plateGeo, mats.karakusaGold);
      plate.position.set(cx + sign * 0.62, py, 0.12);
      pivot.add(plate);
    }
    for (const sy of [0.68, 1.38, 3.68, 4.42]) {
      for (let i = -2; i <= 2; i++) {
        const stud = new THREE.Mesh(studGeo, mats.ironStud);
        stud.position.set(cx + i * 0.42, sy, 0.12);
        pivot.add(stud);
      }
    }

    // Carved glowing amber grooves + heavy sliding locking bolts
    for (const by of [1.52, 3.44]) {
      const gMat = new THREE.MeshStandardMaterial({
        color: "#6b3d10",
        emissive: "#ffb347",
        emissiveIntensity: 0.05,
        roughness: 0.35,
      });
      registry.materials.push(gMat);
      grooveMats.push(gMat);

      const groove = new THREE.Mesh(grooveGeo, gMat);
      groove.position.set(cx, by, 0.115);
      pivot.add(groove);

      const boltRestX = side === "left" ? 1.82 : -1.82;
      const bolt = new THREE.Mesh(boltGeo, mats.ironStud);
      bolt.position.set(boltRestX, by, 0.24);
      bolt.castShadow = true;
      pivot.add(bolt);
      lockingBolts.push({
        mesh: bolt,
        side,
        restX: boltRestX,
        retractDx: side === "left" ? -0.68 : 0.68,
      });
    }
  }

  // Central Katana receptacle mounted on inner edge of left leaf (local x = +2.15)
  const slotFrame = new THREE.Mesh(slotFrameGeo, mats.agedGold);
  slotFrame.position.set(2.15, 2.48, 0.15);
  leftDoorPivot.add(slotFrame);

  const slotChannelMat = mats.redSlotGlow;
  const slotChannel = new THREE.Mesh(slotChannelGeo, slotChannelMat);
  slotChannel.position.set(2.15, 2.48, 0.16);
  leftDoorPivot.add(slotChannel);

  const slotPointLight = new THREE.PointLight("#ff2d26", 0.5, 5.5, 1.8);
  slotPointLight.position.set(0, 2.48, 0.52);
  root.add(slotPointLight);

  // Concentric rotating vault rings + samurai Kamon crest around the keyhole
  const concentricRings: THREE.Mesh[] = [];
  for (const [rInner, rOuter, zOff] of [
    [0.64, 0.72, 0.14],
    [1.18, 1.25, 0.135],
    [1.56, 1.62, 0.13],
  ] as const) {
    const rGeo = new THREE.RingGeometry(rInner, rOuter, 48, 1, 0, Math.PI);
    registry.geometries.push(rGeo);
    const leftArc = new THREE.Mesh(rGeo, mats.karakusaGold);
    leftArc.rotation.z = Math.PI / 2;
    leftArc.position.set(2.15, 2.48, zOff);
    leftDoorPivot.add(leftArc);
    concentricRings.push(leftArc);

    const rightArc = new THREE.Mesh(rGeo, mats.karakusaGold);
    rightArc.rotation.z = -Math.PI / 2;
    rightArc.position.set(-2.15, 2.48, zOff);
    rightDoorPivot.add(rightArc);
    concentricRings.push(rightArc);
  }

  // Build 32 3D involute gears mounted on the hinged door leaves
  const gears: GearInstance[] = [];
  for (const spec of GEAR_SPECS) {
    const baseMat =
      spec.kind === "gold"
        ? mats.gearGold
        : spec.kind === "red"
        ? mats.gearRed
        : spec.kind === "bronze"
        ? mats.gearBronze
        : mats.gearTeal;
    const gearMat = baseMat.clone();
    registry.materials.push(gearMat);

    const gGroup = new THREE.Group();
    const localX = spec.side === "left" ? spec.x + 2.15 : spec.x - 2.15;
    gGroup.position.set(localX, spec.y, spec.z);
    gGroup.rotation.z = spec.phaseOffset;

    const gearGeo = buildInvoluteGearGeometry(spec.radius, spec.thickness, spec.teeth, registry);
    const gearMesh = new THREE.Mesh(gearGeo, gearMat);
    gearMesh.castShadow = true;
    gearMesh.receiveShadow = true;
    gGroup.add(gearMesh);

    const pin = new THREE.Mesh(pinGeo, mats.ironStud);
    pin.rotation.x = Math.PI / 2;
    gGroup.add(pin);

    const ringGeo = new THREE.RingGeometry(spec.radius * 0.24, spec.radius * 0.34, 24);
    registry.geometries.push(ringGeo);
    const ring = new THREE.Mesh(ringGeo, mats.agedGold);
    ring.position.z = spec.thickness * 0.52;
    gGroup.add(ring);

    const trailGeo = new THREE.TorusGeometry(spec.radius * 0.96, 0.012, 8, 32);
    registry.geometries.push(trailGeo);
    const trailMat = new THREE.MeshBasicMaterial({
      color: gearMat.emissive.clone(),
      transparent: true,
      opacity: 0.0,
    });
    registry.materials.push(trailMat);
    const trailRing = new THREE.Mesh(trailGeo, trailMat);
    trailRing.position.z = spec.thickness * 0.52;
    gGroup.add(trailRing);

    const parentPivot = spec.side === "left" ? leftDoorPivot : rightDoorPivot;
    parentPivot.add(gGroup);

    gears.push({
      spec,
      group: gGroup,
      trailRing,
      material: gearMat,
    });
  }

  return {
    root,
    leftDoorPivot,
    rightDoorPivot,
    gears,
    concentricRings,
    lockingBolts,
    grooveMats,
    slotChannelMat,
    slotPointLight,
  };
}
