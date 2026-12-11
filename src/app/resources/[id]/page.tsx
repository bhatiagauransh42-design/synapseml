import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import {
  getAllKbResources,
  getAefsStudyMaterial,
  getKbResourceById,
  getRecommendedResourcesForModule,
} from "@/lib/kb-data";
import { compileMarkdownContent, loadKbNoteMdx } from "@/lib/mdx";
import { CodeTerminal } from "@/components/mdx/CodeTerminal";
import { PracticeEngine } from "@/components/practice/PracticeEngine";
import { ResourceActions } from "@/components/kb/ResourceActions";

export const dynamic = "force-static";

export function generateStaticParams() {
  return getAllKbResources().map((item) => ({
    id: item.id,
  }));
}

export default async function ResourceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const item = getKbResourceById(decodedId);

  if (!item) {
    notFound();
  }

  let compiledNote: Awaited<ReturnType<typeof loadKbNoteMdx>> | null = null;
  if (item.type === "note" && item.note_slug && item.url.startsWith("/resources/")) {
    try {
      compiledNote = await loadKbNoteMdx(item.note_slug);
    } catch {
      compiledNote = null;
    }
  }

  const aefsMaterial = getAefsStudyMaterial(item.id);
  let compiledAefsMarkdown: React.ReactNode | null = null;
  if (aefsMaterial?.markdown) {
    try {
      compiledAefsMarkdown = await compileMarkdownContent(aefsMaterial.markdown);
    } catch {
      compiledAefsMarkdown = null;
    }
  }

  const allResources = getAllKbResources();
  const aefsPhases =
    item.id === "aefs-course-portal"
      ? allResources.filter((r) => r.id.startsWith("aefs-phase-"))
      : [];
  const aefsPhaseLessons = item.id.startsWith("aefs-phase-")
    ? allResources.filter((r) =>
        r.id.startsWith(`aefs-lesson-${item.id.slice("aefs-phase-".length)}-`)
      )
    : item.id === "aefs-course-portal"
    ? allResources.filter((r) => r.id.startsWith("aefs-lesson-"))
    : [];

  const related = getRecommendedResourcesForModule(item.modules[0], 5).filter(
    (r) => r.id !== item.id
  );

  return (
    <article className="space-y-8 text-[#f2eadc]">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#c9a24d]/20 pb-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#c9a24d]">
            <Link href="/explore" className="hover:underline">
              Explore Hub
            </Link>
            <span>/</span>
            <span>{item.type.replace("_", " ")}</span>
            <span>·</span>
            <span>{item.difficulty}</span>
          </div>
          <h1 className="font-temple-serif text-2xl sm:text-4xl font-medium">
            {item.title}
          </h1>
          <div className="flex flex-wrap gap-3 text-xs text-[#b5aa97]">
            <span>Source: {item.source}</span>
            <span>·</span>
            <span>License: {item.license}</span>
            <span>·</span>
            <span>Quality: {item.quality_score}/100</span>
            <span>·</span>
            <span>Est. {item.estimated_time}</span>
          </div>
        </div>

        <ResourceActions id={item.id} progressKey={item.note_slug ?? item.id} />
      </div>

      {/* Overview Box */}
      <section className="border border-[#c9a24d]/25 bg-[#14110e] p-6 space-y-4">
        <div>
          <h2 className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
            Summary
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#f2eadc]/90">
            {item.summary}
          </p>
        </div>

        <div>
          <h2 className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
            Why It Matters
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#b5aa97]">
            {item.why_it_matters}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#c9a24d]/15 text-xs">
          <div className="flex flex-wrap gap-2">
            {item.prerequisites.length > 0 && (
              <span className="text-[#b5aa97]">
                Prerequisites: {item.prerequisites.join(", ")}
              </span>
            )}
          </div>

          {item.url.startsWith("/") ? (
            item.url !== `/resources/${item.id}` && (
              <Link href={item.url} className="brush-link text-xs text-[#c9a24d]">
                Open Full Interactive Lesson →
              </Link>
            )
          ) : (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="brush-link inline-flex items-center gap-1.5 text-xs text-[#c9a24d]"
            >
              <span>Open Canonical Source ({item.source})</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </section>

      {/* Full MDX Study Note + 5 Practice Questions when type === "note" */}
      {compiledNote && (
        <div className="space-y-6">
          <div className="prose prose-invert max-w-none">
            {compiledNote.compiledContent}
          </div>
          {compiledNote.frontmatter.questions &&
            compiledNote.frontmatter.questions.length > 0 && (
              <PracticeEngine questions={compiledNote.frontmatter.questions} />
            )}
        </div>
      )}

      {/* Full Imported MIT Study Material (aiengineeringfromscratch.com) */}
      {aefsMaterial && (
        <div className="space-y-6">
          <div className="border-l-2 border-[#c9a24d] bg-[#14110e] px-4 py-3 text-xs text-[#c8bca8]">
            Full Study Material imported under <strong className="text-[#f2eadc]">MIT License</strong> from{" "}
            <a
              href="https://aiengineeringfromscratch.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#c9a24d] underline"
            >
              AI Engineering from Scratch
            </a>{" "}
            (<code className="text-[#f2eadc]/80">{aefsMaterial.sourcePath}</code>).
          </div>

          {compiledAefsMarkdown ? (
            <div className="prose prose-invert max-w-none border border-[#c9a24d]/20 bg-[#120f0c] p-6 sm:p-8">
              {compiledAefsMarkdown}
            </div>
          ) : (
            <pre className="whitespace-pre-wrap border border-[#c9a24d]/20 bg-[#120f0c] p-6 text-sm leading-relaxed text-[#f2eadc]/90">
              {aefsMaterial.markdown}
            </pre>
          )}

          {aefsMaterial.codeExamples.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-temple-serif text-xl font-medium text-[#f2eadc]">
                Included Code Implementations
              </h2>
              {aefsMaterial.codeExamples.map((ex) => (
                <CodeTerminal
                  key={ex.filename}
                  language={ex.language === "python" ? "python" : "typescript"}
                  title={ex.filename}
                >
                  {ex.code}
                </CodeTerminal>
              ))}
            </div>
          )}

          {aefsMaterial.questions.length > 0 && (
            <PracticeEngine questions={aefsMaterial.questions} />
          )}
        </div>
      )}

      {/* AEFS Phases & Full Imported Lesson Index (for portal & phase pages) */}
      {(aefsPhases.length > 0 || aefsPhaseLessons.length > 0) && (
        <section className="space-y-6 border-t border-[#c9a24d]/20 pt-6">
          {aefsPhases.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-temple-serif text-xl font-medium text-[#f2eadc]">
                All Curriculum Phases ({aefsPhases.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {aefsPhases.map((phase) => (
                  <Link
                    key={phase.id}
                    href={`/resources/${encodeURIComponent(phase.id)}`}
                    className="border border-[#c9a24d]/25 bg-[#14110e] p-3.5 hover:border-[#c9a24d]/60 transition-colors"
                  >
                    <div className="text-[10px] uppercase tracking-wider text-[#c9a24d]">
                      Phase Overview
                    </div>
                    <div className="text-sm font-medium text-[#f2eadc] mt-1">
                      {phase.title.replace("AI Engineering from Scratch: ", "")}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {aefsPhaseLessons.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-temple-serif text-xl font-medium text-[#f2eadc]">
                Imported Full Lessons ({aefsPhaseLessons.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {aefsPhaseLessons.map((lesson) => (
                  <Link
                    key={lesson.id}
                    href={`/resources/${encodeURIComponent(lesson.id)}`}
                    className="border border-[#c9a24d]/20 bg-[#120f0c] px-3.5 py-2.5 hover:border-[#c9a24d]/55 transition-colors flex items-center justify-between gap-3"
                  >
                    <span className="text-sm text-[#f2eadc] truncate">{lesson.title}</span>
                    <span className="text-[10px] uppercase tracking-wider text-[#c9a24d] shrink-0">
                      Read →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Related Resources in Same Module */}
      {related.length > 0 && (
        <section className="border-t border-[#c9a24d]/20 pt-6 space-y-4">
          <h2 className="font-temple-serif text-xl font-medium">
            Related in {item.modules[0]}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {related.map((r) => (
              <Link
                key={r.id}
                href={`/resources/${encodeURIComponent(r.id)}`}
                className="border border-[#c9a24d]/20 bg-[#14110e] p-3.5 hover:border-[#c9a24d]/50 transition-colors"
              >
                <div className="text-[10px] uppercase tracking-wider text-[#c9a24d]">
                  {r.type} · {r.source}
                </div>
                <div className="text-sm font-medium mt-1">{r.title}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
