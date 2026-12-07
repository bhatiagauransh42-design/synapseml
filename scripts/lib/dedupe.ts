import type { ResourceItem } from "../../src/lib/kb-schema.ts";

const TRACKING_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "ref",
  "s",
]);

/** Canonicalize URLs for deduplication. */
export function normalizeUrl(rawUrl: string): string {
  if (rawUrl.startsWith("/")) {
    return rawUrl.replace(/\/+$/, "").toLowerCase();
  }
  try {
    const u = new URL(rawUrl);
    u.protocol = "https:";
    u.hostname = u.hostname.replace(/^www\./, "").toLowerCase();
    for (const key of [...u.searchParams.keys()]) {
      if (TRACKING_PARAMS.has(key.toLowerCase())) {
        u.searchParams.delete(key);
      }
    }
    let cleanPath = u.pathname.replace(/\/+$/, "").replace(/\.git$/i, "");
    if (u.hostname === "arxiv.org" && cleanPath.startsWith("/pdf/")) {
      cleanPath = cleanPath.replace("/pdf/", "/abs/").replace(/\.pdf$/i, "");
    }
    const qs = u.searchParams.toString();
    return `${u.protocol}//${u.hostname}${cleanPath}${qs ? `?${qs}` : ""}`;
  } catch {
    return rawUrl.trim().toLowerCase().replace(/\/+$/, "");
  }
}

function charBigrams(s: string): Set<string> {
  const clean = s
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const grams = new Set<string>();
  for (let i = 0; i < clean.length - 1; i++) {
    grams.add(clean.slice(i, i + 2));
  }
  return grams;
}

/** Sorensen-Dice bigram similarity on normalized titles. */
export function titleSimilarity(a: string, b: string): number {
  if (a.trim().toLowerCase() === b.trim().toLowerCase()) return 1.0;
  const ga = charBigrams(a);
  const gb = charBigrams(b);
  if (ga.size === 0 || gb.size === 0) return 0;
  let inter = 0;
  for (const g of ga) {
    if (gb.has(g)) inter++;
  }
  return (2 * inter) / (ga.size + gb.size);
}

/** Drop repos with no commits in 2+ years unless explicitly marked classic. */
export function isStaleUnmaintainedRepo(
  item: Pick<ResourceItem, "type" | "last_updated" | "is_classic">,
  nowMs = Date.now()
): boolean {
  if (item.type !== "repo" || item.is_classic) return false;
  const ts = Date.parse(item.last_updated);
  if (Number.isNaN(ts)) return false;
  const twoYearsMs = 730 * 24 * 60 * 60 * 1000;
  return nowMs - ts > twoYearsMs;
}

export interface DedupeResult {
  items: ResourceItem[];
  duplicatesMerged: number;
  staleReposDropped: number;
}

/** Deduplicate by normalized URL and fuzzy title similarity, keeping higher quality_score. */
export function deduplicateResources(
  rawItems: ResourceItem[],
  nowMs = Date.now()
): DedupeResult {
  const byUrl = new Map<string, ResourceItem>();
  let duplicatesMerged = 0;
  let staleReposDropped = 0;

  for (const item of rawItems) {
    if (isStaleUnmaintainedRepo(item, nowMs)) {
      staleReposDropped++;
      continue;
    }

    const key = normalizeUrl(item.url);
    const existing = byUrl.get(key);
    if (existing) {
      duplicatesMerged++;
      if (item.quality_score > existing.quality_score) {
        byUrl.set(key, item);
      }
      continue;
    }

    // Check fuzzy title match against same type to avoid cross-source clones
    let fuzzyMatchKey: string | null = null;
    for (const [k, prev] of byUrl.entries()) {
      if (prev.type === item.type && titleSimilarity(prev.title, item.title) >= 0.9) {
        fuzzyMatchKey = k;
        break;
      }
    }

    if (fuzzyMatchKey) {
      duplicatesMerged++;
      const prev = byUrl.get(fuzzyMatchKey)!;
      if (item.quality_score > prev.quality_score) {
        byUrl.delete(fuzzyMatchKey);
        byUrl.set(key, item);
      }
      continue;
    }

    byUrl.set(key, item);
  }

  return {
    items: [...byUrl.values()].sort((a, b) => b.quality_score - a.quality_score),
    duplicatesMerged,
    staleReposDropped,
  };
}
