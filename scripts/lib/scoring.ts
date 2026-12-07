import {
  PERMISSIVE_LICENSES,
  type Difficulty,
  type ModuleId,
} from "../../src/lib/kb-schema.ts";

const MODULE_KEYWORDS: Record<ModuleId, string[]> = {
  "python-libraries": [
    "python", "numpy", "pandas", "matplotlib", "scipy", "uproot", "scikit-hep",
    "pytorch", "tensorflow", "keras", "jax", "onnx", "data structures", "dataframe",
  ],
  mathematics: [
    "linear algebra", "calculus", "probability", "statistics", "optimization",
    "convex", "svd", "eigen", "bayes", "hessian", "jacobian", "information theory",
  ],
  "core-ml": [
    "scikit-learn", "sklearn", "regression", "xgboost", "lightgbm", "catboost",
    "svm", "random forest", "clustering", "dimensionality reduction", "pca",
    "feature engineering", "kaggle", "tabular", "time series", "recommender",
  ],
  "deep-learning": [
    "deep learning", "neural network", "mlp", "backprop", "cnn", "resnet",
    "rnn", "lstm", "attention", "transformer", "gan", "vae", "diffusion", "gnn",
    "reinforcement learning", "rl", "computer vision", "speech", "whisper", "llm", "lora", "qlora",
  ],
  "agentic-ai": [
    "agent", "agentic", "react", "tool use", "function calling", "mcp",
    "model context protocol", "memory", "planning", "multi-agent", "langgraph",
    "crewai", "autogen", "openai agents", "google adk", "rag", "prompt engineering",
  ],
  "ml-system-design": [
    "mlops", "docker", "mlflow", "wandb", "weights & biases", "dvc", "serving",
    "vllm", "triton", "monitoring", "evals", "ragas", "latency", "system design",
    "interview", "feature store", "ray",
  ],
};

export function mapToModules(text: string, fallback: ModuleId[] = ["core-ml"]): ModuleId[] {
  const low = text.toLowerCase();
  const scores: { mod: ModuleId; hits: number }[] = [];
  for (const mod of Object.keys(MODULE_KEYWORDS) as ModuleId[]) {
    const hits = MODULE_KEYWORDS[mod].filter((kw) => low.includes(kw)).length;
    if (hits > 0) scores.push({ mod, hits });
  }
  scores.sort((a, b) => b.hits - a.hits);
  const picked = scores.slice(0, 2).map((s) => s.mod);
  return picked.length > 0 ? picked : fallback;
}

export function inferDifficulty(text: string, stars = 0): Difficulty {
  const low = text.toLowerCase();
  if (
    /\b(beginner|intro|101|from scratch|fundamentals|basics|getting started|tutorial)\b/.test(
      low
    )
  ) {
    return "beginner";
  }
  if (
    /\b(distributed|kernel|cuda|flashattention|qlora|multi-agent|system design|theorem|proof|physics|hep|arxiv)\b/.test(
      low
    )
  ) {
    return "advanced";
  }
  return stars > 25000 ? "intermediate" : "intermediate";
}

export function computeQualityScore(input: {
  stars?: number;
  lastUpdated?: string;
  license?: string;
  hasSummary?: boolean;
  isOfficialOrNote?: boolean;
}): number {
  let score = 45;
  const stars = input.stars ?? 0;
  if (stars > 0) {
    score += Math.min(28, Math.round(Math.log10(stars + 1) * 6.5));
  }
  if (input.isOfficialOrNote) score += 18;
  if (input.hasSummary) score += 8;
  const lic = (input.license || "UNKNOWN").toUpperCase();
  if (PERMISSIVE_LICENSES.has(lic)) score += 6;
  if (input.lastUpdated) {
    const ageDays = (Date.now() - Date.parse(input.lastUpdated)) / 86400000;
    if (!Number.isNaN(ageDays)) {
      if (ageDays < 90) score += 8;
      else if (ageDays < 365) score += 4;
    }
  }
  return Math.max(0, Math.min(100, Math.round(score)));
}
