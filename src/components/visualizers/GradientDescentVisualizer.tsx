"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { VisualizerLayout } from "./VisualizerLayout";

interface StepPoint {
  w1: number;
  w2: number;
  loss: number;
  gradNorm: number;
}

// Anisotropic quadratic bowl: L(w1, w2) = 0.5 * w1^2 + 4.5 * w2^2
// Condition number kappa = 9 -> demonstrates oscillation along steep w2 axis when lr is too large!
function evaluateLoss(w1: number, w2: number) {
  const loss = 0.5 * w1 * w1 + 4.5 * w2 * w2;
  const dw1 = w1;
  const dw2 = 9.0 * w2;
  const gradNorm = Math.sqrt(dw1 * dw1 + dw2 * dw2);
  return { loss, dw1, dw2, gradNorm };
}

export function GradientDescentVisualizer() {
  const [lr, setLr] = useState<number>(0.12);
  const [running, setRunning] = useState<boolean>(false);
  const [history, setHistory] = useState<StepPoint[]>(() => {
    const start = evaluateLoss(-3.4, 2.2);
    return [{ w1: -3.4, w2: 2.2, loss: start.loss, gradNorm: start.gradNorm }];
  });

  const current = history[history.length - 1];
  const isDiverging = current.loss > 200 || !Number.isFinite(current.loss);
  const isConverged = current.gradNorm < 0.02;

  const stepOnce = () => {
    setHistory((prev) => {
      const last = prev[prev.length - 1];
      if (last.loss > 250 || prev.length > 120) {
        setRunning(false);
        return prev;
      }
      const { dw1, dw2 } = evaluateLoss(last.w1, last.w2);
      const nextW1 = last.w1 - lr * dw1;
      const nextW2 = last.w2 - lr * dw2;
      const nextEval = evaluateLoss(nextW1, nextW2);
      if (nextEval.gradNorm < 0.015) {
        setRunning(false);
      }
      return [
        ...prev,
        {
          w1: nextW1,
          w2: nextW2,
          loss: nextEval.loss,
          gradNorm: nextEval.gradNorm,
        },
      ];
    });
  };

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(stepOnce, 180);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, lr]);

  const reset = () => {
    setRunning(false);
    const start = evaluateLoss(-3.4, 2.2);
    setHistory([
      { w1: -3.4, w2: 2.2, loss: start.loss, gradNorm: start.gradNorm },
    ]);
  };

  // SVG Contour Geometry
  const width = 560;
  const height = 340;
  const w1Range = 4.2;
  const w2Range = 2.8;
  const toX = (w1: number) => ((w1 + w1Range) / (2 * w1Range)) * width;
  const toY = (w2: number) => ((w2Range - w2) / (2 * w2Range)) * height;

  const contourLevels = useMemo(() => [0.5, 1.5, 3.5, 7, 12, 20, 32], []);

  const controls = (
    <div className="space-y-5">
      <div>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <label className="font-medium text-[var(--foreground)]">
            Learning Rate (<span className="font-mono text-indigo-400">η</span>)
          </label>
          <span className="font-mono text-indigo-400 font-semibold">
            {lr.toFixed(3)}
          </span>
        </div>
        <input
          type="range"
          min={0.01}
          max={0.25}
          step={0.005}
          value={lr}
          onChange={(e) => setLr(parseFloat(e.target.value))}
          className="w-full accent-indigo-500 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] font-mono text-[var(--muted-foreground)] mt-1">
          <span>0.01 (Slow)</span>
          <span>0.11 (Optimal)</span>
          <span>0.22+ (Diverge!)</span>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          disabled={isDiverging || isConverged}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-indigo-500 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-40 transition-colors"
        >
          {running ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              <span>Run</span>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={stepOnce}
          disabled={running || isDiverging}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-medium hover:bg-[var(--muted)] disabled:opacity-40 transition-colors"
        >
          <StepForward className="h-3.5 w-3.5" />
          <span>Step</span>
        </button>
        <button
          type="button"
          onClick={reset}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-medium hover:bg-[var(--muted)] transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Telemetry */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-[var(--muted-foreground)] uppercase">
            Status
          </span>
          <span
            className={
              isDiverging
                ? "text-rose-400 font-semibold"
                : isConverged
                ? "text-emerald-400 font-semibold"
                : lr > 0.18
                ? "text-amber-400 font-semibold"
                : "text-indigo-400 font-semibold"
            }
          >
            {isDiverging
              ? "DIVERGING (η > 2/λ_max)"
              : isConverged
              ? "CONVERGED"
              : lr > 0.18
              ? "OSCILLATING"
              : "DESCENDING"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-xs">
          <div className="rounded-lg bg-[var(--muted)]/50 p-2">
            <div className="text-[10px] text-[var(--muted-foreground)]">
              Iteration
            </div>
            <div className="font-bold">{history.length - 1}</div>
          </div>
          <div className="rounded-lg bg-[var(--muted)]/50 p-2">
            <div className="text-[10px] text-[var(--muted-foreground)]">
              Loss L(w)
            </div>
            <div className="font-bold text-indigo-400">
              {current.loss.toFixed(3)}
            </div>
          </div>
        </div>
        <div className="text-[11px] font-mono text-[var(--muted-foreground)] flex justify-between pt-1">
          <span>w₁ = {current.w1.toFixed(2)}</span>
          <span>w₂ = {current.w2.toFixed(2)}</span>
          <span>‖∇L‖ = {current.gradNorm.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );

  const pathD = history
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${toX(pt.w1)} ${toY(pt.w2)}`)
    .join(" ");

  const canvas = (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between text-xs text-[var(--muted-foreground)] font-mono">
        <span>L(w₁, w₂) = 0.5w₁² + 4.5w₂² (κ = 9)</span>
        <span>Global Minimum: (0, 0)</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto rounded-xl border border-[var(--border)] bg-[#0b0b10]"
      >
        <defs>
          <radialGradient id="bowlGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(16,185,129,0.22)" />
            <stop offset="55%" stopColor="rgba(99,102,241,0.12)" />
            <stop offset="100%" stopColor="rgba(244,63,94,0.05)" />
          </radialGradient>
        </defs>
        <rect width={width} height={height} fill="url(#bowlGlow)" />

        {/* Axes */}
        <line
          x1={0}
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke="rgba(255,255,255,0.08)"
        />
        <line
          x1={width / 2}
          y1={0}
          x2={width / 2}
          y2={height}
          stroke="rgba(255,255,255,0.08)"
        />

        {/* Contour Ellipses: 0.5*w1^2 + 4.5*w2^2 = c */}
        {contourLevels.map((c, idx) => {
          const rx = (Math.sqrt(2 * c) / (2 * w1Range)) * width;
          const ry = (Math.sqrt(c / 4.5) / (2 * w2Range)) * height;
          return (
            <ellipse
              key={c}
              cx={width / 2}
              cy={height / 2}
              rx={rx}
              ry={ry}
              fill="none"
              stroke={`rgba(129, 140, 248, ${0.42 - idx * 0.04})`}
              strokeWidth={1.2}
            />
          );
        })}

        {/* Global Minimum Target */}
        <circle
          cx={width / 2}
          cy={height / 2}
          r={4}
          fill="#10b981"
          opacity={0.9}
        />

        {/* Trajectory Path */}
        <path
          d={pathD}
          fill="none"
          stroke="#f59e0b"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Step dots */}
        {history.map((pt, idx) => (
          <circle
            key={idx}
            cx={toX(pt.w1)}
            cy={toY(pt.w2)}
            r={idx === history.length - 1 ? 6 : 2.5}
            fill={idx === history.length - 1 ? "#f43f5e" : "#fbbf24"}
            stroke="#09090b"
            strokeWidth={idx === history.length - 1 ? 2 : 0}
          />
        ))}
      </svg>
    </div>
  );

  return (
    <VisualizerLayout
      title="Gradient Descent 2D Contour Visualizer"
      subtitle="Explore how learning rate (η) and curvature (λ_max = 9) govern convergence vs. oscillation."
      badge="Interactive Contour"
      controls={controls}
      canvas={canvas}
      footer="Stability bound for gradient descent on a quadratic is η < 2 / λ_max ≈ 0.222. Try setting η = 0.21 vs η = 0.23!"
    />
  );
}
