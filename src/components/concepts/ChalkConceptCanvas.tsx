"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from "lucide-react";
import type { AlgorithmTraceStep, ConceptDefinition } from "@/lib/concepts/types";

interface ChalkConceptCanvasProps {
  concept: ConceptDefinition;
  onStepSync?: (step: AlgorithmTraceStep) => void;
}

export function ChalkConceptCanvas({ concept, onStepSync }: ChalkConceptCanvasProps) {
  const { animation } = concept;

  const initialParams = useMemo(() => {
    const rec: Record<string, number> = {};
    for (const p of animation.params) rec[p.key] = p.defaultValue;
    return rec;
  }, [animation.params]);

  const [params, setParams] = useState<Record<string, number>>(initialParams);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(750);

  const validation = useMemo(() => animation.validateParams(params), [animation, params]);

  const trace = useMemo(() => {
    if (!validation.valid) return [];
    return animation.computeTrace(params);
  }, [animation, params, validation.valid]);

  const clampedIdx = Math.min(stepIdx, Math.max(0, trace.length - 1));
  const currentStep = trace[clampedIdx];

  useEffect(() => {
    if (currentStep) onStepSync?.(currentStep);
  }, [currentStep, onStepSync]);

  useEffect(() => {
    if (!playing || trace.length === 0) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= trace.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => window.clearInterval(id);
  }, [playing, speedMs, trace.length]);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !currentStep) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = 760;
    const cssH = 380;
    if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
      canvas.width = cssW * dpr;
      canvas.height = cssH * dpr;
    }
    ctx.save();
    ctx.scale(dpr, dpr);
    // Dark kosatsu slate background
    ctx.fillStyle = "#141815";
    ctx.fillRect(0, 0, cssW, cssH);
    // Subtle chalk dust grain
    ctx.fillStyle = "rgba(242,234,220,0.03)";
    for (let i = 0; i < 160; i++) {
      ctx.fillRect((i * 97) % cssW, (i * 53) % cssH, 1.5, 1.5);
    }
    animation.drawFrame(ctx, cssW, cssH, currentStep, trace, params);
    ctx.restore();
  }, [animation, currentStep, params, trace]);

  const handleParamChange = (key: string, raw: string) => {
    const num = Number(raw);
    if (!Number.isFinite(num)) return;
    setPlaying(false);
    setStepIdx(0);
    setParams((prev) => ({ ...prev, [key]: num }));
  };

  return (
    <div className="border border-[#c9a24d]/30 bg-[#120f0c] p-4 space-y-4">
      {/* Editable Parameter Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#c9a24d]/20 pb-3">
        <div>
          <div className="text-[10px] uppercase tracking-[0.22em] text-[#c9a24d]">
            Kosatsu Chalk Simulation · Real Algorithm Trace
          </div>
          <h3 className="font-temple-serif text-lg font-semibold text-[#f2eadc]">
            {animation.title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {animation.params.map((p) => (
            <label key={p.key} className="flex flex-col gap-1 text-[11px] text-[#c8bca8]">
              <span>
                {p.label}: <strong className="text-[#c9a24d]">{params[p.key]}</strong>
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={p.min}
                  max={p.max}
                  step={p.step}
                  value={params[p.key]}
                  onChange={(e) => handleParamChange(p.key, e.target.value)}
                  className="w-28 accent-[#c9a24d]"
                />
                <input
                  type="number"
                  min={p.min}
                  max={p.max}
                  step={p.step}
                  value={params[p.key]}
                  onChange={(e) => handleParamChange(p.key, e.target.value)}
                  className="w-16 border border-[#c9a24d]/30 bg-[#0b0907] px-1.5 py-0.5 text-xs text-[#f2eadc]"
                />
              </div>
            </label>
          ))}
        </div>
      </div>

      {!validation.valid && (
        <div className="border border-[#a62c2b] bg-[#221111] px-3 py-2 text-xs text-[#f4a29e]">
          Invalid input: {validation.error}
        </div>
      )}

      {/* Main Chalk Board + Live Variable Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 border-4 border-[#2b2118] bg-[#141815] shadow-inner">
          <canvas ref={canvasRef} className="w-full h-auto block" />
          {currentStep && (
            <div className="border-t border-[#c9a24d]/20 bg-[#0e0c0a] px-3 py-2 text-xs text-[#f2eadc]">
              <span className="text-[#c9a24d] font-semibold mr-2">
                Step {clampedIdx + 1}/{trace.length}:
              </span>
              {currentStep.explanation}
            </div>
          )}
        </div>

        {/* Live Variable Table */}
        <div className="border border-[#c9a24d]/25 bg-[#0e0c0a] p-3 flex flex-col justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[#c9a24d] mb-2">
              Live Variable State
            </div>
            {currentStep ? (
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#c9a24d]/20 text-[#c8bca8] text-left">
                    <th className="py-1">Variable</th>
                    <th className="py-1 text-right">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(currentStep.variables).map(([k, v]) => (
                    <tr key={k} className="border-b border-[#c9a24d]/10">
                      <td className="py-1.5 text-[#c8bca8]">{k}</td>
                      <td className="py-1.5 text-right text-[#f2eadc] font-semibold">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-xs text-[#c8bca8]">Fix input parameters to compute trace.</p>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#c9a24d]/20 text-[11px] text-[#c8bca8]">
            Active Line: <strong className="text-[#e07a5f]">L{currentStep?.activeLine ?? "-"}</strong> ·
            Node: <strong className="text-[#c9a24d] ml-1">{currentStep?.activeNodeId ?? "-"}</strong>
          </div>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!validation.valid}
            onClick={() => setPlaying((p) => !p)}
            className="temple-seal-btn text-xs py-1.5 px-3"
          >
            {playing ? <Pause className="h-3.5 w-3.5 inline mr-1" /> : <Play className="h-3.5 w-3.5 inline mr-1" />}
            <span>{playing ? "Pause" : "Play"}</span>
          </button>

          <button
            type="button"
            disabled={!validation.valid || clampedIdx <= 0}
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            className="temple-plaque-btn text-xs disabled:opacity-40"
          >
            <SkipBack className="h-3.5 w-3.5" />
            <span>Step Back</span>
          </button>

          <button
            type="button"
            disabled={!validation.valid || clampedIdx >= trace.length - 1}
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.min(trace.length - 1, i + 1));
            }}
            className="temple-plaque-btn text-xs disabled:opacity-40"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Step</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
              setParams(initialParams);
            }}
            className="temple-plaque-btn text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs text-[#c8bca8]">
          <span>Speed</span>
          <select
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            className="border border-[#c9a24d]/30 bg-[#0b0907] px-2 py-1 text-xs text-[#f2eadc]"
          >
            <option value={1200}>0.5×</option>
            <option value={750}>1.0×</option>
            <option value={400}>2.0×</option>
          </select>
        </label>
      </div>
    </div>
  );
}
