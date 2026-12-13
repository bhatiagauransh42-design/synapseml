"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Upload, ArrowRight, CheckCircle2, Compass } from "lucide-react";
import type { SchoolChapter, SchoolDefinition, SchoolId } from "@/lib/schools/schema";

type TrackMode = "all" | "ml" | "quant" | "cp";

interface TrackConfig {
  id: Exclude<TrackMode, "all">;
  label: string;
  subtitle: string;
  anchorTexts: string;
  coreOrder: SchoolId[];
  supportingOrder: SchoolId[];
}

const TRACK_CONFIGS: Record<Exclude<TrackMode, "all">, TrackConfig> = {
  ml: {
    id: "ml",
    label: "AI / ML Track",
    subtitle: "Python & math foundations -> classical ML -> neural nets -> LLM agents & production deployment.",
    anchorTexts: "Bishop (PRML) · Hastie/Tibshirani (ESL) · Goodfellow (DL) · AI Engineering from Scratch",
    coreOrder: ["python", "math", "data-science", "ml", "deep-learning", "ai-agents", "research-deploy", "testing"],
    supportingOrder: ["dsa", "cpp-systems", "quant", "cp"],
  },
  quant: {
    id: "quant",
    label: "Quant & Trading Track",
    subtitle: "Measure/stochastic math & numerical Python -> low-latency C++ -> derivatives, microstructure & backtesting.",
    anchorTexts: "Shreve (Stochastic Calculus) · Glasserman (Monte Carlo) · López de Prado · Hull",
    coreOrder: ["math", "python", "data-science", "cpp-systems", "quant", "ml", "testing"],
    supportingOrder: ["deep-learning", "dsa", "cp", "ai-agents", "research-deploy"],
  },
  cp: {
    id: "cp",
    label: "Competitive Programming Track",
    subtitle: "Systems C++ & STL speed -> DSA proof patterns -> CSES/Codeforces contests -> discrete math & stress testing.",
    anchorTexts: "Laaksonen (CP Handbook) · CSES Problem Set · CP-Algorithms · USACO Guide · CLRS",
    coreOrder: ["cpp-systems", "dsa", "cp", "math", "python", "testing"],
    supportingOrder: ["data-science", "ml", "quant", "deep-learning", "ai-agents", "research-deploy"],
  },
};

const PHASES = [
  { phase: "Phase 1 · Foundations", schools: "Python L1, C++ L1, Math L1, Git & CLI" },
  { phase: "Phase 2 · Problem Solver", schools: "DSA L1-L2, CP L1, Python L2, Data Science L1" },
  { phase: "Phase 3 · Statistical & Algorithmic Depth", schools: "Math L2, DSA L3, CP L2, Data Science L2" },
  { phase: "Phase 4 · Classical ML", schools: "ML L1-L2, Data Science L3, Optimization" },
  { phase: "Phase 5 · Deep Learning & Systems", schools: "Deep Learning L1-L3, C++ L2-L3, Testing L1-L2" },
  { phase: "Phase 6 · Specialize (Quant & AI)", schools: "Quant L1-L3, AI Agents L1-L3, Testing L3" },
  { phase: "Phase 7 · Research & Expert", schools: "Research & Deploy L1-L4, Paper Reproduction, Capstones" },
];

export function SchoolsHubClient({
  schools,
  chapters,
}: {
  schools: readonly SchoolDefinition[];
  chapters: readonly SchoolChapter[];
}) {
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [importMsg, setImportMsg] = useState("");
  const [trackMode, setTrackMode] = useState<TrackMode>("all");

  useEffect(() => {
    const sync = () => {
      try {
        const raw = JSON.parse(localStorage.getItem("synapse_schools_progress_v1") || "{}");
        setCompleted(raw.completed || {});
        const chosen = localStorage.getItem("synapse_chosen_course");
        if (chosen === "ml" || chosen === "quant" || chosen === "cp") {
          setTrackMode(chosen);
        }
      } catch {
        // ignore
      }
    };
    sync();
    window.addEventListener("synapse-track-change", sync);
    return () => window.removeEventListener("synapse-track-change", sync);
  }, []);

  const handleSelectTrack = (mode: TrackMode) => {
    setTrackMode(mode);
    try {
      if (mode !== "all") {
        localStorage.setItem("synapse_chosen_course", mode);
        window.dispatchEvent(new Event("synapse-track-change"));
      }
    } catch {
      // ignore
    }
  };

  const readyCount = chapters.filter((c) => c.status === "ready").length;
  const completedCount = Object.values(completed).filter(Boolean).length;

  const handleExport = () => {
    const data = localStorage.getItem("synapse_schools_progress_v1") || "{}";
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "synapseml-progress.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((txt) => {
      try {
        const parsed = JSON.parse(txt);
        localStorage.setItem("synapse_schools_progress_v1", JSON.stringify(parsed));
        setCompleted(parsed.completed || {});
        setImportMsg("Progress imported cleanly.");
      } catch {
        setImportMsg("Invalid JSON file.");
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#0c0a08] text-[#f2eadc] px-4 sm:px-8 py-10 max-w-6xl mx-auto space-y-10">
      <header className="border-b border-[#c9a24d]/25 pb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs uppercase tracking-[0.22em] text-[#c9a24d]">
            12 Connected Schools · 4 Levels · 18-Part Textbook Format
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button type="button" onClick={handleExport} className="inline-flex items-center gap-1.5 border border-[#c9a24d]/30 px-3 py-1 text-[#c9a24d] hover:border-[#c9a24d]">
              <Download className="w-3.5 h-3.5" /> Export Progress
            </button>
            <label className="inline-flex items-center gap-1.5 border border-[#c9a24d]/30 px-3 py-1 text-[#c8bca8] hover:border-[#c9a24d] cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Import JSON
              <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
            </label>
            <Link href="/temple" className="border border-[#a62c2b] bg-[#a62c2b]/25 px-3 py-1 text-[#f2eadc]">
              Temple Grounds
            </Link>
          </div>
        </div>

        <h1 className="font-temple-serif text-3xl sm:text-5xl">The 12-School Mastery Blueprint</h1>
        <p className="text-sm text-[#c8bca8] max-w-3xl">
          Every school progresses from L1 Beginner (zero prior knowledge) through L4 Research/Expert using the 18-part chapter template with built-in system compilers.
        </p>
        <div className="flex flex-wrap gap-4 text-xs font-mono text-[#c9a24d]">
          <span>Ready 18-Part L1 Chapters: {readyCount}/12 Schools</span>
          <span>·</span>
          <span>Planned L2-L4 Syllabus Nodes: {chapters.length - readyCount}</span>
          <span>·</span>
          <span>Mastered: {completedCount}</span>
        </div>
        {importMsg && <div className="text-xs text-[#6fa68e]">{importMsg}</div>}
      </header>

      {/* Track Organization Switcher (12-School Method per Discipline) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border border-[#c9a24d]/25 bg-[#14110e] p-3">
          <div className="flex items-center gap-2 text-xs text-[#c9a24d]">
            <Compass className="w-4 h-4" />
            <span className="uppercase tracking-[0.16em]">Organize 12 Schools By Discipline</span>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {(
              [
                { id: "all", label: "All 12 Schools (Master Order)" },
                { id: "ml", label: "AI / ML Track" },
                { id: "quant", label: "Quant Track" },
                { id: "cp", label: "CP Track" },
              ] as const
            ).map((tab) => {
              const active = trackMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTrack(tab.id)}
                  className={
                    active
                      ? "border border-[#a62c2b] bg-[#a62c2b]/30 px-3 py-1.5 text-[#f2eadc] font-medium"
                      : "border border-[#c9a24d]/25 bg-[#0c0a08] px-3 py-1.5 text-[#b5aa97] hover:border-[#c9a24d]/60 hover:text-[#f2eadc]"
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {trackMode !== "all" && (
          <div className="border-l-2 border-[#a62c2b] bg-[#14110e] px-4 py-3 space-y-1">
            <div className="text-sm font-temple-serif text-[#f2eadc]">{TRACK_CONFIGS[trackMode].label}</div>
            <p className="text-xs text-[#c8bca8]">{TRACK_CONFIGS[trackMode].subtitle}</p>
            <div className="text-[11px] font-mono text-[#c9a24d]">
              Anchor Texts: {TRACK_CONFIGS[trackMode].anchorTexts}
            </div>
          </div>
        )}
      </section>

      {/* Dependency-Aware 7-Phase Order */}
      <section className="space-y-3">
        <h2 className="font-temple-serif text-xl text-[#c9a24d]">Recommended 7-Phase Dependency Order</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PHASES.map((p) => (
            <div key={p.phase} className="border border-[#c9a24d]/20 bg-[#14110e] p-3.5 space-y-1">
              <div className="text-xs font-medium text-[#c9a24d]">{p.phase}</div>
              <div className="text-xs text-[#b5aa97]">{p.schools}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 12 Schools Grid */}
      {(() => {
        const renderSchoolCard = (s: SchoolDefinition, stepBadge?: string) => {
          const schoolChs = chapters.filter((c) => c.school === s.id);
          const readyHere = schoolChs.filter((c) => c.status === "ready").length;
          const firstReady = schoolChs.find((c) => c.status === "ready");
          const masteredHere = schoolChs.filter((c) => completed[`${s.id}/${c.slug}`]).length;
          return (
            <div key={s.id} className="border border-[#c9a24d]/25 bg-[#14110e] p-5 flex flex-col justify-between space-y-4 hover:border-[#c9a24d]/60 transition-colors">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#c9a24d]">
                  <span className="font-mono">
                    {stepBadge ? `${stepBadge} · ` : ""}SCHOOL {String(s.number).padStart(2, "0")} · {s.phaseRange}
                  </span>
                  <span className="font-temple-serif text-2xl">{s.kanji}</span>
                </div>
                <h3 className="font-temple-serif text-lg text-[#f2eadc]">{s.title}</h3>
                <p className="text-xs text-[#b5aa97] leading-relaxed">{s.description}</p>
                <div className="text-[11px] font-mono text-[#9c8e78]">
                  Prerequisites: {s.dependsOn.length ? s.dependsOn.join(", ") : "None (Entry School)"}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#c9a24d]/15">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#6fa68e] inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> {readyHere} Ready ({masteredHere} mastered)
                  </span>
                  <Link href={`/schools/${s.id}`} className="text-[#c9a24d] hover:underline">
                    L1-L4 Tree →
                  </Link>
                </div>
                {firstReady && (
                  <Link
                    href={`/schools/${s.id}/${firstReady.slug}`}
                    className="w-full inline-flex items-center justify-between bg-[#a62c2b]/20 hover:bg-[#a62c2b]/35 border border-[#c9a24d]/30 px-3 py-2 text-xs text-[#f2eadc]"
                  >
                    <span className="truncate">Start: {firstReady.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#c9a24d] shrink-0" />
                  </Link>
                )}
              </div>
            </div>
          );
        };

        if (trackMode === "all") {
          return (
            <section className="space-y-4">
              <h2 className="font-temple-serif text-xl text-[#c9a24d]">All 12 Schools</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {schools.map((s) => renderSchoolCard(s))}
              </div>
            </section>
          );
        }

        const cfg = TRACK_CONFIGS[trackMode];
        const byId = new Map(schools.map((s) => [s.id, s]));
        const coreSchools = cfg.coreOrder.map((id) => byId.get(id)).filter((s): s is SchoolDefinition => Boolean(s));
        const supportingSchools = cfg.supportingOrder.map((id) => byId.get(id)).filter((s): s is SchoolDefinition => Boolean(s));

        return (
          <div className="space-y-8">
            <section className="space-y-4">
              <h2 className="font-temple-serif text-xl text-[#c9a24d]">
                Core Sequence · {cfg.label} ({coreSchools.length} Schools)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {coreSchools.map((s, idx) => renderSchoolCard(s, `STEP ${String(idx + 1).padStart(2, "0")}`))}
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="font-temple-serif text-lg text-[#9c8e78]">
                Supporting & Cross-Discipline Schools ({supportingSchools.length} Schools)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-90">
                {supportingSchools.map((s) => renderSchoolCard(s, "ELECTIVE"))}
              </div>
            </section>
          </div>
        );
      })()}
    </div>
  );
}
