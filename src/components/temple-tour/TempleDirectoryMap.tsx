"use client";

import React from "react";
import Link from "next/link";
import { TEMPLE_STATIONS, type TempleStation } from "@/data/templeStations";
import { getScrollsByStation } from "@/data/scrolls";
import { cn } from "@/lib/utils";

interface TempleDirectoryMapProps {
  open: boolean;
  currentStationId: string;
  completedSlugs: string[];
  moduleCounts?: Record<string, number>;
  totalHubCount?: number;
  onClose: () => void;
  onSelectStation: (station: TempleStation) => void;
}

// Map world coordinates (x: -56..70, z: -50..50) into SVG (0..800, 0..500)
function toSvg(x: number, z: number): { x: number; y: number } {
  const sx = ((x + 56) / 126) * 700 + 50;
  const sy = ((z + 50) / 100) * 420 + 40;
  return { x: sx, y: sy };
}

export function TempleDirectoryMap({
  open,
  currentStationId,
  completedSlugs,
  moduleCounts,
  totalHubCount,
  onClose,
  onSelectStation,
}: TempleDirectoryMapProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="Temple Directory Map"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#0e0c0a] text-[#f2eadc] p-6 sm:p-10 overflow-y-auto"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 max-w-6xl w-full mx-auto">
        <div>
          <div className="text-[11px] uppercase tracking-[0.28em] text-[#c9a24d]">
            Sanctuary Grounds · {completedSlugs.length}/17 Lanterns Lit
          </div>
          <h2 className="font-temple-serif text-2xl sm:text-4xl font-medium mt-1">
            Temple Directory
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="brush-link text-xs text-[#f2eadc] hover:text-[#c9a24d]"
        >
          Close (M / Esc)
        </button>
      </div>

      {/* Sumi-e Ink-Wash Site Plan + Interactive Station Nodes */}
      <div className="max-w-6xl w-full mx-auto my-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 relative border border-[#c9a24d]/20 bg-[#120f0c] p-5">
          <svg
            viewBox="0 0 800 500"
            className="w-full h-auto"
            aria-label="Ink-wash map of the Golden Temple precinct"
          >
            <defs>
              <radialGradient id="pondWash" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="rgba(201,162,77,0.12)" />
                <stop offset="70%" stopColor="rgba(201,162,77,0.05)" />
                <stop offset="100%" stopColor="rgba(201,162,77,0)" />
              </radialGradient>
              <radialGradient id="activeHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(166,44,43,0.45)" />
                <stop offset="100%" stopColor="rgba(166,44,43,0)" />
              </radialGradient>
            </defs>

            {/* Subtle North Compass */}
            <g transform="translate(742, 46)" opacity="0.65">
              <circle cx="0" cy="0" r="14" fill="none" stroke="#c9a24d" strokeWidth="0.8" />
              <path d="M0 -11 L3 2 L0 -1 L-3 2 Z" fill="#a62c2b" />
              <text x="0" y="24" textAnchor="middle" fill="#c9a24d" fontSize="9" letterSpacing="2">
                N
              </text>
            </g>

            {/* Outer Corridor (Kairo) */}
            <rect
              x="72"
              y="48"
              width="655"
              height="395"
              fill="none"
              stroke="rgba(201,162,77,0.2)"
              strokeWidth="1.5"
              strokeDasharray="8 5"
            />

            {/* Organic Ink-Wash Lotus Pond */}
            <path
              d="M210 278 C225 225, 325 210, 415 220 C515 215, 585 245, 595 292 C600 342, 515 370, 405 365 C295 370, 200 335, 210 278 Z"
              fill="url(#pondWash)"
              stroke="rgba(201,162,77,0.28)"
              strokeWidth="1.2"
            />

            {/* Main Hall (Hondo) Roof Footprint */}
            <rect
              x="325"
              y="108"
              width="180"
              height="95"
              fill="rgba(166,44,43,0.12)"
              stroke="rgba(201,162,77,0.45)"
              strokeWidth="1.4"
            />
            <line x1="340" y1="155" x2="490" y2="155" stroke="rgba(201,162,77,0.3)" strokeWidth="1" />

            {/* Five-Storey Pagoda Roof Footprint */}
            <rect
              x="160"
              y="188"
              width="44"
              height="44"
              fill="rgba(166,44,43,0.1)"
              stroke="rgba(201,162,77,0.4)"
              strokeWidth="1.2"
            />

            {/* Arched Bridge */}
            <line
              x1="415"
              y1="252"
              x2="415"
              y2="348"
              stroke="#a62c2b"
              strokeWidth="4.5"
              strokeLinecap="round"
            />

            {/* Walking Route Path */}
            <polyline
              points={TEMPLE_STATIONS.map((s) => {
                const p = toSvg(s.cam[0], s.cam[2]);
                return `${p.x},${p.y}`;
              }).join(" ")}
              fill="none"
              stroke="rgba(201,162,77,0.38)"
              strokeWidth="1.3"
              strokeDasharray="4 4"
            />

            {/* Station Pins */}
            {TEMPLE_STATIONS.map((st) => {
              const pt = toSvg(st.cam[0], st.cam[2]);
              const isCurrent = st.id === currentStationId;
              return (
                <g
                  key={st.id}
                  className="cursor-pointer"
                  onClick={() => onSelectStation(st)}
                >
                  {isCurrent && (
                    <circle cx={pt.x} cy={pt.y} r="24" fill="url(#activeHalo)" />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isCurrent ? 11 : 7}
                    fill={isCurrent ? "#a62c2b" : "#14110e"}
                    stroke={isCurrent ? "#f2eadc" : "#c9a24d"}
                    strokeWidth={isCurrent ? 1.8 : 1.3}
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 16}
                    textAnchor="middle"
                    fill={isCurrent ? "#f2eadc" : "#d9cfb8"}
                    fontSize="11.5"
                    fontFamily="var(--font-serif)"
                  >
                    {st.name.split("—")[0].trim()}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Station List */}
        <div className="lg:col-span-5 space-y-2">
          {TEMPLE_STATIONS.map((st) => {
            const isCurrent = st.id === currentStationId;
            const doneCount = st.topicSlugs.filter((s) =>
              completedSlugs.includes(s)
            ).length;
            const scrollCount = getScrollsByStation(st.id).length;

            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectStation(st)}
                className={cn(
                  "w-full text-left px-4 py-3 border-l-2 transition-colors temple-ease",
                  isCurrent
                    ? "border-[#a62c2b] bg-[#1b1612] text-[#f2eadc]"
                    : "border-[#c9a24d]/20 hover:border-[#c9a24d] hover:bg-[#15120f] text-[#b5aa97]"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-temple-serif text-base font-medium text-[#f2eadc]">
                    {st.order === 0 ? st.name : `${st.order}. ${st.name}`}
                  </span>
                  <span className="text-[11px] text-[#c9a24d]">
                    {st.topicSlugs.length > 0
                      ? `${doneCount}/${st.topicSlugs.length} lit · ${(
                          moduleCounts?.[st.categorySlug] ?? scrollCount
                        ).toLocaleString()} resources`
                      : `Entry Vantage${totalHubCount ? ` · ${totalHubCount.toLocaleString()} total` : ""}`}
                  </span>
                </div>
                <div className="text-xs text-[#b5aa97]/80 mt-0.5">
                  {st.sectionTitle}
                </div>
              </button>
            );
          })}

          <div className="pt-4 flex flex-wrap items-center justify-between gap-4 text-xs border-t border-[#c9a24d]/20">
            <div className="flex items-center gap-5">
              <Link
                href="/explore"
                onClick={onClose}
                className="brush-link text-[#c9a24d]"
              >
                Explore Hub{totalHubCount ? ` (${totalHubCount.toLocaleString()})` : ""}
              </Link>
              <Link
                href="/paths"
                onClick={onClose}
                className="brush-link text-[#f2eadc]"
              >
                Learning Paths
              </Link>
              <Link
                href="/forge"
                onClick={onClose}
                className="brush-link text-[#c9a24d]"
              >
                Katana Forge
              </Link>
              <Link
                href="/sanctum"
                onClick={onClose}
                className="brush-link text-[#f2eadc]"
              >
                Tree Sanctum
              </Link>
              <Link
                href="/resources"
                onClick={onClose}
                className="text-[#b5aa97] hover:text-[#f2eadc]"
              >
                Vault
              </Link>
            </div>
            <span className="text-[#b5aa97]/70">
              Press / anywhere to search
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl w-full mx-auto text-[11px] text-[#b5aa97]/65 flex justify-between">
        <span>Drag to look · Scroll to zoom · Space to follow guiding wind</span>
        <span>Golden Temple Sanctuary · MIT / Three.js</span>
      </div>
    </div>
  );
}
