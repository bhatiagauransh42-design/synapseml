import fs from "node:fs";
import path from "node:path";
import type { KnowledgeMeta, ModuleId, ResourceItem } from "./kb-schema";

export interface LearningPathItem {
  id: string;
  title: string;
  module: ModuleId;
  difficulty: string;
  description: string;
  itemIds: string[];
}

const DATA_DIR = path.join(process.cwd(), "data");

export function getAllKbResources(): ResourceItem[] {
  const p = path.join(DATA_DIR, "resources.json");
  if (!fs.existsSync(p)) return [];
  return JSON.parse(fs.readFileSync(p, "utf8")) as ResourceItem[];
}

export function getKbMeta(): KnowledgeMeta {
  const p = path.join(DATA_DIR, "meta.json");
  if (!fs.existsSync(p)) {
    return {
      last_updated: new Date().toISOString(),
      total_items: 0,
      by_type: {},
      by_module: {},
      by_difficulty: {},
      dead_links_dropped: 0,
      stale_repos_dropped: 0,
      duplicates_merged: 0,
    };
  }
  return JSON.parse(fs.readFileSync(p, "utf8")) as KnowledgeMeta;
}

export function getKbPaths(): LearningPathItem[] {
  const p = path.join(DATA_DIR, "paths.json");
  if (!fs.existsSync(p)) return [];
  return JSON.parse(fs.readFileSync(p, "utf8")) as LearningPathItem[];
}

export function getKbResourceById(id: string): ResourceItem | undefined {
  const all = getAllKbResources();
  return all.find((r) => r.id === id);
}

export function getKbSearchIndexJson(): string {
  const p = path.join(DATA_DIR, "search-index.json");
  if (!fs.existsSync(p)) return "";
  return fs.readFileSync(p, "utf8");
}

export function getRecommendedResourcesForModule(
  moduleId: string,
  limit = 6
): ResourceItem[] {
  const all = getAllKbResources();
  return all
    .filter((r) => r.modules.includes(moduleId as ModuleId))
    .slice(0, limit);
}
