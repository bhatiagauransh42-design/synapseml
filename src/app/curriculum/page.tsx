import React from "react";
import { getAllConcepts } from "@/data/concepts";
import { CurriculumMapClient } from "@/components/concepts/CurriculumMapClient";

export const dynamic = "force-static";

export default function CurriculumPage() {
  const liveSlugs = getAllConcepts().map((c) => c.slug);
  return <CurriculumMapClient liveSlugs={liveSlugs} />;
}
