export type Visualizer3DType =
  | "gradient-descent"
  | "neural-network"
  | "system-monoliths"
  | "agent-orbit";

export interface ShojiTopicData {
  slug: string;
  title: string;
  crispTheory: string;
  formulaTex: string;
  pythonCode: string;
  points: string[];
  visualizer: Visualizer3DType;
  systemArchId?:
    | "netflix-recsys"
    | "fraud-detection"
    | "enterprise-rag"
    | "dynamic-eta";
}

export interface TempleWingSpec {
  id: string;
  stage: string;
  kanji: string;
  wingName: string;
  subtitle: string;
  categorySlug: string;
  /** Coordinates aligned directly to src/golden-temple/layout.js */
  buildingPos: [number, number, number];
  cameraPos: [number, number, number];
  lookAtPos: [number, number, number];
  lanternPos: [number, number, number];
  shojiPos: [number, number, number];
  shojiRotY: number;
  vizPos: [number, number, number];
  accentColor: string;
  topics: ShojiTopicData[];
}

export const TEMPLE_WINGS: TempleWingSpec[] = [
  {
    id: "python-libraries",
    stage: "Stage 01",
    kanji: "壱",
    wingName: "South Gate (Chūmon) · Python",
    subtitle: "Pythonic Data Engineering, NumPy Broadcasting & PyTorch Autograd",
    categorySlug: "python-libraries",
    buildingPos: [10, 0, 46],
    cameraPos: [10, 4.4, 59],
    lookAtPos: [10, 3.2, 44],
    lanternPos: [14.5, 0.5, 42],
    shojiPos: [4.2, 3.6, 43],
    shojiRotY: 0.35,
    vizPos: [15.5, 2.5, 42],
    accentColor: "#ef4444",
    topics: [
      {
        slug: "python-foundations",
        title: "Pythonic Streaming & Scientific Computing",
        crispTheory:
          "Use lazy generators (yield) for O(1) RAM streaming, sets/dicts for O(1) vocabulary lookups, and dataclasses for type-safe ML configs. Synthesizing Python.org, FreeCodeCamp (300h), Kaggle, and Real Python.",
        formulaTex: "\\text{Generator RAM} = O(1) \\quad \\text{vs.} \\quad \\text{List RAM} = O(N)",
        pythonCode: `def stream_batches(path: str, batch_size: int = 64):
    batch = []
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            batch.append(line.strip())
            if len(batch) == batch_size:
                yield batch
                batch = []`,
        points: [
          "Dict & Set lookups are O(1) amortized via hash tables.",
          "ProcessPoolExecutor bypasses the GIL for CPU-bound ETL.",
        ],
        visualizer: "neural-network",
      },
      {
        slug: "numpy-pandas",
        title: "NumPy Broadcasting & Vectorized Pandas",
        crispTheory:
          "NumPy aligns trailing dimensions right-to-left (equal or 1) for zero-loop C-speed vectorization. Slicing returns O(1) strided views.",
        formulaTex: "(N, 1, D) - (1, M, D) \\xrightarrow{\\text{broadcast}} (N, M, D)",
        pythonCode: `X_norm = (X - X.mean(axis=0, keepdims=True)) / (X.std(axis=0, keepdims=True) + 1e-8)
summary = df.groupby("merchant", observed=True)["amount"].agg(["mean", "max"])`,
        points: [
          "Avoid .iterrows(); use vectorized ufuncs or .to_numpy().",
          "Category dtypes cut Pandas string memory by 5x–20x.",
        ],
        visualizer: "gradient-descent",
      },
      {
        slug: "pytorch-internals",
        title: "PyTorch Autograd & Custom nn.Module",
        crispTheory:
          "Define-by-run dynamic DAGs record tensor ops so loss.backward() computes exact reverse-mode gradients in one pass.",
        formulaTex: "\\theta_{t+1} = \\theta_t - \\eta \\nabla_\\theta \\mathcal{L}(\\theta_t)",
        pythonCode: `optimizer.zero_grad(set_to_none=True)
loss = criterion(model(x_batch), y_batch)
loss.backward()
optimizer.step()`,
        points: [
          "Use torch.inference_mode() during eval to skip autograd graph allocation.",
          "torch.amp.autocast('cuda', dtype=torch.bfloat16) halves activation VRAM.",
        ],
        visualizer: "neural-network",
      },
    ],
  },
  {
    id: "mathematics",
    stage: "Stage 02",
    kanji: "弐",
    wingName: "Vermilion Bridge & Lotus Pond · Math",
    subtitle: "Linear Algebra (SVD), Matrix Calculus, Hessians & Information Theory",
    categorySlug: "mathematics",
    buildingPos: [10, 0, 16],
    cameraPos: [23, 5.0, 27],
    lookAtPos: [10, 2.2, 16],
    lanternPos: [14.5, 0.4, 30],
    shojiPos: [16.5, 3.6, 16],
    shojiRotY: -0.55,
    vizPos: [3.5, 2.5, 16],
    accentColor: "#f59e0b",
    topics: [
      {
        slug: "linear-algebra",
        title: "Eigendecomposition, SVD & Low-Rank LoRA",
        crispTheory:
          "SVD factorizes any m×n matrix into orthogonal rotations and singular values: A = UΣVᵀ. Truncated SVD yields the optimal rank-k approximation (Eckart-Young-Mirsky).",
        formulaTex: "A = U \\Sigma V^\\top, \\qquad \\min_{\\text{rank}(B)\\le k}\\|A - B\\|_F = \\sqrt{\\sum_{i>k}\\sigma_i^2}",
        pythonCode: `U, S, Vt = np.linalg.svd(X, full_matrices=False)
X_k = (U[:, :k] * S[:k]) @ Vt[:k, :]`,
        points: [
          "Symmetric matrices (XᵀX) have real non-negative eigenvalues.",
          "Condition number κ = σ_max / σ_min governs GD stability.",
        ],
        visualizer: "gradient-descent",
      },
      {
        slug: "calculus-optimization",
        title: "Jacobians, VJPs & Hessian Curvature",
        crispTheory:
          "Reverse-mode autodiff propagates Vector-Jacobian Products (VJPs) in O(1) backward pass for scalar losses. The Hessian's max eigenvalue sets η < 2 / λ_max.",
        formulaTex: "L(\\theta + \\delta) \\approx L(\\theta) + \\nabla L^\\top \\delta + \\frac{1}{2}\\delta^\\top H \\delta",
        pythonCode: `H = torch.autograd.functional.hessian(loss_fn, w)
max_lr = 2.0 / torch.linalg.eigvalsh(H).max()`,
        points: [
          "Gradient ∇f is perpendicular to contour level sets.",
          "Positive semi-definite Hessian (H ≽ 0) guarantees convexity.",
        ],
        visualizer: "gradient-descent",
      },
      {
        slug: "probability-stats",
        title: "MLE, MAP & KL Divergence",
        crispTheory:
          "Minimizing Cross-Entropy H(p, q) is identical to minimizing KL Divergence D_KL(p || q). A Gaussian prior in MAP equals L2 Ridge regularization.",
        formulaTex: "D_{\\mathrm{KL}}(p \\|\\, q) = \\sum_x p(x)\\log\\frac{p(x)}{q(x)} = H(p,q) - H(p)",
        pythonCode: `kl = np.sum(p * np.log(p / np.clip(q, 1e-12, 1.0)))`,
        points: [
          "Gaussian noise likelihood -> MSE loss.",
          "Bernoulli likelihood -> Binary Cross-Entropy.",
        ],
        visualizer: "gradient-descent",
      },
    ],
  },
  {
    id: "core-ml",
    stage: "Stage 03",
    kanji: "参",
    wingName: "East Viewing Pavilion · Core ML",
    subtitle: "Linear Regression, Gradient Descent Contours & XGBoost Ensembles",
    categorySlug: "core-ml",
    buildingPos: [47, 0, 18],
    cameraPos: [34, 4.8, 18],
    lookAtPos: [47, 3.0, 18],
    lanternPos: [39, 0.4, 9],
    shojiPos: [44, 3.6, 13.5],
    shojiRotY: -0.6,
    vizPos: [40, 2.5, 21.5],
    accentColor: "#eab308",
    topics: [
      {
        slug: "gradient-descent",
        title: "Gradient Descent, Momentum & AdamW",
        crispTheory:
          "Step opposite the gradient on the 3D loss surface. High condition numbers cause ravine oscillations; Momentum damps oscillations and AdamW adapts per-weight step sizes.",
        formulaTex: "\\theta_{t+1} = \\theta_t - \\eta \\nabla L(\\theta_t), \\qquad \\eta < \\frac{2}{\\lambda_{\\max}}",
        pythonCode: `for step in range(steps):
    grad = compute_grad(w)
    w = w - lr * grad  # Use stone dial in 3D to test η > 0.22!`,
        points: [
          "Try setting the 3D Learning Rate Dial above 0.22 to see divergence.",
          "AdamW decouples weight decay from adaptive second-moment scaling.",
        ],
        visualizer: "gradient-descent",
      },
      {
        slug: "linear-regression",
        title: "Ordinary Least Squares & Ridge/Lasso",
        crispTheory:
          "OLS projects y onto the column space of X so residuals are orthogonal to X. Ridge (L2) stabilizes correlated features; Lasso (L1) induces sparsity.",
        formulaTex: "w_{\\text{ridge}}^* = (X^\\top X + \\lambda I)^{-1} X^\\top y",
        pythonCode: `w_ols, *_ = np.linalg.lstsq(X, y, rcond=None)`,
        points: [
          "Xᵀ(y - Xw*) = 0 geometrically.",
          "Prefer np.linalg.solve/lstsq over explicit matrix inverse.",
        ],
        visualizer: "gradient-descent",
      },
      {
        slug: "trees-ensembles",
        title: "Random Forests & XGBoost Newton Splits",
        crispTheory:
          "XGBoost uses second-order Taylor gradients (g_i) and hessians (h_i) to compute exact optimal leaf weights and split gains.",
        formulaTex: "w_j^* = -\\frac{\\sum_{i\\in I_j} g_i}{\\sum_{i\\in I_j} h_i + \\lambda}",
        pythonCode: `pipe = make_pipeline(StandardScaler(), xgb.XGBClassifier(tree_method="hist"))`,
        points: [
          "Wrap scalers inside sklearn Pipeline to prevent CV data leakage.",
          "LightGBM leaf-wise growth excels on 10M+ tabular rows.",
        ],
        visualizer: "gradient-descent",
      },
    ],
  },
  {
    id: "deep-learning",
    stage: "Stage 04",
    kanji: "肆",
    wingName: "Five-Storey Pagoda (Gojū-no-tō) · Deep Learning",
    subtitle: "3D Neural Networks, Backpropagation & Transformer Attention",
    categorySlug: "deep-learning",
    buildingPos: [-32, 0, -8],
    cameraPos: [-12, 8.5, 12],
    lookAtPos: [-32, 9.5, -8],
    lanternPos: [-25, 0.4, -1],
    shojiPos: [-22, 5.2, -3.5],
    shojiRotY: 0.72,
    vizPos: [-22, 4.8, -11.5],
    accentColor: "#ec4899",
    topics: [
      {
        slug: "mlp-backprop",
        title: "Multi-Layer Perceptrons & 3D Backprop",
        crispTheory:
          "Orbit the glowing 3D Neural Network floating beside the 5-Tiered Pagoda. Pull the wooden Train Lever or adjust the 3D Learning Rate Dial to watch weight edges thicken and shift sign in real time!",
        formulaTex: "\\delta^{(l)} = \\big((W^{(l+1)})^\\top \\delta^{(l+1)}\\big) \\odot \\sigma'(z^{(l)})",
        pythonCode: `d_z = d_out * (z > 0)
d_W = d_z.T @ x
W -= lr * d_W`,
        points: [
          "He init (Var = 2/n_in) preserves variance across ReLU layers.",
          "Residual connections x + F(x) prevent vanishing gradients.",
        ],
        visualizer: "neural-network",
      },
      {
        slug: "transformers-attention",
        title: "Scaled Dot-Product Attention & KV-Cache",
        crispTheory:
          "Self-attention connects every token in O(1) path length. Dividing by √d_k prevents softmax saturation; KV-caching turns decode from O(T²) to O(T).",
        formulaTex: "\\operatorname{Attention}(Q,K,V) = \\operatorname{softmax}\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V",
        pythonCode: `out = F.scaled_dot_product_attention(q, k, v, is_causal=True)`,
        points: [
          "GQA shares K,V heads to slash KV-cache VRAM by 8x.",
          "FlashAttention tiles Q,K,V in GPU SRAM.",
        ],
        visualizer: "neural-network",
      },
    ],
  },
  {
    id: "agentic-ai",
    stage: "Stage 05",
    kanji: "伍",
    wingName: "Main Hall (Hondō) · Agentic AI",
    subtitle: "ReAct Tool-Calling Loops, Episodic Memory & Multi-Agent Orchestration",
    categorySlug: "agentic-ai",
    buildingPos: [10, 0, -22],
    cameraPos: [10, 6.2, -1],
    lookAtPos: [10, 5.0, -20],
    lanternPos: [6, 0.4, -4],
    shojiPos: [3.2, 4.6, -9.5],
    shojiRotY: 0.35,
    vizPos: [16.5, 3.8, -9.5],
    accentColor: "#10b981",
    topics: [
      {
        slug: "react-agent-loops",
        title: "ReAct Reasoning & Tool-Use Loops",
        crispTheory:
          "ReAct interleaves Thought → Action (Tool Call) → Observation → Final Answer, grounding LLM reasoning in deterministic environment feedback.",
        formulaTex: "\\tau_t, a_t \\sim \\pi_\\theta(\\cdot \\mid H_t), \\quad o_t = \\operatorname{Env}(a_t)",
        pythonCode: `for step in range(max_steps):
    res = llm_with_tools(history)
    if res.final_answer: return res.final_answer
    history.append(tools[res.tool](**res.args))`,
        points: [
          "Enforce max_steps and JSON-schema validation in production.",
          "Observations prevent arithmetic & state hallucinations.",
        ],
        visualizer: "agent-orbit",
      },
      {
        slug: "multi-agent-rag",
        title: "Multi-Agent Context Isolation & Memory",
        crispTheory:
          "Subagents isolate noisy tool traces in separate context windows, returning only distilled artifacts to the coordinator.",
        formulaTex: "\\text{Memory} = \\text{Working} \\cup \\text{Episodic} \\cup \\text{Semantic}",
        pythonCode: `results = await asyncio.gather(*(agent.run(task) for agent in specialists))`,
        points: [
          "Context isolation prevents 'Lost-in-the-Middle' degradation.",
          "Supervisor-worker vs. peer swarm topologies.",
        ],
        visualizer: "agent-orbit",
      },
    ],
  },
  {
    id: "ml-system-design",
    stage: "Stage 06",
    kanji: "六",
    wingName: "Bell Tower (Shōrō) · ML System Design",
    subtitle: "Netflix RecSys, Stripe Fraud Detection, Enterprise RAG & Uber Dynamic ETA",
    categorySlug: "ml-system-design",
    buildingPos: [44, 0, -30],
    cameraPos: [31, 6.2, -16],
    lookAtPos: [44, 4.0, -30],
    lanternPos: [38, 0.4, -22],
    shojiPos: [37.5, 4.0, -27],
    shojiRotY: 0.55,
    vizPos: [45.5, 2.8, -21],
    accentColor: "#38bdf8",
    topics: [
      {
        slug: "recommendation-system",
        title: "Netflix-Scale RecSys Monoliths",
        crispTheory:
          "Multi-stage funnel (10M → 500 → 50 → 20) using Two-Tower HNSW Vector Retrieval, DCN-v2 Heavy Ranker, and MMR Slate Diversity under 120ms p99.",
        formulaTex: "\\operatorname{MMR} = \\arg\\max_{i} \\big[\\lambda \\operatorname{Rel}(i) - (1-\\lambda)\\max_{j\\in S}\\operatorname{Sim}(i,j)\\big]",
        pythonCode: `u = F.normalize(user_tower(x), dim=-1)
v = F.normalize(item_tower(y), dim=-1)
candidates = hnsw_index.search(u, k=500)`,
        points: [
          "Feature Store (Redis + Iceberg) prevents training-serving skew.",
          "Click any 3D Monolith altar to inspect SLA & bottlenecks.",
        ],
        visualizer: "system-monoliths",
        systemArchId: "netflix-recsys",
      },
      {
        slug: "case-study-fraud-detection",
        title: "Case Study: Real-Time Fraud Detection",
        crispTheory:
          "Stripe-scale <50ms p99 decisioning using Kafka + Flink stateful velocity windows, Redis Online Feature Store, and async GNN embeddings + XGBoost.",
        formulaTex: "\\text{Block if } P(\\text{fraud}|x) \\cdot \\text{Amt} > (1 - P(\\text{fraud}|x)) \\cdot \\text{LTV}",
        pythonCode: `psi = np.sum((actual - expected) * np.log(actual / expected))`,
        points: [
          "Pre-compute GNN ring embeddings async to meet <50ms SLA.",
          "Monitor PSI drift every 15m due to 30–90 day chargeback delay.",
        ],
        visualizer: "system-monoliths",
        systemArchId: "fraud-detection",
      },
      {
        slug: "case-study-enterprise-rag",
        title: "Case Study: Enterprise RAG & Search",
        crispTheory:
          "Pre-filtered RBAC security, Redis Semantic Cache (>0.96 cosine), Hybrid BM25 + Dense RRF retrieval, and Cross-Encoder reranking.",
        formulaTex: "\\operatorname{RRF}(d) = \\sum_{r} \\frac{1}{60 + \\operatorname{rank}_r(d)}",
        pythonCode: `scores[doc_id] += 1.0 / (60 + rank)`,
        points: [
          "Pre-filter ACLs in Vector DB before top-K retrieval.",
          "Track RAGAS Faithfulness & Context Recall continuously.",
        ],
        visualizer: "system-monoliths",
        systemArchId: "enterprise-rag",
      },
      {
        slug: "case-study-dynamic-eta",
        title: "Case Study: Dynamic ETA & Surge Pricing",
        crispTheory:
          "Uber H3 hexagonal grid indexing + Spatio-Temporal GNN predicting residual Δ_ETA over routing baselines, with damped surge control.",
        formulaTex: "\\mathcal{L}_q(y, \\hat{y}) = \\max\\big(q(y-\\hat{y}), (q-1)(y-\\hat{y})\\big)",
        pythonCode: `pinball = np.mean(np.maximum(q * (y - y_hat), (q - 1) * (y - y_hat)))`,
        points: [
          "Hexagonal H3 neighbors are equidistant (unlike squares).",
          "Predict residual Δ_ETA rather than raw ETA from scratch.",
        ],
        visualizer: "system-monoliths",
        systemArchId: "dynamic-eta",
      },
    ],
  },
];
