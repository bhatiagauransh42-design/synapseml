import React from "react";
import { TempleTourViewer } from "@/components/temple-tour/TempleTourViewer";
import {
  getAllModuleHubCounts,
  getOverviewStationBundles,
} from "@/lib/kb-data";

export default function HomePage() {
  const { totalItems, byModule } = getAllModuleHubCounts();
  const overviewBundles = getOverviewStationBundles(3);

  return (
    <TempleTourViewer
      stationId="overview"
      totalHubCount={totalItems}
      allModuleCounts={byModule}
      overviewBundles={overviewBundles}
    />
  );
}
