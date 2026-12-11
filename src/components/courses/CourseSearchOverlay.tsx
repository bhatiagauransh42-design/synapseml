"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import MiniSearch from "minisearch";
import { Search, X } from "lucide-react";
import type { CourseId } from "@/lib/courses/schema";

interface StoredDoc {
  id: string;
  kind: "lesson" | "resource";
  course: CourseId;
  module: string;
  lessonSlug: string;
  title: string;
  headings: string;
  href: string;
}

export function CourseSearchOverlay() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [allCourses, setAllCourses] = useState(false);
  const [activeCourse, setActiveCourse] = useState<CourseId>("ml");
  const [mini, setMini] = useState<MiniSearch<StoredDoc> | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("synapse_chosen_course");
      if (saved === "ml" || saved === "quant" || saved === "cp") {
        setActiveCourse(saved);
      }
    } catch {
      // ignore
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        setOpen(true);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open || mini) return;
    fetch("/courses/search-index.json")
      .then((r) => r.text())
      .then((txt) => {
        const loaded = MiniSearch.loadJSON<StoredDoc>(txt, {
          fields: ["title", "aliases", "tags", "keywords", "headings"],
          storeFields: ["id", "kind", "course", "module", "lessonSlug", "title", "headings", "href"],
        });
        setMini(loaded);
      })
      .catch(() => {});
  }, [open, mini]);

  const results = useMemo(() => {
    if (!mini || !query.trim()) return [];
    const q = query.trim();
    const raw = mini.search(q, {
      prefix: true,
      fuzzy: 0.25,
      boost: { title: 4, aliases: 3, tags: 2 },
    }) as unknown as Array<StoredDoc & { score: number }>;

    const filtered = allCourses ? raw : raw.filter((r) => r.course === activeCourse);
    const ql = q.toLowerCase();
    return filtered
      .sort((a, b) => {
        const aExact = a.title.toLowerCase().includes(ql) ? 1 : 0;
        const bExact = b.title.toLowerCase().includes(ql) ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
        if (a.kind !== b.kind) return a.kind === "lesson" ? -1 : 1;
        return b.score - a.score;
      })
      .slice(0, 12);
  }, [mini, query, allCourses, activeCourse]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Course Search"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 pt-16 px-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-2xl border border-[#c9a24d]/40 bg-[#14110e] text-[#f2eadc] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#c9a24d]/20 px-4 py-3">
          <Search className="w-4 h-4 text-[#c9a24d]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search shrines, lessons, concepts, or CSES problems..."
            className="w-full bg-transparent text-sm text-[#f2eadc] placeholder-[#8c7e6a] outline-none"
          />
          <button
            type="button"
            onClick={() => setAllCourses((v) => !v)}
            className={`shrink-0 px-2.5 py-1 text-[11px] uppercase tracking-wider border ${
              allCourses
                ? "border-[#c9a24d] text-[#c9a24d] bg-[#c9a24d]/15"
                : "border-[#c9a24d]/25 text-[#9c8e78]"
            }`}
          >
            {allCourses ? "All Courses" : `Scope: ${activeCourse.toUpperCase()}`}
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close search"
            className="text-[#9c8e78] hover:text-[#f2eadc]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-[#c9a24d]/10">
          {!query.trim() && (
            <div className="p-6 text-xs text-[#9c8e78] text-center">
              Type to search across {allCourses ? "all courses" : activeCourse.toUpperCase()}. Press Esc to close.
            </div>
          )}
          {query.trim() && results.length === 0 && (
            <div className="p-6 text-xs text-[#9c8e78] text-center">No matching shrines or scrolls found.</div>
          )}
          {results.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setOpen(false);
                router.push(r.kind === "lesson" ? `${r.href}#step-1` : r.href);
              }}
              className="w-full text-left px-4 py-3 hover:bg-[#c9a24d]/10 transition-colors flex items-center justify-between gap-4"
            >
              <div>
                <div className="text-[10px] uppercase tracking-widest text-[#c9a24d]">
                  {r.course.toUpperCase()} &gt; {r.module} · {r.kind}
                </div>
                <div className="text-sm font-medium text-[#f2eadc] mt-0.5">{r.title}</div>
              </div>
              <span className="text-xs text-[#9c8e78] shrink-0">Open →</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
