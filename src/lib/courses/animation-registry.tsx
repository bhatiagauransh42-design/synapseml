"use client";

import React, { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

export interface ChalkAnimProps {
  animationId: string;
}

function drawChalkGrid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#101512";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(242, 234, 220, 0.06)";
  ctx.lineWidth = 1;
  for (let x = 32; x < w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 32; y < h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}

function PythonMemoryAnim() {
  const [xVal, setXVal] = useState(42);
  const [rebound, setRebound] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = c.width, h = c.height;
    drawChalkGrid(ctx, w, h);

    ctx.fillStyle = "#f2eadc";
    ctx.font = "13px monospace";
    ctx.fillText("Chalk Board — Python Name Binding (int is immutable)", 20, 28);

    // Name boxes
    ctx.strokeStyle = "#c9a24d";
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 70, 120, 44);
    ctx.fillStyle = "#c9a24d";
    ctx.fillText("name: x", 56, 97);

    ctx.strokeRect(40, 150, 120, 44);
    ctx.fillText("name: y", 56, 177);

    // Object 1
    ctx.strokeStyle = "#6fa68e";
    ctx.strokeRect(320, 150, 170, 44);
    ctx.fillStyle = "#f2eadc";
    ctx.fillText(`int(${xVal})  @0x100`, 334, 177);

    if (rebound > 0) {
      ctx.strokeStyle = "#e07a5f";
      ctx.strokeRect(320, 70, 170, 44);
      ctx.fillStyle = "#e07a5f";
      ctx.fillText(`int(${xVal + rebound})  @0x240`, 334, 97);

      // Arrows
      ctx.strokeStyle = "#e07a5f";
      ctx.beginPath(); ctx.moveTo(160, 92); ctx.lineTo(318, 92); ctx.stroke();
      ctx.strokeStyle = "#6fa68e";
      ctx.beginPath(); ctx.moveTo(160, 172); ctx.lineTo(318, 172); ctx.stroke();
    } else {
      ctx.strokeStyle = "#6fa68e";
      ctx.beginPath(); ctx.moveTo(160, 92); ctx.lineTo(318, 172); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(160, 172); ctx.lineTo(318, 172); ctx.stroke();
    }
  }, [xVal, rebound]);

  return (
    <div className="space-y-4">
      <canvas ref={canvasRef} width={560} height={240} className="w-full max-w-2xl border border-[#c9a24d]/30 rounded" />
      <div className="flex flex-wrap items-center gap-6 text-xs text-[#c8bca8]">
        <label className="flex items-center gap-2">
          Initial x: <span className="text-[#c9a24d] font-mono">{xVal}</span>
          <input type="range" min={1} max={90} value={xVal} onChange={(e) => setXVal(Number(e.target.value))} className="accent-[#c9a24d]" />
        </label>
        <label className="flex items-center gap-2">
          Rebind delta (+): <span className="text-[#e07a5f] font-mono">{rebound}</span>
          <input type="range" min={0} max={20} value={rebound} onChange={(e) => setRebound(Number(e.target.value))} className="accent-[#a62c2b]" />
        </label>
        <button type="button" onClick={() => { setXVal(42); setRebound(1); }} className="inline-flex items-center gap-1 border border-[#c9a24d]/30 px-2.5 py-1 text-[#f2eadc] hover:border-[#c9a24d]">
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>
    </div>
  );
}

function GradientDescentAnim() {
  const [lr, setLr] = useState(0.2);
  const [steps, setSteps] = useState(6);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = c.width, h = c.height;
    drawChalkGrid(ctx, w, h);

    const toX = (val: number) => 60 + ((val + 2) / 11) * (w - 120);
    const toY = (loss: number) => h - 35 - (Math.min(loss, 30) / 30) * (h - 75);

    ctx.strokeStyle = "#6fa68e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = -2; x <= 9; x += 0.15) {
      const px = toX(x), py = toY((x - 3) ** 2);
      if (x === -2) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    let cur = 8.0;
    for (let i = 0; i <= steps; i++) {
      const loss = (cur - 3) ** 2;
      const px = toX(cur), py = toY(loss);
      ctx.fillStyle = i === steps ? "#e07a5f" : "#c9a24d";
      ctx.beginPath();
      ctx.arc(px, py, i === steps ? 6 : 4, 0, Math.PI * 2);
      ctx.fill();
      const next = cur - lr * 2 * (cur - 3);
      if (i < steps) {
        ctx.strokeStyle = "rgba(224,122,95,0.6)";
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(toX(next), toY((next - 3) ** 2));
        ctx.stroke();
      }
      cur = next;
    }

    ctx.fillStyle = "#f2eadc";
    ctx.font = "12px monospace";
    ctx.fillText(`L(w) = (w - 3)^2   |   lr=${lr.toFixed(2)}   |   w_${steps}=${cur.toFixed(3)}`, 20, 24);
  }, [lr, steps]);

  return (
    <div className="space-y-4">
      <canvas ref={canvasRef} width={560} height={240} className="w-full max-w-2xl border border-[#c9a24d]/30 rounded" />
      <div className="flex flex-wrap items-center gap-6 text-xs text-[#c8bca8]">
        <label className="flex items-center gap-2">
          Learning Rate η: <span className="text-[#c9a24d] font-mono">{lr.toFixed(2)}</span>
          <input type="range" min={0.05} max={1.05} step={0.05} value={lr} onChange={(e) => setLr(Number(e.target.value))} className="accent-[#c9a24d]" />
        </label>
        <label className="flex items-center gap-2">
          Steps: <span className="text-[#e07a5f] font-mono">{steps}</span>
          <input type="range" min={1} max={15} step={1} value={steps} onChange={(e) => setSteps(Number(e.target.value))} className="accent-[#a62c2b]" />
        </label>
        <button type="button" onClick={() => { setLr(0.2); setSteps(6); }} className="inline-flex items-center gap-1 border border-[#c9a24d]/30 px-2.5 py-1 text-[#f2eadc] hover:border-[#c9a24d]">
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>
    </div>
  );
}

function BlackScholesAnim() {
  const [spot, setSpot] = useState(100);
  const [vol, setVol] = useState(0.2);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = c.width, h = c.height;
    drawChalkGrid(ctx, w, h);

    const erf = (x: number) => {
      const s = x >= 0 ? 1 : -1;
      x = Math.abs(x);
      const t = 1 / (1 + 0.3275911 * x);
      const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
      return s * y;
    };
    const ncdf = (x: number) => 0.5 * (1 + erf(x / Math.SQRT2));
    const K = 100, T = 1.0, r = 0.05;
    const callPrice = (S: number) => {
      const d1 = (Math.log(S / K) + (r + 0.5 * vol * vol) * T) / (vol * Math.sqrt(T));
      const d2 = d1 - vol * Math.sqrt(T);
      return S * ncdf(d1) - K * Math.exp(-r * T) * ncdf(d2);
    };

    const toX = (s: number) => 50 + ((s - 60) / 80) * (w - 100);
    const toY = (p: number) => h - 30 - (Math.min(p, 50) / 50) * (h - 70);

    // Intrinsic payoff
    ctx.strokeStyle = "rgba(111,166,142,0.5)";
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    for (let s = 60; s <= 140; s += 2) {
      const px = toX(s), py = toY(Math.max(0, s - K));
      if (s === 60) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Black-Scholes curve
    ctx.strokeStyle = "#c9a24d";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let s = 60; s <= 140; s += 2) {
      const px = toX(s), py = toY(callPrice(s));
      if (s === 60) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    const curC = callPrice(spot);
    ctx.fillStyle = "#e07a5f";
    ctx.beginPath();
    ctx.arc(toX(spot), toY(curC), 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f2eadc";
    ctx.font = "12px monospace";
    ctx.fillText(`Spot S=$${spot}  Strike K=$100  Vol σ=${(vol * 100).toFixed(0)}%  Call=$${curC.toFixed(2)}`, 20, 24);
  }, [spot, vol]);

  return (
    <div className="space-y-4">
      <canvas ref={canvasRef} width={560} height={240} className="w-full max-w-2xl border border-[#c9a24d]/30 rounded" />
      <div className="flex flex-wrap items-center gap-6 text-xs text-[#c8bca8]">
        <label className="flex items-center gap-2">
          Spot S: <span className="text-[#c9a24d] font-mono">${spot}</span>
          <input type="range" min={65} max={135} step={1} value={spot} onChange={(e) => setSpot(Number(e.target.value))} className="accent-[#c9a24d]" />
        </label>
        <label className="flex items-center gap-2">
          Volatility σ: <span className="text-[#e07a5f] font-mono">{(vol * 100).toFixed(0)}%</span>
          <input type="range" min={0.05} max={0.6} step={0.05} value={vol} onChange={(e) => setVol(Number(e.target.value))} className="accent-[#a62c2b]" />
        </label>
        <button type="button" onClick={() => { setSpot(100); setVol(0.2); }} className="inline-flex items-center gap-1 border border-[#c9a24d]/30 px-2.5 py-1 text-[#f2eadc] hover:border-[#c9a24d]">
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>
    </div>
  );
}

function BinarySearchAnim() {
  const arr = [1, 3, 5, 7, 7, 9, 12, 15];
  const [target, setTarget] = useState(7);
  const [stepNum, setStepNum] = useState(2);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = c.width, h = c.height;
    drawChalkGrid(ctx, w, h);

    let lo = 0, hi = arr.length - 1, ans = arr.length, mid = -1;
    for (let s = 0; s < stepNum && lo <= hi; s++) {
      mid = lo + Math.floor((hi - lo) / 2);
      if (arr[mid] >= target) { ans = mid; hi = mid - 1; }
      else { lo = mid + 1; }
    }

    const boxW = 54, gap = 8, startX = 36, y = 92;
    arr.forEach((v, i) => {
      const x = startX + i * (boxW + gap);
      const inRange = i >= lo && i <= hi;
      ctx.strokeStyle = i === mid ? "#e07a5f" : i === ans ? "#6fa68e" : inRange ? "#c9a24d" : "rgba(242,234,220,0.2)";
      ctx.lineWidth = i === mid || i === ans ? 2.5 : 1.5;
      ctx.strokeRect(x, y, boxW, 48);
      ctx.fillStyle = inRange || i === ans ? "#f2eadc" : "rgba(242,234,220,0.35)";
      ctx.font = "bold 15px monospace";
      ctx.fillText(String(v), x + 18, y + 30);
      ctx.font = "10px monospace";
      ctx.fillStyle = "#c9a24d";
      ctx.fillText(`[${i}]`, x + 16, y + 66);
    });

    ctx.fillStyle = "#f2eadc";
    ctx.font = "12px monospace";
    ctx.fillText(`Target=${target} | lo=${lo} hi=${hi} mid=${mid} | best ans=${ans}`, 20, 28);
  }, [target, stepNum]);

  return (
    <div className="space-y-4">
      <canvas ref={canvasRef} width={560} height={220} className="w-full max-w-2xl border border-[#c9a24d]/30 rounded" />
      <div className="flex flex-wrap items-center gap-6 text-xs text-[#c8bca8]">
        <label className="flex items-center gap-2">
          Target: <span className="text-[#c9a24d] font-mono">{target}</span>
          <input type="range" min={0} max={16} step={1} value={target} onChange={(e) => setTarget(Number(e.target.value))} className="accent-[#c9a24d]" />
        </label>
        <label className="flex items-center gap-2">
          Iteration: <span className="text-[#e07a5f] font-mono">{stepNum}</span>
          <input type="range" min={1} max={4} step={1} value={stepNum} onChange={(e) => setStepNum(Number(e.target.value))} className="accent-[#a62c2b]" />
        </label>
        <button type="button" onClick={() => { setTarget(7); setStepNum(2); }} className="inline-flex items-center gap-1 border border-[#c9a24d]/30 px-2.5 py-1 text-[#f2eadc] hover:border-[#c9a24d]">
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>
    </div>
  );
}

export const ANIMATION_REGISTRY: Record<string, React.ComponentType> = {
  "python-variables-memory": PythonMemoryAnim,
  "gradient-descent-2d": GradientDescentAnim,
  "black-scholes-greeks": BlackScholesAnim,
  "binary-search-bounds": BinarySearchAnim,
};

export function ChalkAnimationHost({ animationId }: ChalkAnimProps) {
  const Comp = ANIMATION_REGISTRY[animationId] ?? GradientDescentAnim;
  return (
    <div className="border border-[#c9a24d]/25 bg-[#0e1310] p-4 sm:p-5">
      <Comp />
    </div>
  );
}
