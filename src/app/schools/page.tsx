import React from "react";
import { TWELVE_SCHOOLS } from "@/lib/schools/schools-meta";
import { ALL_SCHOOL_CHAPTERS } from "@/lib/schools/catalog";
import { SchoolsHubClient } from "@/components/schools/SchoolsHubClient";

export const dynamic = "force-static";

export default function SchoolsPage() {
  return <SchoolsHubClient schools={TWELVE_SCHOOLS} chapters={ALL_SCHOOL_CHAPTERS} />;
}
