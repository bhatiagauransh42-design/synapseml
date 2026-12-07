"use client";

import * as THREE from "three";

export interface MicroLodEntry {
  mesh: THREE.Object3D;
  worldCenter: THREE.Vector3;
  radius: number;
}

export interface SceneOptimizationReport {
  totalTriangles: number;
  drawCalls: number;
  microLodEntries: MicroLodEntry[];
}

const HERO_MODULES = new Set(["hall", "pagoda", "bridge", "buildings"]);

/**
 * Optimizes an exact Leonxlnx/golden-temple module for real-time 60fps WebGL:
 * 1. Computes tight bounding spheres & enables GPU frustum culling on every mesh.
 * 2. Selective shadow casting: only hero architecture silhouettes cast sun shadows.
 * 3. WebGL Layer partitioning: Layer 0 = hero structures reflected in pond;
 *    Layer 1 = micro-props, ground cover, forest backdrop (excluded from water mirror pass).
 * 4. Registers tiny sub-meshes (< 0.35m radius) for automatic distance-based culling.
 */
export function optimizeTempleModule(
  moduleName: string,
  root: THREE.Object3D
): SceneOptimizationReport {
  let totalTriangles = 0;
  let drawCalls = 0;
  const microLodEntries: MicroLodEntry[] = [];

  root.updateMatrixWorld(true);

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;

    drawCalls++;
    mesh.frustumCulled = true;

    const geo = mesh.geometry;
    if (geo) {
      if (!geo.boundingSphere) geo.computeBoundingSphere();
      if (!geo.boundingBox) geo.computeBoundingBox();

      const baseTris = geo.index
        ? geo.index.count / 3
        : geo.attributes.position
        ? geo.attributes.position.count / 3
        : 0;
      const instCount = (mesh as THREE.InstancedMesh).isInstancedMesh
        ? (mesh as THREE.InstancedMesh).count
        : 1;
      totalTriangles += Math.round(baseTris * instCount);
    }

    const bs = geo?.boundingSphere;
    const radius = bs ? bs.radius : 1;

    // 1. Selective shadow casting: avoid wasting shadow-map passes on ground/water/tiny details
    if (!HERO_MODULES.has(moduleName) || radius < 0.75) {
      mesh.castShadow = false;
    }

    // 2. Layer 1 for heavy backdrop/clutter (still visible to main camera, skipped by pond mirror pass)
    const lowerName = (mesh.name || "").toLowerCase();
    const isMicroOrBackdrop =
      moduleName === "props" ||
      moduleName === "vegetation" ||
      lowerName.includes("cover") ||
      lowerName.includes("forest") ||
      lowerName.includes("debris") ||
      lowerName.includes("bead") ||
      lowerName.includes("tuft") ||
      lowerName.includes("fern") ||
      (radius < 0.45 && !(mesh as THREE.InstancedMesh).isInstancedMesh);

    if (isMicroOrBackdrop) {
      mesh.layers.set(1);
    } else {
      mesh.layers.set(0);
    }

    // 3. Register non-instanced tiny detail meshes for distance culling (> 32m hidden until close)
    if (
      !(mesh as THREE.InstancedMesh).isInstancedMesh &&
      radius > 0 &&
      radius < 0.35 &&
      moduleName !== "pond"
    ) {
      const worldCenter = new THREE.Vector3();
      if (bs) {
        worldCenter.copy(bs.center).applyMatrix4(mesh.matrixWorld);
      } else {
        mesh.getWorldPosition(worldCenter);
      }
      microLodEntries.push({ mesh, worldCenter, radius });
    }
  });

  return { totalTriangles, drawCalls, microLodEntries };
}

/**
 * Updates visibility of tiny decorative sub-meshes based on camera distance.
 * Runs only when camera moves, keeping GPU fragment & vertex work minimal.
 */
export function updateMicroLodVisibility(
  entries: MicroLodEntry[],
  cameraPos: THREE.Vector3,
  maxDist = 34
) {
  const maxDistSq = maxDist * maxDist;
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const dSq = e.worldCenter.distanceToSquared(cameraPos);
    const shouldShow = dSq <= maxDistSq;
    if (e.mesh.visible !== shouldShow) {
      e.mesh.visible = shouldShow;
    }
  }
}

/**
 * Wraps the pond water mesh's mirror pass so it:
 * - Only reflects Layer 0 (hero architecture & sky, skipping micro-clutter/forest)
 * - Only re-renders the mirror target when camera moves significantly or on initial frame
 */
export function attachSmartMirrorCache(pondRoot: THREE.Object3D) {
  const lastCamPos = new THREE.Vector3(9999, 9999, 9999);
  const lastCamQuat = new THREE.Quaternion();
  const curPos = new THREE.Vector3();
  const curQuat = new THREE.Quaternion();

  pondRoot.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh && mesh.name === "pondWater" && typeof mesh.onBeforeRender === "function") {
      const origOnBeforeRender = mesh.onBeforeRender;
      let renderedOnce = false;

      mesh.onBeforeRender = function (renderer, scene, camera, geo, mat, group) {
        camera.getWorldPosition(curPos);
        camera.getWorldQuaternion(curQuat);

        const posDeltaSq = curPos.distanceToSquared(lastCamPos);
        const rotDelta = curQuat.angleTo(lastCamQuat);

        if (!renderedOnce || posDeltaSq > 0.25 || rotDelta > 0.03) {
          renderedOnce = true;
          lastCamPos.copy(curPos);
          lastCamQuat.copy(curQuat);

          // Temporarily restrict mirror reflection to Layer 0 (sky + hero temple structures)
          const prevMask = camera.layers.mask;
          camera.layers.set(0);
          origOnBeforeRender.call(this, renderer, scene, camera, geo, mat, group);
          camera.layers.mask = prevMask;
        }
      };
    }
  });
}
