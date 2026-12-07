"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import type { ResourceItem } from "@/lib/kb-schema";
import type { LearningPathItem } from "@/lib/kb-data";
import { useReadingMode } from "@/components/providers/ReadingModeProvider";
import { cn } from "@/lib/utils";

interface LearningPathsClientProps {
  paths: LearningPathItem[];
  resourcesById: Record<string, ResourceItem>;
}

export function LearningPathsClient({
  paths,
  resourcesById,
}: LearningPathsClientProps) {
  const { isCompleted, toggleComplete } = useReadingMode();

  return (
    <div className="space-y-10 text-[#f2eadc]">
      <div className="border-b border-[#c9a24d]/20 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.26em] text-[#c9a24d]">
            Ordered Study Sequences
          </div>
          <h1 className="font-temple-serif text-3xl sm:text-4xl font-medium mt-1">
            Structured Learning Paths
          </h1>
          <p className="mt-2 text-sm text-[#b5aa97] max-w-2xl">
            Curated step-by-step sequences pairing original study notes, landmark
            papers, repositories, and hands-on projects. Progress saves locally in
            your browser.
          </p>
        </div>
        <Link href="/explore" className="brush-link text-xs text-[#f2eadc]">
          Browse All Resources →
        </Link>
      </div>

      <div className="space-y-8">
        {paths.map((path) => {
          const steps = path.itemIds
            .map((id) => resourcesById[id])
            .filter(Boolean);
          const doneCount = steps.filter((s) =>
            isCompleted(s.note_slug ?? s.id)
          ).length;
          const pct = Math.round(
            (doneCount / Math.max(steps.length, 1)) * 100
          );

          return (
            <section
              key={path.id}
              className="border border-[#c9a24d]/25 bg-[#14110e] p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-[#c9a24d]">
                    {path.module} · {path.difficulty}
                  </div>
                  <h2 className="font-temple-serif text-2xl font-medium mt-0.5">
                    {path.title}
                  </h2>
                  <p className="text-xs text-[#b5aa97] mt-1 max-w-2xl">
                    {path.description}
                  </p>
                </div>

                <div className="min-w-[160px] text-right">
                  <div className="text-xs font-mono text-[#c9a24d]">
                    {doneCount}/{steps.length} completed ({pct}%)
                  </div>
                  <div className="mt-1.5 h-1.5 w-full bg-[#241e18] overflow-hidden">
                    <div
                      className="h-full bg-[#a62c2b] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {steps.map((item, idx) => {
                  const progressKey = item.note_slug ?? item.id;
                  const done = isCompleted(progressKey);
                  const href = item.url.startsWith("/topics/")
                    ? item.url
                    : `/resources/${encodeURIComponent(item.id)}`;

                  return (
                    <li
                      key={item.id}
                      className={cn(
                        "flex items-start gap-3 border p-3.5 transition-colors",
                        done
                          ? "border-[#c9a24d]/45 bg-[#1c1712]"
                          : "border-[#c9a24d]/15 bg-[#0e0c0a] hover:border-[#c9a24d]/40"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => toggleComplete(progressKey)}
                        aria-label={`Mark ${item.title} complete`}
                        className="mt-0.5 shrink-0 text-[#c9a24d]"
                      >
                        {done ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <Circle className="h-4 w-4 text-[#b5aa97]/50" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-mono text-[#b5aa97]">
                          Step {idx + 1} · {item.type.replace("_", " ")} ·{" "}
                          {item.estimated_time}
                        </div>
                        <Link
                          href={href}
                          className="block text-xs font-medium text-[#f2eadc] hover:text-[#c9a24d] mt-0.5 line-clamp-2"
                        >
                          {item.title}
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
