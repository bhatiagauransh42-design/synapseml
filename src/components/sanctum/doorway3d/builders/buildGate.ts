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

export function buildTempleGate(
  mats: SanctumMaterialLibrary,
  registry: DisposableRegistry,
  opts: { enableReflector: boolean; reflectorSize: number }
): GateHandles {
  const root = new THREE.Group();
  const lanternLights: THREE.PointLight[] = [];
  const chochinGroups: THREE.Group[] = [];
  const shideMeshes: THREE.Mesh[] = [];

  // --- 1. Floor, Wet Stone Steps & Raked Karesansui Gravel ---
  const stoneGeo = trackGeo(new THREE.PlaneGeometry(34, 34), registry);
  const floorMesh = addMesh(root, stoneGeo, mats.wetStoneFloor, [0, -0.02, 0], {
    rot: [-Math.PI / 2, 0, 0],
    castShadow: false,
  });
  floorMesh.receiveShadow = true;

  let reflector: Reflector | null = null;
  if (opts.enableReflector) {
    const refGeo = trackGeo(new THREE.PlaneGeometry(14, 14), registry);
    reflector = new Reflector(refGeo, {
      clipBias: 0.003,
      textureWidth: opts.reflectorSize,
      textureHeight: opts.reflectorSize,
      color: 0x3b3d46,
    });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.set(0, 0.002, 2.2);
    root.add(reflector);
  }

  // Raked Karesansui gravel beds flanking the central stone approach
  const gravelGeo = trackGeo(new THREE.BoxGeometry(8.5, 0.08, 12), registry);
  addMesh(root, gravelGeo, mats.karesansuiGravel, [-6.6, 0.02, 3.2], { castShadow: false });
  addMesh(root, gravelGeo, mats.karesansuiGravel, [6.6, 0.02, 3.2], { castShadow: false });

  // Moss patches near pillars & stone lanterns
  const mossGeo = trackGeo(new THREE.CylinderGeometry(0.65, 0.85, 0.09, 14), registry);
  for (const [mx, mz, sx] of [
    [-3.1, 1.8, 1.1],
    [3.1, 1.8, 1.0],
    [-4.3, 3.6, 1.2],
    [4.4, 3.5, 1.15],
  ] as const) {
    addMesh(root, mossGeo, mats.mossPatch, [mx, 0.03, mz], {
      scale: [sx, 1, sx * 0.8],
      castShadow: false,
    });
  }

  // Wet polished stone steps & threshold
  const step1Geo = trackGeo(new THREE.BoxGeometry(6.8, 0.16, 2.4), registry);
  const step2Geo = trackGeo(new THREE.BoxGeometry(6.2, 0.18, 1.5), registry);
  const threshGeo = trackGeo(new THREE.BoxGeometry(5.6, 0.22, 0.65), registry);
  addMesh(root, step1Geo, mats.wetStoneFloor, [0, 0.08, 0.8]);
  addMesh(root, step2Geo, mats.wetStoneFloor, [0, 0.25, 0.35]);
  addMesh(root, threshGeo, mats.stoneToroo, [0, 0.38, 0.0]);

  // --- 2. Vermilion Pillars (Hashira), Black Lacquer Bases & Gold Inlays ---
  const pillarGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 5.6, 24), registry);
  const baseGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.48, 0.45, 24), registry);
  const collarGeo = trackGeo(new THREE.CylinderGeometry(0.345, 0.345, 0.14, 24), registry);

  for (const px of [-2.45, 2.45]) {
    addMesh(root, pillarGeo, mats.blackLacquer, [px, 3.0, 0]);
    addMesh(root, baseGeo, mats.blackLacquer, [px, 0.35, 0]);
    addMesh(root, collarGeo, mats.agedGold, [px, 0.62, 0]);
    addMesh(root, collarGeo, mats.agedGold, [px, 4.95, 0]);
    addMesh(root, collarGeo, mats.blackLacquer, [px, 5.55, 0]);

    // Coiled golden dragon relief wrapping the main vault pillars (from ref_f0)
    const dragonPts: THREE.Vector3[] = [];
    const dir = px < 0 ? 1 : -1;
    for (let s = 0; s <= 32; s++) {
      const u = s / 32;
      const ang = u * Math.PI * 4.5 * dir;
      dragonPts.push(new THREE.Vector3(px + Math.cos(ang) * 0.38, 1.0 + u * 3.4, Math.sin(ang) * 0.38));
    }
    const dragonCurve = new THREE.CatmullRomCurve3(dragonPts);
    const dragonGeo = trackGeo(new THREE.TubeGeometry(dragonCurve, 40, 0.055, 8, false), registry);
    addMesh(root, dragonGeo, mats.karakusaGold, [0, 0, 0]);

    const headGeo = trackGeo(new THREE.DodecahedronGeometry(0.14, 0), registry);
    addMesh(root, headGeo, mats.agedGold, [px + dir * 0.32, 4.45, 0.25]);
  }

  // Outer wing pillars & Kumiko lattice screens
  const outerPillarGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.27, 4.8, 20), registry);
  const latticeFrameGeo = trackGeo(new THREE.BoxGeometry(1.85, 3.6, 0.12), registry);
  const slatVGeo = trackGeo(new THREE.BoxGeometry(0.04, 3.4, 0.06), registry);
  const slatHGeo = trackGeo(new THREE.BoxGeometry(1.75, 0.04, 0.06), registry);

  for (const side of [-1, 1]) {
    const ox = side * 4.4;
    addMesh(root, outerPillarGeo, mats.vermilionLacquer, [ox, 2.55, -0.15]);
    addMesh(root, baseGeo, mats.blackLacquer, [ox, 0.25, -0.15], { scale: [0.78, 0.85, 0.78] });
    // Kumiko lattice panel between main & outer pillar
    const kx = side * 3.42;
    addMesh(root, latticeFrameGeo, mats.blackLacquer, [kx, 2.3, -0.15]);
    for (let i = -3; i <= 3; i++) {
      addMesh(root, slatVGeo, mats.hinokiWood, [kx + i * 0.24, 2.3, -0.1], { castShadow: false });
    }
    for (let j = -4; j <= 4; j++) {
      addMesh(root, slatHGeo, mats.hinokiWood, [kx, 2.3 + j * 0.38, -0.1], { castShadow: false });
    }
  }

  // --- 3. Beams (Nuki, Kasagi), Masu-gumi Bracket Clusters & Kaerumata ---
  const lowerBeamGeo = trackGeo(new THREE.BoxGeometry(9.8, 0.36, 0.44), registry);
  const upperBeamGeo = trackGeo(new THREE.BoxGeometry(10.6, 0.42, 0.56), registry);
  const goldStripGeo = trackGeo(new THREE.BoxGeometry(9.6, 0.06, 0.46), registry);
  addMesh(root, lowerBeamGeo, mats.vermilionLacquer, [0, 4.95, 0]);
  addMesh(root, upperBeamGeo, mats.blackLacquer, [0, 5.65, 0]);
  addMesh(root, goldStripGeo, mats.karakusaGold, [0, 4.95, 0.01]);

  // Carved Kaerumata (frog-leg strut) above center lintel
  const kaeruGeo = trackGeo(new THREE.TorusGeometry(0.42, 0.11, 10, 20, Math.PI), registry);
  addMesh(root, kaeruGeo, mats.karakusaGold, [0, 5.15, 0.14], { rot: [0, 0, 0] });

  // Tokyo / Masu-gumi bracket clusters & exposed rafters
  const blockGeo = trackGeo(new THREE.BoxGeometry(0.55, 0.22, 0.55), registry);
  const armGeo = trackGeo(new THREE.BoxGeometry(1.15, 0.18, 0.26), registry);
  for (const bx of [-3.6, -2.45, -1.2, 0, 1.2, 2.45, 3.6]) {
    addMesh(root, blockGeo, mats.vermilionLacquer, [bx, 5.32, 0.15]);
    addMesh(root, armGeo, mats.blackLacquer, [bx, 5.48, 0.22]);
  }

  const rafterGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.14, 3.2), registry);
  for (let rx = -5.2; rx <= 5.2; rx += 0.52) {
    addMesh(root, rafterGeo, mats.hinokiWood, [rx, 5.95, 0.45], { rot: [0.22, 0, 0] });
  }

  // --- 4. Layered Kawara-Tile Roof Overhang & Onigawara End Tiles ---
  const roofSlopeGeo = trackGeo(new THREE.BoxGeometry(12.2, 0.18, 3.6), registry);
  const ridgeGeo = trackGeo(new THREE.BoxGeometry(12.6, 0.34, 0.48), registry);
  const ribGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 3.55, 10), registry);
  const oniGeo = trackGeo(new THREE.DodecahedronGeometry(0.28, 0), registry);

  addMesh(root, roofSlopeGeo, mats.kawaraTile, [0, 6.28, 0.55], { rot: [0.25, 0, 0] });
  addMesh(root, roofSlopeGeo, mats.kawaraTile, [0, 6.28, -0.55], { rot: [-0.25, 0, 0] });
  addMesh(root, ridgeGeo, mats.kawaraTile, [0, 6.72, 0]);
  addMesh(root, oniGeo, mats.agedGold, [-6.35, 6.82, 0]);
  addMesh(root, oniGeo, mats.agedGold, [6.35, 6.82, 0]);

  for (let kx = -5.6; kx <= 5.6; kx += 0.45) {
    addMesh(root, ribGeo, mats.kawaraTile, [kx, 6.38, 0.62], {
      rot: [Math.PI / 2 + 0.25, 0, 0],
      castShadow: false,
    });
  }

  // --- 5. Shimenawa Rope & Swaying Shide Paper Streamers ---
  const shimenawaGroup = new THREE.Group();
  shimenawaGroup.position.set(0, 4.65, 0.32);
  root.add(shimenawaGroup);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.35, 0.16, 0),
    new THREE.Vector3(-1.1, -0.08, 0.04),
    new THREE.Vector3(0, -0.15, 0.05),
    new THREE.Vector3(1.1, -0.08, 0.04),
    new THREE.Vector3(2.35, 0.16, 0),
  ]);
  const ropeGeo = trackGeo(new THREE.TubeGeometry(curve, 36, 0.11, 12, false), registry);
  addMesh(shimenawaGroup, ropeGeo, mats.shimenawaRope, [0, 0, 0]);

  const shideGeo = trackGeo(new THREE.PlaneGeometry(0.14, 0.42), registry);
  for (const sx of [-1.5, -0.75, 0, 0.75, 1.5]) {
    const sy = -0.12 + Math.abs(sx) * 0.04;
    const shide = addMesh(shimenawaGroup, shideGeo, mats.shidePaper, [sx, sy - 0.22, 0.06], {
      castShadow: false,
    });
    shideMeshes.push(shide);
  }

  // --- 6. Hanging Chochin Lanterns + Stone Toro Lanterns ---
  const lanternBodyGeo = trackGeo(new THREE.SphereGeometry(0.24, 18, 14), registry);
  const lanternCapGeo = trackGeo(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 16), registry);
  const chainGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.65, 8), registry);

  for (const lx of [-2.95, 2.95]) {
    const cg = new THREE.Group();
    cg.position.set(lx, 4.45, 0.65);
    addMesh(cg, chainGeo, mats.ironStud, [0, 0.35, 0], { castShadow: false });
    addMesh(cg, lanternBodyGeo, mats.washiLantern, [0, 0, 0], { scale: [1, 1.32, 1], castShadow: false });
    addMesh(cg, lanternCapGeo, mats.blackLacquer, [0, 0.31, 0], { castShadow: false });
    addMesh(cg, lanternCapGeo, mats.blackLacquer, [0, -0.31, 0], { castShadow: false });

    const light = new THREE.PointLight("#ff9d42", 7.5, 10, 1.6);
    light.position.set(0, -0.05, 0.12);
    cg.add(light);
    lanternLights.push(light);
    chochinGroups.push(cg);
    root.add(cg);
  }

  // Pair of stone Tōrō lanterns + iron fire braziers flanking the vault
  const toroBaseGeo = trackGeo(new THREE.CylinderGeometry(0.26, 0.38, 0.45, 6), registry);
  const toroShaftGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.17, 1.05, 8), registry);
  const toroBoxGeo = trackGeo(new THREE.BoxGeometry(0.36, 0.36, 0.36), registry);
  const toroRoofGeo = trackGeo(new THREE.ConeGeometry(0.44, 0.32, 6), registry);
  const brazierBowlGeo = trackGeo(new THREE.CylinderGeometry(0.34, 0.18, 0.28, 8), registry);
  const flameGeo = trackGeo(new THREE.ConeGeometry(0.22, 0.52, 8), registry);

  for (const tx of [-3.65, 3.65]) {
    const tz = 2.15;
    addMesh(root, toroBaseGeo, mats.stoneToroo, [tx, 0.22, tz]);
    addMesh(root, toroShaftGeo, mats.stoneToroo, [tx, 0.95, tz]);
    addMesh(root, toroBoxGeo, mats.washiLantern, [tx, 1.64, tz], { castShadow: false });
    addMesh(root, toroRoofGeo, mats.stoneToroo, [tx, 1.98, tz]);

    const tLight = new THREE.PointLight("#ffb35c", 6.2, 9.5, 1.6);
    tLight.position.set(tx, 1.66, tz);
    root.add(tLight);
    lanternLights.push(tLight);

    // Flaming iron fire brazier (like ref_f0)
    const bx = tx < 0 ? -4.55 : 4.55;
    addMesh(root, toroShaftGeo, mats.ironStud, [bx, 0.6, 1.2]);
    addMesh(root, brazierBowlGeo, mats.ironStud, [bx, 1.22, 1.2]);
    addMesh(root, flameGeo, mats.washiLantern, [bx, 1.56, 1.2], { castShadow: false });
    const fLight = new THREE.PointLight("#ff8a2b", 7.0, 10, 1.6);
    fLight.position.set(bx, 1.65, 1.25);
    root.add(fLight);
    lanternLights.push(fLight);
  }

  // Warm god-ray spotlight shining from behind the doorway
  const doorGodRayLight = new THREE.SpotLight("#ffd480", 0, 22, Math.PI / 4, 0.55, 1.2);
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
