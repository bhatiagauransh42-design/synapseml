export interface TopicItem {
  slug: string;
  category: string;
  title: string;
  shortTitle: string;
  description: string;
  badge?: "Interactive" | "Case Study" | "Math Lab" | "Agent Loop";
  readingTime: string;
  stageNumber: number;
}

export interface CategoryGroup {
  id: string;
  number: string;
  kanji: string;
  title: string;
  iconName: "Sigma" | "Code2" | "Cpu" | "Network" | "Bot" | "Workflow";
  description: string;
  topics: TopicItem[];
}

// Guided Shugyō Learning Path: Python -> Mathematics -> Core ML -> Deep Learning -> Agentic AI -> ML System Design
export const CURRICULUM: CategoryGroup[] = [
  {
    id: "python-libraries",
    number: "01",
    kanji: "壱",
    title: "Python & Libraries",
    iconName: "Code2",
    description:
      "Stage 1: Production Python, Vectorized NumPy, Pandas pipelines, and PyTorch Autograd.",
    topics: [
      {
        slug: "python-foundations",
        category: "python-libraries",
        title: "Pythonic Data Engineering & Scientific Computing",
        shortTitle: "1.1 Python Foundations",
        description:
          "Generators, type hints, OOP, RegEx, memory management, and curated Python learning paths.",
        readingTime: "16 min",
        stageNumber: 1,
      },
      {
        slug: "numpy-pandas",
        category: "python-libraries",
        title: "NumPy Broadcasting & High-Performance Pandas",
        shortTitle: "1.2 NumPy & Pandas",
        description:
          "Strided memory views, broadcasting rules, vectorized aggregations, merges, and EDA workflows.",
        readingTime: "18 min",
        stageNumber: 2,
      },
      {
        slug: "pytorch-internals",
        category: "python-libraries",
        title: "PyTorch Autograd, Tensors & Custom nn.Module",
        shortTitle: "1.3 PyTorch Internals",
        description:
          "Dynamic computation graphs, custom backward hooks, mixed precision, and DataLoader pipelines.",
        readingTime: "18 min",
        stageNumber: 3,
      },
    ],
  },
  {
    id: "mathematics",
    number: "02",
    kanji: "弐",
    title: "Mathematics",
    iconName: "Sigma",
    description:
      "Stage 2: Linear Algebra, Multivariable Calculus, Probability & Information Theory.",
    topics: [
      {
        slug: "linear-algebra",
        category: "mathematics",
        title: "Linear Algebra: Eigendecomposition, SVD & Matrix Calculus",
        shortTitle: "2.1 Linear Algebra & SVD",
        description:
          "Vector spaces, spectral theorem, Singular Value Decomposition, PCA, and low-rank approximations.",
        readingTime: "16 min",
        stageNumber: 4,
      },
      {
        slug: "calculus-optimization",
        category: "mathematics",
        title: "Multivariable Calculus, Jacobians & Hessians",
        shortTitle: "2.2 Calculus & Hessians",
        description:
          "Directional derivatives, VJPs, chain rule in tensor form, convexity, and second-order curvature.",
        readingTime: "15 min",
        stageNumber: 5,
      },
      {
        slug: "probability-stats",
        category: "mathematics",
        title: "Probability, Bayes' Theorem & Information Theory",
        shortTitle: "2.3 Probability & Stats",
        description:
          "MLE, MAP, KL Divergence, Cross-Entropy, hypothesis testing, and concentration inequalities.",
        readingTime: "17 min",
        stageNumber: 6,
      },
    ],
  },
  {
    id: "core-ml",
    number: "03",
    kanji: "参",
    title: "Core Machine Learning",
    iconName: "Cpu",
    description:
      "Stage 3: Regression, Optimization dynamics, Bias-Variance tradeoff, and Ensembles.",
    topics: [
      {
        slug: "linear-regression",
        category: "core-ml",
        title: "Linear Regression, OLS & Regularization",
        shortTitle: "3.1 Linear Regression",
        description:
          "Closed-form normal equations, Ridge/Lasso geometry, Gauss-Markov theorem, and live MSE explorer.",
        badge: "Interactive",
        readingTime: "16 min",
        stageNumber: 7,
      },
      {
        slug: "gradient-descent",
        category: "core-ml",
        title: "Gradient Descent, Momentum & Adam Dynamics",
        shortTitle: "3.2 Gradient Descent",
        description:
          "Condition numbers, step-size stability bounds, SGD with Momentum, and interactive 2D contour descent.",
        badge: "Interactive",
        readingTime: "16 min",
        stageNumber: 8,
      },
      {
        slug: "trees-ensembles",
        category: "core-ml",
        title: "Decision Trees, Bagging & Gradient Boosted Trees",
        shortTitle: "3.3 Trees & XGBoost",
        description:
          "Gini impurity, second-order Taylor expansion in XGBoost, LightGBM, and histogram splitting.",
        readingTime: "16 min",
        stageNumber: 9,
      },
    ],
  },
  {
    id: "deep-learning",
    number: "04",
    kanji: "肆",
    title: "Deep Learning & Neural Networks",
    iconName: "Network",
    description:
      "Stage 4: Multi-Layer Perceptrons, Backpropagation, Normalization, and Transformers.",
    topics: [
      {
        slug: "mlp-backprop",
        category: "deep-learning",
        title: "Multi-Layer Perceptrons & Backpropagation",
        shortTitle: "4.1 MLP & Backprop",
        description:
          "Universal approximation, vanishing gradients, Xavier/He initialization, and live MLP weight trainer.",
        badge: "Interactive",
        readingTime: "16 min",
        stageNumber: 10,
      },
      {
        slug: "transformers-attention",
        category: "deep-learning",
        title: "Scaled Dot-Product Attention & Transformers",
        shortTitle: "4.2 Transformers",
        description:
          "QKV projections, RoPE positional encodings, KV-cache memory math, and FlashAttention.",
        readingTime: "18 min",
        stageNumber: 11,
      },
    ],
  },
  {
    id: "agentic-ai",
    number: "05",
    kanji: "伍",
    title: "Agentic AI",
    iconName: "Bot",
    description:
      "Stage 5: ReAct loops, deterministic tool calling, memory, and multi-agent orchestration.",
    topics: [
      {
        slug: "react-agent-loops",
        category: "agentic-ai",
        title: "ReAct Reasoning, Tool Calling & Agent Loops",
        shortTitle: "5.1 ReAct & Tool Loops",
        description:
          "Interleaving Thought, Action, and Observation with an interactive step-by-step agent loop visualizer.",
        badge: "Agent Loop",
        readingTime: "15 min",
        stageNumber: 12,
      },
      {
        slug: "multi-agent-rag",
        category: "agentic-ai",
        title: "Multi-Agent Orchestration & Episodic Memory",
        shortTitle: "5.2 Multi-Agent Systems",
        description:
          "Supervisor-worker topologies, context compaction, guardrails, and reliability engineering.",
        readingTime: "15 min",
        stageNumber: 13,
      },
    ],
  },
  {
    id: "ml-system-design",
    number: "06",
    kanji: "六",
    title: "ML System Design",
    iconName: "Workflow",
    description:
      "Stage 6: Production ML architectures, scaling bottlenecks, and end-to-end Case Studies.",
    topics: [
      {
        slug: "recommendation-system",
        category: "ml-system-design",
        title: "Large-Scale Recommendation System (Netflix Scale)",
        shortTitle: "6.1 RecSys (Netflix)",
        description:
          "Two-tower retrieval, HNSW vector search, feature store, and multi-task heavy ranking in React Flow.",
        badge: "Interactive",
        readingTime: "18 min",
        stageNumber: 14,
      },
      {
        slug: "case-study-fraud-detection",
        category: "ml-system-design",
        title: "Case Study: Real-Time Fraud Detection & Risk Scoring",
        shortTitle: "6.2 Case: Fraud Detection",
        description:
          "Sub-50ms FinTech scoring with Kafka, Flink stateful windows, Redis Feature Store, and GNN+XGBoost.",
        badge: "Case Study",
        readingTime: "17 min",
        stageNumber: 15,
      },
      {
        slug: "case-study-enterprise-rag",
        category: "ml-system-design",
        title: "Case Study: Enterprise RAG & Agentic Search Platform",
        shortTitle: "6.3 Case: Enterprise RAG",
        description:
          "Hybrid BM25 + Dense Vector retrieval, Cross-Encoder reranking, semantic caching, and RAGAS evals.",
        badge: "Case Study",
        readingTime: "16 min",
        stageNumber: 16,
      },
      {
        slug: "case-study-dynamic-eta",
        category: "ml-system-design",
        title: "Case Study: Dynamic ETA & Surge Pricing Engine",
        shortTitle: "6.4 Case: Dynamic ETA",
        description:
          "Uber-scale H3 hexagonal spatial indexing, Spatio-Temporal GNNs, calibration, and feedback-loop control.",
        badge: "Case Study",
        readingTime: "16 min",
        stageNumber: 17,
      },
    ],
  },
];

export function getAllTopics(): TopicItem[] {
  return CURRICULUM.flatMap((cat) => cat.topics);
}

export function getTopicBySlug(
  category: string,
  slug: string
): { categoryGroup: CategoryGroup; topic: TopicItem } | null {
  const categoryGroup = CURRICULUM.find((c) => c.id === category);
  if (!categoryGroup) return null;
  const topic = categoryGroup.topics.find((t) => t.slug === slug);
  if (!topic) return null;
  return { categoryGroup, topic };
}

export function getAdjacentTopics(category: string, slug: string): {
  prev: TopicItem | null;
  next: TopicItem | null;
} {
  const all = getAllTopics();
  const idx = all.findIndex((t) => t.category === category && t.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? all[idx - 1] : null,
    next: idx < all.length - 1 ? all[idx + 1] : null,
  };
}
