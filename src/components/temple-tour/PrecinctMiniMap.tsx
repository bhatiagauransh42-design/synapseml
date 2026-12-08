"use client";

import React from "react";
import { TEMPLE_STATIONS, type TempleStation } from "@/data/templeStations";
import { cn } from "@/lib/utils";

interface PrecinctMiniMapProps {
  currentStationId: string;
  completedSlugs: string[];
  onSelectStation: (station: TempleStation) => void;
}

function toMiniSvg(x: number, z: number): { x: number; y: number } {
  const sx = ((x + 56) / 126) * 168 + 16;
  const sy = ((z + 50) / 100) * 96 + 14;
  return { x: sx, y: sy };
}

export function PrecinctMiniMap({
  currentStationId,
  completedSlugs,
  onSelectStation,
}: PrecinctMiniMapProps) {
  const current = TEMPLE_STATIONS.find((s) => s.id === currentStationId);

  return (
    <div
      className="w-[210px] border border-[#c9a24d]/30 bg-[#100d0a]/90 p-2.5 shadow-xl"
      aria-label="Precinct Mini-Map"
    >
      <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.18em] text-[#c9a24d] mb-1.5">
        <span className="truncate">
          {current ? (current.order === 0 ? "Overview" : `${current.order}. ${current.name.split("—")[0].trim()}`) : "Precinct"}
        </span>
        <span className="text-[#c8bca8]/75 shrink-0">{completedSlugs.length}/17</span>
      </div>

      <svg viewBox="0 0 200 124" className="w-full h-auto block">
        {/* Precinct frame & lotus pond */}
        <rect
          x="16"
          y="12"
          width="168"
          height="98"
          fill="none"
          stroke="rgba(201,162,77,0.18)"
          strokeWidth="0.8"
          strokeDasharray="3 2"
        />
        <ellipse
          cx="102"
          cy="72"
          rx="44"
          ry="18"
          fill="rgba(201,162,77,0.08)"
          stroke="rgba(201,162,77,0.2)"
          strokeWidth="0.7"
        />
        {/* Guided walk path (Stations 1 -> 6) */}
        <polyline
          points={TEMPLE_STATIONS.filter((s) => s.order > 0)
            .map((s) => {
              const p = toMiniSvg(s.cam[0], s.cam[2]);
              return `${p.x},${p.y}`;
            })
            .join(" ")}
          fill="none"
          stroke="rgba(201,162,77,0.45)"
          strokeWidth="1.1"
          strokeDasharray="2.5 2.5"
        />

        {TEMPLE_STATIONS.map((st) => {
          const pt = toMiniSvg(st.cam[0], st.cam[2]);
          const isCurrent = st.id === currentStationId;
          const allLit =
            st.topicSlugs.length > 0 &&
            st.topicSlugs.every((slug) => completedSlugs.includes(slug));

          return (
            <g
              key={st.id}
              onClick={() => onSelectStation(st)}
              className="cursor-pointer group"
            >
              <title>
                {st.order === 0 ? st.name : `${st.order}. ${st.name}`}
              </title>
              {isCurrent && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="8"
                  fill="rgba(166,44,43,0.35)"
                />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isCurrent ? 4.4 : 3.1}
                fill={
                  isCurrent
                    ? "#a62c2b"
                    : allLit
                    ? "#c9a24d"
                    : "#171411"
                }
                stroke={
                  isCurrent
                    ? "#f2eadc"
                    : allLit
                    ? "#f2eadc"
                    : "#c9a24d"
                }
                strokeWidth={isCurrent ? 1.2 : 0.9}
                className={cn("transition-transform group-hover:scale-125")}
              />
              {st.order > 0 && (
                <text
                  x={pt.x}
                  y={pt.y - 6}
                  textAnchor="middle"
                  fill={isCurrent ? "#f2eadc" : "#c8bca8"}
                  fontSize="6.5"
                  fontFamily="var(--font-serif)"
                >
                  {st.order}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
