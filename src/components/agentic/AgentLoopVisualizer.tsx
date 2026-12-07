"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  Brain,
  CheckCircle2,
  Eye,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";

type StepKind = "thought" | "action" | "observation" | "answer";

interface AgentStep {
  id: number;
  kind: StepKind;
  title: string;
  content?: string;
  toolName?: string;
  payload?: string;
  latencyMs?: number;
}

interface AgentScenario {
  id: string;
  label: string;
  query: string;
  steps: AgentStep[];
}

const SCENARIOS: AgentScenario[] = [
  {
    id: "drift",
    label: "MLOps Drift Diagnosis",
    query:
      "Production fraud model precision dropped 8% in the last 2 hours. Diagnose the root cause and recommend mitigation.",
    steps: [
      {
        id: 1,
        kind: "thought",
        title: "Decompose the Alert",
        content:
          "Precision dropped 8% in 2 hours. I should first query Prometheus/Grafana metrics for prediction distribution and feature null-rates, then check recent feature store schema deployments.",
      },
      {
        id: 2,
        kind: "action",
        title: "Invoke Telemetry Tool",
        toolName: "query_feature_drift",
        payload: `{ "model": "fraud_xgb_v4", "window": "2h", "metric": "psi_and_null_rate" }`,
        latencyMs: 142,
      },
      {
        id: 3,
        kind: "observation",
        title: "Feature Store Observation",
        content:
          "Feature `card_bin_risk_score` has a 94.2% NULL rate starting at 14:10 UTC (PSI = 0.89). All other 42 features are nominal (PSI < 0.04).",
      },
      {
        id: 4,
        kind: "thought",
        title: "Verify Upstream Kafka Consumer",
        content:
          "A sudden 94% null rate on a single enrichment feature points to an upstream Flink/Kafka enrichment job failure rather than organic concept drift. Let's inspect the Flink job status.",
      },
      {
        id: 5,
        kind: "action",
        title: "Check Flink Pipeline Health",
        toolName: "get_flink_job_status",
        payload: `{ "job_name": "bin_enrichment_stream_prod" }`,
        latencyMs: 88,
      },
      {
        id: 6,
        kind: "observation",
        title: "Pipeline Error Observed",
        content:
          "Job `bin_enrichment_stream_prod` is in RESTARTING loop: `RedisTimeoutException` on cluster `redis-enrich-02` after 14:09 UTC.",
      },
      {
        id: 7,
        kind: "answer",
        title: "Root Cause & Actionable Mitigation",
        content:
          "Root Cause: Upstream `bin_enrichment_stream_prod` Flink job is timing out on `redis-enrich-02`, causing 94.2% nulls in `card_bin_risk_score`. Immediate Mitigation: (1) Failover `redis-enrich-02` replica, (2) Enable fallback to `fraud_xgb_v3_no_bin` shadow model until PSI < 0.1.",
      },
    ],
  },
  {
    id: "rag-cost",
    label: "GPU Serving Trade-off",
    query:
      "Can we serve Llama-3-70B at 50 QPS with p95 TTFT < 350ms on a 4xH100 node, or do we need quantization?",
    steps: [
      {
        id: 1,
        kind: "thought",
        title: "Compute Memory Footprint",
        content:
          "First check if 70B parameters in FP16 fit on 4x H100 (80GB each = 320GB total VRAM) alongside KV cache for 50 QPS.",
      },
      {
        id: 2,
        kind: "action",
        title: "Run Memory & Roofline Calculator",
        toolName: "calc_llm_serving_budget",
        payload: `{ "params_b": 70, "precision": "fp16", "gpus": 4, "vram_gb": 80, "qps": 50 }`,
        latencyMs: 65,
      },
      {
        id: 3,
        kind: "observation",
        title: "Memory & Bandwidth Result",
        content:
          "FP16 weights = 140 GB. Remaining VRAM for KV-cache + activations = 180 GB. However, memory-bandwidth bound decode at batch=32 yields p95 TTFT ≈ 520ms (> 350ms SLA).",
      },
      {
        id: 4,
        kind: "action",
        title: "Simulate FP8 / AWQ-INT4 Quantization",
        toolName: "calc_llm_serving_budget",
        payload: `{ "params_b": 70, "precision": "fp8", "gpus": 4, "vram_gb": 80, "qps": 50 }`,
        latencyMs: 58,
      },
      {
        id: 5,
        kind: "observation",
        title: "Quantized Serving Result",
        content:
          "FP8 weights = 70 GB (250 GB free for KV-cache). Memory bandwidth demand halves; p95 TTFT drops to 240ms with < 0.3% MMLU accuracy delta.",
      },
      {
        id: 6,
        kind: "answer",
        title: "Final Architecture Recommendation",
        content:
          "FP16 violates the 350ms p95 TTFT SLA (520ms). Deploy with FP8 TensorRT-LLM / vLLM on 4x H100 (TP=4) with continuous batching and prefix caching to achieve ~240ms p95 TTFT at 50 QPS.",
      },
    ],
  },
];

const KIND_META: Record<
  StepKind,
  {
    label: string;
    color: string;
    bg: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  thought: {
    label: "Thought",
    color: "text-violet-400",
    bg: "border-violet-500/30 bg-violet-500/10",
    Icon: Brain,
  },
  action: {
    label: "Action (Tool Call)",
    color: "text-amber-400",
    bg: "border-amber-500/30 bg-amber-500/10",
    Icon: Wrench,
  },
  observation: {
    label: "Observation",
    color: "text-sky-400",
    bg: "border-sky-500/30 bg-sky-500/10",
    Icon: Eye,
  },
  answer: {
    label: "Final Answer",
    color: "text-emerald-400",
    bg: "border-emerald-500/30 bg-emerald-500/10",
    Icon: CheckCircle2,
  },
};

export function AgentLoopVisualizer() {
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0].id);
  const [visibleCount, setVisibleCount] = useState<number>(1);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const scenario =
    SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const isComplete = visibleCount >= scenario.steps.length;

  useEffect(() => {
    if (!autoPlay) return;
    if (isComplete) {
      setAutoPlay(false);
      return;
    }
    const timer = setTimeout(() => {
      setVisibleCount((c) => Math.min(scenario.steps.length, c + 1));
    }, 1100);
    return () => clearTimeout(timer);
  }, [autoPlay, visibleCount, isComplete, scenario.steps.length]);

  const selectScenario = (id: string) => {
    setAutoPlay(false);
    setScenarioId(id);
    setVisibleCount(1);
  };

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--muted)]/40 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">
              ReAct Agent Reasoning Loop Visualizer
            </h3>
            <p className="text-xs text-[var(--muted-foreground)]">
              Step through Thought → Action (Tool Call) → Observation → Final Answer
            </p>
          </div>
        </div>

        {/* Scenario Switcher */}
        <div className="flex items-center gap-1.5">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => selectScenario(s.id)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                s.id === scenarioId
                  ? "bg-indigo-500 text-white"
                  : "border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* User Prompt Banner */}
      <div className="border-b border-[var(--border)] bg-[var(--background)]/50 px-5 py-3">
        <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--muted-foreground)] mb-1">
          User Query
        </div>
        <p className="text-sm font-medium text-[var(--foreground)]">
          “{scenario.query}”
        </p>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-2.5 bg-[var(--muted)]/20">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoPlay((p) => !p)}
            disabled={isComplete}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-40 transition-colors"
          >
            {autoPlay ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Auto-Play Loop</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() =>
              setVisibleCount((c) => Math.min(scenario.steps.length, c + 1))
            }
            disabled={isComplete || autoPlay}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--muted)] disabled:opacity-40 transition-colors"
          >
            <StepForward className="h-3.5 w-3.5" />
            <span>Next Step</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              setVisibleCount(1);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1.5 text-xs font-medium hover:bg-[var(--muted)] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <span className="font-mono text-xs text-[var(--muted-foreground)]">
          Step {visibleCount} / {scenario.steps.length}
        </span>
      </div>

      {/* Animated Trace */}
      <div className="p-5 space-y-3 max-h-[480px] overflow-y-auto">
        <AnimatePresence initial={false}>
          {scenario.steps.slice(0, visibleCount).map((step) => {
            const meta = KIND_META[step.kind];
            const Icon = meta.Icon;
            return (
              <motion.div
                key={`${scenario.id}-${step.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={cn("rounded-xl border p-4", meta.bg)}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <Icon className={cn("h-4 w-4", meta.color)} />
                    <span
                      className={cn(
                        "text-xs font-mono font-semibold uppercase tracking-wider",
                        meta.color
                      )}
                    >
                      {meta.label}
                    </span>
                    <span className="text-xs font-medium text-[var(--foreground)]">
                      · {step.title}
                    </span>
                  </div>
                  {step.latencyMs && (
                    <span className="rounded bg-black/30 px-2 py-0.5 font-mono text-[10px] text-[var(--muted-foreground)]">
                      {step.latencyMs}ms
                    </span>
                  )}
                </div>

                {step.content && (
                  <p className="text-sm leading-relaxed text-[var(--foreground)]/90">
                    {step.content}
                  </p>
                )}

                {step.toolName && (
                  <div className="mt-2.5 rounded-lg border border-zinc-800 bg-[#0d1117] p-3 font-mono text-xs text-zinc-200 overflow-x-auto">
                    <div className="text-amber-400 mb-1">
                      tool: {step.toolName}()
                    </div>
                    <pre className="text-zinc-300">{step.payload}</pre>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
