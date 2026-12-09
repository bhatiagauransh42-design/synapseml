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
 * 32 gears packed inside the circular golden vault behind diagonal iron cross-bars.
 */
const GEAR_SPECS: GearSpec3D[] = [
  // Hero butterfly gears (gold, red, bronze, teal accents)
  makeGear("h_gold_L", "left", -1.08, 2.55, 0.14, 0.44, 0.085, 14, 1, "gold", 1, 0),
  makeGear("h_gold_R", "right", 1.08, 2.55, 0.14, 0.44, 0.085, 14, -1, "gold", 1, Math.PI / 14),
  makeGear("h_red_L", "left", -0.52, 3.05, 0.14, 0.30, 0.08, 10, -1, "red", 2, Math.PI / 10),
  makeGear("h_red_R", "right", 0.52, 3.05, 0.14, 0.30, 0.08, 10, 1, "red", 2, 0),
  makeGear("h_bronze_L", "left", -0.52, 2.02, 0.14, 0.36, 0.085, 12, -1, "bronze", 3, 0),
  makeGear("h_bronze_R", "right", 0.52, 2.02, 0.14, 0.36, 0.085, 12, 1, "bronze", 3, Math.PI / 12),
  makeGear("h_teal_L", "left", -0.98, 3.45, 0.14, 0.25, 0.075, 9, -1, "teal", 0, Math.PI / 9),
  makeGear("h_teal_R", "right", 0.98, 3.45, 0.14, 0.25, 0.075, 9, 1, "teal", 0, 0),
  makeGear("h_gold_bot_L", "left", -0.96, 1.62, 0.14, 0.28, 0.08, 10, -1, "gold", 4, 0),
  makeGear("h_gold_bot_R", "right", 0.96, 1.62, 0.14, 0.28, 0.08, 10, 1, "gold", 4, Math.PI / 10),

  // 22 supporting brass/bronze gears filling the circular vault recess
  makeGear("s_01", "left", -0.35, 3.62, 0.11, 0.21, 0.06, 8, 1, "bronze", 2),
  makeGear("s_02", "right", 0.35, 3.62, 0.11, 0.21, 0.06, 8, -1, "bronze", 2),
  makeGear("s_03", "left", -1.42, 2.95, 0.11, 0.22, 0.06, 9, -1, "gold", 3),
  makeGear("s_04", "right", 1.42, 2.95, 0.11, 0.22, 0.06, 9, 1, "gold", 3),
  makeGear("s_05", "left", -1.48, 2.12, 0.11, 0.20, 0.055, 8, -1, "bronze", 2),
  makeGear("s_06", "right", 1.48, 2.12, 0.11, 0.20, 0.055, 8, 1, "bronze", 2),
  makeGear("s_07", "left", -0.36, 1.45, 0.11, 0.22, 0.06, 9, 1, "gold", 3),
  makeGear("s_08", "right", 0.36, 1.45, 0.11, 0.22, 0.06, 9, -1, "gold", 3),
  makeGear("s_09", "left", -0.78, 2.55, 0.18, 0.18, 0.05, 7, -1, "bronze", 4),
  makeGear("s_10", "right", 0.78, 2.55, 0.18, 0.18, 0.05, 7, 1, "bronze", 4),
  makeGear("s_11", "left", -1.32, 3.38, 0.10, 0.17, 0.05, 8, 1, "bronze", 4),
  makeGear("s_12", "right", 1.32, 3.38, 0.10, 0.17, 0.05, 8, -1, "bronze", 4),
  makeGear("s_13", "left", -1.32, 1.72, 0.10, 0.17, 0.05, 8, 1, "gold", 4),
  makeGear("s_14", "right", 1.32, 1.72, 0.10, 0.17, 0.05, 8, -1, "gold", 4),
  makeGear("s_15", "left", -0.68, 3.72, 0.10, 0.15, 0.05, 7, -1, "gold", 3),
  makeGear("s_16", "right", 0.68, 3.72, 0.10, 0.15, 0.05, 7, 1, "gold", 3),
  makeGear("s_17", "left", -0.68, 1.38, 0.10, 0.15, 0.05, 7, -1, "gold", 5),
  makeGear("s_18", "right", 0.68, 1.38, 0.10, 0.15, 0.05, 7, 1, "gold", 5),
  makeGear("s_19", "left", -1.56, 2.55, 0.12, 0.16, 0.05, 7, 1, "bronze", 2),
  makeGear("s_20", "right", 1.56, 2.55, 0.12, 0.16, 0.05, 7, -1, "bronze", 2),
  makeGear("s_21", "left", -0.24, 2.55, 0.10, 0.14, 0.05, 7, -1, "bronze", 3),
  makeGear("s_22", "right", 0.24, 2.55, 0.10, 0.14, 0.05, 7, 1, "bronze", 3),
];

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
    const pts: [number, number][] = [
      [Math.cos(aBase) * rootR, Math.sin(aBase) * rootR],
      [Math.cos(aBase + step * 0.14) * pitchR, Math.sin(aBase + step * 0.14) * pitchR],
      [Math.cos(aBase + step * 0.26) * tipR, Math.sin(aBase + step * 0.26) * tipR],
      [Math.cos(aBase + step * 0.46) * tipR, Math.sin(aBase + step * 0.46) * tipR],
      [Math.cos(aBase + step * 0.58) * pitchR, Math.sin(aBase + step * 0.58) * pitchR],
      [Math.cos(aBase + step * 0.78) * rootR, Math.sin(aBase + step * 0.78) * rootR],
    ];
    pts.forEach(([px, py], idx) => {
      if (i === 0 && idx === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    });
  }
  shape.closePath();

  const axle = new THREE.Path();
  axle.absarc(0, 0, radius * 0.21, 0, Math.PI * 2, true);
  shape.holes.push(axle);

  for (let s = 0; s < 5; s++) {
    const ang = (s * Math.PI * 2) / 5;
    const hole = new THREE.Path();
    hole.absarc(Math.cos(ang) * radius * 0.52, Math.sin(ang) * radius * 0.52, radius * 0.13, 0, Math.PI * 2, true);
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

/** Build a semicircular outer vault ring arc (left or right half) */
function buildVaultRingHalf(side: "left" | "right", registry: DisposableRegistry): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const outerR = 2.02;
  const innerR = 1.68;
  const aStart = side === "left" ? Math.PI * 0.5 : -Math.PI * 0.5;
  const aEnd = side === "left" ? Math.PI * 1.5 : Math.PI * 0.5;

  shape.absarc(0, 0, outerR, aStart, aEnd, false);
  shape.absarc(0, 0, innerR, aEnd, aStart, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.025,
    bevelThickness: 0.025,
  });
  registry.geometries.push(geo);
  return geo;
}

/** Build a semicircular medallion with a true keyhole silhouette cutout */
function buildKeyholeMedallionHalf(side: "left" | "right", registry: DisposableRegistry): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const r = 0.46;
  const aStart = side === "left" ? Math.PI * 0.5 : -Math.PI * 0.5;
  const aEnd = side === "left" ? Math.PI * 1.5 : Math.PI * 0.5;
  shape.absarc(0, 0, r, aStart, aEnd, false);

  // Carve inner half of the keyhole silhouette
  if (side === "left") {
    shape.lineTo(0, -0.22);
    shape.lineTo(-0.11, -0.22);
    shape.lineTo(-0.055, -0.02);
    shape.absarc(0, 0.07, 0.095, -Math.PI * 0.65, Math.PI * 0.5, true);
  } else {
    shape.lineTo(0, 0.165);
    shape.absarc(0, 0.07, 0.095, Math.PI * 0.5, -Math.PI * 0.35, true);
    shape.lineTo(0.11, -0.22);
    shape.lineTo(0, -0.22);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  registry.geometries.push(geo);
  return geo;
}

export function buildDoorsAndGears(
  mats: SanctumMaterialLibrary,
  registry: DisposableRegistry
): DoorsAndGearsHandles {
  const root = new THREE.Group();

  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-2.15, 0, 0);
  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(2.15, 0, 0);
  root.add(leftDoorPivot, rightDoorPivot);

  const doorPanelGeo = new THREE.BoxGeometry(2.15, 4.38, 0.22);
  const frameVGeo = new THREE.BoxGeometry(0.14, 4.38, 0.26);
  const frameHGeo = new THREE.BoxGeometry(2.15, 0.16, 0.26);
  const crossArmGeo = new THREE.BoxGeometry(1.55, 0.12, 0.11);
  const studGeo = new THREE.SphereGeometry(0.038, 10, 8);
  const plateGeo = new THREE.BoxGeometry(0.52, 0.52, 0.05);
  const pinGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.16, 10);
  const boltGeo = new THREE.BoxGeometry(1.25, 0.16, 0.14);
  const lockCylGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.55, 16);
  const seamGlowGeo = new THREE.BoxGeometry(0.05, 3.85, 0.08);

  registry.geometries.push(
    doorPanelGeo,
    frameVGeo,
    frameHGeo,
    crossArmGeo,
    studGeo,
    plateGeo,
    pinGeo,
    boltGeo,
    lockCylGeo,
    seamGlowGeo
  );

  const lockingBolts: LockingBolt[] = [];
  const grooveMats: THREE.MeshStandardMaterial[] = [];

  for (const side of ["left", "right"] as const) {
    const pivot = side === "left" ? leftDoorPivot : rightDoorPivot;
    const cx = side === "left" ? 1.075 : -1.075;
    const seamX = side === "left" ? 2.15 : -2.15;
    const sign = side === "left" ? -1 : 1;

    // Backing door leaf (dark carved timber/bronze vault backing)
    const panel = new THREE.Mesh(doorPanelGeo, mats.hinokiWood);
    panel.position.set(cx, 2.55, -0.02);
    panel.castShadow = true;
    panel.receiveShadow = true;
    pivot.add(panel);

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

    // Gold kazari-kanagu corner fittings
    for (const py of [0.76, 4.34]) {
      const plate = new THREE.Mesh(plateGeo, mats.karakusaGold);
      plate.position.set(cx + sign * 0.65, py, 0.10);
      pivot.add(plate);
    }

    // Outer circular golden vault ring half + rivets
    const ringHalfGeo = buildVaultRingHalf(side, registry);
    const ringHalf = new THREE.Mesh(ringHalfGeo, mats.agedGold);
    ringHalf.position.set(seamX, 2.55, 0.06);
    ringHalf.castShadow = true;
    pivot.add(ringHalf);

    const a0 = side === "left" ? Math.PI * 0.55 : -Math.PI * 0.45;
    for (let r = 0; r < 6; r++) {
      const ang = a0 + (r / 5) * Math.PI * 0.9;
      const rivet = new THREE.Mesh(studGeo, mats.ironStud);
      rivet.position.set(seamX + Math.cos(ang) * 1.85, 2.55 + Math.sin(ang) * 1.85, 0.31);
      pivot.add(rivet);
    }

    // 8 radial golden-bronze wheel spokes across the circular vault face (matching TARGET)
    const spokeAngles =
      side === "left"
        ? [Math.PI * 0.625, Math.PI * 0.875, Math.PI * 1.125, Math.PI * 1.375]
        : [-Math.PI * 0.375, -Math.PI * 0.125, Math.PI * 0.125, Math.PI * 0.375];
    for (const ang of spokeAngles) {
      const spoke = new THREE.Mesh(crossArmGeo, mats.agedGold);
      spoke.position.set(
        seamX + Math.cos(ang) * 1.08,
        2.55 + Math.sin(ang) * 1.08,
        0.24
      );
      spoke.rotation.z = ang;
      spoke.castShadow = true;
      pivot.add(spoke);
    }

    // Central circular keyhole medallion half
    const keyHalfGeo = buildKeyholeMedallionHalf(side, registry);
    const keyHalf = new THREE.Mesh(keyHalfGeo, mats.karakusaGold);
    keyHalf.position.set(seamX, 2.55, 0.22);
    keyHalf.castShadow = true;
    pivot.add(keyHalf);

    // Top, bottom & outer heavy bronze locking cylinders
    const topCyl = new THREE.Mesh(lockCylGeo, mats.gearBronze);
    topCyl.position.set(seamX + (side === "left" ? -0.08 : 0.08), 4.18, 0.22);
    pivot.add(topCyl);

    const botCyl = new THREE.Mesh(lockCylGeo, mats.gearBronze);
    botCyl.position.set(seamX + (side === "left" ? -0.08 : 0.08), 0.92, 0.22);
    pivot.add(botCyl);

    // Glowing golden backlit seam light inside the circular vault
    const gMat = new THREE.MeshStandardMaterial({
      color: "#7a4408",
      emissive: "#ffae38",
      emissiveIntensity: 0.08,
      roughness: 0.3,
    });
    registry.materials.push(gMat);
    grooveMats.push(gMat);

    const seamGlow = new THREE.Mesh(seamGlowGeo, gMat);
    seamGlow.position.set(seamX + (side === "left" ? -0.03 : 0.03), 2.55, 0.09);
    pivot.add(seamGlow);

    // Heavy horizontal iron locking bolts sliding outward on unlock (like ref_f5)
    for (const by of [1.45, 2.55, 3.65]) {
      const boltRestX = seamX + (side === "left" ? -0.85 : 0.85);
      const bolt = new THREE.Mesh(boltGeo, mats.ironStud);
      bolt.position.set(boltRestX, by, 0.19);
      bolt.castShadow = true;
      pivot.add(bolt);
      lockingBolts.push({
        mesh: bolt,
        side,
        restX: boltRestX,
        retractDx: side === "left" ? -0.85 : 0.85,
      });
    }
  }

  // Red glowing keyhole core behind the central keyhole medallion (matching TARGET)
  const slotChannelMat = mats.redSlotGlow;
  const keyCoreGeo = new THREE.BoxGeometry(0.16, 0.44, 0.08);
  registry.geometries.push(keyCoreGeo);
  const keyCore = new THREE.Mesh(keyCoreGeo, slotChannelMat);
  keyCore.position.set(2.15, 2.52, 0.14);
  leftDoorPivot.add(keyCore);

  // Semicircular golden perimeter halo halves attached to each door leaf
  const haloHalfGeo = new THREE.TorusGeometry(2.03, 0.032, 10, 48, Math.PI);
  registry.geometries.push(haloHalfGeo);
  const haloMat = new THREE.MeshBasicMaterial({
    color: "#ffcf70",
    transparent: true,
    opacity: 0.72,
  });
  registry.materials.push(haloMat);

  const leftHalo = new THREE.Mesh(haloHalfGeo, haloMat);
  leftHalo.rotation.z = Math.PI * 0.5;
  leftHalo.position.set(2.15, 2.55, 0.03);
  leftDoorPivot.add(leftHalo);

  const rightHalo = new THREE.Mesh(haloHalfGeo, haloMat);
  rightHalo.rotation.z = -Math.PI * 0.5;
  rightHalo.position.set(-2.15, 2.55, 0.03);
  rightDoorPivot.add(rightHalo);

  const slotPointLight = new THREE.PointLight("#ff7b3b", 1.1, 6.5, 1.7);
  slotPointLight.position.set(0, 2.55, 0.58);
  root.add(slotPointLight);

  // Concentric rotating brass rings inside vault
  const concentricRings: THREE.Mesh[] = [];
  for (const rInner of [0.76, 1.32]) {
    const rGeo = new THREE.RingGeometry(rInner, rInner + 0.06, 48, 1, 0, Math.PI);
    registry.geometries.push(rGeo);
    const leftArc = new THREE.Mesh(rGeo, mats.karakusaGold);
    leftArc.rotation.z = Math.PI / 2;
    leftArc.position.set(2.15, 2.55, 0.13);
    leftDoorPivot.add(leftArc);
    concentricRings.push(leftArc);

    const rightArc = new THREE.Mesh(rGeo, mats.karakusaGold);
    rightArc.rotation.z = -Math.PI / 2;
    rightArc.position.set(-2.15, 2.55, 0.13);
    rightDoorPivot.add(rightArc);
    concentricRings.push(rightArc);
  }

  // 32 involute gears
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

    gears.push({ spec, group: gGroup, trailRing, material: gearMat });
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
