import type { ConceptDefinition } from "../../lib/concepts/types.ts";
import { buildConcept, makePractice, drawChalkStateBoxes } from "./concept-factory.ts";

export const TRANSFORMERS_LLMS_MLOPS_CONCEPTS: readonly ConceptDefinition[] = [
  buildConcept({
    slug: "scaled-dot-product-attention",
    title: "Scaled Dot-Product & Multi-Head Self-Attention",
    subtitle: "Letting every token dynamically query and aggregate information from all other tokens.",
    trackId: "transformers-llms-mlops",
    moduleNumber: 7,
    order: 1,
    difficulty: "intermediate",
    estimatedMinutes: 30,
    prerequisites: ["matrices-linear-transforms", "logistic-regression"],
    nextConceptSlug: "transformer-architecture",
    intuition: "Instead of compressing a sentence into one fixed RNN vector, self-attention lets each token send a Query (Q) to match against every token's Key (K), then take a softmax-weighted average of their Values (V).",
    realWorldExample: "Resolving pronouns like 'it' in 'The trophy didn't fit in the suitcase because it was too big.'",
    formalMath: "\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{Q K^T}{\\sqrt{d_k}} + M\\right) V",
    mathDefinitions: [
      { symbol: "Q, K, V", meaning: "Query, Key, Value matrices (T × d_k)" },
      { symbol: "\\sqrt{d_k}", meaning: "Scaling factor preventing softmax saturation as d_k grows" },
      { symbol: "M", meaning: "Causal mask (-inf above diagonal) for autoregressive generation" },
    ],
    diagramMermaid: `flowchart LR
  Q["Q"] & K["K^T"] --> SC["Scores = QK^T / sqrt(d_k)"]
  SC --> MASK["+ Causal Mask"] --> SM["Weights = softmax(...)"]
  SM & V["V"] --> OUT["Output = Weights @ V"]`,
    flowchartSteps: [
      { id: "n1", label: "Similarity scores", detail: "scores = (Q @ K.T) / sqrt(d_k)" },
      { id: "n2", label: "Apply causal mask", detail: "Set future positions j > i to -inf" },
      { id: "n3", label: "Softmax & aggregate", detail: "weights = softmax(scores); out = weights @ V" },
    ],
    pseudocode: [
      "scores = (Q @ K.T) / sqrt(d_k)",
      "if causal: scores[future] = -inf",
      "weights = softmax(scores, axis=-1)",
      "out = weights @ V",
    ],
    params: [
      { key: "dk", label: "Head Dim d_k", min: 4, max: 128, step: 4, defaultValue: 64 },
    ],
    buildTrace: (p) => {
      const dk = Math.round(p.dk ?? 64), scale = 1 / Math.sqrt(dk);
      return [
        { step: 0, pseudocodeLine: 1, flowchartNodeId: "n1", explanation: `d_k=${dk} -> divide dot products by sqrt(${dk})=${Math.sqrt(dk).toFixed(2)} (scale=${scale.toFixed(4)}).`, variables: { dk, scale: Number(scale.toFixed(4)) } },
        { step: 1, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: "Softmax rows sum to 1.0; multiply by V to mix context.", variables: { row_sum: 1.0 } },
      ];
    },
    scratchCode: `import numpy as np

def attention(Q, K, V, causal=False):
    d_k = Q.shape[-1]
    scores = (Q @ K.T) / np.sqrt(d_k)
    if causal:
        mask = np.triu(np.ones_like(scores), k=1) * -1e9
        scores = scores + mask
    scores -= scores.max(axis=-1, keepdims=True)
    w = np.exp(scores) / np.exp(scores).sum(axis=-1, keepdims=True)
    return w @ V, w

Q = np.array([[1.0, 0.0], [0.0, 1.0]])
out, w = attention(Q, Q, np.array([[10.0, 0.0], [0.0, 20.0]]), causal=True)
print("Causal weights:\\n", np.round(w, 3))`,
    libraryCode: `import numpy as np
# Causal upper-triangular mask
T = 4
mask = np.triu(np.full((T, T), -np.inf), k=1)
print("Causal mask (0=attend, -inf=blocked):\\n", mask)`,
    appliedQuestions: [
      { title: "Why Divide by sqrt(d_k)?", situation: "Var(q · k) = d_k when entries have unit variance.", mathOrLogic: "Large dot products push softmax into near-zero gradient plateaus", solutionSteps: ["Dividing by sqrt(d_k) restores unit variance."], finalResult: "Keeps softmax gradients healthy." },
      { title: "Quadratic Complexity", situation: "Sequence length T = 32,768.", mathOrLogic: "Q @ K^T is T × T -> O(T^2) memory & compute", solutionSteps: ["FlashAttention tiles Q,K,V in SRAM to avoid O(T^2) HBM."], finalResult: "Exact attention in O(T) memory." },
      { title: "Multi-Head Benefit", situation: "Why split d_model=512 into 8 heads of 64?", mathOrLogic: "Each head attends to different relationships (syntax, coreference, position)", solutionSteps: ["Concatenate head outputs and project with W_O."], finalResult: "Richer subspace representations." },
    ],
    practice: [
      makePractice("sdpa-1", "Stable Softmax 2D", "easy", "Implement row-wise `softmax(X)` subtracting row max.", "Use `axis=-1, keepdims=True`.", "import numpy as np\ndef softmax(X):\n    pass\n", "import numpy as np\ndef softmax(X):\n    X = np.asarray(X, float)\n    e = np.exp(X - X.max(axis=-1, keepdims=True))\n    return e / e.sum(axis=-1, keepdims=True)\n", "Row sums to 1", "p = softmax([[1.0, 2.0, 3.0]])\nassert np.allclose(p.sum(axis=-1), [1.0])", "Shift invariant", "assert np.allclose(softmax([[1000., 1001.]]), softmax([[0., 1.]]))"),
      makePractice("sdpa-2", "Scaled Dot-Product Attention", "easy", "Return `(output, weights)` for `Q, K, V`.", "Scale by `sqrt(Q.shape[-1])`.", "import numpy as np\ndef sdpa(Q, K, V):\n    pass\n", "import numpy as np\ndef sdpa(Q, K, V):\n    Q, K, V = np.asarray(Q, float), np.asarray(K, float), np.asarray(V, float)\n    s = (Q @ K.T) / np.sqrt(Q.shape[-1])\n    e = np.exp(s - s.max(axis=-1, keepdims=True))\n    w = e / e.sum(axis=-1, keepdims=True)\n    return (w @ V, w)\n", "Shapes", "Q = np.ones((3, 4)); V = np.eye(3)\nout, w = sdpa(Q, Q, V)\nassert out.shape == (3, 3) and np.allclose(w.sum(axis=-1), 1.0)", "Uniform when equal", "assert np.allclose(w, 1/3)"),
      makePractice("sdpa-3", "Causal Masked Attention", "medium", "Add causal mask so token `i` cannot attend to `j > i`.", "Use `np.triu(..., k=1)` with `-1e9`.", "import numpy as np\ndef causal_sdpa(Q, K, V):\n    pass\n", "import numpy as np\ndef causal_sdpa(Q, K, V):\n    Q, K, V = np.asarray(Q, float), np.asarray(K, float), np.asarray(V, float)\n    T = Q.shape[0]\n    s = (Q @ K.T) / np.sqrt(Q.shape[-1])\n    s = s + np.triu(np.full((T, T), -1e9), k=1)\n    e = np.exp(s - s.max(axis=-1, keepdims=True))\n    w = e / e.sum(axis=-1, keepdims=True)\n    return (w @ V, w)\n", "Zero upper triangle", "Q = np.ones((4, 2)); _, w = causal_sdpa(Q, Q, Q)\nassert np.allclose(np.triu(w, k=1), 0.0)", "Token 0 attends to self", "assert abs(w[0, 0] - 1.0) < 1e-6"),
      makePractice("sdpa-4", "KV Cache Step", "medium", "Given single query `q (1, d)` and cached `K_cache, V_cache (T, d)`, append new `(k_new, v_new)` and return `(out, K_new, V_new)`.", "Concatenate along axis 0.", "import numpy as np\ndef kv_cache_step(q, k_new, v_new, K_cache, V_cache):\n    pass\n", "import numpy as np\ndef kv_cache_step(q, k_new, v_new, K_cache, V_cache):\n    Kc = np.vstack([K_cache, k_new])\n    Vc = np.vstack([V_cache, v_new])\n    s = (q @ Kc.T) / np.sqrt(q.shape[-1])\n    e = np.exp(s - s.max(axis=-1, keepdims=True))\n    w = e / e.sum(axis=-1, keepdims=True)\n    return (w @ Vc, Kc, Vc)\n", "Cache grows by 1", "q = np.ones((1, 2)); k = np.ones((1, 2)); v = np.ones((1, 2))\nout, Kc, Vc = kv_cache_step(q, k, v, np.zeros((3, 2)), np.zeros((3, 2)))\nassert Kc.shape == (4, 2) and out.shape == (1, 2)", "Valid probs", "assert np.all(np.isfinite(out))"),
      makePractice("sdpa-5", "Multi-Head Split & Merge", "hard", "Reshape `(T, d_model)` into `(n_heads, T, d_head)` and back.", "Transpose axes `(1, 0, 2)` after reshape.", "import numpy as np\ndef split_heads(X, n_heads):\n    pass\ndef merge_heads(H):\n    pass\n", "import numpy as np\ndef split_heads(X, n_heads):\n    T, D = X.shape\n    return X.reshape(T, n_heads, D // n_heads).transpose(1, 0, 2)\ndef merge_heads(H):\n    nh, T, dh = H.shape\n    return H.transpose(1, 0, 2).reshape(T, nh * dh)\n", "Round-trip", "X = np.arange(24.0).reshape(3, 8)\nH = split_heads(X, 4)\nassert H.shape == (4, 3, 2) and np.allclose(merge_heads(H), X)", "2 heads", "assert split_heads(X, 2).shape == (2, 3, 4)"),
    ],
    commonMistakes: ["Forgetting the causal mask during decoder training.", "Scaling by `d_k` instead of `sqrt(d_k)`."],
    quiz: [{ question: "Why do we divide QK^T by sqrt(d_k)?", options: ["To make attention O(T)", "To keep dot-product variance near 1 so softmax doesn't saturate", "To enforce causality", "To reduce parameters"], correctIndex: 1, explanation: "Dot products of unit-variance d_k-dim vectors have variance d_k; dividing by sqrt(d_k) normalizes variance to 1." }],
    cheatSheet: ["Attn = softmax(QK^T/sqrt(d_k) + M) V", "Causal mask = -inf above diagonal", "KV cache avoids recomputing past K,V"],
    interviewQuestions: ["Explain FlashAttention's IO-awareness.", "Compare MHA, MQA (Multi-Query), and GQA (Grouped-Query Attention)."],
  }),

  buildConcept({
    slug: "transformer-architecture",
    title: "Transformer Architecture, RoPE & SwiGLU",
    subtitle: "Putting Pre-LN, rotary embeddings, attention, and gated MLPs together into modern LLMs.",
    trackId: "transformers-llms-mlops",
    moduleNumber: 7,
    order: 2,
    difficulty: "intermediate",
    estimatedMinutes: 30,
    prerequisites: ["scaled-dot-product-attention", "batchnorm-layernorm-dropout"],
    nextConceptSlug: "llm-pretraining-lora",
    intuition: "Self-attention is permutation-equivariant—it doesn't know word order! Modern Transformers inject position by rotating Q and K pairs by position-dependent angles (RoPE), then pair Pre-Norm residual connections with SwiGLU feed-forward blocks.",
    realWorldExample: "LLaMA, Qwen, Mistral, and Gemma decoder-only architectures.",
    formalMath: "x' = x + \\text{Attn}(\\text{RMSNorm}(x)), \\qquad \\text{SwiGLU}(x) = (\\text{SiLU}(xW_1) \\odot xW_3) W_2",
    mathDefinitions: [
      { symbol: "\\text{RoPE}", meaning: "Rotary Position Embedding rotating (q_2i, q_{2i+1}) by m * theta_i" },
      { symbol: "\\text{SwiGLU}", meaning: "Gated MLP activation outperforming standard ReLU FFN" },
    ],
    diagramMermaid: `flowchart TD
  X["Token + RoPE"] --> N1["RMSNorm"] --> ATTN["Causal Attention"] --> ADD1["+ Residual"]
  ADD1 --> N2["RMSNorm"] --> FFN["SwiGLU FFN"] --> ADD2["+ Residual"]`,
    flowchartSteps: [
      { id: "n1", label: "Normalize & Attention", detail: "x = x + Attn(Norm(x))" },
      { id: "n2", label: "Normalize & SwiGLU", detail: "x = x + SwiGLU(Norm(x))" },
      { id: "n3", label: "LM Head", detail: "logits = Norm(x) @ W_vocab" },
    ],
    pseudocode: [
      "function transformer_block(x):",
      "  x = x + attn(rmsnorm(x))",
      "  x = x + swiglu(rmsnorm(x))",
      "  return x",
    ],
    params: [
      { key: "pos", label: "Position m", min: 0, max: 10, step: 1, defaultValue: 2 },
    ],
    buildTrace: (p) => {
      const m = Math.round(p.pos ?? 2);
      return [
        { step: 0, pseudocodeLine: 2, flowchartNodeId: "n1", explanation: `Apply RoPE rotation angle m*theta (m=${m}) and Pre-Norm residual attention.`, variables: { pos: m, cos: Number(Math.cos(m).toFixed(3)), sin: Number(Math.sin(m).toFixed(3)) } },
        { step: 1, pseudocodeLine: 3, flowchartNodeId: "n2", explanation: "Apply RMSNorm -> SwiGLU FFN -> residual add.", variables: { pos: m } },
      ];
    },
    scratchCode: `import numpy as np

def silu(x):
    return x / (1.0 + np.exp(-x))

def rope_rotate_2d(q, pos, theta=1.0):
    angle = pos * theta
    c, s = np.cos(angle), np.sin(angle)
    return np.array([q[0]*c - q[1]*s, q[0]*s + q[1]*c])

print("RoPE(pos=1):", np.round(rope_rotate_2d([1.0, 0.0], 1, np.pi/2), 4).tolist())`,
    libraryCode: `import numpy as np
# Sinusoidal positional encoding
T, D = 4, 6
pos = np.arange(T)[:, None]
div = np.exp(np.arange(0, D, 2) * (-np.log(10000.0) / D))
pe = np.zeros((T, D))
pe[:, 0::2] = np.sin(pos * div)
pe[:, 1::2] = np.cos(pos * div)
print("PE shape:", pe.shape)`,
    appliedQuestions: [
      { title: "Why RoPE Encodes Relative Position", situation: "Dot product of rotated q_m and k_n.", mathOrLogic: "(R_m q)^T (R_n k) = q^T R_{n-m} k", solutionSteps: ["Rotation matrices satisfy R_m^T R_n = R_{n-m}."], finalResult: "Attention score depends only on relative offset (n - m)." },
      { title: "Pre-LN vs Post-LN", situation: "Why did GPT-2/LLaMA move LayerNorm before attention?", mathOrLogic: "Clean identity residual path from bottom to top", solutionSteps: ["Gradients flow straight through residual additions without norm scaling."], finalResult: "Trains stably without heavy warmup." },
      { title: "FFN Parameter Ratio", situation: "SwiGLU uses 3 matrices (W1, W2, W3) instead of 2.", mathOrLogic: "Hidden dim is scaled by 2/3 * 4d to keep param count equal", solutionSteps: ["3 * (2/3 * 4d) * d = 8d^2 (same as 2 * 4d * d)."], finalResult: "Equal params, better perplexity." },
    ],
    practice: [
      makePractice("tr-1", "SiLU / Swish Activation", "easy", "Compute `x * sigmoid(x)`.", "Use `1/(1+exp(-clip(x,-30,30)))`.", "import numpy as np\ndef silu(x):\n    pass\n", "import numpy as np\ndef silu(x):\n    x = np.asarray(x, float)\n    return x / (1.0 + np.exp(-np.clip(x, -30, 30)))\n", "At 0", "assert abs(float(silu(0.0))) < 1e-12", "Positive", "assert float(silu(2.0)) > 1.7"),
      makePractice("tr-2", "SwiGLU FFN", "easy", "Compute `(silu(x @ W1) * (x @ W3)) @ W2`.", "Element-wise gate multiply.", "import numpy as np\ndef swiglu(x, W1, W3, W2):\n    pass\n", "import numpy as np\ndef swiglu(x, W1, W3, W2):\n    g = x @ W1\n    s = g / (1.0 + np.exp(-np.clip(g, -30, 30)))\n    return (s * (x @ W3)) @ W2\n", "Shape check", "x = np.ones((2, 4)); W1 = np.ones((4, 6)); W3 = np.ones((4, 6)); W2 = np.ones((6, 4))\nassert swiglu(x, W1, W3, W2).shape == (2, 4)", "Non-zero", "assert np.all(swiglu(x, W1, W3, W2) > 0)"),
      makePractice("tr-3", "RoPE 2D Pair Rotation", "medium", "Rotate last dim pairs `(x0, x1)` of vector `x` by `pos * freqs`.", "Split even/odd indices.", "import numpy as np\ndef apply_rope_1d(x, pos, freqs):\n    pass\n", "import numpy as np\ndef apply_rope_1d(x, pos, freqs):\n    x = np.asarray(x, float)\n    x0, x1 = x[0::2], x[1::2]\n    ang = pos * np.asarray(freqs, float)\n    c, s = np.cos(ang), np.sin(ang)\n    out = np.empty_like(x)\n    out[0::2] = x0 * c - x1 * s\n    out[1::2] = x0 * s + x1 * c\n    return out\n", "Preserves norm", "x = np.array([3.0, 4.0, 1.0, 2.0])\nr = apply_rope_1d(x, 5, [0.1, 0.2])\nassert abs(np.linalg.norm(r) - np.linalg.norm(x)) < 1e-9", "Relative dot", "q = apply_rope_1d([1,0], 3, [0.5]); k = apply_rope_1d([1,0], 1, [0.5])\nassert abs(np.dot(q, k) - np.cos(1.0)) < 1e-9"),
      makePractice("tr-4", "Sinusoidal Positional Encoding", "medium", "Return `(T, D)` sinusoidal PE matrix.", "Even cols sin, odd cols cos.", "import numpy as np\ndef sinusoidal_pe(T, D):\n    pass\n", "import numpy as np\ndef sinusoidal_pe(T, D):\n    pos = np.arange(T)[:, None]\n    div = np.exp(np.arange(0, D, 2) * (-np.log(10000.0) / D))\n    pe = np.zeros((T, D))\n    pe[:, 0::2] = np.sin(pos * div)\n    pe[:, 1::2] = np.cos(pos * div)\n    return pe\n", "Row 0", "pe = sinusoidal_pe(4, 6)\nassert np.allclose(pe[0], [0, 1, 0, 1, 0, 1])", "Bounded", "assert np.all(np.abs(pe) <= 1.0)"),
      makePractice("tr-5", "Transformer Param Estimator", "hard", "Estimate params of `L` decoder blocks with `d_model`, `d_ff` (SwiGLU 3 matrices), ignoring bias & norms.", "Attn = 4*d_model^2, SwiGLU = 3*d_model*d_ff per layer.", "def block_params(L, d_model, d_ff):\n    pass\n", "def block_params(L, d_model, d_ff):\n    return L * (4 * d_model * d_model + 3 * d_model * d_ff)\n", "Single layer", "assert block_params(1, 1024, 2048) == 4*1024*1024 + 3*1024*2048", "Scaling", "assert block_params(32, 4096, 11008) > 6_000_000_000"),
    ],
    commonMistakes: ["Applying RoPE to Values V instead of only Queries Q and Keys K.", "Using wrong hidden dimension in SwiGLU."],
    quiz: [{ question: "Why does RoPE apply rotations to Q and K only (and not V)?", options: ["V is too large", "Relative position comes from Q·K^T inner product", "V has no gradient", "RoPE breaks softmax"], correctIndex: 1, explanation: "Rotating Q and K makes Q_m · K_n depend on relative distance (n - m)." }],
    cheatSheet: ["Pre-LN: x + sublayer(Norm(x))", "RoPE encodes relative offset in Q·K^T", "SwiGLU: (SiLU(xW1)*xW3)W2"],
    interviewQuestions: ["Why does GPT-style decoder-only dominate encoder-decoder?", "How does RoPE extrapolate to longer context lengths (YaRN/NTK)?"],
  }),

  buildConcept({
    slug: "llm-pretraining-lora",
    title: "LLM Pretraining, Decoding & LoRA Fine-Tuning",
    subtitle: "Next-token prediction, temperature/top-p sampling, and low-rank adaptation (LoRA).",
    trackId: "transformers-llms-mlops",
    moduleNumber: 7,
    order: 3,
    difficulty: "intermediate",
    estimatedMinutes: 30,
    prerequisites: ["transformer-architecture"],
    nextConceptSlug: "rag-vector-search",
    intuition: "Pretraining teaches an LLM world knowledge by predicting the next token across trillions of tokens. Instead of updating all 70B weights to specialize it, LoRA freezes the base weight W and trains tiny low-rank adapters ΔW = B·A (r ≪ d), cutting VRAM by >70%.",
    realWorldExample: "Fine-tuning Llama-3-8B on a single 24GB GPU with QLoRA in 4-bit precision.",
    formalMath: "W' = W_0 + \\frac{\\alpha}{r} B A, \\qquad P(y_i) = \\frac{e^{z_i / T}}{\\sum_j e^{z_j / T}}, \\qquad \\text{PPL} = e^{\\mathcal{L}_{\\text{CE}}}",
    mathDefinitions: [
      { symbol: "B \\in \\mathbb{R}^{d \\times r}, A \\in \\mathbb{R}^{r \\times k}", meaning: "Low-rank LoRA matrices (A random Gaussian, B initialized to 0)" },
      { symbol: "T", meaning: "Sampling temperature (T->0 greedy, T>1 flatter)" },
      { symbol: "\\text{PPL}", meaning: "Perplexity = exp(cross-entropy loss)" },
    ],
    diagramMermaid: `flowchart LR
  X["x"] --> W0["Frozen W0 x"] --> ADD["+"]
  X --> A["A (d->r)"] --> B["B (r->d) × (α/r)"] --> ADD --> OUT["Output"]`,
    flowchartSteps: [
      { id: "n1", label: "Freeze base W0", detail: "No gradients stored for W0" },
      { id: "n2", label: "Compute LoRA delta", detail: "(alpha / r) * (x @ A.T @ B.T)" },
      { id: "n3", label: "Temperature & Top-p", detail: "Scale logits by 1/T, keep smallest set with cumsum >= p" },
    ],
    pseudocode: [
      "y = x @ W0.T + (alpha / r) * ((x @ A.T) @ B.T)",
      "probs = softmax(logits / temp)",
      "next_token = sample_top_p(probs, p=0.9)",
    ],
    params: [
      { key: "temp", label: "Temperature T", min: 0.1, max: 2.0, step: 0.1, defaultValue: 0.7 },
      { key: "r", label: "LoRA Rank r", min: 4, max: 64, step: 4, defaultValue: 16 },
    ],
    buildTrace: (p) => {
      const T = p.temp ?? 0.7, r = Math.round(p.r ?? 16);
      const ratio = ((2 * 4096 * r) / (4096 * 4096)) * 100;
      return [
        { step: 0, pseudocodeLine: 1, flowchartNodeId: "n2", explanation: `LoRA rank r=${r} on 4096×4096 layer trains only ${ratio.toFixed(2)}% of parameters.`, variables: { rank: r, param_pct: Number(ratio.toFixed(2)) } },
        { step: 1, pseudocodeLine: 2, flowchartNodeId: "n3", explanation: `Temperature T=${T} scales logits before softmax.`, variables: { temp: T } },
      ];
    },
    scratchCode: `import numpy as np

def lora_forward(x, W0, A, B, alpha=16.0):
    r = A.shape[0]
    return x @ W0.T + (alpha / r) * ((x @ A.T) @ B.T)

x = np.ones((1, 8))
W0 = np.eye(8)
A = np.random.default_rng(0).normal(0, 0.02, (2, 8))
B = np.zeros((8, 2))  # B=0 at step 0 -> exact base model!
print("Initial LoRA == base:", np.allclose(lora_forward(x, W0, A, B), x))`,
    libraryCode: `import numpy as np
# Perplexity from mean cross-entropy
ce = 1.5
print("CE=1.5 -> Perplexity:", round(float(np.exp(ce)), 3))`,
    appliedQuestions: [
      { title: "Why Initialize B = 0?", situation: "What if A and B are both random at step 0?", mathOrLogic: "Random B*A corrupts pretrained W0 immediately", solutionSteps: ["Init A ~ N(0, sigma^2), B = 0 so delta_W = 0 at step 0."], finalResult: "Starts cleanly from pretrained behavior." },
      { title: "Merging LoRA at Inference", situation: "Zero latency overhead in production.", mathOrLogic: "W_merged = W0 + (alpha/r) * B @ A", solutionSteps: ["Fold adapter into W0 once after training."], finalResult: "Identical speed to base model." },
      { title: "Top-p (Nucleus) Sampling", situation: "Better than fixed Top-k.", mathOrLogic: "Dynamic candidate set based on probability mass", solutionSteps: ["Flat distribution -> more choices; peaked -> fewer choices."], finalResult: "Adapts diversity to context." },
    ],
    practice: [
      makePractice("lpl-1", "Perplexity", "easy", "Return `exp(ce_loss)`.", "Use `math.exp`.", "import math\ndef perplexity(ce_loss):\n    pass\n", "import math\ndef perplexity(ce_loss):\n    return math.exp(ce_loss)\n", "Zero loss", "assert perplexity(0.0) == 1.0", "Log 10", "assert abs(perplexity(math.log(10.0)) - 10.0) < 1e-9"),
      makePractice("lpl-2", "Temperature Softmax", "easy", "Return `softmax(logits / temp)`.", "Clip/subtract max before exp.", "import numpy as np\ndef temp_softmax(logits, temp=1.0):\n    pass\n", "import numpy as np\ndef temp_softmax(logits, temp=1.0):\n    s = np.asarray(logits, float) / temp\n    e = np.exp(s - np.max(s))\n    return e / e.sum()\n", "Low temp sharpens", "p_low = temp_softmax([1.0, 2.0], 0.2); p_hi = temp_softmax([1.0, 2.0], 2.0)\nassert p_low[1] > p_hi[1]", "Sums to 1", "assert abs(temp_softmax([0.0, 1.0, 2.0], 0.7).sum() - 1.0) < 1e-9"),
      makePractice("lpl-3", "LoRA Forward & Merge", "medium", "Implement `lora_merge(W0, A, B, alpha)` returning `W0 + (alpha / r) * (B @ A)` where `r = A.shape[0]`.", "Matrix multiply B @ A.", "import numpy as np\ndef lora_merge(W0, A, B, alpha=16.0):\n    pass\n", "import numpy as np\ndef lora_merge(W0, A, B, alpha=16.0):\n    return np.asarray(W0, float) + (alpha / A.shape[0]) * (np.asarray(B, float) @ np.asarray(A, float))\n", "B=0 leaves W0", "W0 = np.eye(4); A = np.ones((2, 4)); B = np.zeros((4, 2))\nassert np.allclose(lora_merge(W0, A, B, 8.0), W0)", "Rank-1 delta", "B = np.ones((4, 2))\nassert np.allclose(lora_merge(W0, A, B, 4.0), W0 + 4.0)"),
      makePractice("lpl-4", "Top-p Nucleus Filter", "medium", "Zero out probabilities outside the smallest sorted set whose cumulative sum reaches `>= p`, then renormalize.", "Always keep at least the top-1 token.", "import numpy as np\ndef top_p_filter(probs, p=0.9):\n    pass\n", "import numpy as np\ndef top_p_filter(probs, p=0.9):\n    probs = np.asarray(probs, float)\n    idx = np.argsort(probs)[::-1]\n    sp = probs[idx]\n    cs = np.cumsum(sp)\n    keep = (cs - sp) < p\n    keep[0] = True\n    out = np.zeros_like(probs)\n    out[idx[keep]] = sp[keep]\n    return out / out.sum()\n", "Drops tail", "f = top_p_filter([0.05, 0.7, 0.25], 0.9)\nassert f[0] == 0.0 and abs(f.sum() - 1.0) < 1e-9", "Keeps top1 if > p", "f = top_p_filter([0.95, 0.05], 0.8)\nassert f[0] == 1.0 and f[1] == 0.0"),
      makePractice("lpl-5", "LoRA Parameter Savings", "hard", "Return `(lora_params, full_params)` for `W (d_out, d_in)` and rank `r`.", "lora = r * (d_out + d_in).", "def lora_param_counts(d_out, d_in, r):\n    pass\n", "def lora_param_counts(d_out, d_in, r):\n    return (r * (d_out + d_in), d_out * d_in)\n", "4096x4096 r=8", "lp, fp = lora_param_counts(4096, 4096, 8)\nassert lp == 65536 and fp == 16777216", "Tiny ratio", "assert lp / fp < 0.01"),
    ],
    commonMistakes: ["Initializing both LoRA matrices A and B randomly (breaks initial model output).", "Setting `alpha` without dividing by `r`."],
    quiz: [{ question: "Why is LoRA matrix B initialized to zeros while A is Gaussian?", options: ["To halve rank r", "So delta_W = B@A = 0 at step 0, preserving pretrained weights", "To make A orthogonal", "Because gradients of B would be infinite"], correctIndex: 1, explanation: "Zero B guarantees exact equivalence to the pretrained model before the first update." }],
    cheatSheet: ["W' = W0 + (alpha/r) B A", "PPL = exp(CE)", "Init A~N, B=0"],
    interviewQuestions: ["What is QLoRA and how do NF4 + paged optimizers save memory?", "Compare LoRA vs full fine-tuning vs DPO/RLHF."],
  }),

  buildConcept({
    slug: "rag-vector-search",
    title: "Embeddings, Vector Search & RAG",
    subtitle: "Grounding LLMs in private, up-to-date documents via dense retrieval and hybrid scoring.",
    trackId: "transformers-llms-mlops",
    moduleNumber: 7,
    order: 4,
    difficulty: "beginner",
    estimatedMinutes: 25,
    prerequisites: ["vectors-norms-projections", "llm-pretraining-lora"],
    nextConceptSlug: "agent-loops-mcp",
    intuition: "LLMs hallucinate when asked about private or recent facts not in training weights. RAG chunks documents into embeddings, retrieves the top-k nearest chunks by cosine similarity (often fused with BM25 keyword search via RRF), and injects them into the prompt.",
    realWorldExample: "Enterprise Q&A bots over internal wikis, legal contracts, and codebase documentation.",
    formalMath: "\\text{sim}(q, d) = \\frac{q \\cdot d}{\\|q\\|_2 \\|d\\|_2}, \\qquad \\text{RRF}(d) = \\sum_{r \\in \\text{rankers}} \\frac{1}{k + \\text{rank}_r(d)}",
    mathDefinitions: [
      { symbol: "\\text{sim}(q, d)", meaning: "Cosine similarity between query and chunk embeddings" },
      { symbol: "\\text{RRF}(d)", meaning: "Reciprocal Rank Fusion combining dense + keyword rankings" },
    ],
    diagramMermaid: `flowchart LR
  DOCS["Docs -> Chunks"] --> EMB["Embed -> Vector Index"]
  Q["User Query"] --> RET["Top-k Dense + BM25 (RRF)"]
  EMB --> RET --> LLM["Prompt + Context -> Grounded Answer"]`,
    flowchartSteps: [
      { id: "n1", label: "Chunk & Embed", detail: "Split docs with overlap and L2-normalize vectors" },
      { id: "n2", label: "Top-k Retrieval", detail: "Dot product of unit vectors gives cosine similarity" },
      { id: "n3", label: "Reciprocal Rank Fusion", detail: "Merge dense and lexical ranks with 1/(60 + rank)" },
    ],
    pseudocode: [
      "scores = E_norm @ q_norm",
      "top_k = argsort(scores)[-k:][::-1]",
      "rrf[doc] = sum(1 / (60 + rank) for ranker)",
    ],
    params: [
      { key: "k", label: "Top-k", min: 1, max: 10, step: 1, defaultValue: 3 },
    ],
    buildTrace: (p) => {
      const k = Math.round(p.k ?? 3);
      return [
        { step: 0, pseudocodeLine: 1, flowchartNodeId: "n2", explanation: `Compute cosine similarity against index, select top-${k} chunks.`, variables: { k, rrf_top1: Number((1 / 61 + 1 / 62).toFixed(4)) } },
      ];
    },
    scratchCode: `import numpy as np

docs = np.array([[1.0, 0.0], [0.9, 0.4], [0.0, 1.0]])
docs_n = docs / np.linalg.norm(docs, axis=1, keepdims=True)
q = np.array([1.0, 0.1])
q_n = q / np.linalg.norm(q)
sims = docs_n @ q_n
print("Top-2 doc indices:", np.argsort(sims)[::-1][:2].tolist())`,
    libraryCode: `def rrf_score(ranks, k=60):
    return sum(1.0 / (k + r) for r in ranks)

print("Rank 1 + Rank 2 RRF:", round(rrf_score([1, 2]), 5))`,
    appliedQuestions: [
      { title: "Why Hybrid Search?", situation: "Dense embeddings miss exact product SKUs like 'XK-904'.", mathOrLogic: "BM25 catches exact tokens; vectors catch semantics", solutionSteps: ["Run both and merge with RRF."], finalResult: "Best recall on both concepts and exact codes." },
      { title: "Chunk Overlap", situation: "Answer spans a chunk boundary.", mathOrLogic: "512-token chunks with 64-token overlap", solutionSteps: ["Overlap preserves boundary sentences."], finalResult: "Avoids cutting key facts in half." },
      { title: "Recall@k Evaluation", situation: "Measure retrieval quality before blaming the LLM.", mathOrLogic: "Fraction of queries where gold doc is in top-k", solutionSteps: ["Log Recall@5 and MRR separately from generation."], finalResult: "Isolates retriever vs generator bugs." },
    ],
    practice: [
      makePractice("rag-1", "Top-k Cosine Retrieval", "easy", "Given `docs (N, D)` and `query (D,)`, return top-`k` indices sorted by descending cosine similarity.", "Normalize rows then dot product.", "import numpy as np\ndef top_k_cosine(docs, query, k):\n    pass\n", "import numpy as np\ndef top_k_cosine(docs, query, k):\n    D = np.asarray(docs, float); q = np.asarray(query, float)\n    Dn = D / np.linalg.norm(D, axis=1, keepdims=True)\n    qn = q / np.linalg.norm(q)\n    return np.argsort(Dn @ qn)[::-1][:k].tolist()\n", "Exact match first", "assert top_k_cosine([[0,1],[1,0],[1,1]], [1,0], 2) == [1, 2]", "Top 1", "assert top_k_cosine([[1,2],[2,1]], [4,2], 1) == [1]"),
      makePractice("rag-2", "Sliding Window Chunker", "easy", "Split `words` list into chunks of length `size` advancing by `size - overlap`.", "Stop when window reaches end.", "def chunk_words(words, size, overlap):\n    pass\n", "def chunk_words(words, size, overlap):\n    step = size - overlap\n    out = []\n    for i in range(0, len(words), step):\n        out.append(words[i:i+size])\n        if i + size >= len(words): break\n    return out\n", "Overlap 1", "assert chunk_words([1,2,3,4,5], 3, 1) == [[1,2,3], [3,4,5]]", "Short list", "assert chunk_words([1,2], 5, 1) == [[1,2]]"),
      makePractice("rag-3", "Reciprocal Rank Fusion", "medium", "Given two ranked doc-id lists `r1, r2`, return doc-ids sorted by descending RRF score `sum(1/(k + rank))` (1-indexed ranks).", "Iterate 1..len(r).", "def rrf_fuse(r1, r2, k=60):\n    pass\n", "def rrf_fuse(r1, r2, k=60):\n    scores = {}\n    for rlist in (r1, r2):\n        for idx, doc in enumerate(rlist, 1):\n            scores[doc] = scores.get(doc, 0.0) + 1.0 / (k + idx)\n    return sorted(scores.keys(), key=lambda d: scores[d], reverse=True)\n", "Consensus wins", "assert rrf_fuse(['a','b','c'], ['b','a','d'])[0] in ('a', 'b') and rrf_fuse(['c','a'], ['b','a'])[0] == 'a'", "All docs included", "assert set(rrf_fuse(['a'], ['b'])) == {'a', 'b'}"),
      makePractice("rag-4", "Recall@k and MRR", "medium", "Return `(recall_at_k, mrr)` for list of `(retrieved_ids, gold_id)` pairs.", "MRR = mean(1/(rank)) if found else 0.", "def retrieval_eval(queries, k):\n    pass\n", "def retrieval_eval(queries, k):\n    hits, rr = 0, 0.0\n    for ret, gold in queries:\n        top = ret[:k]\n        if gold in top:\n            hits += 1\n            rr += 1.0 / (top.index(gold) + 1)\n    n = len(queries)\n    return (hits / n, rr / n)\n", "Eval", "r, m = retrieval_eval([(['a','b'], 'a'), (['c','d'], 'd')], 2)\nassert r == 1.0 and abs(m - 0.75) < 1e-9", "Miss", "assert retrieval_eval([(['a','b'], 'z')], 2) == (0.0, 0.0)"),
      makePractice("rag-5", "HNSW Greedy Layer Step", "hard", "Given adjacency dict `graph[node] -> neighbors`, `vecs`, and `query`, greedily walk from `start` to a local cosine-similarity maximum.", "Move to neighbor with strictly higher similarity.", "import numpy as np\ndef greedy_search(graph, vecs, query, start):\n    pass\n", "import numpy as np\ndef greedy_search(graph, vecs, query, start):\n    q = np.asarray(query, float); q /= np.linalg.norm(q)\n    sim = lambda i: float(np.dot(vecs[i] / np.linalg.norm(vecs[i]), q))\n    cur, cur_s = start, sim(start)\n    while True:\n        best, best_s = cur, cur_s\n        for nb in graph.get(cur, []):\n            s = sim(nb)\n            if s > best_s: best, best_s = nb, s\n        if best == cur: return cur\n        cur, cur_s = best, best_s\n", "Finds peak", "g = {0: [1], 1: [0, 2], 2: [1]}\nv = {0: [0,1], 1: [1,1], 2: [1,0]}\nassert greedy_search(g, v, [1, 0], 0) == 2", "Already peak", "assert greedy_search(g, v, [0, 1], 0) == 0"),
    ],
    commonMistakes: ["Evaluating RAG end-to-end without measuring Recall@k first.", "Forgetting to L2-normalize vectors before inner-product search."],
    quiz: [{ question: "What problem does Reciprocal Rank Fusion (RRF) solve?", options: ["Replaces embeddings with PCA", "Combines rankings from incompatible score scales (e.g., BM25 + cosine) using rank only", "Reduces vector dimension", "Compresses chunks"], correctIndex: 1, explanation: "RRF uses 1/(k + rank), avoiding raw score calibration between BM25 and cosine similarity." }],
    cheatSheet: ["Hybrid = Dense + BM25 + RRF", "Cosine = dot of unit vectors", "Measure Recall@k & MRR"],
    interviewQuestions: ["How do HNSW and IVF-PQ differ for billion-scale vector search?", "How do cross-encoder rerankers improve RAG precision?"],
  }),

  buildConcept({
    slug: "agent-loops-mcp",
    title: "AI Agents, Tool Calling & MCP",
    subtitle: "Turning static LLMs into iterative reason-act-observe systems with structured tool schemas.",
    trackId: "transformers-llms-mlops",
    moduleNumber: 7,
    order: 5,
    difficulty: "intermediate",
    estimatedMinutes: 25,
    prerequisites: ["rag-vector-search"],
    nextConceptSlug: "mlops-serving-monitoring",
    intuition: "A single LLM call cannot run code, query live databases, or verify its own output. An agent wraps the LLM in a loop: Thought -> Tool Call (JSON) -> Execute Tool -> Observe Result -> Repeat until done or `max_steps` is reached.",
    realWorldExample: "Coding assistants editing files, running unit tests, and fixing errors via MCP tool servers.",
    formalMath: "s_{t+1} = (s_t, a_t, o_t), \\qquad a_t \\sim \\pi_\\theta(\\cdot \\mid s_t), \\qquad t \\le T_{\\max}",
    mathDefinitions: [
      { symbol: "a_t", meaning: "Structured tool call or final answer emitted by the model" },
      { symbol: "o_t", meaning: "Deterministic observation returned by the tool runtime" },
      { symbol: "T_{\\max}", meaning: "Hard step budget preventing infinite agent loops" },
    ],
    diagramMermaid: `flowchart LR
  OBS["Observation / Goal"] --> LLM["LLM Policy"]
  LLM -->|"tool_call"| TOOL["Execute Tool (MCP)"] --> OBS
  LLM -->|"final_answer"| DONE["Return to User"]`,
    flowchartSteps: [
      { id: "n1", label: "Prompt with tool schemas", detail: "Pass JSON schema of available tools" },
      { id: "n2", label: "Parse & validate call", detail: "Check tool exists and args match schema" },
      { id: "n3", label: "Execute & append obs", detail: "Feed tool output back; enforce max_steps" },
    ],
    pseudocode: [
      "for step in 1..max_steps:",
      "  resp = llm(messages, tools)",
      "  if resp.is_final: return resp.text",
      "  obs = execute_tool(resp.name, resp.args)",
      "  messages.append(obs)",
    ],
    params: [
      { key: "max_steps", label: "Max Steps", min: 2, max: 10, step: 1, defaultValue: 5 },
    ],
    buildTrace: (p) => {
      const ms = Math.round(p.max_steps ?? 5);
      return [
        { step: 0, pseudocodeLine: 2, flowchartNodeId: "n1", explanation: `Step 1/${ms}: Model emits tool_call('search', {q: '...'}).`, variables: { step: 1, max_steps: ms } },
        { step: 1, pseudocodeLine: 4, flowchartNodeId: "n3", explanation: "Tool returns observation; appended to context.", variables: { step: 2, max_steps: ms } },
        { step: 2, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: "Model synthesizes grounded final answer.", variables: { step: 3, done: 1 } },
      ];
    },
    scratchCode: `def run_agent(policy, tools, goal, max_steps=5):
    history = [("user", goal)]
    for _ in range(max_steps):
        action = policy(history)
        if action["type"] == "final":
            return action["text"]
        fn = tools[action["name"]]
        obs = fn(**action["args"])
        history.append(("tool", obs))
    return "MAX_STEPS_REACHED"

tools = {"add": lambda a, b: a + b}
def mock_policy(hist):
    if len(hist) == 1:
        return {"type": "tool", "name": "add", "args": {"a": 2, "b": 3}}
    return {"type": "final", "text": f"Sum is {hist[-1][1]}"}

print(run_agent(mock_policy, tools, "2+3?"))`,
    libraryCode: `import json
# Minimal JSON schema validation for tool arguments
schema = {"required": ["city"], "types": {"city": str}}
args = {"city": "Tokyo"}
valid = all(k in args and isinstance(args[k], schema["types"][k]) for k in schema["required"])
print("Tool args valid:", valid)`,
    appliedQuestions: [
      { title: "Why Bounded Loops?", situation: "Tool keeps returning an error.", mathOrLogic: "Without max_steps, agent burns tokens forever", solutionSteps: ["Enforce max_steps and detect repeated identical calls."], finalResult: "Predictable cost & latency." },
      { title: "MCP (Model Context Protocol)", situation: "10 IDEs × 20 tools = 200 custom integrations.", mathOrLogic: "Standard client-server JSON-RPC protocol", solutionSteps: ["Write 1 MCP server per tool; any MCP client uses it."], finalResult: "N+M instead of N×M integrations." },
      { title: "Prompt Injection via Tool Output", situation: "Web page fetched by tool contains malicious instructions.", mathOrLogic: "Treat tool outputs as untrusted data", solutionSteps: ["Validate tool calls, sandbox execution, require confirmation for destructive actions."], finalResult: "Defense in depth." },
    ],
    practice: [
      makePractice("ag-1", "Safe Tool Dispatcher", "easy", "Dispatch `tools[name](**args)` or return `'UNKNOWN_TOOL'` if missing.", "Check `name in tools`.", "def dispatch(tools, name, args):\n    pass\n", "def dispatch(tools, name, args):\n    if name not in tools: return 'UNKNOWN_TOOL'\n    return tools[name](**args)\n", "Calls tool", "assert dispatch({'mul': lambda a,b: a*b}, 'mul', {'a':3,'b':4}) == 12", "Missing tool", "assert dispatch({}, 'foo', {}) == 'UNKNOWN_TOOL'"),
      makePractice("ag-2", "Bounded ReAct Loop", "easy", "Run `policy(history)` up to `max_steps`; return `'TIMEOUT'` if not finished.", "Append `('tool', res)` on tool calls.", "def react_loop(policy, tools, goal, max_steps=5):\n    pass\n", "def react_loop(policy, tools, goal, max_steps=5):\n    hist = [('user', goal)]\n    for _ in range(max_steps):\n        act = policy(hist)\n        if act['type'] == 'final': return act['text']\n        hist.append(('tool', tools[act['name']](**act['args'])))\n    return 'TIMEOUT'\n", "Completes", "p = lambda h: {'type':'final','text':'ok'} if len(h)>1 else {'type':'tool','name':'id','args':{'x':1}}\nassert react_loop(p, {'id': lambda x: x}, 'go', 3) == 'ok'", "Times out", "assert react_loop(lambda h: {'type':'tool','name':'id','args':{'x':1}}, {'id':lambda x:x}, 'go', 2) == 'TIMEOUT'"),
      makePractice("ag-3", "Schema Validator", "medium", "Verify all `required` keys exist in `args` and match `types` dict.", "Return `(ok, error_msg)`.", "def validate_args(args, required, types):\n    pass\n", "def validate_args(args, required, types):\n    for k in required:\n        if k not in args: return (False, f'missing:{k}')\n    for k, t in types.items():\n        if k in args and not isinstance(args[k], t): return (False, f'type:{k}')\n    return (True, '')\n", "Valid", "assert validate_args({'n': 3}, ['n'], {'n': int}) == (True, '')", "Missing", "assert validate_args({}, ['n'], {'n': int}) == (False, 'missing:n')"),
      makePractice("ag-4", "Loop Cycle Detector", "medium", "Return True if the last `k` `(name, tuple(sorted(args.items())))` actions are identical.", "Prevent stuck agent loops.", "def is_stuck(actions, k=3):\n    pass\n", "def is_stuck(actions, k=3):\n    if len(actions) < k: return False\n    sigs = [(a['name'], tuple(sorted(a['args'].items()))) for a in actions[-k:]]\n    return len(set(sigs)) == 1\n", "Detects repeat", "a = {'name':'s','args':{'q':'x'}}\nassert is_stuck([a, a, a], 3)", "Different args ok", "assert not is_stuck([a, a, {'name':'s','args':{'q':'y'}}], 3)"),
      makePractice("ag-5", "Token Budget Trimmer", "hard", "Keep system message `[0]` and as many most-recent messages as fit within `budget` tokens (`len(text)`).", "Iterate from end.", "def trim_history(messages, budget):\n    pass\n", "def trim_history(messages, budget):\n    sys_msg = messages[0]\n    used = len(sys_msg)\n    kept = []\n    for m in reversed(messages[1:]):\n        if used + len(m) <= budget:\n            kept.append(m); used += len(m)\n        else: break\n    return [sys_msg] + list(reversed(kept))\n", "Fits budget", "assert trim_history(['SYS', 'aaaa', 'bbbb', 'cc'], 10) == ['SYS', 'bbbb', 'cc']", "System always kept", "assert trim_history(['SYS', 'toolong'], 5) == ['SYS']"),
    ],
    commonMistakes: ["Allowing unbounded agent loops without `max_steps` or cycle detection.", "Executing raw LLM strings with `eval()` instead of typed tool dispatch."],
    quiz: [{ question: "What is the primary purpose of MCP (Model Context Protocol)?", options: ["To train weights faster", "To standardize how models connect to external tools and data sources", "To replace attention", "To compress KV caches"], correctIndex: 1, explanation: "MCP provides a unified client-server interface for tools and resources." }],
    cheatSheet: ["Think -> Act -> Observe -> Repeat", "Always bound max_steps & validate schemas", "Never eval() untrusted model output"],
    interviewQuestions: ["How do you evaluate multi-step AI agents reliably?", "What security risks arise when agents browse the web or run tools?"],
  }),

  buildConcept({
    slug: "mlops-serving-monitoring",
    title: "MLOps: Quantization, Serving & Drift Monitoring",
    subtitle: "Shipping models reliably with INT8/INT4 quantization, latency SLOs, and PSI drift alerts.",
    trackId: "transformers-llms-mlops",
    moduleNumber: 7,
    order: 6,
    difficulty: "intermediate",
    estimatedMinutes: 25,
    prerequisites: ["agent-loops-mcp", "statistics-mle-hypothesis"],
    nextConceptSlug: "quant-returns-sharpe",
    intuition: "A model in a notebook earns zero value until it serves real traffic within latency budgets (p95/p99), fits in GPU memory via quantization, and triggers alerts when production inputs drift away from training distributions.",
    realWorldExample: "Quantizing FP16 weights to INT8 halves VRAM, while Population Stability Index (PSI) catches feature drift after a schema change.",
    formalMath: "q = \\text{round}\\left(\\frac{x}{s}\\right), \\; s = \\frac{\\max|x|}{127}, \\qquad \\text{PSI} = \\sum_b (P_b - Q_b) \\ln\\left(\\frac{P_b}{Q_b}\\right)",
    mathDefinitions: [
      { symbol: "s", meaning: "Symmetric INT8 quantization scale factor" },
      { symbol: "\\text{PSI}", meaning: "Population Stability Index (>0.25 indicates major drift)" },
    ],
    diagramMermaid: `flowchart LR
  TRAIN["FP16 Model"] --> QUANT["INT8 Quantize (2× smaller)"] --> SERVE["Serve & Track p95 Latency"]
  SERVE --> MON["Monitor PSI Drift -> Retrain Alert"]`,
    flowchartSteps: [
      { id: "n1", label: "Quantize weights", detail: "Map FP32/FP16 to INT8 [-127, 127]" },
      { id: "n2", label: "Measure p95/p99", detail: "Track tail latency, not just average" },
      { id: "n3", label: "Compute PSI", detail: "Alert if PSI >= 0.25" },
    ],
    pseudocode: [
      "scale = max(abs(w)) / 127",
      "w_q = clip(round(w / scale), -127, 127)",
      "psi = sum((p - q) * log(p / q))",
    ],
    params: [
      { key: "psi_shift", label: "Distribution Shift", min: 0, max: 0.4, step: 0.05, defaultValue: 0.1 },
    ],
    buildTrace: (p) => {
      const shift = p.psi_shift ?? 0.1;
      const p1 = 0.5 + shift, p2 = 0.5 - shift;
      const psi = (p1 - 0.5) * Math.log(p1 / 0.5) + (p2 - 0.5) * Math.log(p2 / 0.5);
      return [
        { step: 0, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: `Shift=${shift} -> PSI=${psi.toFixed(4)} (${psi >= 0.25 ? "DRIFT ALERT" : "OK"}).`, variables: { shift, psi: Number(psi.toFixed(4)), alert: psi >= 0.25 ? 1 : 0 } },
      ];
    },
    scratchCode: `import numpy as np

w = np.array([-2.5, 0.3, 1.25, 2.5])
scale = np.max(np.abs(w)) / 127.0
w_q = np.clip(np.round(w / scale), -127, 127).astype(np.int8)
w_deq = w_q.astype(float) * scale
print("Max quant error:", round(float(np.max(np.abs(w - w_deq))), 5))`,
    libraryCode: `import numpy as np

def psi(expected, actual, eps=1e-6):
    e = np.clip(expected, eps, 1.0)
    a = np.clip(actual, eps, 1.0)
    return float(np.sum((a - e) * np.log(a / e)))

print("PSI:", round(psi(np.array([0.5, 0.5]), np.array([0.8, 0.2])), 4))`,
    appliedQuestions: [
      { title: "Why p99 > Mean Latency", situation: "Mean is 20ms, p99 is 900ms.", mathOrLogic: "1% of users see 900ms stalls (GC or batch queue)", solutionSteps: ["Monitor p50, p95, p99 and use continuous batching."], finalResult: "Protects tail user experience." },
      { title: "Training-Serving Skew", situation: "Offline AUC 0.92, online 0.61.", mathOrLogic: "Preprocessing in prod differs from training (e.g., null handling)", solutionSteps: ["Share feature transform code & log online features."], finalResult: "Eliminates silent feature mismatches." },
      { title: "Canary Rollout", situation: "Deploying v2 model.", mathOrLogic: "Route 5% traffic -> compare metrics -> ramp", solutionSteps: ["Rollback automatically on error/latency spike."], finalResult: "Safe zero-downtime releases." },
    ],
    practice: [
      makePractice("mlo-1", "Symmetric INT8 Quantization", "easy", "Quantize `w` to INT8 and return `(w_q, scale, w_dequant)`.", "scale = max(|w|)/127 (handle all-zero as 1.0).", "import numpy as np\ndef quantize_int8(w):\n    pass\n", "import numpy as np\ndef quantize_int8(w):\n    w = np.asarray(w, float)\n    m = float(np.max(np.abs(w)))\n    scale = m / 127.0 if m > 0 else 1.0\n    wq = np.clip(np.round(w / scale), -127, 127).astype(np.int8)\n    return (wq, scale, wq.astype(float) * scale)\n", "Low error", "w = np.array([-1.0, 0.0, 0.5, 1.0])\nwq, s, wd = quantize_int8(w)\nassert wq.dtype == np.int8 and np.max(np.abs(w - wd)) < 0.02", "Zero vector", "wq, s, wd = quantize_int8([0.0, 0.0])\nassert np.allclose(wd, 0.0)"),
      makePractice("mlo-2", "Population Stability Index", "easy", "Compute `sum((a - e) * log(a / e))` clipping probs by `eps=1e-6`.", "Direct PSI formula.", "import numpy as np\ndef psi(expected, actual, eps=1e-6):\n    pass\n", "import numpy as np\ndef psi(expected, actual, eps=1e-6):\n    e = np.clip(np.asarray(expected, float), eps, 1.0)\n    a = np.clip(np.asarray(actual, float), eps, 1.0)\n    return float(np.sum((a - e) * np.log(a / e)))\n", "Identical is 0", "assert abs(psi([0.5, 0.5], [0.5, 0.5])) < 1e-12", "Shifted > 0.25", "assert psi([0.5, 0.5], [0.85, 0.15]) > 0.25"),
      makePractice("mlo-3", "Latency Percentiles", "medium", "Return `(p50, p95, p99)` of `latencies` using `np.percentile`.", "Exact percentiles.", "import numpy as np\ndef latency_slos(latencies):\n    pass\n", "import numpy as np\ndef latency_slos(latencies):\n    p = np.percentile(np.asarray(latencies, float), [50, 95, 99])\n    return (float(p[0]), float(p[1]), float(p[2]))\n", "Ordered", "p50, p95, p99 = latency_slos(list(range(1, 101)))\nassert p50 < p95 < p99", "Constant", "assert latency_slos([10.0, 10.0]) == (10.0, 10.0, 10.0)"),
      makePractice("mlo-4", "Dynamic Batcher", "medium", "Group `requests` into batches of at most `max_batch_size`.", "Slice list in chunks.", "def make_batches(requests, max_batch_size):\n    pass\n", "def make_batches(requests, max_batch_size):\n    return [requests[i:i+max_batch_size] for i in range(0, len(requests), max_batch_size)]\n", "Even & remainder", "assert make_batches([1,2,3,4,5], 2) == [[1,2],[3,4],[5]]", "Empty", "assert make_batches([], 4) == []"),
      makePractice("mlo-5", "Drift Alert Policy", "hard", "Given baseline and live feature vectors, bin into `bins` histogram buckets and return `True` if `PSI >= threshold`.", "Use `np.histogram` with shared edges.", "import numpy as np\ndef detect_drift(base, live, bins=5, threshold=0.25):\n    pass\n", "import numpy as np\ndef detect_drift(base, live, bins=5, threshold=0.25):\n    b, l = np.asarray(base, float), np.asarray(live, float)\n    edges = np.linspace(min(b.min(), l.min()), max(b.max(), l.max()) + 1e-9, bins + 1)\n    hb, _ = np.histogram(b, bins=edges); hl, _ = np.histogram(l, bins=edges)\n    pb = np.clip(hb / len(b), 1e-6, 1.0); pl = np.clip(hl / len(l), 1e-6, 1.0)\n    return bool(np.sum((pl - pb) * np.log(pl / pb)) >= threshold)\n", "No drift", "rng = np.random.default_rng(0)\nassert not detect_drift(rng.normal(0, 1, 500), rng.normal(0, 1, 500))", "Clear shift", "assert detect_drift(np.zeros(200), np.ones(200) * 5.0)"),
    ],
    commonMistakes: ["Evaluating only mean latency instead of p95/p99.", "Not logging raw online features to detect training-serving skew."],
    quiz: [{ question: "What PSI value commonly triggers a major data drift alert?", options: ["0.01", "0.05", ">= 0.25", "10.0"], correctIndex: 2, explanation: "Standard MLOps thresholds: <0.1 stable, 0.1-0.25 moderate, >=0.25 significant drift." }],
    cheatSheet: ["INT8 scale = max|w|/127", "Track p50/p95/p99 latency", "PSI >= 0.25 -> drift alert"],
    interviewQuestions: ["How do you debug an online drop in model performance when offline metrics looked great?", "Explain continuous batching in LLM serving."],
  }),
];
