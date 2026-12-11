import type { AlgorithmTraceStep, ConceptDefinition } from "@/lib/concepts/types";

export const gradientDescentConcept: ConceptDefinition = {
  slug: "gradient-descent",
  track: "mathematics",
  moduleTag: "Track 04 · Optimization & Core ML",
  title: "Gradient Descent",
  subtitle:
    "Iterative first-order optimization: how models walk downhill on a loss surface using local slope.",
  katanaTopicSlug: "gradient-descent",
  prerequisites: ["Derivatives & Chain Rule", "Linear Algebra Vectors"],

  // 1. CONCEPT & THEORY
  theory: {
    intuition:
      "Imagine standing on a misty mountainside at night trying to reach the lowest valley. You cannot see the whole terrain, so you feel the slope right under your boots and take a small step in the steepest downhill direction. Repeat that step-by-step and you naturally settle into a minimum.",
    realExample:
      "Suppose you predict house prices using price = w × size. Your current guess w = 1.0 underpredicts every house, giving a high squared error. Checking the derivative tells you that increasing w lowers the error, so gradient descent nudges w upward each round until predictions match the data.",
    formalIdea:
      "Given a differentiable objective function J(θ), the gradient ∇J(θ) points in the direction of steepest ascent. Moving opposite to the gradient scaled by a learning rate η > 0 iteratively decreases J(θ) under smoothness conditions until ||∇J(θ)|| approaches zero.",
    mathLatex: [
      String.raw`\theta_{t+1} = \theta_t - \eta \, \nabla_\theta J(\theta_t)`,
      String.raw`J(w) = \frac{1}{N} \sum_{i=1}^{N} (w x_i - y_i)^2 \implies \frac{dJ}{dw} = \frac{2}{N} \sum_{i=1}^{N} (w x_i - y_i) x_i`,
    ],
  },

  // 2. DIAGRAMS
  diagrams: [
    {
      id: "gd-lr-regimes",
      title: "Learning Rate Regimes on a Convex Loss Curve",
      caption:
        "Too small η creeps slowly; well-tuned η converges smoothly to θ*; too large η overshoots and diverges.",
      svgMarkup: `<svg viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect x="0" y="0" width="680" height="180" fill="#141815"/>
        <!-- Small LR -->
        <path d="M 30 35 Q 110 175 190 35" fill="none" stroke="#c9a24d" stroke-width="2"/>
        <circle cx="48" cy="64" r="4" fill="#6fa68e"/>
        <circle cx="60" cy="83" r="4" fill="#6fa68e"/>
        <circle cx="72" cy="100" r="4" fill="#6fa68e"/>
        <text x="110" y="165" text-anchor="middle" fill="#f2eadc" font-size="11">Small η (Slow)</text>
        <!-- Optimal LR -->
        <path d="M 260 35 Q 340 175 420 35" fill="none" stroke="#c9a24d" stroke-width="2"/>
        <circle cx="278" cy="64" r="4" fill="#f2eadc"/>
        <circle cx="308" cy="104" r="4" fill="#f2eadc"/>
        <circle cx="340" cy="116" r="5" fill="#6fa68e"/>
        <text x="340" y="165" text-anchor="middle" fill="#6fa68e" font-size="11">Balanced η (Converges)</text>
        <!-- Overshoot LR -->
        <path d="M 490 35 Q 570 175 650 35" fill="none" stroke="#c9a24d" stroke-width="2"/>
        <path d="M 515 72 L 635 55 L 498 40" fill="none" stroke="#e07a5f" stroke-width="1.8" stroke-dasharray="4 3"/>
        <circle cx="515" cy="72" r="4" fill="#e07a5f"/>
        <circle cx="635" cy="55" r="4" fill="#e07a5f"/>
        <text x="570" y="165" text-anchor="middle" fill="#e07a5f" font-size="11">Large η (Diverges)</text>
      </svg>`,
    },
  ],

  // 3. FLOWCHART
  flowchart: {
    nodes: [
      { id: "start", label: "Start (w₀, η, max_steps)", kind: "start", x: 210, y: 34 },
      { id: "grad", label: "Compute g = ∇J(w)", kind: "process", x: 210, y: 102 },
      { id: "check", label: "step ≥ max_steps or |g| < ε ?", kind: "decision", x: 210, y: 170 },
      { id: "update", label: "Update w ← w - η · g", kind: "process", x: 210, y: 238 },
      { id: "end", label: "Return converged w*", kind: "end", x: 210, y: 306 },
    ],
    edges: [
      { from: "start", to: "grad" },
      { from: "grad", to: "check" },
      { from: "check", to: "update", label: "No" },
      { from: "check", to: "end", label: "Yes" },
    ],
  },

  // 4. NUMBERED PSEUDOCODE
  pseudocode: [
    "function gradient_descent(w0, lr, max_steps, tol=1e-4):",
    "  w = w0",
    "  for step in 0 .. max_steps - 1:",
    "    grad = 2 * (w - 3.0)          # d/dw of (w - 3)^2 + 1",
    "    if abs(grad) < tol: break     # converged",
    "    w = w - lr * grad             # downhill step",
    "  return w",
  ],

  // 5. INTERACTIVE CHALK ANIMATION
  animation: {
    title: "Minimizing J(w) = (w - 3)² + 1",
    params: [
      { key: "w0", label: "Initial w₀", min: -4, max: 8, step: 0.5, defaultValue: -3 },
      { key: "lr", label: "Learning Rate (η)", min: 0.05, max: 1.15, step: 0.05, defaultValue: 0.2 },
      { key: "steps", label: "Max Steps", min: 2, max: 18, step: 1, defaultValue: 10 },
    ],
    validateParams: (params) => {
      if (!(params.lr > 0 && params.lr <= 1.2)) {
        return { valid: false, error: "Learning rate η must be in (0, 1.2]." };
      }
      if (!(params.steps >= 1 && params.steps <= 30)) {
        return { valid: false, error: "Steps must be between 1 and 30." };
      }
      return { valid: true };
    },
    computeTrace: (params) => {
      const steps: AlgorithmTraceStep[] = [];
      let w = params.w0 ?? -3;
      const lr = params.lr ?? 0.2;
      const maxSteps = Math.round(params.steps ?? 10);
      const tol = 1e-4;

      const lossAt = (val: number) => (val - 3.0) * (val - 3.0) + 1.0;

      steps.push({
        stepIndex: 0,
        activeLine: 2,
        activeNodeId: "start",
        variables: { step: 0, w: +w.toFixed(4), grad: +(2 * (w - 3)).toFixed(4), loss: +lossAt(w).toFixed(4), lr },
        explanation: `Initialize w = ${w.toFixed(2)} with learning rate η = ${lr}.`,
        visualState: { w, loss: lossAt(w), trail: [w] },
      });

      const trail = [w];
      for (let s = 0; s < maxSteps; s++) {
        const grad = 2.0 * (w - 3.0);
        if (Math.abs(grad) < tol) {
          steps.push({
            stepIndex: steps.length,
            activeLine: 5,
            activeNodeId: "end",
            variables: { step: s, w: +w.toFixed(4), grad: +grad.toFixed(5), loss: +lossAt(w).toFixed(4), lr },
            explanation: `Gradient |${grad.toFixed(5)}| < tol (${tol}). Converged near w* = 3.0.`,
            visualState: { w, loss: lossAt(w), trail: [...trail] },
          });
          break;
        }
        const nextW = w - lr * grad;
        trail.push(nextW);
        steps.push({
          stepIndex: steps.length,
          activeLine: 6,
          activeNodeId: "update",
          variables: {
            step: s + 1,
            w: +nextW.toFixed(4),
            grad: +grad.toFixed(4),
            loss: +lossAt(nextW).toFixed(4),
            delta: +(-lr * grad).toFixed(4),
          },
          explanation: `Step ${s + 1}: grad = ${grad.toFixed(3)}, move Δw = ${(-lr * grad).toFixed(3)} → w = ${nextW.toFixed(3)}.`,
          visualState: { w: nextW, prevW: w, grad, loss: lossAt(nextW), trail: [...trail] },
        });
        w = nextW;
        if (Math.abs(w) > 50) break;
      }

      return steps;
    },
    drawFrame: (ctx, width, height, step, _trace, _params) => {
      const padX = 56;
      const padY = 38;
      const plotW = width - padX * 2;
      const plotH = height - padY * 2;

      const xMin = -5;
      const xMax = 11;
      const yMin = 0;
      const yMax = 55;

      const toPxX = (x: number) => padX + ((x - xMin) / (xMax - xMin)) * plotW;
      const toPxY = (y: number) => height - padY - ((y - yMin) / (yMax - yMin)) * plotH;

      // Axes in muted chalk
      ctx.strokeStyle = "rgba(242, 234, 220, 0.32)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(padX, height - padY);
      ctx.lineTo(width - padX, height - padY);
      ctx.moveTo(padX, padY);
      ctx.lineTo(padX, height - padY);
      ctx.stroke();

      // Target minimum marker w* = 3
      const starX = toPxX(3);
      ctx.strokeStyle = "rgba(111, 166, 142, 0.55)";
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(starX, padY);
      ctx.lineTo(starX, height - padY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#6fa68e";
      ctx.font = "12px monospace";
      ctx.fillText("w* = 3.0", starX - 24, height - padY + 18);

      // Draw parabola J(w) = (w - 3)^2 + 1
      ctx.strokeStyle = "#f2eadc";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const x = xMin + (i / 140) * (xMax - xMin);
        const y = (x - 3) * (x - 3) + 1;
        const px = toPxX(x);
        const py = Math.max(padY, toPxY(y));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Draw trajectory trail
      const trail = (step.visualState.trail as number[]) ?? [];
      for (let i = 0; i < trail.length; i++) {
        const wx = trail[i];
        const wy = (wx - 3) * (wx - 3) + 1;
        const px = toPxX(wx);
        const py = Math.max(padY, Math.min(height - padY, toPxY(wy)));
        if (i > 0) {
          const pwx = trail[i - 1];
          const pwy = (pwx - 3) * (pwx - 3) + 1;
          ctx.strokeStyle = "rgba(201, 162, 77, 0.65)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(toPxX(pwx), Math.max(padY, Math.min(height - padY, toPxY(pwy))));
          ctx.lineTo(px, py);
          ctx.stroke();
        }
        ctx.fillStyle = i === trail.length - 1 ? "#e07a5f" : "#c9a24d";
        ctx.beginPath();
        ctx.arc(px, py, i === trail.length - 1 ? 6 : 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw local tangent line at current w
      const curW = (step.visualState.w as number) ?? 0;
      const curY = (curW - 3) * (curW - 3) + 1;
      const slope = 2 * (curW - 3);
      ctx.strokeStyle = "#e07a5f";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(toPxX(curW - 1.4), toPxY(curY - 1.4 * slope));
      ctx.lineTo(toPxX(curW + 1.4), toPxY(curY + 1.4 * slope));
      ctx.stroke();

      ctx.fillStyle = "#f2eadc";
      ctx.font = "12px monospace";
      ctx.fillText(`J(w) = (w - 3)² + 1`, padX + 10, padY + 16);
    },
  },

  // 6. MAIN CODE (From scratch + Library)
  mainCode: {
    scratchTitle: "From Scratch (NumPy)",
    scratchCode: `import numpy as np

# Fit y = 2.5*x + 1.0 using batch gradient descent
X = np.array([1.0, 2.0, 3.0, 4.0, 5.0])
y = np.array([3.5, 6.0, 8.5, 11.0, 13.5])

w, b = 0.0, 0.0
lr = 0.05

for epoch in range(250):
    preds = w * X + b
    err = preds - y
    dw = (2.0 / len(X)) * np.dot(err, X)
    db = (2.0 / len(X)) * np.sum(err)
    w -= lr * dw
    b -= lr * db

print(f"Learned w = {w:.4f}, b = {b:.4f}")
print(f"Final MSE = {np.mean((w * X + b - y)**2):.6f}")`,
    libraryTitle: "Library Version (NumPy / SGD Style)",
    libraryCode: `import numpy as np

# Vectorized SGDRegressor-style update with learning rate schedule
X = np.array([[1.0], [2.0], [3.0], [4.0], [5.0]])
y = np.array([3.5, 6.0, 8.5, 11.0, 13.5])

rng = np.random.default_rng(7)
w = np.zeros(1)
b = 0.0
eta0 = 0.06

for epoch in range(180):
    idx = rng.permutation(len(X))
    for i in idx:
        xi, yi = X[i], y[i]
        pred = float(np.dot(xi, w) + b)
        grad = pred - yi
        lr = eta0 / (1.0 + 0.01 * epoch)
        w -= lr * grad * xi
        b -= lr * grad

print(f"SGD w = {w[0]:.4f}, b = {b:.4f}")`,
    colabUrl: "https://colab.research.google.com/",
    colabNote: "Open in Google Colab for GPU/PyTorch autograd experiments",
  },

  // 7. APPLIED QUESTIONS (3 Solved)
  appliedQuestions: [
    {
      id: "aq-1",
      title: "Single-Step Linear Regression Update",
      domain: "Supervised ML",
      statement:
        "Given two points (x₁=1, y₁=3) and (x₂=2, y₂=5), model ŷ = w·x starts at w₀ = 1.0 with η = 0.1. Compute w₁ after one batch MSE gradient descent step.",
      steps: [
        "Predictions at w₀ = 1.0: ŷ₁ = 1.0, ŷ₂ = 2.0.",
        "Errors (ŷ - y): e₁ = 1 - 3 = -2, e₂ = 2 - 5 = -3.",
        "Gradient dJ/dw = (2/2) * (e₁·x₁ + e₂·x₂) = (-2·1 + -3·2) = -8.",
        "Update: w₁ = 1.0 - 0.1 * (-8) = 1.8.",
      ],
      answer: "w₁ = 1.8",
    },
    {
      id: "aq-2",
      title: "L2-Regularized (Ridge) Objective Step",
      domain: "Regularized Optimization",
      statement:
        "Minimize J(w) = (w - 4)² + λw² with λ = 1, starting at w₀ = 0 and η = 0.2. Find w₁ and the exact optimum w*.",
      steps: [
        "Derivative: dJ/dw = 2(w - 4) + 2λw = 2(w - 4) + 2w = 4w - 8.",
        "At w₀ = 0: grad = -8 → w₁ = 0 - 0.2(-8) = 1.6.",
        "Setting 4w* - 8 = 0 gives w* = 2.0 (shrunk halfway from 4 toward 0).",
      ],
      answer: "w₁ = 1.6, optimum w* = 2.0",
    },
    {
      id: "aq-3",
      title: "Tuning Mean-Reversion Speed in Quant Signals",
      domain: "Quant Research",
      statement:
        "A trading desk minimizes spread residual L(k) = (k - 0.35)² + 0.02 from k₀ = 0.10 with η = 0.4. Compute k₁ and k₂.",
      steps: [
        "Gradient dL/dk = 2(k - 0.35).",
        "Step 1: g₀ = 2(0.10 - 0.35) = -0.50 → k₁ = 0.10 - 0.4(-0.50) = 0.30.",
        "Step 2: g₁ = 2(0.30 - 0.35) = -0.10 → k₂ = 0.30 - 0.4(-0.10) = 0.34.",
      ],
      answer: "k₁ = 0.30, k₂ = 0.34 (converging to 0.35)",
    },
  ],

  // 8. PRACTICE (5 Questions Easy -> Hard)
  practice: [
    {
      id: "p1",
      title: "One Gradient Descent Step on a Quadratic",
      difficulty: "Easy",
      prompt:
        "Implement `gd_step(w, lr)` that returns one gradient descent update on J(w) = (w - 5)².",
      hint: "The derivative of (w - 5)² is 2 * (w - 5). Return w - lr * grad.",
      starterCode: `def gd_step(w: float, lr: float) -> float:
    # TODO: return updated w for J(w) = (w - 5)^2
    pass
`,
      referenceSolution: `def gd_step(w: float, lr: float) -> float:
    grad = 2.0 * (w - 5.0)
    return w - lr * grad`,
      tests: [
        { id: "p1_v1", label: "gd_step(1.0, 0.25) == 3.0", code: "assert abs(gd_step(1.0, 0.25) - 3.0) < 1e-6" },
        { id: "p1_h1", label: "Fixed point at minimum", hidden: true, code: "assert abs(gd_step(5.0, 0.3) - 5.0) < 1e-6" },
      ],
    },
    {
      id: "p2",
      title: "Run N Steps to Converge",
      difficulty: "Easy",
      prompt:
        "Implement `minimize_quadratic(w0, lr, steps)` to minimize J(w) = (w + 2)² + 3 and return the final w.",
      hint: "Gradient of (w + 2)² + 3 is 2 * (w + 2). Loop `steps` times updating w.",
      starterCode: `def minimize_quadratic(w0: float, lr: float, steps: int) -> float:
    w = w0
    # TODO: update w for N iterations
    return w
`,
      referenceSolution: `def minimize_quadratic(w0: float, lr: float, steps: int) -> float:
    w = w0
    for _ in range(steps):
        w = w - lr * (2.0 * (w + 2.0))
    return w`,
      tests: [
        { id: "p2_v1", label: "Converges near -2.0", code: "assert abs(minimize_quadratic(4.0, 0.2, 30) - (-2.0)) < 1e-3" },
        { id: "p2_h1", label: "Exact 1-step jump at lr=0.5", hidden: true, code: "assert abs(minimize_quadratic(10.0, 0.5, 1) - (-2.0)) < 1e-6" },
      ],
    },
    {
      id: "p3",
      title: "1D Linear Regression Gradient",
      difficulty: "Medium",
      prompt:
        "Implement `mse_grad(x, y, w)` using NumPy to return d/dw of mean((w*x - y)²).",
      hint: "Compute err = w * x - y, then return 2.0 * np.mean(err * x).",
      starterCode: `import numpy as np

def mse_grad(x: np.ndarray, y: np.ndarray, w: float) -> float:
    # TODO: return gradient of MSE with respect to w
    pass
`,
      referenceSolution: `import numpy as np

def mse_grad(x: np.ndarray, y: np.ndarray, w: float) -> float:
    err = w * x - y
    return float(2.0 * np.mean(err * x))`,
      tests: [
        {
          id: "p3_v1",
          label: "Zero gradient at exact slope",
          code: "import numpy as np\nassert abs(mse_grad(np.array([1.,2.,3.]), np.array([2.,4.,6.]), 2.0)) < 1e-6",
        },
        {
          id: "p3_h1",
          label: "Negative gradient when underestimating",
          hidden: true,
          code: "import numpy as np\nassert abs(mse_grad(np.array([1.,2.]), np.array([3.,5.]), 1.0) - (-8.0)) < 1e-6",
        },
      ],
    },
    {
      id: "p4",
      title: "Momentum Gradient Descent",
      difficulty: "Medium",
      prompt:
        "Implement `momentum_gd(w0, lr, beta, steps)` for J(w) = (w - 4)² using v = beta*v + grad; w = w - lr*v.",
      hint: "Initialize v = 0.0 before the loop and update v before subtracting lr * v from w.",
      starterCode: `def momentum_gd(w0: float, lr: float, beta: float, steps: int) -> float:
    w, v = w0, 0.0
    # TODO
    return w
`,
      referenceSolution: `def momentum_gd(w0: float, lr: float, beta: float, steps: int) -> float:
    w, v = w0, 0.0
    for _ in range(steps):
        grad = 2.0 * (w - 4.0)
        v = beta * v + grad
        w = w - lr * v
    return w`,
      tests: [
        { id: "p4_v1", label: "Converges to 4.0", code: "assert abs(momentum_gd(0.0, 0.1, 0.7, 80) - 4.0) < 1e-3" },
        { id: "p4_h1", label: "First step matches vanilla GD", hidden: true, code: "assert abs(momentum_gd(0.0, 0.1, 0.9, 1) - 0.8) < 1e-6" },
      ],
    },
    {
      id: "p5",
      title: "2D Rosenbrock-Style Anisotropic Valley",
      difficulty: "Hard",
      prompt:
        "Implement `gd_2d(x0, y0, lr, steps)` to minimize f(x, y) = (x - 1)² + 10·(y + 2)² and return (x, y).",
      hint: "df/dx = 2*(x - 1), df/dy = 20*(y + 2). Notice y has 10× steeper curvature so lr must stay ≤ 0.09.",
      starterCode: `def gd_2d(x0: float, y0: float, lr: float, steps: int):
    x, y = x0, y0
    # TODO
    return (x, y)
`,
      referenceSolution: `def gd_2d(x0: float, y0: float, lr: float, steps: int):
    x, y = x0, y0
    for _ in range(steps):
        gx = 2.0 * (x - 1.0)
        gy = 20.0 * (y + 2.0)
        x -= lr * gx
        y -= lr * gy
    return (x, y)`,
      tests: [
        {
          id: "p5_v1",
          label: "Converges to (1, -2)",
          code: "rx, ry = gd_2d(-2.0, 1.0, 0.05, 120)\nassert abs(rx - 1.0) < 1e-2 and abs(ry + 2.0) < 1e-2",
        },
        {
          id: "p5_h1",
          label: "Accurate gradient ratio check",
          hidden: true,
          code: "rx, ry = gd_2d(0.0, 0.0, 0.04, 1)\nassert abs(rx - 0.08) < 1e-6 and abs(ry - (-1.6)) < 1e-6",
        },
      ],
    },
  ],

  // 9. WRAP-UP
  wrapUp: {
    commonMistakes: [
      "Choosing a learning rate η that is too large causes loss to oscillate or diverge to NaN.",
      "Forgetting to scale features: unnormalized features create narrow ravines where vanilla GD zig-zags.",
      "Forgetting to zero gradients or confusing gradient ascent (+η∇J) with descent (-η∇J).",
    ],
    quiz: [
      {
        id: "q1",
        question: "Why do we subtract η∇J(θ) instead of adding it when minimizing J?",
        options: [
          "Because the gradient ∇J points toward steepest ascent, so -∇J points downhill.",
          "Because η is always negative.",
          "To maximize the variance of the weights.",
          "Because derivatives are undefined at minima.",
        ],
        correctIndex: 0,
        explanation: "The gradient always points in the direction of greatest increase; moving opposite decreases J.",
      },
      {
        id: "q2",
        question: "What happens on f(w) = w² if η > 1.0?",
        options: [
          "It converges in 1 step.",
          "The iterates overshoot 0 with growing magnitude and diverge.",
          "The gradient becomes zero immediately.",
          "Nothing changes.",
        ],
        correctIndex: 1,
        explanation: "Since w_{t+1} = (1 - 2η)w_t, |1 - 2η| > 1 when η > 1, causing exponential divergence.",
      },
    ],
    cheatSheet: [
      "Update rule: θ ← θ - η ∇J(θ)",
      "Convergence condition for L-smooth convex f: 0 < η < 2 / L",
      "Always standardize features (zero mean, unit variance) before running GD.",
      "Momentum (v ← βv + ∇J) damps oscillations in high-curvature ravines.",
    ],
    interviewQuestions: [
      {
        question: "How do Batch GD, Stochastic GD (SGD), and Mini-Batch GD differ?",
        answer:
          "Batch GD uses all N samples per update (exact gradient, slow per step); SGD uses 1 sample (noisy updates that can escape saddle points); Mini-Batch GD uses B samples (e.g. 32–256) to balance GPU vectorization and gradient variance.",
      },
      {
        question: "Why does feature scaling accelerate Gradient Descent?",
        answer:
          "Unscaled features stretch loss contours into elongated ellipses with a high condition number, forcing smaller η and zig-zagging. Standardization makes contours closer to spherical.",
      },
    ],
    sources: [
      {
        title: "Stanford CS229 Lecture Notes (Linear Regression & Gradient Descent)",
        url: "https://cs229.stanford.edu/notes2022fall/main_notes.pdf",
        license: "Educational Reference (Link-Only)",
      },
      {
        title: "Boyd & Vandenberghe — Convex Optimization",
        url: "https://web.stanford.edu/~boyd/cvxbook/",
        license: "Free Academic PDF (Link-Only)",
      },
    ],
  },
};
