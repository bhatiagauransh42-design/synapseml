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

export interface StationHubItem {
  id: string;
  type: ResourceItem["type"];
  title: string;
  source: string;
  difficulty: ResourceItem["difficulty"];
  url: string;
  summary: string;
  estimated_time: string;
  license: string;
}

export interface StationHubBundle {
  moduleId: ModuleId;
  totalCount: number;
  byType: Record<string, number>;
  items: StationHubItem[];
}

const HUB_TYPE_ORDER: ResourceItem["type"][] = [
  "note",
  "course",
  "cheatsheet",
  "project",
  "repo",
  "paper",
  "kaggle",
  "roadmap",
  "interview_qa",
  "dataset",
  "model",
  "video",
];

export function getStationHubBundle(
  moduleId: ModuleId,
  perTypeLimit = 5
): StationHubBundle {
  const all = getAllKbResources().filter((r) => r.modules.includes(moduleId));
  const byType: Record<string, number> = {};
  const grouped = new Map<string, ResourceItem[]>();

  for (const item of all) {
    byType[item.type] = (byType[item.type] ?? 0) + 1;
    const arr = grouped.get(item.type) ?? [];
    arr.push(item);
    grouped.set(item.type, arr);
  }

  const picked: StationHubItem[] = [];
  for (const t of HUB_TYPE_ORDER) {
    const arr = grouped.get(t) ?? [];
    for (const item of arr.slice(0, perTypeLimit)) {
      picked.push({
        id: item.id,
        type: item.type,
        title: item.title,
        source: item.source,
        difficulty: item.difficulty,
        url: item.url,
        summary: item.summary,
        estimated_time: item.estimated_time,
        license: item.license,
      });
    }
  }

  return {
    moduleId,
    totalCount: all.length,
    byType,
    items: picked,
  };
}

export function getAllModuleHubCounts(): {
  totalItems: number;
  byModule: Record<string, number>;
} {
  const meta = getKbMeta();
  return {
    totalItems: meta.total_items,
    byModule: meta.by_module,
  };
}

const ALL_MODULES: ModuleId[] = [
  "python-libraries",
  "mathematics",
  "core-ml",
  "deep-learning",
  "agentic-ai",
  "ml-system-design",
];

export function getOverviewStationBundles(
  perTypeLimit = 3
): Record<string, StationHubBundle> {
  const result: Record<string, StationHubBundle> = {};
  for (const m of ALL_MODULES) {
    result[m] = getStationHubBundle(m, perTypeLimit);
  }
  return result;
}
