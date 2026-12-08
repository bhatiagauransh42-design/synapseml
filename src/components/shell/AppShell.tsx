"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, Search, X } from "lucide-react";
import { getAllTopics } from "@/data/curriculum";
import { KNOWLEDGE_SCROLLS, type KnowledgeScrollItem } from "@/data/scrolls";
import { embedQuery, cosineSimilarity } from "@/lib/semanticSearch";
import { useReadingMode } from "@/components/providers/ReadingModeProvider";

interface QuickHubItem {
  id: string;
  type: string;
  title: string;
  source: string;
  modules: string[];
  difficulty: string;
  summary: string;
  url: string;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { readingMode, toggleReadingMode } = useReadingMode();

  const isTempleViewport =
    pathname === "/" || pathname.startsWith("/stations/");

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hubIndex, setHubIndex] = useState<QuickHubItem[] | null>(null);

  useEffect(() => {
    if (!searchOpen || hubIndex !== null) return;
    let active = true;
    fetch("/kb/quick-index.json")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: QuickHubItem[]) => {
        if (active && Array.isArray(data)) setHubIndex(data);
      })
      .catch(() => {
        if (active) setHubIndex([]);
      });
    return () => {
      active = false;
    };
  }, [hubIndex, searchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "/" && !inInput && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const filteredHubItems = useMemo(() => {
    if (!hubIndex || hubIndex.length === 0) return [];
    const q = query.trim().toLowerCase();
    if (!q) return hubIndex.slice(0, 8);
    const terms = q.split(/\s+/).filter(Boolean);
    const hits: { item: QuickHubItem; score: number }[] = [];
    for (const item of hubIndex) {
      const titleLow = item.title.toLowerCase();
      const bodyLow = `${item.summary} ${item.source} ${item.modules.join(" ")} ${item.type}`.toLowerCase();
      let score = 0;
      let matchedAll = true;
      for (const term of terms) {
        if (titleLow.includes(term)) score += 3;
        else if (bodyLow.includes(term)) score += 1;
        else {
          matchedAll = false;
          break;
        }
      }
      if (matchedAll) hits.push({ item, score });
    }
    return hits
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((h) => h.item);
  }, [hubIndex, query]);

  return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const allTopics = useMemo(() => getAllTopics(), []);

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allTopics;
    return allTopics.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }, [allTopics, query]);

  const filteredScrolls = useMemo((): {
    item: KnowledgeScrollItem;
    score: number;
  }[] => {
    const q = query.trim();
    if (!q) {
      return KNOWLEDGE_SCROLLS.slice(0, 6).map((item) => ({ item, score: 1 }));
    }
    const qLow = q.toLowerCase();
    const qVec = embedQuery(q);
    return KNOWLEDGE_SCROLLS.map((item) => {
      const textHit =
        item.title.toLowerCase().includes(qLow) ||
        item.summary.toLowerCase().includes(qLow) ||
        item.sourceName.toLowerCase().includes(qLow) ||
        item.moduleTag.toLowerCase().includes(qLow);
      const sem = cosineSimilarity(qVec, item.embedding);
      return { item, score: (textHit ? 0.6 : 0) + sem };
    })
      .filter((r) => r.score > 0.15)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }, [query]);

  const filteredHubItems = useMemo(() => {
    if (!hubIndex || hubIndex.length === 0) return [];
    const q = query.trim().toLowerCase();
    if (!q) return hubIndex.slice(0, 8);
    const terms = q.split(/\s+/).filter(Boolean);
    const hits: { item: QuickHubItem; score: number }[] = [];
    for (const item of hubIndex) {
      const titleLow = item.title.toLowerCase();
      const bodyLow = `${item.summary} ${item.source} ${item.modules.join(" ")} ${item.type}`.toLowerCase();
      let score = 0;
      let matchedAll = true;
      for (const term of terms) {
        if (titleLow.includes(term)) score += 3;
        else if (bodyLow.includes(term)) score += 1;
        else {
          matchedAll = false;
          break;
        }
      }
      if (matchedAll) hits.push({ item, score });
    }
    return hits
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((h) => h.item);
  }, [hubIndex, query]);

  return (
    <div className="min-h-screen bg-[#0e0c0a] text-[#f2eadc]">
      {/* Minimal header only on /topics and /resources reading pages; zero chrome on 3D Temple */}
      {!isTempleViewport && (
        <header className="sticky top-0 z-40 h-14 border-b border-[#c9a24d]/20 bg-[#0e0c0a] px-6 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link
              href="/stations/chumon"
              className="brush-link text-xs text-[#f2eadc] hover:text-[#c9a24d]"
            >
              Return to Sanctuary
            </Link>
            <Link
              href="/explore"
              className="text-xs tracking-wider uppercase text-[#c9a24d] hover:text-[#f2eadc]"
            >
              Explore Hub
            </Link>
            <Link
              href="/paths"
              className="text-xs tracking-wider uppercase text-[#b5aa97] hover:text-[#f2eadc]"
            >
              Learning Paths
            </Link>
            <Link
              href="/resources"
              className="text-xs tracking-wider uppercase text-[#b5aa97] hover:text-[#f2eadc]"
            >
              Vault
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 text-xs text-[#b5aa97] hover:text-[#f2eadc]"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search (/)</span>
            </button>
            <button
              type="button"
              onClick={toggleReadingMode}
              className="flex items-center gap-1.5 text-xs text-[#c9a24d] hover:text-[#f2eadc]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{readingMode === "deep" ? "Deep Dive" : "Crisp Theory"}</span>
            </button>
          </div>
        </header>
      )}

      <main className={isTempleViewport ? "h-[100dvh] w-[100vw] overflow-hidden" : "mx-auto max-w-5xl px-4 py-8"}>
        {children}
      </main>

      {/* Hidden "/" Search Overlay (opaque sumi & washi, zero glassmorphism) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center pt-20 px-4 bg-[#0e0c0a]/85"
          role="dialog"
          aria-label="Search sanctuary lessons and scrolls"
        >
          <div
            className="fixed inset-0"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative z-10 w-full max-w-xl washi-paper border border-[#171411]/25 shadow-2xl overflow-hidden">
            <div className="flex items-center border-b border-[#171411]/15 px-5 py-3.5 gap-3">
              <Search className="h-4 w-4 text-[#a62c2b]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search lessons, papers, libraries, datasets..."
                className="flex-1 bg-transparent text-sm text-[#171411] outline-none placeholder:text-[#171411]/50"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="text-xs text-[#171411]/70 hover:text-[#a62c2b]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-3 space-y-1">
              {filteredTopics.length === 0 &&
              filteredScrolls.length === 0 &&
              filteredHubItems.length === 0 ? (
                <p className="p-6 text-center text-xs text-[#171411]/60">
                  No matching lessons or scrolls found.
                </p>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const dest = query.trim()
                        ? `/explore?q=${encodeURIComponent(query.trim())}`
                        : "/explore";
                      setSearchOpen(false);
                      setQuery("");
                      router.push(dest);
                    }}
                    className="mb-2 flex w-full items-center justify-between border-b border-[#171411]/15 px-3 py-2.5 text-left hover:bg-[#171411]/8"
                  >
                    <span className="font-temple-serif text-sm font-semibold text-[#a62c2b]">
                      Search Full Knowledge Hub (Notes, Repos, Papers, Kaggle) →
                    </span>
                    <span className="text-[11px] font-mono text-[#171411]/70">
                      /explore
                    </span>
                  </button>

                  {filteredTopics.map((t) => (
                    <button
                      key={`${t.category}-${t.slug}`}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setQuery("");
                        router.push(`/topics/${t.category}/${t.slug}`);
                      }}
                      className="flex w-full items-start justify-between gap-3 px-3 py-2.5 text-left hover:bg-[#171411]/8 transition-colors"
                    >
                      <div>
                        <div className="font-temple-serif text-sm font-semibold text-[#171411]">
                          {t.title}
                        </div>
                        <div className="text-xs text-[#171411]/70 line-clamp-1 mt-0.5">
                          {t.description}
                        </div>
                      </div>
                      <span className="shrink-0 text-[10px] font-mono text-[#a62c2b]">
                        Stage {t.stageNumber}
                      </span>
                    </button>
                  ))}

                  {filteredHubItems.length > 0 && (
                    <div className="pt-3 mt-2 border-t border-[#171411]/15">
                      <div className="px-3 pb-1 text-[10px] uppercase tracking-widest text-[#a62c2b]">
                        Knowledge Hub Archive ({hubIndex?.length.toLocaleString() ?? "..."} entries)
                      </div>
                      {filteredHubItems.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            setQuery("");
                            router.push(`/resources/${item.id}`);
                          }}
                          className="flex w-full items-start justify-between gap-3 px-3 py-2 text-left hover:bg-[#171411]/8 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[#171411] truncate">
                              {item.title}
                            </div>
                            <div className="text-xs text-[#171411]/70 line-clamp-1 mt-0.5">
                              {item.summary}
                            </div>
                            <div className="text-[10px] text-[#171411]/55 mt-0.5">
                              {item.source} · {item.modules.join(", ")}
                            </div>
                          </div>
                          <span className="shrink-0 border border-[#a62c2b]/40 px-1.5 py-0.5 text-[10px] uppercase text-[#a62c2b]">
                            {item.type.replace("_", " ")}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {filteredScrolls.length > 0 && (
                    <div className="pt-3 mt-2 border-t border-[#171411]/15">
                      <div className="px-3 pb-1 text-[10px] uppercase tracking-widest text-[#a62c2b]">
                        Ingested Scrolls · Semantic & Full-Text
                      </div>
                      {filteredScrolls.map(({ item }) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            setQuery("");
                            router.push(
                              `/stations/${item.stationId}?scroll=${encodeURIComponent(
                                item.id
                              )}`
                            );
                          }}
                          className="flex w-full items-start justify-between gap-3 px-3 py-2.5 text-left hover:bg-[#171411]/8 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[#171411] truncate">
                              {item.title}
                            </div>
                            <div className="text-xs text-[#171411]/70 line-clamp-1 mt-0.5">
                              {item.summary}
                            </div>
                            <div className="text-[10px] text-[#171411]/55 mt-0.5">
                              Sources: {item.sourceName} ({item.license})
                            </div>
                          </div>
                          <span className="shrink-0 border border-[#a62c2b]/40 px-1.5 py-0.5 text-[10px] text-[#a62c2b]">
                            {item.reviewStatus === "needs_review"
                              ? "Needs Review"
                              : item.type}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
