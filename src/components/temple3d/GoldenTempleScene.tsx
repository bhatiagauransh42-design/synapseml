"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";

import { ENV, G, sunDir } from "@/golden-temple/core/env.js";
import { installFog, setAmbientVolumes } from "@/golden-temple/core/fog.js";
import { createSky } from "@/golden-temple/core/sky.js";
import {
  captureEnvironment,
  createSun,
  fitSunShadow,
} from "@/golden-temple/core/lighting.js";
import {
  depthMaterialFor,
  glow,
  materials,
  patch,
  phys,
  PROC,
  std,
} from "@/golden-temple/core/materials.js";
import * as geom from "@/golden-temple/core/geom.js";
import { rng } from "@/golden-temple/core/rng.js";
import { L } from "@/golden-temple/layout.js";

import { TEMPLE_WINGS, type TempleWingSpec } from "@/data/templeModules";
import {
  attachSmartMirrorCache,
  optimizeTempleModule,
  updateMicroLodVisibility,
  type MicroLodEntry,
} from "./TempleOptimizer";

interface GoldenTempleSceneProps {
  activeWingId: string | null;
  includeVegetation: boolean;
  onSelectWing: (wing: TempleWingSpec) => void;
  onBuildStatus?: (status: string | null) => void;
  onStats?: (stats: { tris: number; draws: number }) => void;
}

const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

/** Interactive Glowing Waypoint Beacon placed at each Temple Wing's lantern */
function WingWaypointBeacon({
  wing,
  active,
  onClick,
}: {
  wing: TempleWingSpec;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <Float speed={2.0} rotationIntensity={0.4} floatIntensity={0.25}>
      <group
        position={[
          wing.lanternPos[0],
          wing.lanternPos[1] + 2.8,
          wing.lanternPos[2],
        ]}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        <mesh>
          <octahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial
            color={wing.accentColor}
            emissive={wing.accentColor}
            emissiveIntensity={active ? 2.8 : 1.5}
            roughness={0.2}
            metalness={0.7}
          />
        </mesh>
        <pointLight
          color={wing.accentColor}
          intensity={active ? 8 : 3.5}
          distance={14}
        />
      </group>
    </Float>
  );
}

export function GoldenTempleScene({
  activeWingId,
  includeVegetation,
  onSelectWing,
  onBuildStatus,
  onStats,
}: GoldenTempleSceneProps) {
  const { gl, scene, camera, invalidate } = useThree();
  const rootGroupRef = useRef<THREE.Group>(null);
  const updatesRef = useRef<Array<(t: number) => void>>([]);
  const microLodRef = useRef<MicroLodEntry[]>([]);
  const lastLodCamPosRef = useRef(new THREE.Vector3(9999, 9999, 9999));
  const statsRef = useRef({ tris: 0, draws: 0 });
  const builtCoreRef = useRef(false);
  const builtVegRef = useRef(false);
  const ctxRef = useRef<Record<string, unknown> | null>(null);

  useEffect(() => {
    // Main camera sees both Layer 0 (hero architecture) and Layer 1 (micro-details/props)
    camera.layers.enable(0);
    camera.layers.enable(1);
  }, [camera]);

  useEffect(() => {
    if (builtCoreRef.current) return;
    builtCoreRef.current = true;

    let cancelled = false;
    const worldGroup = rootGroupRef.current;
    if (!worldGroup) return;

    async function initCoreGoldenTemple() {
      try {
        onBuildStatus?.("Installing Nishita sky & fog...");
        installFog();
        scene.fog = new THREE.FogExp2(
          new THREE.Color().setRGB(0.32, 0.35, 0.44),
          1.0
        );

        gl.shadowMap.autoUpdate = false;
        gl.shadowMap.needsUpdate = true;

        const sky = createSky();
        worldGroup!.add(sky);

        const sun = createSun(worldGroup!, { mapSize: 1024 });
        fitSunShadow(sun, new THREE.Vector3(10, 0, 5), 65);

        await nextFrame();

        try {
          captureEnvironment(gl, scene, new THREE.Vector3(10, 6, 8), {
            size: 128,
          });
        } catch {
          // ignore
        }

        const ctx: Record<string, unknown> = {
          THREE,
          renderer: gl,
          scene,
          camera,
          L,
          G,
          ENV,
          sunDir,
          geom,
          rng,
          quality: "preview",
          M: materials(),
          mat: { patch, std, phys, glow, PROC, depthMaterialFor },
          onUpdate: (fn: (t: number) => void) => updatesRef.current.push(fn),
          captureEnv: (
            pos: [number, number, number],
            opts?: Parameters<typeof captureEnvironment>[3]
          ) => captureEnvironment(gl, scene, new THREE.Vector3(...pos), opts),
          modules: {} as Record<string, unknown>,
        };
        ctxRef.current = ctx;

        const moduleLoaders: Array<[string, () => Promise<unknown>]> = [
          ["terrain", () => import("@/golden-temple/world/terrain.js")],
          ["pond", () => import("@/golden-temple/world/pond.js")],
          ["bridge", () => import("@/golden-temple/world/bridge.js")],
          ["pagoda", () => import("@/golden-temple/world/pagoda.js")],
          ["hall", () => import("@/golden-temple/world/hall.js")],
          ["buildings", () => import("@/golden-temple/world/buildings.js")],
          ["props", () => import("@/golden-temple/world/props.js")],
        ];

        const anchors: {
          hangingLanterns: unknown[];
          bells: unknown[];
          smallBells: unknown[];
        } = {
          hangingLanterns: [],
          bells: [],
          smallBells: [],
        };
        const ambientVolumes: unknown[] = [];
        let propsModRef: {
          placeAnchors?: (c: typeof ctx, a: typeof anchors) => void;
        } | null = null;

        for (const [name, loadMod] of moduleLoaders) {
          if (cancelled) return;
          onBuildStatus?.(`Building & optimizing ${name}...`);
          await nextFrame();
          await new Promise((r) => setTimeout(r, 16));

          try {
            const mod = (await loadMod()) as {
              build: (c: typeof ctx) => Promise<unknown> | unknown;
              placeAnchors?: (c: typeof ctx, a: typeof anchors) => void;
            };
            if (name === "props") propsModRef = mod;

            // Downscale pond mirror render target to 256x144 to prevent HalfFloat fill-rate lag
            const origGetDbs = gl.getDrawingBufferSize.bind(gl);
            if (name === "pond") {
              gl.getDrawingBufferSize = (target: THREE.Vector2) =>
                target.set(512, 288);
            }

            const rawRes = await mod.build(ctx);

            if (name === "pond") {
              gl.getDrawingBufferSize = origGetDbs;
            }

            const res = (
              rawRes && (rawRes as THREE.Object3D).isObject3D
                ? { object: rawRes }
                : rawRes ?? {}
            ) as {
              object?: THREE.Object3D;
              update?: (t: number) => void;
              anchors?: Record<string, unknown[]>;
              ambientVolumes?: unknown[];
            };

            if (res.object) {
              res.object.name = res.object.name || name;

              // Run WebGL Real-Time Optimization Pass (Frustum + Layer + Shadow + Micro-LOD)
              const report = optimizeTempleModule(name, res.object);
              statsRef.current.tris += report.totalTriangles;
              statsRef.current.draws += report.drawCalls;
              microLodRef.current.push(...report.microLodEntries);
              onStats?.({ ...statsRef.current });

              if (name === "pond") {
                attachSmartMirrorCache(res.object);
              }

              worldGroup!.add(res.object);
              invalidate();
            }
            if (res.update) updatesRef.current.push(res.update);
            if (res.anchors) {
              for (const k of Object.keys(res.anchors)) {
                if (k in anchors) {
                  anchors[k as keyof typeof anchors].push(...res.anchors[k]);
                }
              }
            }
            if (res.ambientVolumes) {
              ambientVolumes.push(...res.ambientVolumes);
            }
            (ctx.modules as Record<string, unknown>)[name] = res;
          } catch (err) {
            console.warn(`[golden-temple] module ${name} skipped:`, err);
          }
        }

        if (cancelled) return;

        onBuildStatus?.("Placing lanterns & optimizing shaders...");
        await nextFrame();

        try {
          if (propsModRef && typeof propsModRef.placeAnchors === "function") {
            propsModRef.placeAnchors(ctx, anchors);
          }
        } catch (err) {
          console.warn("[golden-temple] placeAnchors skipped:", err);
        }

        // Keep top 8 ambient volumes so per-fragment GLSL loop stays 6x faster
        if (ambientVolumes.length > 0) {
          setAmbientVolumes(ambientVolumes.slice(0, 8));
        }

        // Initial LOD pass
        updateMicroLodVisibility(microLodRef.current, camera.position, 34);
        gl.shadowMap.needsUpdate = true;
        invalidate();
        onBuildStatus?.(null);
      } catch (err) {
        console.error("[golden-temple] init error:", err);
        onBuildStatus?.(null);
      }
    }

    initCoreGoldenTemple();

    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, invalidate, onBuildStatus, onStats]);

  // Optional Full Foliage loader
  useEffect(() => {
    if (!includeVegetation || builtVegRef.current || !ctxRef.current) return;
    builtVegRef.current = true;
    const worldGroup = rootGroupRef.current;
    const ctx = ctxRef.current;
    if (!worldGroup) return;

    (async () => {
      try {
        onBuildStatus?.("Building & optimizing vegetation...");
        await nextFrame();
        const vegMod = (await import(
          "@/golden-temple/world/vegetation.js"
        )) as {
          build: (c: typeof ctx) => Promise<unknown> | unknown;
        };
        const rawRes = (await vegMod.build(ctx)) as {
          object?: THREE.Object3D;
          update?: (t: number) => void;
        };
        if (rawRes?.object) {
          rawRes.object.name = "vegetation";
          const report = optimizeTempleModule("vegetation", rawRes.object);
          statsRef.current.tris += report.totalTriangles;
          statsRef.current.draws += report.drawCalls;
          microLodRef.current.push(...report.microLodEntries);
          onStats?.({ ...statsRef.current });
          worldGroup.add(rawRes.object);
        }
        if (rawRes?.update) updatesRef.current.push(rawRes.update);
        gl.shadowMap.needsUpdate = true;
        invalidate();
      } catch (err) {
        console.warn("[golden-temple] vegetation skipped:", err);
      } finally {
        onBuildStatus?.(null);
      }
    })();
  }, [includeVegetation, gl, invalidate, onBuildStatus, onStats]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    G.uTime.value = t;
    for (const fn of updatesRef.current) {
      try {
        fn(t);
      } catch {
        // ignore per-frame errors
      }
    }

    // Only run micro-LOD pass if camera moved > 1.0m
    if (
      camera.position.distanceToSquared(lastLodCamPosRef.current) > 1.0 &&
      microLodRef.current.length > 0
    ) {
      lastLodCamPosRef.current.copy(camera.position);
      updateMicroLodVisibility(microLodRef.current, camera.position, 34);
    }
  });

  return (
    <group ref={rootGroupRef}>
      {TEMPLE_WINGS.map((wing) => (
        <WingWaypointBeacon
          key={wing.id}
          wing={wing}
          active={activeWingId === wing.id}
          onClick={() => onSelectWing(wing)}
        />
      ))}
    </group>
  );
}
