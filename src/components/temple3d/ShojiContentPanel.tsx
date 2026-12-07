"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import katex from "katex";
import { Html } from "@react-three/drei";
import { ArrowRight, CheckCircle2, Code2, Sparkles } from "lucide-react";
import type { TempleWingSpec } from "@/data/templeModules";
import { cn } from "@/lib/utils";

interface ShojiContentPanelProps {
  wing: TempleWingSpec;
  topicIndex: number;
  onSelectTopic: (idx: number) => void;
  isTopicCompleted: (slug: string) => boolean;
}

export function ShojiContentPanel({
  wing,
  topicIndex,
  onSelectTopic,
  isTopicCompleted,
}: ShojiContentPanelProps) {
  const topic = wing.topics[topicIndex] ?? wing.topics[0];

  const katexHtml = useMemo(() => {
    try {
      return katex.renderToString(topic.formulaTex, {
        displayMode: true,
        throwOnError: false,
      });
    } catch {
      return topic.formulaTex;
    }
  }, [topic.formulaTex]);

  return (
    <group position={wing.shojiPos} rotation={[0, wing.shojiRotY, 0]}>
      {/* Physical Wooden Shoji Frame in 3D */}
      <mesh position={[0, 0, -0.06]} castShadow>
        <boxGeometry args={[5.4, 3.6, 0.1]} />
        <meshStandardMaterial color="#2a1a12" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[5.1, 3.3]} />
        <meshStandardMaterial
          color="#f5efe6"
          emissive="#fef3c7"
          emissiveIntensity={0.22}
          roughness={0.85}
        />
      </mesh>

      {/* Projected HTML/KaTeX Content onto the 3D Shoji Paper Screen */}
      <Html
        transform
        occlude={false}
        position={[0, 0, 0.06]}
        distanceFactor={4.4}
        className="select-none"
      >
        <div className="shoji-scroll-area w-[460px] rounded-xl border-2 border-[#78350f] bg-[#14100d]/95 p-4 text-[#f5efe6] shadow-2xl backdrop-blur-md">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-amber-500/30 pb-2">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
                {wing.kanji} · {wing.stage} · {wing.wingName}
              </span>
              <h3 className="text-sm font-bold text-[#fef3c7] leading-tight mt-0.5">
                {topic.title}
              </h3>
            </div>
            <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
          </div>

          {/* Topic Switcher Tabs on Shoji Scroll */}
          <div className="mt-2 flex flex-wrap gap-1">
            {wing.topics.map((t, idx) => (
              <button
                key={t.slug}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTopic(idx);
                }}
                className={cn(
                  "flex items-center gap-1 rounded px-2 py-1 text-[10px] font-medium transition-colors",
                  idx === topicIndex
                    ? "bg-red-600 text-white"
                    : "bg-black/50 text-zinc-300 hover:bg-amber-500/20"
                )}
              >
                {isTopicCompleted(t.slug) && (
                  <CheckCircle2 className="h-2.5 w-2.5 text-emerald-400" />
                )}
                <span>{t.title.split(":")[0]}</span>
              </button>
            ))}
          </div>

          {/* Crisp Theory */}
          <p className="mt-2.5 text-[11.5px] leading-relaxed text-zinc-200">
            {topic.crispTheory}
          </p>

          {/* KaTeX Formula */}
          <div
            className="my-2 overflow-x-auto rounded-lg border border-amber-500/25 bg-black/55 px-2 py-1.5 text-xs text-amber-200"
            dangerouslySetInnerHTML={{ __html: katexHtml }}
          />

          {/* Python Code Snippet */}
          <div className="rounded-lg border border-zinc-800 bg-[#09090b] p-2">
            <div className="flex items-center gap-1 text-[9px] font-mono uppercase text-emerald-400 mb-1">
              <Code2 className="h-3 w-3" />
              <span>Python</span>
            </div>
            <pre className="text-[10px] font-mono leading-4 text-zinc-200 overflow-x-auto">
              {topic.pythonCode}
            </pre>
          </div>

          {/* Footer: Enter Full Deep-Dive & Practice Engine */}
          <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-amber-500/20">
            <span className="text-[10px] text-zinc-400">
              {topic.points[0]}
            </span>
            <Link
              href={`/topics/${wing.categorySlug}/${topic.slug}`}
              className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-red-600 to-amber-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:opacity-90"
            >
              <span>Deep Dive & Quiz</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </Html>
    </group>
  );
}
