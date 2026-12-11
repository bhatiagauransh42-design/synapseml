import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {
  CourseFrontmatterSchema,
  CourseQuestionsFileSchema,
  COURSES_META,
  type CourseFrontmatter,
  type CourseId,
  type CoursePracticeQuestion,
  type CourseIntuitionQuestion,
} from "./schema";

const COURSES_ROOT = path.join(process.cwd(), "content", "courses");

export interface PublicPracticeQuestion
  extends Omit<CoursePracticeQuestion, "hiddenTests" | "referenceSolution"> {
  hiddenTestCount: number;
}

export interface LoadedCourseLesson {
  frontmatter: CourseFrontmatter;
  lessonSlug: string;
  mdxSource: string;
  practice: PublicPracticeQuestion[];
  intuition: CourseIntuitionQuestion[];
}

export function getAllReadyLessons(courseFilter?: CourseId): Array<{
  frontmatter: CourseFrontmatter;
  lessonSlug: string;
  href: string;
}> {
  if (!fs.existsSync(COURSES_ROOT)) return [];
  const out: Array<{ frontmatter: CourseFrontmatter; lessonSlug: string; href: string }> = [];

  for (const course of fs.readdirSync(COURSES_ROOT)) {
    if (courseFilter && course !== courseFilter) continue;
    const cDir = path.join(COURSES_ROOT, course);
    if (!fs.statSync(cDir).isDirectory()) continue;
    for (const mod of fs.readdirSync(cDir)) {
      const mDir = path.join(cDir, mod);
      if (!fs.statSync(mDir).isDirectory()) continue;
      for (const lesson of fs.readdirSync(mDir)) {
        const mdxPath = path.join(mDir, lesson, "lesson.mdx");
        if (!fs.existsSync(mdxPath)) continue;
        const parsed = matter(fs.readFileSync(mdxPath, "utf8"));
        const fm = CourseFrontmatterSchema.parse(parsed.data);
        if (fm.status === "ready") {
          out.push({
            frontmatter: fm,
            lessonSlug: lesson,
            href: `/course/${fm.course}/${fm.module}/${lesson}`,
          });
        }
      }
    }
  }
  return out.sort((a, b) => a.frontmatter.order - b.frontmatter.order);
}

export function loadCourseLesson(
  course: string,
  mod: string,
  lessonSlug: string
): LoadedCourseLesson | null {
  const dir = path.join(COURSES_ROOT, course, mod, lessonSlug);
  const mdxPath = path.join(dir, "lesson.mdx");
  const qPath = path.join(dir, "questions.json");
  if (!fs.existsSync(mdxPath) || !fs.existsSync(qPath)) return null;

  const parsed = matter(fs.readFileSync(mdxPath, "utf8"));
  const fm = CourseFrontmatterSchema.parse(parsed.data);
  if (fm.status !== "ready") return null;

  const qFile = CourseQuestionsFileSchema.parse(
    JSON.parse(fs.readFileSync(qPath, "utf8"))
  );

  // Strip hiddenTests & referenceSolution so they NEVER enter the client bundle
  const publicPractice: PublicPracticeQuestion[] = qFile.practice.map((q) => ({
    id: q.id,
    title: q.title,
    difficulty: q.difficulty,
    prompt: q.prompt,
    languages: q.languages,
    starterCode: q.starterCode,
    floatTolerance: q.floatTolerance,
    visibleTests: q.visibleTests,
    hiddenTestCount: q.hiddenTests.length,
  }));

  return {
    frontmatter: fm,
    lessonSlug,
    mdxSource: parsed.content,
    practice: publicPractice,
    intuition: qFile.intuition,
  };
}

export function getCourseOverviewData(course: CourseId) {
  const meta = COURSES_META[course];
  const lessons = getAllReadyLessons(course);
  const catalogPath = path.join(process.cwd(), "data", "courses", "catalog.json");
  let mappedCount = 0;
  if (fs.existsSync(catalogPath)) {
    const cat = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
    mappedCount = cat?.stats?.byCourse?.[course] ?? 0;
  }
  return { meta, lessons, mappedCount };
}
