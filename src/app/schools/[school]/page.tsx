import React from "react";
import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TWELVE_SCHOOLS } from "@/lib/schools/schools-meta";
import { getChaptersForSchool, getSchoolById } from "@/lib/schools/catalog";
import { SystemCodeRunner } from "@/components/playground/SystemCodeRunner";
import { ManimTopicPlayer } from "@/components/schools/ManimTopicPlayer";
import {
  TrackKnowledgeExplorer,
  type AefsManifestItem,
  type TrackModuleItem,
} from "@/components/schools/TrackKnowledgeExplorer";
import type { EnrichedStudyEntry } from "../../../../scripts/build-schools-knowledge";

export const dynamic = "force-static";

export function generateStaticParams() {
  return TWELVE_SCHOOLS.map((s) => ({ school: s.id }));
}

export default async function SchoolDetailPage({
  params,
}: {
  params: Promise<{ school: string }>;
}) {
  const { school: schoolId } = await params;
  const school = getSchoolById(schoolId);
  if (!school) notFound();

  const chapters = getChaptersForSchool(school.id);
  let enriched: EnrichedStudyEntry[] = [];
  try {
    const enrichPath = path.join(process.cwd(), "data", "schools", "enrichment.json");
    if (fs.existsSync(enrichPath)) {
      const all = JSON.parse(fs.readFileSync(enrichPath, "utf8")) as Record<string, EnrichedStudyEntry[]>;
      enriched = all[school.id] ?? [];
    }
  } catch {
    enriched = [];
  }

  let trackModules: TrackModuleItem[] = [];
  let trackLabel = "";
  try {
    if (school.id === "cp" || school.id === "dsa") {
      const p = path.join(process.cwd(), "data", "tracks", "cp-track.json");
      if (fs.existsSync(p)) {
        trackModules = (JSON.parse(fs.readFileSync(p, "utf8")) as { modules: TrackModuleItem[] }).modules || [];
        trackLabel = "Track A: Competitive Programming (20 Modules · 9 Repos)";
      }
    } else if (school.id === "quant") {
      const p = path.join(process.cwd(), "data", "tracks", "quant-track.json");
      if (fs.existsSync(p)) {
        trackModules = (JSON.parse(fs.readFileSync(p, "utf8")) as { modules: TrackModuleItem[] }).modules || [];
        trackLabel = "Track B: Quantitative Engineering (22 Modules · 5 Repos)";
      }
    }
  } catch {
    trackModules = [];
  }

  let aefsItems: AefsManifestItem[] = [];
  try {
    const p = path.join(process.cwd(), "data", "schools", "aefs-manifest.json");
    if (fs.existsSync(p)) {
      const all = JSON.parse(fs.readFileSync(p, "utf8")) as Record<string, AefsManifestItem[]>;
      aefsItems = all[school.id] ?? [];
    }
  } catch {
    aefsItems = [];
  }

  return (
    <div className="min-h-screen bg-[#0c0a08] text-[#f2eadc] px-4 sm:px-8 py-10 max-w-5xl mx-auto space-y-8">
      <header className="border-b border-[#c9a24d]/25 pb-6 space-y-3">
        <div className="flex items-center justify-between text-xs uppercase tracking-widest text-[#c9a24d]">
          <Link href="/schools" className="hover:underline">← All 12 Schools</Link>
          <span>School {String(school.number).padStart(2, "0")} · {school.phaseRange}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-temple-serif text-4xl text-[#c9a24d]">{school.kanji}</span>
          <h1 className="font-temple-serif text-3xl sm:text-4xl">{school.title}</h1>
        </div>
        <p className="text-sm text-[#c8bca8]">{school.description}</p>
        <div className="text-xs font-mono text-[#9c8e78]">
          Prerequisites: {school.dependsOn.length ? school.dependsOn.join(", ") : "None (Entry School)"}
        </div>
      </header>

      <section className="space-y-2">
        <div className="text-xs uppercase tracking-widest text-[#c9a24d]">Featured 3b1b/manim Concept Animation</div>
        <ManimTopicPlayer hint={`${school.id} ${school.title}`} schoolId={school.id} />
      </section>

      <div className="space-y-6">
        {school.levels.map((lvl) => {
          const lvlChapters = chapters.filter((c) => c.level === lvl.level);
          let trackModules: TrackModuleItem[] = [];
  let trackLabel = "";
  try {
    if (school.id === "cp" || school.id === "dsa") {
      const p = path.join(process.cwd(), "data", "tracks", "cp-track.json");
      if (fs.existsSync(p)) {
        trackModules = (JSON.parse(fs.readFileSync(p, "utf8")) as { modules: TrackModuleItem[] }).modules || [];
        trackLabel = "Track A: Competitive Programming (20 Modules · 9 Repos)";
      }
    } else if (school.id === "quant") {
      const p = path.join(process.cwd(), "data", "tracks", "quant-track.json");
      if (fs.existsSync(p)) {
        trackModules = (JSON.parse(fs.readFileSync(p, "utf8")) as { modules: TrackModuleItem[] }).modules || [];
        trackLabel = "Track B: Quantitative Engineering (22 Modules · 5 Repos)";
      }
    }
  } catch {
    trackModules = [];
  }

  let aefsItems: AefsManifestItem[] = [];
  try {
    const p = path.join(process.cwd(), "data", "schools", "aefs-manifest.json");
    if (fs.existsSync(p)) {
      const all = JSON.parse(fs.readFileSync(p, "utf8")) as Record<string, AefsManifestItem[]>;
      aefsItems = all[school.id] ?? [];
    }
  } catch {
    aefsItems = [];
  }

  return (
            <section key={lvl.level} className="border border-[#c9a24d]/25 bg-[#14110e] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c9a24d]/15 pb-3">
                <div>
                  <span className="text-xs font-mono text-[#c9a24d]">{lvl.level}</span>
                  <h2 className="font-temple-serif text-xl text-[#f2eadc]">{lvl.title}</h2>
                </div>
              </div>
              <p className="text-xs text-[#c8bca8]">{lvl.focus}</p>
              <div className="text-[11px] text-[#9c8e78]">
                <strong className="text-[#c9a24d]">Core Texts:</strong> {lvl.coreTexts.join(" · ")}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {lvlChapters.map((ch) => (
                  <Link
                    key={ch.slug}
                    href={`/schools/${school.id}/${ch.slug}`}
                    className="border border-[#c9a24d]/25 bg-[#0e0c0a] p-4 hover:border-[#c9a24d] transition-colors space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase">
                      <span className={ch.status === "ready" ? "text-[#6fa68e]" : "text-[#9c8e78]"}>
                        {ch.status === "ready" ? "18-Part Chapter Ready" : "Planned Syllabus"}
                      </span>
                      <span className="text-[#c9a24d]">{ch.estimatedMinutes} min</span>
                    </div>
                    <div className="font-temple-serif text-base text-[#f2eadc]">{ch.title}</div>
                    <div className="text-xs text-[#9c8e78]">{ch.subtitle}</div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <TrackKnowledgeExplorer
        schoolId={school.id}
        trackLabel={trackLabel}
        trackModules={trackModules}
        aefsItems={aefsItems}
      />

      {enriched.length > 0 && (
        <section className="space-y-4 border-t border-[#c9a24d]/20 pt-8">
          <div className="space-y-1">
            <h2 className="font-temple-serif text-2xl text-[#c9a24d]">
              In-Site Study Library ({enriched.length} Deep Topics & Runnable Snippets)
            </h2>
            <p className="text-xs text-[#9c8e78]">
              Brought directly onto this page from AI Engineering from Scratch (MIT), SynapseML Original Notes, and Wikipedia (CC BY-SA).
            </p>
          </div>
          <div className="space-y-4">
            {enriched.map((entry) => (
              <article key={entry.id} className="border border-[#c9a24d]/20 bg-[#14110e] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-widest text-[#c9a24d]">
                    {entry.sourceLabel} · {entry.license}
                  </span>
                  {entry.internalHref && (
                    <Link href={entry.internalHref} className="text-xs text-[#c9a24d] hover:underline">
                      Open Full In-Site Lesson →
                    </Link>
                  )}
                </div>
                <h3 className="font-temple-serif text-lg text-[#f2eadc]">{entry.title}</h3>
                <p className="text-xs text-[#d8ccb8] leading-relaxed">{entry.summary}</p>
                {entry.code && (
                  <div className="border border-[#c9a24d]/20 bg-[#080a09]">
                    <pre className="p-3 text-xs font-mono text-[#f2eadc] overflow-x-auto">{entry.code}</pre>
                    <SystemCodeRunner initialCode={entry.code} language={entry.codeLang ?? "python"} />
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
