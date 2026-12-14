export interface ManimClipMeta {
  file: string;
  sceneName: string;
  title: string;
  caption: string;
}

const CLIPS: Record<string, ManimClipMeta> = {
  matrix: {
    file: "/manim/MatrixTransformScene.mp4",
    sceneName: "MatrixTransformScene",
    title: "Linear Transformation & Basis Vectors",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Basis vectors i-hat & j-hat under matrix A.",
  },
  svd: {
    file: "/manim/SVDDimensionScene.mp4",
    sceneName: "SVDDimensionScene",
    title: "Singular Value Decomposition (U Sigma V^T)",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Unit circle mapped to principal axes.",
  },
  gradient: {
    file: "/manim/GradientDescentScene.mp4",
    sceneName: "GradientDescentScene",
    title: "Gradient Descent Optimization",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Iterative step theta <- theta - lr * grad.",
  },
  regression: {
    file: "/manim/LinearRegressionScene.mp4",
    sceneName: "LinearRegressionScene",
    title: "Least Squares Residuals & Statistical Fit",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Minimizing vertical squared errors.",
  },
  trees: {
    file: "/manim/DecisionTreeSplitScene.mp4",
    sceneName: "DecisionTreeSplitScene",
    title: "Decision Trees & Ensemble Splits",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Recursive feature threshold partitioning.",
  },
  backprop: {
    file: "/manim/BackpropChainRuleScene.mp4",
    sceneName: "BackpropChainRuleScene",
    title: "Backpropagation Chain Rule",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Forward activation pass and reverse gradient flow.",
  },
  cnn: {
    file: "/manim/ConvolutionFilterScene.mp4",
    sceneName: "ConvolutionFilterScene",
    title: "2D Convolution & Receptive Fields",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Sliding filter kernel across feature grid.",
  },
  attention: {
    file: "/manim/AttentionSoftmaxScene.mp4",
    sceneName: "AttentionSoftmaxScene",
    title: "Scaled Dot-Product Attention & Softmax",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Attention probability distribution over tokens.",
  },
  python: {
    file: "/manim/PythonMemoryModelScene.mp4",
    sceneName: "PythonMemoryModelScene",
    title: "Python Names, References & Heap Objects",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · How variable names bind to mutable objects.",
  },
  cpp: {
    file: "/manim/CppPointersRAIIScene.mp4",
    sceneName: "CppPointersRAIIScene",
    title: "C++ Stack Lifetime & RAII Ownership",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Deterministic heap cleanup on scope exit.",
  },
  binary_search: {
    file: "/manim/BinarySearchScene.mp4",
    sceneName: "BinarySearchScene",
    title: "Binary Search Interval Halving",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · O(log n) search space elimination.",
  },
  dp: {
    file: "/manim/DynamicProgrammingScene.mp4",
    sceneName: "DynamicProgrammingScene",
    title: "Dynamic Programming State Transitions",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Bottom-up table reuse of overlapping subproblems.",
  },
  segtree: {
    file: "/manim/SegmentTreeScene.mp4",
    sceneName: "SegmentTreeScene",
    title: "Segment Tree Range Queries & Updates",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Hierarchical O(log n) range aggregation.",
  },
  dijkstra: {
    file: "/manim/DijkstraGraphScene.mp4",
    sceneName: "DijkstraGraphScene",
    title: "Dijkstra Shortest Path Relaxation",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Greedy min-heap edge relaxation.",
  },
  black_scholes: {
    file: "/manim/BlackScholesPayoffScene.mp4",
    sceneName: "BlackScholesPayoffScene",
    title: "European Call Payoff & Black-Scholes Value",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Intrinsic kink vs time-value curve.",
  },
  ito: {
    file: "/manim/RandomWalkItoScene.mp4",
    sceneName: "RandomWalkItoScene",
    title: "Geometric Brownian Motion & Itô Diffusion",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Sample paths of dS = mu S dt + sigma S dW.",
  },
  markowitz: {
    file: "/manim/MarkowitzFrontierScene.mp4",
    sceneName: "MarkowitzFrontierScene",
    title: "Markowitz Efficient Frontier & Tangency",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Risk-return trade-off and Capital Market Line.",
  },
  walk_forward: {
    file: "/manim/WalkForwardBacktestScene.mp4",
    sceneName: "WalkForwardBacktestScene",
    title: "Purged Walk-Forward Validation",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Train / embargo / out-of-sample timeline.",
  },
  drift: {
    file: "/manim/DriftPSIScene.mp4",
    sceneName: "DriftPSIScene",
    title: "Distribution Shift & Population Stability Index",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Baseline vs shifted production distribution.",
  },
  latency: {
    file: "/manim/LatencyTailScene.mp4",
    sceneName: "LatencyTailScene",
    title: "Serving Tail Latency (P50 vs P99)",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Queueing delay in tail distributions.",
  },
  fenwick: {
    file: "/manim/FenwickTreeBITScene.mp4",
    sceneName: "FenwickTreeBITScene",
    title: "Fenwick Tree (Binary Indexed Tree)",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · O(log n) prefix sums & point updates via idx & -idx.",
  },
  flow: {
    file: "/manim/NetworkFlowDinicScene.mp4",
    sceneName: "NetworkFlowDinicScene",
    title: "Dinic Max-Flow (Level Graph + Blocking Flow)",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · BFS level layering & DFS augmenting paths.",
  },
  kmp: {
    file: "/manim/KMPStringMatchingScene.mp4",
    sceneName: "KMPStringMatchingScene",
    title: "KMP String Matching & Prefix Function",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Linear O(N + M) pattern matching via pi[] failure links.",
  },
  geometry: {
    file: "/manim/ConvexHullGeometryScene.mp4",
    sceneName: "ConvexHullGeometryScene",
    title: "Monotone Chain Convex Hull",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · O(n log n) orientation-based hull construction.",
  },
  number_theory: {
    file: "/manim/NumberTheorySieveModScene.mp4",
    sceneName: "NumberTheorySieveModScene",
    title: "Sieve of Eratosthenes & Modular Arithmetic",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · O(n log log n) primes & Fermat modular inverse.",
  },
  ito_lemma: {
    file: "/manim/StochasticCalculusItoLemmaScene.mp4",
    sceneName: "StochasticCalculusItoLemmaScene",
    title: "Stochastic Calculus & Itô's Lemma",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Quadratic variation (dW)^2 = dt & -0.5 sigma^2 drift.",
  },
  stat_arb: {
    file: "/manim/PortfolioStatArbCointegrationScene.mp4",
    sceneName: "PortfolioStatArbCointegrationScene",
    title: "Statistical Arbitrage & Cointegration",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Stationary spread z-score mean reversion.",
  },
  lob: {
    file: "/manim/OrderBookMicrostructureScene.mp4",
    sceneName: "OrderBookMicrostructureScene",
    title: "Market Microstructure & Limit Order Book",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Bid/ask depth, spread cost & market impact.",
  },
  monte_carlo: {
    file: "/manim/MonteCarloVarianceReductionScene.mp4",
    sceneName: "MonteCarloVarianceReductionScene",
    title: "Monte Carlo & Antithetic Variance Reduction",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Paired (+Z, -Z) sample paths.",
  },
  hft_twap: {
    file: "/manim/HFTExecutionTWAPScene.mp4",
    sceneName: "HFTExecutionTWAPScene",
    title: "Optimal Execution (TWAP / VWAP / Almgren-Chriss)",
    caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Child-order slicing to reduce impact.",
  },
};

export function resolveManimClip(hint: string, schoolId?: string): ManimClipMeta {
  const s = `${schoolId || ""} ${hint}`.toLowerCase();
  if (/twap|vwap|execution|almgren|hft/.test(s)) return CLIPS.hft_twap;
  if (/order.?book|lob\b|microstructure|bid.?ask|spread/.test(s)) return CLIPS.lob;
  if (/cointegrat|stat.?arb|pairs|mean.?rever|ornstein/.test(s)) return CLIPS.stat_arb;
  if (/monte.?carlo|antithetic|variance.?reduction/.test(s)) return CLIPS.monte_carlo;
  if (/ito|stochastic.?calc|quadratic.?variation|brownian/.test(s)) return CLIPS.ito_lemma;
  if (/black.?scholes|option|greek|derivative|implied/.test(s)) return CLIPS.black_scholes;
  if (/markowitz|portfolio|sharpe|frontier/.test(s)) return CLIPS.markowitz;
  if (/walk.?forward|backtest|time.?series|slippage/.test(s)) return CLIPS.walk_forward;
  if (/fenwick|bit\b|binary.?indexed/.test(s)) return CLIPS.fenwick;
  if (/flow|dinic|edmonds|bipartite|matching|hungarian/.test(s)) return CLIPS.flow;
  if (/kmp|aho|corasick|suffix|trie|manacher|string.?alg/.test(s)) return CLIPS.kmp;
  if (/geometry|convex.?hull|polygon|sweep/.test(s)) return CLIPS.geometry;
  if (/sieve|prime|number.?theory|modinv|totient|crt|gcd/.test(s)) return CLIPS.number_theory;
  if (/segment|range.?query|segtree/.test(s)) return CLIPS.segtree;
  if (/dijkstra|graph|shortest|tree|lca/.test(s)) return CLIPS.dijkstra;
  if (/dp\b|dynamic|knapsack|coin|lis\b/.test(s)) return CLIPS.dp;
  if (/binary.?search|sort|two.?pointer|sliding/.test(s)) return CLIPS.binary_search;
  if (/cpp|c\+\+|raii|pointer|low.?latency|stl/.test(s)) return CLIPS.cpp;
  if (/python/.test(s)) return CLIPS.python;
  if (/attention|transformer|llm|rag|agent|softmax/.test(s)) return CLIPS.attention;
  if (/cnn|convol|vision/.test(s)) return CLIPS.cnn;
  if (/backprop|neural|deep.?learning/.test(s)) return CLIPS.backprop;
  if (/tree|forest|gbdt|xgb|ensemble/.test(s)) return CLIPS.trees;
  if (/regression|ols|data.?science|stat|bayes/.test(s)) return CLIPS.regression;
  if (/svd|pca|dimension/.test(s)) return CLIPS.svd;
  if (/matrix|linear.?alg|eigen|math/.test(s)) return CLIPS.matrix;
  if (/drift|psi|test|eval/.test(s)) return CLIPS.drift;
  if (/latency|deploy|serving|p99|research/.test(s)) return CLIPS.latency;
  if (/quant/.test(s)) return CLIPS.black_scholes;
  if (/cp|dsa/.test(s)) return CLIPS.binary_search;
  return CLIPS.gradient;
}
