"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, LockOpen, Sword, AlertTriangle, ArrowRight } from "lucide-react";
import { CURRICULUM_MAP, CURRICULUM_TRACKS } from "@/data/concepts/curriculum-map";
import { useReadingMode } from "@/components/providers/ReadingModeProvider";

interface CurriculumMapClientProps {
  liveSlugs: string[];
}

export function CurriculumMapClient({ liveSlugs }: CurriculumMapClientProps) {
  const { isCompleted } = useReadingMode();
  const liveSet = new Set(liveSlugs);
  const totalCount = CURRICULUM_MAP.length;
  const completedCount = CURRICULUM_MAP.filter((c) => isCompleted(c.slug)).length;

  return (
    <div className="min-h-screen bg-[#0e0c0a] text-[#f2eadc] px-4 sm:px-8 py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="border-b border-[#c9a24d]/25 pb-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.26em] text-[#c9a24d]">
              SynapseML · Complete 8-Track Prerequisite Roadmap
            </div>
            <h1 className="font-temple-serif text-3xl sm:text-4xl font-semibold mt-1">
              Full Curriculum Map ({totalCount} Concepts)
            </h1>
            <p className="text-sm text-[#c8bca8] mt-1.5 max-w-2xl">
              Ordered by prerequisites as a guide, never a lock. Solving a concept&apos;s practice updates your Katana progress.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="border border-[#c9a24d]/35 bg-[#161310] px-3 py-1.5 text-xs flex items-center gap-1.5">
              <Sword className="h-3.5 w-3.5 text-[#c9a24d]" />
              <span>
                {completedCount}/{totalCount} Completed
              </span>
            </span>
            <Link href="/playground" className="temple-plaque-btn text-xs">
              Python Playground
            </Link>
            <Link href="/stations/overview" className="temple-seal-btn text-xs">
              Return to Temple
            </Link>
          </div>
        </header>

        <div className="space-y-8">
          {CURRICULUM_TRACKS.map((track) => {
            const nodes = CURRICULUM_MAP.filter((n) => n.track === track.id);
            return (
              <section
                key={track.id}
                className="border border-[#c9a24d]/25 bg-[#120f0c] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c9a24d]/15 pb-3">
                  <div>
                    <h2 className="font-temple-serif text-xl font-semibold text-[#c9a24d]">
                      {track.title}
                    </h2>
                    <p className="text-xs text-[#c8bca8] mt-0.5">{track.description}</p>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider text-[#b5aa97]">
                    {nodes.length} concepts · Module map: {track.legacyModuleIds.join(", ")}
                  </span>
                </div>

                {track.disclaimer && (
                  <div className="flex items-center gap-2 border border-[#c9a24d]/35 bg-[#1b1610] px-3 py-2 text-xs text-[#c9a24d]">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{track.disclaimer}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {nodes.map((node) => {
                    const isLive = liveSet.has(node.slug);
                    const done = isCompleted(node.slug);
                    return (
                      <div
                        key={node.slug}
                        className={`border p-3.5 flex flex-col justify-between gap-2 ${
                          isLive
                            ? "border-[#c9a24d] bg-[#181410]"
                            : "border-[#c9a24d]/20 bg-[#14110e]"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#c8bca8]">
                            <span>
                              #{node.order} · {node.difficulty} · {node.estimatedMinutes}m
                            </span>
                            {done ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#6fa68e]" />
                            ) : isLive ? (
                              <span className="text-[#c9a24d] font-semibold">Interactive Ready</span>
                            ) : (
                              <LockOpen className="h-3 w-3 text-[#7a6f5d]" />
                            )}
                          </div>
                          <h3 className="font-temple-serif text-sm font-semibold text-[#f2eadc] mt-1">
                            {node.title}
                          </h3>
                          <p className="text-xs text-[#b5aa97] mt-1">{node.summary}</p>
                        </div>

                        <div className="pt-2 border-t border-[#c9a24d]/10 flex items-center justify-between gap-2">
                          <span className="text-[10px] text-[#8d8272] truncate">
                            {node.prerequisites.length > 0
                              ? `After: ${node.prerequisites.join(", ")}`
                              : "Entry concept"}
                          </span>
                          {isLive && (
                            <Link
                              href={`/concepts/${node.slug}`}
                              className="text-[11px] text-[#c9a24d] hover:underline flex items-center gap-1 shrink-0"
                            >
                              Open <ArrowRight className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
