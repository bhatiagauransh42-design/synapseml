import React from "react";
import { notFound } from "next/navigation";
import { TEMPLE_STATIONS, getStationById } from "@/data/templeStations";
import { TempleTourViewer } from "@/components/temple-tour/TempleTourViewer";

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

  return <TempleTourViewer stationId={station.id} />;
}
