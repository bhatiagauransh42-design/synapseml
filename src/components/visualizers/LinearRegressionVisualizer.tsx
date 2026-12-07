"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { VisualizerLayout } from "./VisualizerLayout";

interface Point {
  x: number;
  y: number;
}

const INITIAL_POINTS: Point[] = [
  { x: 1.0, y: 2.3 },
  { x: 1.8, y: 3.1 },
  { x: 2.5, y: 4.5 },
  { x: 3.2, y: 4.9 },
  { x: 4.0, y: 6.2 },
  { x: 4.8, y: 7.4 },
  { x: 5.5, y: 7.8 },
  { x: 6.3, y: 9.1 },
  { x: 7.1, y: 9.8 },
  { x: 8.0, y: 11.4 },
  { x: 8.8, y: 12.1 },
];

export function LinearRegressionVisualizer() {
  const [points, setPoints] = useState<Point[]>(INITIAL_POINTS);
  const [slope, setSlope] = useState<number>(1.0);
  const [intercept, setIntercept] = useState<number>(1.5);
  const [showResiduals, setShowResiduals] = useState<boolean>(true);

  const stats = useMemo(() => {
    const n = points.length;
    let sumSqErr = 0;
    let sumAbsErr = 0;
    let meanY = 0;
    for (const p of points) {
      meanY += p.y;
    }
    meanY /= n;

    let ssTot = 0;
    for (const p of points) {
      const yHat = slope * p.x + intercept;
      const err = p.y - yHat;
      sumSqErr += err * err;
      sumAbsErr += Math.abs(err);
      ssTot += (p.y - meanY) * (p.y - meanY);
    }

    const mse = sumSqErr / n;
    const rmse = Math.sqrt(mse);
    const mae = sumAbsErr / n;
    const r2 = ssTot > 0 ? 1 - sumSqErr / ssTot : 0;

    // Closed-form OLS optimal
    let meanX = 0;
    for (const p of points) meanX += p.x;
    meanX /= n;
    let num = 0;
    let den = 0;
    for (const p of points) {
      num += (p.x - meanX) * (p.y - meanY);
      den += (p.x - meanX) * (p.x - meanX);
    }
    const optM = den > 0 ? num / den : 1;
    const optC = meanY - optM * meanX;

    return { mse, rmse, mae, r2, optM, optC };
  }, [points, slope, intercept]);

  const snapToOptimal = () => {
    setSlope(Number(stats.optM.toFixed(2)));
    setIntercept(Number(stats.optC.toFixed(2)));
  };

  const regenerateData = () => {
    const trueM = 0.8 + Math.random() * 0.9;
    const trueC = 0.5 + Math.random() * 2.0;
    const next: Point[] = [];
    for (let i = 0; i < 11; i++) {
      const x = Number((0.8 + i * 0.8).toFixed(1));
      const noise = (Math.random() - 0.5) * 2.2;
      const y = Number(Math.max(0.5, Math.min(13.5, trueM * x + trueC + noise)).toFixed(2));
      next.push({ x, y });
    }
    setPoints(next);
  };

  // SVG coordinate mapping
  const width = 560;
  const height = 340;
  const pad = { top: 20, right: 24, bottom: 38, left: 44 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xMin = 0;
  const xMax = 10;
  const yMin = 0;
  const yMax = 14;

  const toPxX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
  const toPxY = (y: number) =>
    pad.top + plotH - ((y - yMin) / (yMax - yMin)) * plotH;

  const lineY1 = slope * xMin + intercept;
  const lineY2 = slope * xMax + intercept;

  const controls = (
    <div className="space-y-5">
      {/* Slope Slider */}
      <div>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <label className="font-medium text-[var(--foreground)]">
            Slope (<span className="font-mono text-indigo-400">m</span>)
          </label>
          <span className="font-mono text-indigo-400 font-semibold">
            {slope.toFixed(2)}
          </span>
        </div>
        <input
          type="range"
          min={-0.5}
          max={2.5}
          step={0.02}
          value={slope}
          onChange={(e) => setSlope(parseFloat(e.target.value))}
          className="w-full accent-indigo-500 cursor-pointer"
        />
      </div>

      {/* Intercept Slider */}
      <div>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <label className="font-medium text-[var(--foreground)]">
            Intercept (<span className="font-mono text-indigo-400">c</span>)
          </label>
          <span className="font-mono text-indigo-400 font-semibold">
            {intercept.toFixed(2)}
          </span>
        </div>
        <input
          type="range"
          min={-3}
          max={8}
          step={0.05}
          value={intercept}
          onChange={(e) => setIntercept(parseFloat(e.target.value))}
          className="w-full accent-indigo-500 cursor-pointer"
        />
      </div>

      {/* Residual Toggle */}
      <label className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs cursor-pointer">
        <span>Show Residual Error Bars</span>
        <input
          type="checkbox"
          checked={showResiduals}
          onChange={(e) => setShowResiduals(e.target.checked)}
          className="accent-indigo-500 h-4 w-4"
        />
      </label>

      {/* Live Loss Readout */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-2.5">
        <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--muted-foreground)]">
          Live Objective Metrics
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-indigo-500/10 border border-indigo-500/25 p-2.5">
            <div className="text-[10px] text-indigo-300 uppercase">
              Mean Squared Error
            </div>
            <div className="text-lg font-mono font-bold text-indigo-400">
              {stats.mse.toFixed(3)}
            </div>
          </div>
          <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 p-2.5">
            <div className="text-[10px] text-emerald-300 uppercase">
              R² Score
            </div>
            <div className="text-lg font-mono font-bold text-emerald-400">
              {stats.r2.toFixed(3)}
            </div>
          </div>
        </div>
        <div className="flex justify-between text-[11px] font-mono text-[var(--muted-foreground)] pt-1">
          <span>RMSE: {stats.rmse.toFixed(3)}</span>
          <span>MAE: {stats.mae.toFixed(3)}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={snapToOptimal}
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-500 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-600 transition-colors"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Snap to OLS Optimal (m={stats.optM.toFixed(2)}, c={stats.optC.toFixed(2)})</span>
        </button>
        <button
          type="button"
          onClick={regenerateData}
          className="flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Resample Noisy Dataset</span>
        </button>
      </div>
    </div>
  );

  const canvas = (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between text-xs text-[var(--muted-foreground)] font-mono">
        <span>
          ŷ = {slope.toFixed(2)}x {intercept >= 0 ? "+" : "-"}{" "}
          {Math.abs(intercept).toFixed(2)}
        </span>
        <span>n = {points.length} samples</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto rounded-xl border border-[var(--border)] bg-[#0b0b10]"
      >
        {/* Grid lines */}
        {[0, 2, 4, 6, 8, 10].map((gx) => (
          <g key={`gx-${gx}`}>
            <line
              x1={toPxX(gx)}
              y1={pad.top}
              x2={toPxX(gx)}
              y2={height - pad.bottom}
              stroke="rgba(255,255,255,0.06)"
            />
            <text
              x={toPxX(gx)}
              y={height - 16}
              textAnchor="middle"
              fill="#71717a"
              fontSize="10"
              fontFamily="monospace"
            >
              {gx}
            </text>
          </g>
        ))}
        {[0, 2, 4, 6, 8, 10, 12, 14].map((gy) => (
          <g key={`gy-${gy}`}>
            <line
              x1={pad.left}
              y1={toPxY(gy)}
              x2={width - pad.right}
              y2={toPxY(gy)}
              stroke="rgba(255,255,255,0.06)"
            />
            <text
              x={pad.left - 8}
              y={toPxY(gy) + 3}
              textAnchor="end"
              fill="#71717a"
              fontSize="10"
              fontFamily="monospace"
            >
              {gy}
            </text>
          </g>
        ))}

        {/* Residuals */}
        {showResiduals &&
          points.map((p, idx) => {
            const yHat = slope * p.x + intercept;
            return (
              <line
                key={`res-${idx}`}
                x1={toPxX(p.x)}
                y1={toPxY(p.y)}
                x2={toPxX(p.x)}
                y2={toPxY(yHat)}
                stroke="#f43f5e"
                strokeWidth={1.5}
                strokeDasharray="3 3"
                opacity={0.75}
              />
            );
          })}

        {/* Regression Line */}
        <line
          x1={toPxX(xMin)}
          y1={toPxY(lineY1)}
          x2={toPxX(xMax)}
          y2={toPxY(lineY2)}
          stroke="#818cf8"
          strokeWidth={2.75}
        />

        {/* Scatter Points */}
        {points.map((p, idx) => (
          <circle
            key={`pt-${idx}`}
            cx={toPxX(p.x)}
            cy={toPxY(p.y)}
            r={5}
            fill="#34d399"
            stroke="#09090b"
            strokeWidth={1.5}
          />
        ))}
      </svg>
    </div>
  );

  return (
    <VisualizerLayout
      title="Linear Regression & Residual MSE Explorer"
      subtitle="Manipulate slope (m) and intercept (c) to observe how squared residuals drive Mean Squared Error."
      badge="Interactive 2D Canvas"
      controls={controls}
      canvas={canvas}
      footer="Notice how outliers (large vertical red dashed lines) contribute quadratically to MSE—pulling the OLS line toward them."
    />
  );
}
