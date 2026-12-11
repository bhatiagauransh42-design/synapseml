import type { ConceptDefinition } from "../../lib/concepts/types.ts";
import { buildConcept, makePractice, drawChalkStateBoxes } from "./concept-factory.ts";

export const CLASSICAL_ML_CONCEPTS: readonly ConceptDefinition[] = [
  buildConcept({
    slug: "linear-regression",
    title: "Linear Regression & Normal Equations",
    subtitle: "Fitting a hyperplane to continuous targets via closed-form least squares or gradient descent.",
    trackId: "classical-ml",
    moduleNumber: 5,
    order: 1,
    difficulty: "beginner",
    estimatedMinutes: 25,
    prerequisites: ["matrices-linear-transforms", "gradient-descent"],
    nextConceptSlug: "regularization-ridge-lasso",
    intuition: "Linear regression draws the straight line (or hyperplane) that minimizes the sum of squared vertical errors between predictions and true values.",
    realWorldExample: "Predicting house prices from square footage, bedroom count, and neighborhood distance.",
    formalMath: "\\hat{y} = Xw, \\qquad \\mathcal{L}(w) = \\frac{1}{n}\\|Xw - y\\|_2^2, \\qquad w^* = (X^T X)^{-1} X^T y",
    mathDefinitions: [
      { symbol: "X", meaning: "Design matrix (n samples × d features, with bias column of 1s)" },
      { symbol: "w^*", meaning: "Closed-form OLS weights" },
      { symbol: "R^2", meaning: "1 - SS_res / SS_tot (variance explained)" },
    ],
    diagramMermaid: `flowchart LR
  X["Features X (with 1s)"] --> OLS["Solve (X^T X) w = X^T y"]
  OLS --> PRED["y_hat = X w"]
  PRED --> R2["Evaluate MSE & R^2"]`,
    flowchartSteps: [
      { id: "n1", label: "Add bias column", detail: "Concatenate column of 1s to X" },
      { id: "n2", label: "Solve normal equation", detail: "w = solve(X.T @ X, X.T @ y)" },
      { id: "n3", label: "Predict & score", detail: "Compute MSE and R^2" },
    ],
    pseudocode: [
      "function fit_ols(X, y):",
      "  Xb = prepend_ones(X)",
      "  w = solve(Xb.T @ Xb, Xb.T @ y)",
      "  return w",
    ],
    params: [
      { key: "slope", label: "True Slope", min: 0.5, max: 4, step: 0.5, defaultValue: 2 },
      { key: "noise", label: "Noise", min: 0, max: 1, step: 0.1, defaultValue: 0.2 },
    ],
    buildTrace: (p) => {
      const m = p.slope ?? 2, noise = p.noise ?? 0.2;
      const mse = noise * noise, r2 = Math.max(0, 1 - mse / (m * m + 0.5));
      return [
        { step: 0, pseudocodeLine: 1, flowchartNodeId: "n1", explanation: "Assemble design matrix Xb with intercept column.", variables: { slope: m, noise } },
        { step: 1, pseudocodeLine: 2, flowchartNodeId: "n2", explanation: `Solve (Xb^T Xb) w = Xb^T y -> w ≈ [${m.toFixed(2)}, 0.00].`, variables: { w_slope: m, w_bias: 0 } },
        { step: 2, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: `MSE ≈ ${mse.toFixed(3)}, R^2 ≈ ${r2.toFixed(3)}.`, variables: { mse: Number(mse.toFixed(3)), r2: Number(r2.toFixed(3)) } },
      ];
    },
    scratchCode: `import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([3.0, 5.0, 7.0, 9.0])
Xb = np.column_stack([np.ones_like(x), x])
w = np.linalg.solve(Xb.T @ Xb, Xb.T @ y)
print("Intercept, Slope:", np.round(w, 4).tolist())`,
    libraryCode: `import numpy as np

X = np.array([[1.0, 1.0], [1.0, 2.0], [1.0, 3.0]])
y = np.array([2.0, 4.0, 6.0])
w, *_ = np.linalg.lstsq(X, y, rcond=None)
print("lstsq weights:", np.round(w, 4).tolist())`,
    appliedQuestions: [
      { title: "Multicollinearity", situation: "Two features are identical: x2 = 2*x1.", mathOrLogic: "X^T X becomes singular (det = 0)", solutionSteps: ["(X^T X)^-1 fails or explodes.", "Use lstsq/SVD or Ridge."], finalResult: "Drop redundant feature or add L2 penalty." },
      { title: "R^2 Interpretation", situation: "Model gets MSE=4 while target variance is 16.", mathOrLogic: "R^2 = 1 - 4/16 = 0.75", solutionSteps: ["75% of target variance is explained."], finalResult: "R^2 = 0.75." },
      { title: "When to Use GD vs OLS", situation: "d = 100,000 features.", mathOrLogic: "Inverting d×d matrix costs O(d^3)", solutionSteps: ["Direct solve is too slow.", "SGD/Adam costs O(nd) per epoch."], finalResult: "Use iterative optimization for huge d." },
    ],
    practice: [
      makePractice("lr-1", "Simple 1D OLS", "easy", "Return `(slope, intercept)` for 1D arrays `x, y`.", "slope = cov(x,y)/var(x)", "import numpy as np\ndef fit_1d(x, y):\n    pass\n", "import numpy as np\ndef fit_1d(x, y):\n    x, y = np.asarray(x, float), np.asarray(y, float)\n    xm, ym = x.mean(), y.mean()\n    m = float(np.sum((x - xm) * (y - ym)) / np.sum((x - xm) ** 2))\n    return (m, float(ym - m * xm))\n", "Exact line", "m, b = fit_1d([1, 2, 3], [3, 5, 7])\nassert abs(m - 2.0) < 1e-9 and abs(b - 1.0) < 1e-9", "Negative slope", "m, b = fit_1d([0, 2], [4, 0])\nassert abs(m + 2.0) < 1e-9 and abs(b - 4.0) < 1e-9"),
      makePractice("lr-2", "MSE & R2 Score", "easy", "Return `(mse, r2)` given `y_true, y_pred`.", "R2 = 1 - sum((y-yp)^2)/sum((y-mean)^2)", "import numpy as np\ndef regression_scores(y_true, y_pred):\n    pass\n", "import numpy as np\ndef regression_scores(y_true, y_pred):\n    yt, yp = np.asarray(y_true, float), np.asarray(y_pred, float)\n    mse = float(np.mean((yt - yp) ** 2))\n    ss_res = np.sum((yt - yp) ** 2)\n    ss_tot = np.sum((yt - yt.mean()) ** 2)\n    return (mse, float(1.0 - ss_res / ss_tot))\n", "Perfect fit", "assert regression_scores([1, 2, 3], [1, 2, 3]) == (0.0, 1.0)", "Mean baseline", "mse, r2 = regression_scores([1, 2, 3], [2, 2, 2])\nassert abs(r2) < 1e-12"),
      makePractice("lr-3", "Multi-Feature Normal Eq", "medium", "Fit linear regression with intercept using `np.linalg.lstsq` and return `(weights, bias)`.", "Prepend 1s column.", "import numpy as np\ndef fit_ols(X, y):\n    pass\n", "import numpy as np\ndef fit_ols(X, y):\n    X = np.asarray(X, float)\n    Xb = np.column_stack([np.ones(len(X)), X])\n    theta, *_ = np.linalg.lstsq(Xb, np.asarray(y, float), rcond=None)\n    return (theta[1:], float(theta[0]))\n", "y = 2*x0 - 3*x1 + 5", "X = np.array([[1,0],[0,1],[1,1],[2,1]], float)\ny = 2*X[:,0] - 3*X[:,1] + 5\nw, b = fit_ols(X, y)\nassert np.allclose(w, [2.0, -3.0]) and abs(b - 5.0) < 1e-6", "Zero bias", "X = np.array([[1],[2],[3]], float)\nw, b = fit_ols(X, [4, 8, 12])\nassert np.allclose(w, [4.0]) and abs(b) < 1e-6"),
      makePractice("lr-4", "OLS via Gradient Descent", "medium", "Fit `y = w*x + b` for `epochs` with learning rate `lr`.", "Grad w = (2/n)*sum((yp-y)*x)", "import numpy as np\ndef fit_ols_gd(x, y, lr=0.05, epochs=300):\n    pass\n", "import numpy as np\ndef fit_ols_gd(x, y, lr=0.05, epochs=300):\n    x, y = np.asarray(x, float), np.asarray(y, float)\n    w, b = 0.0, 0.0\n    for _ in range(epochs):\n        err = (w * x + b) - y\n        w -= lr * float(2.0 * np.mean(err * x))\n        b -= lr * float(2.0 * np.mean(err))\n    return (w, b)\n", "Converges on y=2x+1", "w, b = fit_ols_gd([1, 2, 3, 4], [3, 5, 7, 9], 0.05, 500)\nassert abs(w - 2.0) < 0.05 and abs(b - 1.0) < 0.1", "Zero line", "w, b = fit_ols_gd([1, 2], [0, 0], 0.05, 100)\nassert abs(w) < 1e-3"),
      makePractice("lr-5", "Polynomial Features Regression", "hard", "Fit degree-2 polynomial `y = c0 + c1*x + c2*x^2` via `lstsq` and return `(c0, c1, c2)`.", "Stack `[1, x, x**2]`.", "import numpy as np\ndef fit_poly2(x, y):\n    pass\n", "import numpy as np\ndef fit_poly2(x, y):\n    x = np.asarray(x, float)\n    X = np.column_stack([np.ones_like(x), x, x ** 2])\n    c, *_ = np.linalg.lstsq(X, np.asarray(y, float), rcond=None)\n    return tuple(float(v) for v in c)\n", "y = 1 + 2x + 3x^2", "x = np.array([-2, -1, 0, 1, 2], float)\ny = 1 + 2*x + 3*(x**2)\nc = fit_poly2(x, y)\nassert np.allclose(c, [1.0, 2.0, 3.0], atol=1e-6)", "Linear is special case", "x = np.array([0, 1, 2, 3], float)\nc = fit_poly2(x, 5 + 4*x)\nassert np.allclose(c, [5.0, 4.0, 0.0], atol=1e-6)"),
    ],
    commonMistakes: ["Forgetting to add the intercept column of 1s.", "Computing R^2 on unscaled or mismatched length arrays."],
    quiz: [{ question: "What is the time complexity of inverting X^T X for d features?", options: ["O(d)", "O(d log d)", "O(d^3)", "O(n)"], correctIndex: 2, explanation: "Matrix inversion / linear solve scales cubically in feature count d." }],
    cheatSheet: ["w* = (X^T X)^-1 X^T y", "R^2 = 1 - SS_res/SS_tot", "Use GD when d is very large"],
    interviewQuestions: ["What are the Gauss-Markov assumptions for OLS?", "Why can R^2 never decrease when adding features to training data?"],
  }),

  buildConcept({
    slug: "regularization-ridge-lasso",
    title: "Bias-Variance Tradeoff, Ridge & Lasso",
    subtitle: "Controlling overfitting by penalizing weight magnitudes with L2 and L1 norms.",
    trackId: "classical-ml",
    moduleNumber: 5,
    order: 2,
    difficulty: "beginner",
    estimatedMinutes: 25,
    prerequisites: ["linear-regression"],
    nextConceptSlug: "logistic-regression",
    intuition: "Too-flexible models memorize training noise (high variance); too-rigid models miss the signal (high bias). Ridge (L2) shrinks all weights smoothly, while Lasso (L1) drives irrelevant weights to exact zero.",
    realWorldExample: "High-dimensional genomics regression with 20,000 genes uses Lasso to select only the 50 predictive biomarkers.",
    formalMath: "\\mathcal{L}_{\\text{Ridge}}(w) = \\|Xw - y\\|_2^2 + \\lambda \\|w\\|_2^2, \\qquad w^*_{\\text{Ridge}} = (X^T X + \\lambda I)^{-1} X^T y",
    mathDefinitions: [
      { symbol: "\\lambda", meaning: "Regularization strength (>= 0)" },
      { symbol: "\\lambda \\|w\\|_2^2", meaning: "Ridge L2 penalty (shrinks weights)" },
      { symbol: "\\lambda \\|w\\|_1", meaning: "Lasso L1 penalty (induces sparsity)" },
    ],
    diagramMermaid: `flowchart LR
  LOSS["Data Loss ||Xw-y||^2"] --> CHOICE{"Penalty Type"}
  CHOICE -->|L2| RIDGE["Ridge: shrinks weights, closed form"]
  CHOICE -->|L1| LASSO["Lasso: sparse weights = 0"]`,
    flowchartSteps: [
      { id: "n1", label: "Standardize features", detail: "Scale features so penalty treats them fairly" },
      { id: "n2", label: "Add lambda * I", detail: "Makes X^T X + lambda*I strictly invertible" },
      { id: "n3", label: "Tune lambda via CV", detail: "Pick lambda minimizing validation error" },
    ],
    pseudocode: [
      "function fit_ridge(X, y, lam):",
      "  A = X.T @ X + lam * eye(d)",
      "  return solve(A, X.T @ y)",
    ],
    params: [
      { key: "lam", label: "Lambda", min: 0, max: 20, step: 1, defaultValue: 5 },
    ],
    buildTrace: (p) => {
      const lam = p.lam ?? 5;
      const wScale = 10 / (10 + lam);
      return [
        { step: 0, pseudocodeLine: 1, flowchartNodeId: "n1", explanation: `Set regularization strength lambda=${lam}.`, variables: { lam } },
        { step: 1, pseudocodeLine: 2, flowchartNodeId: "n2", explanation: `Form (X^T X + ${lam}I); condition number improves.`, variables: { lam, diag_boost: lam } },
        { step: 2, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: `Weight shrinkage factor ≈ ${wScale.toFixed(3)}.`, variables: { shrinkage: Number(wScale.toFixed(3)) } },
      ];
    },
    scratchCode: `import numpy as np

X = np.array([[1.0, 1.0], [2.0, 2.01], [3.0, 2.99]])
y = np.array([2.0, 4.0, 6.0])
lam = 1.0
w_ridge = np.linalg.solve(X.T @ X + lam * np.eye(2), X.T @ y)
print("Ridge weights:", np.round(w_ridge, 4).tolist())`,
    libraryCode: `import numpy as np

# Soft thresholding operator used in Lasso coordinate descent
def soft_threshold(rho, lam):
    return np.sign(rho) * np.maximum(0.0, np.abs(rho) - lam)

print("Soft threshold(1.5, 0.5):", float(soft_threshold(1.5, 0.5)))
print("Soft threshold(0.3, 0.5):", float(soft_threshold(0.3, 0.5)))`,
    appliedQuestions: [
      { title: "Why Lasso Gives Zeros", situation: "Compare L1 diamond vs L2 circle contours.", mathOrLogic: "Diamond corners lie on axes", solutionSteps: ["Loss ellipses hit L1 diamond corners first."], finalResult: "Corners set some w_j = 0." },
      { title: "Don't Penalize Bias", situation: "Should intercept w_0 be regularized?", mathOrLogic: "No — penalizing bias shifts predictions unfairly", solutionSteps: ["Set penalty[0] = 0 or center y."], finalResult: "Always leave bias unpenalized." },
      { title: "Elastic Net", situation: "What if correlated features exist AND sparsity is needed?", mathOrLogic: "Combine L1 + L2 penalties", solutionSteps: ["L2 groups correlated features; L1 zeroes noise."], finalResult: "Elastic Net blends both." },
    ],
    practice: [
      makePractice("rrl-1", "Ridge Closed Form", "easy", "Solve `(X.T @ X + lam * I) w = X.T @ y` (no bias).", "Use `np.linalg.solve`.", "import numpy as np\ndef ridge_fit(X, y, lam):\n    pass\n", "import numpy as np\ndef ridge_fit(X, y, lam):\n    X, y = np.asarray(X, float), np.asarray(y, float)\n    return np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]), X.T @ y)\n", "Shrinks weights", "X = np.eye(2); y = np.array([2.0, 4.0])\nw = ridge_fit(X, y, 1.0)\nassert np.allclose(w, [1.0, 2.0])", "lam=0 equals OLS", "X = np.array([[1.0], [2.0]]); y = np.array([3.0, 6.0])\nassert np.allclose(ridge_fit(X, y, 0.0), [3.0])"),
      makePractice("rrl-2", "Soft Thresholding", "easy", "Implement `soft_thresh(z, lam)` returning 0 if `|z| <= lam` else `sign(z)*(|z|-lam)`.", "Core step of Lasso proximal GD.", "def soft_thresh(z, lam):\n    pass\n", "def soft_thresh(z, lam):\n    if z > lam: return z - lam\n    if z < -lam: return z + lam\n    return 0.0\n", "Zeroes small values", "assert soft_thresh(0.4, 0.5) == 0.0", "Shrinks large values", "assert soft_thresh(-2.0, 0.5) == -1.5"),
      makePractice("rrl-3", "Ridge with Unpenalized Bias", "medium", "Add bias column and solve Ridge without penalizing `w[0]`.", "Set `P = lam * eye(d+1); P[0, 0] = 0`.", "import numpy as np\ndef ridge_with_bias(X, y, lam):\n    pass\n", "import numpy as np\ndef ridge_with_bias(X, y, lam):\n    X = np.asarray(X, float)\n    Xb = np.column_stack([np.ones(len(X)), X])\n    P = lam * np.eye(Xb.shape[1])\n    P[0, 0] = 0.0\n    theta = np.linalg.solve(Xb.T @ Xb + P, Xb.T @ np.asarray(y, float))\n    return (theta[1:], float(theta[0]))\n", "Bias unaffected by huge lam", "X = np.array([[0.0], [2.0]]); y = np.array([10.0, 10.0])\nw, b = ridge_with_bias(X, y, 1e6)\nassert abs(b - 10.0) < 1e-4 and abs(w[0]) < 1e-4", "Zero lam", "X = np.array([[1.0], [2.0]]); y = np.array([3.0, 5.0])\nw, b = ridge_with_bias(X, y, 0.0)\nassert abs(b - 1.0) < 1e-6"),
      makePractice("rrl-4", "Proximal GD for Lasso", "medium", "Run `iters` of ISTA: gradient step on `0.5/n*||Xw-y||^2` then `soft_thresh(..., lr*lam)`.", "Vectorize `soft_thresh` with `np.sign`.", "import numpy as np\ndef lasso_ista(X, y, lam, lr=0.1, iters=200):\n    pass\n", "import numpy as np\ndef lasso_ista(X, y, lam, lr=0.1, iters=200):\n    X, y = np.asarray(X, float), np.asarray(y, float)\n    w = np.zeros(X.shape[1])\n    n = len(X)\n    for _ in range(iters):\n        g = (X.T @ (X @ w - y)) / n\n        z = w - lr * g\n        w = np.sign(z) * np.maximum(0.0, np.abs(z) - lr * lam)\n    return w\n", "Zeroes noise feature", "X = np.array([[1.0, 0.0], [-1.0, 0.0], [0.0, 1.0], [0.0, -1.0]])\ny = 3.0 * X[:, 0]\nw = lasso_ista(X, y, lam=0.2, lr=0.5, iters=200)\nassert abs(w[1]) < 1e-6 and w[0] > 2.0", "All zero if lam huge", "assert np.allclose(lasso_ista(X, y, lam=10.0), [0.0, 0.0])"),
      makePractice("rrl-5", "Elastic Net Loss", "hard", "Compute `mean((Xw-y)^2) + l1*sum(|w|) + l2*sum(w^2)`.", "Combine MSE, L1, L2.", "import numpy as np\ndef elastic_loss(X, y, w, l1, l2):\n    pass\n", "import numpy as np\ndef elastic_loss(X, y, w, l1, l2):\n    mse = float(np.mean((X @ w - y) ** 2))\n    return mse + l1 * float(np.sum(np.abs(w))) + l2 * float(np.sum(w ** 2))\n", "Exact match", "X = np.eye(2); y = np.array([1.0, 2.0]); w = np.array([1.0, 2.0])\nassert abs(elastic_loss(X, y, w, 0.5, 0.1) - (0.5*3 + 0.1*5)) < 1e-9", "Zero weights", "assert abs(elastic_loss(X, y, np.zeros(2), 1.0, 1.0) - 2.5) < 1e-9"),
    ],
    commonMistakes: ["Applying Ridge/Lasso without standardizing feature scales first.", "Penalizing the intercept term."],
    quiz: [{ question: "Which regularizer encourages exact zero weights for feature selection?", options: ["L2 (Ridge)", "L1 (Lasso)", "BatchNorm", "OLS"], correctIndex: 1, explanation: "The L1 norm's sharp corners hit loss contours on coordinate axes, setting weights to 0." }],
    cheatSheet: ["Ridge: (X^T X + lam I)^-1 X^T y", "Lasso: proximal soft-thresholding", "Always standardize features first"],
    interviewQuestions: ["Why does L1 produce sparse solutions while L2 does not?", "Explain the bias-variance decomposition of MSE."],
  }),

  buildConcept({
    slug: "logistic-regression",
    title: "Logistic Regression & Binary Cross-Entropy",
    subtitle: "Predicting calibrated class probabilities with the sigmoid function and log-loss.",
    trackId: "classical-ml",
    moduleNumber: 5,
    order: 3,
    difficulty: "beginner",
    estimatedMinutes: 25,
    prerequisites: ["regularization-ridge-lasso", "probability-bayes-distributions"],
    nextConceptSlug: "classification-metrics",
    intuition: "Linear regression outputs unbounded numbers, which cannot be probabilities. Logistic regression passes the linear score z = w^T x + b through a sigmoid S-curve to squash it into (0, 1).",
    realWorldExample: "Predicting ad click-through probability P(click=1 | user, ad) in real-time bidding.",
    formalMath: "\\hat{p} = \\sigma(Xw + b) = \\frac{1}{1 + e^{-(Xw+b)}}, \\qquad \\mathcal{L} = -\\frac{1}{n}\\sum \\left[y_i\\log\\hat{p}_i + (1-y_i)\\log(1-\\hat{p}_i)\\right]",
    mathDefinitions: [
      { symbol: "\\sigma(z)", meaning: "Sigmoid function mapping R -> (0, 1)" },
      { symbol: "\\mathcal{L}", meaning: "Binary Cross-Entropy (Log-Loss)" },
      { symbol: "\\nabla_w \\mathcal{L}", meaning: "(1/n) X^T (p_hat - y) — remarkably clean!" },
    ],
    diagramMermaid: `flowchart LR
  X["Features X"] --> Z["Logit z = Xw + b"] --> S["p_hat = sigmoid(z)"] --> BCE["Binary Cross-Entropy"]`,
    flowchartSteps: [
      { id: "n1", label: "Compute logits", detail: "z = X @ w + b" },
      { id: "n2", label: "Apply sigmoid", detail: "p = 1 / (1 + exp(-z))" },
      { id: "n3", label: "Compute gradient", detail: "dw = (1/n) * X.T @ (p - y)" },
    ],
    pseudocode: [
      "for step in 1..epochs:",
      "  p = sigmoid(X @ w + b)",
      "  loss = -mean(y*log(p) + (1-y)*log(1-p))",
      "  w -= lr * (X.T @ (p - y)) / n",
    ],
    params: [
      { key: "z", label: "Logit z", min: -5, max: 5, step: 0.5, defaultValue: 1.5 },
      { key: "y", label: "True Label y", min: 0, max: 1, step: 1, defaultValue: 1 },
    ],
    buildTrace: (p) => {
      const z = p.z ?? 1.5, y = Math.round(p.y ?? 1);
      const prob = 1 / (1 + Math.exp(-z));
      const bce = -(y * Math.log(prob) + (1 - y) * Math.log(1 - prob));
      return [
        { step: 0, pseudocodeLine: 2, flowchartNodeId: "n1", explanation: `Logit z=${z} -> sigmoid(z)=${prob.toFixed(4)}.`, variables: { z, p_hat: Number(prob.toFixed(4)), y } },
        { step: 1, pseudocodeLine: 3, flowchartNodeId: "n2", explanation: `Binary Cross-Entropy = ${bce.toFixed(4)}.`, variables: { bce: Number(bce.toFixed(4)), err: Number((prob - y).toFixed(4)) } },
      ];
    },
    scratchCode: `import numpy as np

sigmoid = lambda z: 1.0 / (1.0 + np.exp(-np.clip(z, -30, 30)))
X = np.array([[-2.0], [-1.0], [1.0], [2.0]])
y = np.array([0.0, 0.0, 1.0, 1.0])
w, b = np.zeros(1), 0.0
for _ in range(200):
    p = sigmoid(X @ w + b)
    w -= 0.5 * (X.T @ (p - y)) / len(y)
    b -= 0.5 * np.mean(p - y)
print("Probs:", np.round(sigmoid(X @ w + b), 3).tolist())`,
    libraryCode: `import numpy as np
# Odds & log-odds conversion
p = 0.8
logit = np.log(p / (1 - p))
print("p=0.8 -> log-odds:", round(float(logit), 4))`,
    appliedQuestions: [
      { title: "Why Not MSE for Classification?", situation: "Combine sigmoid with MSE.", mathOrLogic: "Non-convex loss with flat plateaus", solutionSteps: ["Cross-entropy is convex in (w, b) and cancels sigmoid's tiny slope."], finalResult: "BCE gradient (p - y) stays strong when confident & wrong." },
      { title: "Log-Odds Interpretation", situation: "Weight w_j = 0.693.", mathOrLogic: "exp(0.693) = 2.0", solutionSteps: ["+1 unit in x_j doubles the odds p/(1-p)."], finalResult: "Weights are log-odds ratios." },
      { title: "Numerical Stability", situation: "exp(-z) overflows if z = -1000.", mathOrLogic: "Use clip or log-sum-exp", solutionSteps: ["Clip logits to [-30, 30] or branch on z >= 0."], finalResult: "Prevents NaN in training." },
    ],
    practice: [
      makePractice("logreg-1", "Stable Sigmoid", "easy", "Implement `sigmoid(z)` clipped to `[-30, 30]` for scalars or numpy arrays.", "Use `np.clip`.", "import numpy as np\ndef sigmoid(z):\n    pass\n", "import numpy as np\ndef sigmoid(z):\n    zc = np.clip(z, -30.0, 30.0)\n    return 1.0 / (1.0 + np.exp(-zc))\n", "At 0", "assert abs(float(sigmoid(0.0)) - 0.5) < 1e-12", "Extreme negative", "assert 0.0 <= float(sigmoid(-1000.0)) < 1e-10"),
      makePractice("logreg-2", "Binary Cross-Entropy", "easy", "Compute mean BCE for `y_true` and `y_prob` clipped to `[1e-12, 1-1e-12]`.", "-mean(y*log(p) + (1-y)*log(1-p))", "import numpy as np\ndef bce_loss(y_true, y_prob):\n    pass\n", "import numpy as np\ndef bce_loss(y_true, y_prob):\n    yt = np.asarray(y_true, float)\n    yp = np.clip(np.asarray(y_prob, float), 1e-12, 1.0 - 1e-12)\n    return float(-np.mean(yt * np.log(yp) + (1.0 - yt) * np.log(1.0 - yp)))\n", "Confident correct", "assert bce_loss([1, 0], [0.99, 0.01]) < 0.02", "Penalty for wrong", "assert bce_loss([1], [0.1]) > 2.0"),
      makePractice("logreg-3", "Logistic Gradient", "medium", "Return `(dw, db)` for weights `w`, bias `b`, `X`, `y`.", "p = sigmoid(X @ w + b)", "import numpy as np\ndef logreg_grad(X, y, w, b):\n    pass\n", "import numpy as np\ndef logreg_grad(X, y, w, b):\n    p = 1.0 / (1.0 + np.exp(-np.clip(X @ w + b, -30, 30)))\n    err = p - y\n    return (X.T @ err / len(y), float(np.mean(err)))\n", "Gradient check", "X = np.array([[1.0, 0.0], [0.0, 1.0]])\ny = np.array([1.0, 0.0])\ndw, db = logreg_grad(X, y, np.zeros(2), 0.0)\nassert np.allclose(dw, [-0.25, 0.25])", "Zero bias grad", "assert abs(db) < 1e-12"),
      makePractice("logreg-4", "Train Logistic Classifier", "medium", "Fit `(w, b)` with GD and return predictions `(probs >= 0.5).astype(int)` on `X`.", "150 steps lr=0.5 separates simple 2D points.", "import numpy as np\ndef fit_predict_logreg(X, y, lr=0.5, epochs=200):\n    pass\n", "import numpy as np\ndef fit_predict_logreg(X, y, lr=0.5, epochs=200):\n    X, y = np.asarray(X, float), np.asarray(y, float)\n    w, b = np.zeros(X.shape[1]), 0.0\n    for _ in range(epochs):\n        p = 1.0 / (1.0 + np.exp(-np.clip(X @ w + b, -30, 30)))\n        w -= lr * (X.T @ (p - y)) / len(y)\n        b -= lr * float(np.mean(p - y))\n    probs = 1.0 / (1.0 + np.exp(-np.clip(X @ w + b, -30, 30)))\n    return (probs >= 0.5).astype(int)\n", "Linearly separable", "X = np.array([[-2, -1], [-1, -2], [1, 2], [2, 1]], float)\ny = np.array([0, 0, 1, 1])\nassert np.array_equal(fit_predict_logreg(X, y), y)", "1D threshold", "X = np.array([[-1.0], [1.0]])\nassert np.array_equal(fit_predict_logreg(X, [0, 1]), [0, 1])"),
      makePractice("logreg-5", "Softmax & Cross-Entropy", "hard", "Given 2D logits `(N, C)` and integer labels `y` `(N,)`, return mean multi-class cross-entropy.", "Subtract row max for stability.", "import numpy as np\ndef softmax_ce(logits, y):\n    pass\n", "import numpy as np\ndef softmax_ce(logits, y):\n    L = np.asarray(logits, float)\n    L = L - L.max(axis=1, keepdims=True)\n    expL = np.exp(L)\n    probs = expL / expL.sum(axis=1, keepdims=True)\n    return float(-np.mean(np.log(probs[np.arange(len(y)), y] + 1e-12)))\n", "Confident logits", "assert softmax_ce([[10.0, 0.0], [0.0, 10.0]], [0, 1]) < 1e-4", "Uniform logits", "assert abs(softmax_ce([[0.0, 0.0, 0.0]], [1]) - np.log(3.0)) < 1e-6"),
    ],
    commonMistakes: ["Evaluating log(0) without clipping or epsilon.", "Thresholding probabilities at 0.5 before checking class imbalance."],
    quiz: [{ question: "What is the gradient of binary cross-entropy w.r.t. logit z?", options: ["p(1-p)", "p - y", "y * log(p)", "z / p"], correctIndex: 1, explanation: "The sigmoid derivative cancels out, leaving the clean error p - y." }],
    cheatSheet: ["p = sigmoid(Xw + b)", "dw = (1/n) X^T (p - y)", "Clip probabilities to avoid log(0)"],
    interviewQuestions: ["Why is binary cross-entropy convex for logistic regression?", "How does logistic regression extend to multi-class softmax?"],
  }),

  buildConcept({
    slug: "classification-metrics",
    title: "Classification Metrics: Precision, Recall & ROC-AUC",
    subtitle: "Evaluating classifiers properly under class imbalance and threshold trade-offs.",
    trackId: "classical-ml",
    moduleNumber: 5,
    order: 4,
    difficulty: "beginner",
    estimatedMinutes: 25,
    prerequisites: ["logistic-regression"],
    nextConceptSlug: "decision-trees",
    intuition: "Accuracy lies when 99% of transactions are legitimate: predicting 'legit' every time gets 99% accuracy while catching zero fraud! Confusion-matrix metrics separate false alarms from missed positives.",
    realWorldExample: "Fraud detection optimizes Recall at a fixed Precision budget, while cancer screening prioritizes high Recall.",
    formalMath: "\\text{Precision} = \\frac{TP}{TP + FP}, \\quad \\text{Recall} = \\frac{TP}{TP + FN}, \\quad F_1 = \\frac{2 \\cdot P \\cdot R}{P + R}",
    mathDefinitions: [
      { symbol: "TP, FP, FN, TN", meaning: "Confusion matrix counts at threshold t" },
      { symbol: "F_1", meaning: "Harmonic mean of Precision and Recall" },
      { symbol: "\\text{ROC-AUC}", meaning: "Probability a random positive ranks above a random negative" },
    ],
    diagramMermaid: `flowchart LR
  PROB["Predicted Probabilities"] --> TH["Apply Threshold t"]
  TH --> CM["TP, FP, FN, TN"]
  CM --> PR["Precision, Recall, F1"]
  PROB --> AUC["Sweep t -> ROC-AUC"]`,
    flowchartSteps: [
      { id: "n1", label: "Threshold probabilities", detail: "y_pred = (y_prob >= threshold)" },
      { id: "n2", label: "Count TP, FP, FN, TN", detail: "Compare y_pred against y_true" },
      { id: "n3", label: "Compute P, R, F1", detail: "Handle zero-division safely" },
    ],
    pseudocode: [
      "function metrics(y_true, y_prob, t):",
      "  pred = [1 if p >= t else 0 for p in y_prob]",
      "  TP = sum(y==1 and p==1); FP = sum(y==0 and p==1); FN = sum(y==1 and p==0)",
      "  P = TP/(TP+FP); R = TP/(TP+FN); F1 = 2*P*R/(P+R)",
      "  return P, R, F1",
    ],
    params: [
      { key: "tp", label: "TP", min: 1, max: 50, step: 1, defaultValue: 18 },
      { key: "fp", label: "FP", min: 0, max: 30, step: 1, defaultValue: 2 },
      { key: "fn", label: "FN", min: 0, max: 30, step: 1, defaultValue: 5 },
    ],
    buildTrace: (p) => {
      const tp = Math.round(p.tp ?? 18), fp = Math.round(p.fp ?? 2), fn = Math.round(p.fn ?? 5);
      const prec = tp / (tp + fp), rec = tp / (tp + fn);
      const f1 = (2 * prec * rec) / (prec + rec);
      return [
        { step: 0, pseudocodeLine: 3, flowchartNodeId: "n2", explanation: `Confusion counts: TP=${tp}, FP=${fp}, FN=${fn}.`, variables: { tp, fp, fn } },
        { step: 1, pseudocodeLine: 4, flowchartNodeId: "n3", explanation: `Precision=${prec.toFixed(3)}, Recall=${rec.toFixed(3)}, F1=${f1.toFixed(3)}.`, variables: { precision: Number(prec.toFixed(3)), recall: Number(rec.toFixed(3)), f1: Number(f1.toFixed(3)) } },
      ];
    },
    scratchCode: `def confusion_metrics(y_true, y_pred):
    tp = sum(yt == 1 and yp == 1 for yt, yp in zip(y_true, y_pred))
    fp = sum(yt == 0 and yp == 1 for yt, yp in zip(y_true, y_pred))
    fn = sum(yt == 1 and yp == 0 for yt, yp in zip(y_true, y_pred))
    p = tp / (tp + fp) if (tp + fp) else 0.0
    r = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = 2 * p * r / (p + r) if (p + r) else 0.0
    return round(p, 3), round(r, 3), round(f1, 3)

print("P, R, F1:", confusion_metrics([1,1,0,1,0], [1,0,0,1,1]))`,
    libraryCode: `import numpy as np

# Pairwise ROC-AUC definition
def roc_auc(y_true, y_score):
    pos = [s for y, s in zip(y_true, y_score) if y == 1]
    neg = [s for y, s in zip(y_true, y_score) if y == 0]
    wins = sum((1.0 if p > n else 0.5 if p == n else 0.0) for p in pos for n in neg)
    return wins / (len(pos) * len(neg))

print("ROC-AUC:", roc_auc([0, 0, 1, 1], [0.1, 0.4, 0.35, 0.8]))`,
    appliedQuestions: [
      { title: "Why Harmonic Mean for F1?", situation: "P=1.0, R=0.01.", mathOrLogic: "Arithmetic=0.505, F1=0.0198", solutionSteps: ["Harmonic mean penalizes extreme imbalance between P and R."], finalResult: "F1 stays low unless both P and R are high." },
      { title: "PR-AUC vs ROC-AUC", situation: "Positives are 0.1% of dataset.", mathOrLogic: "ROC-AUC uses FPR=FP/(FP+TN) where huge TN hides FP", solutionSteps: ["Use PR-AUC on severe imbalance."], finalResult: "PR-AUC exposes false positives clearly." },
      { title: "Threshold Tuning", situation: "Raising threshold from 0.5 to 0.8.", mathOrLogic: "Fewer positive predictions", solutionSteps: ["Precision usually rises; Recall drops."], finalResult: "Pick threshold by business cost." },
    ],
    practice: [
      makePractice("cm-1", "Precision & Recall", "easy", "Return `(precision, recall)` handling 0-division as `0.0`.", "Count TP, FP, FN.", "def pr_metrics(y_true, y_pred):\n    pass\n", "def pr_metrics(y_true, y_pred):\n    tp = sum(a == 1 and b == 1 for a, b in zip(y_true, y_pred))\n    fp = sum(a == 0 and b == 1 for a, b in zip(y_true, y_pred))\n    fn = sum(a == 1 and b == 0 for a, b in zip(y_true, y_pred))\n    p = tp / (tp + fp) if (tp + fp) else 0.0\n    r = tp / (tp + fn) if (tp + fn) else 0.0\n    return (p, r)\n", "Balanced", "assert pr_metrics([1, 1, 0, 0], [1, 0, 1, 0]) == (0.5, 0.5)", "No positives predicted", "assert pr_metrics([1, 0], [0, 0]) == (0.0, 0.0)"),
      makePractice("cm-2", "F1 Score", "easy", "Implement `f1_score(y_true, y_pred)`.", "2*P*R/(P+R) or 0.0.", "def f1_score(y_true, y_pred):\n    pass\n", "def f1_score(y_true, y_pred):\n    tp = sum(a == 1 and b == 1 for a, b in zip(y_true, y_pred))\n    fp = sum(a == 0 and b == 1 for a, b in zip(y_true, y_pred))\n    fn = sum(a == 1 and b == 0 for a, b in zip(y_true, y_pred))\n    denom = 2 * tp + fp + fn\n    return (2 * tp / denom) if denom else 0.0\n", "Perfect", "assert f1_score([1, 0, 1], [1, 0, 1]) == 1.0", "All wrong", "assert f1_score([1, 0], [0, 1]) == 0.0"),
      makePractice("cm-3", "ROC-AUC Pairwise", "medium", "Compute exact ROC-AUC by comparing every positive score vs every negative score.", "Count +1 for p>n, +0.5 for ties.", "def roc_auc(y_true, scores):\n    pass\n", "def roc_auc(y_true, scores):\n    pos = [s for y, s in zip(y_true, scores) if y == 1]\n    neg = [s for y, s in zip(y_true, scores) if y == 0]\n    wins = sum((1.0 if p > n else 0.5 if p == n else 0.0) for p in pos for n in neg)\n    return wins / (len(pos) * len(neg))\n", "Perfect ranking", "assert roc_auc([0, 0, 1, 1], [0.1, 0.2, 0.8, 0.9]) == 1.0", "One swap", "assert abs(roc_auc([0, 0, 1, 1], [0.1, 0.4, 0.35, 0.8]) - 0.75) < 1e-9"),
      makePractice("cm-4", "Best F1 Threshold", "medium", "Find threshold in `scores` maximizing `f1_score(y_true, [s>=t])`.", "Try each unique score as candidate threshold.", "def best_f1_threshold(y_true, scores):\n    pass\n", "def best_f1_threshold(y_true, scores):\n    best_t, best_f = 0.0, -1.0\n    for t in sorted(set(scores)):\n        pred = [1 if s >= t else 0 for s in scores]\n        tp = sum(a == 1 and b == 1 for a, b in zip(y_true, pred))\n        fp = sum(a == 0 and b == 1 for a, b in zip(y_true, pred))\n        fn = sum(a == 1 and b == 0 for a, b in zip(y_true, pred))\n        f = (2 * tp / (2 * tp + fp + fn)) if (2 * tp + fp + fn) else 0.0\n        if f > best_f:\n            best_f, best_t = f, t\n    return best_t\n", "Clear split", "assert best_f1_threshold([0, 0, 1, 1], [0.1, 0.2, 0.7, 0.9]) == 0.7", "All 1s", "assert best_f1_threshold([1, 1], [0.3, 0.8]) == 0.3"),
      makePractice("cm-5", "Matthews Correlation (MCC)", "hard", "Implement `mcc(y_true, y_pred)` = `(TP*TN - FP*FN) / sqrt((TP+FP)(TP+FN)(TN+FP)(TN+FN))`.", "Return 0.0 if denominator is 0.", "import math\ndef mcc(y_true, y_pred):\n    pass\n", "import math\ndef mcc(y_true, y_pred):\n    tp = sum(a == 1 and b == 1 for a, b in zip(y_true, y_pred))\n    tn = sum(a == 0 and b == 0 for a, b in zip(y_true, y_pred))\n    fp = sum(a == 0 and b == 1 for a, b in zip(y_true, y_pred))\n    fn = sum(a == 1 and b == 0 for a, b in zip(y_true, y_pred))\n    d = math.sqrt((tp+fp)*(tp+fn)*(tn+fp)*(tn+fn))\n    return ((tp*tn - fp*fn) / d) if d else 0.0\n", "Perfect", "assert abs(mcc([1, 0, 1, 0], [1, 0, 1, 0]) - 1.0) < 1e-9", "Inverted", "assert abs(mcc([1, 0], [0, 1]) + 1.0) < 1e-9"),
    ],
    commonMistakes: ["Reporting accuracy on imbalanced datasets.", "Computing ROC-AUC on hard 0/1 predictions instead of continuous probabilities."],
    quiz: [{ question: "What does ROC-AUC = 0.5 indicate?", options: ["Perfect classifier", "Random guessing", "Inverted classifier", "100% recall"], correctIndex: 1, explanation: "A random ranker puts positives above negatives 50% of the time." }],
    cheatSheet: ["Precision = TP/(TP+FP)", "Recall = TP/(TP+FN)", "Use PR-AUC under severe imbalance"],
    interviewQuestions: ["Why is ROC-AUC invariant to class imbalance, and when is that misleading?", "How do you choose between Precision and Recall?"],
  }),

  buildConcept({
    slug: "decision-trees",
    title: "Decision Trees, Gini Impurity & Information Gain",
    subtitle: "Splitting feature space into axis-aligned regions using greedy impurity reduction.",
    trackId: "classical-ml",
    moduleNumber: 5,
    order: 5,
    difficulty: "beginner",
    estimatedMinutes: 25,
    prerequisites: ["classification-metrics"],
    nextConceptSlug: "random-forests-gbdt",
    intuition: "A decision tree plays 20 Questions with your features. At each node, it picks the single feature and threshold that makes the resulting child groups as pure (single-class) as possible.",
    realWorldExample: "Credit underwriting rules where explainable if/else paths determine loan approval.",
    formalMath: "\\text{Gini}(S) = 1 - \\sum_{c} p_c^2, \\qquad \\text{Gain} = \\text{Gini}(S) - \\frac{|L|}{|S|}\\text{Gini}(L) - \\frac{|R|}{|S|}\\text{Gini}(R)",
    mathDefinitions: [
      { symbol: "\\text{Gini}(S)", meaning: "Probability of misclassifying a random item from S" },
      { symbol: "\\text{Gain}", meaning: "Weighted impurity drop from a split" },
    ],
    diagramMermaid: `flowchart TD
  ROOT["Node S: Gini(S)"] -->|x_j <= t| LEFT["Left Child L"]
  ROOT -->|x_j > t| RIGHT["Right Child R"]`,
    flowchartSteps: [
      { id: "n1", label: "Measure parent Gini", detail: "1 - sum(p_c^2)" },
      { id: "n2", label: "Scan thresholds", detail: "Evaluate weighted child Gini for each split" },
      { id: "n3", label: "Pick max gain", detail: "Recurse until pure or max_depth reached" },
    ],
    pseudocode: [
      "function best_split(X, y):",
      "  parent = gini(y)",
      "  for each feature j and threshold t:",
      "    gain = parent - weighted_gini(left, right)",
      "  return argmax(gain)",
    ],
    params: [
      { key: "p", label: "Class-1 Fraction", min: 0, max: 1, step: 0.05, defaultValue: 0.5 },
    ],
    buildTrace: (p) => {
      const prob = p.p ?? 0.5;
      const g = 1 - (prob * prob + (1 - prob) * (1 - prob));
      const ent = prob === 0 || prob === 1 ? 0 : -(prob * Math.log2(prob) + (1 - prob) * Math.log2(1 - prob));
      return [
        { step: 0, pseudocodeLine: 2, flowchartNodeId: "n1", explanation: `Class fractions (${prob.toFixed(2)}, ${(1 - prob).toFixed(2)}).`, variables: { p1: prob, p0: Number((1 - prob).toFixed(2)) } },
        { step: 1, pseudocodeLine: 4, flowchartNodeId: "n2", explanation: `Gini = ${g.toFixed(4)} (max 0.5), Entropy = ${ent.toFixed(4)}.`, variables: { gini: Number(g.toFixed(4)), entropy: Number(ent.toFixed(4)) } },
      ];
    },
    scratchCode: `def gini(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    counts = {}
    for y in labels:
        counts[y] = counts.get(y, 0) + 1
    return 1.0 - sum((c / n) ** 2 for c in counts.values())

print("Pure:", gini([1, 1, 1]), "50/50:", gini([0, 1, 0, 1]))`,
    libraryCode: `import numpy as np

# Best 1D decision stump
x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([0, 0, 1, 1])
print("Split at 2.5 separates cleanly!")`,
    appliedQuestions: [
      { title: "Pure vs Mixed", situation: "Node has [1, 1, 1, 1].", mathOrLogic: "Gini = 1 - 1^2 = 0", solutionSteps: ["No further splits can improve purity."], finalResult: "Becomes a leaf node." },
      { title: "Why Trees Don't Need Scaling", situation: "Feature A is in [0,1], B is in [0,1e6].", mathOrLogic: "Splits depend only on rank order", solutionSteps: ["Monotonic scaling preserves thresholds' relative order."], finalResult: "Invariant to monotonic feature transforms." },
      { title: "Overfitting Depth", situation: "Unconstrained tree reaches depth 30.", mathOrLogic: "Every leaf holds 1 sample -> 0 train error, poor test error", solutionSteps: ["Set max_depth or min_samples_leaf."], finalResult: "Pre-pruning controls variance." },
    ],
    practice: [
      makePractice("dt-1", "Gini Impurity", "easy", "Implement `gini(labels)` for any list of class labels.", "1 - sum((count/n)^2)", "def gini(labels):\n    pass\n", "def gini(labels):\n    n = len(labels)\n    if n == 0: return 0.0\n    counts = {}\n    for y in labels:\n        counts[y] = counts.get(y, 0) + 1\n    return 1.0 - sum((c / n) ** 2 for c in counts.values())\n", "Pure", "assert gini(['a', 'a', 'a']) == 0.0", "50/50", "assert abs(gini([0, 1, 0, 1]) - 0.5) < 1e-12"),
      makePractice("dt-2", "Weighted Split Gini", "easy", "Return weighted Gini impurity of `(left_labels, right_labels)`.", "(len(L)*gini(L) + len(R)*gini(R)) / (len(L)+len(R))", "def split_gini(left, right):\n    pass\n", "def split_gini(left, right):\n    def g(ls):\n        n = len(ls)\n        if n == 0: return 0.0\n        c = {}\n        for y in ls: c[y] = c.get(y, 0) + 1\n        return 1.0 - sum((v/n)**2 for v in c.values())\n    tot = len(left) + len(right)\n    return (len(left)*g(left) + len(right)*g(right)) / tot\n", "Perfect split", "assert split_gini([0, 0], [1, 1]) == 0.0", "Mixed split", "assert abs(split_gini([0, 1], [0, 1]) - 0.5) < 1e-12"),
      makePractice("dt-3", "Information Gain", "medium", "Compute Gini gain: `gini(left+right) - split_gini(left, right)`.", "Reuse Gini helper.", "def gini_gain(left, right):\n    pass\n", "def gini_gain(left, right):\n    def g(ls):\n        n = len(ls)\n        if n == 0: return 0.0\n        c = {}\n        for y in ls: c[y] = c.get(y, 0) + 1\n        return 1.0 - sum((v/n)**2 for v in c.values())\n    tot = len(left) + len(right)\n    return g(list(left) + list(right)) - (len(left)*g(left) + len(right)*g(right)) / tot\n", "Pure gain", "assert abs(gini_gain([0, 0], [1, 1]) - 0.5) < 1e-12", "Useless split", "assert abs(gini_gain([0, 1], [0, 1])) < 1e-12"),
      makePractice("dt-4", "Best 1D Stump", "medium", "Find `(threshold, gain)` splitting 1D list `x` into `<= t` and `> t` with max Gini gain.", "Try midpoints of sorted unique x.", "def best_stump_1d(x, y):\n    pass\n", "def best_stump_1d(x, y):\n    def g(ls):\n        n = len(ls)\n        if n == 0: return 0.0\n        c = {}\n        for v in ls: c[v] = c.get(v, 0) + 1\n        return 1.0 - sum((v/n)**2 for v in c.values())\n    parent = g(y)\n    xs = sorted(set(x))\n    best_t, best_gain = xs[0], -1.0\n    for i in range(len(xs) - 1):\n        t = 0.5 * (xs[i] + xs[i+1])\n        L = [yi for xi, yi in zip(x, y) if xi <= t]\n        R = [yi for xi, yi in zip(x, y) if xi > t]\n        gain = parent - (len(L)*g(L) + len(R)*g(R)) / len(y)\n        if gain > best_gain:\n            best_gain, best_t = gain, t\n    return (best_t, best_gain)\n", "Clean split", "t, gn = best_stump_1d([1, 2, 3, 4], [0, 0, 1, 1])\nassert abs(t - 2.5) < 1e-9 and abs(gn - 0.5) < 1e-9", "Another split", "t, gn = best_stump_1d([10, 20, 30], [1, 0, 0])\nassert abs(t - 15.0) < 1e-9"),
      makePractice("dt-5", "Regression Tree Variance Reduction", "hard", "Compute variance reduction `var(L+R) - weighted_var(L, R)` for continuous targets.", "Use population variance.", "def var_reduction(left, right):\n    pass\n", "def var_reduction(left, right):\n    def var(ls):\n        n = len(ls)\n        if n == 0: return 0.0\n        m = sum(ls) / n\n        return sum((v - m) ** 2 for v in ls) / n\n    tot = len(left) + len(right)\n    return var(list(left) + list(right)) - (len(left)*var(left) + len(right)*var(right)) / tot\n", "Exact split", "assert abs(var_reduction([0.0, 0.0], [2.0, 2.0]) - 1.0) < 1e-12", "Zero gain", "assert abs(var_reduction([1.0, 3.0], [1.0, 3.0])) < 1e-12"),
    ],
    commonMistakes: ["Assuming decision trees require feature scaling (they don't).", "Forgetting to weight child impurities by child sample counts."],
    quiz: [{ question: "What is the maximum Gini impurity for a binary classification node?", options: ["0.25", "0.50", "1.00", "0.75"], correctIndex: 1, explanation: "At 50/50 split, 1 - (0.5^2 + 0.5^2) = 0.5." }],
    cheatSheet: ["Gini = 1 - sum(p_c^2)", "Gain = parent - weighted_children", "Scale-invariant splits"],
    interviewQuestions: ["Compare Gini impurity and Shannon entropy.", "Why do decision trees struggle with diagonal boundaries?"],
  }),

  buildConcept({
    slug: "random-forests-gbdt",
    title: "Random Forests & Gradient Boosted Trees (GBDT)",
    subtitle: "Bagging reduces variance by averaging; boosting reduces bias by correcting residuals sequentially.",
    trackId: "classical-ml",
    moduleNumber: 5,
    order: 6,
    difficulty: "intermediate",
    estimatedMinutes: 30,
    prerequisites: ["decision-trees"],
    nextConceptSlug: "svm-kernel-trick",
    intuition: "Random Forests train many deep trees independently on bootstrapped data and average them to cancel noise. GBDT (XGBoost/LightGBM) trains shallow trees one after another, where each new tree predicts the mistakes of the sum so far.",
    realWorldExample: "Tabular ML competitions and credit-risk scoring models rely on LightGBM / XGBoost.",
    formalMath: "\\hat{y}_{\\text{RF}}(x) = \\frac{1}{B}\\sum_{b=1}^B T_b(x), \\qquad F_m(x) = F_{m-1}(x) + \\eta \\, h_m(x), \\; h_m \\approx -\\frac{\\partial L}{\\partial F_{m-1}}",
    mathDefinitions: [
      { symbol: "T_b(x)", meaning: "Independent tree on bootstrap sample + random feature subset" },
      { symbol: "\\eta", meaning: "Shrinkage / learning rate in boosting" },
      { symbol: "r_{im}", meaning: "Negative gradient (pseudo-residual) at stage m" },
    ],
    diagramMermaid: `flowchart LR
  subgraph Bagging["Random Forest (Parallel)"]
    T1["Tree 1"] & T2["Tree 2"] --> AVG["Average -> Lower Variance"]
  end
  subgraph Boosting["GBDT (Sequential)"]
    F0["F0"] -->|"residual r1"| F1["+ η h1"] -->|"residual r2"| F2["+ η h2 -> Lower Bias"]
  end`,
    flowchartSteps: [
      { id: "n1", label: "Initialize F_0(x)", detail: "Start with mean(y) for MSE" },
      { id: "n2", label: "Compute residuals", detail: "r = y - F_{m-1}(x)" },
      { id: "n3", label: "Fit weak tree h_m", detail: "Fit shallow tree to residuals r" },
      { id: "n4", label: "Update ensemble", detail: "F_m = F_{m-1} + lr * h_m" },
    ],
    pseudocode: [
      "F = mean(y)",
      "for m in 1..M:",
      "  r = y - F",
      "  h = fit_shallow_tree(X, r)",
      "  F = F + lr * h(X)",
    ],
    params: [
      { key: "lr", label: "Boosting lr", min: 0.1, max: 1.0, step: 0.1, defaultValue: 0.5 },
      { key: "stages", label: "Stages", min: 1, max: 5, step: 1, defaultValue: 3 },
    ],
    buildTrace: (p) => {
      const lr = p.lr ?? 0.5, stages = Math.round(p.stages ?? 3);
      let residual = 8.0, pred = 2.0;
      const out = [];
      for (let m = 1; m <= stages; m++) {
        const step = lr * residual;
        pred += step;
        residual -= step;
        out.push({
          step: m - 1,
          pseudocodeLine: 5,
          flowchartNodeId: "n4",
          explanation: `Stage ${m}: pred=${pred.toFixed(2)}, remaining residual=${residual.toFixed(2)}.`,
          variables: { stage: m, pred: Number(pred.toFixed(2)), residual: Number(residual.toFixed(2)) },
        });
      }
      return out;
    },
    scratchCode: `import numpy as np

# 1D gradient boosting on residuals
y = np.array([2.0, 4.0, 10.0, 12.0])
F = np.full_like(y, y.mean())
lr = 0.5
for m in range(5):
    r = y - F
    # simplest weak learner: group left-half mean & right-half mean
    h = np.array([r[:2].mean(), r[:2].mean(), r[2:].mean(), r[2:].mean()])
    F = F + lr * h
print("Boosted preds:", np.round(F, 3).tolist())`,
    libraryCode: `import numpy as np

# Bagging variance reduction: Var(mean of B iid vars) = sigma^2 / B
sigma2 = 4.0
for B in [1, 10, 100]:
    print(f"B={B}: var={sigma2 / B}")`,
    appliedQuestions: [
      { title: "Why Random Feature Subsets in RF?", situation: "One dominant feature exists.", mathOrLogic: "Without feature subsampling, all trees look identical", solutionSteps: ["De-correlating trees makes averaging much stronger."], finalResult: "Use sqrt(d) features per split." },
      { title: "Out-of-Bag (OOB) Error", situation: "Each bootstrap leaves ~36.8% of rows out.", mathOrLogic: "(1 - 1/n)^n -> 1/e ≈ 0.368", solutionSteps: ["Evaluate each row using only trees that didn't train on it."], finalResult: "Free built-in validation estimate." },
      { title: "GBDT Overfitting", situation: "Boosting with 5000 trees and lr=0.5.", mathOrLogic: "Residuals fit noise", solutionSteps: ["Lower lr (0.03-0.1) and use early stopping."], finalResult: "Shrinkage + early stopping prevents overfitting." },
    ],
    practice: [
      makePractice("rfg-1", "Bagging Variance Formula", "easy", "Given single-tree variance `v`, pairwise correlation `rho`, and `B` trees, return ensemble variance `rho*v + (1-rho)*v/B`.", "Direct formula.", "def ensemble_var(v, rho, B):\n    pass\n", "def ensemble_var(v, rho, B):\n    return rho * v + (1.0 - rho) * v / B\n", "Uncorrelated", "assert abs(ensemble_var(10.0, 0.0, 10) - 1.0) < 1e-9", "Correlated", "assert abs(ensemble_var(10.0, 0.5, 5) - 6.0) < 1e-9"),
      makePractice("rfg-2", "MSE Pseudo-Residuals", "easy", "Return residuals `y - F_prev`.", "Element-wise subtraction.", "import numpy as np\ndef mse_residuals(y, F_prev):\n    pass\n", "import numpy as np\ndef mse_residuals(y, F_prev):\n    return np.asarray(y, float) - np.asarray(F_prev, float)\n", "Simple", "assert np.allclose(mse_residuals([3, 5], [2, 6]), [1.0, -1.0])", "Zeros", "assert np.allclose(mse_residuals([1, 2], [1, 2]), [0.0, 0.0])"),
      makePractice("rfg-3", "OOB Fraction", "medium", "Simulate `n` bootstrap draws of size `n` and return fraction of indices never picked.", "Expected ≈ 0.368.", "import numpy as np\ndef oob_fraction(n, seed=0):\n    pass\n", "import numpy as np\ndef oob_fraction(n, seed=0):\n    rng = np.random.default_rng(seed)\n    picked = set(rng.integers(0, n, size=n).tolist())\n    return (n - len(picked)) / n\n", "Near 1/e", "f = oob_fraction(2000, 42)\nassert 0.33 < f < 0.41", "Bounded", "assert 0.0 <= oob_fraction(100, 1) <= 1.0"),
      makePractice("rfg-4", "1D Gradient Boosting", "medium", "Boost `M` stages of optimal split-at-midpoint stumps on `y` (sorted by `x`), returning final `F`.", "At each stage split residuals at best midpoint.", "import numpy as np\ndef boost_stumps(y, lr=0.5, M=5):\n    pass\n", "import numpy as np\ndef boost_stumps(y, lr=0.5, M=5):\n    y = np.asarray(y, float)\n    F = np.full_like(y, y.mean())\n    for _ in range(M):\n        r = y - F\n        best_s, best_h = 1e18, np.zeros_like(y)\n        for k in range(1, len(y)):\n            h = np.concatenate([np.full(k, r[:k].mean()), np.full(len(y)-k, r[k:].mean())])\n            s = float(np.sum((r - h) ** 2))\n            if s < best_s: best_s, best_h = s, h\n        F = F + lr * best_h\n    return F\n", "Reduces MSE", "y = np.array([1.0, 1.0, 9.0, 9.0])\nF = boost_stumps(y, lr=0.5, M=10)\nassert np.mean((y - F)**2) < 0.01", "Constant y", "assert np.allclose(boost_stumps([3.0, 3.0, 3.0]), [3.0, 3.0, 3.0])"),
      makePractice("rfg-5", "XGBoost Leaf Weight", "hard", "Compute optimal regularized leaf weight `-sum(g) / (sum(h) + lam)`.", "g = first grad, h = hessian.", "def xgb_leaf_weight(grads, hessians, lam=1.0):\n    pass\n", "def xgb_leaf_weight(grads, hessians, lam=1.0):\n    return -sum(grads) / (sum(hessians) + lam)\n", "Standard", "assert abs(xgb_leaf_weight([-2.0, -2.0], [1.0, 1.0], 2.0) - 1.0) < 1e-9", "Zero grad", "assert xgb_leaf_weight([0.0, 0.0], [1.0, 1.0], 1.0) == 0.0"),
    ],
    commonMistakes: ["Confusing Random Forest (parallel, deep trees) with GBDT (sequential, shallow trees).", "Forgetting early stopping in GBDT."],
    quiz: [{ question: "Why does Random Forest sample sqrt(d) features at each split?", options: ["To speed up sorting only", "To decorrelate trees so averaging reduces variance more", "To make trees deeper", "To remove bias"], correctIndex: 1, explanation: "Lower correlation rho between trees yields greater variance reduction." }],
    cheatSheet: ["RF: bagging + feature subsampling -> variance reduction", "GBDT: sequential residual fitting -> bias reduction", "XGBoost leaf = -G/(H+lam)"],
    interviewQuestions: ["Compare Random Forest vs Gradient Boosted Trees.", "How does XGBoost use second-order Taylor approximations?"],
  }),

  buildConcept({
    slug: "svm-kernel-trick",
    title: "Support Vector Machines & The Kernel Trick",
    subtitle: "Maximizing the decision margin and classifying non-linear data via implicit feature maps.",
    trackId: "classical-ml",
    moduleNumber: 5,
    order: 7,
    difficulty: "intermediate",
    estimatedMinutes: 25,
    prerequisites: ["vectors-norms-projections", "logistic-regression"],
    nextConceptSlug: "kmeans-pca-clustering",
    intuition: "Among all lines that separate two classes, an SVM picks the widest street (maximum margin). When data isn't linearly separable in 2D, kernels like RBF compute dot products in an infinite-dimensional space without ever building the coordinates.",
    realWorldExample: "Text classification and bioinformatics where high-dimensional sparse vectors need a clean max-margin boundary.",
    formalMath: "\\min_{w,b} \\frac{1}{2}\\|w\\|_2^2 + C\\sum_i \\max(0, 1 - y_i(w^T x_i + b)), \\qquad K_{\\text{RBF}}(x, z) = e^{-\\gamma \\|x - z\\|_2^2}",
    mathDefinitions: [
      { symbol: "2/\\|w\\|_2", meaning: "Width of the separating margin" },
      { symbol: "C", meaning: "Penalty for margin violations (soft margin)" },
      { symbol: "K(x, z)", meaning: "Kernel computing <phi(x), phi(z)> implicitly" },
    ],
    diagramMermaid: `flowchart LR
  X["Input x"] --> KERN["Kernel K(x, x_i)"]
  KERN --> SCORE["Decision f(x) = sum α_i y_i K(x, x_i) + b"]
  SCORE --> HINGE["Hinge Loss max(0, 1 - y f(x))"]`,
    flowchartSteps: [
      { id: "n1", label: "Compute margin score", detail: "y * (w·x + b)" },
      { id: "n2", label: "Evaluate hinge loss", detail: "max(0, 1 - y * (w·x + b))" },
      { id: "n3", label: "Kernel similarity", detail: "RBF: exp(-gamma * ||x - z||^2)" },
    ],
    pseudocode: [
      "function hinge_loss(y, score):",
      "  return max(0, 1 - y * score)",
      "function rbf(x, z, gamma):",
      "  return exp(-gamma * sum((x - z)**2))",
    ],
    params: [
      { key: "dist", label: "||x - z||", min: 0, max: 3, step: 0.25, defaultValue: 1 },
      { key: "gamma", label: "Gamma", min: 0.2, max: 2.0, step: 0.2, defaultValue: 1 },
    ],
    buildTrace: (p) => {
      const dist = p.dist ?? 1, gamma = p.gamma ?? 1;
      const k = Math.exp(-gamma * dist * dist);
      return [
        { step: 0, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: `Distance=${dist}, gamma=${gamma}.`, variables: { dist, gamma } },
        { step: 1, pseudocodeLine: 4, flowchartNodeId: "n3", explanation: `RBF Kernel similarity K(x,z) = ${k.toFixed(4)}.`, variables: { rbf_k: Number(k.toFixed(4)) } },
      ];
    },
    scratchCode: `import numpy as np

def hinge_loss(y, scores, w, C=1.0):
    margins = np.maximum(0.0, 1.0 - y * scores)
    return 0.5 * np.dot(w, w) + C * np.mean(margins)

def rbf_kernel(x, z, gamma=0.5):
    return np.exp(-gamma * np.sum((x - z) ** 2))

print("RBF(0, 1):", round(float(rbf_kernel(np.array([0.0]), np.array([1.0]))), 4))`,
    libraryCode: `import numpy as np

# Kernel matrix for 3 points
X = np.array([[0.0], [1.0], [3.0]])
sq = np.sum((X[:, None, :] - X[None, :, :]) ** 2, axis=-1)
K = np.exp(-0.5 * sq)
print("RBF Gram matrix:\\n", np.round(K, 3))`,
    appliedQuestions: [
      { title: "Role of C", situation: "C = 1000 vs C = 0.1.", mathOrLogic: "Large C = narrow hard margin; small C = wide soft margin", solutionSteps: ["High C overfits noisy outliers; low C regularizes."], finalResult: "Tune C on validation data." },
      { title: "Support Vectors Only", situation: "Non-support vectors have alpha_i = 0.", mathOrLogic: "Moving far points doesn't change the boundary", solutionSteps: ["Only points on or inside the margin matter."], finalResult: "Sparse dual representation." },
      { title: "Feature Scaling for SVM", situation: "Unscaled features distort ||x - z||^2 in RBF.", mathOrLogic: "Large-scale features dominate Euclidean distance", solutionSteps: ["Always StandardScale before SVM."], finalResult: "Mandatory preprocessing." },
    ],
    practice: [
      makePractice("svm-1", "Hinge Loss", "easy", "Compute mean `max(0, 1 - y * score)` where `y in {-1, +1}`.", "Use `max(0.0, ...)`.", "def mean_hinge(y, scores):\n    pass\n", "def mean_hinge(y, scores):\n    return sum(max(0.0, 1.0 - yi * si) for yi, si in zip(y, scores)) / len(y)\n", "Beyond margin", "assert mean_hinge([1, -1], [2.0, -2.0]) == 0.0", "Inside margin", "assert mean_hinge([1, -1], [0.5, 0.5]) == 1.0"),
      makePractice("svm-2", "RBF Kernel", "easy", "Compute `exp(-gamma * ||x - z||^2)`.", "Use `np.exp`.", "import numpy as np\ndef rbf(x, z, gamma=1.0):\n    pass\n", "import numpy as np\ndef rbf(x, z, gamma=1.0):\n    d2 = float(np.sum((np.asarray(x, float) - np.asarray(z, float)) ** 2))\n    return float(np.exp(-gamma * d2))\n", "Same point", "assert rbf([1, 2], [1, 2]) == 1.0", "Distance 1", "assert abs(rbf([0], [1], 1.0) - np.exp(-1.0)) < 1e-9"),
      makePractice("svm-3", "Linear SVM Subgradient", "medium", "Perform `epochs` of subgradient descent on `0.5*||w||^2 + C*mean(max(0, 1 - y*(Xw+b)))`.", "If `y_i*(w·x_i+b) < 1`, add `-C*y_i*x_i/n`.", "import numpy as np\ndef fit_linear_svm(X, y, C=1.0, lr=0.05, epochs=300):\n    pass\n", "import numpy as np\ndef fit_linear_svm(X, y, C=1.0, lr=0.05, epochs=300):\n    X, y = np.asarray(X, float), np.asarray(y, float)\n    w, b = np.zeros(X.shape[1]), 0.0\n    for _ in range(epochs):\n        active = (y * (X @ w + b)) < 1.0\n        dw = w - C * (X[active].T @ y[active]) / len(y)\n        db = -C * float(np.sum(y[active])) / len(y)\n        w -= lr * dw; b -= lr * db\n    return (w, b)\n", "Separates +-1", "X = np.array([[-2.0], [-1.0], [1.0], [2.0]]); y = np.array([-1, -1, 1, 1])\nw, b = fit_linear_svm(X, y, C=5.0)\nassert np.array_equal(np.sign(X @ w + b), y)", "Correct sign", "assert w[0] > 0"),
      makePractice("svm-4", "RBF Gram Matrix", "medium", "Compute `N×N` RBF kernel matrix for `X`.", "Broadcast pairwise squared distances.", "import numpy as np\ndef rbf_gram(X, gamma=1.0):\n    pass\n", "import numpy as np\ndef rbf_gram(X, gamma=1.0):\n    X = np.asarray(X, float)\n    sq = np.sum((X[:, None, :] - X[None, :, :]) ** 2, axis=-1)\n    return np.exp(-gamma * sq)\n", "Diagonal is 1", "K = rbf_gram([[0, 0], [1, 1]])\nassert np.allclose(np.diag(K), 1.0)", "Symmetric", "assert np.allclose(K, K.T)"),
      makePractice("svm-5", "Polynomial Kernel", "hard", "Compute `(gamma * (x @ z) + coef0) ** degree`.", "Exact inner product power.", "import numpy as np\ndef poly_kernel(x, z, degree=2, gamma=1.0, coef0=1.0):\n    pass\n", "import numpy as np\ndef poly_kernel(x, z, degree=2, gamma=1.0, coef0=1.0):\n    return float((gamma * float(np.dot(x, z)) + coef0) ** degree)\n", "Degree 2", "assert poly_kernel([1, 2], [3, 4], 2, 1.0, 1.0) == 144.0", "Zero dot", "assert poly_kernel([1, 0], [0, 1], 3, 2.0, 1.0) == 1.0"),
    ],
    commonMistakes: ["Passing {0, 1} labels instead of {-1, +1} into hinge loss.", "Forgetting feature scaling before RBF SVM."],
    quiz: [{ question: "Which training points determine the SVM decision boundary?", options: ["All training points equally", "Only the class centroids", "Only the support vectors", "Random 10%"], correctIndex: 2, explanation: "Only points on or violating the margin have non-zero dual weights." }],
    cheatSheet: ["Hinge = max(0, 1 - y*f(x))", "Margin width = 2/||w||", "RBF: exp(-gamma ||x-z||^2)"],
    interviewQuestions: ["Why is the kernel trick valid (Mercer's theorem)?", "How do C and gamma affect RBF SVM overfitting?"],
  }),

  buildConcept({
    slug: "kmeans-pca-clustering",
    title: "Unsupervised Learning: K-Means & Silhouette Score",
    subtitle: "Discovering hidden groups without labels via iterative centroid assignment and update.",
    trackId: "classical-ml",
    moduleNumber: 5,
    order: 8,
    difficulty: "beginner",
    estimatedMinutes: 25,
    prerequisites: ["eigenvalues-svd-pca"],
    nextConceptSlug: "perceptron-mlp",
    intuition: "K-Means alternates two simple steps until convergence: (1) assign every point to its nearest cluster center, and (2) move each center to the mean of its assigned points.",
    realWorldExample: "Customer segmentation by purchase frequency and spend, or color quantization of images.",
    formalMath: "\\min_{\\{C_k\\}} \\sum_{k=1}^K \\sum_{x \\in C_k} \\|x - \\mu_k\\|_2^2, \\qquad s(i) = \\frac{b(i) - a(i)}{\\max(a(i), b(i))}",
    mathDefinitions: [
      { symbol: "\\mu_k", meaning: "Centroid (mean) of cluster k" },
      { symbol: "\\text{Inertia}", meaning: "Within-cluster sum of squared distances" },
      { symbol: "s(i)", meaning: "Silhouette score in [-1, 1]" },
    ],
    diagramMermaid: `flowchart LR
  INIT["Init K Centroids"] --> ASSIGN["Assign each x to nearest μ_k"]
  ASSIGN --> UPDATE["Update μ_k = mean(cluster k)"]
  UPDATE -->|"Not converged"| ASSIGN`,
    flowchartSteps: [
      { id: "n1", label: "Pick K centroids", detail: "Random or k-means++ initialization" },
      { id: "n2", label: "Assign points", detail: "argmin_k ||x - mu_k||^2" },
      { id: "n3", label: "Update centroids", detail: "Recompute mean of each cluster" },
    ],
    pseudocode: [
      "initialize centroids mu[0..K-1]",
      "repeat until assignments stop changing:",
      "  labels[i] = argmin_k ||x[i] - mu[k]||^2",
      "  mu[k] = mean(x[labels == k])",
    ],
    params: [
      { key: "k", label: "Clusters K", min: 2, max: 5, step: 1, defaultValue: 3 },
      { key: "iters", label: "Iterations", min: 1, max: 10, step: 1, defaultValue: 5 },
    ],
    buildTrace: (p) => {
      const k = Math.round(p.k ?? 3), iters = Math.round(p.iters ?? 5);
      const out = [];
      for (let i = 1; i <= Math.min(iters, 4); i++) {
        const inertia = Number((120 / (k * i)).toFixed(2));
        out.push({
          step: i - 1,
          pseudocodeLine: i % 2 === 1 ? 3 : 4,
          flowchartNodeId: i % 2 === 1 ? "n2" : "n3",
          explanation: `Iteration ${i} (K=${k}): inertia drops to ${inertia}.`,
          variables: { iter: i, k, inertia },
        });
      }
      return out;
    },
    scratchCode: `import numpy as np

X = np.array([[0.0, 0.0], [0.2, 0.1], [5.0, 5.0], [5.2, 4.9]])
centroids = np.array([[0.1, 0.0], [4.9, 5.1]])
for _ in range(5):
    dists = np.sum((X[:, None, :] - centroids[None, :, :]) ** 2, axis=-1)
    labels = np.argmin(dists, axis=1)
    centroids = np.array([X[labels == k].mean(axis=0) for k in range(2)])
print("Labels:", labels.tolist(), "Centroids:", centroids.tolist())`,
    libraryCode: `import numpy as np

# Within-cluster sum of squares (inertia)
X = np.array([[0.0, 0.0], [0.0, 2.0]])
mu = X.mean(axis=0)
print("Inertia:", float(np.sum((X - mu) ** 2)))`,
    appliedQuestions: [
      { title: "Why Inertia Always Decreases with K", situation: "K=n gives inertia=0.", mathOrLogic: "Cannot pick K by raw inertia minimum alone", solutionSteps: ["Look for the elbow or maximize Silhouette score."], finalResult: "Use Elbow + Silhouette." },
      { title: "Bad Initialization", situation: "Random initial centroids land in one cluster.", mathOrLogic: "Stuck in poor local optimum", solutionSteps: ["Use k-means++ (spread initial seeds proportional to D^2)."], finalResult: "k-means++ avoids bad starts." },
      { title: "When K-Means Fails", situation: "Concentric rings or elongated clusters.", mathOrLogic: "K-Means assumes spherical equal-size clusters", solutionSteps: ["Switch to DBSCAN or Gaussian Mixture Models."], finalResult: "Shape matters." },
    ],
    practice: [
      makePractice("km-1", "Assign Nearest Centroid", "easy", "Given `X (N,D)` and `centroids (K,D)`, return integer cluster index per point.", "Use `np.argmin` on squared distances.", "import numpy as np\ndef assign_clusters(X, centroids):\n    pass\n", "import numpy as np\ndef assign_clusters(X, centroids):\n    X, C = np.asarray(X, float), np.asarray(centroids, float)\n    d2 = np.sum((X[:, None, :] - C[None, :, :]) ** 2, axis=-1)\n    return np.argmin(d2, axis=1)\n", "Two clusters", "assert np.array_equal(assign_clusters([[0,0],[5,5]], [[0,1],[4,4]]), [0, 1])", "1D", "assert np.array_equal(assign_clusters([[1],[9],[2]], [[0],[10]]), [0, 1, 0])"),
      makePractice("km-2", "Compute Inertia", "easy", "Return sum of squared distances from each point to its assigned centroid.", "Use `centroids[labels]`.", "import numpy as np\ndef inertia(X, centroids, labels):\n    pass\n", "import numpy as np\ndef inertia(X, centroids, labels):\n    X, C = np.asarray(X, float), np.asarray(centroids, float)\n    return float(np.sum((X - C[labels]) ** 2))\n", "Exact match", "assert inertia([[0,0],[2,0]], [[1,0]], [0, 0]) == 2.0", "Zero inertia", "assert inertia([[1,1]], [[1,1]], [0]) == 0.0"),
      makePractice("km-3", "Full K-Means Loop", "medium", "Run `iters` of K-Means starting from `init_centroids` and return `(labels, centroids)`.", "Handle empty cluster by keeping old centroid.", "import numpy as np\ndef kmeans(X, init_centroids, iters=10):\n    pass\n", "import numpy as np\ndef kmeans(X, init_centroids, iters=10):\n    X = np.asarray(X, float)\n    C = np.asarray(init_centroids, float).copy()\n    K = len(C)\n    for _ in range(iters):\n        d2 = np.sum((X[:, None, :] - C[None, :, :]) ** 2, axis=-1)\n        labels = np.argmin(d2, axis=1)\n        for k in range(K):\n            pts = X[labels == k]\n            if len(pts) > 0: C[k] = pts.mean(axis=0)\n    return (labels, C)\n", "Separates clusters", "X = np.array([[0.0], [0.2], [10.0], [10.2]])\nlbl, C = kmeans(X, [[1.0], [8.0]], 5)\nassert np.array_equal(lbl, [0, 0, 1, 1]) and np.allclose(C[:,0], [0.1, 10.1])", "2D", "X = np.array([[0,0],[0,2],[10,0],[10,2]], float)\nlbl, _ = kmeans(X, [[0,1],[10,1]], 3)\nassert np.array_equal(lbl, [0,0,1,1])"),
      makePractice("km-4", "Silhouette for Point", "medium", "Compute silhouette `(b - a) / max(a, b)` given mean intra-distance `a` and min inter-distance `b`.", "Direct formula.", "def silhouette_val(a, b):\n    pass\n", "def silhouette_val(a, b):\n    m = max(a, b)\n    return ((b - a) / m) if m > 0 else 0.0\n", "Well clustered", "assert abs(silhouette_val(0.2, 1.0) - 0.8) < 1e-9", "Misassigned", "assert silhouette_val(1.0, 0.5) < 0"),
      makePractice("km-5", "K-Means++ First Step Prob", "hard", "Given minimum squared distances `d2` from existing centers, return selection probabilities `d2 / sum(d2)`.", "Normalize `d2`.", "import numpy as np\ndef kmeans_pp_probs(d2):\n    pass\n", "import numpy as np\ndef kmeans_pp_probs(d2):\n    arr = np.asarray(d2, float)\n    return arr / arr.sum()\n", "Sums to 1", "p = kmeans_pp_probs([1.0, 3.0])\nassert np.allclose(p, [0.25, 0.75])", "Zero on chosen", "p = kmeans_pp_probs([0.0, 4.0, 4.0])\nassert p[0] == 0.0 and abs(p.sum() - 1.0) < 1e-9"),
    ],
    commonMistakes: ["Using K-Means on unscaled features with wildly different units.", "Assuming K-Means always finds the global optimum (it finds a local minimum)."],
    quiz: [{ question: "Why does k-means++ improve upon random initialization?", options: ["It chooses initial centroids far apart proportional to D^2", "It finds K automatically", "It removes outliers", "It uses L1 distance"], correctIndex: 0, explanation: "Spreading initial seeds avoids trapping two centroids inside one cluster." }],
    cheatSheet: ["Assign -> Update centroids -> Repeat", "Pick K with Elbow + Silhouette", "Scale features first"],
    interviewQuestions: ["Why does K-Means converge in finite steps?", "Compare K-Means, GMM, and DBSCAN."],
  }),
];
