"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Circle, Download, Flame } from "lucide-react";
import {
  computeKatanaProgress,
  type KatanaModuleId,
  type KatanaNoteSummary,
} from "@/lib/katana";
import { useReadingMode } from "@/components/providers/ReadingModeProvider";
import { StudyBoardPlayer } from "@/components/study-board/StudyBoardPlayer";
import { cn } from "@/lib/utils";

interface KatanaForgeClientProps {
  notesByModule: Record<KatanaModuleId, KatanaNoteSummary[]>;
}

function downloadMasterCertificate(
  badgeTitle: string,
  completedCount: number,
  totalCount: number
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 900;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Sumi background & gold border
  ctx.fillStyle = "#0e0c0a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#c9a24d";
  ctx.lineWidth = 6;
  ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);
  ctx.strokeStyle = "rgba(201,162,77,0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(62, 62, canvas.width - 124, canvas.height - 124);

  // Vermilion seal
  ctx.fillStyle = "#a62c2b";
  ctx.fillRect(640, 120, 120, 44);
  ctx.fillStyle = "#f2eadc";
  ctx.font = "bold 20px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("SYNAPSEML", 700, 149);

  ctx.fillStyle = "#c9a24d";
  ctx.font = "22px Georgia, serif";
  ctx.fillText("CERTIFICATE OF SWORDSMITH MASTERY", 700, 240);

  ctx.fillStyle = "#f2eadc";
  ctx.font = "bold 54px Georgia, serif";
  ctx.fillText(badgeTitle, 700, 330);

  ctx.fillStyle = "#cfc4b0";
  ctx.font = "24px Georgia, serif";
  ctx.fillText(
    `Completed all 5 Katana Forging Tiers (${completedCount}/${totalCount} Study Notes)`,
    700,
    415
  );
  ctx.fillText(
    "Foundations · Core ML · Deep Learning & AI · MLOps · Quant, Crypto & Competitive Algorithms",
    700,
    460
  );

  // Drawn gold Katana silhouette
  ctx.strokeStyle = "#c9a24d";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(260, 610);
  ctx.lineTo(1140, 560);
  ctx.stroke();
  ctx.strokeStyle = "#a62c2b";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(410, 568);
  ctx.lineTo(410, 648);
  ctx.stroke();

  ctx.fillStyle = "#c9a24d";
  ctx.font = "18px monospace";
  ctx.fillText(`Forged on ${new Date().toISOString().slice(0, 10)} · Golden Temple Sanctuary`, 700, 760);

  const link = document.createElement("a");
  link.download = "synapseml-katana-master-certificate.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function KatanaForgeClient({ notesByModule }: KatanaForgeClientProps) {
  const { completedSlugs, isCompleted, toggleComplete } = useReadingMode();
  const [boardOpen, setBoardOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<KatanaModuleId>("foundation");

  const progress = useMemo(
    () => computeKatanaProgress(completedSlugs, notesByModule),
    [completedSlugs, notesByModule]
  );

  const activeStage = progress.stages.find((s) => s.meta.moduleId === activeTab) ?? progress.stages[0];
  const activeNotes = notesByModule[activeTab] ?? [];

  return (
    <div className="space-y-8 text-[#f2eadc]">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#c9a24d]/25 pb-6">
        <div>
          <div className="text-[11px] uppercase tracking-[0.25em] text-[#c9a24d]">
            Katana Forging Progression · {progress.totalCompleted}/{progress.totalNotes} Forged ({progress.overallPercent}%)
          </div>
          <h1 className="font-temple-serif text-3xl sm:text-4xl font-semibold mt-1">
            The Synapse Katana Forge
          </h1>
          <p className="text-sm text-[#c8bca8] mt-2 max-w-2xl">
            Master the 5 sequential tiers—from Foundations and Classical ML through Deep Learning, Production MLOps, and Quantitative Trading &amp; Algorithms—to forge all five parts of your blade.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setBoardOpen(true)}
            className="temple-plaque-btn text-xs"
          >
            <Flame className="h-3.5 w-3.5 text-[#c9a24d]" />
            <span>Watch Forging on Study Board</span>
          </button>

          {progress.isMasterComplete && (
            <button
              type="button"
              onClick={() =>
                downloadMasterCertificate(
                  "Grandmaster of the Blade",
                  progress.totalCompleted,
                  progress.totalNotes
                )
              }
              className="temple-seal-btn"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Certificate</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Katana Forging Visual & Badges */}
      <div className="border border-[#c9a24d]/25 bg-[#14110e] p-6 space-y-5">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[#c9a24d]">
          <span>Blade Assembly Progress (Stage {progress.unlockedStage} / 5)</span>
          <span className="text-[#c8bca8]">
            {progress.isMasterComplete ? "⚔️ Synapse Katana Complete" : "Complete 100% of each module to unlock"}
          </span>
        </div>

        <svg viewBox="0 0 900 130" className="w-full h-auto max-h-32" aria-label="Synapse Katana Forging Progress">
          {/* Stand (Stage 4+) */}
          <g opacity={progress.unlockedStage >= 4 ? 1 : 0.15}>
            <line x1="120" y1="112" x2="780" y2="112" stroke="#c9a24d" strokeWidth="2.5" />
            <line x1="210" y1="112" x2="210" y2="74" stroke="#c9a24d" strokeWidth="2.5" />
            <line x1="680" y1="112" x2="680" y2="62" stroke="#c9a24d" strokeWidth="2.5" />
          </g>
          {/* Stage 1: Tsuka & Tsuba */}
          <g opacity={progress.unlockedStage >= 1 ? 1 : 0.25}>
            <rect x="120" y="54" width="150" height="16" fill="#241c15" stroke="#c9a24d" strokeWidth="1.5" />
            <rect x="270" y="36" width="10" height="52" fill="#c9a24d" />
          </g>
          {/* Stage 2: Sunobe Blade */}
          <g opacity={progress.unlockedStage >= 2 ? 1 : 0.2}>
            <path d="M280 54 Q540 48 800 36 L782 54 Q540 66 280 68 Z" fill="#cfc4b0" fillOpacity="0.18" stroke="#f2eadc" strokeWidth="1.6" />
          </g>
          {/* Stage 3: Hamon Tempered Edge */}
          {progress.unlockedStage >= 3 && (
            <path d="M286 63 Q380 56 460 58 T640 50 T780 42" fill="none" stroke="#6fa68e" strokeWidth="1.8" />
          )}
          {/* Stage 5: Mathematical Engraving */}
          {progress.unlockedStage >= 5 && (
            <text x="330" y="55" fill="#c9a24d" fontSize="11" fontFamily="monospace">
              Δ · Γ · x·y=k · Σ · O(log n)
            </text>
          )}
        </svg>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {progress.stages.map((st) => (
            <button
              key={st.meta.moduleId}
              type="button"
              onClick={() => setActiveTab(st.meta.moduleId)}
              className={cn(
                "text-left p-3.5 border transition-colors",
                activeTab === st.meta.moduleId
                  ? "border-[#a62c2b] bg-[#1e1712]"
                  : "border-[#c9a24d]/20 bg-[#100d0a] hover:border-[#c9a24d]/55"
              )}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#c9a24d] font-medium">
                  {st.meta.badgeIcon} Stage {st.meta.stage}
                </span>
                <span className="text-[11px] font-mono text-[#c8bca8]">
                  {st.completedCount}/{st.totalCount}
                </span>
              </div>
              <div className="font-temple-serif text-sm font-semibold text-[#f2eadc] mt-1">
                {st.meta.badgeTitle}
              </div>
              <div className="text-[11px] text-[#c8bca8]/80 mt-0.5 line-clamp-1">
                {st.meta.partTitle}
              </div>
              <div className="mt-2 h-1 bg-[#241c15] overflow-hidden">
                <div
                  className={cn("h-full", st.unlocked ? "bg-[#c9a24d]" : "bg-[#a62c2b]")}
                  style={{ width: `${st.percent}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Active Module Study Notes List */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-temple-serif text-2xl font-semibold text-[#f2eadc]">
              {activeStage.meta.moduleTitle}
            </h2>
            <p className="text-xs text-[#c8bca8] mt-1">
              {activeStage.meta.goal} · Unlocks <span className="text-[#c9a24d]">{activeStage.meta.badgeIcon} {activeStage.meta.badgeTitle}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#c9a24d]">
            <Award className="h-4 w-4" />
            <span>{activeStage.percent}% Complete</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeNotes.map((note) => {
            const done = isCompleted(note.id) || isCompleted(note.slug);
            return (
              <div
                key={note.id}
                className={cn(
                  "flex items-start justify-between gap-3 p-4 border transition-colors",
                  done
                    ? "border-[#c9a24d]/45 bg-[#181410]"
                    : "border-[#c9a24d]/15 bg-[#120f0c]"
                )}
              >
                <div className="min-w-0">
                  <Link
                    href={`/resources/${note.id}`}
                    className="font-temple-serif text-sm font-medium text-[#f2eadc] hover:text-[#c9a24d] line-clamp-2"
                  >
                    {note.title}
                  </Link>
                  <div className="text-[11px] text-[#c8bca8]/75 mt-1">
                    {note.difficulty} · {note.estimatedTime} · Katana: {note.katanaPart}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleComplete(note.id)}
                  aria-label={done ? `Mark ${note.title} incomplete` : `Mark ${note.title} complete`}
                  className="shrink-0 text-[#c9a24d] hover:scale-110 transition-transform pt-0.5"
                >
                  {done ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4 text-[#c8bca8]/50" />}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Existing Kosatsu Study Board triggered cleanly via initialTopicSlug */}
      <StudyBoardPlayer
        open={boardOpen}
        onClose={() => setBoardOpen(false)}
        initialTopicSlug="katana-forging"
      />
    </div>
  );
}
