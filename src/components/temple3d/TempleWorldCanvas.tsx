"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import gsap from "gsap";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  Activity,
  Compass,
  Database,
  Loader2,
  Map as MapIcon,
  MousePointerClick,
  Sparkles,
} from "lucide-react";
import { TEMPLE_WINGS, type TempleWingSpec } from "@/data/templeModules";
import { GoldenTempleScene } from "./GoldenTempleScene";
import { ShojiContentPanel } from "./ShojiContentPanel";
import { SpatialVisualizer3D } from "./SpatialVisualizers3D";
import { useReadingMode } from "@/components/providers/ReadingModeProvider";
import { cn } from "@/lib/utils";

const HUB_CAMERA: [number, number, number] = [10, 11, 62];
const HUB_LOOKAT: [number, number, number] = [10, 4, 8];

const MAP_CAMERA: [number, number, number] = [10, 96, 36];
const MAP_LOOKAT: [number, number, number] = [10, 0, 2];

interface CameraRigProps {
  targetCamPos: [number, number, number];
  targetLookAt: [number, number, number];
  isMapMode: boolean;
  hasActiveWing: boolean;
}

/**
 * Motion-Aware GSAP Camera Rig + Dynamic Pixel Ratio Scaling:
 * - Uses frameloop="demand" so GPU utilization drops to ~0% when stationary.
 * - Drops DPR to 0.65x during fast camera flights/orbits and restores sharp 1.0x on settle.
 */
function GsapCameraRig({
  targetCamPos,
  targetLookAt,
  isMapMode,
  hasActiveWing,
}: CameraRigProps) {
  const { camera, gl, invalidate } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const isAnimatingRef = useRef(false);
  const userInteractingRef = useRef(false);

  // Trigger GSAP smooth camera flight on destination change
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    isAnimatingRef.current = true;
    gl.setPixelRatio(0.65); // Dynamic res scaling during camera flight
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controls.target);

    gsap.to(camera.position, {
      x: targetCamPos[0],
      y: targetCamPos[1],
      z: targetCamPos[2],
      duration: 1.65,
      ease: "power3.inOut",
      onUpdate: () => invalidate(),
      onComplete: () => {
        isAnimatingRef.current = false;
        gl.setPixelRatio(Math.min(window.devicePixelRatio, 1.0));
        invalidate();
      },
    });

    gsap.to(controls.target, {
      x: targetLookAt[0],
      y: targetLookAt[1],
      z: targetLookAt[2],
      duration: 1.65,
      ease: "power3.inOut",
      onUpdate: () => {
        controls.update();
        invalidate();
      },
    });
  }, [targetCamPos, targetLookAt, camera, gl, invalidate]);

  // Gentle paced refresh (12fps) ONLY when an active wing's 3D visualizer is open,
  // or subtle damping settle after orbit
  useEffect(() => {
    if (!hasActiveWing || isMapMode) return;
    const id = setInterval(() => {
      if (!isAnimatingRef.current && !userInteractingRef.current) {
        invalidate();
      }
    }, 80); // ~12.5fps smooth visualizer tick without pinning GPU at 100%
    return () => clearInterval(id);
  }, [hasActiveWing, isMapMode, invalidate]);

  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.update();
    if (userInteractingRef.current || isAnimatingRef.current) {
      invalidate();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      enableZoom={false}
      dampingFactor={0.08}
      maxPolarAngle={Math.PI / 2 - 0.02}
      minDistance={6}
      maxDistance={125}
      onChange={() => invalidate()}
      onStart={() => {
        userInteractingRef.current = true;
        isAnimatingRef.current = false;
        gsap.killTweensOf(camera.position);
        gl.setPixelRatio(0.65); // Fluid orbit motion
      }}
      onEnd={() => {
        userInteractingRef.current = false;
        gl.setPixelRatio(Math.min(window.devicePixelRatio, 1.0)); // Snap back to crisp full res
        invalidate();
      }}
    />
  );
}

export function TempleWorldCanvas() {
  const { isCompleted, completedSlugs } = useReadingMode();

  const [stageIndex, setStageIndex] = useState<number>(-1);
  const [topicIndices, setTopicIndices] = useState<Record<string, number>>({});
  const [isMapMode, setIsMapMode] = useState(false);
  const [includeVegetation, setIncludeVegetation] = useState(false);
  const [buildStatus, setBuildStatus] = useState<string | null>(
    "Initializing Golden Temple..."
  );
  const [sceneStats, setSceneStats] = useState<{ tris: number; draws: number }>({
    tris: 0,
    draws: 0,
  });
  const [gpuName, setGpuName] = useState<string>("Detecting GPU...");
  const [continuousGpu, setContinuousGpu] = useState<boolean>(true);
  const lastWheelRef = useRef<number>(0);

  const activeWing: TempleWingSpec | null = useMemo(() => {
    if (stageIndex < 0 || stageIndex >= TEMPLE_WINGS.length) return null;
    return TEMPLE_WINGS[stageIndex];
  }, [stageIndex]);

  const camState = useMemo<{
    pos: [number, number, number];
    lookAt: [number, number, number];
  }>(() => {
    if (isMapMode) return { pos: MAP_CAMERA, lookAt: MAP_LOOKAT };
    if (activeWing) {
      return { pos: activeWing.cameraPos, lookAt: activeWing.lookAtPos };
    }
    return { pos: HUB_CAMERA, lookAt: HUB_LOOKAT };
  }, [isMapMode, activeWing]);

  const flyToWing = (wing: TempleWingSpec) => {
    setIsMapMode(false);
    const idx = TEMPLE_WINGS.findIndex((w) => w.id === wing.id);
    setStageIndex(idx);
  };

  const flyToHub = () => {
    setIsMapMode(false);
    setStageIndex(-1);
  };

  const toggleMapMode = () => {
    setIsMapMode((prev) => !prev);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest(".shoji-scroll-area")) return;

    const now = Date.now();
    if (now - lastWheelRef.current < 420) return;
    if (Math.abs(e.deltaY) < 12) return;
    lastWheelRef.current = now;

    setIsMapMode(false);
    if (e.deltaY > 0) {
      setStageIndex((prev) => Math.min(TEMPLE_WINGS.length - 1, prev + 1));
    } else {
      setStageIndex((prev) => Math.max(-1, prev - 1));
    }
  };

  const currentTopicIdx = activeWing
    ? topicIndices[activeWing.id] ?? 0
    : 0;
  const activeTopic = activeWing
    ? activeWing.topics[currentTopicIdx] ?? activeWing.topics[0]
    : null;

  return (
    <div
      onWheel={handleWheel}
      className="relative h-[calc(100vh-3.5rem)] w-full overflow-hidden bg-[#1a1510] select-none"
    >
      {/* Fullscreen R3F Canvas hosting exact Leonxlnx/golden-temple with On-Demand Render Governor */}
      <Canvas
        frameloop={continuousGpu ? "always" : "demand"}
        shadows
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          failIfMajorPerformanceCaveat: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        onCreated={({ gl }) => {
          try {
            const context = gl.getContext();
            const dbg = context.getExtension("WEBGL_debug_renderer_info");
            if (dbg) {
              const rendererStr = String(
                context.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "WebGL GPU"
              );
              setGpuName(rendererStr.replace(/ANGLE \(([^)]+)\)/, "$1"));
              if (/swiftshader|llvmpipe|basic render/i.test(rendererStr)) {
                setContinuousGpu(false);
              }
            } else {
              setGpuName("Hardware WebGL GPU");
            }
          } catch {
            setGpuName("Hardware WebGL GPU");
          }
        }}
        camera={{ position: HUB_CAMERA, fov: 40, near: 0.15, far: 6000 }}
      >
        <GsapCameraRig
          targetCamPos={camState.pos}
          targetLookAt={camState.lookAt}
          isMapMode={isMapMode}
          hasActiveWing={Boolean(activeWing)}
        />

        <GoldenTempleScene
          activeWingId={activeWing?.id ?? null}
          includeVegetation={includeVegetation}
          onSelectWing={flyToWing}
          onBuildStatus={setBuildStatus}
          onStats={setSceneStats}
        />

        {activeWing && activeTopic && !isMapMode && (
          <group>
            <ShojiContentPanel
              wing={activeWing}
              topicIndex={currentTopicIdx}
              onSelectTopic={(idx) =>
                setTopicIndices((prev) => ({
                  ...prev,
                  [activeWing.id]: idx,
                }))
              }
              isTopicCompleted={isCompleted}
            />
            <SpatialVisualizer3D
              type={activeTopic.visualizer}
              position={activeWing.vizPos}
            />
          </group>
        )}

        {isMapMode &&
          TEMPLE_WINGS.map((wing) => (
            <Html
              key={wing.id}
              position={[
                wing.buildingPos[0],
                wing.buildingPos[1] + 12,
                wing.buildingPos[2],
              ]}
              center
            >
              <button
                type="button"
                onClick={() => flyToWing(wing)}
                className="whitespace-nowrap rounded-full border border-amber-400 bg-black/85 px-3.5 py-1.5 text-xs font-semibold text-amber-200 shadow-lg hover:bg-red-700 hover:text-white transition-colors"
              >
                {wing.kanji} · {wing.wingName}
              </button>
            </Html>
          ))}
      </Canvas>

      {/* Top Spatial Wayfinding HUD */}
      <div className="pointer-events-none absolute top-0 left-0 right-0 z-20 flex flex-wrap items-center justify-between gap-2 p-4">
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-amber-500/40 bg-black/75 backdrop-blur-md px-4 py-1.5 text-xs shadow-lg">
          {buildStatus ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" />
              <span className="font-mono text-amber-200">{buildStatus}</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span className="font-semibold text-amber-200">
                {isMapMode
                  ? "Aerial Golden Temple Map — Click Any Roof to Dive In"
                  : activeWing
                  ? `${activeWing.kanji} · ${activeWing.wingName}`
                  : "Golden Temple — Scroll Wheel to Walk Path or Click Any Waypoint"}
              </span>
            </>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setContinuousGpu((v) => !v)}
            title={gpuName}
            className={cn(
              "hidden lg:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-mono transition-colors",
              continuousGpu
                ? "border-emerald-500/40 bg-black/75 text-emerald-300"
                : "border-amber-500/40 bg-black/75 text-amber-300"
            )}
          >
            <Activity className="h-3 w-3" />
            <span className="max-w-[180px] truncate">{gpuName}</span>
            <span className="opacity-70">
              · {continuousGpu ? "60fps" : "Eco"}
            </span>
          </button>

          {sceneStats.tris > 0 && (
            <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-black/75 px-3 py-1.5 text-[11px] font-mono text-zinc-300">
              <span>
                {(sceneStats.tris / 1_000_000).toFixed(2)}M tris ·{" "}
                {sceneStats.draws} draws
              </span>
            </span>
          )}

          <span className="hidden 2xl:inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-black/70 px-3 py-1.5 text-[11px] text-zinc-300">
            <MousePointerClick className="h-3 w-3 text-amber-400" />
            <span>Scroll to Walk · Drag to Orbit</span>
          </span>

          <button
            type="button"
            onClick={() => setIncludeVegetation((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-all",
              includeVegetation
                ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                : "border-zinc-700 bg-black/75 text-zinc-300 hover:border-amber-400"
            )}
          >
            <span>{includeVegetation ? "Foliage: ON" : "+ Full Foliage"}</span>
          </button>

          <button
            type="button"
            onClick={toggleMapMode}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md transition-all",
              isMapMode
                ? "border-amber-400 bg-amber-500 text-black"
                : "border-amber-500/40 bg-black/75 text-amber-200 hover:bg-amber-500/20"
            )}
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span>{isMapMode ? "Exit Aerial Map" : "Aerial Map"}</span>
          </button>

          {activeWing && (
            <button
              type="button"
              onClick={flyToHub}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-black/75 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-amber-400"
            >
              <Compass className="h-3.5 w-3.5 text-amber-400" />
              <span>Courtyard Hub</span>
            </button>
          )}

          <Link
            href="/resources"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-black/75 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
          >
            <Database className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Scanned Vault</span>
          </Link>
        </div>
      </div>

      {/* Bottom Guided Pilgrimage Waypoint Bar */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 p-3 sm:p-4">
        <div className="pointer-events-auto mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-amber-500/35 bg-black/75 backdrop-blur-md p-1.5 shadow-2xl">
          {TEMPLE_WINGS.map((wing) => {
            const active = activeWing?.id === wing.id;
            return (
              <button
                key={wing.id}
                type="button"
                onClick={() => flyToWing(wing)}
                className={cn(
                  "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all",
                  active
                    ? "bg-gradient-to-r from-red-600 to-amber-600 text-white font-semibold shadow"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                )}
              >
                <span className="font-serif text-amber-300">{wing.kanji}</span>
                <span className="hidden md:inline">
                  {wing.wingName.split("·")[0].trim()}
                </span>
                <span className="md:hidden">{wing.stage}</span>
              </button>
            );
          })}
          <span className="hidden lg:inline-block px-2 font-mono text-[11px] text-amber-400">
            {completedSlugs.length}/17 Shrines
          </span>
        </div>
      </div>
    </div>
  );
}
