"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createProceduralTextures } from "./textures";
import { createSanctumMaterials } from "./materials";
import { buildTempleGate } from "./builders/buildGate";
import { buildDoorsAndGears } from "./builders/buildDoorsAndGears";
import { buildProceduralKatana } from "./builders/buildKatana";
import { buildProceduralEnvironment } from "./builders/buildEnvironment";
import { buildProceduralReflectedTree } from "./builders/buildReflectedTree";
import { createPostPipeline } from "./postprocessing";
import { evaluateSanctumTimeline, TIMELINE_DURATION } from "./timeline";
import { QUALITY_PRESETS, QualityManager } from "./quality";
import { ProceduralSanctumAudio } from "./audio";
import type {
  DisposableRegistry,
  PerfStats,
  QualityTier,
  SanctuaryDoorway3DProps,
} from "./types";

export default function SanctuaryDoorway3D({
  phase,
  mode,
  audioEnabled,
  onInsertComplete,
  onUnlock,
  onPhaseSync,
  onTimelineProgress,
}: SanctuaryDoorway3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(phase);
  const modeRef = useRef(mode);
  const callbacksRef = useRef({ onInsertComplete, onUnlock, onPhaseSync, onTimelineProgress });
  callbacksRef.current = { onInsertComplete, onUnlock, onPhaseSync, onTimelineProgress };

  const [devOpen, setDevOpen] = useState(false);
  const [tier, setTier] = useState<QualityTier>("high");
  const [scrubTime, setScrubTime] = useState<number | null>(null);
  const scrubRef = useRef<number | null>(null);
  scrubRef.current = scrubTime;

  const [stats, setStats] = useState<PerfStats>({
    fps: 60,
    frameTimeMs: 16.6,
    resolutionScale: 1,
    renderWidth: 1920,
    renderHeight: 1080,
    drawCalls: 0,
    triangles: 0,
    tier: "high",
  });
  const [captureStatus, setCaptureStatus] = useState<string>("");

  const qualityMgrRef = useRef<QualityManager>(new QualityManager("high"));
  const audioRef = useRef<ProceduralSanctumAudio>(new ProceduralSanctumAudio());
  const masterTimeRef = useRef<number>(phase === "open" ? TIMELINE_DURATION : 0);
  const unlockedFiredRef = useRef<boolean>(phase === "open");
  const insertFiredRef = useRef<boolean>(phase !== "locked");
  const gearSoundTickRef = useRef<number>(-1);
  const doorBoomFiredRef = useRef<boolean>(false);

  // Sync external phase transitions into deterministic timeline clock
  useEffect(() => {
    phaseRef.current = phase;
    if (phase === "locked") {
      masterTimeRef.current = 0;
      unlockedFiredRef.current = false;
      insertFiredRef.current = false;
      gearSoundTickRef.current = -1;
      doorBoomFiredRef.current = false;
    } else if (phase === "inserting" && masterTimeRef.current === 0) {
      masterTimeRef.current = 0.01;
      audioRef.current.playKatanaScrapeAndSeat();
    } else if (phase === "open") {
      masterTimeRef.current = TIMELINE_DURATION;
    }
  }, [phase]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    audioRef.current.setEnabled(audioEnabled);
  }, [audioEnabled]);

  // Toggle hidden dev panel with `~` / Backquote
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "~" || e.key === "`" || e.code === "Backquote") {
        setDevOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const sceneRefs = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    post: ReturnType<typeof createPostPipeline>;
    applySize: () => void;
    renderAtTime: (t: number) => void;
  } | null>(null);

  const handleTierChange = useCallback((nextTier: QualityTier) => {
    setTier(nextTier);
    qualityMgrRef.current.setTier(nextTier);
    const refs = sceneRefs.current;
    if (refs) {
      refs.post.applyPreset(QUALITY_PRESETS[nextTier]);
      refs.applySize();
    }
  }, []);

  const handleScreenshot = useCallback((customW?: number, customH?: number) => {
    const refs = sceneRefs.current;
    if (!refs) return;
    const { renderer, post, camera } = refs;
    const prevSize = new THREE.Vector2();
    renderer.getSize(prevSize);
    const prevPixelRatio = renderer.getPixelRatio();

    if (customW && customH) {
      renderer.setPixelRatio(1);
      renderer.setSize(customW, customH, false);
      camera.aspect = customW / customH;
      camera.updateProjectionMatrix();
      post.resize(customW, customH);
      post.render(performance.now() * 0.001);
    }

    const url = renderer.domElement.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `sanctum-${customW ?? Math.round(prevSize.x)}x${customH ?? Math.round(prevSize.y)}.png`;
    a.click();

    if (customW && customH) {
      renderer.setPixelRatio(prevPixelRatio);
      refs.applySize();
    }
  }, []);

  const handle8KCinematicCapture = useCallback(async () => {
    const refs = sceneRefs.current;
    if (!refs) return;
    const { renderer, camera, post } = refs;

    setCaptureStatus("Rendering 8K still (7680×4320) & WebM sequence...");
    try {
      // 1. Offline 8K PNG still at current deterministic frame
      const maxTex = renderer.capabilities.maxTextureSize;
      const targetW = Math.min(7680, maxTex);
      const targetH = Math.round((targetW * 9) / 16);

      renderer.setPixelRatio(1);
      renderer.setSize(targetW, targetH, false);
      camera.aspect = targetW / targetH;
      camera.updateProjectionMatrix();
      post.resize(targetW, targetH);
      refs.renderAtTime(masterTimeRef.current);

      const pngUrl = renderer.domElement.toDataURL("image/png");
      const pngLink = document.createElement("a");
      pngLink.href = pngUrl;
      pngLink.download = `sanctum-8k-${targetW}x${targetH}.png`;
      pngLink.click();

      // 2. Deterministic WebM sequence (1920x1080 @ 30fps via MediaRecorder)
      renderer.setSize(1920, 1080, false);
      camera.aspect = 16 / 9;
      camera.updateProjectionMatrix();
      post.resize(1920, 1080);

      if (typeof MediaRecorder !== "undefined" && renderer.domElement.captureStream) {
        const stream = renderer.domElement.captureStream(30);
        const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
        const chunks: BlobPart[] = [];
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) chunks.push(ev.data);
        };
        const donePromise = new Promise<void>((resolve) => {
          recorder.onstop = () => resolve();
        });
        recorder.start();
        const totalFrames = 60;
        for (let f = 0; f <= totalFrames; f++) {
          const t = (f / totalFrames) * TIMELINE_DURATION;
          refs.renderAtTime(t);
          await new Promise((r) => setTimeout(r, 16));
        }
        recorder.stop();
        await donePromise;
        const blob = new Blob(chunks, { type: "video/webm" });
        const webmUrl = URL.createObjectURL(blob);
        const vidLink = document.createElement("a");
        vidLink.href = webmUrl;
        vidLink.download = "sanctum-cinematic-sequence.webm";
        vidLink.click();
        URL.revokeObjectURL(webmUrl);
      }

      setCaptureStatus(`Exported ${targetW}×${targetH} PNG + WebM`);
    } catch (err) {
      setCaptureStatus(`Capture failed: ${err instanceof Error ? err.message : "unknown"}`);
    } finally {
      refs.applySize();
      setTimeout(() => setCaptureStatus(""), 5000);
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const registry: DisposableRegistry = {
      geometries: [],
      materials: [],
      textures: [],
      disposeAll() {
        this.geometries.forEach((g) => g.dispose());
        this.materials.forEach((m) => m.dispose());
        this.textures.forEach((t) => t.dispose());
      },
    };

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2("#0b0812", 0.024);

    const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.1, 100);
    camera.position.set(0, 2.35, 8.6);

    const preset = qualityMgrRef.current.getPreset();
    const textures = createProceduralTextures(registry);
    const mats = createSanctumMaterials(textures, registry);

    const env = buildProceduralEnvironment(renderer, registry, preset.particleDensity);
    scene.environment = env.envMap;
    scene.add(env.root);

    // Key, Rim & Ambient Temple Lighting
    const hemiLight = new THREE.HemisphereLight("#6f78a8", "#241914", 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight("#ffd9a8", 2.1);
    keyLight.position.set(4.5, 9.5, 7.5);
    keyLight.castShadow = preset.enableShadows;
    keyLight.shadow.mapSize.set(preset.shadowMapSize, preset.shadowMapSize);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 28;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#7c68c4", 0.85);
    rimLight.position.set(-5, 6, -4);
    scene.add(rimLight);

    const gate = buildTempleGate(mats, registry, {
      enableReflector: preset.enableReflector,
      reflectorSize: preset.reflectorSize,
    });
    scene.add(gate.root);

    const doorsAndGears = buildDoorsAndGears(mats, registry);
    scene.add(doorsAndGears.root);

    const katana = buildProceduralKatana(mats, registry);
    katana.root.position.set(0, 4.25, 0.22);
    scene.add(katana.root);

    const reflectedTree = buildProceduralReflectedTree(registry, {
      enableReflector: preset.enableReflector,
      reflectorSize: preset.reflectorSize,
    });
    scene.add(reflectedTree.root);

    const initW = container.clientWidth || window.innerWidth;
    const initH = container.clientHeight || window.innerHeight;
    const post = createPostPipeline(renderer, scene, camera, initW, initH, preset);

    const applySize = () => {
      const p = qualityMgrRef.current.getPreset();
      const scale = qualityMgrRef.current.getResolutionScale();
      const cssW = p.targetWidth ?? (container.clientWidth || window.innerWidth);
      const cssH = p.targetHeight ?? (container.clientHeight || window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, p.maxDpr);
      const rw = Math.max(320, Math.round(cssW * scale));
      const rh = Math.max(200, Math.round(cssH * scale));

      renderer.setPixelRatio(p.targetWidth ? 1 : dpr);
      renderer.setSize(rw, rh, false);
      camera.aspect = cssW / cssH;
      camera.updateProjectionMatrix();
      post.resize(rw, rh);
    };
    applySize();

    // Pointer & touch parallax
    const pointerTarget = new THREE.Vector2(0, 0);
    const pointerSmooth = new THREE.Vector2(0, 0);
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerTarget.x = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointerTarget.y = -(((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const rect = container.getBoundingClientRect();
        pointerTarget.x = ((e.touches[0].clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
        pointerTarget.y = -(((e.touches[0].clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2);
      }
    };
    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("resize", applySize);

    let ambientTime = 0;
    let cosmicBlend = modeRef.current === "cosmic" ? 1 : 0;

    const applyTimelineAndRender = (
      masterT: number,
      ambT: number,
      deltaSec: number
    ) => {
      const sample = evaluateSanctumTimeline(masterT, ambT);
      cosmicBlend = THREE.MathUtils.damp(
        cosmicBlend,
        modeRef.current === "cosmic" ? 1 : 0,
        2.5,
        Math.max(0.001, deltaSec)
      );

      // Parallax-augmented camera
      camera.position.set(
        sample.cameraPos.x + pointerSmooth.x * 0.42,
        sample.cameraPos.y + pointerSmooth.y * 0.24,
        sample.cameraPos.z
      );
      camera.lookAt(sample.cameraTarget);
      post.setFocus(sample.dofFocus);

      // Katana transform
      katana.root.position.set(0, sample.katanaY, 0.22);
      katana.root.rotation.z = sample.katanaTiltZ;

      // Doors & Gears
      doorsAndGears.leftDoorGroup.position.x = -sample.doorSplit;
      doorsAndGears.rightDoorGroup.position.x = sample.doorSplit;
      doorsAndGears.slotChannelMat.emissiveIntensity = sample.slotGlow;
      doorsAndGears.slotPointLight.intensity = sample.slotGlow * 1.4;

      for (const g of doorsAndGears.gears) {
        g.group.rotation.z = sample.gearAngle * g.spec.ratio;
        const lit = sample.gearHighlightOrder >= g.spec.order ? 1 : 0;
        g.material.emissiveIntensity = 0.05 + lit * 0.55;
        (g.trailRing.material as THREE.MeshBasicMaterial).opacity =
          lit * (0.35 + 0.2 * Math.sin(ambT * 4 + g.spec.order));
      }

      // Shimenawa & Chochin lantern breeze + flicker
      gate.shimenawaGroup.rotation.z = Math.sin(ambT * 1.1) * 0.015;
      gate.shideMeshes.forEach((s, idx) => {
        s.rotation.z = Math.sin(ambT * 2.1 + idx * 0.9) * 0.14;
      });
      gate.chochinGroups.forEach((cg, idx) => {
        cg.rotation.z = Math.sin(ambT * 1.4 + idx * 1.2) * 0.045;
      });
      gate.lanternLights.forEach((lt, idx) => {
        lt.intensity = (idx < 2 ? 7.2 : 5.2) + Math.sin(ambT * 7.5 + idx * 2.3) * 0.7;
      });
      gate.doorGodRayLight.intensity = sample.godRayIntensity * 18;

      env.update(ambT, Math.max(0.001, deltaSec), {
        doorOpen: sample.godRayIntensity,
        sparkIntensity: sample.sparkIntensity,
        shockwaveT: sample.shockwaveT,
        cosmic: cosmicBlend,
      });

      reflectedTree.update(ambT, sample.treeReveal, cosmicBlend);
      post.render(ambT);
    };

    sceneRefs.current = {
      renderer,
      scene,
      camera,
      post,
      applySize,
      renderAtTime: (t: number) => applyTimelineAndRender(t, ambientTime, 0.016),
    };

    let rafId = 0;
    let lastNow = performance.now();
    let lastStatsReport = lastNow;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const deltaMs = Math.min(80, now - lastNow);
      const deltaSec = deltaMs * 0.001;
      lastNow = now;
      ambientTime += deltaSec;

      pointerSmooth.x = THREE.MathUtils.damp(pointerSmooth.x, pointerTarget.x, 4.0, deltaSec);
      pointerSmooth.y = THREE.MathUtils.damp(pointerSmooth.y, pointerTarget.y, 4.0, deltaSec);

      if (scrubRef.current !== null) {
        masterTimeRef.current = scrubRef.current;
      } else if (phaseRef.current === "inserting" || phaseRef.current === "gears") {
        masterTimeRef.current = Math.min(TIMELINE_DURATION, masterTimeRef.current + deltaSec);
        callbacksRef.current.onTimelineProgress?.(masterTimeRef.current / TIMELINE_DURATION);

        if (masterTimeRef.current >= 1.6 && !insertFiredRef.current) {
          insertFiredRef.current = true;
          callbacksRef.current.onInsertComplete?.();
          callbacksRef.current.onPhaseSync?.("gears");
        }
        if (masterTimeRef.current >= 1.6 && masterTimeRef.current < 4.4) {
          const tick = Math.floor((masterTimeRef.current - 1.6) / 0.35);
          if (tick !== gearSoundTickRef.current) {
            gearSoundTickRef.current = tick;
            audioRef.current.playGearClick(1 + (tick % 4) * 0.08);
          }
        }
        if (masterTimeRef.current >= 4.4 && !doorBoomFiredRef.current) {
          doorBoomFiredRef.current = true;
          audioRef.current.playDoorBoom();
        }
        if (masterTimeRef.current >= TIMELINE_DURATION && !unlockedFiredRef.current) {
          unlockedFiredRef.current = true;
          callbacksRef.current.onPhaseSync?.("open");
          callbacksRef.current.onUnlock?.();
        }
      }

      if (qualityMgrRef.current.recordFrame(deltaMs, now)) {
        applySize();
      }

      applyTimelineAndRender(masterTimeRef.current, ambientTime, deltaSec);

      if (now - lastStatsReport > 450) {
        lastStatsReport = now;
        const sz = new THREE.Vector2();
        renderer.getSize(sz);
        setStats(
          qualityMgrRef.current.computeStats(
            Math.round(sz.x),
            Math.round(sz.y),
            renderer.info.render.calls,
            renderer.info.render.triangles
          )
        );
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", applySize);
      post.dispose();
      registry.disposeAll();
      renderer.dispose();
      audioRef.current.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRefs.current = null;
    };
  }, []);

  return (
    <div className="relative h-full w-full select-none bg-[#070609]">
      <div ref={containerRef} className="h-full w-full" />

      {/* Hidden Dev Panel (Press ~ to toggle) */}
      {devOpen && (
        <div className="absolute left-4 top-20 z-30 w-72 border border-[#c9a24d]/40 bg-[#0e0c0a]/95 p-3 text-[11px] text-[#f2eadc] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#c9a24d]/25 pb-1.5 mb-2">
            <span className="uppercase tracking-[0.2em] text-[#c9a24d] font-semibold">
              Sanctum 3D Dev (~)
            </span>
            <button
              type="button"
              onClick={() => setDevOpen(false)}
              className="text-[#c8bca8] hover:text-[#f2eadc]"
            >
              Esc
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1 text-[#c8bca8] mb-2">
            <span>FPS: <strong className="text-[#f2eadc]">{stats.fps}</strong></span>
            <span>Frame: <strong className="text-[#f2eadc]">{stats.frameTimeMs} ms</strong></span>
            <span>Res: <strong className="text-[#f2eadc]">{stats.renderWidth}×{stats.renderHeight}</strong></span>
            <span>Scale: <strong className="text-[#f2eadc]">{Math.round(stats.resolutionScale * 100)}%</strong></span>
            <span>Calls: <strong className="text-[#f2eadc]">{stats.drawCalls}</strong></span>
            <span>Tris: <strong className="text-[#f2eadc]">{stats.triangles.toLocaleString()}</strong></span>
          </div>

          <label className="block text-[10px] uppercase tracking-wider text-[#c9a24d] mb-1">
            Quality Tier
          </label>
          <div className="grid grid-cols-3 gap-1 mb-2.5">
            {(["low", "medium", "high", "ultra", "4k"] as QualityTier[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => handleTierChange(t)}
                className={`border px-1.5 py-1 text-[10px] uppercase ${
                  tier === t
                    ? "border-[#c9a24d] bg-[#a62c2b] text-[#f2eadc]"
                    : "border-[#c9a24d]/25 bg-[#15120f] text-[#c8bca8]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <label className="block text-[10px] uppercase tracking-wider text-[#c9a24d] mb-1">
            Timeline Scrubber ({(scrubTime ?? masterTimeRef.current).toFixed(2)}s / {TIMELINE_DURATION}s)
          </label>
          <input
            type="range"
            min={0}
            max={TIMELINE_DURATION}
            step={0.05}
            value={scrubTime ?? masterTimeRef.current}
            onChange={(e) => setScrubTime(parseFloat(e.target.value))}
            className="w-full accent-[#c9a24d] mb-2"
          />
          {scrubTime !== null && (
            <button
              type="button"
              onClick={() => setScrubTime(null)}
              className="mb-2 w-full border border-[#c9a24d]/30 bg-[#181410] py-1 text-[10px] text-[#c9a24d]"
            >
              Resume Live Timeline
            </button>
          )}

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => handleScreenshot()}
              className="flex-1 border border-[#c9a24d]/35 bg-[#181410] py-1 text-[10px] hover:border-[#c9a24d]"
            >
              PNG Still
            </button>
            <button
              type="button"
              onClick={() => void handle8KCinematicCapture()}
              className="flex-1 border border-[#c9a24d]/35 bg-[#a62c2b]/80 py-1 text-[10px] hover:bg-[#a62c2b]"
            >
              8K Capture
            </button>
          </div>
          {captureStatus && (
            <div className="mt-1.5 text-[10px] text-[#c9a24d]">{captureStatus}</div>
          )}
        </div>
      )}
    </div>
  );
}
