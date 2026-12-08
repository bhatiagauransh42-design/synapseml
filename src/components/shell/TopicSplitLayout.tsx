"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ListTree,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useReadingMode } from "@/components/providers/ReadingModeProvider";
import type { TopicItem } from "@/data/curriculum";

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

interface TopicSplitLayoutProps {
  slug: string;
  stageNumber: number;
  title: string;
  categoryTitle: string;
  readingTime: string;
  badge?: string;
  crispSummary: string;
  pointsToRemember: string[];
  headings: TocHeading[];
  prevTopic: TopicItem | null;
  nextTopic: TopicItem | null;
  children: React.ReactNode;
}

export function TopicSplitLayout({
  slug,
  stageNumber,
  title,
  categoryTitle,
  readingTime,
  badge,
  crispSummary,
  pointsToRemember,
  headings,
  prevTopic,
  nextTopic,
  children,
}: TopicSplitLayoutProps) {
  const router = useRouter();
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");
  const {
    readingMode,
    setReadingMode,
    isCompleted,
    toggleComplete,
    markComplete,
  } = useReadingMode();

  const completed = isCompleted(slug);

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-80px 0px -65% 0px", threshold: 0.1 }
    );

    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [headings]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      {/* 70 / 30 Split Layout */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-10">
        {/* Left 70%: Main MDX Content */}
        <article className="xl:col-span-7 min-w-0">
          {/* Topic Header */}
          <header className="mb-8 border-b border-[#c9a24d]/25 pb-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#c8bca8]">
                <span className="border border-[#a62c2b]/55 bg-[#a62c2b]/15 px-2.5 py-1 text-[#f2eadc] font-temple-serif tracking-wide">
                  {categoryTitle}
                </span>
                <span className="border border-[#c9a24d]/35 bg-[#1b1510] px-2.5 py-1 text-[#c9a24d] font-mono">
                  Guided Step {stageNumber}/17
                </span>
                {badge && (
                  <span className="border border-[#c9a24d]/30 bg-[#120f0c] px-2.5 py-1 text-[#f2eadc]/90">
                    {badge}
                  </span>
                )}
                <span className="font-mono text-[#c8bca8]">· {readingTime}</span>
              </div>

              <button
                type="button"
                onClick={() => toggleComplete(slug)}
                className={cn(
                  "temple-plaque-btn text-xs",
                  completed &&
                    "!border-[#c9a24d]/80 !text-[#c9a24d] shadow-[0_0_16px_rgba(201,162,77,0.2)]"
                )}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{completed ? "Lit Lantern" : "Mark Complete"}</span>
              </button>
            </div>

            <h1 className="font-temple-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#f2eadc]">
              {title}
            </h1>

            {/* Dual-Layered Reading Switcher & Crisp Theory Banner */}
            <div className="mt-5 border border-[#c9a24d]/30 bg-[#120f0c] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 font-temple-serif text-xs font-semibold uppercase tracking-wider text-[#c9a24d]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Crisp Theory Summary</span>
                </div>
                <div className="inline-flex border border-[#c9a24d]/30 bg-[#1b1510] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setReadingMode("deep")}
                    className={cn(
                      "px-2.5 py-1 font-medium transition-colors",
                      readingMode === "deep"
                        ? "bg-[#a62c2b] text-[#f2eadc]"
                        : "text-[#c8bca8] hover:text-[#f2eadc]"
                    )}
                  >
                    Exhaustive Deep Dive
                  </button>
                  <button
                    type="button"
                    onClick={() => setReadingMode("crisp")}
                    className={cn(
                      "px-2.5 py-1 font-medium transition-colors",
                      readingMode === "crisp"
                        ? "bg-[#a62c2b] text-[#f2eadc]"
                        : "text-[#c8bca8] hover:text-[#f2eadc]"
                    )}
                  >
                    Crisp Rapid Review
                  </button>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[#f2eadc]/90">
                {crispSummary}
              </p>
            </div>
          </header>

          {/* Main MDX Body */}
          <div className="space-y-6">{children}</div>

          {/* Guided Shugyō Path Navigation Footer */}
          <nav className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#c9a24d]/25 pt-6">
            {prevTopic ? (
              <Link
                href={`/topics/${prevTopic.category}/${prevTopic.slug}`}
                className="group flex items-center gap-3 border border-[#c9a24d]/25 bg-[#120f0c] p-4 hover:border-[#c9a24d]/65 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 text-[#c8bca8] group-hover:-translate-x-0.5 transition-transform" />
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase text-[#c8bca8]">
                    Previous Guided Step ({prevTopic.stageNumber}/17)
                  </div>
                  <div className="font-temple-serif text-sm font-semibold text-[#f2eadc] truncate">
                    {prevTopic.shortTitle}
                  </div>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextTopic && (
              <button
                type="button"
                onClick={() => {
                  markComplete(slug);
                  router.push(`/topics/${nextTopic.category}/${nextTopic.slug}`);
                }}
                className="group flex items-center justify-between gap-3 border border-[#c9a24d]/40 bg-[#1b1510] p-4 text-left hover:border-[#c9a24d]/80 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase text-[#c9a24d]">
                    Complete & Continue Guided Path ({nextTopic.stageNumber}/17)
                  </div>
                  <div className="font-temple-serif text-sm font-semibold text-[#f2eadc] truncate">
                    {nextTopic.shortTitle}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#c9a24d] group-hover:translate-x-0.5 transition-transform" />
              </button>
            )}
          </nav>
        </article>

        {/* Right 30%: Sticky Sidebar */}
        <aside className="xl:col-span-3">
          <div className="xl:sticky xl:top-20 space-y-6">
            {/* Dynamic Table of Contents */}
            <div className="border border-[#c9a24d]/25 bg-[#120f0c] p-4">
              <div className="flex items-center gap-2 font-temple-serif text-xs font-semibold uppercase tracking-wider text-[#c9a24d] mb-3">
                <ListTree className="h-3.5 w-3.5 text-[#c9a24d]" />
                <span>On This Page</span>
              </div>
              {headings.length === 0 ? (
                <p className="text-xs text-[#c8bca8]">
                  No sections indexed.
                </p>
              ) : (
                <nav className="space-y-1">
                  {headings.map((heading) => (
                    <a
                      key={heading.id}
                      href={`#${heading.id}`}
                      className={cn(
                        "block px-2.5 py-1 text-xs transition-colors",
                        heading.level === 3 ? "pl-5" : "",
                        activeId === heading.id
                          ? "border-l-2 border-[#a62c2b] bg-[#1b1510] text-[#f2eadc] font-medium"
                          : "text-[#c8bca8] hover:text-[#f2eadc] hover:bg-[#1b1510]/60"
                      )}
                    >
                      {heading.text}
                    </a>
                  ))}
                </nav>
              )}
            </div>

            {/* Points to Remember Summary Card */}
            <div className="border border-[#c9a24d]/30 bg-[#1b1510] p-4">
              <div className="flex items-center gap-2 font-temple-serif text-xs font-semibold uppercase tracking-wider text-[#c9a24d] mb-3">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Points to Remember</span>
              </div>
              <ul className="space-y-2.5">
                {pointsToRemember.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-[#f2eadc]/90"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#c9a24d]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
