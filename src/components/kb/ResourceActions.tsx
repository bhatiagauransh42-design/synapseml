"use client";

import React from "react";
import { Bookmark, CheckCircle2 } from "lucide-react";
import { useReadingMode } from "@/components/providers/ReadingModeProvider";
import { cn } from "@/lib/utils";

interface ResourceActionsProps {
  id: string;
  progressKey: string;
}

export function ResourceActions({ id, progressKey }: ResourceActionsProps) {
  const { isBookmarked, toggleBookmark, isCompleted, toggleComplete } =
    useReadingMode();

  const bookmarked = isBookmarked(id);
  const completed = isCompleted(progressKey);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => toggleComplete(progressKey)}
        className={cn(
          "inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs transition-colors",
          completed
            ? "border-[#c9a24d] bg-[#c9a24d]/15 text-[#c9a24d]"
            : "border-[#c9a24d]/25 text-[#b5aa97] hover:text-[#f2eadc]"
        )}
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        <span>{completed ? "Completed" : "Mark Complete"}</span>
      </button>

      <button
        type="button"
        onClick={() => toggleBookmark(id)}
        className={cn(
          "inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs transition-colors",
          bookmarked
            ? "border-[#c9a24d] bg-[#c9a24d]/15 text-[#c9a24d]"
            : "border-[#c9a24d]/25 text-[#b5aa97] hover:text-[#f2eadc]"
        )}
      >
        <Bookmark
          className="h-3.5 w-3.5"
          fill={bookmarked ? "currentColor" : "none"}
        />
        <span>{bookmarked ? "Bookmarked" : "Bookmark"}</span>
      </button>
    </div>
  );
}
