"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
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
import { CinemaHud } from "./ui/CinemaHud";
import type {
  CameraMode,
  DisposableRegistry,
  PerfStats,
  QualityTier,
  SanctuaryDoorway3DProps,
} from "./types";

export default function SanctuaryDoorway3D({
  phase,
  mode,
  audioEnabled,
  cinemaMode = false,
  onToggleAudio,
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
  const [isPlaying, setIsPlaying] = useState<boolean>(phase !== "locked" && phase !== "open");
  const [hudTime, setHudTime] = useState<number>(phase === "open" ? TIMELINE_DURATION : 0);
  const [cameraMode, setCameraMode] = useState<CameraMode>("cinematic");
  const [isRecording, setIsRecording] = useState(false);

  const scrubRef = useRef<number | null>(null);
  scrubRef.current = scrubTime;
  const isPlayingRef = useRef<boolean>(isPlaying);
  isPlayingRef.current = isPlaying;
  const cameraModeRef = useRef<CameraMode>(cameraMode);
  cameraModeRef.current = cameraMode;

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

  useEffect(() => {
    phaseRef.current = phase;
    if (phase === "locked") {
      masterTimeRef.current = 0;
      unlockedFiredRef.current = false;
      insertFiredRef.current = false;
      gearSoundTickRef.current = -1;
      doorBoomFiredRef.current = false;
      setIsPlaying(false);
      setHudTime(0);
    } else if (phase === "inserting" && masterTimeRef.current === 0) {
      masterTimeRef.current = 0.01;
      setIsPlaying(true);
      audioRef.current.playKatanaScrapeAndSeat();
    } else if (phase === "open") {
      masterTimeRef.current = TIMELINE_DURATION;
      setIsPlaying(false);
      setHudTime(TIMELINE_DURATION);
    }
  }, [phase]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    audioRef.current.setEnabled(audioEnabled);
  }, [audioEnabled]);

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
    controls: OrbitControls;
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
      refs.renderAtTime(masterTimeRef.current);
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

  /** 8K (7680x4320) 2x2 Tiled Offline Render -> Stitched PNG Still */
  const handle8KTiledCapture = useCallback(async () => {
    const refs = sceneRefs.current;
    if (!refs) return;
    const { renderer, camera, post } = refs;
    setCaptureStatus("Rendering 8K (7680×4320) 2×2 tiles...");

    try {
      const tileW = 3840;
      const tileH = 2160;
      const fullW = 7680;
      const fullH = 4320;
      const stitch = document.createElement("canvas");
      stitch.width = fullW;
      stitch.height = fullH;
      const ctx = stitch.getContext("2d");
      if (!ctx) throw new Error("2D canvas unavailable for 8K stitch");

      renderer.setPixelRatio(1);
      renderer.setSize(tileW, tileH, false);
      post.resize(tileW, tileH);

      for (let ty = 0; ty < 2; ty++) {
        for (let tx = 0; tx < 2; tx++) {
          camera.setViewOffset(fullW, fullH, tx * tileW, ty * tileH, tileW, tileH);
          camera.updateProjectionMatrix();
          refs.renderAtTime(masterTimeRef.current);
          ctx.drawImage(renderer.domElement, tx * tileW, ty * tileH, tileW, tileH);
          await new Promise((r) => setTimeout(r, 10));
        }
      }
      camera.clearViewOffset();

      const pngUrl = stitch.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = pngUrl;
      link.download = "sanctum-8k-7680x4320.png";
      link.click();
      setCaptureStatus("Exported 8K (7680×4320) PNG");
    } catch (err) {
      setCaptureStatus(`8K export failed: ${err instanceof Error ? err.message : "unknown"}`);
    } finally {
      refs.applySize();
      setTimeout(() => setCaptureStatus(""), 5000);
    }
  }, []);

  /** Deterministic Frame-Stepped 4K (3840x2160) WebM Export */
  const handleDeterministic4KExport = useCallback(async () => {
    const refs = sceneRefs.current;
    if (!refs) return;
    const { renderer, camera, post } = refs;
    setCaptureStatus("Deterministic 4K export in progress...");

    try {
      const targetW = 3840;
      const targetH = 2160;
      renderer.setPixelRatio(1);
      renderer.setSize(targetW, targetH, false);
      camera.aspect = 16 / 9;
      camera.updateProjectionMatrix();
      post.resize(targetW, targetH);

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
        const totalFrames = 90;
        for (let f = 0; f <= totalFrames; f++) {
          const t = (f / totalFrames) * TIMELINE_DURATION;
          refs.renderAtTime(t);
          await new Promise((r) => setTimeout(r, 16));
        }
        recorder.stop();
        await donePromise;
        const blob = new Blob(chunks, { type: "video/webm" });
        const webmUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = webmUrl;
        link.download = "sanctum-4k-deterministic.webm";
        link.click();
        URL.revokeObjectURL(webmUrl);
        setCaptureStatus("Exported 4K deterministic .webm");
      } else {
        handleScreenshot(targetW, targetH);
        setCaptureStatus("Exported 4K PNG still");
      }
    } catch (err) {
      setCaptureStatus(`4K export failed: ${err instanceof Error ? err.message : "unknown"}`);
    } finally {
      refs.applySize();
      setTimeout(() => setCaptureStatus(""), 5000);
    }
  }, [handleScreenshot]);

  /** Live 60fps 15s Record & Download (.webm) via canvas.captureStream(60) */
  const handleRecordWebm = useCallback(() => {
    const refs = sceneRefs.current;
    if (!refs || isRecording) return;
    if (typeof MediaRecorder === "undefined" || !refs.renderer.domElement.captureStream) {
      setCaptureStatus("MediaRecorder not supported in this browser");
      return;
    }

    setIsRecording(true);
    setCaptureStatus("Recording 15s @ 60fps...");
    masterTimeRef.current = 0;
    setScrubTime(null);
    setIsPlaying(true);
    unlockedFiredRef.current = false;
    insertFiredRef.current = false;

    const stream = refs.renderer.domElement.captureStream(60);
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "sanctum-doorway-15s.webm";
      a.click();
      URL.revokeObjectURL(url);
      setIsRecording(false);
      setCaptureStatus("Downloaded sanctum-doorway-15s.webm");
      setTimeout(() => setCaptureStatus(""), 5000);
    };
    recorder.start();
    window.setTimeout(() => {
      if (recorder.state === "recording") recorder.stop();
    }, (TIMELINE_DURATION + 0.2) * 1000);
  }, [isRecording]);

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
    scene.fog = new THREE.FogExp2("#0b0a12", 0.008);

    const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.1, 100);
    camera.position.set(0, 2.25, 9.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 2.52, 0);
    controls.enabled = false;

    const preset = qualityMgrRef.current.getPreset();
    const textures = createProceduralTextures(registry);
    const mats = createSanctumMaterials(textures, registry);

    const env = buildProceduralEnvironment(renderer, registry, preset.particleDensity);
    scene.environment = env.envMap;
    scene.add(env.root);

    const hemiLight = new THREE.HemisphereLight("#3b3026", "#120d0a", 0.42);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight("#ffd199", 1.35);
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
    katana.root.position.set(0, 4.32, 0.22);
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

      if (cameraModeRef.current === "cinematic") {
        controls.enabled = false;
        camera.position.set(
          sample.cameraPos.x + pointerSmooth.x * 0.4,
          sample.cameraPos.y + pointerSmooth.y * 0.22,
          sample.cameraPos.z
        );
        camera.lookAt(sample.cameraTarget);
      } else {
        controls.enabled = true;
        controls.update();
      }
      post.setFocus(sample.dofFocus);

      // Katana transform (-Z keyhole plunge + X pitch + 90-degree key turn; hides as doors open)
      katana.root.visible = sample.doorSwingRad < 0.18;
      katana.root.position.set(0, sample.katanaY, sample.katanaZ);
      katana.root.rotation.x = sample.katanaRotX;
      katana.root.rotation.y = sample.katanaRotY;
      katana.root.rotation.z = sample.katanaTiltZ;

      // Hinged Double-Leaf Gate swing
      doorsAndGears.leftDoorPivot.rotation.y = -sample.doorSwingRad;
      doorsAndGears.rightDoorPivot.rotation.y = sample.doorSwingRad;
      doorsAndGears.slotChannelMat.emissiveIntensity = sample.slotGlow;
      doorsAndGears.slotPointLight.intensity = sample.slotGlow * 1.4;

      // Locking bolts retract & amber grooves pulse
      for (const b of doorsAndGears.lockingBolts) {
        b.mesh.position.x = b.restX + b.retractDx * sample.boltRetract;
      }
      for (const gm of doorsAndGears.grooveMats) {
        gm.emissiveIntensity = 0.05 + sample.grooveGlow;
      }
      doorsAndGears.concentricRings.forEach((ring, idx) => {
        ring.rotation.z = (idx % 2 === 0 ? 1 : -1) * (Math.PI / 2 + sample.gearAngle * 0.25);
      });

      // 32 meshing gears
      for (const g of doorsAndGears.gears) {
        g.group.rotation.z = g.spec.phaseOffset + sample.gearAngle * g.spec.ratio;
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
        steamJetIntensity: sample.steamJetIntensity,
        cosmic: cosmicBlend,
      });

      reflectedTree.update(ambT, sample.treeReveal, cosmicBlend);
      post.render(ambT);
    };

    sceneRefs.current = {
      renderer,
      scene,
      camera,
      controls,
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
      } else if (isPlayingRef.current || phaseRef.current === "inserting" || phaseRef.current === "gears") {
        masterTimeRef.current = Math.min(TIMELINE_DURATION, masterTimeRef.current + deltaSec);
        callbacksRef.current.onTimelineProgress?.(masterTimeRef.current / TIMELINE_DURATION);

        if (masterTimeRef.current >= 7.0 && !insertFiredRef.current) {
          insertFiredRef.current = true;
          callbacksRef.current.onInsertComplete?.();
          callbacksRef.current.onPhaseSync?.("gears");
        }
        if (masterTimeRef.current >= 7.0 && masterTimeRef.current < 11.0) {
          const tick = Math.floor((masterTimeRef.current - 7.0) / 0.35);
          if (tick !== gearSoundTickRef.current) {
            gearSoundTickRef.current = tick;
            audioRef.current.playGearClick(1 + (tick % 4) * 0.08);
          }
        }
        if (masterTimeRef.current >= 11.0 && !doorBoomFiredRef.current) {
          doorBoomFiredRef.current = true;
          audioRef.current.playDoorBoom();
        }
        if (masterTimeRef.current >= TIMELINE_DURATION && !unlockedFiredRef.current) {
          unlockedFiredRef.current = true;
          isPlayingRef.current = false;
          setIsPlaying(false);
          if (!cinemaMode) {
            callbacksRef.current.onPhaseSync?.("open");
            callbacksRef.current.onUnlock?.();
          }
        }
      }

      if (qualityMgrRef.current.recordFrame(deltaMs, now)) {
        applySize();
      }

      applyTimelineAndRender(masterTimeRef.current, ambientTime, deltaSec);

      if (now - lastStatsReport > 250) {
        lastStatsReport = now;
        setHudTime(masterTimeRef.current);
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
      controls.dispose();
      post.dispose();
      registry.disposeAll();
      renderer.dispose();
      audioRef.current.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRefs.current = null;
    };
  }, [cinemaMode]);

  return (
    <div className="relative h-full w-full select-none bg-[#070609]">
      <div ref={containerRef} className="h-full w-full" />

      {cinemaMode && (
        <CinemaHud
          isPlaying={isPlaying}
          currentTime={scrubTime ?? hudTime}
          cameraMode={cameraMode}
          audioEnabled={audioEnabled}
          isRecording={isRecording}
          exportStatus={captureStatus}
          stats={stats}
          onTogglePlay={() => {
            setScrubTime(null);
            if (masterTimeRef.current >= TIMELINE_DURATION) {
              masterTimeRef.current = 0;
              unlockedFiredRef.current = false;
              insertFiredRef.current = false;
            }
            setIsPlaying((p) => !p);
          }}
          onReplay={() => {
            setScrubTime(null);
            masterTimeRef.current = 0;
            unlockedFiredRef.current = false;
            insertFiredRef.current = false;
            gearSoundTickRef.current = -1;
            doorBoomFiredRef.current = false;
            setIsPlaying(true);
            audioRef.current.playKatanaScrapeAndSeat();
          }}
          onScrub={(t) => {
            setIsPlaying(false);
            setScrubTime(t);
            setHudTime(t);
          }}
          onToggleCamera={() =>
            setCameraMode((m) => (m === "cinematic" ? "orbit" : "cinematic"))
          }
          onToggleAudio={() => onToggleAudio?.()}
          onRecordWebm={handleRecordWebm}
          onDeterministicExport4K={() => void handleDeterministic4KExport()}
          onDeterministicExport8K={() => void handle8KTiledCapture()}
        />
      )}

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
            Timeline Scrubber ({(scrubTime ?? hudTime).toFixed(2)}s / {TIMELINE_DURATION}s)
          </label>
          <input
            type="range"
            min={0}
            max={TIMELINE_DURATION}
            step={0.05}
            value={scrubTime ?? hudTime}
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
              onClick={() => void handle8KTiledCapture()}
              className="flex-1 border border-[#c9a24d]/35 bg-[#a62c2b]/80 py-1 text-[10px] hover:bg-[#a62c2b]"
            >
              8K Tiled Still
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
