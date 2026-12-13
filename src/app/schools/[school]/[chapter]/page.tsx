import React from "react";
import { notFound } from "next/navigation";
import { ALL_SCHOOL_CHAPTERS, getChapterBySlug, getSchoolById } from "@/lib/schools/catalog";
import { Chapter18Viewer } from "@/components/schools/Chapter18Viewer";

export const dynamic = "force-static";

export function generateStaticParams() {
  return ALL_SCHOOL_CHAPTERS.map((ch) => ({
    school: ch.school,
    chapter: ch.slug,
  }));
}

export default async function SchoolChapterPage({
  params,
}: {
  params: Promise<{ school: string; chapter: string }>;
}) {
  const { school: schoolId, chapter: chapterSlug } = await params;
  const school = getSchoolById(schoolId);
  const chapter = getChapterBySlug(schoolId, chapterSlug);
  if (!school || !chapter) notFound();

  return <Chapter18Viewer school={school} chapter={chapter} />;
}
