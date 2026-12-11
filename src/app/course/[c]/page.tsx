import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseIdSchema, type CourseId } from "@/lib/courses/schema";
import { getCourseOverviewData } from "@/lib/courses/loader";

export const dynamic = "force-static";

export function generateStaticParams() {
  return [{ c: "ml" }, { c: "quant" }, { c: "cp" }];
}

export default async function CourseOverviewPage({
  params,
}: {
  params: Promise<{ c: string }>;
}) {
  const { c } = await params;
  const parsed = CourseIdSchema.safeParse(c);
  if (!parsed.success) notFound();

  const courseId: CourseId = parsed.data;
  const { meta, lessons, mappedCount } = getCourseOverviewData(courseId);

  return (
    <div className="min-h-screen bg-[#0c0a08] text-[#f2eadc] px-4 sm:px-8 py-10 max-w-5xl mx-auto space-y-8">
      <header className="border-b border-[#c9a24d]/25 pb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs uppercase tracking-[0.2em] text-[#c9a24d]">
            {meta.kanji} · Sanctuary Hall
          </span>
          <div className="flex gap-2 text-xs">
            <Link href="/" className="border border-[#c9a24d]/30 px-3 py-1 text-[#c9a24d] hover:border-[#c9a24d]">
              Change Course
            </Link>
            <Link href="/temple" className="border border-[#a62c2b] bg-[#a62c2b]/20 px-3 py-1 text-[#f2eadc]">
              Enter Temple Grounds
            </Link>
          </div>
        </div>
        <h1 className="font-temple-serif text-3xl sm:text-4xl">{meta.title}</h1>
        <p className="text-sm text-[#c8bca8]">{meta.description}</p>
        <div className="flex flex-wrap gap-4 text-xs text-[#9c8e78]">
          <span>Ready Shrines: {lessons.length}</span>
          <span>·</span>
          <span>Mapped Hub Resources: {mappedCount}</span>
          <span>·</span>
          <span>Est. {meta.estimatedHours} hours</span>
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="font-temple-serif text-xl text-[#c9a24d]">Guided Shrines (10-Step Lessons)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lessons.map((l, idx) => (
            <Link
              key={l.frontmatter.id}
              href={l.href}
              className="border border-[#c9a24d]/25 bg-[#14110e] p-5 hover:border-[#c9a24d]/60 transition-colors space-y-2"
            >
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#c9a24d]">
                <span>Shrine {String(idx + 1).padStart(2, "0")} · {l.frontmatter.module}</span>
                <span>{l.frontmatter.difficulty}</span>
              </div>
              <div className="font-temple-serif text-lg text-[#f2eadc]">{l.frontmatter.title}</div>
              <div className="text-xs text-[#9c8e78]">Est. {l.frontmatter.estimatedMinutes} min · Open 10-step scroll →</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
