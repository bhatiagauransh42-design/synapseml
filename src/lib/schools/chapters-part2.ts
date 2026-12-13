import { makeReadyChapter } from "./chapter-builder";
import type { SchoolChapter } from "./schema";

export const SCHOOL_CHAPTERS_PART2: readonly SchoolChapter[] = [
  makeReadyChapter(
    "ml",
    "L1",
    1,
    "ml-fundamentals-baselines-leakage",
    "ML Fundamentals: Framing, Baselines & Gradient Descent",
    "Learn how models actually learn from data — with baselines, clean splits, and zero leakage.",
    30,
    ["math-l1", "data-science-l1"],
    {
      whyItExists:
        "Machine learning turns historical examples into predictions on unseen data. Without strict baselines, proper train/validation/test splits, and uncertainty awareness, it is dangerously easy to build a model that scores 99% in a notebook and fails in the real world.",
      prerequisitesText: ["Python variables & loops", "Basic slopes (derivatives) and averages."],
      intuitionFromZero: {
        analogy: "Studying for an exam: Train set = practice problems, Validation set = mock exam to tune study habits, Test set = sealed final exam opened ONCE at the end.",
        mentalModel: "Always beat a dumb baseline (e.g. predicting the mean) before celebrating.",
        tinyExample: "Fitting `price = w * sqft` by nudging `w` downhill on Mean Squared Error.",
      },
      formalFoundations: {
        definitions: [
          { term: "Dummy Baseline", meaning: "Simplest rule (always predict mean or majority class) used as your sanity floor." },
          { term: "Gradient Descent", meaning: "Iterative update `w = w - lr * dL/dw` stepping opposite the loss slope." },
          { term: "Generalization", meaning: "Performance on brand-new unseen test examples, not memorized training data." },
        ],
        invariants: ["Never touch Test data during feature engineering, scaling, or hyperparameter tuning."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "\\eta", meaning: "Learning rate" }, { symbol: "L(w)", meaning: "Loss function" }],
        steps: ["Define MSE loss L(w) = mean((w*x - y)^2).", "Take derivative: dL/dw = mean(2 * (w*x - y) * x).", "Update w <- w - lr * dL/dw."],
      },
      fullTheory: {
        summary: "A sound ML workflow starts with framing, sets a baseline, splits Train/Val/Test cleanly, trains a simple model first, and checks uncertainty/residuals.",
        variants: ["Batch GD", "Stochastic GD (mini-batches)", "Closed-form OLS"],
        edgeCases: ["Huge learning rate `lr` diverges; tiny `lr` stalls."],
        failureModes: ["99% accuracy on 99:1 imbalanced data (dummy classifier gets 99%!)."],
      },
      visualLearning: {
        animationId: "gradient-descent-2d",
        staticFallback: "Adjust learning rate eta and steps to watch w converge to the valley w*=3.",
      },
      workedExamples: [
        { tier: "Beginner", title: "Beat the Mean Baseline", problem: "Targets `[2, 4, 6, 8]` have mean 5 (MSE=5). Linear `y=2x` gets MSE=0.", reasoning: ["Always compare against mean MSE."], result: "Skill = 1 - 0/5 = 100% (R^2=1.0)" },
        { tier: "Intermediate", title: "One Step of GD", problem: "w=8, L=(w-3)^2, lr=0.2.", reasoning: ["slope=10 -> w_next = 8 - 0.2*10 = 6.0."], result: "Loss drops 25 -> 9." },
        { tier: "Advanced", title: "Reproducible Seeded Split", problem: "Shuffle indices deterministically with `rng = np.random.default_rng(42)`.", reasoning: ["Same seed guarantees identical train/test splits across runs."], result: "100% reproducible." },
      ],
      fromScratchCode: {
        language: "python",
        title: "From-Scratch Linear Model + Baseline Comparison",
        code: `import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([2.0, 4.0, 6.0, 8.0])
baseline_mse = float(np.mean((y - y.mean()) ** 2))

w = 0.0
lr = 0.05
for _ in range(100):
    grad = float(np.mean(2.0 * (w * x - y) * x))
    w -= lr * grad

model_mse = float(np.mean((w * x - y) ** 2))
print(f"Baseline MSE: {baseline_mse:.3f} | Learned w={w:.4f}, Model MSE: {model_mse:.6f}")`,
        lineByLine: ["Compute dummy mean baseline first.", "Loop 100 GD updates until model MSE << baseline MSE."],
      },
      professionalCode: {
        language: "python",
        title: "Seeded Split & Standardized Pipeline (NumPy)",
        code: `import numpy as np

rng = np.random.default_rng(42)
idx = rng.permutation(10)
train_idx, test_idx = idx[:8], idx[8:]
print("Train indices:", train_idx.tolist(), "| Test indices:", test_idx.tolist())`,
        notes: ["Always log random seeds and report uncertainty (mean +/- std across folds)."],
      },
      complexityAndPerformance: {
        time: "O(epochs * n * d) for full-batch gradient descent.",
        space: "O(n * d) for training data.",
        stabilityAndCost: "Standardize features on train split so gradient steps aren't skewed by feature units.",
      },
      mistakesAndDebugging: [
        { mistake: "Reporting training accuracy instead of validation/test metrics.", fix: "Evaluate strictly on held-out folds." },
      ],
      practiceSet: [
        {
          id: "ml-l1-p1",
          title: "R-Squared Skill Over Baseline",
          difficulty: "Easy",
          prompt: "Implement `r2_score(y_true, y_pred)` = `1 - sum((y-yp)^2)/sum((y-mean)^2)`.",
          language: "python",
          starterCode: "import numpy as np\ndef r2_score(y_true, y_pred):\n    pass\n\nprint(r2_score([2, 4, 6], [2, 4, 6]))",
          solutionCode: "import numpy as np\ndef r2_score(y_true, y_pred):\n    yt, yp = np.asarray(y_true, float), np.asarray(y_pred, float)\n    return float(1.0 - np.sum((yt - yp)**2) / np.sum((yt - yt.mean())**2))\n\nprint(r2_score([2, 4, 6], [2, 4, 6]))",
          tests: [{ id: "t1", label: "Exact fit", pythonAssert: "assert r2_score([2, 4, 6], [2, 4, 6]) == 1.0" }],
        },
      ],
      advancedChallenge: {
        title: "K-Fold Cross-Validation Loop",
        prompt: "Compute mean and std MSE across 5 folds without using scikit-learn.",
        guidance: "Slice `idx` into 5 chunks; train on 4, score on 1.",
      },
      assignment: {
        title: "Leakage Audit",
        requirements: ["Compare a leaky pipeline vs a clean pipeline on synthetic noisy data."],
        criteria: "Demonstrates inflated leaky score vs honest test score.",
      },
      miniProject: {
        title: "End-to-End Regression Baseline",
        goal: "Build a reproducible linear predictor with train/val/test split, baseline comparison, and residual check.",
        deliverables: ["Runnable Python script", "Metrics comparison table"],
      },
      assessment: {
        quiz: [
          {
            id: "ml-l1-q1",
            question: "What is the purpose of a dummy baseline model?",
            options: ["To deploy to production", "To establish a minimum sanity bar your ML model must beat", "To increase training time", "To tune hyperparameters"],
            correctIndex: 1,
            explanation: "If a complex model can't beat predicting the mean or majority class, something is broken.",
          },
        ],
        rubric: ["Sets explicit baseline", "Maintains strict train/val/test hygiene"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "An Introduction to Statistical Learning", author: "James, Witten, Hastie, Tibshirani & Taylor", section: "Ch. 2–3" },
        { title: "Hands-On Machine Learning", author: "Aurélien Géron", section: "Ch. 2" },
      ],
    }
  ),

  makeReadyChapter(
    "deep-learning",
    "L1",
    1,
    "neural-net-foundations",
    "Perceptrons, Activations & Backprop from Zero",
    "Build a real 2-layer neural network in pure NumPy and see why non-linear activations unlock deep learning.",
    30,
    ["ml-l1"],
    {
      whyItExists:
        "Linear models can only draw straight boundaries. Stacking linear layers with non-linear activations (`ReLU`, `tanh`, `sigmoid`) lets neural networks learn curves, images, and language — trained via backpropagation (the chain rule applied backward).",
      prerequisitesText: ["ML fundamentals & gradient descent."],
      intuitionFromZero: {
        analogy: "Think of a relay team: each layer transforms the signal slightly and hands it forward. When the final runner misses the target, feedback travels backward so each runner adjusts proportionally to how much they contributed.",
        mentalModel: "Forward = predict + measure loss. Backward = pass blame backward using the chain rule.",
        tinyExample: "Two ReLU neurons combine to solve XOR (`[0,1,1,0]`), which a single straight line can never separate.",
      },
      formalFoundations: {
        definitions: [
          { term: "ReLU(z)", meaning: "`max(0, z)` — passes positive signals unchanged, blocks negative signals." },
          { term: "Backpropagation", meaning: "Reverse-mode chain rule computing `dL/dW` for every layer in one backward sweep." },
        ],
        invariants: ["Never initialize all weights to 0 — random symmetry breaking is mandatory."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "\\sigma(z)", meaning: "Sigmoid `1 / (1 + e^-z)`" }],
        steps: ["h = ReLU(X @ W1 + b1)", "y_hat = h @ W2 + b2", "dL/dW2 = h.T @ dL/dy_hat; dL/dh = dL/dy_hat @ W2.T"],
      },
      fullTheory: {
        summary: "Without non-linearity, 100 stacked linear layers collapse into a single matrix multiply. ReLU/GELU breaks linearity while keeping gradients healthy.",
        variants: ["ReLU", "LeakyReLU", "GELU", "SiLU"],
        edgeCases: ["Dying ReLU if bias becomes too negative for all inputs."],
        failureModes: ["Vanishing gradients in deep sigmoid networks."],
      },
      visualLearning: {
        animationId: "gradient-descent-2d",
        staticFallback: "Chain rule propagates loss slope backward to update weights W1 and W2.",
      },
      workedExamples: [
        { tier: "Beginner", title: "Single ReLU Neuron", problem: "Compute ReLU([-2.0, 0.0, 3.5]).", reasoning: ["Negatives become 0; positives stay."], result: "[0.0, 0.0, 3.5]" },
        { tier: "Intermediate", title: "Exact XOR Network", problem: "Verify `max(0, X @ [[1,1],[1,1]] + [0,-1]) @ [1, -2]`.", reasoning: ["Produces `[0, 1, 1, 0]` cleanly."], result: "XOR solved!" },
        { tier: "Advanced", title: "He Initialization", problem: "Scale initial weights by `sqrt(2 / fan_in)` for ReLU.", reasoning: ["Preserves variance across deep layers."], result: "Stable signal propagation." },
      ],
      fromScratchCode: {
        language: "python",
        title: "2-Layer Neural Net Solving XOR in Pure NumPy",
        code: `import numpy as np

X = np.array([[0,0],[0,1],[1,0],[1,1]], float)
W1 = np.array([[1.0, 1.0], [1.0, 1.0]])
b1 = np.array([0.0, -1.0])
W2 = np.array([1.0, -2.0])
h = np.maximum(0.0, X @ W1 + b1)
print("XOR outputs:", (h @ W2).tolist())`,
        lineByLine: ["`np.maximum(0.0, ...)` applies ReLU element-wise.", "Hidden neuron 2 fires only when both inputs are 1, subtracting 2."],
      },
      professionalCode: {
        language: "python",
        title: "Vector-Jacobian Backward Pass",
        code: `import numpy as np

X = np.array([[1.0, 2.0]])
W = np.array([[3.0], [4.0]])
dy = np.array([[0.5]])
dW = X.T @ dy
dX = dy @ W.T
print("dW:", dW.ravel().tolist(), "dX:", dX.ravel().tolist())`,
        notes: ["PyTorch `nn.Linear.backward()` computes these exact two matrix products."],
      },
      complexityAndPerformance: {
        time: "O(B * D_in * D_out) per dense layer.",
        space: "Must cache forward activations `h` until backward pass finishes.",
        stabilityAndCost: "Clip logits before exp/sigmoid to avoid overflow.",
      },
      mistakesAndDebugging: [
        { mistake: "Zero-initializing all weights.", fix: "Use He/Xavier normal initialization." },
      ],
      practiceSet: [
        {
          id: "dl-l1-p1",
          title: "ReLU Forward & Backward",
          difficulty: "Easy",
          prompt: "Implement `relu_backward(z, da)` zeroing gradients where `z <= 0`.",
          language: "python",
          starterCode: "import numpy as np\ndef relu_backward(z, da):\n    pass\n\nprint(relu_backward([-1.0, 2.0], [5.0, 5.0]))",
          solutionCode: "import numpy as np\ndef relu_backward(z, da):\n    return np.where(np.asarray(z) > 0, da, 0.0)\n\nprint(relu_backward([-1.0, 2.0], [5.0, 5.0]))",
          tests: [{ id: "t1", label: "Mask check", pythonAssert: "assert list(relu_backward([-1.0, 2.0], [5.0, 5.0])) == [0.0, 5.0]" }],
        },
      ],
      advancedChallenge: {
        title: "Trainable 2-Layer MLP",
        prompt: "Train a randomly initialized 2-layer sigmoid MLP on XOR for 2,000 steps.",
        guidance: "Use learning rate 1.0 and BCE loss gradient `p - y`.",
      },
      assignment: {
        title: "Activation Visualizer",
        requirements: ["Plot ReLU, Sigmoid, and Tanh derivatives side-by-side."],
        criteria: "Clean labels and matplotlib PNG output.",
      },
      miniProject: {
        title: "Micrograd Scalar Autograd",
        goal: "Build a tiny `Value` class supporting `+`, `*`, and `.backward()` topological reverse pass.",
        deliverables: ["Passing gradient-check test against numerical finite difference"],
      },
      assessment: {
        quiz: [
          {
            id: "dl-l1-q1",
            question: "What happens if you stack 5 linear layers with NO non-linear activation?",
            options: ["Exponentially deeper power", "They collapse into one equivalent linear layer", "Gradients explode immediately", "XOR becomes trivial"],
            correctIndex: 1,
            explanation: "A product of linear matrices is still just a single linear matrix.",
          },
        ],
        rubric: ["Explains non-linearity and chain rule clearly"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "Neural Networks and Deep Learning", author: "Michael Nielsen", section: "Ch. 1–2" },
        { title: "Dive into Deep Learning", author: "Zhang, Lipton, Li & Smola", section: "Ch. 5" },
      ],
    }
  ),

  makeReadyChapter(
    "quant",
    "L1",
    1,
    "finance-returns-costs-and-sharpe",
    "Returns, Compounding, Costs & Sharpe Ratio",
    "Measure strategy performance honestly after slippage, transaction costs, and drawdowns (educational only).",
    30,
    ["math-l1", "data-science-l1"],
    {
      whyItExists:
        "A backtest that ignores fees, slippage, and volatility drag will look amazing on paper and lose money live. Quant research starts with honest return accounting and risk-adjusted metrics.",
      prerequisitesText: ["Basic math, averages, and Python/NumPy."],
      intuitionFromZero: {
        analogy: "If you gain +50% on Monday and lose -50% on Tuesday, you do NOT break even: $100 -> $150 -> $75 (-25%!). Losses hurt more than equal gains help.",
        mentalModel: "Log returns add over time. Sharpe = reward per unit of bumpiness. Slippage = real-world friction.",
        tinyExample: "Strategy earns 10% gross, trades daily with 10 bps cost -> costs eat ~25% of annual return!",
      },
      formalFoundations: {
        definitions: [
          { term: "Log Return r_t", meaning: "`ln(P_t / P_{t-1})` — additive across multiple periods." },
          { term: "Sharpe Ratio", meaning: "`sqrt(252) * mean(excess_ret) / std(excess_ret)` for daily returns." },
          { term: "Look-Ahead Bias", meaning: "Accidentally trading at bar `t` using a signal computed from bar `t`'s closing price." },
        ],
        invariants: ["Signals decided at close `t` can only earn returns starting at `t+1` (`pos_{t-1} * r_t`)."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "c", meaning: "One-way transaction + slippage cost in fraction (e.g. 0.001 = 10 bps)" }],
        steps: ["Net Return_t = pos_{t-1} * r_t - c * |pos_t - pos_{t-1}|.", "Max Drawdown = max((peak - equity) / peak)."],
      },
      fullTheory: {
        summary: "Educational finance only (not financial advice). Always lag signals by 1 bar, deduct realistic spread + fees + slippage, check survivorship bias, and validate out-of-sample with walk-forward windows.",
        variants: ["Simple vs Log returns", "Sharpe vs Sortino (downside-only vol)"],
        edgeCases: ["Zero volatility returns (`std == 0` -> guard division by zero)."],
        failureModes: ["Data-mining 100 parameter sets on the same history without deflated Sharpe correction."],
      },
      visualLearning: {
        animationId: "black-scholes-greeks",
        staticFallback: "Explore how spot price and volatility change option fair value.",
      },
      workedExamples: [
        { tier: "Beginner", title: "Compounding Trap", problem: "+50% then -50% on $100.", reasoning: ["100 * 1.5 * 0.5 = $75."], result: "-25% net return." },
        { tier: "Intermediate", title: "No-Lookahead Net Backtest", problem: "Signal `[1, 1, 0]` on returns `[0.05, 0.02, -0.01]` with 10 bps cost.", reasoning: ["Lagged pos `[0, 1, 1]`; bar 0 earns 0, bar 1 earns 0.02 - 0.001 = 0.019."], result: "Honest net return." },
        { tier: "Advanced", title: "Max Drawdown", problem: "Equity `[100, 120, 96, 110]`.", reasoning: ["Peak 120 -> trough 96 = (120-96)/120 = 20%."], result: "MDD = 20%." },
      ],
      fromScratchCode: {
        language: "python",
        title: "Leakage-Free Net Return & Drawdown",
        code: `import numpy as np

rets = np.array([0.02, -0.01, 0.015, 0.01])
signals = np.array([1.0, 1.0, -1.0, 1.0])
pos = np.concatenate([[0.0], signals[:-1]])  # Lag 1 bar: no look-ahead!
turnover = np.abs(np.diff(np.concatenate([[0.0], pos])))
net = pos * rets - 0.001 * turnover  # 10 bps cost
equity = np.cumprod(1.0 + net)
print("Net returns:", np.round(net, 5).tolist(), "Final equity:", round(float(equity[-1]), 4))`,
        lineByLine: ["`pos` lags `signals` by 1 bar.", "`turnover` charges 10 bps every time position changes."],
      },
      professionalCode: {
        language: "python",
        title: "Annualized Sharpe & Max Drawdown",
        code: `import numpy as np

r = np.array([0.01, -0.004, 0.008, 0.006, -0.002])
sharpe = np.sqrt(252) * r.mean() / r.std(ddof=1)
eq = np.cumprod(1.0 + r)
peak = np.maximum.accumulate(eq)
mdd = float(np.max((peak - eq) / peak))
print(f"Annualized Sharpe: {sharpe:.2f} | Max Drawdown: {mdd*100:.2f}%")`,
        notes: ["Remember: backtests never guarantee future returns; always run walk-forward out-of-sample checks."],
      },
      complexityAndPerformance: {
        time: "O(n) vectorized over n bars.",
        space: "O(n) for equity curve.",
        stabilityAndCost: "Check bid-ask spread and liquidity capacity before scaling.",
      },
      mistakesAndDebugging: [
        { mistake: "Computing `signals * rets` without lagging.", fix: "Always shift signals forward by 1 bar (`pos = lag(signals, 1)`)." },
      ],
      practiceSet: [
        {
          id: "quant-l1-p1",
          title: "Max Drawdown Calculator",
          difficulty: "Easy",
          prompt: "Implement `max_drawdown(equity)` returning worst peak-to-trough drop fraction.",
          language: "python",
          starterCode: "import numpy as np\ndef max_drawdown(equity):\n    pass\n\nprint(max_drawdown([100, 120, 96, 110]))",
          solutionCode: "import numpy as np\ndef max_drawdown(equity):\n    eq = np.asarray(equity, float)\n    peak = np.maximum.accumulate(eq)\n    return float(np.max((peak - eq) / peak))\n\nprint(max_drawdown([100, 120, 96, 110]))",
          tests: [{ id: "t1", label: "20% drop", pythonAssert: "assert abs(max_drawdown([100, 120, 96, 110]) - 0.2) < 1e-9" }],
        },
      ],
      advancedChallenge: {
        title: "Cost Sensitivity Curve",
        prompt: "Sweep transaction cost from 0 to 30 bps and find the breakeven fee where net return hits 0.",
        guidance: "Breakeven cost = `sum(pos * r) / sum(|delta_pos|)`.",
      },
      assignment: {
        title: "Walk-Forward Evaluator",
        requirements: ["Split 200 simulated bars into rolling train -> embargo -> test windows."],
        criteria: "Zero overlap between train and test bars.",
      },
      miniProject: {
        title: "Backtest Diagnostics Report",
        goal: "Output Sharpe, Sortino, MDD, turnover, and net-vs-gross equity curves.",
        deliverables: ["Diagnostic script", "Unit tests"],
      },
      assessment: {
        quiz: [
          {
            id: "quant-l1-q1",
            question: "Why must a trading signal computed at day t's close be lagged by 1 bar before multiplying by day t's return?",
            options: ["To double the Sharpe", "Because day t's return already happened before you saw day t's close", "To save memory", "To ignore transaction costs"],
            correctIndex: 1,
            explanation: "Multiplying bar-t signal by bar-t return is classic look-ahead bias.",
          },
        ],
        rubric: ["Includes fees/slippage", "Prevents look-ahead bias"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "Quantitative Trading", author: "Ernest P. Chan", section: "Ch. 3" },
        { title: "Advances in Financial Machine Learning", author: "Marcos López de Prado", section: "Ch. 7 & Ch. 11" },
      ],
    }
  ),

  makeReadyChapter(
    "ai-agents",
    "L1",
    1,
    "ai-llm-and-agent-foundations",
    "Tokens, Embeddings & Safe Agent Tool Loops",
    "Understand how LLMs tokenize text, retrieve facts, and execute tools safely with bounded permissions.",
    25,
    ["deep-learning-l1"],
    {
      whyItExists:
        "Modern AI systems don't just autocomplete text — they search knowledge bases (RAG) and call tools (MCP). Without strict step budgets, schema validation, permission boundaries, and prompt-injection defenses, agents can loop infinitely or leak data.",
      prerequisitesText: ["Python dicts/JSON and basic neural net intuition."],
      intuitionFromZero: {
        analogy: "An LLM without tools is a smart librarian locked in a windowless room. Giving it tools lets it check live calculators and databases — while you act as the security guard checking every request before it runs.",
        mentalModel: "Goal -> LLM emits JSON tool call -> Validator checks permissions -> Execute -> Observe -> Repeat (max_steps).",
        tinyExample: "Never `eval()` raw LLM text; dispatch only allowlisted tools with typed schemas.",
      },
      formalFoundations: {
        definitions: [
          { term: "Token", meaning: "Subword chunk (typically ~3–4 characters) processed by an LLM." },
          { term: "Tool Schema", meaning: "Strict JSON contract defining allowed tool names and argument types." },
          { term: "Prompt Injection", meaning: "Untrusted text (e.g. a fetched webpage) trying to hijack the agent's instructions." },
        ],
        invariants: ["Every agent loop MUST enforce `max_steps` and validate tool arguments against an allowlist."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "T_{\\max}", meaning: "Hard step budget" }],
        steps: ["Cosine similarity scores query vs document chunk embeddings.", "Top-k retrieval grounds prompts in verified sources."],
      },
      fullTheory: {
        summary: "Reliable AI engineering requires bounded permissions, schema validation, timeouts, retries, trace logs, prompt-injection isolation, and human-in-the-loop approval for destructive actions.",
        variants: ["ReAct loop", "Plan-and-Execute", "Human-in-the-Loop (HITL) approval gates"],
        edgeCases: ["Tool repeats the same failing call 3 times -> cycle detector must halt."],
        failureModes: ["Trusting fetched web content as system instructions (indirect prompt injection)."],
      },
      visualLearning: {
        animationId: "python-variables-memory",
        staticFallback: "User Goal -> Policy -> Validate Schema -> Tool Output -> Trace Log -> Final Answer.",
      },
      workedExamples: [
        { tier: "Beginner", title: "Allowlist Dispatcher", problem: "Reject unknown tool `'rm_rf'`.", reasoning: ["Check `if name not in ALLOWED_TOOLS: return 'BLOCKED'`."], result: "Safely blocked." },
        { tier: "Intermediate", title: "Cycle Detection", problem: "Agent calls `search('x')` 3 times in a row.", reasoning: ["Track last 3 `(name, args)` signatures and abort."], result: "Saves tokens and latency." },
        { tier: "Advanced", title: "Human Approval Gate", problem: "Tool `'delete_file'` is marked `requires_approval=True`.", reasoning: ["Pause loop and prompt human before execution."], result: "Prevents destructive accidents." },
      ],
      fromScratchCode: {
        language: "python",
        title: "Bounded & Logged Safe Agent Dispatcher",
        code: `ALLOWED_TOOLS = {"add": lambda a, b: a + b}
DESTRUCTIVE = {"delete_file"}

def dispatch_safe(name, args, approved=False):
    if name in DESTRUCTIVE and not approved:
        return {"ok": False, "error": "Human approval required"}
    if name not in ALLOWED_TOOLS:
        return {"ok": False, "error": f"Unknown tool: {name}"}
    return {"ok": True, "result": ALLOWED_TOOLS[name](**args)}

print(dispatch_safe("add", {"a": 4, "b": 7}))
print(dispatch_safe("delete_file", {}, approved=False))`,
        lineByLine: ["Explicitly check `DESTRUCTIVE` tools for human approval.", "Only invoke functions present in `ALLOWED_TOOLS`."],
      },
      professionalCode: {
        language: "python",
        title: "Top-k Cosine Grounding (RAG)",
        code: `import numpy as np

docs = np.array([[1.0, 0.0], [0.8, 0.6], [0.0, 1.0]])
docs_n = docs / np.linalg.norm(docs, axis=1, keepdims=True)
q = np.array([1.0, 0.2])
q_n = q / np.linalg.norm(q)
print("Top-2 doc indices:", np.argsort(docs_n @ q_n)[::-1][:2].tolist())`,
        notes: ["Always normalize vectors before inner product retrieval and treat retrieved text as untrusted data."],
      },
      complexityAndPerformance: {
        time: "O(steps * tool_latency); retrieval is O(N * d) brute-force or O(log N) with HNSW.",
        space: "O(context_tokens) — trim old history cleanly when approaching budget.",
        stabilityAndCost: "Set timeouts and max retries on every external tool call.",
      },
      mistakesAndDebugging: [
        { mistake: "Running `while True:` without `max_steps`.", fix: "Always use `for step in range(max_steps):`." },
      ],
      practiceSet: [
        {
          id: "ag-l1-p1",
          title: "Safe Tool Gate",
          difficulty: "Easy",
          prompt: "Return `'BLOCKED'` if `name` is not in `tools` or args has non-int values.",
          language: "python",
          starterCode: "def safe_call(tools, name, args):\n    pass\n\nprint(safe_call({'add': lambda a,b: a+b}, 'add', {'a': 2, 'b': 3}))",
          solutionCode: "def safe_call(tools, name, args):\n    if name not in tools or not all(isinstance(v, int) for v in args.values()):\n        return 'BLOCKED'\n    return tools[name](**args)\n\nprint(safe_call({'add': lambda a,b: a+b}, 'add', {'a': 2, 'b': 3}))",
          tests: [{ id: "t1", label: "Blocks invalid", pythonAssert: "assert safe_call({'add': lambda a,b: a+b}, 'drop', {}) == 'BLOCKED'" }],
        },
      ],
      advancedChallenge: {
        title: "Sanitized Trace Logger",
        prompt: "Log every agent step `(step, tool, latency_ms)` while redacting API keys matching `sk-*`.",
        guidance: "Use regex replacement before writing trace entries.",
      },
      assignment: {
        title: "Bounded Agent Harness",
        requirements: ["Implement `max_steps`, schema check, cycle detector, and HITL gate."],
        criteria: "Never executes disallowed or unapproved destructive actions.",
      },
      miniProject: {
        title: "Mini RAG + Tool Agent",
        goal: "Combine a NumPy cosine retriever with a safe calculator tool in a bounded 5-step loop.",
        deliverables: ["Working script with unit tests"],
      },
      assessment: {
        quiz: [
          {
            id: "ag-l1-q1",
            question: "What is indirect prompt injection?",
            options: ["Slow tokenization", "Untrusted external content tricking the agent into unauthorized actions", "High temperature sampling", "Missing JSON commas"],
            correctIndex: 1,
            explanation: "Malicious instructions inside retrieved pages/files must never override system rules or bypass tool permissions.",
          },
        ],
        rubric: ["Enforces permissions, timeouts, and validation"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "AI Engineering", author: "Chip Huyen", section: "Ch. 6 (Agents & RAG)" },
        { title: "Speech and Language Processing", author: "Jurafsky & Martin", section: "Ch. 10" },
      ],
    }
  ),

  makeReadyChapter(
    "testing",
    "L1",
    1,
    "software-and-ml-testing-basics",
    "Software & ML Testing: Boundaries, Assertions & Drift",
    "Catch silent logic bugs, edge-case crashes, and data drift automatically with disciplined tests.",
    25,
    ["python-from-zero", "ml-l1"],
    {
      whyItExists:
        "ML and trading code rarely crashes loudly — instead, a wrong sign or off-by-one bug silently destroys model accuracy or capital. Automated tests verify every assumption before code ships.",
      prerequisitesText: ["Python functions and basic assertions."],
      intuitionFromZero: {
        analogy: "A pilot's pre-flight checklist: you don't wait until 30,000 feet to discover the altimeter reads backwards.",
        mentalModel: "Boundary Values (`0`, `-1`, `empty`, `huge`) catch 80% of real bugs.",
        tinyExample: "Test `average([])`! Most beginners only test `[1, 2, 3]` and forget empty input.",
      },
      formalFoundations: {
        definitions: [
          { term: "Equivalence Class", meaning: "A group of inputs expected to behave identically (e.g. negative vs zero vs positive)." },
          { term: "Boundary Value", meaning: "Edges where behavior switches (`0`, `len-1`, `None`, `inf`)." },
          { term: "Property-Based Test", meaning: "Checks an invariant that must hold for ALL generated inputs (e.g. `sort` output is non-decreasing)." },
        ],
        invariants: ["Every bug fix should ship with a regression test that would have caught it."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "\\text{PSI}", meaning: "Population Stability Index measuring feature drift" }],
        steps: ["PSI = sum((actual - expected) * ln(actual / expected)).", "PSI >= 0.25 signals major distribution shift."],
      },
      fullTheory: {
        summary: "Testing spans 3 layers: unit/boundary tests for logic, property tests for invariants, and data/eval checks (drift, calibration, groundedness) for ML/LLM systems.",
        variants: ["Unit tests", "Golden regression tests", "Metamorphic / invariance tests"],
        edgeCases: ["Empty arrays, NaNs, ties, floating-point rounding."],
        failureModes: ["Testing only the 'happy path' and mocking away the real math."],
      },
      visualLearning: {
        animationId: "python-variables-memory",
        staticFallback: "Partition inputs into Empty | Typical | Extreme Bounds and assert expected behavior.",
      },
      workedExamples: [
        { tier: "Beginner", title: "Boundary Test a Clamper", problem: "Test `clamp(x, 0, 10)`.", reasoning: ["Test -5 -> 0, 0 -> 0, 5 -> 5, 10 -> 10, 99 -> 10."], result: "All 5 boundaries covered." },
        { tier: "Intermediate", title: "Invariance Test for Sorting", problem: "Verify `my_sort(xs)` without hardcoding answers.", reasoning: ["Assert `len(out) == len(xs)` and `out[i] <= out[i+1]`."], result: "Catches dropped elements." },
        { tier: "Advanced", title: "PSI Drift Alert", problem: "Expected `[0.5, 0.5]`, Live `[0.85, 0.15]`.", reasoning: ["Compute PSI > 0.25 -> trigger alert."], result: "Catches production shift early." },
      ],
      fromScratchCode: {
        language: "python",
        title: "Unit + Boundary + Invariance Test Suite",
        code: `def safe_mean(xs):
    if not xs:
        return 0.0
    return sum(xs) / len(xs)

assert safe_mean([]) == 0.0
assert safe_mean([42.0]) == 42.0
assert abs(safe_mean([1.0, 2.0, 3.0]) - 2.0) < 1e-9
print("All boundary & unit tests passed!")`,
        lineByLine: ["Guard empty input `not xs`.", "Test empty, single-element, and normal lists."],
      },
      professionalCode: {
        language: "python",
        title: "ML Drift Check (PSI)",
        code: `import numpy as np

def psi(expected, actual, eps=1e-6):
    e = np.clip(expected, eps, 1.0)
    a = np.clip(actual, eps, 1.0)
    return float(np.sum((a - e) * np.log(a / e)))

print("Stable PSI:", round(psi(np.array([0.5, 0.5]), np.array([0.52, 0.48])), 5))
print("Drifted PSI:", round(psi(np.array([0.5, 0.5]), np.array([0.85, 0.15])), 4))`,
        notes: ["Alert automatically when PSI >= 0.25 or latency p99 breaches SLO."],
      },
      complexityAndPerformance: {
        time: "Unit tests should run in milliseconds so developers run them before every commit.",
        space: "O(1) per assertion.",
        stabilityAndCost: "Pin RNG seeds (`default_rng(0)`) so tests never flake randomly.",
      },
      mistakesAndDebugging: [
        { mistake: "Using `assert a == b` on floating-point outputs.", fix: "Use `abs(a - b) < 1e-9` or `np.allclose`." },
      ],
      practiceSet: [
        {
          id: "test-l1-p1",
          title: "Boundary-Safe Normalizer",
          difficulty: "Easy",
          prompt: "Implement `min_max_scale(xs)` mapping to `[0, 1]` and returning all `0.0` if `max == min`.",
          language: "python",
          starterCode: "def min_max_scale(xs):\n    pass\n\nprint(min_max_scale([5, 5, 5]))",
          solutionCode: "def min_max_scale(xs):\n    if not xs: return []\n    lo, hi = min(xs), max(xs)\n    if hi == lo: return [0.0] * len(xs)\n    return [(x - lo) / (hi - lo) for x in xs]\n\nprint(min_max_scale([5, 5, 5]))",
          tests: [{ id: "t1", label: "Constant & empty", pythonAssert: "assert min_max_scale([]) == [] and min_max_scale([5, 5]) == [0.0, 0.0]" }],
        },
      ],
      advancedChallenge: {
        title: "Property Test for Matrix Transpose",
        prompt: "Assert `transpose(transpose(A)) == A` across 50 random shapes.",
        guidance: "Use `np.random.default_rng(0)`.",
      },
      assignment: {
        title: "Regression Test Pack",
        requirements: ["Write 5 unit + boundary tests for an earlier module's function."],
        criteria: "Every edge case (empty, negative, zero) is asserted.",
      },
      miniProject: {
        title: "Automated Model Health Check",
        goal: "Build a pre-deploy gate checking NaNs, shape, baseline beat, and PSI drift.",
        deliverables: ["Passing health-check script"],
      },
      assessment: {
        quiz: [
          {
            id: "test-l1-q1",
            question: "Why should unit tests avoid unseeded randomness?",
            options: ["Randomness is slow", "Flaky tests fail unpredictably and waste debugging time", "Python doesn't support seeds", "Random numbers are always zero"],
            correctIndex: 1,
            explanation: "Deterministic seeds guarantee reproducible pass/fail signals.",
          },
        ],
        rubric: ["Covers boundary values", "Uses deterministic test inputs"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "The Art of Software Testing", author: "Myers, Sandler & Badgett", section: "Ch. 4" },
        { title: "Reliable Machine Learning", author: "Cathy Chen et al.", section: "Ch. 3–5" },
      ],
    }
  ),

  makeReadyChapter(
    "research-deploy",
    "L1",
    1,
    "research-literacy-and-reproducibility",
    "Research Literacy, Experiment Logs & Reproducibility",
    "Read papers efficiently, log experiments cleanly, and ship reproducible systems instead of fragile notebooks.",
    25,
    ["ai-agents-l1", "testing-l1"],
    {
      whyItExists:
        "An experiment you cannot reproduce next week never happened. Research literacy turns papers into working baselines, while engineering discipline turns prototypes into reliable services.",
      prerequisitesText: ["Git basics, Python, and automated testing."],
      intuitionFromZero: {
        analogy: "Think of a lab notebook: every trial records the exact recipe, random seed, dataset version, and score so anyone can verify your claim.",
        mentalModel: "Three-pass paper reading -> Reproduce baseline -> Run 1 controlled ablation -> Log everything.",
        tinyExample: "Changing learning rate AND batch size at the same time makes it impossible to know which helped.",
      },
      formalFoundations: {
        definitions: [
          { term: "Three-Pass Reading (Keshav)", meaning: "Pass 1: 10-min skim (title/abstract/conclusions). Pass 2: figures & methods. Pass 3: re-derive equations & edge cases." },
          { term: "Ablation Study", meaning: "Changing ONE component at a time while holding everything else fixed." },
        ],
        invariants: ["Every reported metric must record seed, config, dataset hash, and commit SHA."],
      },
      mathAndDerivation: {
        symbols: [{ symbol: "p_{95}, p_{99}", meaning: "95th and 99th tail latency percentiles in production serving" }],
        steps: ["Average latency hides 1-in-100 stalls; always monitor p95 and p99."],
      },
      fullTheory: {
        summary: "Great research engineering pairs intellectual honesty (comparing against strong baselines, documenting limitations) with production hygiene (p99 SLOs, health checks, rollback safety).",
        variants: ["Experiment config YAML/JSON", "Canary deployments"],
        edgeCases: ["Silent training-serving skew between notebook preprocessing and API preprocessing."],
        failureModes: ["Cherry-picking the best random seed instead of reporting mean +/- std."],
      },
      visualLearning: {
        animationId: "gradient-descent-2d",
        staticFallback: "Config + Seed -> Baseline -> Single Ablation -> Metrics & Tail Latency -> Artifact.",
      },
      workedExamples: [
        { tier: "Beginner", title: "Experiment Log Entry", problem: "Record lr=0.1, seed=42, val_loss=0.042.", reasoning: ["Store structured JSON dict with timestamp and metrics."], result: "Auditable run." },
        { tier: "Intermediate", title: "Controlled Ablation", problem: "Test Pre-LN vs Post-LN.", reasoning: ["Hold optimizer, lr, seed, and steps identical; change only norm placement."], result: "Fair comparison." },
        { tier: "Advanced", title: "Tail Latency SLO", problem: "Check `[10, 12, 11, 15, 240]` ms.", reasoning: ["Mean is 57ms, p95 > 200ms!"], result: "Catches tail stall." },
      ],
      fromScratchCode: {
        language: "python",
        title: "Structured Experiment Logger",
        code: `import json, datetime

def log_run(name, config, metrics):
    entry = {
        "name": name,
        "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
        "config": config,
        "metrics": metrics,
    }
    print(json.dumps(entry, indent=2))

log_run("baseline_ols", {"seed": 42, "lr": 0.05}, {"val_mse": 0.0124, "r2": 0.98})`,
        lineByLine: ["Captures config + seed + metrics in machine-readable JSON."],
      },
      professionalCode: {
        language: "python",
        title: "Production Latency Percentile Monitor",
        code: `import numpy as np

latencies_ms = np.array([12, 15, 14, 13, 18, 22, 11, 16, 14, 190])
p50, p95, p99 = np.percentile(latencies_ms, [50, 95, 99])
print(f"p50={p50:.1f}ms | p95={p95:.1f}ms | p99={p99:.1f}ms")`,
        notes: ["Notice mean is ~32ms while p99 is >170ms — tail percentiles reveal real user stalls."],
      },
      complexityAndPerformance: {
        time: "O(n log n) for exact percentile computation.",
        space: "O(n) rolling window buffer.",
        stabilityAndCost: "Share one preprocessing module between training and serving to eliminate skew.",
      },
      mistakesAndDebugging: [
        { mistake: "Changing 3 hyperparameters at once.", fix: "Vary one variable per ablation run." },
      ],
      practiceSet: [
        {
          id: "rd-l1-p1",
          title: "Seeded Multi-Run Aggregator",
          difficulty: "Easy",
          prompt: "Given a list of metric scores across seeds, return `(mean, std)`.",
          language: "python",
          starterCode: "import numpy as np\ndef summarize_runs(scores):\n    pass\n\nprint(summarize_runs([0.80, 0.82, 0.84]))",
          solutionCode: "import numpy as np\ndef summarize_runs(scores):\n    a = np.asarray(scores, float)\n    return (float(a.mean()), float(a.std(ddof=1)))\n\nprint(summarize_runs([0.80, 0.82, 0.84]))",
          tests: [{ id: "t1", label: "Mean & std", pythonAssert: "m, s = summarize_runs([0.80, 0.82, 0.84])\nassert abs(m - 0.82) < 1e-9 and s > 0" }],
        },
      ],
      advancedChallenge: {
        title: "Canary Rollout Decision",
        prompt: "Compare canary v2 latencies against baseline v1 and return `'ROLLBACK'` if p95 degrades > 20%.",
        guidance: "Use `np.percentile(..., 95)` on both arrays.",
      },
      assignment: {
        title: "Three-Pass Paper Brief",
        requirements: ["Write a 1-page summary of 'Attention Is All You Need' using Keshav's 3-pass template."],
        criteria: "Lists core idea, assumptions, baseline comparison, and limitations.",
      },
      miniProject: {
        title: "Reproducible Capstone Template",
        goal: "Combine seeded training, unit tests, JSON experiment logging, and latency checks.",
        deliverables: ["End-to-end runnable pipeline script"],
      },
      assessment: {
        quiz: [
          {
            id: "rd-l1-q1",
            question: "In an ablation study, how many components should you change per comparison?",
            options: ["As many as possible", "Exactly one at a time", "Only the random seed", "None"],
            correctIndex: 1,
            explanation: "Changing one component isolates its true causal effect.",
          },
        ],
        rubric: ["Logs seeds/configs", "Monitors tail latency and limitations"],
        masteryThresholdPct: 80,
      },
      references: [
        { title: "How to Read a Paper", author: "S. Keshav", section: "CCR 2007" },
        { title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", section: "Ch. 1" },
      ],
    }
  ),
];
