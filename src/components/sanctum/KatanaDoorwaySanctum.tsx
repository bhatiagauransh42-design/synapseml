"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Sparkles, RotateCcw, Sword, Volume2, VolumeX } from "lucide-react";
import { RealTreeReflection3D } from "./RealTreeReflection3D";
import { cn } from "@/lib/utils";
import type { DoorwayPhase } from "./doorway3d/types";

const SanctuaryDoorway3D = dynamic(() => import("./doorway3d/SanctuaryDoorway3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#070609] text-xs uppercase tracking-[0.24em] text-[#c9a24d]">
      Awakening Sanctuary Gate...
    </div>
  ),
});

interface BranchNode {
  id: string;
  label: string;
  sub: string;
  href: string;
  xPct: number;
  yPct: number;
}

const TREE_BRANCH_NODES: BranchNode[] = [
  { id: "b1", label: "01 · Foundations & Python", sub: "Chūmon · 367 resources", href: "/stations/chumon", xPct: 28, yPct: 34 },
  { id: "b2", label: "02 · Mathematics & SVD", sub: "Taiko-bashi · Linear Algebra & Bayes", href: "/stations/bridge", xPct: 37, yPct: 21 },
  { id: "b3", label: "03 · Classical ML", sub: "East Pavilion · Trees & Ensembles", href: "/stations/pavilion", xPct: 50, yPct: 14 },
  { id: "b4", label: "04 · Deep Learning & LLMs", sub: "Pagoda · Transformers & Attention", href: "/stations/pagoda", xPct: 64, yPct: 21 },
  { id: "b5", label: "05 · Agentic AI & MCP", sub: "Hondō · Tool Loops & Swarms", href: "/stations/hondo", xPct: 72, yPct: 35 },
  { id: "b6", label: "06 · Quant, Crypto & MLOps", sub: "Katana Forge · Trading, AMM & CP", href: "/forge", xPct: 51, yPct: 28 },
];

interface GearSpec {
  id: string;
  cx: number;
  cy: number;
  r: number;
  teeth: number;
  ratio: number;
  color: string;
}

const GEARS: GearSpec[] = [
  { id: "g1", cx: 220, cy: 260, r: 62, teeth: 14, ratio: 1, color: "#c9a24d" },
  { id: "g2", cx: 332, cy: 218, r: 44, teeth: 10, ratio: -1.4, color: "#a62c2b" },
  { id: "g3", cx: 338, cy: 330, r: 52, teeth: 12, ratio: -1.16, color: "#8c6d32" },
  { id: "g4", cx: 580, cy: 260, r: 62, teeth: 14, ratio: -1, color: "#c9a24d" },
  { id: "g5", cx: 468, cy: 218, r: 44, teeth: 10, ratio: 1.4, color: "#a62c2b" },
  { id: "g6", cx: 462, cy: 330, r: 52, teeth: 12, ratio: 1.16, color: "#8c6d32" },
  { id: "g7", cx: 145, cy: 170, r: 36, teeth: 9, ratio: -1.7, color: "#6fa68e" },
  { id: "g8", cx: 655, cy: 170, r: 36, teeth: 9, ratio: 1.7, color: "#6fa68e" },
  { id: "g9", cx: 150, cy: 360, r: 40, teeth: 10, ratio: -1.5, color: "#c9a24d" },
  { id: "g10", cx: 650, cy: 360, r: 40, teeth: 10, ratio: 1.5, color: "#c9a24d" },
];

function gearPath(cx: number, cy: number, r: number, teeth: number): string {
  const inner = r * 0.82;
  const outer = r * 1.04;
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2;
    const a1 = ((i + 0.5) / (teeth * 2)) * Math.PI * 2;
    const rad = i % 2 === 0 ? outer : inner;
    pts.push(`${i === 0 ? "M" : "L"}${(cx + Math.cos(a0) * rad).toFixed(1)},${(cy + Math.sin(a0) * rad).toFixed(1)}`);
    pts.push(`L${(cx + Math.cos(a1) * rad).toFixed(1)},${(cy + Math.sin(a1) * rad).toFixed(1)}`);
  }
  pts.push("Z");
  return pts.join(" ");
}

export function KatanaDoorwaySanctum({ initialCinema = false }: { initialCinema?: boolean } = {}) {
  // phase: "locked" -> "inserting" -> "gears" -> "open"
  const [phase, setPhase] = useState<DoorwayPhase>("locked");
  const [gearAngle, setGearAngle] = useState(0);
  const [doorSplit, setDoorSplit] = useState(0); // 0..1
  const [mode, setMode] = useState<"natural" | "cosmic">("natural");
  const [activeNode, setActiveNode] = useState<BranchNode | null>(TREE_BRANCH_NODES[2]);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [useFallback2D, setUseFallback2D] = useState(false);
  const [cinemaMode, setCinemaMode] = useState(initialCinema);

  // Detect WebGL support, prefers-reduced-motion, and ?cinema=1 query param
  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (typeof window !== "undefined" && window.location.search.includes("cinema=1")) {
      setCinemaMode(true);
    }
    let hasWebgl = false;
    if (typeof document !== "undefined") {
      try {
        const c = document.createElement("canvas");
        hasWebgl = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
      } catch {
        hasWebgl = false;
      }
    }
    setUseFallback2D(Boolean(reduced || !hasWebgl));
  }, []);

  // Trigger Katana insertion -> spinning gears -> doorway opening
  const handleInsertKatana = () => {
    if (phase !== "locked") return;
    setPhase("inserting");
    if (useFallback2D) {
      setTimeout(() => setPhase("gears"), 550);
    }
  };

  // Fallback 2D gear & door animation when WebGL is unavailable or reduced-motion is on
  useEffect(() => {
    if (!useFallback2D || phase !== "gears") return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / 2200);
      setGearAngle(elapsed * 0.14);
      const splitT = Math.max(0, Math.min(1, (elapsed - 650) / 1450));
      setDoorSplit(1 - Math.pow(1 - splitT, 3));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setPhase("open");
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, useFallback2D]);

  return (
    <div className="fixed inset-0 z-40 h-dvh w-screen overflow-hidden bg-[#070609] text-[#f2eadc]">
      {/* Floating Top Sanctum Bar */}
      <div className="pointer-events-none absolute top-0 inset-x-0 z-20 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-b from-[#070609]/90 via-[#070609]/45 to-transparent px-6 py-4">
        <div className="pointer-events-auto">
          <div className="text-[10px] uppercase tracking-[0.26em] text-[#c9a24d]">
            Hidden Precinct Courtyard · Katana Mechanism
          </div>
          <h1 className="font-temple-serif text-xl sm:text-2xl font-semibold">
            {phase === "open"
              ? "The Luminous Tree & Mirror Pond"
              : "The Sealed Sanctuary Doorway"}
          </h1>
        </div>

        <div className="pointer-events-auto flex items-center gap-3">
          {!useFallback2D && (
            <button
              type="button"
              onClick={() => setAudioEnabled((v) => !v)}
              className="temple-plaque-btn text-xs"
              aria-label={audioEnabled ? "Mute Sanctuary Audio" : "Enable Sanctuary Audio"}
            >
              {audioEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#c9a24d]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#c8bca8]" />
              )}
              <span>{audioEnabled ? "Sound On" : "Sound Off"}</span>
            </button>
          )}
          {phase === "open" && (
            <>
              <button
                type="button"
                onClick={() => setMode((m) => (m === "natural" ? "cosmic" : "natural"))}
                className="temple-plaque-btn text-xs"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#c9a24d]" />
                <span>{mode === "natural" ? "Awaken Cosmic" : "Return Natural"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPhase("locked");
                  setDoorSplit(0);
                  setGearAngle(0);
                }}
                className="temple-plaque-btn text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Seal Door</span>
              </button>
            </>
          )}
          <Link href="/stations/chumon" className="temple-seal-btn">
            Return to Temple
          </Link>
        </div>
      </div>

      {/* ACT II: Full-Viewport Tree & Mirror Pond (revealed behind parting doors) */}
      <div className="relative h-full w-full overflow-hidden bg-[#070609]">
        {phase === "open" && (
          <>
            <RealTreeReflection3D mode={mode} />

            {/* Interactive Glowing Branch Nodes (6 Modules) */}
            {TREE_BRANCH_NODES.map((node) => {
              const selected = activeNode?.id === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveNode(node)}
                  style={{ left: `${node.xPct}%`, top: `${node.yPct}%` }}
                  className={cn(
                    "group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-full border transition-all",
                      selected
                        ? "scale-125 border-[#f2eadc] bg-[#a62c2b] shadow-[0_0_20px_rgba(166,44,43,0.9)]"
                        : "border-[#c9a24d] bg-[#14100d]/85 shadow-[0_0_16px_rgba(192,132,252,0.75)] group-hover:scale-110"
                    )}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#f2eadc]" />
                  </span>
                  <span className="mt-1 whitespace-nowrap bg-[#0e0c0a]/85 border border-[#c9a24d]/30 px-2 py-0.5 text-[10px] font-temple-serif text-[#f2eadc]">
                    {node.label}
                  </span>
                </button>
              );
            })}

            {/* Selected Branch Card */}
            {activeNode && (
              <div className="absolute bottom-5 left-6 right-6 sm:left-auto sm:right-6 sm:w-80 border border-[#c9a24d]/35 bg-[#100d0a]/92 p-4 shadow-2xl">
                <div className="text-[10px] uppercase tracking-[0.2em] text-[#c9a24d]">
                  Branch Portal · {mode === "cosmic" ? "Cosmic Reflection" : "Natural Canopy"}
                </div>
                <div className="font-temple-serif text-base font-semibold text-[#f2eadc] mt-1">
                  {activeNode.label}
                </div>
                <div className="text-xs text-[#c8bca8] mt-0.5">{activeNode.sub}</div>
                <div className="mt-3 flex justify-end">
                  <Link href={activeNode.href} className="temple-plaque-btn text-xs">
                    Enter Station <span className="text-[#c9a24d]">→</span>
                  </Link>
                </div>
              </div>
            )}
          </>
        )}

        {/* ACT I: Katana Doorway & Interlocking Gear Mechanism (3D Procedural + 2D Fallback) */}
        {phase !== "open" && (
          <div className="relative h-full w-full flex flex-col items-center justify-center">
            {!useFallback2D ? (
              <SanctuaryDoorway3D
                phase={phase}
                mode={mode}
                audioEnabled={audioEnabled}
                cinemaMode={cinemaMode}
                onToggleAudio={() => setAudioEnabled((v) => !v)}
                onPhaseSync={(nextPhase) => setPhase(nextPhase)}
                onUnlock={() => setPhase("open")}
              />
            ) : (
              /* Fallback 2D SVG Doorway when WebGL is unavailable or reduced-motion is active */
              <svg
                viewBox="0 0 800 520"
                className="w-full h-full max-h-[620px] select-none"
                aria-label="Katana Doorway Gear Lock"
              >
              {/* Glowing Tree Peek Behind Parting Doors */}
              <defs>
                <radialGradient id="sanctumGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(192,132,252,0.55)" />
                  <stop offset="55%" stopColor="rgba(201,162,77,0.28)" />
                  <stop offset="100%" stopColor="rgba(14,12,10,0)" />
                </radialGradient>
              </defs>
              <rect x="0" y="0" width="800" height="520" fill="#09070a" />
              <circle cx="400" cy="250" r={160 * (0.3 + doorSplit)} fill="url(#sanctumGlow)" />

              {/* Left Sliding Cedar Door */}
              <g transform={`translate(${-doorSplit * 250}, 0)`}>
                <rect x="40" y="30" width="360" height="460" fill="#17120e" stroke="#c9a24d" strokeOpacity="0.35" strokeWidth="2" />
                <line x1="80" y1="60" x2="360" y2="60" stroke="#c9a24d" strokeOpacity="0.2" />
                <line x1="80" y1="460" x2="360" y2="460" stroke="#c9a24d" strokeOpacity="0.2" />
                {GEARS.filter((g) => g.cx < 400).map((g) => (
                  <g key={g.id} transform={`rotate(${gearAngle * g.ratio}, ${g.cx}, ${g.cy})`}>
                    <path d={gearPath(g.cx, g.cy, g.r, g.teeth)} fill="#221a14" stroke={g.color} strokeWidth="1.8" />
                    <circle cx={g.cx} cy={g.cy} r={g.r * 0.35} fill="#14100d" stroke={g.color} strokeWidth="1.4" />
                    <line x1={g.cx - g.r * 0.7} y1={g.cy} x2={g.cx + g.r * 0.7} y2={g.cy} stroke={g.color} strokeWidth="1.5" />
                    <line x1={g.cx} y1={g.cy - g.r * 0.7} x2={g.cx} y2={g.cy + g.r * 0.7} stroke={g.color} strokeWidth="1.5" />
                  </g>
                ))}
              </g>

              {/* Right Sliding Cedar Door */}
              <g transform={`translate(${doorSplit * 250}, 0)`}>
                <rect x="400" y="30" width="360" height="460" fill="#17120e" stroke="#c9a24d" strokeOpacity="0.35" strokeWidth="2" />
                <line x1="440" y1="60" x2="720" y2="60" stroke="#c9a24d" strokeOpacity="0.2" />
                <line x1="440" y1="460" x2="720" y2="460" stroke="#c9a24d" strokeOpacity="0.2" />
                {GEARS.filter((g) => g.cx > 400).map((g) => (
                  <g key={g.id} transform={`rotate(${gearAngle * g.ratio}, ${g.cx}, ${g.cy})`}>
                    <path d={gearPath(g.cx, g.cy, g.r, g.teeth)} fill="#221a14" stroke={g.color} strokeWidth="1.8" />
                    <circle cx={g.cx} cy={g.cy} r={g.r * 0.35} fill="#14100d" stroke={g.color} strokeWidth="1.4" />
                    <line x1={g.cx - g.r * 0.7} y1={g.cy} x2={g.cx + g.r * 0.7} y2={g.cy} stroke={g.color} strokeWidth="1.5" />
                    <line x1={g.cx} y1={g.cy - g.r * 0.7} x2={g.cx} y2={g.cy + g.r * 0.7} stroke={g.color} strokeWidth="1.5" />
                  </g>
                ))}
              </g>

              {/* Central Katana Keyhole Receptacle */}
              <rect x="382" y="175" width="36" height="165" rx="3" fill="#0e0c0a" stroke="#c9a24d" strokeWidth="1.8" />
              <rect x="396" y="195" width="8" height="125" fill="#050403" stroke="#a62c2b" strokeWidth="1.2" />

              {/* Animated Katana Blade plunging into the Doorway Slot */}
              <g
                transform={`translate(0, ${
                  phase === "locked" ? -115 : phase === "inserting" ? -10 : -10
                })`}
                className="transition-transform duration-500 ease-out"
              >
                {/* Tsuka hilt + Tsuba guard */}
                <rect x="391" y="95" width="18" height="72" fill="#241c15" stroke="#c9a24d" strokeWidth="1.5" />
                <rect x="374" y="167" width="52" height="8" fill="#c9a24d" />
                {/* Steel blade */}
                <polygon points="395,175 405,175 403,310 400,326 397,310" fill="#f2eadc" stroke="#c9a24d" strokeWidth="0.9" />
              </g>
            </svg>
            )}

            {/* Bottom Action Prompt */}
            <div className={cn("absolute flex flex-col items-center gap-2 text-center px-4 z-20", cinemaMode ? "bottom-28" : "bottom-8")}>
              {phase === "locked" ? (
                <>
                  <p className="text-xs text-[#c8bca8]">
                    Insert the Synapse Katana into the doorway lock to turn the sanctuary gears and reveal the Reflected Tree.
                  </p>
                  <button
                    type="button"
                    onClick={handleInsertKatana}
                    className="temple-plaque-btn text-sm px-6 py-2.5"
                  >
                    <Sword className="h-4 w-4 text-[#c9a24d]" />
                    <span>Insert Katana into Doorway</span>
                  </button>
                </>
              ) : (
                <div className="text-xs uppercase tracking-[0.24em] text-[#c9a24d] animate-pulse">
                  {phase === "inserting"
                    ? "Locking Katana into Sanctuary Seal..."
                    : "Gears Turning · Opening Reflected Tree Courtyard..."}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
