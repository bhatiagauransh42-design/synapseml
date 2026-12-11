import fs from "node:fs";
import path from "node:path";
import MiniSearch from "minisearch";
import { discoverCourseLessons } from "./courses-validate.ts";
import type { CourseId } from "../src/lib/courses/schema.ts";

interface RawResource {
  id: string;
  type: string;
  title: string;
  url: string;
  source: string;
  topics?: string[];
  modules?: string[];
  difficulty?: string;
  summary?: string;
  license?: string;
  quality_score?: number;
}

export interface SearchDoc {
  id: string;
  kind: "lesson" | "resource";
  course: CourseId;
  module: string;
  lessonSlug: string;
  title: string;
  aliases: string;
  tags: string;
  keywords: string;
  headings: string;
  href: string;
  stepAnchor?: string;
}

function canonicalUrl(u: string): string {
  return u.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/+$/, "");
}

function titleTokens(t: string): Set<string> {
  return new Set(t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 2));
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

function classifyToCourse(item: RawResource): { course: CourseId; module: string } {
  const text = `${item.title} ${(item.topics ?? []).join(" ")} ${(item.modules ?? []).join(" ")} ${item.summary ?? ""}`.toLowerCase();
  if (/black-scholes|option|stochastic|markowitz|sharpe|var\b|value at risk|order book|microstructure|backtest|walk-forward|quant|trading|cointegration|time series|arima|garch/.test(text)) {
    return { course: "quant", module: /option|black-scholes|greek/.test(text) ? "04-options-pricing" : /backtest|microstructure|portfolio/.test(text) ? "06-portfolio-backtest" : "02-quant-stats" };
  }
  if (/cses|competitive programming|segment tree|fenwick|binary indexed|dijkstra|bellman|floyd|knapsack|dynamic programming|topological|two pointers|sliding window|binary search|trie|union-find|disjoint set|lca|c\+\+/.test(text)) {
    return { course: "cp", module: /graph|bfs|dfs|dijkstra|tree/.test(text) ? "04-graphs-trees" : /dp|knapsack/.test(text) ? "03-dynamic-programming" : "02-sorting-searching" };
  }
  if (/python|numpy|pandas|matplotlib|variable|control flow|oop|dataclass/.test(text) && !/transformer|llm|pytorch|neural/.test(text)) {
    return { course: "ml", module: "00-foundations" };
  }
  if (/transformer|llm|attention|rag|agent|mcp|lora|diffusion|mlops|quantization/.test(text)) {
    return { course: "ml", module: "07-transformers-llms-mlops" };
  }
  return { course: "ml", module: "04-core-ml" };
}

export function buildCourseIndex() {
  const lessons = discoverCourseLessons();
  const outDir = path.join(process.cwd(), "data", "courses");
  fs.mkdirSync(outDir, { recursive: true });

  // Topological sort of lessons
  const byId = new Map(lessons.map((l) => [l.frontmatter.id, l]));
  const visited = new Set<string>();
  const orderedLessons: typeof lessons = [];
  const visit = (id: string) => {
    if (visited.has(id)) return;
    visited.add(id);
    const l = byId.get(id);
    if (!l) return;
    for (const pre of l.frontmatter.prerequisites) visit(pre);
    orderedLessons.push(l);
  };
  for (const l of [...lessons].sort((a, b) => a.frontmatter.order - b.frontmatter.order)) {
    visit(l.frontmatter.id);
  }

  // Classify & dedupe resources from data/resources.json
  const resourcesPath = path.join(process.cwd(), "data", "resources.json");
  const rawResources: RawResource[] = fs.existsSync(resourcesPath)
    ? JSON.parse(fs.readFileSync(resourcesPath, "utf8"))
    : [];

  const seenUrls = new Set<string>();
  const seenTitles: Set<string>[] = [];
  let duplicatesMerged = 0;
  const mappedResources: Array<RawResource & { course: CourseId; courseModule: string }> = [];

  for (const r of rawResources) {
    const cu = canonicalUrl(r.url || r.id);
    if (seenUrls.has(cu)) {
      duplicatesMerged++;
      continue;
    }
    const toks = titleTokens(r.title);
    let dupTitle = false;
    for (const prev of seenTitles.slice(-150)) {
      if (jaccard(toks, prev) >= 0.88) {
        dupTitle = true;
        break;
      }
    }
    if (dupTitle) {
      duplicatesMerged++;
      continue;
    }
    seenUrls.add(cu);
    seenTitles.push(toks);
    const { course, module } = classifyToCourse(r);
    mappedResources.push({ ...r, course, courseModule: module });
  }

  // Build Search Docs (lessons + top mapped resources)
  const docs: SearchDoc[] = [];
  for (const l of orderedLessons) {
    const fm = l.frontmatter;
    const lessonSlug = path.basename(l.dir);
    const headings = Array.from(l.body.matchAll(/<StepSection\s+step=\{(\d+)\}\s+title="([^"]+)"/g)).map(
      (m) => `Step ${m[1]}: ${m[2]}`
    );
    docs.push({
      id: fm.id,
      kind: "lesson",
      course: fm.course,
      module: fm.module,
      lessonSlug,
      title: fm.title,
      aliases: fm.aliases.join(" "),
      tags: fm.tags.join(" "),
      keywords: fm.keywords.join(" "),
      headings: headings.join(" | "),
      href: `/course/${fm.course}/${fm.module}/${lessonSlug}`,
    });
  }

  for (const r of mappedResources) {
    docs.push({
      id: `res:${r.id}`,
      kind: "resource",
      course: r.course,
      module: r.courseModule,
      lessonSlug: r.id,
      title: r.title,
      aliases: "",
      tags: (r.topics ?? []).join(" "),
      keywords: r.source,
      headings: r.summary ?? "",
      href: `/resources/${encodeURIComponent(r.id)}`,
    });
  }

  const mini = new MiniSearch<SearchDoc>({
    fields: ["title", "aliases", "tags", "keywords", "headings"],
    storeFields: ["id", "kind", "course", "module", "lessonSlug", "title", "headings", "href"],
  });
  mini.addAll(docs);

  const catalog = {
    generatedAt: new Date().toISOString(),
    lessons: orderedLessons.map((l) => ({
      ...l.frontmatter,
      lessonSlug: path.basename(l.dir),
      href: `/course/${l.frontmatter.course}/${l.frontmatter.module}/${path.basename(l.dir)}`,
    })),
    stats: {
      totalLessons: orderedLessons.length,
      readyLessons: orderedLessons.filter((l) => l.frontmatter.status === "ready").length,
      mappedResources: mappedResources.length,
      duplicatesMerged,
      byCourse: {
        ml: mappedResources.filter((r) => r.course === "ml").length,
        quant: mappedResources.filter((r) => r.course === "quant").length,
        cp: mappedResources.filter((r) => r.course === "cp").length,
      },
    },
  };

  fs.writeFileSync(path.join(outDir, "catalog.json"), JSON.stringify(catalog, null, 2), "utf8");
  const idxJson = JSON.stringify(mini.toJSON());
  fs.writeFileSync(path.join(outDir, "search-index.json"), idxJson, "utf8");
  const pubDir = path.join(process.cwd(), "public", "courses");
  fs.mkdirSync(pubDir, { recursive: true });
  fs.writeFileSync(path.join(pubDir, "search-index.json"), idxJson, "utf8");
  return catalog.stats;
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("courses-index.ts")) {
  const stats = buildCourseIndex();
  console.log("[content:index] Built catalog & MiniSearch index:", JSON.stringify(stats));
}
