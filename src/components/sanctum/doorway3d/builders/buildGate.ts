import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import type { SanctumMaterialLibrary } from "../materials";
import type { DisposableRegistry } from "../types";

export interface GateHandles {
  root: THREE.Group;
  shimenawaGroup: THREE.Group;
  shideMeshes: THREE.Mesh[];
  lanternLights: THREE.PointLight[];
  chochinGroups: THREE.Group[];
  doorGodRayLight: THREE.SpotLight;
  reflector: Reflector | null;
}

function trackGeo<T extends THREE.BufferGeometry>(geo: T, registry: DisposableRegistry): T {
  registry.geometries.push(geo);
  return geo;
}

function addMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos: [number, number, number],
  opts: {
    rot?: [number, number, number];
    scale?: [number, number, number];
    castShadow?: boolean;
    receiveShadow?: boolean;
  } = {}
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  if (opts.rot) m.rotation.set(opts.rot[0], opts.rot[1], opts.rot[2]);
  if (opts.scale) m.scale.set(opts.scale[0], opts.scale[1], opts.scale[2]);
  m.castShadow = opts.castShadow ?? true;
  m.receiveShadow = opts.receiveShadow ?? true;
  parent.add(m);
  return m;
}

/**
 * Curved upturned roof slab using parametric vertex displacement (karahafu / irimoya sweep).
 */
function buildCurvedRoofGeometry(
  width: number,
  depth: number,
  archHeight: number,
  eaveLift: number,
  registry: DisposableRegistry
): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(width, 0.16, depth, 28, 1, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const nx = x / (width * 0.5); // -1..1
    const nz = z / (depth * 0.5); // -1..1
    // Upturned outer eaves + central gable arch
    const upturnX = Math.pow(Math.abs(nx), 2.2) * eaveLift;
    const centerArch = Math.exp(-nx * nx * 6.5) * archHeight;
    const slopeZ = -Math.abs(nz) * 0.42 + Math.pow(Math.abs(nz), 2.0) * 0.28;
    pos.setY(i, pos.getY(i) + upturnX + centerArch + slopeZ);
  }
  geo.computeVertexNormals();
  registry.geometries.push(geo);
  return geo;
}

export function buildTempleGate(
  mats: SanctumMaterialLibrary,
  registry: DisposableRegistry,
  opts: { enableReflector: boolean; reflectorSize: number }
): GateHandles {
  const root = new THREE.Group();
  const lanternLights: THREE.PointLight[] = [];
  const chochinGroups: THREE.Group[] = [];
  const shideMeshes: THREE.Mesh[] = [];

  // --- 1. Wet Stone Floor, Planar Reflector, Karesansui Gravel & Moss Boulders ---
  const stoneGeo = trackGeo(new THREE.PlaneGeometry(36, 36), registry);
  addMesh(root, stoneGeo, mats.wetStoneFloor, [0, -0.02, 0], {
    rot: [-Math.PI / 2, 0, 0],
    castShadow: false,
  });

  let reflector: Reflector | null = null;
  if (opts.enableReflector) {
    const refGeo = trackGeo(new THREE.PlaneGeometry(5.2, 12.0), registry);
    reflector = new Reflector(refGeo, {
      clipBias: 0.003,
      textureWidth: opts.reflectorSize,
      textureHeight: opts.reflectorSize,
      color: 0x3b3d46,
    });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.set(0, 0.003, 5.2);
    root.add(reflector);
  }

  // Raked Karesansui gravel beds flanking the central stone walkway
  const gravelGeo = trackGeo(new THREE.BoxGeometry(10.5, 0.08, 12), registry);
  addMesh(root, gravelGeo, mats.karesansuiGravel, [-7.85, 0.015, 4.6], { castShadow: false });
  addMesh(root, gravelGeo, mats.karesansuiGravel, [7.85, 0.015, 4.6], { castShadow: false });

  // Moss patches & weathered boulders
  const mossGeo = trackGeo(new THREE.CylinderGeometry(0.7, 0.95, 0.1, 14), registry);
  const boulderGeo = trackGeo(new THREE.DodecahedronGeometry(0.42, 1), registry);
  for (const [mx, mz, sx] of [
    [-3.8, 3.2, 1.15],
    [3.8, 3.2, 1.1],
    [-5.1, 5.2, 1.3],
    [5.1, 5.2, 1.25],
  ] as const) {
    addMesh(root, mossGeo, mats.mossPatch, [mx, 0.03, mz], { scale: [sx, 1, sx * 0.85], castShadow: false });
    addMesh(root, boulderGeo, mats.stoneToroo, [mx * 1.12, 0.18, mz + 0.3], {
      scale: [1.2, 0.65, 1.0],
      rot: [0.2, mx, 0.1],
    });
  }

  // 3 stepped weathered stone tiers leading up to the circular vault
  const step1Geo = trackGeo(new THREE.BoxGeometry(6.6, 0.16, 2.2), registry);
  const step2Geo = trackGeo(new THREE.BoxGeometry(6.0, 0.16, 1.5), registry);
  const step3Geo = trackGeo(new THREE.BoxGeometry(5.5, 0.18, 0.9), registry);
  addMesh(root, step1Geo, mats.stoneToroo, [0, 0.08, 1.05]);
  addMesh(root, step2Geo, mats.stoneToroo, [0, 0.24, 0.55]);
  addMesh(root, step3Geo, mats.wetStoneFloor, [0, 0.40, 0.15]);

  // --- 2. Dark Ebony Pillars with Gold Capitals, Bases & Side Gallery Screens ---
  const pillarGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.32, 5.1, 24), registry);
  const baseGeo = trackGeo(new THREE.CylinderGeometry(0.38, 0.46, 0.38, 16), registry);
  const collarGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.28, 20), registry);

  for (const px of [-2.45, 2.45]) {
    addMesh(root, pillarGeo, mats.blackLacquer, [px, 2.95, 0.05]);
    addMesh(root, baseGeo, mats.stoneToroo, [px, 0.38, 0.05]);
    addMesh(root, collarGeo, mats.karakusaGold, [px, 0.72, 0.05]);
    addMesh(root, collarGeo, mats.karakusaGold, [px, 4.75, 0.05]);
  }

  // Side gallery wings: lower roof + warm-backlit Kumiko lattice shoji screens
  const outerPillarGeo = trackGeo(new THREE.BoxGeometry(0.34, 4.0, 0.34), registry);
  const latticeFrameGeo = trackGeo(new THREE.BoxGeometry(4.4, 2.9, 0.12), registry);
  const shojiBackGeo = trackGeo(new THREE.PlaneGeometry(4.2, 2.7), registry);
  const slatVGeo = trackGeo(new THREE.BoxGeometry(0.035, 2.75, 0.06), registry);
  const slatHGeo = trackGeo(new THREE.BoxGeometry(4.25, 0.035, 0.06), registry);
  const wingRoofGeo = buildCurvedRoofGeometry(5.4, 2.4, 0.0, 0.22, registry);

  const shojiGlowMat = mats.washiLantern.clone();
  shojiGlowMat.color.set("#8f5d2e");
  shojiGlowMat.emissive.set("#9e5a1f");
  shojiGlowMat.emissiveIntensity = 0.11;
  registry.materials.push(shojiGlowMat);

  for (const side of [-1, 1]) {
    const ox = side * 4.75;
    addMesh(root, outerPillarGeo, mats.blackLacquer, [ox, 2.1, -0.2]);
    addMesh(root, collarGeo, mats.karakusaGold, [ox, 2.1, -0.2], { scale: [1.15, 0.6, 1.15] });

    const kx = side * 4.8;
    addMesh(root, latticeFrameGeo, mats.blackLacquer, [kx, 2.0, -0.35]);
    addMesh(root, shojiBackGeo, shojiGlowMat, [kx, 2.0, -0.28], { castShadow: false });
    for (let i = -7; i <= 7; i++) {
      addMesh(root, slatVGeo, mats.hinokiWood, [kx + i * 0.28, 2.0, -0.25], { castShadow: false });
    }
    for (let j = -3; j <= 3; j++) {
      addMesh(root, slatHGeo, mats.hinokiWood, [kx, 2.0 + j * 0.38, -0.25], { castShadow: false });
    }

    // Lower side gallery Kawara roof
    addMesh(root, wingRoofGeo, mats.kawaraTile, [side * 5.2, 3.88, -0.15], { rot: [0.18, 0, 0] });
  }

  // --- 3. Central Gate Beams, Masu-gumi Brackets & Curved Upturned Kawara Roof ---
  const lowerBeamGeo = trackGeo(new THREE.BoxGeometry(6.4, 0.34, 0.44), registry);
  const upperBeamGeo = trackGeo(new THREE.BoxGeometry(7.2, 0.36, 0.52), registry);
  const goldTrimGeo = trackGeo(new THREE.BoxGeometry(6.2, 0.08, 0.46), registry);
  addMesh(root, lowerBeamGeo, mats.blackLacquer, [0, 4.92, 0.12]);
  addMesh(root, upperBeamGeo, mats.vermilionLacquer, [0, 5.28, 0.24]);
  addMesh(root, goldTrimGeo, mats.karakusaGold, [0, 4.92, 0.14]);

  // Masu-gumi bracket clusters & exposed rafters under upturned eaves
  const blockGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.20, 0.42), registry);
  const armGeo = trackGeo(new THREE.BoxGeometry(0.95, 0.15, 0.22), registry);
  for (const bx of [-2.45, -1.25, 0, 1.25, 2.45]) {
    addMesh(root, blockGeo, mats.vermilionLacquer, [bx, 5.15, 0.32]);
    addMesh(root, armGeo, mats.blackLacquer, [bx, 5.34, 0.42]);
  }
  const rafterGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.12, 2.6), registry);
  for (let rx = -4.2; rx <= 4.2; rx += 0.42) {
    addMesh(root, rafterGeo, mats.hinokiWood, [rx, 5.58, 0.6], { rot: [0.18, 0, 0] });
  }

  // Curved upturned main Kawara roof + Karahafu gable arch + Onigawara finials
  const mainRoofGeo = buildCurvedRoofGeometry(10.2, 3.2, 0.48, 0.85, registry);
  addMesh(root, mainRoofGeo, mats.kawaraTile, [0, 5.95, 0.45]);

  const ridgeGeo = trackGeo(new THREE.BoxGeometry(9.2, 0.28, 0.38), registry);
  addMesh(root, ridgeGeo, mats.kawaraTile, [0, 6.65, 0.1]);

  const oniGeo = trackGeo(new THREE.DodecahedronGeometry(0.28, 0), registry);
  addMesh(root, oniGeo, mats.agedGold, [-4.7, 6.72, 0.15]);
  addMesh(root, oniGeo, mats.agedGold, [4.7, 6.72, 0.15]);

  // Kawara tile ribs following the curved roof
  const ribGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 3.1, 8), registry);
  for (let kx = -4.5; kx <= 4.5; kx += 0.38) {
    const nx = kx / 5.1;
    const yLift = Math.pow(Math.abs(nx), 2.2) * 0.85 + Math.exp(-nx * nx * 6.5) * 0.48;
    addMesh(root, ribGeo, mats.kawaraTile, [kx, 6.08 + yLift, 0.48], {
      rot: [Math.PI / 2 + 0.16, 0, 0],
      castShadow: false,
    });
  }

  // Gilded Karahafu crest plaque at center gable peak
  const crestGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16), registry);
  addMesh(root, crestGeo, mats.karakusaGold, [0, 6.18, 1.35], { rot: [Math.PI / 2, 0, 0] });

  // --- 4. Shimenawa Rope with Shide Paper Streamers ---
  const shimenawaGroup = new THREE.Group();
  shimenawaGroup.position.set(0, 4.72, 0.46);
  root.add(shimenawaGroup);

  const ropeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.35, 0.22, 0),
    new THREE.Vector3(-1.15, -0.06, 0.06),
    new THREE.Vector3(0, -0.14, 0.08),
    new THREE.Vector3(1.15, -0.06, 0.06),
    new THREE.Vector3(2.35, 0.22, 0),
  ]);
  const ropeGeo = trackGeo(new THREE.TubeGeometry(ropeCurve, 36, 0.12, 12, false), registry);
  addMesh(shimenawaGroup, ropeGeo, mats.shimenawaRope, [0, 0, 0]);

  const shideGeo = trackGeo(new THREE.PlaneGeometry(0.14, 0.40), registry);
  for (const sx of [-1.45, -0.72, 0.72, 1.45]) {
    const sy = -0.10 + Math.abs(sx) * 0.05;
    const shide = addMesh(shimenawaGroup, shideGeo, mats.shidePaper, [sx, sy - 0.22, 0.09], {
      castShadow: false,
    });
    shideMeshes.push(shide);
  }

  // --- 5. Hanging Chochin Lanterns under Upturned Eaves ---
  const chochinGeo = trackGeo(new THREE.SphereGeometry(0.24, 18, 14), registry);
  const capGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 14), registry);
  const cordGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.65, 8), registry);

  for (const lx of [-3.65, 3.65]) {
    const cg = new THREE.Group();
    cg.position.set(lx, 4.82, 0.95);
    addMesh(cg, cordGeo, mats.ironStud, [0, 0.36, 0], { castShadow: false });
    addMesh(cg, chochinGeo, mats.washiLantern, [0, 0, 0], { scale: [1, 1.38, 1], castShadow: false });
    addMesh(cg, capGeo, mats.blackLacquer, [0, 0.33, 0], { castShadow: false });
    addMesh(cg, capGeo, mats.blackLacquer, [0, -0.33, 0], { castShadow: false });

    const cLight = new THREE.PointLight("#ff9c3b", 6.5, 9.5, 1.6);
    cLight.position.set(0, -0.05, 0.1);
    cg.add(cLight);
    lanternLights.push(cLight);
    chochinGroups.push(cg);
    root.add(cg);
  }

  // --- 6. True Multi-Part Stone Tōrō Lanterns (Hollow Firebox + Curved Cap + Finial) ---
  const kisoGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.44, 0.28, 6), registry);
  const saoGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.18, 0.98, 8), registry);
  const chudaiGeo = trackGeo(new THREE.CylinderGeometry(0.36, 0.22, 0.18, 6), registry);
  const postGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.36, 0.055), registry);
  const kasaGeo = trackGeo(new THREE.ConeGeometry(0.52, 0.32, 6), registry);
  const hojuGeo = trackGeo(new THREE.SphereGeometry(0.09, 10, 8), registry);
  const flameGeo = trackGeo(new THREE.ConeGeometry(0.05, 0.14, 8), registry);

  for (const tx of [-3.95, 3.95]) {
    const tz = 2.65;
    addMesh(root, kisoGeo, mats.stoneToroo, [tx, 0.14, tz]);
    addMesh(root, saoGeo, mats.stoneToroo, [tx, 0.77, tz]);
    addMesh(root, chudaiGeo, mats.stoneToroo, [tx, 1.35, tz]);
    // 4 hollow corner posts forming the hibukuro fire chamber
    for (const [px, pz] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]] as const) {
      addMesh(root, postGeo, mats.stoneToroo, [tx + px, 1.62, tz + pz]);
    }
    // Flickering candle flame inside hollow firebox
    addMesh(root, flameGeo, mats.washiLantern, [tx, 1.56, tz], { castShadow: false });
    addMesh(root, kasaGeo, mats.stoneToroo, [tx, 1.96, tz]);
    addMesh(root, hojuGeo, mats.stoneToroo, [tx, 2.16, tz], { scale: [1, 1.35, 1] });

    const tLight = new THREE.PointLight("#ffaa44", 5.8, 9.0, 1.6);
    tLight.position.set(tx, 1.60, tz);
    root.add(tLight);
    lanternLights.push(tLight);
  }

  // Warm god-ray spotlight shining from behind the doorway
  const doorGodRayLight = new THREE.SpotLight("#ffd480", 0, 24, Math.PI / 4, 0.55, 1.2);
  doorGodRayLight.position.set(0, 3.2, -3.8);
  doorGodRayLight.target.position.set(0, 1.2, 4.0);
  root.add(doorGodRayLight);
  root.add(doorGodRayLight.target);

  return {
    root,
    shimenawaGroup,
    shideMeshes,
    lanternLights,
    chochinGroups,
    doorGodRayLight,
    reflector,
  };
}
