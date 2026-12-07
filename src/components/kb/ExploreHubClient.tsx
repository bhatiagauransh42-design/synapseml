"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import MiniSearch from "minisearch";
import { Bookmark, CheckCircle2, ExternalLink, Search } from "lucide-react";
import type { KnowledgeMeta, ResourceItem } from "@/lib/kb-schema";
import { useReadingMode } from "@/components/providers/ReadingModeProvider";
import { cn } from "@/lib/utils";

interface ExploreHubClientProps {
  items: ResourceItem[];
  meta: KnowledgeMeta;
  searchIndexJson: string;
}

const MODULE_LABELS: Record<string, string> = {
  "python-libraries": "01 · Python & Libraries",
  mathematics: "02 · Mathematics",
  "core-ml": "03 · Core ML",
  "deep-learning": "04 · Deep Learning",
  "agentic-ai": "05 · Agentic AI",
  "ml-system-design": "06 · ML System Design",
};

export function ExploreHubClient({
  items,
  meta,
  searchIndexJson,
}: ExploreHubClientProps) {
  const { isBookmarked, toggleBookmark, isCompleted, bookmarkedIds } =
    useReadingMode();

  const [query, setQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedModule, setSelectedModule] = useState("all");
  const [selectedDiff, setSelectedDiff] = useState("all");
  const [selectedLang, setSelectedLang] = useState("all");
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [onlyBookmarks, setOnlyBookmarks] = useState(false);
  const [visibleCount, setVisibleCount] = useState(36);

  useEffect(() => {
    const qParam = new URLSearchParams(window.location.search).get("q");
    if (qParam) setQuery(qParam);
  }, []);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const miniSearch = useMemo(() => {
    if (!searchIndexJson) return null;
    try {
      return MiniSearch.loadJSON(searchIndexJson, {
        fields: ["title", "summary", "topicsText", "tagsText", "source"],
        storeFields: ["id"],
        searchOptions: {
          boost: { title: 3, topicsText: 2, summary: 1 },
          fuzzy: 0.2,
          prefix: true,
        },
      });
    } catch {
      return null;
    }
  }, [searchIndexJson]);

  const topTopics = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      for (const t of item.topics) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 18)
      .map(([t]) => t);
  }, [items]);

  const languages = useMemo(() => {
    const set = new Set<string>();
    for (const i of items) {
      if (i.language) set.add(i.language);
    }
    return ["all", ...Array.from(set).sort()];
  }, [items]);

  const filtered = useMemo(() => {
    let matchedIds: Set<string> | null = null;
    const q = query.trim();
    if (q && miniSearch) {
      const hits = miniSearch.search(q);
      matchedIds = new Set(hits.map((h) => String(h.id)));
    }

    return items.filter((item) => {
      if (matchedIds && !matchedIds.has(item.id)) return false;
      if (selectedType !== "all" && item.type !== selectedType) return false;
      if (
        selectedModule !== "all" &&
        !item.modules.includes(selectedModule as ResourceItem["modules"][number])
      ) {
        return false;
      }
      if (selectedDiff !== "all" && item.difficulty !== selectedDiff) {
        return false;
      }
      if (selectedLang !== "all" && item.language !== selectedLang) {
        return false;
      }
      if (selectedTopic !== "all" && !item.topics.includes(selectedTopic)) {
        return false;
      }
      if (onlyBookmarks && !bookmarkedIds.includes(item.id)) {
        return false;
      }
      return true;
    });
  }, [
    bookmarkedIds,
    items,
    miniSearch,
    onlyBookmarks,
    query,
    selectedDiff,
    selectedLang,
    selectedModule,
    selectedTopic,
    selectedType,
  ]);

  useEffect(() => {
    setVisibleCount(36);
  }, [
    query,
    selectedType,
    selectedModule,
    selectedDiff,
    selectedLang,
    selectedTopic,
    onlyBookmarks,
  ]);

  // Lazy windowing: increment rendered cards cleanly as user scrolls near bottom
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + 36, filtered.length));
        }
      },
      { rootMargin: "320px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [filtered.length]);

  const visibleItems = filtered.slice(0, visibleCount);

  return (
    <div className="space-y-8 text-[#f2eadc]">
      {/* Header */}
      <div className="border-b border-[#c9a24d]/20 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.26em] text-[#c9a24d]">
            Unified ML Knowledge Archive · {meta.total_items} Verified Entries
          </div>
          <h1 className="font-temple-serif text-3xl sm:text-4xl font-medium mt-1">
            Explore Knowledge Hub
          </h1>
          <p className="mt-2 text-sm text-[#b5aa97] max-w-2xl">
            Original MDX study notes, curated active repositories, research papers,
            Kaggle tracks, datasets, courses, projects, and interview playbooks.
          </p>
        </div>

        <div className="text-left sm:text-right text-xs text-[#b5aa97] space-y-1">
          <div>
            Last updated:{" "}
            <span className="text-[#c9a24d] font-mono">
              {meta.last_updated.slice(0, 10)}
            </span>
          </div>
          <div className="flex sm:justify-end gap-4">
            <Link href="/paths" className="brush-link text-[11px] text-[#f2eadc]">
              Learning Paths →
            </Link>
          </div>
        </div>
      </div>

      {/* Search & Facet Controls */}
      <div className="space-y-4 bg-[#14110e] border border-[#c9a24d]/20 p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 flex items-center gap-2.5 border border-[#c9a24d]/25 bg-[#0e0c0a] px-3.5 py-2">
            <Search className="h-4 w-4 text-[#c9a24d] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes, papers, PyTorch, LangGraph, MCP, HEP..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-[#b5aa97]/50"
            />
          </div>

          <select
            aria-label="Filter by module"
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
            className="md:col-span-3 border border-[#c9a24d]/25 bg-[#0e0c0a] px-3 py-2 text-xs text-[#f2eadc]"
          >
            <option value="all">All 6 Modules</option>
            {Object.entries(MODULE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by difficulty"
            value={selectedDiff}
            onChange={(e) => setSelectedDiff(e.target.value)}
            className="md:col-span-2 border border-[#c9a24d]/25 bg-[#0e0c0a] px-3 py-2 text-xs text-[#f2eadc]"
          >
            <option value="all">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            aria-label="Filter by language"
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value)}
            className="md:col-span-2 border border-[#c9a24d]/25 bg-[#0e0c0a] px-3 py-2 text-xs text-[#f2eadc]"
          >
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang === "all" ? "All Languages" : lang}
              </option>
            ))}
          </select>
        </div>

        {/* Type Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedType("all")}
            className={cn(
              "px-2.5 py-1 text-xs border transition-colors",
              selectedType === "all"
                ? "border-[#a62c2b] bg-[#a62c2b]/20 text-[#f2eadc]"
                : "border-[#c9a24d]/20 text-[#b5aa97] hover:border-[#c9a24d]/50"
            )}
          >
            All ({items.length})
          </button>
          {Object.entries(meta.by_type).map(([t, count]) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedType(t)}
              className={cn(
                "px-2.5 py-1 text-xs border transition-colors",
                selectedType === t
                  ? "border-[#a62c2b] bg-[#a62c2b]/20 text-[#f2eadc]"
                  : "border-[#c9a24d]/20 text-[#b5aa97] hover:border-[#c9a24d]/50"
              )}
            >
              {t.replace("_", " ")} ({count})
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOnlyBookmarks((b) => !b)}
            className={cn(
              "ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border transition-colors",
              onlyBookmarks
                ? "border-[#c9a24d] bg-[#c9a24d]/20 text-[#c9a24d]"
                : "border-[#c9a24d]/20 text-[#b5aa97] hover:text-[#f2eadc]"
            )}
          >
            <Bookmark className="h-3 w-3" />
            <span>Bookmarked ({bookmarkedIds.length})</span>
          </button>
        </div>

        {/* Topic Tags */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#c9a24d]/15">
          <button
            type="button"
            onClick={() => setSelectedTopic("all")}
            className={cn(
              "px-2 py-0.5 text-[11px]",
              selectedTopic === "all"
                ? "text-[#c9a24d] underline"
                : "text-[#b5aa97] hover:text-[#f2eadc]"
            )}
          >
            All topics
          </button>
          {topTopics.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setSelectedTopic(topic)}
              className={cn(
                "px-2 py-0.5 text-[11px]",
                selectedTopic === topic
                  ? "text-[#c9a24d] underline"
                  : "text-[#b5aa97] hover:text-[#f2eadc]"
              )}
            >
              #{topic}
            </button>
          ))}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[#b5aa97]">
        <span>
          Showing {visibleItems.length} of {filtered.length} matching items
        </span>
        <span>Quality-ranked · Statically indexed via MiniSearch</span>
      </div>

      {/* Resource Cards */}
      {filtered.length === 0 ? (
        <div className="border border-[#c9a24d]/20 bg-[#14110e] p-10 text-center text-sm text-[#b5aa97]">
          No matching entries found. Clear a filter or broaden your query.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleItems.map((item) => {
            const bookmarked = isBookmarked(item.id);
            const completed = item.note_slug
              ? isCompleted(item.note_slug)
              : isCompleted(item.id);
            const detailHref = item.url.startsWith("/topics/")
              ? item.url
              : `/resources/${encodeURIComponent(item.id)}`;

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between border border-[#c9a24d]/20 bg-[#14110e] p-4 hover:border-[#c9a24d]/55 transition-colors temple-ease"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider">
                    <span className="text-[#c9a24d]">
                      {item.type.replace("_", " ")} · {item.difficulty}
                    </span>
                    <div className="flex items-center gap-2">
                      {completed && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#c9a24d]" />
                      )}
                      <button
                        type="button"
                        onClick={() => toggleBookmark(item.id)}
                        aria-label={`Bookmark ${item.title}`}
                        className={cn(
                          "hover:text-[#c9a24d]",
                          bookmarked ? "text-[#c9a24d]" : "text-[#b5aa97]/60"
                        )}
                      >
                        <Bookmark
                          className="h-3.5 w-3.5"
                          fill={bookmarked ? "currentColor" : "none"}
                        />
                      </button>
                    </div>
                  </div>

                  <Link href={detailHref}>
                    <h2 className="font-temple-serif text-base font-semibold mt-1.5 text-[#f2eadc] hover:text-[#c9a24d] line-clamp-2">
                      {item.title}
                    </h2>
                  </Link>

                  <p className="mt-2 text-xs text-[#b5aa97] leading-relaxed line-clamp-3">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#c9a24d]/15 flex items-center justify-between gap-2 text-[11px] text-[#b5aa97]">
                  <span className="truncate">
                    {item.source} · {item.license}
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <Link
                      href={detailHref}
                      className="text-[#c9a24d] hover:underline"
                    >
                      Details
                    </Link>
                    {!item.url.startsWith("/") && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open external link for ${item.title}`}
                        className="text-[#b5aa97] hover:text-[#f2eadc]"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lazy-load intersection sentinel */}
      {visibleCount < filtered.length && (
        <div ref={sentinelRef} className="pt-4 text-center">
          <button
            type="button"
            onClick={() =>
              setVisibleCount((v) => Math.min(v + 36, filtered.length))
            }
            className="brush-link text-xs text-[#c9a24d]"
          >
            Load more ({filtered.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
