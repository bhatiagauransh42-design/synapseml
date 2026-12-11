import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {
  CourseFrontmatterSchema,
  CourseQuestionsFileSchema,
  REGISTERED_ANIMATION_IDS,
  type CourseFrontmatter,
} from "../src/lib/courses/schema.ts";

const COURSES_ROOT = path.join(process.cwd(), "content", "courses");

export interface DiscoveredLesson {
  dir: string;
  mdxPath: string;
  questionsPath: string;
  frontmatter: CourseFrontmatter;
  body: string;
}

export function discoverCourseLessons(): DiscoveredLesson[] {
  if (!fs.existsSync(COURSES_ROOT)) return [];
  const results: DiscoveredLesson[] = [];

  for (const course of fs.readdirSync(COURSES_ROOT)) {
    const cDir = path.join(COURSES_ROOT, course);
    if (!fs.statSync(cDir).isDirectory()) continue;
    for (const mod of fs.readdirSync(cDir)) {
      const mDir = path.join(cDir, mod);
      if (!fs.statSync(mDir).isDirectory()) continue;
      for (const lesson of fs.readdirSync(mDir)) {
        const lDir = path.join(mDir, lesson);
        if (!fs.statSync(lDir).isDirectory()) continue;
        const mdxPath = path.join(lDir, "lesson.mdx");
        const questionsPath = path.join(lDir, "questions.json");
        if (!fs.existsSync(mdxPath)) {
          throw new Error(`Missing lesson.mdx in ${lDir}`);
        }
        const raw = fs.readFileSync(mdxPath, "utf8");
        const parsed = matter(raw);
        const fm = CourseFrontmatterSchema.parse(parsed.data);
        if (fm.course !== course || fm.module !== mod) {
          throw new Error(
            `Frontmatter course/module mismatch in ${mdxPath}: got ${fm.course}/${fm.module}, expected ${course}/${mod}`
          );
        }
        results.push({ dir: lDir, mdxPath, questionsPath, frontmatter: fm, body: parsed.content });
      }
    }
  }
  return results;
}

function checkCycles(lessons: DiscoveredLesson[]) {
  const byId = new Map(lessons.map((l) => [l.frontmatter.id, l.frontmatter]));
  const state = new Map<string, 0 | 1 | 2>(); // 0=unvisited, 1=visiting, 2=done

  const dfs = (id: string, trail: string[]) => {
    const st = state.get(id) ?? 0;
    if (st === 1) {
      throw new Error(`Prerequisite cycle detected: ${[...trail, id].join(" -> ")}`);
    }
    if (st === 2) return;
    state.set(id, 1);
    const fm = byId.get(id);
    if (fm) {
      for (const pre of fm.prerequisites) {
        if (!byId.has(pre)) {
          throw new Error(`Lesson ${id} references unknown prerequisite "${pre}"`);
        }
        dfs(pre, [...trail, id]);
      }
    }
    state.set(id, 2);
  };

  for (const l of lessons) dfs(l.frontmatter.id, []);
}

export function validateAllCourses(): { total: number; ready: number; draft: number } {
  const lessons = discoverCourseLessons();
  if (lessons.length === 0) {
    throw new Error("No lessons found under content/courses/");
  }

  const seenIds = new Set<string>();
  const animSet = new Set<string>(REGISTERED_ANIMATION_IDS);
  let ready = 0;
  let draft = 0;

  for (const l of lessons) {
    const fm = l.frontmatter;
    if (seenIds.has(fm.id)) throw new Error(`Duplicate lesson id: ${fm.id}`);
    seenIds.add(fm.id);

    if (!fs.existsSync(l.questionsPath)) {
      throw new Error(`Missing questions.json for ${fm.id}`);
    }
    const qRaw = JSON.parse(fs.readFileSync(l.questionsPath, "utf8"));
    const qFile = CourseQuestionsFileSchema.parse(qRaw);
    if (qFile.lessonId !== fm.id) {
      throw new Error(`questions.json lessonId "${qFile.lessonId}" != "${fm.id}"`);
    }

    if (fm.status === "ready") {
      ready++;
      if (!animSet.has(fm.animationId)) {
        throw new Error(`[${fm.id}] animationId "${fm.animationId}" is not registered.`);
      }
      if (qFile.practice.length < 3) {
        throw new Error(`[${fm.id}] ready lesson needs >= 3 practice questions (found ${qFile.practice.length}).`);
      }
      if (qFile.intuition.length < 3) {
        throw new Error(`[${fm.id}] ready lesson needs >= 3 intuition questions (found ${qFile.intuition.length}).`);
      }
      let lastPos = -1;
      for (let step = 1; step <= 10; step++) {
        const re = new RegExp(`<StepSection\\s+step=\\{${step}\\}`);
        const match = re.exec(l.body);
        if (!match) {
          throw new Error(`[${fm.id}] Missing <StepSection step={${step}}> in lesson.mdx`);
        }
        if (match.index < lastPos) {
          throw new Error(`[${fm.id}] <StepSection step={${step}}> is out of order in lesson.mdx`);
        }
        lastPos = match.index;
      }
    } else {
      draft++;
    }
  }

  checkCycles(lessons);
  return { total: lessons.length, ready, draft };
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("courses-validate.ts")) {
  const res = validateAllCourses();
  console.log(`[content:validate] OK — ${res.total} lessons (${res.ready} ready, ${res.draft} draft), 0 cycles.`);
}
