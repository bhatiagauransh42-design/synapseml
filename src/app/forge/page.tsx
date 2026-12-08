import React from "react";
import { getKatanaModulesData } from "@/lib/kb-data";
import { KatanaForgeClient } from "@/components/forge/KatanaForgeClient";

export const dynamic = "force-static";

export default function ForgePage() {
  const notesByModule = getKatanaModulesData();
  return <KatanaForgeClient notesByModule={notesByModule} />;
}
