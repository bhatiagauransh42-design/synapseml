import React from "react";
import { TempleTourViewer } from "@/components/temple-tour/TempleTourViewer";
import {
  getAllModuleHubCounts,
  getOverviewStationBundles,
} from "@/lib/kb-data";
import { getAllReadyLessons } from "@/lib/courses/loader";
import { CourseTempleBridge } from "@/components/courses/CourseTempleBridge";

export default function TemplePage() {
  const { totalItems, byModule } = getAllModuleHubCounts();
  const overviewBundles = getOverviewStationBundles(3);
  const readyLessons = getAllReadyLessons().map((l) => ({
    id: l.frontmatter.id,
    course: l.frontmatter.course,
    module: l.frontmatter.module,
    title: l.frontmatter.title,
    difficulty: l.frontmatter.difficulty,
    href: l.href,
  }));

  return (
    <div className="relative w-full h-full">
      <TempleTourViewer
        stationId="overview"
        totalHubCount={totalItems}
        allModuleCounts={byModule}
        overviewBundles={overviewBundles}
      />
      <CourseTempleBridge lessons={readyLessons} />
    </div>
  );
}
