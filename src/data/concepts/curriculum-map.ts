import type { CurriculumTrackId } from "../../lib/concepts/types.ts";

export interface CurriculumTrackMeta {
  id: CurriculumTrackId;
  order: number;
  title: string;
  legacyModuleIds: string[];
  description: string;
  disclaimer?: string;
}

export interface CurriculumConceptNode {
  slug: string;
  order: number;
  track: CurriculumTrackId;
  legacyModuleId: string;
  title: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estimatedMinutes: number;
  prerequisites: string[];
  katanaPart: "hilt" | "blade" | "edge" | "full" | "engraving";
  summary: string;
}

export const CURRICULUM_TRACKS: readonly CurriculumTrackMeta[] = [
  {
    id: "python-basics",
    order: 1,
    title: "01 · Python Basics",
    legacyModuleIds: ["python-libraries"],
    description: "Variables, control flow, functions, collections, file I/O, and clean Pythonic idioms.",
  },
  {
    id: "intermediate-python-dsa",
    order: 2,
    title: "02 · Intermediate Python & DSA",
    legacyModuleIds: ["python-libraries"],
    description: "OOP, generators, complexity, trees, graphs, dynamic programming, and heaps for ML.",
  },
  {
    id: "numpy-pandas-viz",
    order: 3,
    title: "03 · NumPy, Pandas & Visualisation",
    legacyModuleIds: ["python-libraries"],
    description: "Vectorized arrays, broadcasting, tabular joins/groupbys, and Matplotlib EDA.",
  },
  {
    id: "mathematics",
    order: 4,
    title: "04 · Mathematics for ML",
    legacyModuleIds: ["mathematics"],
    description: "Linear algebra, multivariable calculus, probability, statistics, and optimization.",
  },
  {
    id: "classical-ml",
    order: 5,
    title: "05 · Classical Machine Learning",
    legacyModuleIds: ["classical-ml"],
    description: "Regression, regularization, trees, ensembles, SVMs, clustering, and evaluation metrics.",
  },
  {
    id: "deep-learning",
    order: 6,
    title: "06 · Deep Learning",
    legacyModuleIds: ["deep-learning"],
    description: "MLPs, backprop, normalization, CNNs, RNNs, attention, VAEs, and diffusion.",
  },
  {
    id: "transformers-llms-mlops",
    order: 7,
    title: "07 · Transformers, LLMs, Agentic AI & MLOps",
    legacyModuleIds: ["deep-learning", "agentic-ai", "system-design"],
    description: "Self-attention, LoRA fine-tuning, RAG, MCP tool loops, multi-agent systems, and serving.",
  },
  {
    id: "quant-trading",
    order: 8,
    title: "08 · Quantitative Finance & Algorithmic Trading",
    legacyModuleIds: ["mathematics", "system-design"],
    description:
      "Time series, returns/risk, portfolio theory, options pricing, microstructure, backtesting without lookahead bias, and ML for trading.",
    disclaimer: "Educational only, not financial advice.",
  },
];

const c = (
  order: number,
  slug: string,
  track: CurriculumTrackId,
  legacyModuleId: string,
  title: string,
  difficulty: CurriculumConceptNode["difficulty"],
  estimatedMinutes: number,
  prerequisites: string[],
  katanaPart: CurriculumConceptNode["katanaPart"],
  summary: string
): CurriculumConceptNode => ({
  order,
  slug,
  track,
  legacyModuleId,
  title,
  difficulty,
  estimatedMinutes,
  prerequisites,
  katanaPart,
  summary,
});

export const CURRICULUM_MAP: readonly CurriculumConceptNode[] = [
  // Track 1: Python Basics
  c(1, "python-variables-types", "python-basics", "python-libraries", "Variables, Types & Expressions", "Beginner", 15, [], "hilt", "Core primitives, numeric operators, string formatting, and truthiness."),
  c(2, "python-control-flow", "python-basics", "python-libraries", "Control Flow & Loops", "Beginner", 20, ["python-variables-types"], "hilt", "Conditionals, for/while loops, enumerate, zip, and comprehensions."),
  c(3, "python-functions-scope", "python-basics", "python-libraries", "Functions, Scope & Lambdas", "Beginner", 20, ["python-control-flow"], "hilt", "Parameters, *args/**kwargs, closures, and pure helper functions."),
  c(4, "python-collections", "python-basics", "python-libraries", "Lists, Dicts, Sets & Tuples", "Beginner", 25, ["python-control-flow"], "hilt", "Hash tables, slicing, mutability, and O(1) lookup patterns."),
  c(5, "python-files-exceptions", "python-basics", "python-libraries", "Files, JSON & Exceptions", "Beginner", 20, ["python-functions-scope", "python-collections"], "hilt", "Context managers, safe file parsing, and structured error handling."),

  // Track 2: Intermediate Python & DSA
  c(6, "python-oop-dataclasses", "intermediate-python-dsa", "python-libraries", "OOP, Classes & Dataclasses", "Intermediate", 25, ["python-functions-scope", "python-collections"], "hilt", "Custom objects, dunder methods, dataclasses, and clean model abstractions."),
  c(7, "python-generators-iterators", "intermediate-python-dsa", "python-libraries", "Iterators, Generators & Streaming", "Intermediate", 25, ["python-oop-dataclasses"], "hilt", "Lazy evaluation with yield for memory-safe dataset pipelines."),
  c(8, "dsa-big-o-two-pointers", "intermediate-python-dsa", "python-libraries", "Big-O Complexity & Two Pointers", "Intermediate", 25, ["python-collections"], "hilt", "Time/space analysis, sliding windows, and in-place array scans."),
  c(9, "dsa-trees-graphs", "intermediate-python-dsa", "python-libraries", "Trees, Tries & Graph Traversal", "Intermediate", 30, ["dsa-big-o-two-pointers"], "hilt", "BFS, DFS, topological sort, and DAG dependencies."),
  c(10, "dsa-dynamic-programming", "intermediate-python-dsa", "python-libraries", "Dynamic Programming & Heaps", "Advanced", 35, ["dsa-trees-graphs"], "hilt", "Memoization, tabulation, Viterbi-style states, and priority queues."),

  // Track 3: NumPy, Pandas & Visualisation
  c(11, "numpy-arrays-broadcasting", "numpy-pandas-viz", "python-libraries", "NumPy Arrays, Views & Broadcasting", "Beginner", 25, ["python-collections"], "hilt", "Contiguous memory strides, vectorization, and shape broadcasting rules."),
  c(12, "numpy-linear-algebra-ops", "numpy-pandas-viz", "python-libraries", "Vectorized Matrix Ops & Einstein Sum", "Intermediate", 25, ["numpy-arrays-broadcasting"], "hilt", "Dot products, batched matmul, einsum, and numerical stability."),
  c(13, "pandas-dataframes-groupby", "numpy-pandas-viz", "python-libraries", "Pandas DataFrames, GroupBy & Joins", "Beginner", 30, ["numpy-arrays-broadcasting", "python-files-exceptions"], "hilt", "Indexing, missing-data hygiene, group aggregations, and merge keys."),
  c(14, "matplotlib-eda-plotting", "numpy-pandas-viz", "python-libraries", "Matplotlib & Exploratory Visualization", "Beginner", 25, ["pandas-dataframes-groupby"], "hilt", "Line/scatter/hist plots, subplots, distributions, and correlation checks."),

  // Track 4: Mathematics for ML
  c(15, "vectors-norms-projections", "mathematics", "mathematics", "Vectors, Norms & Orthogonal Projections", "Beginner", 25, ["numpy-arrays-broadcasting"], "blade", "Dot product geometry, L1/L2 norms, cosine similarity, and subspaces."),
  c(16, "matrices-linear-transforms", "mathematics", "mathematics", "Matrices as Linear Transformations", "Intermediate", 30, ["vectors-norms-projections"], "blade", "Column space, rank, determinants, and solving Ax = b."),
  c(17, "eigenvalues-svd-pca", "mathematics", "mathematics", "Eigenvalues, Eigenvectors & SVD", "Intermediate", 35, ["matrices-linear-transforms", "numpy-linear-algebra-ops"], "blade", "Spectral decomposition, Singular Value Decomposition, and low-rank PCA."),
  c(18, "multivariable-calculus-chain-rule", "mathematics", "mathematics", "Gradients, Jacobians & Chain Rule", "Intermediate", 30, ["vectors-norms-projections"], "blade", "Partial derivatives, directional gradients, and vector-Jacobian products."),
  c(19, "probability-bayes-distributions", "mathematics", "mathematics", "Probability, Bayes' Theorem & Distributions", "Beginner", 30, ["numpy-arrays-broadcasting"], "blade", "Conditional probability, Gaussian/Bernoulli laws, and conjugate updates."),
  c(20, "statistics-mle-hypothesis", "mathematics", "mathematics", "Expectation, Variance, MLE & Hypothesis Testing", "Intermediate", 30, ["probability-bayes-distributions"], "blade", "Maximum likelihood estimation, confidence intervals, and p-values."),
  c(21, "gradient-descent", "mathematics", "mathematics", "Gradient Descent", "Intermediate", 30, ["multivariable-calculus-chain-rule"], "blade", "First-order iterative minimization, learning rates, and convergence."),
  c(22, "convex-optimization-adam", "mathematics", "mathematics", "Convexity, Momentum, RMSProp & Adam", "Advanced", 35, ["gradient-descent"], "blade", "Convexity guarantees, condition numbers, and adaptive preconditioning."),

  // Track 5: Classical ML
  c(23, "linear-regression", "classical-ml", "classical-ml", "Linear Regression & Normal Equation", "Beginner", 30, ["gradient-descent", "matrices-linear-transforms"], "blade", "OLS closed-form vs GD, residual diagnostics, and R²."),
  c(24, "regularization-ridge-lasso", "classical-ml", "classical-ml", "Bias-Variance, Ridge (L2) & Lasso (L1)", "Intermediate", 30, ["linear-regression"], "blade", "Shrinkage geometry, sparsity, and cross-validated regularization."),
  c(25, "logistic-regression", "classical-ml", "classical-ml", "Logistic Regression & Cross-Entropy", "Beginner", 30, ["linear-regression", "probability-bayes-distributions"], "blade", "Sigmoid odds, log-loss derivation, and calibrated probabilities."),
  c(26, "classification-metrics", "classical-ml", "classical-ml", "Precision, Recall, ROC-AUC & PR Curves", "Beginner", 25, ["logistic-regression"], "blade", "Threshold tradeoffs, class imbalance, and F1 vs PR-AUC."),
  c(27, "decision-trees", "classical-ml", "classical-ml", "Decision Trees (Gini & Entropy Splits)", "Intermediate", 30, ["classification-metrics"], "blade", "Greedy information gain, pruning, and axis-aligned boundaries."),
  c(28, "random-forests-gbdt", "classical-ml", "classical-ml", "Random Forests & Gradient Boosted Trees", "Intermediate", 35, ["decision-trees", "gradient-descent"], "blade", "Bagging variance reduction vs sequential residual boosting (XGBoost/LightGBM)."),
  c(29, "svm-kernel-trick", "classical-ml", "classical-ml", "Support Vector Machines & Kernels", "Intermediate", 30, ["convex-optimization-adam", "classification-metrics"], "blade", "Maximum margin hyperplanes, hinge loss, and RBF kernel trick."),
  c(30, "kmeans-pca-clustering", "classical-ml", "classical-ml", "K-Means, DBSCAN & Dimensionality Reduction", "Intermediate", 30, ["eigenvalues-svd-pca"], "blade", "Expectation-maximization style clustering, elbow checks, and PCA."),

  // Track 6: Deep Learning
  c(31, "perceptron-mlp", "deep-learning", "deep-learning", "Perceptrons, MLPs & Activations", "Intermediate", 30, ["logistic-regression", "gradient-descent"], "edge", "Universal approximation, ReLU/GELU activations, and forward passes."),
  c(32, "backpropagation-autograd", "deep-learning", "deep-learning", "Backpropagation & Reverse-Mode Autograd", "Intermediate", 35, ["perceptron-mlp", "multivariable-calculus-chain-rule"], "edge", "Computation graphs, local Jacobians, and vanishing/exploding gradients."),
  c(33, "batchnorm-layernorm-dropout", "deep-learning", "deep-learning", "BatchNorm, LayerNorm & Initialization", "Intermediate", 30, ["backpropagation-autograd"], "edge", "Xavier/Kaiming init, internal covariate stability, and dropout."),
  c(34, "cnn-convolutions", "deep-learning", "deep-learning", "Convolutional Neural Networks (CNNs)", "Intermediate", 35, ["backpropagation-autograd"], "edge", "Spatial receptive fields, stride/padding, pooling, and ResNet skip links."),
  c(35, "rnn-lstm-sequences", "deep-learning", "deep-learning", "RNNs, LSTMs & BPTT", "Intermediate", 35, ["backpropagation-autograd"], "edge", "Recurrent hidden state, forget/input gates, and gradient clipping."),
  c(36, "autoencoders-vae-diffusion", "deep-learning", "deep-learning", "VAEs & Diffusion Fundamentals", "Advanced", 40, ["cnn-convolutions", "statistics-mle-hypothesis"], "edge", "ELBO reparameterization trick, noise schedules, and score matching."),

  // Track 7: Transformers, LLMs, Agentic AI & MLOps
  c(37, "scaled-dot-product-attention", "transformers-llms-mlops", "deep-learning", "Scaled Dot-Product & Multi-Head Attention", "Intermediate", 35, ["rnn-lstm-sequences", "matrices-linear-transforms"], "edge", "Q/K/V projections, √d_k scaling, causal masks, and multi-head subspaces."),
  c(38, "transformer-architecture", "transformers-llms-mlops", "deep-learning", "Transformer Blocks, RoPE & KV Cache", "Advanced", 40, ["scaled-dot-product-attention", "batchnorm-layernorm-dropout"], "edge", "Pre-norm residuals, rotary positional embeddings, and autoregressive KV caching."),
  c(39, "llm-pretraining-lora", "transformers-llms-mlops", "deep-learning", "LLM Tokenization, LoRA & QLoRA Fine-Tuning", "Advanced", 35, ["transformer-architecture"], "edge", "BPE tokenization, low-rank adapter matrices ΔW = BA, and 4-bit quantization."),
  c(40, "rag-vector-search", "transformers-llms-mlops", "agentic-ai", "Embeddings, Chunking & Hybrid RAG", "Intermediate", 30, ["vectors-norms-projections", "transformer-architecture"], "full", "Dense + BM25 retrieval, reranking, and grounded citation evaluation."),
  c(41, "agent-loops-mcp", "transformers-llms-mlops", "agentic-ai", "ReAct Agent Loops, Tool Calling & MCP", "Intermediate", 35, ["rag-vector-search"], "full", "Structured tool schemas, Model Context Protocol, memory, and multi-agent routing."),
  c(42, "mlops-serving-monitoring", "transformers-llms-mlops", "system-design", "MLOps: Serving, Drift & Eval Harnesses", "Intermediate", 35, ["random-forests-gbdt", "agent-loops-mcp"], "full", "Dockerized inference, data/concept drift, offline/online evals, and rollbacks."),

  // Track 8: Quant Trading (Educational only, not financial advice)
  c(43, "quant-returns-sharpe", "quant-trading", "mathematics", "Simple vs Log Returns, Volatility & Sharpe", "Intermediate", 30, ["statistics-mle-hypothesis", "pandas-dataframes-groupby"], "engraving", "Compounding log returns, annualized volatility, drawdown, and Sharpe/Sortino."),
  c(44, "quant-time-series-stationarity", "quant-trading", "mathematics", "Stationarity, Autocorrelation & AR/GARCH", "Intermediate", 35, ["quant-returns-sharpe"], "engraving", "ADF tests, differencing, volatility clustering, and spurious regression traps."),
  c(45, "quant-portfolio-markowitz", "quant-trading", "mathematics", "Portfolio Theory, Covariance & Efficient Frontier", "Intermediate", 35, ["quant-returns-sharpe", "eigenvalues-svd-pca"], "engraving", "Mean-variance optimization, covariance shrinkage, and risk parity."),
  c(46, "quant-options-black-scholes", "quant-trading", "mathematics", "Options Pricing, Black-Scholes & The Greeks", "Advanced", 40, ["probability-bayes-distributions", "quant-returns-sharpe"], "engraving", "Risk-neutral pricing, Delta/Gamma/Theta/Vega hedging, and implied vol."),
  c(47, "quant-market-microstructure", "quant-trading", "system-design", "Order Books, Slippage & Execution (TWAP/VWAP)", "Advanced", 35, ["quant-returns-sharpe", "dsa-dynamic-programming"], "engraving", "Limit order books, bid-ask spread, market impact, and execution schedules."),
  c(48, "quant-backtesting-walk-forward", "quant-trading", "system-design", "Backtesting, Lookahead Bias & Walk-Forward CV", "Advanced", 40, ["quant-time-series-stationarity", "random-forests-gbdt"], "engraving", "Purged walk-forward validation, transaction costs, and regime robustness."),
];
