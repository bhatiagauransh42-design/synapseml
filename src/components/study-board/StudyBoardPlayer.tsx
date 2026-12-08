"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  STUDY_BOARD_REGISTRY,
  getStudyBoardByTopicSlug,
} from "@/lib/study-board/registry";
import type {
  ChalkAnimationModule,
  ChalkRenderCache,
} from "@/lib/study-board/types";
import { cn } from "@/lib/utils";

interface StudyBoardPlayerProps {
  open: boolean;
  onClose: () => void;
  initialTopicSlug?: string | null;
}

const SPEED_OPTIONS = [0.5, 1, 2] as const;
type PlaybackSpeed = (typeof SPEED_OPTIONS)[number];

const PLACEHOLDER_PLAQUES = [
  { id: "eigen-svd", title: "Eigenvalues & SVD", subtitle: "Calculus & Linear Algebra" },
  { id: "gradient-descent", title: "Gradient Descent", subtitle: "Optimization" },
  { id: "attention-weights", title: "Attention Weights", subtitle: "Transformers" },
];

const STEP_DURATION_MS = 4200;
const HOLD_AT_END_MS = 650;
const ERASER_DURATION_MS = 450;

function HangingLantern({ side }: { side: "left" | "right" }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none hidden sm:flex flex-col items-center absolute -top-2 z-20",
        side === "left" ? "left-5" : "right-5"
      )}
    >
      <div className="h-5 w-[1.5px] bg-[#c9a24d]/70" />
      <div className="relative flex h-11 w-7 items-center justify-center rounded-md border border-[#c9a24d]/70 bg-gradient-to-b from-[#f4d786] via-[#d99d43] to-[#a96926] shadow-[0_0_28px_rgba(216,162,74,0.65)]">
        <div className="h-full w-full rounded-md bg-[radial-gradient(circle_at_50%_45%,rgba(255,244,205,0.9),transparent_72%)]" />
        <div className="absolute -top-1 h-1.5 w-4 rounded-sm bg-[#241c15] border border-[#c9a24d]/50" />
        <div className="absolute -bottom-1 h-1.5 w-4 rounded-sm bg-[#241c15] border border-[#c9a24d]/50" />
      </div>
    </div>
  );
}

export function StudyBoardPlayer({
  open,
  onClose,
  initialTopicSlug,
}: StudyBoardPlayerProps) {
  const initialModule = useMemo<ChalkAnimationModule>(() => {
    if (initialTopicSlug) {
      const found = getStudyBoardByTopicSlug(initialTopicSlug);
      if (found) return found;
    }
    return STUDY_BOARD_REGISTRY[0];
  }, [initialTopicSlug]);

  const [activeId, setActiveId] = useState<string>(initialModule.id);
  const activeModule = useMemo(
    () =>
      STUDY_BOARD_REGISTRY.find((m) => m.id === activeId) ??
      STUDY_BOARD_REGISTRY[0],
    [activeId]
  );

  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [params, setParams] = useState<Record<string, number>>(() => ({
    ...initialModule.defaultParams,
  }));
  const [inputDrafts, setInputDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(initialModule.defaultParams).map(([k, v]) => [k, String(v)])
    )
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const cacheRef = useRef<ChalkRenderCache>({});

  // Mutable animation clock refs so 60fps RAF never triggers React re-renders per frame
  const animStateRef = useRef({
    stepIndex: 0,
    stepProgress: 0,
    eraserProgress: 0,
    phase: "drawing" as "drawing" | "holding" | "erasing",
    phaseElapsedMs: 0,
    lastFrameTime: 0,
  });

  // Sync module when opened or initialTopicSlug changes
  useEffect(() => {
    if (!open) return;
    const mod =
      (initialTopicSlug && getStudyBoardByTopicSlug(initialTopicSlug)) ||
      STUDY_BOARD_REGISTRY[0];
    setActiveId(mod.id);
    setStepIndex(0);
    setIsPlaying(true);
    setParams({ ...mod.defaultParams });
    setInputDrafts(
      Object.fromEntries(
        Object.entries(mod.defaultParams).map(([k, v]) => [k, String(v)])
      )
    );
    animStateRef.current = {
      stepIndex: 0,
      stepProgress: 0,
      eraserProgress: 0,
      phase: "drawing",
      phaseElapsedMs: 0,
      lastFrameTime: 0,
    };
  }, [open, initialTopicSlug]);

  // Esc key closes player
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, onClose]);

  const jumpToStep = useCallback(
    (nextIdx: number, autoPlay?: boolean) => {
      const clamped = Math.max(0, Math.min(activeModule.steps.length - 1, nextIdx));
      setStepIndex(clamped);
      animStateRef.current = {
        stepIndex: clamped,
        stepProgress: 0,
        eraserProgress: 0,
        phase: "drawing",
        phaseElapsedMs: 0,
        lastFrameTime: performance.now(),
      };
      if (typeof autoPlay === "boolean") {
        setIsPlaying(autoPlay);
      }
    },
    [activeModule.steps.length]
  );

  const handleRestart = useCallback(() => {
    jumpToStep(0, true);
  }, [jumpToStep]);

  const handlePrevStep = useCallback(() => {
    jumpToStep(stepIndex - 1);
  }, [jumpToStep, stepIndex]);

  const handleNextStep = useCallback(() => {
    jumpToStep(stepIndex + 1);
  }, [jumpToStep, stepIndex]);

  const handleParamChange = useCallback(
    (key: string, raw: string, min: number, max: number) => {
      setInputDrafts((prev) => ({ ...prev, [key]: raw }));
      const parsed = Number(raw);
      if (raw.trim() === "" || Number.isNaN(parsed) || !Number.isFinite(parsed)) {
        return;
      }
      const clamped = Math.max(min, Math.min(max, parsed));
      setParams((prev) => ({ ...prev, [key]: clamped }));
    },
    []
  );

  const handleParamBlur = useCallback(
    (key: string, min: number, max: number, fallback: number) => {
      setInputDrafts((prev) => {
        const raw = prev[key] ?? "";
        const parsed = Number(raw);
        const valid =
          raw.trim() !== "" && !Number.isNaN(parsed) && Number.isFinite(parsed)
            ? Math.max(min, Math.min(max, parsed))
            : params[key] ?? fallback;
        setParams((p) => ({ ...p, [key]: valid }));
        return { ...prev, [key]: String(valid) };
      });
    },
    [params]
  );

  // ResizeObserver to keep backing canvas sharp at DPR
  const sizeRef = useRef({ width: 920, height: 500 });
  useEffect(() => {
    if (!open) return;
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const updateSize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      sizeRef.current = { width: w, height: h };
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [open]);

  // 60fps requestAnimationFrame loop calling activeModule.drawStep
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    animStateRef.current.lastFrameTime = performance.now();

    const tick = (now: number) => {
      const state = animStateRef.current;
      const dt = Math.min(80, Math.max(0, now - state.lastFrameTime));
      state.lastFrameTime = now;

      if (isPlaying) {
        const scaledDt = dt * speed;
        if (state.phase === "drawing") {
          state.phaseElapsedMs += scaledDt;
          state.stepProgress = Math.min(1, state.phaseElapsedMs / STEP_DURATION_MS);
          if (state.stepProgress >= 1) {
            if (state.stepIndex < activeModule.steps.length - 1) {
              state.phase = "holding";
              state.phaseElapsedMs = 0;
            } else {
              // Finished final step
              setIsPlaying(false);
            }
          }
        } else if (state.phase === "holding") {
          state.phaseElapsedMs += scaledDt;
          if (state.phaseElapsedMs >= HOLD_AT_END_MS) {
            state.phase = "erasing";
            state.phaseElapsedMs = 0;
          }
        } else if (state.phase === "erasing") {
          state.phaseElapsedMs += scaledDt;
          state.eraserProgress = Math.min(1, state.phaseElapsedMs / ERASER_DURATION_MS);
          if (state.eraserProgress >= 1) {
            const next = state.stepIndex + 1;
            if (next < activeModule.steps.length) {
              state.stepIndex = next;
              state.stepProgress = 0;
              state.eraserProgress = 0;
              state.phase = "drawing";
              state.phaseElapsedMs = 0;
              setStepIndex(next);
            } else {
              state.eraserProgress = 0;
              state.phase = "drawing";
              state.stepProgress = 1;
              setIsPlaying(false);
            }
          }
        }
      }

      const { width, height } = sizeRef.current;
      activeModule.drawStep(
        ctx,
        width,
        height,
        state.stepIndex,
        state.stepProgress,
        params,
        state.eraserProgress,
        cacheRef.current
      );

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, activeModule, isPlaying, speed, params]);

  if (!open) return null;

  const activeStep = activeModule.steps[stepIndex] ?? activeModule.steps[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Kosatsu Study Board"
      className="fixed inset-0 z-50 flex flex-col bg-[#0e0c0a]/92 backdrop-blur-md text-[#f2eadc] overflow-hidden"
    >
      {/* Tiled Kawara Eaves Header */}
      <header className="relative shrink-0 border-b border-[#c9a24d]/35 bg-gradient-to-b from-[#232528] via-[#1c1a18] to-[#15110e] px-4 sm:px-7 pt-3 pb-3.5 shadow-xl">
        {/* Subtle kawara roof tile ribs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-2 opacity-55"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(201,162,77,0.22) 0px, rgba(201,162,77,0.22) 2px, transparent 2px, transparent 28px)",
          }}
        />
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-[#c9a24d]">
              <span>高札 · Kosatsu Study Board</span>
              <span className="text-[#c9a24d]/40">·</span>
              <span>Chalkboard Atelier</span>
            </div>
            <h1 className="font-temple-serif text-lg sm:text-xl font-semibold text-[#f2eadc] truncate mt-0.5">
              {activeModule.title}
            </h1>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Kosatsu Study Board"
            className="temple-seal-btn shrink-0"
          >
            <span>Close</span>
            <span className="text-[#c9a24d]">Esc</span>
          </button>
        </div>
      </header>

      {/* Main Kosatsu Workspace: Hanging Ema Plaques + Weathered Cedar Slate Frame */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 min-h-0 flex-col lg:flex-row gap-4 px-4 sm:px-7 py-4">
        {/* Left Sidebar: Hanging Wooden Ema Plaques */}
        <aside
          aria-label="Study Board Topics"
          className="shrink-0 lg:w-64 flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-y-auto pb-1 lg:pb-0"
        >
          <div className="hidden lg:flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#c9a24d] px-1">
            <span>Ema Plaques</span>
            <span className="text-[#c8bca8]/60">{STUDY_BOARD_REGISTRY.length} active</span>
          </div>

          {STUDY_BOARD_REGISTRY.map((mod) => {
            const isActive = mod.id === activeModule.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  setActiveId(mod.id);
                  setParams({ ...mod.defaultParams });
                  setInputDrafts(
                    Object.fromEntries(
                      Object.entries(mod.defaultParams).map(([k, v]) => [k, String(v)])
                    )
                  );
                  jumpToStep(0, true);
                }}
                className={cn(
                  "relative shrink-0 lg:w-full text-left px-3.5 py-2.5 border transition-colors",
                  "bg-gradient-to-b from-[#2b2017] to-[#1c1510]",
                  isActive
                    ? "border-[#c9a24d] shadow-[0_0_18px_rgba(201,162,77,0.22)]"
                    : "border-[#c9a24d]/25 hover:border-[#c9a24d]/60"
                )}
              >
                {/* Red/gold ema cord knot */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-2 right-2.5 h-2 w-2 rounded-full",
                    isActive ? "bg-[#a62c2b] ring-2 ring-[#c9a24d]/70" : "bg-[#c9a24d]/40"
                  )}
                />
                <div className="text-[10px] uppercase tracking-[0.16em] text-[#c9a24d]">
                  Active Plaque
                </div>
                <div className="font-temple-serif text-xs sm:text-sm font-medium text-[#f2eadc] mt-0.5 pr-4">
                  {mod.title}
                </div>
                <div className="text-[11px] text-[#c8bca8]/75 mt-0.5 line-clamp-1">
                  {mod.subtitle}
                </div>
              </button>
            );
          })}

          {/* Quiet placeholders noting more plaques unlock after chalk approval */}
          <div className="hidden lg:block pt-2 border-t border-[#c9a24d]/15 space-y-2">
            <div className="text-[10px] uppercase tracking-[0.16em] text-[#c8bca8]/55 px-1">
              More plaques unlock after chalk approval
            </div>
            {PLACEHOLDER_PLAQUES.map((p) => (
              <div
                key={p.id}
                aria-disabled="true"
                className="px-3.5 py-2 border border-[#c9a24d]/15 bg-[#17120e]/70 opacity-55"
              >
                <div className="font-temple-serif text-xs text-[#d6cab5]">{p.title}</div>
                <div className="text-[10px] text-[#c8bca8]/65">{p.subtitle}</div>
              </div>
            ))}
          </div>
        </aside>

        {/* Center: Weathered Dark Cedar Frame + Two Warm Hanging Lanterns + Dark Slate Canvas */}
        <div className="relative flex-1 min-h-0 flex flex-col">
          <HangingLantern side="left" />
          <HangingLantern side="right" />

          {/* Weathered Dark Cedar Frame */}
          <div
            ref={canvasWrapRef}
            className="relative flex-1 min-h-[260px] rounded-sm border-[6px] border-[#2e2218] bg-[#141816] shadow-[inset_0_0_24px_rgba(0,0,0,0.75),0_18px_48px_rgba(0,0,0,0.7)] ring-1 ring-[#c9a24d]/30 overflow-hidden"
          >
            <canvas
              ref={canvasRef}
              className="block h-full w-full"
            />

            {/* Step indicator badge inside top-left of slate */}
            <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 bg-[#0e0c0a]/70 border border-[#c9a24d]/25 px-2.5 py-1 text-[11px]">
              <span className="text-[#c9a24d] font-temple-serif">
                Step {stepIndex + 1} / {activeModule.steps.length}
              </span>
              <span className="text-[#c8bca8]/50">·</span>
              <span className="text-[#f2eadc]/90">{activeStep.title}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Wooden-Peg & Carved Slate Controls */}
      <footer className="shrink-0 border-t border-[#c9a24d]/30 bg-[#17120e]/95 px-4 sm:px-7 py-3">
        <div className="mx-auto max-w-7xl space-y-2.5">
          {/* One crisp line of explanation per step */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c9a24d]/15 pb-2">
            <p className="text-xs sm:text-sm text-[#f2eadc] font-temple-serif tracking-wide">
              <span className="text-[#c9a24d] mr-2">{activeStep.title}:</span>
              {activeStep.explanation}
            </p>
            <div className="flex items-center gap-1.5">
              {activeModule.steps.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jumpToStep(idx)}
                  aria-label={`Jump to ${s.title}`}
                  className={cn(
                    "h-2 w-6 rounded-full transition-colors",
                    idx === stepIndex
                      ? "bg-[#c9a24d]"
                      : idx < stepIndex
                      ? "bg-[#c9a24d]/45 hover:bg-[#c9a24d]/70"
                      : "bg-[#f2eadc]/15 hover:bg-[#f2eadc]/30"
                  )}
                />
              ))}
            </div>
          </div>

          {/* Controls row: Wooden pegs + Carved slate numeric inputs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Playback wooden-peg & plaque controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="temple-plaque-btn text-xs min-w-[84px] justify-center"
              >
                <span>{isPlaying ? "Pause" : "Play"}</span>
              </button>
              <button
                type="button"
                onClick={handlePrevStep}
                disabled={stepIndex <= 0}
                className="temple-plaque-btn text-xs disabled:opacity-40 disabled:pointer-events-none"
              >
                Prev Step
              </button>
              <button
                type="button"
                onClick={handleNextStep}
                disabled={stepIndex >= activeModule.steps.length - 1}
                className="temple-plaque-btn text-xs disabled:opacity-40 disabled:pointer-events-none"
              >
                Next Step
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="temple-plaque-btn text-xs"
              >
                Restart
              </button>

              {/* Speed 0.5x, 1x, 2x */}
              <div
                role="group"
                aria-label="Playback speed"
                className="flex items-center border border-[#c9a24d]/30 bg-[#0e0c0a]/80"
              >
                {SPEED_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSpeed(opt)}
                    className={cn(
                      "px-2.5 py-1.5 text-[11px] font-mono transition-colors",
                      speed === opt
                        ? "bg-[#c9a24d]/25 text-[#c9a24d] font-semibold"
                        : "text-[#c8bca8] hover:text-[#f2eadc]"
                    )}
                  >
                    {opt}×
                  </button>
                ))}
              </div>
            </div>

            {/* Editable numeric inputs styled as carved slate/timber tiles */}
            <div className="flex flex-wrap items-center gap-2">
              {activeModule.params.map((param) => (
                <label
                  key={param.key}
                  className="flex items-center gap-1.5 bg-[#141816] border border-[#3d2e21] ring-1 ring-[#c9a24d]/20 px-2 py-1 text-[11px]"
                >
                  <span className="font-temple-serif text-[#c9a24d] whitespace-nowrap">
                    {param.label}
                  </span>
                  <input
                    type="number"
                    min={param.min}
                    max={param.max}
                    step={param.step}
                    value={inputDrafts[param.key] ?? String(params[param.key] ?? param.defaultValue)}
                    onChange={(e) =>
                      handleParamChange(param.key, e.target.value, param.min, param.max)
                    }
                    onBlur={() =>
                      handleParamBlur(param.key, param.min, param.max, param.defaultValue)
                    }
                    className="w-14 bg-[#0e0c0a] border border-[#c9a24d]/30 px-1.5 py-0.5 text-right font-mono text-xs text-[#f2eadc] focus:border-[#c9a24d] focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
