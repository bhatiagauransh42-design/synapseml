import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import type { DisposableRegistry } from "../types";

export interface ReflectedTreeHandles {
  root: THREE.Group;
  update: (time: number, revealProgress: number, cosmic: number) => void;
}

/**
 * Purely procedural 3D L-system Reflected Tree standing over still mirror water
 * with glowing blossoms/leaves and expanding concentric ripple rings.
 */
export function buildProceduralReflectedTree(
  registry: DisposableRegistry,
  opts: { enableReflector: boolean; reflectorSize: number }
): ReflectedTreeHandles {
  const root = new THREE.Group();
  root.position.set(0, 0, -5.8);

  const barkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#2b1e17"),
    emissive: new THREE.Color("#00e676"),
    emissiveIntensity: 0,
    roughness: 0.88,
    metalness: 0.05,
  });
  const blossomMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#c084fc"),
    emissive: new THREE.Color("#a855f7"),
    emissiveIntensity: 0.9,
    roughness: 0.45,
    metalness: 0.05,
  });
  registry.materials.push(barkMat, blossomMat);

  // Generate recursive L-system branches
  const branchMatrices: THREE.Matrix4[] = [];
  const blossomPositions: THREE.Vector3[] = [];
  const up = new THREE.Vector3(0, 1, 0);

  function grow(
    start: THREE.Vector3,
    dir: THREE.Vector3,
    length: number,
    radius: number,
    depth: number,
    seed: number
  ) {
    const end = start.clone().addScaledVector(dir, length);
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
    const mat = new THREE.Matrix4().compose(
      mid,
      quat,
      new THREE.Vector3(radius, length, radius)
    );
    branchMatrices.push(mat);

    if (depth <= 0) {
      blossomPositions.push(end.clone());
      return;
    }

    const childCount = depth === 4 ? 3 : 2;
    for (let c = 0; c < childCount; c++) {
      const yaw = ((c + 1) * 2.1 + seed * 0.7) % (Math.PI * 2);
      const tilt = 0.42 + (depth === 4 ? 0.12 : 0.06);
      const nextDir = dir
        .clone()
        .add(new THREE.Vector3(Math.cos(yaw) * tilt, 0.15, Math.sin(yaw) * tilt))
        .normalize();
      grow(end, nextDir, length * 0.72, radius * 0.68, depth - 1, seed + c * 1.3 + depth);
    }
  }

  grow(new THREE.Vector3(0, 0.02, 0), new THREE.Vector3(0, 1, 0), 1.45, 0.22, 4, 1.0);

  const branchGeo = new THREE.CylinderGeometry(0.65, 1.0, 1.0, 8);
  registry.geometries.push(branchGeo);
  const branchesInst = new THREE.InstancedMesh(branchGeo, barkMat, branchMatrices.length);
  branchMatrices.forEach((m, i) => branchesInst.setMatrixAt(i, m));
  branchesInst.instanceMatrix.needsUpdate = true;
  root.add(branchesInst);

  // Blossom clusters at branch tips
  const blossomGeo = new THREE.IcosahedronGeometry(0.24, 1);
  registry.geometries.push(blossomGeo);
  const blossomsInst = new THREE.InstancedMesh(
    blossomGeo,
    blossomMat,
    blossomPositions.length * 3
  );
  const dummy = new THREE.Object3D();
  let bIdx = 0;
  blossomPositions.forEach((pos, idx) => {
    for (let k = 0; k < 3; k++) {
      const ang = (k * Math.PI * 2) / 3 + idx;
      dummy.position.set(
        pos.x + Math.cos(ang) * 0.18,
        pos.y + Math.sin(idx + k) * 0.12,
        pos.z + Math.sin(ang) * 0.18
      );
      dummy.scale.setScalar(0.85 + ((idx + k) % 3) * 0.28);
      dummy.updateMatrix();
      blossomsInst.setMatrixAt(bIdx++, dummy.matrix);
    }
  });
  blossomsInst.instanceMatrix.needsUpdate = true;
  root.add(blossomsInst);

  // Still mirror water pond directly beneath the tree
  if (opts.enableReflector) {
    const pondGeo = new THREE.CircleGeometry(5.5, 48);
    registry.geometries.push(pondGeo);
    const pondReflector = new Reflector(pondGeo, {
      clipBias: 0.003,
      textureWidth: opts.reflectorSize,
      textureHeight: opts.reflectorSize,
      color: 0x2a2d38,
    });
    pondReflector.rotation.x = -Math.PI / 2;
    pondReflector.position.set(0, 0.015, 0);
    root.add(pondReflector);
  }

  // Concentric water ripple rings
  const rippleGeo = new THREE.RingGeometry(0.4, 0.44, 48);
  registry.geometries.push(rippleGeo);
  const rippleMats: THREE.MeshBasicMaterial[] = [];
  const rippleMeshes: THREE.Mesh[] = [];
  for (let r = 0; r < 3; r++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: "#d8b4fe",
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
    });
    registry.materials.push(rMat);
    const mesh = new THREE.Mesh(rippleGeo, rMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, 0.025, 0);
    root.add(mesh);
    rippleMats.push(rMat);
    rippleMeshes.push(mesh);
  }

  const natColor = new THREE.Color("#c084fc");
  const cosColor = new THREE.Color("#39ff88");

  const update = (time: number, revealProgress: number, cosmic: number) => {
    const scale = THREE.MathUtils.clamp(revealProgress, 0.001, 1);
    root.visible = revealProgress > 0.01;
    branchesInst.scale.setScalar(scale);
    blossomsInst.scale.setScalar(scale);

    blossomMat.color.lerpColors(natColor, cosColor, cosmic);
    blossomMat.emissive.lerpColors(natColor, cosColor, cosmic);
    blossomMat.emissiveIntensity = (0.75 + 0.3 * Math.sin(time * 2.0)) * revealProgress;
    barkMat.emissiveIntensity = cosmic * 0.28 * revealProgress;

    rippleMeshes.forEach((rm, idx) => {
      const phase = ((time * 0.28 + idx * 0.33) % 1);
      const s = 1 + phase * 6.5;
      rm.scale.set(s, s, 1);
      rippleMats[idx].opacity = (1 - phase) * 0.32 * revealProgress;
      rippleMats[idx].color.lerpColors(natColor, cosColor, cosmic);
    });
  };

  return { root, update };
}
