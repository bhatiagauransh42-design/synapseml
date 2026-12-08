"use client";

import React from "react";

interface KosatsuBoardMarkProps {
  x: number;
  y: number;
  onClick: () => void;
  subtitle?: string;
}

export function KosatsuBoardMark({
  x,
  y,
  onClick,
  subtitle = "Interactive Chalk Board · Linear Algebra",
}: KosatsuBoardMarkProps) {
  return (
    <button
      type="button"
      data-interactive="true"
      aria-label="Open Kosatsu Study Board"
      onClick={onClick}
      style={{
        left: `${x}px`,
        top: `${y}px`,
        transform: "translate(-50%, -50%)",
      }}
      className="group fixed z-20 flex flex-col items-center focus:outline-none"
    >
      {/* In-world SVG silhouette of a Japanese roofed notice board (kosatsu) */}
      <span className="relative flex items-center justify-center rounded-md bg-[#0e0c0a]/65 p-1.5 border border-[#c9a24d]/45 shadow-[0_0_24px_rgba(201,162,77,0.35)] transition-all duration-500 temple-ease group-hover:scale-110 group-hover:border-[#c9a24d] group-hover:shadow-[0_0_30px_rgba(201,162,77,0.65)]">
        <svg
          width="48"
          height="44"
          viewBox="0 0 64 58"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="kosatsuLanternGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f6d57a" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#d8a24a" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#d8a24a" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Weathered timber posts */}
          <rect x="13" y="20" width="4" height="34" rx="1" fill="#4a3828" stroke="#2a1f16" strokeWidth="1" />
          <rect x="47" y="20" width="4" height="34" rx="1" fill="#4a3828" stroke="#2a1f16" strokeWidth="1" />
          {/* Lower timber crossbeam */}
          <rect x="10" y="45" width="44" height="3" rx="1" fill="#3a2b1e" />

          {/* Dark slate board with cedar frame */}
          <rect x="16" y="21" width="32" height="22" rx="1.5" fill="#141816" stroke="#5c4632" strokeWidth="2" />
          {/* Subtle chalk strokes on the mini slate */}
          <path d="M21 36L31 27M31 27L28 36M37 31H43M37 35H41" stroke="#efe8d8" strokeOpacity="0.55" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="31" cy="27" r="1.2" fill="#d8b45c" fillOpacity="0.85" />

          {/* Small tiled roof (kawara eaves) */}
          <path
            d="M4 18C10 15 18 11 32 9C46 11 54 15 60 18L56 22H8L4 18Z"
            fill="#232528"
            stroke="#c9a24d"
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />
          <path d="M12 16L14 21M22 13L23 21M32 11V21M42 13L41 21M52 16L50 21" stroke="#6a6d73" strokeOpacity="0.5" strokeWidth="1" />
          {/* Ridge cap */}
          <rect x="18" y="7.5" width="28" height="3" rx="1.2" fill="#34373c" stroke="#c9a24d" strokeOpacity="0.4" strokeWidth="0.8" />

          {/* Two softly glowing lanterns flanking the top corners */}
          <circle cx="10.5" cy="26.5" r="5.5" fill="url(#kosatsuLanternGlow)" />
          <line x1="10.5" y1="21" x2="10.5" y2="23.5" stroke="#c9a24d" strokeWidth="1" />
          <rect x="8.5" y="23.5" width="4" height="6" rx="1.5" fill="#f3d27a" stroke="#8a5a24" strokeWidth="0.9" />

          <circle cx="53.5" cy="26.5" r="5.5" fill="url(#kosatsuLanternGlow)" />
          <line x1="53.5" y1="21" x2="53.5" y2="23.5" stroke="#c9a24d" strokeWidth="1" />
          <rect x="51.5" y="23.5" width="4" height="6" rx="1.5" fill="#f3d27a" stroke="#8a5a24" strokeWidth="0.9" />
        </svg>
      </span>

      {/* Always-visible nameplate */}
      <span className="mt-1.5 pointer-events-none whitespace-nowrap bg-[#0e0c0a]/90 border border-[#c9a24d]/40 px-2.5 py-1 text-center shadow-lg">
        <span className="flex items-center justify-center gap-1.5 font-temple-serif text-[11px] tracking-wide text-[#f2eadc]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#c9a24d]" />
          <span>Kosatsu Study Board</span>
        </span>
        <span className="hidden group-hover:block text-[10px] text-[#c9a24d] mt-0.5">
          {subtitle}
        </span>
      </span>
    </button>
  );
}
