import { TWELVE_SCHOOLS } from "./schools-meta";
import { SCHOOL_CHAPTERS_PART1 } from "./chapters-part1";
import { SCHOOL_CHAPTERS_PART2 } from "./chapters-part2";
import { DEEP_SCHOOL_CHAPTERS } from "./chapters-deep";
import { makePlannedChapter } from "./chapter-builder";
import type { LevelId, SchoolChapter, SchoolDefinition, SchoolId } from "./schema";

const READY_CHAPTERS = [
  ...SCHOOL_CHAPTERS_PART1,
  ...SCHOOL_CHAPTERS_PART2,
  ...DEEP_SCHOOL_CHAPTERS,
];

const PLANNED_UPPER_CHAPTERS: SchoolChapter[] = TWELVE_SCHOOLS.flatMap((s) =>
  (["L2", "L3", "L4"] as LevelId[])
    .filter((lvl) => !READY_CHAPTERS.some((r) => r.school === s.id && r.level === lvl))
    .map((lvl, idx) => {
      const plan = s.levels.find((l) => l.level === lvl)!;
      return makePlannedChapter(
        s.id,
        lvl,
        idx + 2,
        `${s.id}-${lvl.toLowerCase()}-track`,
        `${plan.level}: ${plan.title}`,
        plan.focus,
        [`${s.id}-l1`]
      );
    })
);

export const ALL_SCHOOL_CHAPTERS: readonly SchoolChapter[] = [
  ...READY_CHAPTERS,
  ...PLANNED_UPPER_CHAPTERS,
];

export function getSchoolById(id: string): SchoolDefinition | undefined {
  return TWELVE_SCHOOLS.find((s) => s.id === id);
}

export function getChaptersForSchool(schoolId: SchoolId): SchoolChapter[] {
  return ALL_SCHOOL_CHAPTERS.filter((c) => c.school === schoolId).sort((a, b) => a.order - b.order);
}

export function getChapterBySlug(schoolId: string, slug: string): SchoolChapter | undefined {
  return ALL_SCHOOL_CHAPTERS.find((c) => c.school === schoolId && c.slug === slug);
}
