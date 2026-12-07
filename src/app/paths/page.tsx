import React from "react";
import { getAllKbResources, getKbPaths } from "@/lib/kb-data";
import { LearningPathsClient } from "@/components/kb/LearningPathsClient";

export const dynamic = "force-static";

export default function LearningPathsPage() {
  const paths = getKbPaths();
  const all = getAllKbResources();
  const resourcesById: Record<string, (typeof all)[number]> = {};
  for (const r of all) {
    resourcesById[r.id] = r;
  }

  return <LearningPathsClient paths={paths} resourcesById={resourcesById} />;
}
