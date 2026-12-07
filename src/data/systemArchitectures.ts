import type { Edge, Node } from "@xyflow/react";

export interface SystemNodeDetail {
  id: string;
  title: string;
  layer: string;
  sla: string;
  crispTheory: string;
  bottlenecks: string[];
  mathTradeoffs: string[];
}

export interface SystemArchitectureSpec {
  id: string;
  title: string;
  subtitle: string;
  globalSla: string;
  nodes: Node[];
  edges: Edge[];
  details: Record<string, SystemNodeDetail>;
}

const NODE_STYLE_BASE = {
  borderRadius: "12px",
  padding: "10px 14px",
  fontSize: "12px",
  fontWeight: 600,
  color: "#f4f4f5",
  background: "#18181b",
  border: "1px solid #3f3f46",
  width: 190,
  textAlign: "center" as const,
};

export const SYSTEM_ARCHITECTURES: Record<string, SystemArchitectureSpec> = {
  "netflix-recsys": {
    id: "netflix-recsys",
    title: "Large-Scale Recommendation System (Netflix Scale)",
    subtitle:
      "Multi-stage retrieval & ranking funnel serving 250M+ users under 120ms p99 latency. Click any node to inspect.",
    globalSla: "p99 < 120ms · 50k QPS",
    nodes: [
      {
        id: "gateway",
        position: { x: 20, y: 140 },
        data: { label: "API Gateway & Context" },
        style: { ...NODE_STYLE_BASE, borderColor: "#6366f1" },
      },
      {
        id: "feature-store",
        position: { x: 260, y: 30 },
        data: { label: "Feature Store (Redis + Feast)" },
        style: { ...NODE_STYLE_BASE, borderColor: "#10b981" },
      },
      {
        id: "vector-db",
        position: { x: 260, y: 240 },
        data: { label: "Vector DB (HNSW / Two-Tower)" },
        style: { ...NODE_STYLE_BASE, borderColor: "#f59e0b" },
      },
      {
        id: "heavy-ranker",
        position: { x: 520, y: 140 },
        data: { label: "Heavy Ranker (DCN-v2)" },
        style: { ...NODE_STYLE_BASE, borderColor: "#ec4899" },
      },
      {
        id: "reranker",
        position: { x: 760, y: 140 },
        data: { label: "Re-Ranker & Diversity (MMR)" },
        style: { ...NODE_STYLE_BASE, borderColor: "#8b5cf6" },
      },
      {
        id: "kafka",
        position: { x: 520, y: 290 },
        data: { label: "Kafka Event Bus & Offline Train" },
        style: { ...NODE_STYLE_BASE, borderColor: "#0ea5e9" },
      },
    ],
    edges: [
      { id: "e1", source: "gateway", target: "feature-store", animated: true },
      { id: "e2", source: "gateway", target: "vector-db", animated: true },
      { id: "e3", source: "feature-store", target: "heavy-ranker", animated: true },
      { id: "e4", source: "vector-db", target: "heavy-ranker", animated: true },
      { id: "e5", source: "heavy-ranker", target: "reranker", animated: true },
      { id: "e6", source: "reranker", target: "kafka", animated: false },
      { id: "e7", source: "kafka", target: "feature-store", animated: false },
    ],
    details: {
      gateway: {
        id: "gateway",
        title: "API Gateway & Context Hydrator",
        layer: "Edge / Orchestration",
        sla: "p99 < 8ms · 50k QPS",
        crispTheory:
          "Terminates TLS, authenticates user_id, extracts real-time request context (device, locale, time-of-day), and fans out parallel RPCs to Candidate Generation and the Online Feature Store.",
        bottlenecks: [
          "Tail-latency amplification (fan-out across 5+ downstream microservices).",
          "Cold-start anonymous sessions lacking historical user_id embeddings.",
        ],
        mathTradeoffs: [
          "Fan-out tail latency: P(all k RPCs < T) = (1 - p)^k; hedged requests reduce p99 by ~35% at 5% extra compute.",
          "Timeout budget allocation: 15ms Retrieval + 45ms Heavy Ranker + 15ms Re-Ranker.",
        ],
      },
      "feature-store": {
        id: "feature-store",
        title: "Online/Offline Feature Store (Redis + Iceberg)",
        layer: "Data & Feature Plane",
        sla: "p99 < 10ms · 200k reads/s",
        crispTheory:
          "Guarantees training-serving parity by computing streaming aggregations once and materializing them to low-latency Redis (online) and Apache Iceberg/Parquet (offline training).",
        bottlenecks: [
          "Hot-key contention for viral titles or celebrity profiles.",
          "Point-in-time correctness (preventing data leakage during offline joins).",
        ],
        mathTradeoffs: [
          "Memory vs. Precision: storing 128-dim user embeddings in FP16 vs INT8 halves Redis RAM (64GB -> 32GB) with <0.1% NDCG drop.",
          "Sliding window approximations (HyperLogLog / Count-Min Sketch) trade exactness for O(1) memory.",
        ],
      },
      "vector-db": {
        id: "vector-db",
        title: "Candidate Generation (Two-Tower + HNSW Vector DB)",
        layer: "Stage 1: Retrieval (10M -> 500)",
        sla: "p99 < 18ms · Recall@500 > 0.94",
        crispTheory:
          "Encodes users u(x) and items v(y) into a shared d-dimensional inner-product space. Retrieves top-500 candidates from 10M+ items in sub-linear time using Hierarchical Navigable Small World (HNSW) graphs.",
        bottlenecks: [
          "HNSW index memory footprint (graph edges + vectors must fit in RAM).",
          "In-batch negative sampling popularity bias during Two-Tower training.",
        ],
        mathTradeoffs: [
          "Complexity: Brute-force O(N·d) vs HNSW O(log N · d · efSearch).",
          "LogQ correction in softmax loss: s(u,v) - log P(v) prevents popular items from dominating gradients.",
        ],
      },
      "heavy-ranker": {
        id: "heavy-ranker",
        title: "Multi-Task Heavy Ranker (DCN-v2 / MMoE)",
        layer: "Stage 2: Scoring (500 -> 50)",
        sla: "p99 < 45ms · Batch=500",
        crispTheory:
          "Scores the 500 candidates using high-order feature crosses (Deep & Cross Network) and Multi-gate Mixture-of-Experts (MMoE) to jointly predict P(Click), P(WatchTime > 5m), and P(ThumbsUp).",
        bottlenecks: [
          "Scoring 500 user-item pairs per request is compute-bound on GPU/CPU.",
          "Cross-feature explosion without low-rank factorization.",
        ],
        mathTradeoffs: [
          "Scalarization of multi-task objectives: Score = w₁·P(click) + w₂·E[watch_time] - w₃·P(skip).",
          "DCN-v2 low-rank cross layers reduce parameters from O(d²) to O(2·d·r) where r ≪ d.",
        ],
      },
      reranker: {
        id: "reranker",
        title: "Re-Ranker & Diversity (MMR / Slate Optimization)",
        layer: "Stage 3: Business Logic (50 -> 20)",
        sla: "p99 < 12ms",
        crispTheory:
          "Prevents homogeneous slates (e.g., 10 identical sequels) using Maximal Marginal Relevance (MMR) or Determinantal Point Processes (DPP), and enforces freshness/fairness constraints.",
        bottlenecks: [
          "Greedy iterative selection is O(K² · N) for slate size K.",
          "Feedback loops amplifying filter bubbles.",
        ],
        mathTradeoffs: [
          "MMR objective: argmax [λ · Rel(i) - (1 - λ) · max_{j∈S} Sim(i, j)] balances relevance vs. diversity.",
          "Epsilon-greedy / Thompson Sampling injects controlled exploration (5% traffic) to debias future training data.",
        ],
      },
      kafka: {
        id: "kafka",
        title: "Kafka Event Bus & Continuous Training Loop",
        layer: "Feedback & MLOps Plane",
        sla: "End-to-end freshness < 5 min",
        crispTheory:
          "Captures impressions, clicks, and dwell-time events. Joins logged propensity scores with outcomes for counterfactual evaluation and incremental model retraining.",
        bottlenecks: [
          "Delayed feedback: users may watch a recommended movie 3 days later.",
          "Position bias in logged click data.",
        ],
        mathTradeoffs: [
          "Inverse Propensity Scoring (IPS): L_IPS = Σ (y_i / p_i) · ℓ(ŷ_i, y_i) debiases position bias, but high variance if p_i is small (clipped IPS).",
        ],
      },
    },
  },

  "fraud-detection": {
    id: "fraud-detection",
    title: "Case Study: Real-Time Fraud Detection & Risk Scoring",
    subtitle:
      "FinTech payment authorization pipeline (Stripe-scale) enforcing sub-50ms p99 decisioning with zero false-negative tolerance.",
    globalSla: "p99 < 50ms · 99.99% Availability",
    nodes: [
      {
        id: "payment-api",
        position: { x: 20, y: 140 },
        data: { label: "Payment Auth Gateway" },
        style: { ...NODE_STYLE_BASE, borderColor: "#6366f1" },
      },
      {
        id: "flink",
        position: { x: 250, y: 40 },
        data: { label: "Kafka + Flink Stateful Windows" },
        style: { ...NODE_STYLE_BASE, borderColor: "#0ea5e9" },
      },
      {
        id: "redis-fs",
        position: { x: 250, y: 240 },
        data: { label: "Redis Online Feature Store" },
        style: { ...NODE_STYLE_BASE, borderColor: "#10b981" },
      },
      {
        id: "ensemble",
        position: { x: 510, y: 140 },
        data: { label: "Ensemble (XGBoost + GNN)" },
        style: { ...NODE_STYLE_BASE, borderColor: "#f59e0b" },
      },
      {
        id: "decision",
        position: { x: 750, y: 140 },
        data: { label: "Policy Engine & Shadow Canary" },
        style: { ...NODE_STYLE_BASE, borderColor: "#ec4899" },
      },
    ],
    edges: [
      { id: "f1", source: "payment-api", target: "flink", animated: true },
      { id: "f2", source: "payment-api", target: "redis-fs", animated: true },
      { id: "f3", source: "flink", target: "redis-fs", animated: true },
      { id: "f4", source: "redis-fs", target: "ensemble", animated: true },
      { id: "f5", source: "ensemble", target: "decision", animated: true },
    ],
    details: {
      "payment-api": {
        id: "payment-api",
        title: "Payment Authorization Gateway",
        layer: "Ingress & Synchronous Path",
        sla: "p99 < 50ms end-to-end",
        crispTheory:
          "Receives card/merchant transaction payloads and synchronously blocks checkout until a Risk Score ∈ [0, 1] is returned. Emits async events to Kafka.",
        bottlenecks: [
          "Timeout must fail-safe (fallback to deterministic rules if ML exceeds 45ms).",
        ],
        mathTradeoffs: [
          "Asymmetric cost matrix: False Negative (missed fraud) costs $100+ chargeback; False Positive (blocked valid user) costs ~$3–$15 LTV.",
        ],
      },
      flink: {
        id: "flink",
        title: "Kafka + Apache Flink Stateful Aggregator",
        layer: "Streaming Feature Compute",
        sla: "State update < 15ms",
        crispTheory:
          "Computes velocity features in real-time sliding windows (e.g., `tx_count_last_5m`, `unique_cards_per_device_1h`) using RocksDB-backed Flink state.",
        bottlenecks: [
          "Out-of-order events and watermark lag during traffic spikes.",
          "RocksDB checkpointing I/O spikes.",
        ],
        mathTradeoffs: [
          "Tumbling vs. Sliding windows: 1-minute hop on 1-hour window requires 60x panes unless using incremental associative monoids.",
        ],
      },
      "redis-fs": {
        id: "redis-fs",
        title: "Redis Cluster Online Feature Store",
        layer: "Low-Latency State",
        sla: "p99 < 4ms",
        crispTheory:
          "Serves pre-computed Flink velocity features and entity-level risk embeddings via pipelined MGET calls.",
        bottlenecks: [
          "Merchant flash-sales causing single-shard hot keys.",
        ],
        mathTradeoffs: [
          "TTL eviction vs. memory cost: keeping 30-day entity histories vs. 7-day compressed summaries.",
        ],
      },
      ensemble: {
        id: "ensemble",
        title: "XGBoost + Graph Neural Network Ensemble",
        layer: "Inference Engine (ONNX / Triton)",
        sla: "p99 < 14ms",
        crispTheory:
          "Combines tabular XGBoost (fast, strong on velocity/amount features) with pre-computed GraphSAGE node embeddings capturing fraud rings sharing devices/IPs.",
        bottlenecks: [
          "Real-time multi-hop GNN traversal is too slow for 50ms SLA; solved by async graph embedding updates + fast tabular fusion.",
        ],
        mathTradeoffs: [
          "Focal Loss / Class-weighted Log-Loss handles extreme 0.1% fraud prevalence without destroying probability calibration.",
        ],
      },
      decision: {
        id: "decision",
        title: "Policy Engine & Shadow Canary",
        layer: "Decision & Monitoring",
        sla: "p99 < 3ms",
        crispTheory:
          "Maps calibrated risk probability to Approve / 3DS Challenge / Block. Routes 5% traffic to Shadow/Canary models and monitors PSI drift & chargeback label delay (30–90 days).",
        bottlenecks: [
          "Delayed ground-truth labels: chargebacks arrive weeks after transaction.",
        ],
        mathTradeoffs: [
          "Expected Value threshold: Block if P(fraud) · Amount > Margin_Loss; Challenge (3DS) in the middle band.",
        ],
      },
    },
  },

  "enterprise-rag": {
    id: "enterprise-rag",
    title: "Case Study: Enterprise RAG & Agentic Search Platform",
    subtitle:
      "Perplexity-scale hybrid retrieval, cross-encoder reranking, semantic caching, and hallucination guardrails.",
    globalSla: "p95 TTFT < 650ms · Zero Unauthorized Data Leak",
    nodes: [
      {
        id: "query-router",
        position: { x: 20, y: 140 },
        data: { label: "Query Router & ACL Filter" },
        style: { ...NODE_STYLE_BASE, borderColor: "#6366f1" },
      },
      {
        id: "sem-cache",
        position: { x: 250, y: 35 },
        data: { label: "Semantic Cache (Redis)" },
        style: { ...NODE_STYLE_BASE, borderColor: "#10b981" },
      },
      {
        id: "hybrid-ret",
        position: { x: 250, y: 240 },
        data: { label: "Hybrid Search (BM25 + Dense)" },
        style: { ...NODE_STYLE_BASE, borderColor: "#f59e0b" },
      },
      {
        id: "rerank-ce",
        position: { x: 510, y: 140 },
        data: { label: "Cross-Encoder Reranker" },
        style: { ...NODE_STYLE_BASE, borderColor: "#ec4899" },
      },
      {
        id: "llm-guard",
        position: { x: 750, y: 140 },
        data: { label: "LLM + Citation Guardrails" },
        style: { ...NODE_STYLE_BASE, borderColor: "#8b5cf6" },
      },
    ],
    edges: [
      { id: "r1", source: "query-router", target: "sem-cache", animated: true },
      { id: "r2", source: "query-router", target: "hybrid-ret", animated: true },
      { id: "r3", source: "hybrid-ret", target: "rerank-ce", animated: true },
      { id: "r4", source: "rerank-ce", target: "llm-guard", animated: true },
      { id: "r5", source: "sem-cache", target: "llm-guard", animated: false },
    ],
    details: {
      "query-router": {
        id: "query-router",
        title: "Query Rewriter & Document ACL Filter",
        layer: "Security & Intent Layer",
        sla: "p95 < 25ms",
        crispTheory:
          "Enforces RBAC/ACL metadata filters BEFORE vector search (preventing unauthorized document leakage) and classifies whether the query needs RAG, SQL tool, or direct answer.",
        bottlenecks: [
          "Post-filtering ACLs can return 0 results; pre-filtering with bitsets in Qdrant/Milvus is required.",
        ],
        mathTradeoffs: [
          "HyDE (Hypothetical Document Embeddings) improves recall by ~8% on ambiguous queries at the cost of +150ms extra LLM call.",
        ],
      },
      "sem-cache": {
        id: "sem-cache",
        title: "Semantic Cache (Cosine Similarity > 0.96)",
        layer: "Cost & Latency Shield",
        sla: "p95 < 12ms on hit",
        crispTheory:
          "Embeds incoming query and checks if a semantically equivalent query was answered recently within the same ACL scope, bypassing expensive LLM generation.",
        bottlenecks: [
          "False cache hits on queries differing by a single negation or date ('2024' vs '2025').",
        ],
        mathTradeoffs: [
          "Threshold τ = 0.96 balances 30% LLM cost savings against <0.5% false-hit risk.",
        ],
      },
      "hybrid-ret": {
        id: "hybrid-ret",
        title: "Hybrid Retrieval (BM25 Sparse + Dense Embeddings)",
        layer: "Stage 1 Retrieval (Top-50)",
        sla: "p95 < 45ms",
        crispTheory:
          "Dense bi-encoders capture semantic meaning; BM25 captures exact product SKUs, error codes, and proper nouns. Merged via Reciprocal Rank Fusion (RRF).",
        bottlenecks: [
          "Chunk size dilemma: small chunks (256 tokens) have sharp embeddings but lose surrounding context.",
        ],
        mathTradeoffs: [
          "RRF score: RRF(d) = Σ 1 / (k + rank_i(d)) with k=60 avoids uncalibrated score normalization between BM25 and cosine similarity.",
        ],
      },
      "rerank-ce": {
        id: "rerank-ce",
        title: "Cross-Encoder Reranker (BGE-Reranker / Cohere)",
        layer: "Stage 2 Precision Filter (50 -> 6)",
        sla: "p95 < 90ms on GPU",
        crispTheory:
          "Jointly attends across [Query; Document] pairs for the top 50 chunks, dramatically boosting precision@6 before stuffing the LLM context window.",
        bottlenecks: [
          "Cross-encoders are O(N) forward passes per query—cannot scale beyond ~50-100 candidates.",
        ],
        mathTradeoffs: [
          "Context-window noise reduction: passing 6 high-precision chunks beats 30 noisy chunks ('Lost in the Middle' phenomenon).",
        ],
      },
      "llm-guard": {
        id: "llm-guard",
        title: "Grounded LLM Generation & RAGAS Guardrails",
        layer: "Generation & Verification",
        sla: "TTFT < 400ms · Faithfulness > 0.95",
        crispTheory:
          "Streams cited responses and runs lightweight NLI/entailment checks (faithfulness & PII redaction) asynchronously or per-sentence.",
        bottlenecks: [
          "KV-cache memory pressure during concurrent long-context streaming.",
        ],
        mathTradeoffs: [
          "RAGAS Faithfulness = |Supported Claims| / |Total Claims| tracked continuously on golden eval sets.",
        ],
      },
    },
  },

  "dynamic-eta": {
    id: "dynamic-eta",
    title: "Case Study: Dynamic ETA & Surge Pricing Engine",
    subtitle:
      "Uber-scale spatio-temporal ML system combining H3 hexagonal indexing, GNNs, and feedback-loop control.",
    globalSla: "p99 < 80ms · 100k+ Geo Updates/s",
    nodes: [
      {
        id: "gps-stream",
        position: { x: 20, y: 140 },
        data: { label: "GPS & Trip Telemetry" },
        style: { ...NODE_STYLE_BASE, borderColor: "#0ea5e9" },
      },
      {
        id: "h3-index",
        position: { x: 250, y: 40 },
        data: { label: "H3 Hexagonal Grid Index" },
        style: { ...NODE_STYLE_BASE, borderColor: "#10b981" },
      },
      {
        id: "graph-builder",
        position: { x: 250, y: 240 },
        data: { label: "Road & Supply/Demand Graph" },
        style: { ...NODE_STYLE_BASE, borderColor: "#f59e0b" },
      },
      {
        id: "st-gnn",
        position: { x: 510, y: 140 },
        data: { label: "Spatio-Temporal GNN + GBDT" },
        style: { ...NODE_STYLE_BASE, borderColor: "#ec4899" },
      },
      {
        id: "surge-ctrl",
        position: { x: 750, y: 140 },
        data: { label: "Calibration & Surge Controller" },
        style: { ...NODE_STYLE_BASE, borderColor: "#6366f1" },
      },
    ],
    edges: [
      { id: "u1", source: "gps-stream", target: "h3-index", animated: true },
      { id: "u2", source: "gps-stream", target: "graph-builder", animated: true },
      { id: "u3", source: "h3-index", target: "st-gnn", animated: true },
      { id: "u4", source: "graph-builder", target: "st-gnn", animated: true },
      { id: "u5", source: "st-gnn", target: "surge-ctrl", animated: true },
    ],
    details: {
      "gps-stream": {
        id: "gps-stream",
        title: "Driver GPS & Map-Matching Stream",
        layer: "High-Throughput Ingestion",
        sla: "100k+ pings/sec",
        crispTheory:
          "Ingests noisy lat/lng pings every 4 seconds, snaps coordinates to road segments via Hidden Markov Model (HMM) map-matching, and filters outliers.",
        bottlenecks: [
          "Urban canyon GPS multipath noise causing false road-segment jumps.",
        ],
        mathTradeoffs: [
          "HMM Viterbi decoding trades 200ms buffering window for 99.2% road-segment accuracy.",
        ],
      },
      "h3-index": {
        id: "h3-index",
        title: "Uber H3 Hierarchical Hexagonal Index",
        layer: "Spatial Partitioning",
        sla: "O(1) cell lookup",
        crispTheory:
          "Discretizes the globe into uniform hexagonal cells (resolution 7–9) so every neighbor is equidistant—unlike square grids where diagonal neighbors are √2 farther.",
        bottlenecks: [
          "Boundary cliff effects where two adjacent riders fall into different surge hexagons.",
        ],
        mathTradeoffs: [
          "Spatial smoothing across k-ring neighbors (k=1: 7 hexes) eliminates sharp price cliffs.",
        ],
      },
      "graph-builder": {
        id: "graph-builder",
        title: "Dynamic Road & Supply/Demand Graph",
        layer: "Graph Feature Plane",
        sla: "Refresh every 30s",
        crispTheory:
          "Maintains edge weights (live segment speed) and node attributes (open drivers, active rider requests, weather) across city road networks.",
        bottlenecks: [
          "Sparse segments at 3 AM have zero recent probe vehicles.",
        ],
        mathTradeoffs: [
          "Bayesian shrinkage blends live segment speed with historical time-of-week prior when probe count n < 5.",
        ],
      },
      "st-gnn": {
        id: "st-gnn",
        title: "Spatio-Temporal GNN + GBDT Residual Predictor",
        layer: "Dual-Model Inference",
        sla: "p99 < 35ms",
        crispTheory:
          "Routing engine computes baseline Dijkstra/Contraction-Hierarchy ETA; ML model predicts the *residual* Δ_ETA using road-graph message passing + LightGBM.",
        bottlenecks: [
          "Predicting raw ETA from scratch fails on unseen long-distance routes; predicting residual Δ_ETA generalizes cleanly.",
        ],
        mathTradeoffs: [
          "Quantile Loss (Pinball Loss at q=0.50 and q=0.90) gives both median ETA and uncertainty bounds for rider trust.",
        ],
      },
      "surge-ctrl": {
        id: "surge-ctrl",
        title: "Price Elasticity Calibration & Feedback Control",
        layer: "Marketplace Equilibrium",
        sla: "p99 < 10ms",
        crispTheory:
          "Estimates rider conversion elasticity and driver repositioning response. Uses PID-like damping and explore-exploit bandits to avoid runaway surge oscillation.",
        bottlenecks: [
          "Performative prediction: showing high surge suppresses demand, which alters the next training dataset.",
        ],
        mathTradeoffs: [
          "Constrained optimization: Maximize marketplace throughput subject to Surge ∈ [1.0, 3.5] and |ΔSurge/min| ≤ 0.3.",
        ],
      },
    },
  },
};
