import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { getAllReadyLessons, loadCourseLesson } from "@/lib/courses/loader";
import { COURSES_META } from "@/lib/courses/schema";
import { CourseStepperProvider } from "@/components/courses/CourseStepperProvider";
import {
  StepSection,
  CourseAnimation,
  CourseDiagram,
  SyncedFlowchart,
  PseudocodeAnimator,
  CourseMainCode,
  CoursePracticeSection,
  CourseIntuitionSection,
  CourseLessonComplete,
} from "@/components/courses/CourseStepComponents";

export const dynamic = "force-static";

export function generateStaticParams() {
  return getAllReadyLessons().map((item) => ({
    c: item.frontmatter.course,
    module: item.frontmatter.module,
    lesson: item.lessonSlug,
  }));
}

export default async function CourseLessonPage({
  params,
}: {
  params: Promise<{ c: string; module: string; lesson: string }>;
}) {
  const { c, module: mod, lesson } = await params;
  const loaded = loadCourseLesson(c, mod, lesson);
  if (!loaded) notFound();

  const courseMeta = COURSES_META[loaded.frontmatter.course];

  const { content } = await compileMDX({
    source: loaded.mdxSource,
    options: {
      blockJS: false,
      mdxOptions: {
        remarkPlugins: [remarkGfm, remarkMath],
        rehypePlugins: [rehypeKatex],
      },
    },
    components: {
      StepSection,
      CourseAnimation,
      CourseDiagram,
      SyncedFlowchart,
      PseudocodeAnimator,
      CourseMainCode,
      CoursePracticeSection: () => (
        <CoursePracticeSection course={c} moduleId={mod} lessonSlug={lesson} />
      ),
      CourseIntuitionSection,
      CourseLessonComplete,
    },
  });

  return (
    <CourseStepperProvider
      lessonId={loaded.frontmatter.id}
      course={loaded.frontmatter.course}
      practice={loaded.practice}
      intuition={loaded.intuition}
    >
      <div className="min-h-screen bg-[#0c0a08] text-[#f2eadc] px-4 sm:px-8 py-8 max-w-5xl mx-auto space-y-8">
        <header className="border-b border-[#c9a24d]/25 pb-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs uppercase tracking-[0.18em] text-[#c9a24d]">
            <div className="flex items-center gap-2">
              <Link href={`/course/${c}`} className="hover:underline">
                {courseMeta.title}
              </Link>
              <span>/</span>
              <span>{mod}</span>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/temple" className="border border-[#c9a24d]/30 px-3 py-1 hover:border-[#c9a24d]">
                Temple Grounds
              </Link>
            </div>
          </div>

          <h1 className="font-temple-serif text-3xl sm:text-4xl text-[#f2eadc]">
            {loaded.frontmatter.title}
          </h1>

          <div className="flex flex-wrap gap-3 text-xs text-[#b5aa97]">
            <span>Difficulty: {loaded.frontmatter.difficulty}</span>
            <span>·</span>
            <span>Est. {loaded.frontmatter.estimatedMinutes} min</span>
            <span>·</span>
            <span>Practice: {loaded.practice.length}</span>
            <span>·</span>
            <span>Intuition Drills: {loaded.intuition.length}</span>
          </div>

          {/* 10-step quick jumper */}
          <nav aria-label="Lesson steps" className="flex flex-wrap gap-1.5 pt-2">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <a
                key={n}
                href={`#step-${n}`}
                className="px-2.5 py-1 text-[11px] font-mono border border-[#c9a24d]/25 bg-[#14110e] text-[#c9a24d] hover:border-[#c9a24d]"
              >
                Step {n}
              </a>
            ))}
          </nav>
        </header>

        <main className="space-y-6">{content}</main>

        <footer className="border-t border-[#c9a24d]/20 pt-5 text-xs text-[#9c8e78] space-y-1">
          <div className="uppercase tracking-widest text-[#c9a24d]">Sources & Attribution</div>
          {loaded.frontmatter.sources.map((s) => (
            <div key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-[#f2eadc]">
                {s.title}
              </a>{" "}
              ({s.license})
            </div>
          ))}
        </footer>
      </div>
    </CourseStepperProvider>
  );
}
