"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { COURSES_META, type CourseId } from "@/lib/courses/schema";

type IntroBeat =
  | "BLACK"
  | "KATANA"
  | "SMOKE"
  | "CLOUDS"
  | "SCROLL"
  | "STRIKE_1"
  | "STRIKE_2"
  | "CHOOSE"
  | "TRANSITION";

const COURSE_DETAILS: Array<{
  id: CourseId;
  modules: number;
  hours: number;
  tagline: string;
}> = [
  { id: "ml", modules: 8, hours: 85, tagline: "First-principles math, classical ML, deep nets, transformers & MLOps." },
  { id: "quant", modules: 7, hours: 70, tagline: "Stochastic calculus, Black-Scholes, Greeks, Markowitz & walk-forward alpha." },
  { id: "cp", modules: 9, hours: 90, tagline: "CSES-ordered algorithms, C++17 STL, DP, graphs, trees & number theory." },
];

function createItoNormalTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "rgb(128,128,255)";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "rgb(185,185,255)";
  ctx.lineWidth = 6;
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 128, 128); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i + 128, 0); ctx.lineTo(i, 128); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 8);
  return tex;
}

function createBlackRedSayaTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  // Glossy obsidian-black lacquer base
  ctx.fillStyle = "#070709";
  ctx.fillRect(0, 0, 512, 128);

  // Subtle crimson-red lacquer streaks & dragon-ember mottling like the reference saya
  ctx.fillStyle = "rgba(158, 18, 22, 0.72)";
  for (let i = 0; i < 14; i++) {
    const x = 35 + i * 33;
    const y = 44 + ((i * 29) % 42);
    ctx.beginPath();
    ctx.ellipse(x, y, 22, 4.5, (i % 3) * 0.12 - 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createRedBlackItoColorTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  // Ivory/white samegawa ray-skin base visible through the diamond windows
  ctx.fillStyle = "#ebe3d5";
  ctx.fillRect(0, 0, 256, 128);

  // Alternating crimson-red & obsidian-black diamond-braided tsuka-ito
  for (let i = -128; i < 384; i += 32) {
    const isRed = Math.floor(i / 32) % 2 === 0;
    ctx.strokeStyle = isRed ? "#9e1418" : "#111114";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();

    ctx.strokeStyle = isRed ? "#111114" : "#9e1418";
    ctx.beginPath();
    ctx.moveTo(i + 128, 0);
    ctx.lineTo(i, 128);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function createRedFlameBladeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  // Darkened blackened-steel shinogi-ji spine
  ctx.fillStyle = "#14151a";
  ctx.fillRect(0, 0, 512, 128);

  // Metallic specular ridge highlight along spine
  ctx.fillStyle = "#3a3d46";
  ctx.fillRect(0, 14, 512, 10);

  // Vivid crimson-red sawtooth flame hamon along the cutting edge
  ctx.fillStyle = "#9c1416";
  ctx.beginPath();
  ctx.moveTo(0, 128);
  for (let x = 0; x <= 512; x += 16) {
    const peak = 54 + Math.sin(x * 0.25) * 10;
    ctx.lineTo(x + 8, peak);
    ctx.lineTo(x + 16, 102);
  }
  ctx.lineTo(512, 128);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoughnessTexture(baseVal: number, streakAmp: number): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = `rgb(${baseVal},${baseVal},${baseVal})`;
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = Math.max(12, Math.min(240, Math.round(baseVal + Math.sin(y * 0.4) * streakAmp + ((y * 37) % 19) - 9)));
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createFlameEmissiveTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = "#ff2b1a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 108);
  for (let x = 0; x <= 512; x += 16) {
    const peak = 58 + Math.sin(x * 0.25) * 10;
    ctx.lineTo(x + 8, peak);
    ctx.lineTo(x + 16, 102);
  }
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

class IntroAudioSynth {
  private ctx: AudioContext | null = null;
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AC) this.ctx = new AC();
  }
  playShing() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(3200, now + 0.35);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.08, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.48);
  }
  playSlash() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const len = this.ctx.sampleRate * 0.25;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.25);
    const g = this.ctx.createGain();
    g.gain.value = 0.22;
    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(now);
  }
  playSealCrack() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.22);
    g.gain.setValueAtTime(0.25, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }
  dispose() {
    this.ctx?.close().catch(() => {});
    this.ctx = null;
  }
}

export function CinematicIntro3D() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mountRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<IntroAudioSynth | null>(null);
  const beatRef = useRef<IntroBeat>("BLACK");

  const [beat, setBeat] = useState<IntroBeat>("BLACK");
  const [canSkip, setCanSkip] = useState(false);
  const [hoveredCourse, setHoveredCourse] = useState<CourseId | null>(null);
  const [slashTrail, setSlashTrail] = useState<string>("");
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  const setBeatSync = useCallback((b: IntroBeat) => {
    beatRef.current = b;
    setBeat(b);
  }, []);

  useEffect(() => {
    router.prefetch("/temple");
    try {
      const seen = localStorage.getItem("synapse_intro_seen");
      if (seen) setCanSkip(true);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const mode = searchParams.get("mode");
      const replay = searchParams.get("replay");
      if (reduced || mode === "choose") {
        setBeatSync("CHOOSE");
      } else if (!replay && seen && searchParams.get("forceIntro") !== "1") {
        setCanSkip(true);
      }
    } catch {
      // ignore
    }
  }, [router, searchParams, setBeatSync]);

  // Director timeline progression
  useEffect(() => {
    if (beat === "CHOOSE" || beat === "TRANSITION" || beat === "SCROLL" || beat === "STRIKE_1" || beat === "STRIKE_2") {
      return;
    }
    const durations: Partial<Record<IntroBeat, { next: IntroBeat; ms: number }>> = {
      BLACK: { next: "KATANA", ms: 1400 },
      KATANA: { next: "SMOKE", ms: 4200 },
      SMOKE: { next: "CLOUDS", ms: 2200 },
      CLOUDS: { next: "SCROLL", ms: 4200 },
    };
    const cfg = durations[beat];
    if (!cfg) return;
    if (beat === "KATANA") audioRef.current?.playShing();

    const slashTimers: number[] = [];
    if (beat === "CLOUDS") {
      const trails = [
        "M 160 150 Q 720 430 1280 750",
        "M 1280 160 Q 720 440 160 740",
        "M 100 450 Q 720 410 1340 450",
        "M 260 110 Q 720 450 1180 790",
        "M 1220 340 Q 720 460 220 560",
      ];
      [150, 900, 1650, 2400, 3150].forEach((delay, idx) => {
        slashTimers.push(
          window.setTimeout(() => {
            audioRef.current?.playSlash();
            setSlashTrail(trails[idx]);
            window.setTimeout(() => setSlashTrail(""), 300);
          }, delay)
        );
      });
    }

    const t = window.setTimeout(() => setBeatSync(cfg.next), cfg.ms);
    return () => {
      window.clearTimeout(t);
      slashTimers.forEach((id) => window.clearTimeout(id));
    };
  }, [beat, setBeatSync]);

  // Trigger seal strikes
  const handleStrike = useCallback(() => {
    audioRef.current?.unlock();
    if (beatRef.current === "SCROLL") {
      audioRef.current?.playSealCrack();
      setBeatSync("STRIKE_1");
    } else if (beatRef.current === "STRIKE_1") {
      audioRef.current?.playSlash();
      setBeatSync("STRIKE_2");
      window.setTimeout(() => setBeatSync("CHOOSE"), 800);
    }
  }, [setBeatSync]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        if (beatRef.current === "SCROLL" || beatRef.current === "STRIKE_1") {
          e.preventDefault();
          handleStrike();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleStrike]);

  // Three.js procedural scene + adaptive quality + full disposal
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    audioRef.current = new IntroAudioSynth();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      setBeatSync("CHOOSE");
      return;
    }
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050507);
    scene.fog = new THREE.FogExp2(0x060508, 0.085);
    const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 0.35, 4.8);

    // Image-Based Lighting (PMREM procedural HDR-like studio environment)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0b080a);
    const warmPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 4),
      new THREE.MeshBasicMaterial({ color: 0xffd28a, side: THREE.DoubleSide })
    );
    warmPanel.position.set(2.5, 3.0, 2.5);
    warmPanel.lookAt(0, 0, 0);
    const crimsonPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 3),
      new THREE.MeshBasicMaterial({ color: 0xc4201c, side: THREE.DoubleSide })
    );
    crimsonPanel.position.set(-3.2, 1.4, -1.8);
    crimsonPanel.lookAt(0, 0, 0);
    const coolPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 3),
      new THREE.MeshBasicMaterial({ color: 0x6b92d4, side: THREE.DoubleSide })
    );
    coolPanel.position.set(-2.5, 3.2, 3.0);
    coolPanel.lookAt(0, 0, 0);
    envScene.add(warmPanel, crimsonPanel, coolPanel);
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Soft-shadow key spotlight + cool fill + warm under-rim
    const rimLight = new THREE.SpotLight(0xffcf77, 24, 24, Math.PI / 4, 0.65);
    rimLight.position.set(2.5, 3.4, 2.4);
    rimLight.castShadow = true;
    rimLight.shadow.mapSize.set(2048, 2048);
    rimLight.shadow.bias = -0.0004;
    scene.add(rimLight);
    const fillLight = new THREE.DirectionalLight(0x88aadd, 1.6);
    fillLight.position.set(-3, 1.8, 2.4);
    scene.add(fillLight);
    const crimsonRim = new THREE.PointLight(0xd92620, 1.8, 12);
    crimsonRim.position.set(-2.4, 1.6, 1.8);
    scene.add(crimsonRim);

    // Planar Reflection wet obsidian stone floor + shadow catcher
    const reflectorGeo = new THREE.PlaneGeometry(14, 10);
    const floorReflector = new Reflector(reflectorGeo, {
      clipBias: 0.003,
      textureWidth: 1024,
      textureHeight: 1024,
      color: 0x161414,
    });
    floorReflector.rotation.x = -Math.PI / 2;
    floorReflector.position.y = -0.78;
    scene.add(floorReflector);

    const floorRoughTex = createRoughnessTexture(64, 28);
    const floorOverlayGeo = new THREE.PlaneGeometry(14, 10);
    const floorOverlayMat = new THREE.MeshPhysicalMaterial({
      color: 0x090809,
      roughnessMap: floorRoughTex,
      roughness: 0.24,
      metalness: 0.22,
      clearcoat: 0.85,
      transparent: true,
      opacity: 0.78,
    });
    const floorOverlay = new THREE.Mesh(floorOverlayGeo, floorOverlayMat);
    floorOverlay.rotation.x = -Math.PI / 2;
    floorOverlay.position.y = -0.775;
    floorOverlay.receiveShadow = true;
    scene.add(floorOverlay);

    // High-Poly Katana & Saya group with PBR albedo, normal, roughness & emissive maps
    const katanaGroup = new THREE.Group();
    const itoTex = createItoNormalTexture();
    const sayaTex = createBlackRedSayaTexture();
    const itoColorTex = createRedBlackItoColorTexture();
    const bladeTex = createRedFlameBladeTexture();
    const bladeEmissiveTex = createFlameEmissiveTexture();
    const lacquerRoughTex = createRoughnessTexture(28, 12);
    const steelRoughTex = createRoughnessTexture(44, 18);

    const lacquerMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: sayaTex,
      roughnessMap: lacquerRoughTex,
      emissiveMap: sayaTex,
      emissive: new THREE.Color(0x5a0d10),
      emissiveIntensity: 0.45,
      roughness: 0.14,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    const steelMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: bladeTex,
      roughnessMap: steelRoughTex,
      emissiveMap: bladeEmissiveTex,
      emissive: new THREE.Color(0xff3322),
      emissiveIntensity: 0.95,
      metalness: 0.94,
      roughness: 0.18,
      anisotropy: 0.8,
      clearcoat: 0.5,
    });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6bc4e,
      roughnessMap: steelRoughTex,
      metalness: 0.96,
      roughness: 0.2,
      anisotropy: 0.7,
    });
    const darkIronMat = new THREE.MeshPhysicalMaterial({
      color: 0x18181d,
      roughnessMap: steelRoughTex,
      metalness: 0.88,
      roughness: 0.36,
    });
    const itoMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: itoColorTex,
      roughness: 0.78,
      normalMap: itoTex,
      sheen: 0.45,
      sheenColor: new THREE.Color(0xc42828),
    });
    const sageoMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: itoColorTex,
      roughness: 0.8,
      sheen: 0.4,
    });

    // High-poly curved saya (48 curveSegments, 8 bevelSegments)
    const sayaShape = new THREE.Shape();
    sayaShape.moveTo(-2.1, -0.045);
    sayaShape.quadraticCurveTo(-0.7, -0.095, 0.72, -0.042);
    sayaShape.lineTo(0.72, 0.044);
    sayaShape.quadraticCurveTo(-0.7, -0.01, -2.1, 0.038);
    sayaShape.closePath();
    const sayaGeo = new THREE.ExtrudeGeometry(sayaShape, {
      depth: 0.048,
      curveSegments: 48,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.008,
      bevelSegments: 8,
    });
    sayaGeo.translate(0, 0, -0.024);
    const sayaMesh = new THREE.Mesh(sayaGeo, lacquerMat);
    sayaMesh.castShadow = true;

    // High-poly braided sageo cord knot near mouth of saya
    const sageoGeo = new THREE.TorusGeometry(0.068, 0.022, 24, 48);
    const sageoMesh = new THREE.Mesh(sageoGeo, sageoMat);
    sageoMesh.position.set(0.32, -0.01, 0);
    sageoMesh.rotation.y = Math.PI / 2;
    sageoMesh.castShadow = true;
    const sageoTailGeo = new THREE.BoxGeometry(0.38, 0.05, 0.022, 8, 2, 2);
    const sageoTail = new THREE.Mesh(sageoTailGeo, sageoMat);
    sageoTail.position.set(0.18, -0.1, 0.02);
    sageoTail.rotation.z = 0.42;
    sageoTail.castShadow = true;
    katanaGroup.add(sayaMesh, sageoMesh, sageoTail);

    const bladeGroup = new THREE.Group();
    // High-poly curved blackened blade with crimson flame hamon (48 curveSegments, 6 bevelSegments)
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-1.95, -0.022);
    bladeShape.quadraticCurveTo(-0.6, -0.068, 0.72, -0.028);
    bladeShape.lineTo(0.72, 0.026);
    bladeShape.quadraticCurveTo(-0.6, -0.012, -1.85, 0.022);
    bladeShape.lineTo(-1.95, -0.022);
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.012,
      curveSegments: 48,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 6,
    });
    bladeGeo.translate(0, 0, -0.006);
    const bladeMesh = new THREE.Mesh(bladeGeo, steelMat);
    bladeMesh.castShadow = true;

    // Polished brass/gold habaki collar
    const habakiGeo = new THREE.BoxGeometry(0.095, 0.064, 0.032, 4, 4, 4);
    const habakiMesh = new THREE.Mesh(habakiGeo, goldMat);
    habakiMesh.position.set(0.70, -0.002, 0);
    habakiMesh.castShadow = true;

    // High-poly dark iron sukashi tsuba guard with symmetric cutouts
    const tsubaShape = new THREE.Shape();
    tsubaShape.absarc(0, 0, 0.138, 0, Math.PI * 2, false);
    const hole1 = new THREE.Path();
    hole1.absarc(0.062, 0, 0.026, 0, Math.PI * 2, true);
    const hole2 = new THREE.Path();
    hole2.absarc(-0.062, 0, 0.026, 0, Math.PI * 2, true);
    tsubaShape.holes.push(hole1, hole2);
    const tsubaGeo = new THREE.ExtrudeGeometry(tsubaShape, {
      depth: 0.018,
      curveSegments: 64,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 6,
    });
    const tsubaMesh = new THREE.Mesh(tsubaGeo, darkIronMat);
    tsubaMesh.rotation.y = Math.PI / 2;
    tsubaMesh.position.set(0.75, 0, 0);
    tsubaMesh.castShadow = true;

    // High-poly 64-segment tsuka hilt + kashira pommel
    const tsukaGeo = new THREE.CylinderGeometry(0.035, 0.038, 0.88, 64, 16);
    const tsukaMesh = new THREE.Mesh(tsukaGeo, itoMat);
    tsukaMesh.rotation.z = Math.PI / 2;
    tsukaMesh.position.set(1.20, 0, 0);
    tsukaMesh.castShadow = true;
    const kashiraGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.048, 48);
    const kashiraMesh = new THREE.Mesh(kashiraGeo, darkIronMat);
    kashiraMesh.rotation.z = Math.PI / 2;
    kashiraMesh.position.set(1.65, 0, 0);
    kashiraMesh.castShadow = true;

    bladeGroup.add(bladeMesh, habakiMesh, tsubaMesh, tsukaMesh, kashiraMesh);
    katanaGroup.add(bladeGroup);
    scene.add(katanaGroup);

    // GPU Shader Particles (420 glowing embers & golden dust motes)
    const particleCount = 420;
    const pPositions = new Float32Array(particleCount * 3);
    const pSeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (((i * 73) % 100) / 100 - 0.5) * 9.0;
      pPositions[i * 3 + 1] = (((i * 37) % 100) / 100 - 0.25) * 4.5;
      pPositions[i * 3 + 2] = (((i * 19) % 100) / 100 - 0.5) * 5.0;
      pSeeds[i] = (i * 0.6180339) % 1.0;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute("aSeed", new THREE.BufferAttribute(pSeeds, 1));
    const particleUniforms = { uTime: { value: 0 } };
    const particleMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: particleUniforms,
      vertexShader: `
        attribute float aSeed;
        uniform float uTime;
        varying float vAlpha;
        varying float vKind;
        void main() {
          vec3 pos = position;
          pos.y = mod(pos.y + uTime * (0.14 + aSeed * 0.22) + 1.5, 4.5) - 1.2;
          pos.x += sin(uTime * 0.8 + aSeed * 12.0) * 0.22;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = clamp((16.0 + aSeed * 22.0) / -mv.z, 2.0, 9.0);
          vAlpha = 0.35 + 0.55 * sin(uTime * 2.2 + aSeed * 18.0) * 0.5 + 0.25;
          vKind = aSeed;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        varying float vKind;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float glow = smoothstep(0.5, 0.05, d);
          vec3 col = mix(vec3(1.0, 0.72, 0.28), vec3(1.0, 0.24, 0.16), step(0.65, vKind));
          gl_FragColor = vec4(col, glow * vAlpha);
        }
      `,
    });
    const gpuParticles = new THREE.Points(particleGeo, particleMat);
    scene.add(gpuParticles);

    // Post-processing: EffectComposer + RenderPass + UnrealBloomPass + OutputPass (ACES)
    const composer = new EffectComposer(renderer);
    composer.setSize(container.clientWidth, container.clientHeight);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth, container.clientHeight),
      0.48,
      0.55,
      0.72
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    // Volumetric FBM Smoke full-screen shader plane with katana-cleave cuts
    const smokeUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uCleave: { value: 0 },
      uFlash: { value: 0 },
    };
    const smokeMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: smokeUniforms,
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
      fragmentShader: `
        uniform float uTime; uniform float uOpacity; uniform float uCleave; uniform float uFlash; varying vec2 vUv;
        float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        float noise(vec2 p){
          vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y);
        }
        float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<4;i++){v+=a*noise(p); p*=2.02; a*=0.5;} return v; }
        void main(){
          vec2 p = vUv - 0.5;
          float d1 = abs(p.x * 0.65 + p.y * 0.76);
          float d2 = abs(p.x * 0.65 - p.y * 0.76);
          float d3 = abs(p.y);
          float cut1 = smoothstep(0.0, 0.28 * clamp(uCleave * 3.0, 0.0, 1.0), d1);
          float cut2 = smoothstep(0.0, 0.30 * clamp((uCleave - 0.33) * 3.0, 0.0, 1.0), d2);
          float cut3 = smoothstep(0.0, 0.45 * clamp((uCleave - 0.66) * 3.0, 0.0, 1.0), d3);
          float parted = (uCleave > 0.01 ? cut1 : 1.0) * (uCleave > 0.33 ? cut2 : 1.0) * (uCleave > 0.66 ? cut3 : 1.0);
          float n = fbm(vUv*3.5 + vec2(uTime*0.25, -uTime*0.18));
          vec3 col = mix(vec3(0.05,0.04,0.04), vec3(0.78,0.68,0.52), n*0.75) + vec3(1.0, 0.85, 0.55) * uFlash * 0.45;
          gl_FragColor = vec4(col, parted * uOpacity * smoothstep(0.15, 0.95, n + uOpacity*0.4));
        }
      `,
    });
    const smokePlane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), smokeMat);
    smokePlane.frustumCulled = false;
    scene.add(smokePlane);

    let raf = 0;
    let lastTime = performance.now();
    let slowFrames = 0;
    const startTime = lastTime;

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      const t = (now - startTime) / 1000;

      // Adaptive quality fallback
      if (dt > 0.045) {
        slowFrames++;
        if (slowFrames > 15 && dpr > 1) {
          dpr = 1;
          renderer.setPixelRatio(1);
        }
      }

      const b = beatRef.current;
      smokeUniforms.uTime.value = t;
      particleUniforms.uTime.value = t;
      katanaGroup.visible = b === "KATANA" || b === "SMOKE" || b === "CLOUDS";

      if (b === "BLACK") {
        smokeUniforms.uOpacity.value = 0;
        smokeUniforms.uCleave.value = 0;
        smokeUniforms.uFlash.value = 0;
      } else if (b === "KATANA") {
        camera.position.set(Math.sin(t * 0.4) * 0.45, 0.25, 3.8 - Math.min(t * 0.2, 0.8));
        camera.lookAt(0, 0, 0);
        const draw = Math.max(0, Math.sin((t - 1.4) * 1.4));
        bladeGroup.position.x = draw * 1.45;
        katanaGroup.rotation.y = Math.sin(t * 0.5) * 0.25;
        smokeUniforms.uOpacity.value = 0.05;
        smokeUniforms.uCleave.value = 0;
      } else if (b === "SMOKE") {
        smokeUniforms.uOpacity.value = Math.min(1.0, smokeUniforms.uOpacity.value + dt * 0.9);
        smokeUniforms.uCleave.value = 0;
      } else if (b === "CLOUDS") {
        smokeUniforms.uCleave.value = Math.min(1.0, smokeUniforms.uCleave.value + dt * 0.25);
        smokeUniforms.uOpacity.value = Math.max(0.0, smokeUniforms.uOpacity.value - dt * 0.25);
        const pulse = Math.abs(Math.sin(smokeUniforms.uCleave.value * Math.PI * 5.0));
        smokeUniforms.uFlash.value = Math.pow(pulse, 4.0);
        bladeGroup.position.x = 1.6;
        // Katana & camera stay completely still while 5 slash arcs cleave the clouds
        katanaGroup.rotation.set(0, 0, 0.12);
        katanaGroup.position.set(0, 0, 0);
        camera.position.set(0, 0.35, 3.6);
        camera.lookAt(0, 0, 0);
      } else {
        smokeUniforms.uOpacity.value = Math.max(0, smokeUniforms.uOpacity.value - dt * 0.9);
        smokeUniforms.uFlash.value = 0;
        katanaGroup.position.x = 0;
        camera.position.x = 0;
        camera.position.y = 0.35;
      }

      composer.render();
    };
    raf = requestAnimationFrame(animate);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      composer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      reflectorGeo.dispose();
      floorReflector.dispose();
      floorOverlayGeo.dispose();
      floorOverlayMat.dispose();
      floorRoughTex.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      lacquerRoughTex.dispose();
      steelRoughTex.dispose();
      bladeEmissiveTex.dispose();
      composer.dispose();
      sayaGeo.dispose();
      sageoGeo.dispose();
      sageoTailGeo.dispose();
      bladeGeo.dispose();
      habakiGeo.dispose();
      tsubaGeo.dispose();
      tsukaGeo.dispose();
      kashiraGeo.dispose();
      lacquerMat.dispose();
      steelMat.dispose();
      goldMat.dispose();
      darkIronMat.dispose();
      itoMat.dispose();
      sageoMat.dispose();
      itoTex.dispose();
      sayaTex.dispose();
      itoColorTex.dispose();
      bladeTex.dispose();
      smokePlane.geometry.dispose();
      smokeMat.dispose();
      envRT.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      audioRef.current?.dispose();
    };
  }, [setBeatSync]);

  const selectCourse = (id: CourseId) => {
    try {
      localStorage.setItem("synapse_chosen_course", id);
      localStorage.setItem("synapse_intro_seen", "1");
    } catch {
      // ignore
    }
    setBeatSync("TRANSITION");
    window.setTimeout(() => {
      router.push("/temple");
    }, 550);
  };

  return (
    <div
      className="relative w-screen h-[100dvh] overflow-hidden bg-[#050506] text-[#f2eadc] select-none"
      onClick={() => audioRef.current?.unlock()}
      onPointerDown={(e) => {
        dragStartRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        if (!dragStartRef.current) return;
        const dx = e.clientX - dragStartRef.current.x;
        const dy = e.clientY - dragStartRef.current.y;
        if (Math.hypot(dx, dy) > 40 && (beat === "SCROLL" || beat === "STRIKE_1")) {
          setSlashTrail(`M ${dragStartRef.current.x} ${dragStartRef.current.y} L ${e.clientX} ${e.clientY}`);
          window.setTimeout(() => setSlashTrail(""), 300);
          handleStrike();
        }
        dragStartRef.current = null;
      }}
    >
      <div ref={mountRef} className="absolute inset-0" />

      {slashTrail && (
        <svg className="pointer-events-none absolute inset-0 w-full h-full z-30">
          <path d={slashTrail} stroke="#ffe29a" strokeWidth="4" strokeLinecap="round" fill="none" />
        </svg>
      )}

      {beat === "BLACK" && (
        <div className="absolute inset-0 flex items-end justify-center pb-14 pointer-events-none">
          <span className="text-xs uppercase tracking-[0.28em] text-[#c9a24d]/70 animate-pulse">
            Click anywhere to awaken sound
          </span>
        </div>
      )}

      {(beat === "SCROLL" || beat === "STRIKE_1" || beat === "STRIKE_2") && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6">
          <div
            className={`relative w-full max-w-md border-2 border-[#c9a24d]/60 bg-[#18130e]/95 p-8 text-center transition-all duration-500 ${
              beat === "STRIKE_1" ? "animate-pulse border-[#e07a5f]" : beat === "STRIKE_2" ? "scale-105 opacity-0" : ""
            }`}
          >
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#c9a24d] bg-[#a62c2b] shadow-lg">
              <span className="font-temple-serif text-2xl text-[#f2eadc]">
                {beat === "STRIKE_1" ? "裂" : "印"}
              </span>
            </div>
            <h2 className="font-temple-serif text-2xl text-[#f2eadc]">
              {beat === "STRIKE_1" ? "The Seal Cracks — Strike Once More" : "Sealed Sanctuary Scroll"}
            </h2>
            <p className="mt-2 text-xs text-[#c8bca8]">
              Swipe across the screen or press <kbd className="border border-[#c9a24d]/40 px-1.5 py-0.5 text-[#c9a24d]">Space</kbd> to cut the seal.
            </p>
            <button
              type="button"
              onClick={handleStrike}
              className="mt-6 bg-[#a62c2b] hover:bg-[#b83534] px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-[#f2eadc]"
            >
              {beat === "STRIKE_1" ? "Final Strike" : "Strike Seal"}
            </button>
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={() => router.push("/schools")}
                className="border border-[#c9a24d]/40 bg-[#14110e]/90 px-5 py-2 text-xs uppercase tracking-[0.2em] text-[#c9a24d] hover:border-[#c9a24d]"
              >
                Open Full 12-School Blueprint →
              </button>
            </div>
          </div>
        </div>
      )}

      {beat === "CHOOSE" && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/65 px-4 py-8 overflow-y-auto">
          <div className="max-w-5xl w-full space-y-6 text-center">
            <div className="space-y-2">
              <div className="text-xs uppercase tracking-[0.3em] text-[#c9a24d]">Unroll Your Path</div>
              <h1 className="font-temple-serif text-3xl sm:text-5xl text-[#f2eadc]">Choose Your Discipline</h1>
              <p className="text-xs text-[#c8bca8] min-h-[1.25rem]">
                {hoveredCourse
                  ? COURSE_DETAILS.find((c) => c.id === hoveredCourse)?.tagline
                  : "Hover a scroll to inspect its curriculum, or select to enter the Golden Temple."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
              {COURSE_DETAILS.map((c) => {
                const meta = COURSES_META[c.id];
                return (
                  <button
                    key={c.id}
                    type="button"
                    onMouseEnter={() => setHoveredCourse(c.id)}
                    onFocus={() => setHoveredCourse(c.id)}
                    onClick={() => selectCourse(c.id)}
                    className="group border border-[#c9a24d]/35 bg-[#14110e]/95 p-6 hover:border-[#c9a24d] hover:-translate-y-1 transition-all space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-temple-serif text-3xl text-[#c9a24d]">{meta.kanji}</span>
                      <span className="text-[11px] font-mono text-[#9c8e78]">
                        {c.modules} halls · {c.hours} hrs
                      </span>
                    </div>
                    <div>
                      <h2 className="font-temple-serif text-xl text-[#f2eadc] group-hover:text-[#c9a24d] transition-colors">
                        {meta.title}
                      </h2>
                      <p className="mt-2 text-xs text-[#b5aa97] leading-relaxed">{c.tagline}</p>
                    </div>
                    <div className="pt-2 text-xs uppercase tracking-widest text-[#e07a5f]">
                      Enter Sanctuary →
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={() => router.push("/schools")}
                className="border border-[#c9a24d]/40 bg-[#14110e]/90 px-5 py-2 text-xs uppercase tracking-[0.2em] text-[#c9a24d] hover:border-[#c9a24d]"
              >
                Open Full 12-School Blueprint →
              </button>
            </div>
          </div>
        </div>
      )}

      {beat === "TRANSITION" && (
        <div className="fixed inset-0 z-50 bg-[#050506] animate-pulse flex items-center justify-center">
          <span className="font-temple-serif text-xl tracking-[0.3em] text-[#c9a24d]">ENTERING SANCTUARY...</span>
        </div>
      )}

      {canSkip && beat !== "CHOOSE" && beat !== "TRANSITION" && (
        <button
          type="button"
          onClick={() => setBeatSync("CHOOSE")}
          className="fixed bottom-5 right-5 z-30 border border-[#c9a24d]/40 bg-[#14110e]/85 px-4 py-1.5 text-xs uppercase tracking-widest text-[#c9a24d] hover:border-[#c9a24d]"
        >
          Skip Intro →
        </button>
      )}
    </div>
  );
}
