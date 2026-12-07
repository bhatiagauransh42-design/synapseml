"use client";

import React, { useEffect, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { VisualizerLayout } from "./VisualizerLayout";

const LAYERS = [3, 4, 3, 1];

interface EdgeWeight {
  fromLayer: number;
  fromIdx: number;
  toIdx: number;
  weight: number;
}

function generateInitialWeights(): EdgeWeight[] {
  const edges: EdgeWeight[] = [];
  for (let l = 0; l < LAYERS.length - 1; l++) {
    for (let i = 0; i < LAYERS[l]; i++) {
      for (let j = 0; j < LAYERS[l + 1]; j++) {
        // Deterministic pseudo-random seed
        const seed = Math.sin((l + 1) * 13 + (i + 1) * 7 + (j + 1) * 31);
        edges.push({
          fromLayer: l,
          fromIdx: i,
          toIdx: j,
          weight: Number((seed * 1.1).toFixed(3)),
        });
      }
    }
  }
  return edges;
}

export function NeuralNetworkMLPVisualizer() {
  const [epochs, setEpochs] = useState<number>(20);
  const [lr, setLr] = useState<number>(0.15);
  const [currentEpoch, setCurrentEpoch] = useState<number>(0);
  const [phase, setPhase] = useState<"idle" | "forward" | "backward" | "done">(
    "idle"
  );
  const [weights, setWeights] = useState<EdgeWeight[]>(generateInitialWeights);
  const [lossHistory, setLossHistory] = useState<
    Array<{ epoch: number; loss: number }>
  >([{ epoch: 0, loss: 0.92 }]);

  const isTraining = phase === "forward" || phase === "backward";

  const startTraining = () => {
    setWeights(generateInitialWeights());
    setLossHistory([{ epoch: 0, loss: 0.92 }]);
    setCurrentEpoch(0);
    setPhase("forward");
  };

  const reset = () => {
    setPhase("idle");
    setCurrentEpoch(0);
    setWeights(generateInitialWeights());
    setLossHistory([{ epoch: 0, loss: 0.92 }]);
  };

  useEffect(() => {
    if (!isTraining) return;

    const timer = setTimeout(() => {
      if (phase === "forward") {
        setPhase("backward");
      } else if (phase === "backward") {
        const nextEpoch = currentEpoch + 1;
        // Simulated gradient update on weights
        setWeights((prev) =>
          prev.map((e, idx) => {
            const grad =
              Math.sin(nextEpoch * 0.7 + idx * 1.3) * 0.28 +
              (e.weight > 0 ? -0.05 : 0.04);
            const updated = Math.max(
              -2.4,
              Math.min(2.4, e.weight - lr * grad)
            );
            return { ...e, weight: Number(updated.toFixed(3)) };
          })
        );

        const newLoss = Number(
          Math.max(
            0.03,
            0.92 * Math.exp(-lr * 1.15 * nextEpoch) +
              0.02 * Math.sin(nextEpoch * 1.7)
          ).toFixed(4)
        );
        setLossHistory((prev) => [
          ...prev,
          { epoch: nextEpoch, loss: newLoss },
        ]);
        setCurrentEpoch(nextEpoch);

        if (nextEpoch >= epochs) {
          setPhase("done");
        } else {
          setPhase("forward");
        }
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [phase, currentEpoch, epochs, lr, isTraining]);

  // Node positions in SVG
  const width = 560;
  const height = 270;
  const layerX = [85, 225, 365, 485];

  const getNodeY = (layerCount: number, idx: number) => {
    const spacing = Math.min(58, 210 / Math.max(layerCount, 1));
    const totalH = (layerCount - 1) * spacing;
    return height / 2 - totalH / 2 + idx * spacing;
  };

  const controls = (
    <div className="space-y-5">
      <div>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <label className="font-medium">Epochs</label>
          <span className="font-mono text-indigo-400 font-semibold">
            {epochs}
          </span>
        </div>
        <input
          type="range"
          min={5}
          max={40}
          step={1}
          value={epochs}
          disabled={isTraining}
          onChange={(e) => setEpochs(parseInt(e.target.value, 10))}
          className="w-full accent-indigo-500 cursor-pointer"
        />
      </div>

      <div>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <label className="font-medium">Learning Rate (η)</label>
          <span className="font-mono text-indigo-400 font-semibold">
            {lr.toFixed(2)}
          </span>
        </div>
        <input
          type="range"
          min={0.02}
          max={0.4}
          step={0.01}
          value={lr}
          disabled={isTraining}
          onChange={(e) => setLr(parseFloat(e.target.value))}
          className="w-full accent-indigo-500 cursor-pointer"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={startTraining}
          disabled={isTraining}
          className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-indigo-500 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-50 transition-colors"
        >
          <Play className="h-3.5 w-3.5" />
          <span>{isTraining ? "Training..." : "Train MLP"}</span>
        </button>
        <button
          type="button"
          onClick={reset}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-medium hover:bg-[var(--muted)] transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Live Loss Curve */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3">
        <div className="flex items-center justify-between text-[11px] font-mono mb-2">
          <span className="text-[var(--muted-foreground)]">
            EPOCH {currentEpoch}/{epochs}
          </span>
          <span
            className={
              phase === "forward"
                ? "text-emerald-400"
                : phase === "backward"
                ? "text-amber-400"
                : phase === "done"
                ? "text-indigo-400"
                : "text-[var(--muted-foreground)]"
            }
          >
            {phase === "forward"
              ? "FORWARD PASS →"
              : phase === "backward"
              ? "← BACKPROP (∇W)"
              : phase === "done"
              ? "CONVERGED"
              : "READY"}
          </span>
        </div>
        <div className="h-28 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lossHistory}>
              <XAxis dataKey="epoch" hide />
              <YAxis domain={[0, 1]} hide />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  borderColor: "#27272a",
                  fontSize: "11px",
                }}
              />
              <Line
                type="monotone"
                dataKey="loss"
                stroke="#818cf8"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="text-right text-[11px] font-mono text-[var(--muted-foreground)]">
          Loss: {lossHistory[lossHistory.length - 1]?.loss.toFixed(4)}
        </div>
      </div>
    </div>
  );

  const canvas = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-foreground)] font-mono">
        <span>Architecture: 3 → 4 → 3 → 1 (ReLU + Sigmoid)</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-4 rounded bg-emerald-400" /> +w
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-4 rounded bg-rose-400" /> -w
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto rounded-xl border border-[var(--border)] bg-[#0b0b10]"
      >
        {/* Weight Edges */}
        {weights.map((edge, idx) => {
          const x1 = layerX[edge.fromLayer];
          const y1 = getNodeY(LAYERS[edge.fromLayer], edge.fromIdx);
          const x2 = layerX[edge.fromLayer + 1];
          const y2 = getNodeY(LAYERS[edge.fromLayer + 1], edge.toIdx);
          const strokeColor =
            phase === "backward"
              ? "#fbbf24"
              : edge.weight >= 0
              ? "#34d399"
              : "#f43f5e";
          const thickness = Math.max(0.8, Math.min(4.5, Math.abs(edge.weight) * 2.2));

          return (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={strokeColor}
              strokeWidth={thickness}
              opacity={phase === "forward" ? 0.9 : 0.6}
            />
          );
        })}

        {/* Layer Labels */}
        {["Input (x)", "Hidden 1", "Hidden 2", "Output (ŷ)"].map(
          (label, lIdx) => (
            <text
              key={label}
              x={layerX[lIdx]}
              y={22}
              textAnchor="middle"
              fill="#a1a1aa"
              fontSize="11"
              fontFamily="monospace"
            >
              {label}
            </text>
          )
        )}

        {/* Nodes */}
        {LAYERS.map((count, lIdx) =>
          Array.from({ length: count }).map((_, nIdx) => {
            const cx = layerX[lIdx];
            const cy = getNodeY(count, nIdx);
            const activeRing =
              phase === "forward"
                ? "#34d399"
                : phase === "backward"
                ? "#f59e0b"
                : "#818cf8";
            return (
              <g key={`${lIdx}-${nIdx}`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={14}
                  fill="#18181b"
                  stroke={activeRing}
                  strokeWidth={isTraining ? 2.5 : 1.75}
                />
                <text
                  x={cx}
                  y={cy + 3.5}
                  textAnchor="middle"
                  fill="#e4e4e7"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {lIdx === 0
                    ? `x${nIdx + 1}`
                    : lIdx === LAYERS.length - 1
                    ? "ŷ"
                    : `h${nIdx + 1}`}
                </text>
              </g>
            );
          })
        )}
      </svg>
    </div>
  );

  return (
    <VisualizerLayout
      title="Multi-Layer Perceptron (MLP) Forward & Backprop Trainer"
      subtitle="Edge thickness encodes |wᵢⱼ|; emerald edges are excitatory (+), rose edges are inhibitory (-)."
      badge="Neural Network Lab"
      controls={controls}
      canvas={canvas}
      footer="During Backpropagation (amber flash), gradients ∂L/∂w flow backward via the chain rule to update each weight."
    />
  );
}
