import React from "react";
import {
  getAllKbResources,
  getKbMeta,
  getKbSearchIndexJson,
} from "@/lib/kb-data";
import { ExploreHubClient } from "@/components/kb/ExploreHubClient";

export const dynamic = "force-static";

export default function ExplorePage() {
  const items = getAllKbResources();
  const meta = getKbMeta();
  const searchIndexJson = getKbSearchIndexJson();

  return (
    <ExploreHubClient
      items={items}
      meta={meta}
      searchIndexJson={searchIndexJson}
    />
  );
}
