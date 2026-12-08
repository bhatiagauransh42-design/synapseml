import {
  PERMISSIVE_LICENSES,
  type Difficulty,
  type ModuleId,
} from "../../src/lib/kb-schema.ts";

interface SignalRule {
  pattern: RegExp;
  weight: number;
}

const MODULE_SIGNALS: Record<ModuleId, SignalRule[]> = {
  "python-libraries": [
    { pattern: /\b(numpy|pandas|matplotlib|scipy|polars|numba|cython|uproot|scikit-hep)\b/, weight: 3 },
    { pattern: /\b(pytorch|tensorflow|keras|jax|onnx|cutlass)\b/, weight: 2 },
    { pattern: /\b(data structures|dataframe|dataframes|vectorized|broadcasting|autograd)\b/, weight: 2 },
    { pattern: /\bpython\b/, weight: 1 },
  ],
  mathematics: [
    {
      pattern:
        /\b(linear algebra|matrix calculus|multivariable calculus|singular value decomposition|eigendecomposition|convex optimization|information theory|kullback[-–\s]leibler|kl divergence|mutual information|fisher information|concentration inequalities|lagrange duality|kkt conditions|stochastic processes?|markov chains?|fourier transform|numerical stability|matrix sensing)\b/,
      weight: 3,
    },
    {
      pattern:
        /\b(svd|eigenvalue|eigenvector|hessian|jacobian|bayes'? theorem|bayes'? rule|probability theory|probability axioms|probability distributions?|exponential family|cramer-rao|cramér-rao|vector spaces?|rank-nullity|trace identities|frobenius|metropolis-hastings|detailed balance|jensen'?s inequality|principal components regression|high-dimensional statistics|mathematical statistics)\b/,
      weight: 2,
    },
    {
      pattern:
        /\b(calculus|probability|convex|mle|map estimation|gradient descent|norm|norms|condition number|sampling methods|linear systems|complex numbers|graph theory|gibbs'? inequality|cross-entropy|soft-max|softmax)\b/,
      weight: 1,
    },
  ],
  "core-ml": [
    {
      pattern:
        /\b(scikit-learn|sklearn|xgboost|lightgbm|catboost|random forest|gradient boosting|feature engineering|kaggle|tabular|time series|recommender|naive bayes|active learning|abstention|bayesian optimization|hyperparameter optimization|hyperparameter tuning|optuna)\b/,
      weight: 3,
    },
    {
      pattern:
        /\b(regression|classification|svm|support vector|decision tree|clustering|k-means|dimensionality reduction|pca|cross-validation|exploratory data analysis|eda|data profiling|deseq2|rna-seq|statistical computing)\b/,
      weight: 2,
    },
  ],
  "deep-learning": [
    {
      pattern:
        /\b(deep learning|neural network|neural networks|backprop|backpropagation|transformer|transformers|diffusion|generative model|generative modelling|generative modeling|large language model|llm|llms|lora|qlora|flashattention|fine-tuning|finetuning|direct preference optimization|dpo|deepspeed|tensorrt-llm|fastertransformer)\b/,
      weight: 3,
    },
    {
      pattern:
        /\b(mlp|cnn|convolutional|resnet|rnn|lstm|attention|gan|vae|gnn|graph neural|reinforcement learning|deep rl|rl|computer vision|speech|whisper|speculative decoding|quantization|prompt optimizer|sde simulation|score-based)\b/,
      weight: 2,
    },
  ],
  "agentic-ai": [
    {
      pattern:
        /\b(agentic|multi-agent|model context protocol|mcp|langgraph|crewai|autogen|openai agents|google adk|tool use|function calling|claude code|coding agent|agent harness)\b/,
      weight: 3,
    },
    {
      pattern:
        /\b(agent|agents|react|rag|retrieval-augmented|prompt engineering|swarm|swarms|planning|agentic memory)\b/,
      weight: 2,
    },
  ],
  "ml-system-design": [
    {
      pattern:
        /\b(mlops|llmops|mlflow|wandb|weights & biases|dvc|vllm|sglang|triton|ragas|feature store|system design|kubeflow|metaflow|polyaxon|skypilot|determined|mlperf|time-to-first-token|time to first token)\b/,
      weight: 3,
    },
    {
      pattern:
        /\b(docker|kubernetes|inference serving|serving|monitoring|drift detection|evals|latency|interview|ray|alignment|deceptive alignment|mesa-optimization|compiler|ab testing|a\/b testing|switchback|calibration)\b/,
      weight: 2,
    },
  ],
};

export function mapToModules(text: string, fallback: ModuleId[] = ["core-ml"]): ModuleId[] {
  const low = text.toLowerCase();
  const scores: { mod: ModuleId; score: number }[] = [];
  for (const mod of Object.keys(MODULE_SIGNALS) as ModuleId[]) {
    let score = 0;
    for (const rule of MODULE_SIGNALS[mod]) {
      if (rule.pattern.test(low)) {
        score += rule.weight;
      }
    }
    if (score > 0) scores.push({ mod, score });
  }
  scores.sort((a, b) => b.score - a.score);
  if (scores.length === 0) return fallback;

  const top = scores[0];
  const picked: ModuleId[] = [top.mod];
  if (scores.length > 1) {
    const second = scores[1];
    // Prevent weak incidental math hits from polluting applied/systems/DL/agentic items
    const isWeakMathSecondary =
      second.mod === "mathematics" &&
      (second.score < 3 || second.score * 2 < top.score);
    if (!isWeakMathSecondary && second.score >= 2) {
      picked.push(second.mod);
    }
  }
  return picked;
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
