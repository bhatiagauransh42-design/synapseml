"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, BookOpen, ShieldCheck, AlertTriangle } from "lucide-react";
import { SystemCodeRunner } from "@/components/playground/SystemCodeRunner";
import { ManimTopicPlayer } from "@/components/schools/ManimTopicPlayer";

export interface TrackTopicItem {
  id: string;
  track: string;
  module: string;
  slug: string;
  title: string;
  sources: Array<{
    repo: string;
    repoName: string;
    repoUrl: string;
    path: string;
    license: string;
    licenseClass: string;
  }>;
  implementations: Array<{
    repo: string;
    path: string;
    lang: string;
    code: string | null;
    validationStatus: string;
    validationNote: string;
  }>;
  explanations: string[];
}

export interface TrackModuleItem {
  id: string;
  title: string;
  status: "populated" | "gap";
  topicCount: number;
  topics: TrackTopicItem[];
}

export interface AefsManifestItem {
  id: string;
  file: string;
  title: string;
  sourcePath: string;
  summary: string;
  codeCount: number;
  quizCount: number;
}

export function TrackKnowledgeExplorer({
  schoolId,
  trackLabel,
  trackModules,
  aefsItems,
}: {
  schoolId: string;
  trackLabel?: string;
  trackModules: TrackModuleItem[];
  aefsItems: AefsManifestItem[];
}) {
  const [query, setQuery] = useState("");
  const [selectedMod, setSelectedMod] = useState<string>("all");
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [aefsLimit, setAefsLimit] = useState(18);

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trackModules
      .filter((m) => selectedMod === "all" || m.id === selectedMod)
      .map((m) => ({
        ...m,
        topics: m.topics.filter(
          (t) =>
            !q ||
            t.title.toLowerCase().includes(q) ||
            t.sources.some((s) => s.repo.toLowerCase().includes(q))
        ),
      }))
      .filter((m) => (q ? m.topics.length > 0 : true));
  }, [trackModules, selectedMod, query]);

  const filteredAefs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return aefsItems;
    return aefsItems.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.sourcePath.toLowerCase().includes(q)
    );
  }, [aefsItems, query]);

  return (
    <div className="space-y-8">
      {(trackModules.length > 0 || aefsItems.length > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-[#c9a24d]/25 bg-[#14110e] p-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-[#c9a24d] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search extracted topics, algorithms, C++/Python modules, or AEFS lessons..."
              className="w-full bg-[#0c0a08] border border-[#c9a24d]/25 pl-9 pr-3 py-1.5 text-xs text-[#f2eadc] placeholder:text-[#7c705d] focus:outline-none focus:border-[#c9a24d]"
            />
          </div>
          {trackModules.length > 0 && (
            <select
              value={selectedMod}
              onChange={(e) => setSelectedMod(e.target.value)}
              className="bg-[#0c0a08] border border-[#c9a24d]/25 px-3 py-1.5 text-xs text-[#c9a24d]"
            >
              <option value="all">All Track Modules ({trackModules.length})</option>
              {trackModules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({m.topicCount})
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {trackModules.length > 0 && (
        <section className="space-y-4">
          <div className="border-b border-[#c9a24d]/20 pb-3">
            <h2 className="font-temple-serif text-2xl text-[#c9a24d]">
              {trackLabel || "Extracted Curriculum Modules"}
            </h2>
            <p className="text-xs text-[#9c8e78]">
              Extracted, deduplicated, license-verified, and g++/AST-validated from your provided GitHub repositories. Modules without source coverage are marked honestly as gaps.
            </p>
          </div>

          <div className="space-y-4">
            {filteredModules.map((mod) => (
              <div key={mod.id} className="border border-[#c9a24d]/20 bg-[#14110e] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-temple-serif text-lg text-[#f2eadc]">{mod.title}</h3>
                  {mod.status === "gap" ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 border border-[#c9a24d]/30 text-[#9c8e78]">
                      <AlertTriangle className="w-3 h-3 text-[#c9a24d]" /> Coverage Gap (0 repo files)
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono text-[#6fa68e]">
                      {mod.topics.length} Extracted Topics
                    </span>
                  )}
                </div>

                {mod.topics.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {mod.topics.map((topic) => {
                      const isOpen = activeTopicId === topic.id;
                      const primarySrc = topic.sources[0];
                      const primaryImpl = topic.implementations[0];
                      return (
                        <div key={topic.id} className="border border-[#c9a24d]/20 bg-[#0c0a08] p-3.5 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="font-temple-serif text-base text-[#f2eadc]">{topic.title}</h4>
                              <div className="text-[10px] font-mono text-[#9c8e78] mt-0.5">
                                {topic.sources.map((s) => `${s.repo} (${s.license})`).join(" · ")}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setActiveTopicId(isOpen ? null : topic.id)}
                              className="shrink-0 border border-[#c9a24d]/35 px-2.5 py-1 text-[11px] text-[#c9a24d] hover:border-[#c9a24d]"
                            >
                              {isOpen ? "Hide Study" : "Open Study + Manim"}
                            </button>
                          </div>

                          {topic.explanations[0] && (
                            <p className="text-xs text-[#c8bca8] line-clamp-2">{topic.explanations[0]}</p>
                          )}

                          {isOpen && (
                            <div className="pt-3 border-t border-[#c9a24d]/15 space-y-4">
                              <ManimTopicPlayer hint={`${mod.id} ${topic.title}`} schoolId={schoolId} />
                              {topic.implementations.map((impl, idx) =>
                                impl.code ? (
                                  <div key={`${impl.repo}-${idx}`} className="space-y-1.5">
                                    <div className="flex flex-wrap items-center justify-between text-[11px] font-mono">
                                      <span className="text-[#c9a24d]">
                                        {impl.repo} · {impl.path}
                                      </span>
                                      <span className="inline-flex items-center gap-1 text-[#6fa68e]">
                                        <ShieldCheck className="w-3 h-3" /> {impl.validationStatus}: {impl.validationNote}
                                      </span>
                                    </div>
                                    <div className="border border-[#c9a24d]/20 bg-[#080a09]">
                                      <pre className="p-3 text-xs font-mono text-[#f2eadc] overflow-x-auto">{impl.code}</pre>
                                      <SystemCodeRunner
                                        initialCode={impl.code}
                                        language={impl.lang === "cpp" ? "cpp" : "python"}
                                      />
                                    </div>
                                  </div>
                                ) : null
                              )}
                              {!primaryImpl?.code && primarySrc && (
                                <div className="text-xs text-[#9c8e78]">
                                  Attribution-only / Non-permissive license ({primarySrc.license}). Reference path:{" "}
                                  <code>{primarySrc.repo}/{primarySrc.path}</code>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {aefsItems.length > 0 && (
        <section className="space-y-4">
          <div className="border-b border-[#c9a24d]/20 pb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-temple-serif text-2xl text-[#c9a24d]">
                AI Engineering from Scratch (MIT) — {filteredAefs.length} Lessons
              </h2>
              <p className="text-xs text-[#9c8e78]">
                Every lesson includes full text, runnable Python code labs, and practice quizzes stored directly inside the platform.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredAefs.slice(0, aefsLimit).map((item) => (
              <Link
                key={item.id}
                href={`/resources/${encodeURIComponent(item.id)}`}
                className="border border-[#c9a24d]/20 bg-[#14110e] hover:border-[#c9a24d]/60 p-4 flex flex-col justify-between space-y-2 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#c9a24d]">
                    <span className="truncate">{item.sourcePath || "AEFS MIT"}</span>
                    <span>MIT</span>
                  </div>
                  <h3 className="font-temple-serif text-base text-[#f2eadc] leading-snug">{item.title}</h3>
                  <p className="text-xs text-[#b5aa97] line-clamp-3">{item.summary}</p>
                </div>
                <div className="pt-2 border-t border-[#c9a24d]/10 flex items-center justify-between text-[11px] font-mono text-[#6fa68e]">
                  <span>{item.codeCount} code labs · {item.quizCount} quizzes</span>
                  <span className="inline-flex items-center gap-1 text-[#c9a24d]">
                    <BookOpen className="w-3 h-3" /> Open →
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {filteredAefs.length > aefsLimit && (
            <button
              type="button"
              onClick={() => setAefsLimit((n) => n + 24)}
              className="border border-[#c9a24d]/35 bg-[#14110e] px-4 py-2 text-xs text-[#c9a24d] hover:border-[#c9a24d]"
            >
              Show More AEFS Lessons ({filteredAefs.length - aefsLimit} remaining)
            </button>
          )}
        </section>
      )}
    </div>
  );
}
