"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Sparkles, RotateCcw, Sword } from "lucide-react";
import { cn } from "@/lib/utils";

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

export function KatanaDoorwaySanctum() {
  // phase: "locked" -> "inserting" -> "gears" -> "open"
  const [phase, setPhase] = useState<"locked" | "inserting" | "gears" | "open">("locked");
  const [gearAngle, setGearAngle] = useState(0);
  const [doorSplit, setDoorSplit] = useState(0); // 0..1
  const [mode, setMode] = useState<"natural" | "cosmic">("natural");
  const [activeNode, setActiveNode] = useState<BranchNode | null>(TREE_BRANCH_NODES[2]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Trigger Katana insertion -> spinning gears -> doorway opening
  const handleInsertKatana = () => {
    if (phase !== "locked") return;
    setPhase("inserting");
    setTimeout(() => setPhase("gears"), 550);
  };

  // Animate interlocking gears & parting doors
  useEffect(() => {
    if (phase !== "gears") return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / 2200);
      // Fast interlocking spin easing out as doors slide open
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
  }, [phase]);

  // Luminous Jacaranda / Cosmic Tree + Real-Time Water Reflection Canvas
  useEffect(() => {
    if (phase !== "open") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Offscreen tree buffer rendered cleanly once per mode change
    const W = 1280;
    const H = 800;
    canvas.width = W;
    canvas.height = H;
    const horizonY = Math.round(H * 0.54);

    const treeBuf = document.createElement("canvas");
    treeBuf.width = W;
    treeBuf.height = horizonY;
    const tctx = treeBuf.getContext("2d")!;

    // Seeded PRNG for deterministic lush blossoms
    let seed = mode === "cosmic" ? 9137 : 4219;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const drawStaticTree = () => {
      tctx.clearRect(0, 0, W, horizonY);
      // Sky glow behind tree
      const skyGrad = tctx.createRadialGradient(W * 0.5, horizonY * 0.52, 20, W * 0.5, horizonY * 0.52, W * 0.52);
      if (mode === "cosmic") {
        skyGrad.addColorStop(0, "rgba(139, 92, 246, 0.28)");
        skyGrad.addColorStop(0.5, "rgba(28, 16, 48, 0.25)");
        skyGrad.addColorStop(1, "rgba(10, 8, 12, 0)");
      } else {
        skyGrad.addColorStop(0, "rgba(201, 162, 77, 0.22)");
        skyGrad.addColorStop(0.5, "rgba(88, 42, 92, 0.16)");
        skyGrad.addColorStop(1, "rgba(14, 12, 10, 0)");
      }
      tctx.fillStyle = skyGrad;
      tctx.fillRect(0, 0, W, horizonY);

      // Recursive twisted dark-timber trunk & branches
      const blossomCenters: Array<{ x: number; y: number; r: number }> = [];
      const drawBranch = (x: number, y: number, len: number, angle: number, thick: number, depth: number) => {
        const x2 = x + Math.cos(angle) * len;
        const y2 = y + Math.sin(angle) * len;
        tctx.strokeStyle = mode === "cosmic" ? "#1b1426" : "#1c1510";
        tctx.lineWidth = thick;
        tctx.lineCap = "round";
        tctx.beginPath();
        tctx.moveTo(x, y);
        tctx.quadraticCurveTo(
          (x + x2) * 0.5 + (rand() - 0.5) * len * 0.18,
          (y + y2) * 0.5 + (rand() - 0.5) * len * 0.12,
          x2,
          y2
        );
        tctx.stroke();

        if (depth <= 2) {
          blossomCenters.push({ x: x2, y: y2, r: 26 + rand() * 34 });
        }
        if (depth <= 0) return;

        const spread = 0.34 + rand() * 0.2;
        drawBranch(x2, y2, len * (0.72 + rand() * 0.1), angle - spread, thick * 0.68, depth - 1);
        drawBranch(x2, y2, len * (0.7 + rand() * 0.12), angle + spread * 0.9, thick * 0.66, depth - 1);
        if (depth >= 3 && rand() > 0.35) {
          drawBranch(x2, y2, len * 0.62, angle + (rand() - 0.5) * 0.25, thick * 0.55, depth - 2);
        }
      };

      drawBranch(W * 0.5, horizonY + 8, 92, -Math.PI / 2 + 0.04, 18, 6);

      // Luminous Jacaranda / Cosmic blossom clusters
      for (const c of blossomCenters) {
        const count = mode === "cosmic" ? 24 : 20;
        for (let i = 0; i < count; i++) {
          const a = rand() * Math.PI * 2;
          const d = Math.pow(rand(), 0.55) * c.r;
          const px = c.x + Math.cos(a) * d;
          const py = c.y + Math.sin(a) * d * 0.68;
          const pr = 2.2 + rand() * 4.2;
          const palette =
            mode === "cosmic"
              ? ["rgba(192,132,252,0.88)", "rgba(129,140,248,0.82)", "rgba(244,114,182,0.75)", "rgba(242,234,220,0.85)"]
              : ["rgba(186,120,232,0.86)", "rgba(216,162,245,0.82)", "rgba(201,162,77,0.68)", "rgba(166,44,43,0.45)"];
          tctx.fillStyle = palette[Math.floor(rand() * palette.length)];
          tctx.beginPath();
          tctx.arc(px, py, pr, 0, Math.PI * 2);
          tctx.fill();
        }
      }
    };

    drawStaticTree();

    // Floating glowing petals/motes
    const petals = Array.from({ length: 46 }, (_, i) => ({
      x: (i / 46) * W,
      y: Math.random() * H,
      vx: -0.35 + Math.random() * 0.7,
      vy: 0.35 + Math.random() * 0.65,
      size: 1.8 + Math.random() * 2.6,
      phase: Math.random() * Math.PI * 2,
    }));

    let raf = 0;
    const renderFrame = (now: number) => {
      const t = now * 0.001;
      ctx.fillStyle = "#0a0807";
      ctx.fillRect(0, 0, W, H);

      // Upper courtyard sky & moon/stars in cosmic mode
      if (mode === "cosmic") {
        for (let s = 0; s < 55; s++) {
          const sx = ((s * 227) % W);
          const sy = ((s * 139) % (horizonY - 20));
          const tw = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.4 + s));
          ctx.fillStyle = `rgba(242, 234, 220, ${tw.toFixed(2)})`;
          ctx.fillRect(sx, sy, 2, 2);
        }
      }

      // Draw crisp upper tree
      ctx.drawImage(treeBuf, 0, 0);

      // Draw water pond base below horizonY
      const pondGrad = ctx.createLinearGradient(0, horizonY, 0, H);
      pondGrad.addColorStop(0, mode === "cosmic" ? "#110d1b" : "#120f0c");
      pondGrad.addColorStop(1, "#070605");
      ctx.fillStyle = pondGrad;
      ctx.fillRect(0, horizonY, W, H - horizonY);

      // Inverted water reflection scanlines with sine-wave ripple distortion
      const reflH = H - horizonY;
      const strip = 3;
      ctx.save();
      for (let dy = 0; dy < reflH; dy += strip) {
        const srcY = Math.max(0, horizonY - 1 - dy * 1.12);
        if (srcY <= 0) break;
        const depthFactor = dy / reflH;
        const waveX = Math.sin(dy * 0.14 - t * 2.4) * (1.8 + depthFactor * 7.5);
        ctx.globalAlpha = Math.max(0.06, 0.52 * (1 - depthFactor * 0.72));
        ctx.drawImage(treeBuf, 0, srcY, W, strip + 1, waveX, horizonY + dy, W, strip + 1);
      }
      ctx.restore();

      // Subtle golden waterline shimmer & ripple rings
      ctx.strokeStyle = mode === "cosmic" ? "rgba(192,132,252,0.28)" : "rgba(201,162,77,0.35)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(W, horizonY);
      ctx.stroke();

      for (let r = 0; r < 4; r++) {
        const rx = W * (0.26 + r * 0.16);
        const ry = horizonY + 45 + (r % 2) * 65;
        const rad = ((t * 28 + r * 35) % 90) + 12;
        const alpha = Math.max(0, 0.25 * (1 - rad / 102));
        ctx.strokeStyle = mode === "cosmic" ? `rgba(192,132,252,${alpha})` : `rgba(201,162,77,${alpha})`;
        ctx.beginPath();
        ctx.ellipse(rx, ry, rad, rad * 0.24, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Drifting petals
      for (const p of petals) {
        p.x = (p.x + p.vx + Math.sin(t + p.phase) * 0.4 + W) % W;
        p.y = (p.y + p.vy) % H;
        ctx.fillStyle = mode === "cosmic" ? "rgba(216,180,254,0.75)" : "rgba(216,158,240,0.72)";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size, p.size * 0.55, t + p.phase, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(renderFrame);
    };

    raf = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(raf);
  }, [phase, mode]);

  return (
    <div className="relative min-h-[82vh] w-full overflow-hidden border border-[#c9a24d]/25 bg-[#0e0c0a] text-[#f2eadc]">
      {/* Top Sanctum Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#c9a24d]/20 bg-[#120f0c] px-6 py-4">
        <div>
          <div className="text-[10px] uppercase tracking-[0.26em] text-[#c9a24d]">
            Hidden Precinct Courtyard · Katana Mechanism
          </div>
          <h1 className="font-temple-serif text-xl sm:text-2xl font-semibold">
            {phase === "open"
              ? "The Luminous Tree & Mirror Pond"
              : "The Sealed Sanctuary Doorway"}
          </h1>
        </div>

        <div className="flex items-center gap-3">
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

      {/* ACT II: The Tree Reflection in Water (revealed behind parting doors) */}
      <div className="relative h-[660px] w-full overflow-hidden bg-[#0a0807]">
        {phase === "open" && (
          <>
            <canvas
              ref={canvasRef}
              className="h-full w-full object-cover"
              aria-label="Luminous Courtyard Tree and Water Reflection"
            />

            {/* Courtyard Eaves Vignette Frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 border-[14px] border-[#14100d]/90 shadow-[inset_0_0_80px_rgba(10,8,7,0.85)]"
            />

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

        {/* ACT I: Katana Doorway & Interlocking Gear Mechanism */}
        {phase !== "open" && (
          <div className="relative h-full w-full flex flex-col items-center justify-center">
            {/* Left & Right Parting Cedar Doors with Moving Gears */}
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

            {/* Bottom Action Prompt */}
            <div className="absolute bottom-8 flex flex-col items-center gap-2 text-center px-4">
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
