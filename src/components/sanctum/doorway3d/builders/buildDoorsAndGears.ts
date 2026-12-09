import * as THREE from "three";
import type { SanctumMaterialLibrary } from "../materials";
import type { DisposableRegistry } from "../types";

export interface GearSpec3D {
  id: string;
  side: "left" | "right";
  x: number;
  y: number;
  radius: number;
  teeth: number;
  ratio: number;
  kind: "gold" | "red" | "bronze" | "teal";
  order: number;
}

export interface GearInstance {
  spec: GearSpec3D;
  group: THREE.Group;
  trailRing: THREE.Mesh;
  material: THREE.MeshPhysicalMaterial;
}

export interface DoorsAndGearsHandles {
  root: THREE.Group;
  leftDoorGroup: THREE.Group;
  rightDoorGroup: THREE.Group;
  gears: GearInstance[];
  slotChannelMat: THREE.MeshStandardMaterial;
  slotPointLight: THREE.PointLight;
}

/**
 * Symmetric butterfly layout matching the 2D SVG blueprint:
 * 2 large gold (middle), 2 red (inner top), 2 bronze (inner bottom),
 * 2 small teal (top outer), 2 small gold (bottom outer).
 */
const GEAR_SPECS: GearSpec3D[] = [
  // Middle Large Gold
  { id: "g1", side: "left", x: -1.18, y: 2.45, radius: 0.44, teeth: 14, ratio: 1.0, kind: "gold", order: 1 },
  { id: "g4", side: "right", x: 1.18, y: 2.45, radius: 0.44, teeth: 14, ratio: -1.0, kind: "gold", order: 1 },
  // Inner Top Red
  { id: "g2", side: "left", x: -0.48, y: 2.75, radius: 0.31, teeth: 10, ratio: -1.4, kind: "red", order: 2 },
  { id: "g5", side: "right", x: 0.48, y: 2.75, radius: 0.31, teeth: 10, ratio: 1.4, kind: "red", order: 2 },
  // Inner Bottom Bronze
  { id: "g3", side: "left", x: -0.44, y: 2.02, radius: 0.37, teeth: 12, ratio: -1.16, kind: "bronze", order: 3 },
  { id: "g6", side: "right", x: 0.44, y: 2.02, radius: 0.37, teeth: 12, ratio: 1.16, kind: "bronze", order: 3 },
  // Top Outer Teal
  { id: "g7", side: "left", x: -1.68, y: 3.06, radius: 0.25, teeth: 9, ratio: -1.7, kind: "teal", order: 0 },
  { id: "g8", side: "right", x: 1.68, y: 3.06, radius: 0.25, teeth: 9, ratio: 1.7, kind: "teal", order: 0 },
  // Bottom Outer Gold
  { id: "g9", side: "left", x: -1.64, y: 1.82, radius: 0.28, teeth: 10, ratio: -1.5, kind: "gold", order: 4 },
  { id: "g10", side: "right", x: 1.64, y: 1.82, radius: 0.28, teeth: 10, ratio: 1.5, kind: "gold", order: 4 },
];

function buildGearGeometry(
  radius: number,
  teeth: number,
  registry: DisposableRegistry
): THREE.ExtrudeGeometry {
  const outerR = radius * 1.06;
  const innerR = radius * 0.85;
  const shape = new THREE.Shape();

  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2;
    const a1 = ((i + 0.5) / (teeth * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x0 = Math.cos(a0) * r;
    const y0 = Math.sin(a0) * r;
    const x1 = Math.cos(a1) * r;
    const y1 = Math.sin(a1) * r;
    if (i === 0) shape.moveTo(x0, y0);
    else shape.lineTo(x0, y0);
    shape.lineTo(x1, y1);
  }
  shape.closePath();

  // Center axle hole + 4 decorative spoke cutouts
  const axle = new THREE.Path();
  axle.absarc(0, 0, radius * 0.22, 0, Math.PI * 2, true);
  shape.holes.push(axle);

  for (let s = 0; s < 4; s++) {
    const ang = (s * Math.PI) / 2;
    const hx = Math.cos(ang) * radius * 0.52;
    const hy = Math.sin(ang) * radius * 0.52;
    const hole = new THREE.Path();
    hole.absarc(hx, hy, radius * 0.14, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.012,
    bevelThickness: 0.012,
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
  const leftDoorGroup = new THREE.Group();
  const rightDoorGroup = new THREE.Group();
  root.add(leftDoorGroup, rightDoorGroup);

  const doorPanelGeo = new THREE.BoxGeometry(2.15, 4.35, 0.22);
  const frameVGeo = new THREE.BoxGeometry(0.14, 4.35, 0.26);
  const frameHGeo = new THREE.BoxGeometry(2.15, 0.16, 0.26);
  const studGeo = new THREE.SphereGeometry(0.036, 10, 8);
  const plateGeo = new THREE.BoxGeometry(0.45, 0.45, 0.04);
  const slotFrameGeo = new THREE.BoxGeometry(0.28, 1.35, 0.12);
  const slotChannelGeo = new THREE.BoxGeometry(0.08, 1.15, 0.14);
  const pinGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.15, 10);

  registry.geometries.push(
    doorPanelGeo,
    frameVGeo,
    frameHGeo,
    studGeo,
    plateGeo,
    slotFrameGeo,
    slotChannelGeo,
    pinGeo
  );

  for (const side of ["left", "right"] as const) {
    const grp = side === "left" ? leftDoorGroup : rightDoorGroup;
    const sign = side === "left" ? -1 : 1;
    const cx = sign * 1.075;

    const panel = new THREE.Mesh(doorPanelGeo, mats.hinokiWood);
    panel.position.set(cx, 2.55, 0);
    panel.castShadow = true;
    panel.receiveShadow = true;
    grp.add(panel);

    // Black lacquer trim rails
    for (const fx of [cx - 1.0, cx + 1.0]) {
      const fv = new THREE.Mesh(frameVGeo, mats.blackLacquer);
      fv.position.set(fx, 2.55, 0);
      grp.add(fv);
    }
    for (const fy of [0.45, 4.62]) {
      const fh = new THREE.Mesh(frameHGeo, mats.blackLacquer);
      fh.position.set(cx, fy, 0);
      grp.add(fh);
    }

    // Gold kazari-kanagu plates & black-iron studs
    for (const py of [0.85, 4.22]) {
      const plate = new THREE.Mesh(plateGeo, mats.karakusaGold);
      plate.position.set(cx + sign * 0.58, py, 0.12);
      grp.add(plate);
    }
    for (const sy of [0.7, 1.4, 3.65, 4.4]) {
      for (let i = -2; i <= 2; i++) {
        const stud = new THREE.Mesh(studGeo, mats.ironStud);
        stud.position.set(cx + i * 0.42, sy, 0.12);
        grp.add(stud);
      }
    }
  }

  // Central Katana receptacle split cleanly across the seam
  const slotFrame = new THREE.Mesh(slotFrameGeo, mats.agedGold);
  slotFrame.position.set(0, 2.45, 0.15);
  leftDoorGroup.add(slotFrame);

  const slotChannelMat = mats.redSlotGlow;
  const slotChannel = new THREE.Mesh(slotChannelGeo, slotChannelMat);
  slotChannel.position.set(0, 2.45, 0.16);
  leftDoorGroup.add(slotChannel);

  const slotPointLight = new THREE.PointLight("#ff2d26", 0.5, 5.5, 1.8);
  slotPointLight.position.set(0, 2.45, 0.48);
  root.add(slotPointLight);

  // Build 10 3D meshing gears mounted on the doors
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
    gGroup.position.set(spec.x, spec.y, 0.18);

    const gearGeo = buildGearGeometry(spec.radius, spec.teeth, registry);
    const gearMesh = new THREE.Mesh(gearGeo, gearMat);
    gearMesh.castShadow = true;
    gearMesh.receiveShadow = true;
    gGroup.add(gearMesh);

    // Mechanical center axle pin + engraved ring
    const pin = new THREE.Mesh(pinGeo, mats.ironStud);
    pin.rotation.x = Math.PI / 2;
    gGroup.add(pin);

    const ringGeo = new THREE.RingGeometry(spec.radius * 0.25, spec.radius * 0.34, 24);
    registry.geometries.push(ringGeo);
    const ring = new THREE.Mesh(ringGeo, mats.agedGold);
    ring.position.z = 0.048;
    gGroup.add(ring);

    const trailGeo = new THREE.TorusGeometry(spec.radius * 0.94, 0.012, 8, 32);
    registry.geometries.push(trailGeo);
    const trailMat = new THREE.MeshBasicMaterial({
      color: gearMat.emissive.clone(),
      transparent: true,
      opacity: 0.0,
    });
    registry.materials.push(trailMat);
    const trailRing = new THREE.Mesh(trailGeo, trailMat);
    trailRing.position.z = 0.045;
    gGroup.add(trailRing);

    const parentDoor = spec.side === "left" ? leftDoorGroup : rightDoorGroup;
    parentDoor.add(gGroup);

    gears.push({
      spec,
      group: gGroup,
      trailRing,
      material: gearMat,
    });
  }

  return {
    root,
    leftDoorGroup,
    rightDoorGroup,
    gears,
    slotChannelMat,
    slotPointLight,
  };
}
