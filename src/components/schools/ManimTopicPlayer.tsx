"use client";

import React, { useMemo, useState } from "react";
import { Film } from "lucide-react";
import { resolveManimPlaylist } from "@/lib/schools/manim-map";

export function ManimTopicPlayer({
  hint,
  schoolId,
}: {
  hint: string;
  schoolId?: string;
}) {
  const playlist = useMemo(() => resolveManimPlaylist(hint, schoolId), [hint, schoolId]);
  const [activeIdx, setActiveIdx] = useState(0);
  const clip = playlist[activeIdx] ?? playlist[0];

  return (
    <div className="border border-[#c9a24d]/25 bg-[#0c0a08] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[#c9a24d]/15 bg-[#14110e]">
        <div className="flex items-center gap-2 text-xs text-[#c9a24d]">
          <Film className="w-3.5 h-3.5" />
          <span className="font-medium">{clip.title}</span>
        </div>
        <span className="text-[11px] font-mono text-[#6fa68e]">
          3b1b/manim · {clip.sceneName}
          {playlist.length > 1 ? ` (${activeIdx + 1}/${playlist.length})` : ""}
        </span>
      </div>

      {playlist.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 border-b border-[#c9a24d]/15 bg-[#100d0a]">
          {playlist.map((item, idx) => (
            <button
              key={item.file}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={
                idx === activeIdx
                  ? "px-2.5 py-1 text-[11px] font-mono border border-[#a62c2b] bg-[#a62c2b]/30 text-[#f2eadc]"
                  : "px-2.5 py-1 text-[11px] font-mono border border-[#c9a24d]/20 text-[#b5aa97] hover:border-[#c9a24d]/60 hover:text-[#f2eadc]"
              }
            >
              {idx + 1}. {item.title}
            </button>
          ))}
        </div>
      )}

      <video
        key={clip.file}
        src={clip.file}
        controls
        playsInline
        preload="metadata"
        onEnded={() => {
          if (playlist.length > 1 && activeIdx < playlist.length - 1) {
            setActiveIdx(activeIdx + 1);
          }
        }}
        className="w-full max-h-[380px] bg-[#0c0a08]"
      />
      <div className="px-4 py-2 text-[11px] font-mono text-[#9c8e78] border-t border-[#c9a24d]/15">
        {clip.caption}
      </div>
    </div>
  );
}
