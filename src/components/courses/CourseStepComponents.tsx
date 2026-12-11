"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Play, Pause, SkipForward, RotateCcw, Lightbulb, CheckCircle2, Sparkles } from "lucide-react";
import { ChalkAnimationHost } from "@/lib/courses/animation-registry";
import { useCourseLesson } from "./CourseStepperProvider";
import { CourseJudgePanel } from "./CourseJudgePanel";
import { runPythonInWorker } from "@/components/playground/PyodideRunner";

export function StepSection({
  step,
  title,
  children,
}: {
  step: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={`step-${step}`}
      className="scroll-mt-20 border border-[#c9a24d]/20 bg-[#14110e]/90 p-5 sm:p-7 space-y-4"
    >
      <div className="flex items-center gap-3 border-b border-[#c9a24d]/15 pb-3">
        <span className="inline-flex h-7 w-7 items-center justify-center border border-[#c9a24d]/40 bg-[#a62c2b]/20 text-xs font-mono text-[#c9a24d]">
          {String(step).padStart(2, "0")}
        </span>
        <h2 className="font-temple-serif text-xl sm:text-2xl text-[#f2eadc]">{title}</h2>
      </div>
      <div className="space-y-4 text-[#dfd5c5] leading-relaxed">{children}</div>
    </section>
  );
}

export function CourseAnimation({ animationId }: { animationId: string }) {
  return <ChalkAnimationHost animationId={animationId} />;
}

export function CourseDiagram({
  title,
  caption,
  nodes = [],
  edges = [],
}: {
  title: string;
  caption: string;
  nodes: Array<{ id: string; label: string; kind: "label" | "process" | "memory" }>;
  edges: Array<{ from: string; to: string; label?: string }>;
}) {
  return (
    <div className="border border-[#c9a24d]/25 bg-[#101512] p-5 space-y-3">
      <div className="text-sm font-temple-serif text-[#c9a24d]">{title}</div>
      <div className="flex flex-wrap items-center gap-3">
        {nodes.map((n, idx) => (
          <React.Fragment key={n.id}>
            <div
              className={`px-3.5 py-2 border text-xs font-mono ${
                n.kind === "memory"
                  ? "border-[#6fa68e]/60 text-[#6fa68e] bg-[#6fa68e]/10"
                  : n.kind === "process"
                  ? "border-[#c9a24d]/60 text-[#f2eadc] bg-[#c9a24d]/10"
                  : "border-[#e07a5f]/60 text-[#e07a5f] bg-[#a62c2b]/10"
              }`}
            >
              {n.label}
            </div>
            {idx < nodes.length - 1 && (
              <span className="text-[#c9a24d] text-xs font-mono">
                → {edges[idx]?.label ? `[${edges[idx].label}] ` : ""}
              </span>
            )}
          </React.Fragment>
        ))}
      </div>
      <p className="text-xs text-[#9c8e78]">{caption}</p>
    </div>
  );
}

export function SyncedFlowchart({
  diagramId,
  nodes = [],
  edges = [],
}: {
  diagramId: string;
  nodes: Array<{ id: string; label: string; kind: string; x: number; y: number }>;
  edges: Array<{ from: string; to: string; label?: string }>;
}) {
  const { activeNodes } = useCourseLesson();
  const activeId = activeNodes[diagramId];

  return (
    <div className="border border-[#c9a24d]/25 bg-[#101512] p-4">
      <svg viewBox="0 0 360 320" className="w-full max-w-md mx-auto h-auto">
        {edges.map((e, i) => {
          const from = nodes.find((n) => n.id === e.from);
          const to = nodes.find((n) => n.id === e.to);
          if (!from || !to) return null;
          return (
            <g key={i}>
              <line x1={from.x} y1={from.y + 20} x2={to.x} y2={to.y - 20} stroke="#c9a24d" strokeOpacity="0.45" strokeWidth="1.5" />
              {e.label && (
                <text x={(from.x + to.x) / 2 + 12} y={(from.y + to.y) / 2} fill="#6fa68e" fontSize="10" fontFamily="monospace">
                  {e.label}
                </text>
              )}
            </g>
          );
        })}
        {nodes.map((n) => {
          const active = activeId === n.id;
          return (
            <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
              <rect
                x={-110}
                y={-20}
                width={220}
                height={40}
                rx={n.kind === "start" || n.kind === "end" ? 16 : 2}
                fill={active ? "rgba(166, 44, 43, 0.35)" : "#141815"}
                stroke={active ? "#e07a5f" : "#c9a24d"}
                strokeWidth={active ? 2.5 : 1.2}
              />
              <text x={0} y={4} textAnchor="middle" fill={active ? "#ffffff" : "#f2eadc"} fontSize="11" fontFamily="monospace">
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function PseudocodeAnimator({
  flowchartId,
  lines = [],
  steps = [],
}: {
  flowchartId: string;
  lines: string[];
  steps: Array<{ line: number; nodeId: string; vars: Record<string, string | number>; note: string }>;
}) {
  const { setActiveNodeForFlowchart } = useCourseLesson();
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const cur = steps[idx] ?? steps[0];

  useEffect(() => {
    if (cur) setActiveNodeForFlowchart(flowchartId, cur.nodeId);
  }, [cur, flowchartId, setActiveNodeForFlowchart]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setIdx((p) => {
        if (p + 1 >= steps.length) {
          setPlaying(false);
          return p;
        }
        return p + 1;
      });
    }, 1100);
    return () => clearInterval(timer);
  }, [playing, steps.length]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 border border-[#c9a24d]/25 bg-[#101512] p-4">
      <div className="space-y-2">
        <div className="flex items-center gap-2 pb-2 border-b border-[#c9a24d]/15">
          <button type="button" onClick={() => setPlaying((p) => !p)} className="inline-flex items-center gap-1 border border-[#c9a24d]/40 px-2.5 py-1 text-xs text-[#c9a24d]">
            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {playing ? "Pause" : "Play"}
          </button>
          <button type="button" onClick={() => setIdx((p) => Math.min(steps.length - 1, p + 1))} className="inline-flex items-center gap-1 border border-[#c9a24d]/30 px-2.5 py-1 text-xs text-[#f2eadc]">
            <SkipForward className="w-3 h-3" /> Step
          </button>
          <button type="button" onClick={() => { setPlaying(false); setIdx(0); }} className="inline-flex items-center gap-1 border border-[#c9a24d]/30 px-2.5 py-1 text-xs text-[#9c8e78]">
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
          <span className="ml-auto text-[11px] font-mono text-[#9c8e78]">Step {idx + 1}/{steps.length}</span>
        </div>

        <pre className="font-mono text-xs space-y-1">
          {lines.map((line, i) => {
            const lineNum = i + 1;
            const active = cur?.line === lineNum;
            return (
              <div key={lineNum} className={`px-2 py-1 flex gap-3 ${active ? "bg-[#a62c2b]/30 text-[#ffffff] border-l-2 border-[#e07a5f]" : "text-[#b5aa97]"}`}>
                <span className="text-[#c9a24d]/70 w-4 select-none">{lineNum}</span>
                <span>{line}</span>
              </div>
            );
          })}
        </pre>
      </div>

      <div className="border border-[#c9a24d]/15 bg-[#0c0f0d] p-4 space-y-3">
        <div className="text-xs uppercase tracking-wider text-[#c9a24d]">Live Variable State</div>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(cur?.vars ?? {}).map(([k, v]) => (
            <div key={k} className="border border-[#c9a24d]/20 px-2.5 py-1.5 text-xs font-mono">
              <div className="text-[#9c8e78] text-[10px]">{k}</div>
              <div className="text-[#f2eadc]">{String(v)}</div>
            </div>
          ))}
        </div>
        <p className="text-xs text-[#6fa68e] font-mono">{cur?.note}</p>
      </div>
    </div>
  );
}

export function CourseMainCode({
  tabs = [],
}: {
  tabs: Array<{ language: "python" | "cpp" | "javascript"; label: string; code: string }>;
}) {
  const [activeTab, setActiveTab] = useState(0);
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);

  const cur = tabs[activeTab] ?? tabs[0];

  const handleRun = async () => {
    setRunning(true);
    setOutput("");
    try {
      if (cur.language === "python") {
        const res = await runPythonInWorker(cur.code, [], () => {});
        setOutput(res.error ? `Error: ${res.error}` : res.stdout || "(no output)");
      } else {
        const res = await fetch("/api/run", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language: cur.language, code: cur.code, stdin: "" }),
        });
        const data = await res.json();
        if (!res.ok) setOutput(data.error || "Local runner disabled.");
        else setOutput(data.stderr ? `${data.stdout}\n${data.stderr}` : data.stdout || "(no output)");
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="border border-[#c9a24d]/25 bg-[#101512] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {tabs.map((t, i) => (
            <button
              key={t.label}
              type="button"
              onClick={() => { setActiveTab(i); setOutput(""); }}
              className={`px-3 py-1 text-xs border ${
                i === activeTab ? "border-[#c9a24d] text-[#c9a24d] bg-[#c9a24d]/10" : "border-[#c9a24d]/20 text-[#9c8e78]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button type="button" onClick={handleRun} disabled={running} className="inline-flex items-center gap-1.5 bg-[#a62c2b] text-[#f2eadc] px-3 py-1 text-xs uppercase tracking-wider">
          <Play className="w-3 h-3" /> {running ? "Running..." : "Run"}
        </button>
      </div>
      <pre className="bg-[#0a0c0b] p-3 text-xs font-mono text-[#f2eadc] overflow-x-auto border border-[#c9a24d]/15">
        {cur.code}
      </pre>
      {output && (
        <pre className="bg-[#0c0a08] p-3 text-xs font-mono text-[#6fa68e] border border-[#6fa68e]/30 whitespace-pre-wrap">
          {output}
        </pre>
      )}
    </div>
  );
}

export function CoursePracticeSection({
  course,
  moduleId,
  lessonSlug,
}: {
  course?: string;
  moduleId?: string;
  lessonSlug?: string;
}) {
  const { lessonId, practice, solvedPracticeIds, markPracticeSolved } = useCourseLesson();
  const c = course ?? lessonId.split("-")[0];
  const m = moduleId ?? lessonId.split("-").slice(1, 3).join("-");
  const l = lessonSlug ?? "";

  return (
    <div className="space-y-6">
      <div className="text-xs font-mono text-[#c9a24d]">
        Solved {solvedPracticeIds.length}/{practice.length} practice problems
      </div>
      {practice.map((q) => (
        <CourseJudgePanel
          key={q.id}
          course={c}
          moduleId={m}
          lessonSlug={l}
          lessonId={lessonId}
          question={q}
          onSolved={markPracticeSolved}
        />
      ))}
    </div>
  );
}

export function CourseIntuitionSection() {
  const { intuition, solvedIntuitionIds, markIntuitionSolved } = useCourseLesson();
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [hintLevel, setHintLevel] = useState<Record<string, number>>({});

  return (
    <div className="space-y-5">
      <div className="text-xs font-mono text-[#c9a24d]">
        Completed {solvedIntuitionIds.length}/{intuition.length} intuition drills
      </div>
      {intuition.map((q) => {
        const pick = selected[q.id];
        const isCorrect = pick === q.correctIndex;
        const h = hintLevel[q.id] ?? 0;
        return (
          <div key={q.id} className="border border-[#c9a24d]/25 bg-[#120f0c] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 border border-[#c9a24d]/30 text-[#c9a24d]">
                {q.variant.replace("-", " ")}
              </span>
              <button
                type="button"
                onClick={() => setHintLevel((prev) => ({ ...prev, [q.id]: Math.min(3, (prev[q.id] ?? 0) + 1) }))}
                className="inline-flex items-center gap-1 text-xs text-[#c9a24d] hover:underline"
              >
                <Lightbulb className="w-3.5 h-3.5" /> Hint ({h}/3)
              </button>
            </div>
            <p className="text-sm text-[#f2eadc] font-medium">{q.prompt}</p>
            {h > 0 && (
              <div className="space-y-1 border-l-2 border-[#c9a24d]/50 pl-3 text-xs text-[#c8bca8]">
                {q.hints.slice(0, h).map((hint, idx) => (
                  <div key={idx}>Hint {idx + 1}: {hint}</div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {q.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelected((p) => ({ ...p, [q.id]: idx }));
                    if (idx === q.correctIndex) markIntuitionSolved(q.id);
                  }}
                  className={`text-left px-3 py-2 text-xs border transition-colors ${
                    pick === idx
                      ? idx === q.correctIndex
                        ? "border-[#6fa68e] bg-[#6fa68e]/15 text-[#6fa68e]"
                        : "border-[#e07a5f] bg-[#a62c2b]/20 text-[#e07a5f]"
                      : "border-[#c9a24d]/20 text-[#d8ccb8] hover:border-[#c9a24d]/50"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {pick !== undefined && (
              <div className={`text-xs font-mono ${isCorrect ? "text-[#6fa68e]" : "text-[#e07a5f]"}`}>
                {isCorrect ? "Correct — " : "Not quite — "}
                {q.explanation}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function CourseLessonComplete({
  xp,
  summary,
  nextHref,
  nextTitle,
}: {
  xp: number;
  summary: string;
  nextHref: string;
  nextTitle: string;
}) {
  const { lessonCompleted, markLessonComplete } = useCourseLesson();
  return (
    <div className="border border-[#c9a24d]/40 bg-[#141815] p-6 space-y-4">
      <div className="flex items-center gap-2 text-[#c9a24d]">
        <Sparkles className="w-5 h-5" />
        <span className="text-xs uppercase tracking-[0.2em]">Shrine Complete · +{xp} XP</span>
      </div>
      <p className="text-sm text-[#f2eadc]">{summary}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={markLessonComplete}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider border ${
            lessonCompleted
              ? "border-[#6fa68e] text-[#6fa68e] bg-[#6fa68e]/10"
              : "border-[#c9a24d] bg-[#a62c2b] text-[#f2eadc]"
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {lessonCompleted ? "Katana Forge Progress Saved" : "Claim XP & Forge Katana"}
        </button>
        <Link href={nextHref} className="px-4 py-2 text-xs uppercase tracking-wider border border-[#c9a24d]/40 text-[#c9a24d] hover:bg-[#c9a24d]/10">
          Next: {nextTitle} →
        </Link>
      </div>
    </div>
  );
}
