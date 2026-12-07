"""Auto-tagging to our 6 temple stations/modules + deterministic 64-dim semantic embedding."""

import hashlib
import math
import re

MODULE_TO_STATION = {
    "python-libraries": "chumon",
    "mathematics": "bridge",
    "core-ml": "pavilion",
    "deep-learning": "pagoda",
    "agentic-ai": "hondo",
    "ml-system-design": "shoro",
}

_MODULE_KEYWORDS: dict[str, tuple[str, ...]] = {
    "python-libraries": (
        "numpy", "pandas", "pytorch", "tensor", "autograd", "scipy", "matplotlib",
        "dataframe", "vectoriz", "python", "dataloader", "cuda", "jax",
    ),
    "mathematics": (
        "linear algebra", "svd", "singular value", "eigen", "matrix", "jacobian",
        "hessian", "convex", "probability", "bayes", "kullback", "kl divergence",
        "entropy", "gaussian", "information theory", "calculus", "gradient",
    ),
    "core-ml": (
        "scikit-learn", "sklearn", "regression", "xgboost", "lightgbm", "random forest",
        "decision tree", "gradient boosting", "svm", "clustering", "k-means",
        "bias-variance", "cross-validation", "tabular", "sgd", "adam",
    ),
    "deep-learning": (
        "transformer", "attention", "neural network", "backpropagation", "mlp",
        "cnn", "resnet", "diffusion", "vit", "layer norm", "flashattention",
        "fine-tuning", "lora", "language model", "llm", "cs.cv", "cs.lg",
    ),
    "agentic-ai": (
        "agent", "react", "tool calling", "multi-agent", "rag", "retrieval-augmented",
        "memory", "planning", "reflection", "mcp", "langgraph", "orchestrat", "cs.cl",
    ),
    "ml-system-design": (
        "system design", "serving", "latency", "feature store", "vllm", "triton",
        "recommendation", "fraud", "drift", "monitoring", "observability",
        "distributed", "quantization", "eval", "benchmark", "production",
    ),
}


def auto_tag_module(text: str, hint: str | None = None) -> tuple[str, str]:
    if hint and hint in MODULE_TO_STATION:
        return hint, MODULE_TO_STATION[hint]
    low = text.lower()
    best_mod = "deep-learning"
    best_score = -1
    for mod, kws in _MODULE_KEYWORDS.items():
        score = sum(1 for kw in kws if kw in low)
        if score > best_score:
            best_score = score
            best_mod = mod
    return best_mod, MODULE_TO_STATION[best_mod]


def infer_difficulty(text: str, item_type: str) -> str:
    low = text.lower()
    if any(k in low for k in ("foundational", "basics", "introduction", "beginner", "getting started", "tutorial")):
        return "foundational"
    if any(k in low for k in ("theorem", "bound", "distributed", "kernel", "flashattention", "quantization", "jacobian", "hessian", "multi-agent")) or item_type == "paper":
        return "advanced"
    return "intermediate"


def _fnv1a_64(s: str) -> int:
    h = 0xCBF29CE484222325
    for b in s.encode("utf-8"):
        h ^= b
        h = (h * 0x100000001B3) & 0xFFFFFFFFFFFFFFFF
    return h


def embed_text(text: str, dims: int = 64) -> list[float]:
    """
    Deterministic FNV-1a signed-hashing embedding over unigrams + bigrams.
    Mirrored identically in TypeScript (src/lib/semanticSearch.ts) so `/`
    search computes cosine similarity in-browser with zero external runtime.
    """
    tokens = re.findall(r"[a-z0-9]+", text.lower())
    vec = [0.0] * dims
    if not tokens:
        return vec

    features = list(tokens)
    for i in range(len(tokens) - 1):
        features.append(f"{tokens[i]}_{tokens[i + 1]}")

    for feat in features:
        h = _fnv1a_64(feat)
        idx = h % dims
        sign = 1.0 if ((h >> 8) & 1) == 0 else -1.0
        vec[idx] += sign

    norm = math.sqrt(sum(v * v for v in vec))
    if norm > 0:
        vec = [round(v / norm, 5) for v in vec]
    return vec
