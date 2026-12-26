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
  cp02_stl: { file: "/manim/CP02STLComplexityScene.mp4", sceneName: "CP02STLComplexityScene", title: "STL Containers & Asymptotic Growth", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · O(n log n) vs O(n^2) scaling." },
  cp03_math: { file: "/manim/CP03MathModularScene.mp4", sceneName: "CP03MathModularScene", title: "Modular Arithmetic & Euclidean GCD", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Recursive Euclidean reduction." },
  cp04_prefix: { file: "/manim/CP04PrefixHashingScene.mp4", sceneName: "CP04PrefixHashingScene", title: "Prefix Sums & Rolling Polynomial Hash", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · O(1) range sum queries." },
  cp05_twoptr: { file: "/manim/CP05TwoPointersWindowScene.mp4", sceneName: "CP05TwoPointersWindowScene", title: "Two Pointers & Sliding Window", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Monotonic O(N) window traversal." },
  cp07_rec: { file: "/manim/CP07RecursionBacktrackScene.mp4", sceneName: "CP07RecursionBacktrackScene", title: "Recursion & Backtracking Search Tree", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · State tree & early pruning." },
  cp08_greedy: { file: "/manim/CP08GreedyIntervalScene.mp4", sceneName: "CP08GreedyIntervalScene", title: "Greedy Interval Scheduling", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Earliest finish time optimality." },
  cp09_dnc: { file: "/manim/CP09DivideConquerMergeScene.mp4", sceneName: "CP09DivideConquerMergeScene", title: "Divide & Conquer Merge Tree", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · O(n log n) split & merge." },
  cp12_trees: { file: "/manim/CP12TreesBinaryLiftingScene.mp4", sceneName: "CP12TreesBinaryLiftingScene", title: "Trees & Binary Lifting (LCA)", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · 2^k ancestor jump table." },
  cp14_comb: { file: "/manim/CP14CombinatoricsPascalScene.mp4", sceneName: "CP14CombinatoricsPascalScene", title: "Combinatorics & Pascal's Identity", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · O(1) nCr mod P queries." },
  cp15_dsu: { file: "/manim/CP15DSUUnionFindScene.mp4", sceneName: "CP15DSUUnionFindScene", title: "Disjoint Set Union (Path Compression)", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Amortized O(alpha(N)) unions." },
  cp20_game: { file: "/manim/CP20GameTheoryNimScene.mp4", sceneName: "CP20GameTheoryNimScene", title: "Game Theory & Nim-Sum XOR", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Sprague-Grundy XOR invariant." },
  q01_math: { file: "/manim/Q01MathFoundationsScene.mp4", sceneName: "Q01MathFoundationsScene", title: "Quant Math Foundations & Convexity", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Jensen's inequality & gamma." },
  q03_calc: { file: "/manim/Q03CalculusTaylorScene.mp4", sceneName: "Q03CalculusTaylorScene", title: "Taylor Series & Delta-Gamma Expansion", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · First vs second-order fit." },
  q04_prob: { file: "/manim/Q04ProbabilityBayesScene.mp4", sceneName: "Q04ProbabilityBayesScene", title: "Bayesian Updating (Prior -> Posterior)", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Conditioning beliefs on data." },
  q05_stat: { file: "/manim/Q05StatisticsCLTScene.mp4", sceneName: "Q05StatisticsCLTScene", title: "Central Limit Theorem & Standard Error", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Sample mean convergence." },
  q10_mkt: { file: "/manim/Q10FinancialMarketsPayoffScene.mp4", sceneName: "Q10FinancialMarketsPayoffScene", title: "Financial Markets Linear & Collar Payoffs", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Spot vs bounded risk." },
  q11_bond: { file: "/manim/Q11BondYieldConvexityScene.mp4", sceneName: "Q11BondYieldConvexityScene", title: "Fixed Income Price-Yield Convexity", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Duration tangent vs bond curve." },
  q15_ts: { file: "/manim/Q15TimeSeriesARIMAGARCHScene.mp4", sceneName: "Q15TimeSeriesARIMAGARCHScene", title: "Time Series Volatility Clustering (GARCH)", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Regime-dependent variance." },
  q18_ic: { file: "/manim/Q18FactorAlphaICScene.mp4", sceneName: "Q18FactorAlphaICScene", title: "Fundamental Law of Active Management", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · IR ~ IC * sqrt(Breadth)." },
  q21_spsc: { file: "/manim/Q21LockFreeRingBufferScene.mp4", sceneName: "Q21LockFreeRingBufferScene", title: "Low-Latency Lock-Free SPSC Ring Buffer", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Cache-line aligned atomics." },
  q22_vol: { file: "/manim/Q22VolSurfaceSmileScene.mp4", sceneName: "Q22VolSurfaceSmileScene", title: "Implied Volatility Smile & Skew", caption: "Rendered with 3b1b/manim (ManimGL v1.7.2) · Strike-dependent implied vol." },
};

export function resolveManimClip(hint: string, schoolId?: string): ManimClipMeta {
  const s = `${schoolId || ""} ${hint}`.toLowerCase();
  // Exact module-id matches for 100% 1-to-1 CP & Quant coverage
  if (/02-stl-complexity/.test(s)) return CLIPS.cp02_stl;
  if (/03-math-cp/.test(s)) return CLIPS.cp03_math;
  if (/04-arrays-strings-hashing/.test(s)) return CLIPS.cp04_prefix;
  if (/05-two-pointers-sliding-window/.test(s)) return CLIPS.cp05_twoptr;
  if (/07-recursion-backtracking/.test(s)) return CLIPS.cp07_rec;
  if (/08-greedy/.test(s)) return CLIPS.cp08_greedy;
  if (/09-divide-conquer/.test(s)) return CLIPS.cp09_dnc;
  if (/12-trees-binary-lifting/.test(s)) return CLIPS.cp12_trees;
  if (/14-combinatorics/.test(s)) return CLIPS.cp14_comb;
  if (/15-advanced-ds/.test(s)) return CLIPS.cp15_dsu;
  if (/20-advanced-cp/.test(s)) return CLIPS.cp20_game;
  if (/01-math-foundations/.test(s)) return CLIPS.q01_math;
  if (/03-calculus/.test(s)) return CLIPS.q03_calc;
  if (/04-probability/.test(s)) return CLIPS.q04_prob;
  if (/05-statistics/.test(s)) return CLIPS.q05_stat;
  if (/10-financial-markets/.test(s)) return CLIPS.q10_mkt;
  if (/11-financial-math/.test(s)) return CLIPS.q11_bond;
  if (/15-time-series/.test(s)) return CLIPS.q15_ts;
  if (/18-quant-research/.test(s)) return CLIPS.q18_ic;
  if (/21-low-latency/.test(s)) return CLIPS.q21_spsc;
  if (/22-advanced-quant/.test(s)) return CLIPS.q22_vol;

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

export function resolveManimPlaylist(hint: string, schoolId?: string): ManimClipMeta[] {
  const primary = resolveManimClip(hint, schoolId);
  const s = `${schoolId || ""} ${hint}`.toLowerCase();
  const extras: ManimClipMeta[] = [];

  // Multi-animation pairings for rich multi-concept topics
  if (/black.?scholes|option|greek|derivative|12-derivatives/.test(s)) {
    extras.push(CLIPS.ito_lemma, CLIPS.monte_carlo, CLIPS.q22_vol);
  } else if (/ito|stochastic|brownian|13-stochastic|14-stochastic/.test(s)) {
    extras.push(CLIPS.ito, CLIPS.monte_carlo, CLIPS.black_scholes);
  } else if (/markowitz|portfolio|sharpe|17-portfolio/.test(s)) {
    extras.push(CLIPS.stat_arb, CLIPS.walk_forward);
  } else if (/walk.?forward|backtest|20-algo|hft|twap|microstructure|19-market/.test(s)) {
    extras.push(CLIPS.lob, CLIPS.hft_twap, CLIPS.walk_forward);
  } else if (/segment|fenwick|16-segtree/.test(s)) {
    extras.push(CLIPS.segtree, CLIPS.fenwick, CLIPS.cp04_prefix);
  } else if (/dijkstra|graph|flow|11-graph|19-network/.test(s)) {
    extras.push(CLIPS.dijkstra, CLIPS.flow, CLIPS.cp12_trees);
  } else if (/dp\b|dynamic|knapsack|10-dynamic/.test(s)) {
    extras.push(CLIPS.dp, CLIPS.cp07_rec, CLIPS.cp08_greedy);
  } else if (/binary.?search|sort|06-binary|05-two/.test(s)) {
    extras.push(CLIPS.binary_search, CLIPS.cp05_twoptr, CLIPS.cp09_dnc);
  } else if (/backprop|neural|deep.?learning/.test(s)) {
    extras.push(CLIPS.backprop, CLIPS.gradient, CLIPS.cnn);
  } else if (/attention|transformer|llm|agent/.test(s)) {
    extras.push(CLIPS.attention, CLIPS.backprop, CLIPS.latency);
  } else if (/matrix|svd|linear.?alg|math/.test(s)) {
    extras.push(CLIPS.matrix, CLIPS.svd, CLIPS.q03_calc);
  } else if (/ml|tree|regression|gradient/.test(s)) {
    extras.push(CLIPS.gradient, CLIPS.regression, CLIPS.trees);
  } else if (/cpp|c\+\+|low.?latency|21-low/.test(s)) {
    extras.push(CLIPS.cpp, CLIPS.q21_spsc, CLIPS.cp02_stl);
  }

  const seen = new Set<string>([primary.file]);
  const list: ManimClipMeta[] = [primary];
  for (const clip of extras) {
    if (!seen.has(clip.file)) {
      seen.add(clip.file);
      list.push(clip);
    }
    if (list.length >= 3) break;
  }
  return list;
}
