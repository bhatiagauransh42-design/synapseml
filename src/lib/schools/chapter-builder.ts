import type { Chapter18Content, SchoolChapter, SchoolId, LevelId } from "./schema";

export function makePlannedChapter(
  school: SchoolId,
  level: LevelId,
  order: number,
  slug: string,
  title: string,
  subtitle: string,
  prerequisites: string[] = []
): SchoolChapter {
  return {
    slug,
    school,
    level,
    order,
    title,
    subtitle,
    estimatedMinutes: 35,
    prerequisites,
    status: "planned",
  };
}

export function makeReadyChapter(
  school: SchoolId,
  level: LevelId,
  order: number,
  slug: string,
  title: string,
  subtitle: string,
  estimatedMinutes: number,
  prerequisites: string[],
  content: Chapter18Content
): SchoolChapter {
  return {
    slug,
    school,
    level,
    order,
    title,
    subtitle,
    estimatedMinutes,
    prerequisites,
    status: "ready",
    content,
  };
}
