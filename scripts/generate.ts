import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import MiniSearch from "minisearch";
import {
  KnowledgeMetaSchema,
  ResourceItemSchema,
  type ModuleId,
  type ResourceItem,
} from "../src/lib/kb-schema.ts";
import { deduplicateResources } from "./lib/dedupe.ts";
import { computeQualityScore, inferDifficulty, mapToModules } from "./lib/scoring.ts";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "scripts", "raw");
const NOTES_DIR = path.join(ROOT, "content", "notes");
const DATA_DIR = path.join(ROOT, "data");
const REPORTS_DIR = path.join(ROOT, "scripts", "reports");

async function checkUrlAlive(url: string): Promise<boolean> {
  if (url.startsWith("/")) return true;
  try {
    const resp = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(5000),
      headers: { "User-Agent": "SynapseML-LinkCheck/1.0" },
    });
    if (resp.status === 404 || resp.status === 410) return false;
    return true;
  } catch {
    return true; // Network flake shouldn't drop verified API URLs aggressively
  }
}

function loadMdxNotesFromDir(dir: string, sourceLabel: string): ResourceItem[] {
  if (!fs.existsSync(dir)) return [];
  const items: ResourceItem[] = [];
  const walk = (d: string) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith(".mdx")) {
        const raw = fs.readFileSync(full, "utf8");
        const { data } = matter(raw);
        const slug = entry.name.replace(/\.mdx$/, "");
        const rel = path.relative(dir, full).replace(/\\/g, "/");
        const category = rel.includes("/") ? rel.split("/")[0] : String(data.category ?? "core-ml");
        const title = String(data.title ?? slug.replace(/-/g, " "));
        const summary = String(data.crispSummary ?? data.summary ?? `${title} — original study note covering intuition, mathematics, code, and practice questions.`).slice(0, 880);
        const rawModules = Array.isArray(data.modules)
          ? (data.modules as ModuleId[])
          : mapToModules(`${category} ${title} ${summary}`, [
              (["python-libraries", "mathematics", "core-ml", "deep-learning", "agentic-ai", "ml-system-design"].includes(category)
                ? category
                : "core-ml") as ModuleId,
            ]);
        const topics = Array.isArray(data.topics)
          ? data.topics.map(String)
          : [String(data.topicGroup ?? category)];
        const difficulty = (["beginner", "intermediate", "advanced"].includes(String(data.difficulty))
          ? String(data.difficulty)
          : inferDifficulty(`${title} ${summary}`)) as ResourceItem["difficulty"];
        const url =
          sourceLabel === "Core Curriculum MDX"
            ? `/topics/${category}/${slug}`
            : `/resources/note-${slug}`;

        items.push({
          id: `note-${slug}`,
          type: "note",
          title,
          url,
          source: sourceLabel,
          topics,
          modules: rawModules,
          difficulty,
          tags: Array.isArray(data.tags) ? data.tags.map(String) : ["note", "mdx", ...rawModules],
          summary,
          why_it_matters: String(
            data.why_it_matters ??
              `Original study note with intuition, formal math, executable code, common mistakes, and 5 self-test questions.`
          ),
          prerequisites: Array.isArray(data.prerequisites) ? data.prerequisites.map(String) : [],
          estimated_time: String(data.estimated_time ?? data.readingTime ?? "20 min"),
          stars: 1000,
          last_updated: String(data.last_updated ?? new Date().toISOString().slice(0, 10)),
          license: "MIT",
          quality_score: computeQualityScore({
            isOfficialOrNote: true,
            hasSummary: true,
            license: "MIT",
            lastUpdated: new Date().toISOString(),
          }),
          added_at: new Date().toISOString(),
          language: "English / Python",
          note_slug: slug,
          uncertainty_flag: data.uncertainty_flag ? String(data.uncertainty_flag) : undefined,
        });
      }
    }
  };
  walk(dir);
  return items;
}

export async function buildDatabase({ checkLinks = false }: { checkLinks?: boolean } = {}) {
  const candidates: ResourceItem[] = [];
  let validationFailures = 0;

  // 1. Read raw fetched JSON caches
  if (fs.existsSync(RAW_DIR)) {
    for (const file of fs.readdirSync(RAW_DIR)) {
      if (!file.endsWith(".json") || file.endsWith(".paths.json")) continue;
      const arr = JSON.parse(fs.readFileSync(path.join(RAW_DIR, file), "utf8")) as unknown[];
      for (const rawItem of arr) {
        if (rawItem && typeof rawItem === "object" && "id" in rawItem) {
          (rawItem as { id: string }).id = String((rawItem as { id: string }).id).replace(/[^a-zA-Z0-9._-]+/g, "-");
        }
        const res = ResourceItemSchema.safeParse(rawItem);
        if (res.success) {
          candidates.push(res.data);
        } else {
          validationFailures++;
        }
      }
    }
  }

  // 2. Scan /content/notes/*.mdx + core curriculum src/content/*/*.mdx
  const noteItems = [
    ...loadMdxNotesFromDir(NOTES_DIR, "SynapseML Original Notes"),
    ...loadMdxNotesFromDir(path.join(ROOT, "src", "content"), "Core Curriculum MDX"),
  ];
  for (const n of noteItems) {
    const res = ResourceItemSchema.safeParse(n);
    if (res.success) candidates.push(res.data);
    else validationFailures++;
  }

  // 3. Deduplicate & drop stale (>2yr non-classic) repos
  const deduped = deduplicateResources(candidates);
  let items = deduped.items;

  // 4. Optional live link check on sample/all external URLs
  let deadLinksDropped = 0;
  if (checkLinks) {
    const alive: ResourceItem[] = [];
    for (const item of items) {
      const ok = await checkUrlAlive(item.url);
      if (ok) alive.push(item);
      else deadLinksDropped++;
    }
    items = alive;
  }

  // 5. Build Learning Paths aligned with the 6 modules + specialized tracks
  const paths = [
    {
      id: "path-foundations-python-math",
      title: "Stage 1–2: Scientific Python, Data Structures & ML Math",
      module: "python-libraries" as ModuleId,
      difficulty: "beginner",
      description:
        "Master Python internals, DSA for ML, vectorized NumPy/Pandas/SciPy pipelines, Linear Algebra, Multivariable Calculus, Probability & Convex Optimization.",
      itemIds: items
        .filter((i) => i.modules.includes("python-libraries") || i.modules.includes("mathematics"))
        .slice(0, 18)
        .map((i) => i.id),
    },
    {
      id: "path-classical-kaggle",
      title: "Stage 3: Classical ML, Feature Engineering & Kaggle Mastery",
      module: "core-ml" as ModuleId,
      difficulty: "intermediate",
      description:
        "Supervised/unsupervised algorithms, gradient boosted trees (XGBoost/LightGBM/CatBoost), leak-free cross-validation, and time series.",
      itemIds: items
        .filter((i) => i.modules.includes("core-ml") || i.type === "kaggle")
        .slice(0, 18)
        .map((i) => i.id),
    },
    {
      id: "path-deep-learning-llm",
      title: "Stage 4: Deep Learning, Transformers, Fine-Tuning & Diffusion",
      module: "deep-learning" as ModuleId,
      difficulty: "intermediate",
      description:
        "Neural networks from scratch, CNNs, GNNs, RL, Transformers, RoPE, FlashAttention, LoRA/QLoRA fine-tuning, and Computer Vision / Speech.",
      itemIds: items
        .filter((i) => i.modules.includes("deep-learning"))
        .slice(0, 18)
        .map((i) => i.id),
    },
    {
      id: "path-agentic-ai-mcp",
      title: "Stage 5: Agentic AI, RAG, MCP & Multi-Agent Orchestration",
      module: "agentic-ai" as ModuleId,
      difficulty: "intermediate",
      description:
        "Build reliable ReAct loops, function calling, Model Context Protocol (MCP) servers, LangGraph, CrewAI, AutoGen, Google ADK, and agent evals.",
      itemIds: items
        .filter((i) => i.modules.includes("agentic-ai"))
        .slice(0, 18)
        .map((i) => i.id),
    },
    {
      id: "path-mlops-sysdesign-interview",
      title: "Stage 6: Production MLOps, Physics-ML & System Design Interviews",
      module: "ml-system-design" as ModuleId,
      difficulty: "advanced",
      description:
        "Docker, MLflow, W&B, DVC, vLLM serving, drift monitoring, HEP scikit-hep/uproot pipelines, and end-to-end interview case studies.",
      itemIds: items
        .filter((i) => i.modules.includes("ml-system-design") || i.type === "interview_qa")
        .slice(0, 18)
        .map((i) => i.id),
    },
  ];

  // Append career learning paths from AI Engineering from Scratch (MIT)
  const aefsPathsFile = path.join(RAW_DIR, "ai_engineering_paths.paths.json");
  if (fs.existsSync(aefsPathsFile)) {
    const careerPaths = JSON.parse(fs.readFileSync(aefsPathsFile, "utf8")) as Array<{
      id: string;
      title: string;
      summary: string;
      module: ModuleId;
      difficulty: string;
      keywords: string[];
    }>;
    for (const cp of careerPaths) {
      const kws = cp.keywords.map((k) => k.toLowerCase());
      const matchedIds = items
        .filter((item) => {
          if (!item.modules.includes(cp.module)) return false;
          const hay = `${item.title} ${item.summary} ${item.topics.join(" ")}`.toLowerCase();
          return kws.some((k) => k.length > 2 && hay.includes(k));
        })
        .slice(0, 15)
        .map((i) => i.id);
      if (matchedIds.length >= 3) {
        paths.push({
          id: cp.id,
          title: cp.title,
          module: cp.module,
          difficulty: cp.difficulty,
          description: cp.summary,
          itemIds: matchedIds,
        });
      }
    }
  }

  // 6. Compute summary stats & write /data/*.json + MiniSearch static index
  const byType: Record<string, number> = {};
  const byModule: Record<string, number> = {};
  const byDifficulty: Record<string, number> = {};

  for (const item of items) {
    byType[item.type] = (byType[item.type] ?? 0) + 1;
    byDifficulty[item.difficulty] = (byDifficulty[item.difficulty] ?? 0) + 1;
    for (const m of item.modules) {
      byModule[m] = (byModule[m] ?? 0) + 1;
    }
  }

  const meta = KnowledgeMetaSchema.parse({
    last_updated: new Date().toISOString(),
    total_items: items.length,
    by_type: byType,
    by_module: byModule,
    by_difficulty: byDifficulty,
    dead_links_dropped: deadLinksDropped,
    stale_repos_dropped: deduped.staleReposDropped,
    duplicates_merged: deduped.duplicatesMerged,
  });

  const mini = new MiniSearch({
    fields: ["title", "summary", "topicsText", "tagsText", "source"],
    storeFields: ["id"],
    searchOptions: { boost: { title: 3, topicsText: 2, summary: 1 }, fuzzy: 0.2, prefix: true },
  });
  mini.addAll(
    items.map((i) => ({
      id: i.id,
      title: i.title,
      summary: i.summary,
      topicsText: i.topics.join(" "),
      tagsText: i.tags.join(" "),
      source: i.source,
    }))
  );

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(path.join(DATA_DIR, "resources.json"), JSON.stringify(items), "utf8");
  fs.writeFileSync(
    path.join(DATA_DIR, "notes.json"),
    JSON.stringify(items.filter((i) => i.type === "note")),
    "utf8"
  );
  fs.writeFileSync(path.join(DATA_DIR, "paths.json"), JSON.stringify(paths, null, 2), "utf8");
  fs.writeFileSync(path.join(DATA_DIR, "meta.json"), JSON.stringify(meta, null, 2), "utf8");
  fs.writeFileSync(path.join(DATA_DIR, "search-index.json"), JSON.stringify(mini.toJSON()), "utf8");

  // Lightweight static quick-search index for lazy "/" overlay inside the Temple
  const quickDir = path.join(ROOT, "public", "kb");
  fs.mkdirSync(quickDir, { recursive: true });
  fs.writeFileSync(
    path.join(quickDir, "quick-index.json"),
    JSON.stringify(
      items.map((i) => ({
        id: i.id,
        type: i.type,
        title: i.title,
        source: i.source,
        modules: i.modules,
        difficulty: i.difficulty,
        summary: i.summary.slice(0, 160),
        url: i.url,
      }))
    ),
    "utf8"
  );

  // 7. Coverage report
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const topicCounts = new Map<string, number>();
  for (const item of items) {
    for (const t of item.topics) {
      topicCounts.set(t, (topicCounts.get(t) ?? 0) + 1);
    }
  }
  const topTopics = [...topicCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30);

  const report = [
    `# SynapseML Knowledge Base Coverage Report`,
    ``,
    `- **Last Updated**: ${meta.last_updated}`,
    `- **Total Validated Items**: ${meta.total_items}`,
    `- **Duplicates Merged**: ${meta.duplicates_merged}`,
    `- **Stale (>2yr Non-Classic) Repos Dropped**: ${meta.stale_repos_dropped}`,
    `- **Dead Links Dropped**: ${meta.dead_links_dropped}`,
    `- **Schema Rejections**: ${validationFailures}`,
    ``,
    `## Counts by Type`,
    ...Object.entries(byType).map(([k, v]) => `- \`${k}\`: **${v}**`),
    ``,
    `## Counts by Module`,
    ...Object.entries(byModule).map(([k, v]) => `- \`${k}\`: **${v}**`),
    ``,
    `## Counts by Difficulty`,
    ...Object.entries(byDifficulty).map(([k, v]) => `- \`${k}\`: **${v}**`),
    ``,
    `## Top Topics Covered`,
    ...topTopics.map(([k, v]) => `- ${k}: ${v}`),
    ``,
    `## Thin Coverage / Optional Key Gaps`,
    !process.env.GITHUB_TOKEN
      ? `- **GitHub Repos (<500 full pull if unauthenticated)**: Set \`GITHUB_TOKEN\` in \`.env\` for full 5,000 req/hr 500+ repo expansion.`
      : `- **GitHub**: Authenticated pull active.`,
    !process.env.KAGGLE_USERNAME || !process.env.KAGGLE_KEY
      ? `- **Kaggle API**: Set \`KAGGLE_USERNAME\` & \`KAGGLE_KEY\` in \`.env\` to ingest 300+ Kaggle datasets, notebooks, and competitions via the official Kaggle API.`
      : `- **Kaggle**: Official Kaggle API pull active.`,
    !process.env.YOUTUBE_API_KEY
      ? `- **YouTube Data API v3**: Set \`YOUTUBE_API_KEY\` in \`.env\` to ingest full playlist metadata from YouTube Data API v3.`
      : `- **YouTube**: YouTube Data API v3 pull active.`,
  ].join("\n");

  fs.writeFileSync(path.join(REPORTS_DIR, "coverage-report.md"), report, "utf8");
  return meta;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}`) {
  const checkLinks = process.argv.includes("--check-links");
  buildDatabase({ checkLinks }).then((meta) => {
    console.log(`[generate] Built /data/*.json (${meta.total_items} items) + search-index.json + coverage-report.md`);
  });
}
