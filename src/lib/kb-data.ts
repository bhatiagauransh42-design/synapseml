import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { CURRICULUM } from "@/data/curriculum";
import type { KnowledgeMeta, ModuleId, ResourceItem } from "./kb-schema";
import type { KatanaModuleId, KatanaNoteSummary, KatanaPart } from "./katana";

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

export type LessonGroupCategory =
  | "Learn"
  | "Watch"
  | "Practice"
  | "Reference"
  | "Go Deeper";

export const LESSON_GROUP_CATEGORIES: LessonGroupCategory[] = [
  "Learn",
  "Watch",
  "Practice",
  "Reference",
  "Go Deeper",
];

export interface LessonGroupBucket {
  category: LessonGroupCategory;
  totalCount: number;
  items: StationHubItem[];
}

export interface LessonGroup {
  topicSlug: string;
  topicTitle: string;
  shortTitle: string;
  archiveQuery: string;
  categories: LessonGroupBucket[];
}

export interface StationHubBundle {
  moduleId: ModuleId;
  totalCount: number;
  byType: Record<string, number>;
  items: StationHubItem[];
  lessonGroups: Record<string, LessonGroup>;
}

const LESSON_SIGNAL_MAP: Record<
  string,
  { archiveQuery: string; keywords: string[] }
> = {
  "python-foundations": {
    archiveQuery: "python",
    keywords: [
      "python",
      "pythonic",
      "generator",
      "type hint",
      "typing",
      "oop",
      "regex",
      "pytest",
      "asyncio",
      "packaging",
      "data engineering",
      "scripting",
    ],
  },
  "numpy-pandas": {
    archiveQuery: "numpy pandas",
    keywords: [
      "numpy",
      "pandas",
      "dataframe",
      "broadcasting",
      "vectoriz",
      "polars",
      "scipy",
      "matplotlib",
      "seaborn",
      "eda",
      "tabular",
      "array",
    ],
  },
  "pytorch-internals": {
    archiveQuery: "pytorch",
    keywords: [
      "pytorch",
      "torch",
      "tensor",
      "autograd",
      "nn.module",
      "dataloader",
      "cuda",
      "gpu",
      "mixed precision",
      "jax",
      "backward",
    ],
  },
  "linear-algebra": {
    archiveQuery: "linear algebra",
    keywords: [
      "linear algebra",
      "matrix",
      "matrices",
      "vector",
      "eigenvalue",
      "eigenvector",
      "eigendecomposition",
      "svd",
      "singular value",
      "pca",
      "orthogonal",
      "determinant",
      "rank",
      "dot product",
    ],
  },
  "calculus-optimization": {
    archiveQuery: "calculus",
    keywords: [
      "calculus",
      "derivative",
      "gradient",
      "jacobian",
      "hessian",
      "chain rule",
      "partial derivative",
      "convex",
      "convexity",
      "optimization",
      "lagrange",
      "taylor",
      "curvature",
      "multivariable",
    ],
  },
  "probability-stats": {
    archiveQuery: "probability",
    keywords: [
      "probability",
      "bayes",
      "bayesian",
      "statistics",
      "statistical",
      "distribution",
      "gaussian",
      "entropy",
      "kl divergence",
      "cross-entropy",
      "mle",
      "maximum likelihood",
      "hypothesis",
      "variance",
      "markov",
      "information theory",
    ],
  },
  "linear-regression": {
    archiveQuery: "regression",
    keywords: [
      "linear regression",
      "logistic regression",
      "regression",
      "ols",
      "ridge",
      "lasso",
      "regularization",
      "bias-variance",
      "classification",
      "svm",
      "knn",
      "naive bayes",
      "scikit-learn",
      "sklearn",
    ],
  },
  "gradient-descent": {
    archiveQuery: "gradient descent",
    keywords: [
      "gradient descent",
      "sgd",
      "momentum",
      "adam",
      "adamw",
      "optimizer",
      "learning rate",
      "loss function",
      "convergence",
      "saddle point",
      "optimization",
    ],
  },
  "trees-ensembles": {
    archiveQuery: "xgboost",
    keywords: [
      "decision tree",
      "random forest",
      "bagging",
      "boosting",
      "gradient boosting",
      "xgboost",
      "lightgbm",
      "catboost",
      "ensemble",
      "gini",
      "kaggle",
      "tabular",
    ],
  },
  "mlp-backprop": {
    archiveQuery: "neural network",
    keywords: [
      "mlp",
      "perceptron",
      "neural network",
      "backpropagation",
      "backprop",
      "activation",
      "relu",
      "gelu",
      "dropout",
      "batchnorm",
      "layernorm",
      "cnn",
      "resnet",
      "convolution",
      "vision",
    ],
  },
  "transformers-attention": {
    archiveQuery: "transformer",
    keywords: [
      "transformer",
      "attention",
      "self-attention",
      "multi-head",
      "qkv",
      "rope",
      "positional encoding",
      "kv cache",
      "flashattention",
      "llm",
      "gpt",
      "bert",
      "tokenization",
      "fine-tuning",
      "lora",
      "qlora",
    ],
  },
  "react-agent-loops": {
    archiveQuery: "agent",
    keywords: [
      "react",
      "tool calling",
      "function calling",
      "agent loop",
      "reasoning",
      "planning",
      "mcp",
      "model context protocol",
      "langchain",
      "langgraph",
      "agent",
      "tool use",
    ],
  },
  "multi-agent-rag": {
    archiveQuery: "multi-agent",
    keywords: [
      "multi-agent",
      "orchestration",
      "swarm",
      "rag",
      "retrieval",
      "memory",
      "episodic",
      "crewai",
      "autogen",
      "guardrails",
      "evaluation",
      "supervisor",
    ],
  },
  "recommendation-system": {
    archiveQuery: "recommendation",
    keywords: [
      "recommendation",
      "recsys",
      "collaborative filtering",
      "two-tower",
      "ranking",
      "retrieval",
      "hnsw",
      "faiss",
      "vector search",
      "embedding",
      "feature store",
      "netflix",
    ],
  },
  "case-study-fraud-detection": {
    archiveQuery: "mlops",
    keywords: [
      "fraud",
      "anomaly",
      "risk",
      "real-time",
      "streaming",
      "kafka",
      "flink",
      "redis",
      "latency",
      "serving",
      "monitoring",
      "drift",
      "mlops",
    ],
  },
  "case-study-enterprise-rag": {
    archiveQuery: "rag",
    keywords: [
      "enterprise rag",
      "rag",
      "bm25",
      "hybrid search",
      "reranking",
      "cross-encoder",
      "semantic cache",
      "ragas",
      "vector database",
      "qdrant",
      "milvus",
      "pinecone",
    ],
  },
  "case-study-dynamic-eta": {
    archiveQuery: "distributed",
    keywords: [
      "eta",
      "pricing",
      "spatio-temporal",
      "gnn",
      "time series",
      "forecasting",
      "geospatial",
      "uber",
      "scaling",
      "distributed",
      "kubernetes",
      "triton",
      "vllm",
    ],
  },
};

function classifyLessonCategory(item: ResourceItem): LessonGroupCategory {
  if (item.type === "video") return "Watch";
  if (
    item.type === "project" ||
    item.type === "repo" ||
    item.type === "kaggle" ||
    item.type === "dataset"
  ) {
    return "Practice";
  }
  if (
    item.type === "cheatsheet" ||
    item.type === "roadmap" ||
    item.type === "interview_qa" ||
    item.tags.includes("docs") ||
    item.topics.includes("docs")
  ) {
    return "Reference";
  }
  if (item.type === "paper" || item.type === "model") return "Go Deeper";
  return "Learn";
}

function toStationHubItem(item: ResourceItem): StationHubItem {
  return {
    id: item.id,
    type: item.type,
    title: item.title,
    source: item.source,
    difficulty: item.difficulty,
    url: item.url,
    summary: item.summary,
    estimated_time: item.estimated_time,
    license: item.license,
  };
}

function scoreItemForLesson(
  item: ResourceItem,
  topicSlug: string,
  topicTitle: string,
  topicDescription: string
): number {
  const headText = `${item.title} ${item.topics.join(" ")} ${item.tags.join(" ")}`.toLowerCase();
  const bodyText = `${item.summary} ${item.why_it_matters}`.toLowerCase();

  let score = 0;
  const signal = LESSON_SIGNAL_MAP[topicSlug];
  if (signal) {
    for (const kw of signal.keywords) {
      if (headText.includes(kw)) score += 6;
      else if (bodyText.includes(kw)) score += 3;
    }
  }

  const fallbackTokens = `${topicTitle} ${topicDescription}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);
  for (const tok of fallbackTokens) {
    if (headText.includes(tok)) score += 2;
    else if (bodyText.includes(tok)) score += 1;
  }

  return score;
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
  perTypeLimit = 5,
  perGroupLimit = 5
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
      picked.push(toStationHubItem(item));
    }
  }

  const lessonGroups: Record<string, LessonGroup> = {};
  const categoryGroup = CURRICULUM.find((c) => c.id === moduleId);
  if (categoryGroup && categoryGroup.topics.length > 0) {
    const perLessonItems = new Map<
      string,
      Array<{ item: ResourceItem; score: number }>
    >();
    for (const topic of categoryGroup.topics) {
      perLessonItems.set(topic.slug, []);
    }

    for (const item of all) {
      let bestSlug = categoryGroup.topics[0].slug;
      let bestScore = -1;
      for (const topic of categoryGroup.topics) {
        const s = scoreItemForLesson(
          item,
          topic.slug,
          topic.title,
          topic.description
        );
        if (s > bestScore) {
          bestScore = s;
          bestSlug = topic.slug;
        }
      }
      perLessonItems.get(bestSlug)?.push({ item, score: Math.max(0, bestScore) });
    }

    for (const topic of categoryGroup.topics) {
      const assigned = perLessonItems.get(topic.slug) ?? [];
      const byCategory = new Map<
        LessonGroupCategory,
        Array<{ item: ResourceItem; score: number }>
      >();
      for (const cat of LESSON_GROUP_CATEGORIES) {
        byCategory.set(cat, []);
      }
      for (const entry of assigned) {
        const cat = classifyLessonCategory(entry.item);
        byCategory.get(cat)?.push(entry);
      }

      const categories: LessonGroupBucket[] = LESSON_GROUP_CATEGORIES.map(
        (cat) => {
          const entries = (byCategory.get(cat) ?? []).sort(
            (a, b) =>
              b.score - a.score || b.item.quality_score - a.item.quality_score
          );
          return {
            category: cat,
            totalCount: entries.length,
            items: entries
              .slice(0, perGroupLimit)
              .map((e) => toStationHubItem(e.item)),
          };
        }
      );

      lessonGroups[topic.slug] = {
        topicSlug: topic.slug,
        topicTitle: topic.title,
        shortTitle: topic.shortTitle,
        archiveQuery:
          LESSON_SIGNAL_MAP[topic.slug]?.archiveQuery ?? topic.shortTitle,
        categories,
      };
    }
  }

  return {
    moduleId,
    totalCount: all.length,
    byType,
    items: picked,
    lessonGroups,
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

export function getKatanaModulesData(): Record<KatanaModuleId, KatanaNoteSummary[]> {
  const grouped: Record<KatanaModuleId, KatanaNoteSummary[]> = {
    foundation: [],
    core: [],
    edge: [],
    mastery: [],
    "mastery-quant": [],
  };
  const notesDir = path.join(process.cwd(), "content", "notes");
  if (!fs.existsSync(notesDir)) return grouped;

  const files = fs.readdirSync(notesDir).filter((f) => f.endsWith(".mdx")).sort();
  for (const file of files) {
    const slug = file.replace(/\.mdx$/, "");
    const raw = fs.readFileSync(path.join(notesDir, file), "utf8");
    const { data } = matter(raw);
    const mod = String(data.module ?? "foundation") as KatanaModuleId;
    const bucket = grouped[mod] ? mod : "foundation";
    grouped[bucket].push({
      id: `note-${slug}`,
      slug,
      title: String(data.title ?? slug),
      module: bucket,
      katanaPart: String(data.katanaPart ?? "hilt") as KatanaPart,
      difficulty: String(data.difficulty ?? "intermediate") as KatanaNoteSummary["difficulty"],
      estimatedTime: String(data.estimatedTime ?? data.estimated_time ?? "20 mins"),
    });
  }
  return grouped;
}

export interface AefsStudyMaterial {
  id: string;
  title: string;
  sourcePath: string;
  markdown: string;
  codeExamples: Array<{ filename: string; language: string; code: string }>;
  questions: Array<{
    id: string;
    type: "mcq";
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
}

export function getAefsStudyMaterial(id: string): AefsStudyMaterial | null {
  const safeId = id.replace(/[^a-zA-Z0-9._-]+/g, "-");
  const p = path.join(process.cwd(), "content", "aefs", `${safeId}.json`);
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, "utf8")) as AefsStudyMaterial;
  } catch {
    return null;
  }
}
