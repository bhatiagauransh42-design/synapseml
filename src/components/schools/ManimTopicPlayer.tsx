"use client";

import React from "react";
import { Film } from "lucide-react";
import { resolveManimClip } from "@/lib/schools/manim-map";

export function ManimTopicPlayer({
  hint,
  schoolId,
}: {
  hint: string;
  schoolId?: string;
}) {
  const clip = resolveManimClip(hint, schoolId);

  return (
    <div className="border border-[#c9a24d]/25 bg-[#0c0a08] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[#c9a24d]/15 bg-[#14110e]">
        <div className="flex items-center gap-2 text-xs text-[#c9a24d]">
          <Film className="w-3.5 h-3.5" />
          <span className="font-medium">{clip.title}</span>
        </div>
        <span className="text-[11px] font-mono text-[#6fa68e]">3b1b/manim · {clip.sceneName}</span>
      </div>
      <video
        key={clip.file}
        src={clip.file}
        controls
        playsInline
        preload="metadata"
        className="w-full max-h-[380px] bg-[#0c0a08]"
      />
      <div className="px-4 py-2 text-[11px] font-mono text-[#9c8e78] border-t border-[#c9a24d]/15">
        {clip.caption}
      </div>
    </div>
  );
}
