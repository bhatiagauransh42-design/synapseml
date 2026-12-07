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
          <header className="mb-8 border-b border-[var(--border)] pb-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
                <span className="rounded-md bg-red-600/15 px-2.5 py-1 text-red-400 border border-red-500/25">
                  {categoryTitle}
                </span>
                <span className="rounded-md bg-amber-500/15 px-2.5 py-1 text-amber-400 border border-amber-500/25 font-mono">
                  Guided Step {stageNumber}/17
                </span>
                {badge && (
                  <span className="rounded-md bg-emerald-500/15 px-2.5 py-1 text-emerald-400 border border-emerald-500/25">
                    {badge}
                  </span>
                )}
                <span className="font-mono">· {readingTime}</span>
              </div>

              <button
                type="button"
                onClick={() => toggleComplete(slug)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                  completed
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{completed ? "Mastered" : "Mark Complete"}</span>
              </button>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[var(--foreground)]">
              {title}
            </h1>

            {/* Dual-Layered Reading Switcher & Crisp Theory Banner */}
            <div className="mt-5 rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Crisp Theory Summary</span>
                </div>
                <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--card)] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setReadingMode("deep")}
                    className={cn(
                      "rounded-md px-2.5 py-1 font-medium transition-colors",
                      readingMode === "deep"
                        ? "bg-red-600 text-white"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    )}
                  >
                    Exhaustive Deep Dive
                  </button>
                  <button
                    type="button"
                    onClick={() => setReadingMode("crisp")}
                    className={cn(
                      "rounded-md px-2.5 py-1 font-medium transition-colors",
                      readingMode === "crisp"
                        ? "bg-amber-500 text-black font-semibold"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    )}
                  >
                    Crisp Rapid Review
                  </button>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[var(--foreground)]/90">
                {crispSummary}
              </p>
            </div>
          </header>

          {/* Main MDX Body */}
          <div className="space-y-6">{children}</div>

          {/* Guided Shugyō Path Navigation Footer */}
          <nav className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[var(--border)] pt-6">
            {prevTopic ? (
              <Link
                href={`/topics/${prevTopic.category}/${prevTopic.slug}`}
                className="group flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 hover:border-amber-500/50 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 text-[var(--muted-foreground)] group-hover:-translate-x-0.5 transition-transform" />
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase text-[var(--muted-foreground)]">
                    Previous Guided Step ({prevTopic.stageNumber}/17)
                  </div>
                  <div className="text-sm font-semibold truncate">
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
                className="group flex items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-gradient-to-r from-red-600/15 to-amber-500/15 p-4 text-left hover:border-amber-400 transition-all"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase text-amber-400">
                    Complete & Continue Guided Path ({nextTopic.stageNumber}/17)
                  </div>
                  <div className="text-sm font-semibold truncate">
                    {nextTopic.shortTitle}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-amber-400 group-hover:translate-x-0.5 transition-transform" />
              </button>
            )}
          </nav>
        </article>

        {/* Right 30%: Sticky Sidebar */}
        <aside className="xl:col-span-3">
          <div className="xl:sticky xl:top-20 space-y-6">
            {/* Dynamic Table of Contents */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] mb-3">
                <ListTree className="h-3.5 w-3.5 text-amber-400" />
                <span>On This Page</span>
              </div>
              {headings.length === 0 ? (
                <p className="text-xs text-[var(--muted-foreground)]">
                  No sections indexed.
                </p>
              ) : (
                <nav className="space-y-1">
                  {headings.map((heading) => (
                    <a
                      key={heading.id}
                      href={`#${heading.id}`}
                      className={cn(
                        "block rounded-md px-2 py-1 text-xs transition-colors",
                        heading.level === 3 ? "pl-5" : "",
                        activeId === heading.id
                          ? "bg-red-600/15 text-amber-300 font-medium"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]/50"
                      )}
                    >
                      {heading.text}
                    </a>
                  ))}
                </nav>
              )}
            </div>

            {/* Points to Remember Summary Card */}
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-3">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Points to Remember</span>
              </div>
              <ul className="space-y-2.5">
                {pointsToRemember.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[var(--foreground)]/90"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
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
