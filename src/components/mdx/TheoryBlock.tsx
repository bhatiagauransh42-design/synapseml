"use client";

import React from "react";
import { useReadingMode } from "@/components/providers/ReadingModeProvider";
import { cn } from "@/lib/utils";

interface TheoryBlockProps {
  title?: string;
  layer?: "deep" | "crisp" | "all";
  children: React.ReactNode;
}

export function TheoryBlock({
  title,
  layer = "all",
  children,
}: TheoryBlockProps) {
  const { readingMode } = useReadingMode();

  // In crisp mode, collapse exhaustive "deep" blocks into a compact expandable note
  if (readingMode === "crisp" && layer === "deep") {
    return (
      <details className="my-4 rounded-xl border border-dashed border-[var(--border)] bg-[var(--muted)]/30 px-4 py-3 text-sm text-[var(--muted-foreground)]">
        <summary className="cursor-pointer font-medium text-[var(--foreground)] select-none">
          {title ? `${title} (Exhaustive Deep-Dive — click to expand)` : "Exhaustive Deep-Dive Derivation (click to expand)"}
        </summary>
        <div className="mt-3 text-[15px] leading-8 text-[var(--foreground)]/90 space-y-3">
          {children}
        </div>
      </details>
    );
  }

  return (
    <section
      className={cn(
        "my-5 rounded-xl border p-5 sm:p-6 transition-colors",
        layer === "crisp"
          ? "border-amber-500/25 bg-amber-500/5"
          : "border-[var(--border)] bg-[var(--card)]/70"
      )}
    >
      {title && (
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold tracking-tight text-[var(--foreground)]">
            {title}
          </h3>
          {layer !== "all" && (
            <span
              className={cn(
                "rounded px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider",
                layer === "crisp"
                  ? "bg-amber-500/15 text-amber-400"
                  : "bg-indigo-500/15 text-indigo-400"
              )}
            >
              {layer === "crisp" ? "Crisp Theory" : "Deep Dive"}
            </span>
          )}
        </div>
      )}
      <div className="text-[15.5px] leading-8 text-[var(--foreground)]/90 space-y-4 [&>p]:leading-8 [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:space-y-2 [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:space-y-2">
        {children}
      </div>
    </section>
  );
}
