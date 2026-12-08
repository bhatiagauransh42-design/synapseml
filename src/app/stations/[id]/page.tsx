import React from "react";
import { notFound } from "next/navigation";
import { TEMPLE_STATIONS, getStationById } from "@/data/templeStations";
import { TempleTourViewer } from "@/components/temple-tour/TempleTourViewer";
import {
  getAllModuleHubCounts,
  getStationHubBundle,
} from "@/lib/kb-data";
import type { ModuleId } from "@/lib/kb-schema";

export function generateStaticParams() {
  return TEMPLE_STATIONS.map((s) => ({ id: s.id }));
}

export default async function StationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const station = getStationById(id);
  if (!station) {
    notFound();
  }

  const { totalItems, byModule } = getAllModuleHubCounts();
  const hubBundle = getStationHubBundle(station.categorySlug as ModuleId, 6);

  return (
    <TempleTourViewer
      stationId={station.id}
      totalHubCount={totalItems}
      allModuleCounts={byModule}
      hubBundle={hubBundle}
    />
  );
}
