import * as THREE from "three";
import type { SanctumMaterialLibrary } from "../materials";
import type { DisposableRegistry } from "../types";

export interface KatanaHandles {
  root: THREE.Group;
  bladeMesh: THREE.Mesh;
  hamonMesh: THREE.Mesh;
}

export function buildProceduralKatana(
  mats: SanctumMaterialLibrary,
  registry: DisposableRegistry
): KatanaHandles {
  const root = new THREE.Group();

  // 1. Curved Katana Blade (Sori + Shinogi ridge + Kissaki tip) via ExtrudeGeometry
  const bladeLen = 1.28;
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0);
  // Mune (back spine) with gentle sori curve
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const y = -t * bladeLen;
    const x = Math.pow(t, 1.8) * 0.055;
    bladeShape.lineTo(x + 0.022, y);
  }
  // Kissaki tip
  bladeShape.lineTo(0.052, -bladeLen - 0.07);
  // Ha (cutting edge)
  for (let i = 18; i >= 0; i--) {
    const t = i / 18;
    const y = -t * bladeLen;
    const x = Math.pow(t, 1.8) * 0.055;
    bladeShape.lineTo(x - 0.022, y);
  }
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.004,
    bevelThickness: 0.006,
  });
  bladeGeo.translate(0, 0, -0.006);
  registry.geometries.push(bladeGeo);

  const bladeMesh = new THREE.Mesh(bladeGeo, mats.katanaSteel);
  bladeMesh.castShadow = true;
  root.add(bladeMesh);

  // Hamon temper-line overlay strip along the cutting edge
  const hamonGeo = new THREE.PlaneGeometry(0.028, bladeLen * 0.96);
  registry.geometries.push(hamonGeo);
  const hamonMesh = new THREE.Mesh(hamonGeo, mats.katanaHamonEdge);
  hamonMesh.position.set(-0.006, -bladeLen * 0.49, 0.01);
  root.add(hamonMesh);

  // 2. Habaki (gold blade collar)
  const habakiGeo = new THREE.BoxGeometry(0.058, 0.075, 0.032);
  registry.geometries.push(habakiGeo);
  const habaki = new THREE.Mesh(habakiGeo, mats.agedGold);
  habaki.position.set(0, -0.02, 0);
  habaki.castShadow = true;
  root.add(habaki);

  // 3. Tsuba (handguard) with Sukashi cut-outs (ExtrudeGeometry with holes)
  const tsubaShape = new THREE.Shape();
  tsubaShape.absarc(0, 0, 0.145, 0, Math.PI * 2, false);

  const nakagoHole = new THREE.Path();
  nakagoHole.moveTo(-0.024, -0.015);
  nakagoHole.lineTo(0.024, -0.015);
  nakagoHole.lineTo(0.024, 0.015);
  nakagoHole.lineTo(-0.024, 0.015);
  nakagoHole.closePath();
  tsubaShape.holes.push(nakagoHole);

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const hole = new THREE.Path();
    hole.absarc(Math.cos(a) * 0.088, Math.sin(a) * 0.088, 0.026, 0, Math.PI * 2, true);
    tsubaShape.holes.push(hole);
  }

  const tsubaGeo = new THREE.ExtrudeGeometry(tsubaShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.004,
    bevelThickness: 0.004,
  });
  tsubaGeo.rotateX(Math.PI / 2);
  tsubaGeo.translate(0, 0.028, 0);
  registry.geometries.push(tsubaGeo);

  const tsuba = new THREE.Mesh(tsubaGeo, mats.karakusaGold);
  tsuba.castShadow = true;
  root.add(tsuba);

  // 4. Tsuka (hilt) with Samegawa ray-skin core & Ito diamond-braid wrap
  const tsukaLen = 0.56;
  const sameGeo = new THREE.CylinderGeometry(0.032, 0.034, tsukaLen, 16);
  const itoGeo = new THREE.CylinderGeometry(0.036, 0.038, tsukaLen * 0.92, 16);
  const kashiraGeo = new THREE.CylinderGeometry(0.034, 0.038, 0.045, 16);
  const menukiGeo = new THREE.SphereGeometry(0.014, 10, 8);
  registry.geometries.push(sameGeo, itoGeo, kashiraGeo, menukiGeo);

  const sameMesh = new THREE.Mesh(sameGeo, mats.tsukaSamegawa);
  sameMesh.position.set(0, 0.035 + tsukaLen / 2, 0);
  sameMesh.scale.set(1.15, 1, 0.72);
  root.add(sameMesh);

  const itoMesh = new THREE.Mesh(itoGeo, mats.tsukaIto);
  itoMesh.position.set(0, 0.035 + tsukaLen / 2, 0);
  itoMesh.scale.set(1.16, 1, 0.74);
  itoMesh.castShadow = true;
  root.add(itoMesh);

  // Gold Menuki ornaments on both sides of the hilt
  for (const [my, mz] of [
    [0.24, 0.027],
    [0.42, -0.027],
  ] as const) {
    const menuki = new THREE.Mesh(menukiGeo, mats.agedGold);
    menuki.position.set(0, my, mz);
    menuki.scale.set(1.3, 1.8, 0.5);
    root.add(menuki);
  }

  // Kashira pommel cap
  const kashira = new THREE.Mesh(kashiraGeo, mats.agedGold);
  kashira.position.set(0, 0.035 + tsukaLen + 0.012, 0);
  kashira.scale.set(1.15, 1, 0.74);
  root.add(kashira);

  return { root, bladeMesh, hamonMesh };
}
