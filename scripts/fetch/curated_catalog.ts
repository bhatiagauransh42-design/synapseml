import fs from "node:fs";
import path from "node:path";
import type { ResourceItem } from "../../src/lib/kb-schema.ts";

/** Curated Cheatsheets, Roadmaps, Projects (Beginner->Advanced), and Interview Q&A. */
export function buildCuratedCatalogItems(): ResourceItem[] {
  const nowIso = new Date().toISOString();

  const specs: Array<{
    id: string;
    type: "cheatsheet" | "roadmap" | "project" | "interview_qa";
    title: string;
    modules: ResourceItem["modules"];
    topics: string[];
    difficulty: ResourceItem["difficulty"];
    summary: string;
    why: string;
    time: string;
    url: string;
  }> = [
    // Cheatsheets
    {
      id: "cheatsheet:numpy-scipy-linear-algebra",
      type: "cheatsheet",
      title: "NumPy Broadcasting, Einstein Summation & SciPy Linear Algebra Cheatsheet",
      modules: ["python-libraries", "mathematics"],
      topics: ["NumPy", "SciPy", "Linear Algebra"],
      difficulty: "beginner",
      summary: "Compact quick-reference for strided indexing, np.einsum tensor contractions, orthogonal QR/SVD routines, and sparse CSR operators.",
      why: "Eliminates shape-mismatch bugs and slow Python nested loops in numerical code.",
      time: "10 min reference",
      url: "/resources/cheatsheet-numpy-scipy-linear-algebra",
    },
    {
      id: "cheatsheet:pytorch-autograd-ddp",
      type: "cheatsheet",
      title: "PyTorch Tensor Shapes, Autograd & Mixed-Precision Training Cheatsheet",
      modules: ["python-libraries", "deep-learning"],
      topics: ["PyTorch", "Mixed Precision", "Training"],
      difficulty: "intermediate",
      summary: "Essential patterns for zero_grad(set_to_none=True), torch.amp.autocast, gradient clipping, custom backward hooks, and torch.compile flags.",
      why: "Prevents common silent training bugs and NaN gradient explosions during GPU training.",
      time: "10 min reference",
      url: "/resources/cheatsheet-pytorch-autograd-ddp",
    },
    {
      id: "cheatsheet:classical-ml-algorithms",
      type: "cheatsheet",
      title: "Classical ML Complexity, Regularization & Loss Selection Cheatsheet",
      modules: ["core-ml", "mathematics"],
      topics: ["Classical ML", "XGBoost", "SVM"],
      difficulty: "beginner",
      summary: "Side-by-side matrix comparing OLS, Ridge/Lasso, Logistic Regression, SVM kernels, Random Forests, XGBoost, LightGBM, and PCA.",
      why: "Speeds up baseline model selection and hyper-parameter triage on tabular problems.",
      time: "12 min reference",
      url: "/resources/cheatsheet-classical-ml-algorithms",
    },
    {
      id: "cheatsheet:llm-fine-tuning-kv-cache",
      type: "cheatsheet",
      title: "LLM KV-Cache Memory, LoRA/QLoRA & Quantization Formula Cheatsheet",
      modules: ["deep-learning", "ml-system-design"],
      topics: ["LLMs", "LoRA", "Serving"],
      difficulty: "advanced",
      summary: "Exact VRAM sizing equations for model weights, AdamW optimizer states, grouped-query attention KV cache, and 4-bit NormalFloat QLoRA.",
      why: "Lets engineers calculate GPU memory budgets before launching multi-hour training or vLLM serving jobs.",
      time: "12 min reference",
      url: "/resources/cheatsheet-llm-fine-tuning-kv-cache",
    },
    // Roadmaps
    {
      id: "roadmap:ml-foundations-to-sysdesign",
      type: "roadmap",
      title: "Zero-to-Production Machine Learning & AI Engineering Roadmap",
      modules: ["python-libraries", "mathematics", "core-ml"],
      topics: ["Roadmap", "Curriculum"],
      difficulty: "beginner",
      summary: "Six-stage sequenced learning roadmap progressing from Python & Linear Algebra through Classical ML, Transformers, Agentic AI, and Production System Design.",
      why: "Prevents getting lost in fragmented tutorials by locking prerequisite order.",
      time: "15 min overview",
      url: "/paths",
    },
    {
      id: "roadmap:agentic-ai-mcp-engineer",
      type: "roadmap",
      title: "Agentic AI Systems Roadmap: Tool Loops, MCP, LangGraph & Evals",
      modules: ["agentic-ai", "ml-system-design"],
      topics: ["Agentic AI", "MCP", "Evals"],
      difficulty: "intermediate",
      summary: "Focused skill progression covering structured outputs, Model Context Protocol (MCP) servers, LangGraph/CrewAI orchestration, episodic memory, and safety guardrails.",
      why: "Charts a reliable engineering path from prompt prototypes to deterministic, audited multi-agent workflows.",
      time: "15 min overview",
      url: "/paths",
    },
    {
      id: "roadmap:hep-scientific-ml",
      type: "roadmap",
      title: "Scientific Computing & Physics-ML (HEP / Scikit-HEP) Roadmap",
      modules: ["python-libraries", "core-ml"],
      topics: ["Physics-ML", "HEP", "Scikit-HEP"],
      difficulty: "intermediate",
      summary: "Structured guide linking vectorized Awkward Arrays, ROOT/uproot I/O, Lorentz-equivariant features, and likelihood-free inference for high-energy physics.",
      why: "Equips computational physicists and ML researchers to train fast surrogate simulators and jet taggers cleanly.",
      time: "15 min overview",
      url: "/paths",
    },
    // Projects (Beginner to Advanced)
    {
      id: "project:titanic-leak-free-pipeline",
      type: "project",
      title: "Project (Beginner): Leak-Free Tabular Classification Pipeline with Optuna",
      modules: ["core-ml", "python-libraries"],
      topics: ["Projects", "Scikit-Learn", "XGBoost"],
      difficulty: "beginner",
      summary: "Build a clean scikit-learn ColumnTransformer + LightGBM pipeline with stratified K-fold validation, calibration curves, and SHAP feature explanations.",
      why: "Builds foundational discipline against target leakage before scaling to Kaggle competitions.",
      time: "4 hours",
      url: "/resources/project-titanic-leak-free-pipeline",
    },
    {
      id: "project:micrograd-gpt-from-scratch",
      type: "project",
      title: "Project (Intermediate): Scalar Autograd Engine + Character GPT in Pure PyTorch",
      modules: ["deep-learning", "python-libraries"],
      topics: ["Projects", "Autograd", "Transformers"],
      difficulty: "intermediate",
      summary: "Implement reverse-mode autodiff topological sort in pure Python, then build causal multi-head self-attention with RoPE in clean PyTorch.",
      why: "Demystifies gradient flow and tensor broadcasting down to every scalar operation.",
      time: "8 hours",
      url: "/resources/project-micrograd-gpt-from-scratch",
    },
    {
      id: "project:mcp-multi-agent-rag",
      type: "project",
      title: "Project (Intermediate): Multi-Agent Hybrid RAG Assistant over MCP",
      modules: ["agentic-ai", "ml-system-design"],
      topics: ["Projects", "MCP", "RAG", "LangGraph"],
      difficulty: "intermediate",
      summary: "Connect a custom MCP document-search server to a LangGraph supervisor-researcher graph with BM25+dense fusion, cross-encoder reranking, and RAGAS evals.",
      why: "Mirrors real enterprise agentic architectures with verifiable citations and eval gates.",
      time: "10 hours",
      url: "/resources/project-mcp-multi-agent-rag",
    },
    {
      id: "project:mlops-vllm-monitoring",
      type: "project",
      title: "Project (Advanced): Containerized vLLM Serving + MLflow & Drift Monitoring",
      modules: ["ml-system-design"],
      topics: ["Projects", "MLOps", "Docker", "Serving"],
      difficulty: "advanced",
      summary: "Package a quantized model in Docker with continuous batching via vLLM, log eval metrics to MLflow, track datasets via DVC, and alert on PSI embedding drift.",
      why: "Demonstrates complete production lifecycle ownership from data versioning to P99 latency SLAs.",
      time: "14 hours",
      url: "/resources/project-mlops-vllm-monitoring",
    },
    // Interview Q&A
    {
      id: "interview:ml-fundamentals-qa",
      type: "interview_qa",
      title: "ML Theory Interview Bank: Bias-Variance, L1 vs L2, AUC vs PR-AUC & Calibration",
      modules: ["core-ml", "mathematics"],
      topics: ["Interview Prep", "Classical ML"],
      difficulty: "intermediate",
      summary: "30 crisp interview questions and derivations covering imbalanced classification metrics, tree vs linear inductive biases, and cross-validation pitfalls.",
      why: "Prepares candidates to explain mathematical trade-offs fluently under whiteboard questioning.",
      time: "45 min",
      url: "/resources/interview-ml-fundamentals-qa",
    },
    {
      id: "interview:dl-transformers-qa",
      type: "interview_qa",
      title: "Deep Learning Interview Bank: Vanishing Gradients, LayerNorm, RoPE & FlashAttention",
      modules: ["deep-learning"],
      topics: ["Interview Prep", "Deep Learning", "Transformers"],
      difficulty: "advanced",
      summary: "Deep-dive technical Q&A on AdamW weight decay, pre-norm stability, KV-cache O(L) memory scaling, LoRA rank selection, and IO-aware tiling.",
      why: "Focuses on architecture bottlenecks routinely tested in LLM and frontier research interviews.",
      time: "50 min",
      url: "/resources/interview-dl-transformers-qa",
    },
    {
      id: "interview:dsa-for-ml-qa",
      type: "interview_qa",
      title: "DSA & Coding for ML Interviews: Top-k Heaps, Reservoir Sampling, K-Means & Attention",
      modules: ["python-libraries", "core-ml"],
      topics: ["Interview Prep", "DSA for ML"],
      difficulty: "intermediate",
      summary: "Practice implementing K-Means++, Cosine Top-k min-heaps, streaming Reservoir Sampling, and vectorized attention without subtle off-by-one bugs.",
      why: "Bridges standard algorithmic coding rounds and numerical ML implementation interviews.",
      time: "60 min",
      url: "/resources/interview-dsa-for-ml-qa",
    },
    {
      id: "interview:ml-system-design-qa",
      type: "interview_qa",
      title: "ML System Design Playbook: Retrieval/Ranking Funnels, Feature Stores & Shadow Deploys",
      modules: ["ml-system-design"],
      topics: ["Interview Prep", "ML System Design"],
      difficulty: "advanced",
      summary: "End-to-end design rubrics for Netflix RecSys, sub-50ms Fraud Detection, Enterprise RAG, and Dynamic ETA with capacity math and feedback-loop mitigation.",
      why: "Structures open-ended senior ML system design rounds into clear latency, data, and offline/online eval trade-offs.",
      time: "60 min",
      url: "/resources/interview-ml-system-design-qa",
    },
  ];

  const items: ResourceItem[] = specs.map((s) => ({
    id: s.id,
    type: s.type,
    title: s.title,
    url: s.url,
    source: "SynapseML Editorial",
    topics: s.topics,
    modules: s.modules,
    difficulty: s.difficulty,
    tags: [s.type, ...s.topics.map((t) => t.toLowerCase())],
    summary: s.summary,
    why_it_matters: s.why,
    prerequisites: s.difficulty === "beginner" ? [] : ["Python & Core ML"],
    estimated_time: s.time,
    stars: 5000,
    last_updated: nowIso,
    license: "MIT",
    quality_score: 95,
    added_at: nowIso,
    language: "English",
  }));

  const outPath = path.resolve(process.cwd(), "scripts", "raw", "curated_catalog.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(items, null, 2), "utf8");
  return items;
}
