import type { ConceptDefinition } from "../../lib/concepts/types.ts";
import { buildConcept, makePractice, drawChalkStateBoxes } from "./concept-factory.ts";

export const DEEP_LEARNING_CONCEPTS: readonly ConceptDefinition[] = [
  buildConcept({
    slug: "perceptron-mlp",
    title: "Perceptrons, Activations & Multi-Layer Perceptrons",
    subtitle: "Stacking linear layers with non-linearities to solve XOR and learn arbitrary decision boundaries.",
    trackId: "deep-learning",
    moduleNumber: 6,
    order: 1,
    difficulty: "beginner",
    estimatedMinutes: 25,
    prerequisites: ["logistic-regression", "multivariable-calculus-chain-rule"],
    nextConceptSlug: "backpropagation-autograd",
    intuition: "A single linear layer can only draw a straight line—so it fails on XOR. Adding a hidden layer with a non-linear activation like ReLU bends space, allowing MLPs to approximate any continuous function.",
    realWorldExample: "Tabular fraud scoring and the feed-forward MLP block inside every Transformer layer.",
    formalMath: "h = \\text{ReLU}(W_1 x + b_1), \\qquad \\hat{y} = W_2 h + b_2, \\qquad \\text{ReLU}(z) = \\max(0, z)",
    mathDefinitions: [
      { symbol: "W_1, b_1", meaning: "Hidden layer weights and bias" },
      { symbol: "\\text{ReLU}(z)", meaning: "max(0, z) — introduces non-linearity without vanishing positive gradients" },
    ],
    diagramMermaid: `flowchart LR
  X["Input x"] --> L1["z1 = W1 x + b1"] --> ACT["h = ReLU(z1)"] --> L2["y_hat = W2 h + b2"]`,
    flowchartSteps: [
      { id: "n1", label: "Linear projection 1", detail: "z1 = X @ W1 + b1" },
      { id: "n2", label: "Non-linear activation", detail: "h = maximum(0, z1)" },
      { id: "n3", label: "Output layer", detail: "y_hat = h @ W2 + b2" },
    ],
    pseudocode: [
      "function mlp_forward(x, W1, b1, W2, b2):",
      "  z1 = x @ W1 + b1",
      "  h = max(0, z1)",
      "  return h @ W2 + b2",
    ],
    params: [
      { key: "x1", label: "x1 (0 or 1)", min: 0, max: 1, step: 1, defaultValue: 1 },
      { key: "x2", label: "x2 (0 or 1)", min: 0, max: 1, step: 1, defaultValue: 0 },
    ],
    buildTrace: (p) => {
      const x1 = Math.round(p.x1 ?? 1), x2 = Math.round(p.x2 ?? 0);
      const h1 = Math.max(0, x1 + x2), h2 = Math.max(0, x1 + x2 - 1);
      const out = h1 - 2 * h2;
      return [
        { step: 0, pseudocodeLine: 2, flowchartNodeId: "n1", explanation: `Input (${x1}, ${x2}) -> pre-activations (${x1 + x2}, ${x1 + x2 - 1}).`, variables: { x1, x2 } },
        { step: 1, pseudocodeLine: 3, flowchartNodeId: "n2", explanation: `ReLU hidden units h = [${h1}, ${h2}].`, variables: { h1, h2 } },
        { step: 2, pseudocodeLine: 4, flowchartNodeId: "n3", explanation: `XOR output = h1 - 2*h2 = ${out}.`, variables: { xor_out: out } },
      ];
    },
    scratchCode: `import numpy as np

# Exact 2-layer ReLU MLP for XOR
X = np.array([[0,0],[0,1],[1,0],[1,1]], float)
W1 = np.array([[1.0, 1.0], [1.0, 1.0]])
b1 = np.array([0.0, -1.0])
W2 = np.array([1.0, -2.0])
h = np.maximum(0.0, X @ W1 + b1)
print("XOR predictions:", (h @ W2).tolist())`,
    libraryCode: `import numpy as np

# GELU approximation used in modern Transformers
def gelu(x):
    return 0.5 * x * (1.0 + np.tanh(np.sqrt(2 / np.pi) * (x + 0.044715 * x**3)))

print("GELU([-1, 0, 1]):", np.round(gelu(np.array([-1.0, 0.0, 1.0])), 4).tolist())`,
    appliedQuestions: [
      { title: "Why Non-Linearity Matters", situation: "Stack 10 linear layers without ReLU.", mathOrLogic: "W10...W1 x = W_eff x", solutionSteps: ["Product of linear maps is still a single linear map."], finalResult: "Depth without non-linearity adds zero expressive power." },
      { title: "Dying ReLU", situation: "A neuron's weights shift so z < 0 for all inputs.", mathOrLogic: "ReLU'(z) = 0 -> zero gradient forever", solutionSteps: ["Use LeakyReLU or GELU or lower learning rate."], finalResult: "Prevents permanently dead units." },
      { title: "Xavier vs He Init", situation: "Initialize deep ReLU network.", mathOrLogic: "ReLU zeroes half the variance -> scale by sqrt(2 / fan_in)", solutionSteps: ["He initialization preserves activation variance across layers."], finalResult: "Avoids exploding/vanishing activations." },
    ],
    practice: [
      makePractice("mlp-1", "ReLU & LeakyReLU", "easy", "Implement `leaky_relu(x, alpha=0.01)` for numpy array or scalar.", "Return `np.where(x > 0, x, alpha * x)`.", "import numpy as np\ndef leaky_relu(x, alpha=0.01):\n    pass\n", "import numpy as np\ndef leaky_relu(x, alpha=0.01):\n    arr = np.asarray(x, float)\n    return np.where(arr > 0, arr, alpha * arr)\n", "Positive & negative", "assert np.allclose(leaky_relu([-2.0, 3.0], 0.1), [-0.2, 3.0])", "Zero", "assert float(leaky_relu(0.0, 0.1)) == 0.0"),
      makePractice("mlp-2", "2-Layer MLP Forward", "easy", "Compute `maximum(0, X @ W1 + b1) @ W2 + b2`.", "Standard ReLU hidden layer.", "import numpy as np\ndef mlp_forward(X, W1, b1, W2, b2):\n    pass\n", "import numpy as np\ndef mlp_forward(X, W1, b1, W2, b2):\n    h = np.maximum(0.0, X @ W1 + b1)\n    return h @ W2 + b2\n", "XOR", "X = np.array([[0,0],[0,1],[1,0],[1,1]], float)\nW1 = np.array([[1.,1.],[1.,1.]]); b1 = np.array([0.,-1.])\nW2 = np.array([[1.],[-2.]]); b2 = np.array([0.])\nassert np.allclose(mlp_forward(X, W1, b1, W2, b2).ravel(), [0,1,1,0])", "Shape", "assert mlp_forward(X, W1, b1, W2, b2).shape == (4, 1)"),
      makePractice("mlp-3", "He Initialization", "medium", "Return `(fan_in, fan_out)` matrix drawn from `N(0, sqrt(2/fan_in))` with seed.", "Use `np.random.default_rng(seed)`.", "import numpy as np\ndef he_init(fan_in, fan_out, seed=0):\n    pass\n", "import numpy as np\ndef he_init(fan_in, fan_out, seed=0):\n    rng = np.random.default_rng(seed)\n    return rng.normal(0.0, np.sqrt(2.0 / fan_in), size=(fan_in, fan_out))\n", "Shape & std", "W = he_init(1000, 50, 42)\nassert W.shape == (1000, 50) and abs(W.std() - np.sqrt(2/1000)) < 0.01", "Deterministic", "assert np.allclose(he_init(4, 4, 7), he_init(4, 4, 7))"),
      makePractice("mlp-4", "Train MLP on XOR", "medium", "Train a 2-hidden-unit sigmoid MLP on XOR for 2000 steps and return rounded 0/1 predictions.", "Use sigmoid hidden + sigmoid output with BCE.", "import numpy as np\ndef solve_xor(seed=0):\n    pass\n", "import numpy as np\ndef solve_xor(seed=0):\n    rng = np.random.default_rng(seed)\n    X = np.array([[0,0],[0,1],[1,0],[1,1]], float)\n    y = np.array([[0],[1],[1],[0]], float)\n    W1 = rng.normal(0, 1, (2, 4)); b1 = np.zeros((1, 4))\n    W2 = rng.normal(0, 1, (4, 1)); b2 = np.zeros((1, 1))\n    sig = lambda z: 1.0 / (1.0 + np.exp(-np.clip(z, -20, 20)))\n    for _ in range(3000):\n        h = sig(X @ W1 + b1)\n        p = sig(h @ W2 + b2)\n        dz2 = p - y\n        dz1 = (dz2 @ W2.T) * h * (1 - h)\n        W2 -= 1.0 * (h.T @ dz2) / 4; b2 -= 1.0 * dz2.mean(axis=0, keepdims=True)\n        W1 -= 1.0 * (X.T @ dz1) / 4; b1 -= 1.0 * dz1.mean(axis=0, keepdims=True)\n    return (sig(sig(X @ W1 + b1) @ W2 + b2).ravel() >= 0.5).astype(int)\n", "Solves XOR", "assert np.array_equal(solve_xor(42), [0, 1, 1, 0])", "Different seed", "assert np.array_equal(solve_xor(7), [0, 1, 1, 0])"),
      makePractice("mlp-5", "GELU Activation", "hard", "Implement `gelu(x)` using the tanh approximation.", "0.5*x*(1 + tanh(sqrt(2/pi)*(x + 0.044715*x^3))).", "import numpy as np\ndef gelu(x):\n    pass\n", "import numpy as np\ndef gelu(x):\n    x = np.asarray(x, float)\n    return 0.5 * x * (1.0 + np.tanh(np.sqrt(2.0 / np.pi) * (x + 0.044715 * (x ** 3))))\n", "At 0", "assert abs(float(gelu(0.0))) < 1e-12", "Positive tail", "assert abs(float(gelu(10.0)) - 10.0) < 1e-4"),
    ],
    commonMistakes: ["Omitting non-linear activations between linear layers.", "Initializing all weights to zero (symmetry breaking fails — every neuron learns the exact same thing)."],
    quiz: [{ question: "Why must weights be initialized randomly instead of all zeros?", options: ["Zeros cause division by zero", "All hidden neurons would receive identical gradients and stay identical (symmetry)", "ReLU returns 1 at 0", "Bias cannot be zero"], correctIndex: 1, explanation: "Zero weights make every neuron compute the same value and receive the same gradient." }],
    cheatSheet: ["MLP = Linear -> Activation -> Linear", "He init: std = sqrt(2/fan_in) for ReLU", "Never init weights to all zeros"],
    interviewQuestions: ["Why can a 2-layer MLP with non-linearity approximate any continuous function?", "Compare ReLU, LeakyReLU, and GELU."],
  }),

  buildConcept({
    slug: "backpropagation-autograd",
    title: "Backpropagation & Reverse-Mode Autograd",
    subtitle: "Building a computational graph and propagating gradients backward in one linear pass.",
    trackId: "deep-learning",
    moduleNumber: 6,
    order: 2,
    difficulty: "intermediate",
    estimatedMinutes: 30,
    prerequisites: ["perceptron-mlp"],
    nextConceptSlug: "batchnorm-layernorm-dropout",
    intuition: "Forward pass builds a DAG of operations and saves intermediate values. Backprop walks that graph in reverse topological order, accumulating `grad += local_deriv * out.grad` at each node.",
    realWorldExample: "PyTorch's `loss.backward()` runs reverse-mode autodiff over dynamic graphs in C++/CUDA.",
    formalMath: "\\frac{\\partial L}{\\partial x} = \\sum_{v \\in \\text{children}(x)} \\frac{\\partial L}{\\partial v} \\frac{\\partial v}{\\partial x}",
    mathDefinitions: [
      { symbol: "v.\\text{grad}", meaning: "dL/dv accumulated from all downstream consumers of v" },
      { symbol: "+=", meaning: "Crucial accumulation when a node fans out to multiple branches" },
    ],
    diagramMermaid: `flowchart LR
  A["x, w"] -->|forward| M["z = x * w"] -->|forward| L["L = z + b"]
  L -. "L.grad = 1" .-> M
  M -. "x.grad += w*z.grad, w.grad += x*z.grad" .-> A`,
    flowchartSteps: [
      { id: "n1", label: "Forward & record graph", detail: "Store parents and local _backward closure" },
      { id: "n2", label: "Topological sort", detail: "Order nodes from inputs to loss" },
      { id: "n3", label: "Reverse pass", detail: "Set loss.grad=1 and call _backward in reverse" },
    ],
    pseudocode: [
      "loss.grad = 1.0",
      "for node in reversed(topo_order(loss)):",
      "  node._backward()",
    ],
    params: [
      { key: "x", label: "x", min: -4, max: 4, step: 0.5, defaultValue: 2 },
      { key: "w", label: "w", min: -4, max: 4, step: 0.5, defaultValue: -3 },
    ],
    buildTrace: (p) => {
      const x = p.x ?? 2, w = p.w ?? -3;
      const z = x * w, L = z * z;
      const dL_dz = 2 * z, dL_dx = dL_dz * w, dL_dw = dL_dz * x;
      return [
        { step: 0, pseudocodeLine: 1, flowchartNodeId: "n1", explanation: `Forward: z = x*w = ${z}, L = z^2 = ${L}.`, variables: { x, w, z, L } },
        { step: 1, pseudocodeLine: 2, flowchartNodeId: "n2", explanation: `Toposort [x, w, z, L]; seed L.grad = 1.`, variables: { L_grad: 1, z_grad: dL_dz } },
        { step: 2, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: `Backprop: x.grad=${dL_dx}, w.grad=${dL_dw}.`, variables: { x_grad: dL_dx, w_grad: dL_dw } },
      ];
    },
    scratchCode: `class Value:
    def __init__(self, data, _children=()):
        self.data, self.grad = float(data), 0.0
        self._prev, self._backward = set(_children), lambda: None

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other))
        def _b():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = _b
        return out

    def backward(self):
        topo, seen = [], set()
        def build(v):
            if v not in seen:
                seen.add(v)
                for c in v._prev: build(c)
                topo.append(v)
        build(self)
        self.grad = 1.0
        for v in reversed(topo): v._backward()

x, w = Value(2.0), Value(-3.0)
z = x * w
L = z * z
L.backward()
print("x.grad:", x.grad, "w.grad:", w.grad)`,
    libraryCode: `import numpy as np
# Vector-Jacobian Product (VJP) for linear layer y = X @ W
X = np.array([[1.0, 2.0]])
W = np.array([[3.0], [4.0]])
dy = np.array([[1.0]])
dW = X.T @ dy
dX = dy @ W.T
print("dW:", dW.ravel().tolist(), "dX:", dX.ravel().tolist())`,
    appliedQuestions: [
      { title: "Why += Instead of =?", situation: "Compute z = x * x (x used twice).", mathOrLogic: "dz/dx = x + x = 2x", solutionSteps: ["Overwriting with = would give 1x instead of 2x."], finalResult: "Always accumulate with +=." },
      { title: "Forward vs Reverse Mode", situation: "f: R^1000000 -> R^1 (neural net loss).", mathOrLogic: "Reverse mode computes all 1M gradients in 1 backward pass", solutionSteps: ["Forward mode would need 1M separate passes."], finalResult: "Reverse mode wins when outputs << inputs." },
      { title: "Gradient Clipping", situation: "Exploding gradients in deep/recurrent nets.", mathOrLogic: "if ||g|| > max_norm: g *= max_norm / ||g||", solutionSteps: ["Preserves direction while capping step norm."], finalResult: "Prevents NaN spikes." },
    ],
    practice: [
      makePractice("ba-1", "Scalar Autograd Add & Mul", "easy", "Implement `Value` supporting `+`, `*`, and `.backward()`.", "Use `+=` in `_backward` closures.", "class Value:\n    def __init__(self, data, _children=()):\n        self.data, self.grad = float(data), 0.0\n        self._prev, self._backward = set(_children), lambda: None\n    def __add__(self, other):\n        pass\n    def __mul__(self, other):\n        pass\n    def backward(self):\n        pass\n", "class Value:\n    def __init__(self, data, _children=()):\n        self.data, self.grad = float(data), 0.0\n        self._prev, self._backward = set(_children), lambda: None\n    def __add__(self, other):\n        other = other if isinstance(other, Value) else Value(other)\n        out = Value(self.data + other.data, (self, other))\n        def _b():\n            self.grad += out.grad\n            other.grad += out.grad\n        out._backward = _b\n        return out\n    def __mul__(self, other):\n        other = other if isinstance(other, Value) else Value(other)\n        out = Value(self.data * other.data, (self, other))\n        def _b():\n            self.grad += other.data * out.grad\n            other.grad += self.data * out.grad\n        out._backward = _b\n        return out\n    def backward(self):\n        topo, seen = [], set()\n        def build(v):\n            if v not in seen:\n                seen.add(v)\n                for c in v._prev: build(c)\n                topo.append(v)\n        build(self)\n        self.grad = 1.0\n        for v in reversed(topo): v._backward()\n", "x*x + x at x=3", "x = Value(3.0); y = x * x + x; y.backward()\nassert x.grad == 7.0", "Two vars", "a, b = Value(2.0), Value(5.0); c = a * b + a; c.backward()\nassert a.grad == 6.0 and b.grad == 2.0"),
      makePractice("ba-2", "Linear Layer VJP", "easy", "Given `X, W, dY`, return `(dX, dW, db)` where `Y = X @ W + b`.", "dX = dY @ W.T, dW = X.T @ dY, db = sum(dY, axis=0).", "import numpy as np\ndef linear_backward(X, W, dY):\n    pass\n", "import numpy as np\ndef linear_backward(X, W, dY):\n    return (dY @ W.T, X.T @ dY, np.sum(dY, axis=0))\n", "Shapes", "X = np.ones((3, 4)); W = np.ones((4, 2)); dY = np.ones((3, 2))\ndX, dW, db = linear_backward(X, W, dY)\nassert dX.shape == (3, 4) and dW.shape == (4, 2) and np.allclose(db, [3.0, 3.0])", "Values", "X = np.array([[2.0]]); W = np.array([[5.0]]); dY = np.array([[3.0]])\ndX, dW, db = linear_backward(X, W, dY)\nassert float(dX[0,0]) == 15.0 and float(dW[0,0]) == 6.0"),
      makePractice("ba-3", "ReLU Backward", "medium", "Given pre-activation `Z` and upstream `dA`, return `dZ`.", "Zero out gradients where `Z <= 0`.", "import numpy as np\ndef relu_backward(Z, dA):\n    pass\n", "import numpy as np\ndef relu_backward(Z, dA):\n    return np.where(np.asarray(Z) > 0, dA, 0.0)\n", "Masks negatives", "assert np.allclose(relu_backward([-1.0, 2.0], [5.0, 5.0]), [0.0, 5.0])", "Zero boundary", "assert np.allclose(relu_backward([0.0, 0.1], [3.0, 3.0]), [0.0, 3.0])"),
      makePractice("ba-4", "Global Norm Gradient Clipping", "medium", "Scale list of gradient arrays `grads` in-place/returned so total L2 norm `<= max_norm`.", "Compute sqrt(sum(||g||^2)).", "import numpy as np\ndef clip_grad_norm(grads, max_norm):\n    pass\n", "import numpy as np\ndef clip_grad_norm(grads, max_norm):\n    tot = float(np.sqrt(sum(np.sum(np.asarray(g, float) ** 2) for g in grads)))\n    scale = max_norm / tot if tot > max_norm else 1.0\n    return [np.asarray(g, float) * scale for g in grads]\n", "Clips large norm", "clipped = clip_grad_norm([[3.0, 4.0]], 2.5)\nassert abs(np.linalg.norm(clipped[0]) - 2.5) < 1e-9", "Leaves small norm", "clipped = clip_grad_norm([[1.0, 0.0]], 5.0)\nassert np.allclose(clipped[0], [1.0, 0.0])"),
      makePractice("ba-5", "Tanh Autograd Check", "hard", "Verify analytic gradient of `sum(tanh(W @ x))` w.r.t. `W` against finite differences.", "Return max absolute error.", "import numpy as np\ndef check_tanh_grad(W, x, h=1e-6):\n    pass\n", "import numpy as np\ndef check_tanh_grad(W, x, h=1e-6):\n    z = W @ x\n    t = np.tanh(z)\n    analytic = np.outer(1.0 - t ** 2, x)\n    num = np.zeros_like(W)\n    for i in range(W.shape[0]):\n        for j in range(W.shape[1]):\n            Wp, Wm = W.copy(), W.copy()\n            Wp[i,j] += h; Wm[i,j] -= h\n            num[i,j] = (np.sum(np.tanh(Wp @ x)) - np.sum(np.tanh(Wm @ x))) / (2*h)\n    return float(np.max(np.abs(analytic - num)))\n", "Tiny error", "W = np.array([[0.3, -0.5], [0.2, 0.4]]); x = np.array([1.2, -0.7])\nassert check_tanh_grad(W, x) < 1e-7", "Zero W", "assert check_tanh_grad(np.zeros((2,2)), np.array([1.0, 2.0])) < 1e-7"),
    ],
    commonMistakes: ["Overwriting `grad = ...` instead of `grad += ...` on shared nodes.", "Forgetting `optimizer.zero_grad()` between PyTorch training steps."],
    quiz: [{ question: "Why must reverse-mode autograd traverse nodes in reverse topological order?", options: ["To sort weights alphabetically", "So every downstream consumer has already accumulated into node.grad before node._backward() runs", "To reduce memory to O(1)", "To avoid chain rule"], correctIndex: 1, explanation: "A node's total gradient is complete only after all its consumers have propagated into it." }],
    cheatSheet: ["Toposort -> loss.grad = 1 -> reverse _backward()", "Always accumulate with +=", "Clip global norm to prevent spikes"],
    interviewQuestions: ["Why is reverse-mode autodiff preferred over forward-mode in deep learning?", "How does activation checkpointing trade compute for memory?"],
  }),

  buildConcept({
    slug: "batchnorm-layernorm-dropout",
    title: "BatchNorm, LayerNorm & Dropout",
    subtitle: "Stabilizing deep activations across batches or features and preventing co-adaptation.",
    trackId: "deep-learning",
    moduleNumber: 6,
    order: 3,
    difficulty: "intermediate",
    estimatedMinutes: 25,
    prerequisites: ["backpropagation-autograd"],
    nextConceptSlug: "cnn-convolutions",
    intuition: "BatchNorm normalizes each feature across the mini-batch (great for CNNs, sensitive to batch size). LayerNorm normalizes across all features of a single token/sample independently (standard in Transformers). Dropout randomly zeroes activations during training to prevent brittle memorization.",
    realWorldExample: "Every Transformer block uses LayerNorm (or RMSNorm) before attention and MLP sublayers.",
    formalMath: "\\text{LN}(x) = \\gamma \\odot \\frac{x - \\mu}{\\sqrt{\\sigma^2 + \\epsilon}} + \\beta, \\qquad \\text{Dropout}(x) = \\frac{m \\odot x}{1 - p}",
    mathDefinitions: [
      { symbol: "\\mu, \\sigma^2", meaning: "Mean and variance along batch (BN) or feature axis (LN)" },
      { symbol: "1/(1-p)", meaning: "Inverted dropout scaling so test-time needs no scaling" },
    ],
    diagramMermaid: `flowchart LR
  IN["Tensor (B, D)"] -->|axis=0| BN["BatchNorm (across B)"]
  IN -->|axis=-1| LN["LayerNorm (across D)"]
  IN -->|mask/(1-p)| DO["Inverted Dropout"]`,
    flowchartSteps: [
      { id: "n1", label: "Compute mean & variance", detail: "Axis 0 for BatchNorm, Axis -1 for LayerNorm" },
      { id: "n2", label: "Normalize & affine", detail: "gamma * (x - mu)/sqrt(var + eps) + beta" },
      { id: "n3", label: "Inverted dropout", detail: "Multiply surviving units by 1/(1-p) at train time" },
    ],
    pseudocode: [
      "function layernorm(x, gamma, beta, eps=1e-5):",
      "  mu = mean(x, axis=-1)",
      "  var = var(x, axis=-1)",
      "  return gamma * (x - mu)/sqrt(var + eps) + beta",
    ],
    params: [
      { key: "p", label: "Dropout p", min: 0, max: 0.7, step: 0.1, defaultValue: 0.2 },
    ],
    buildTrace: (p) => {
      const dropP = p.p ?? 0.2, scale = 1 / (1 - dropP);
      return [
        { step: 0, pseudocodeLine: 2, flowchartNodeId: "n1", explanation: "LayerNorm computes mean and variance per sample across features.", variables: { axis: -1, drop_p: dropP } },
        { step: 1, pseudocodeLine: 4, flowchartNodeId: "n3", explanation: `Inverted dropout keeps prob ${(1 - dropP).toFixed(2)}, scales surviving activations by ${scale.toFixed(3)}.`, variables: { keep_prob: Number((1 - dropP).toFixed(2)), inv_scale: Number(scale.toFixed(3)) } },
      ];
    },
    scratchCode: `import numpy as np

x = np.array([[1.0, 2.0, 3.0], [10.0, 20.0, 30.0]])
mu = x.mean(axis=-1, keepdims=True)
var = x.var(axis=-1, keepdims=True)
ln = (x - mu) / np.sqrt(var + 1e-5)
print("LayerNorm row means:", np.round(ln.mean(axis=-1), 6).tolist())
print("LayerNorm row stds:", np.round(ln.std(axis=-1), 4).tolist())`,
    libraryCode: `import numpy as np

# RMSNorm (used in LLaMA / Qwen)
def rmsnorm(x, weight, eps=1e-6):
    rms = np.sqrt(np.mean(x ** 2, axis=-1, keepdims=True) + eps)
    return weight * (x / rms)

x = np.array([[3.0, 4.0]])
print("RMSNorm([3, 4]):", np.round(rmsnorm(x, np.ones(2)), 4).tolist())`,
    appliedQuestions: [
      { title: "Why Transformers Use LayerNorm", situation: "Sequence lengths vary and batch sizes can be small.", mathOrLogic: "LayerNorm is independent per token", solutionSteps: ["No batch statistics needed; identical at train and inference."], finalResult: "Cleanly handles variable lengths & small batches." },
      { title: "Train vs Eval Mode", situation: "Forgetting model.eval() at inference.", mathOrLogic: "Dropout stays active + BatchNorm uses noisy batch stats", solutionSteps: ["Always switch to eval() for validation/testing."], finalResult: "Deterministic, calibrated inference." },
      { title: "RMSNorm Speedup", situation: "Skip mean subtraction in LayerNorm.", mathOrLogic: "x / sqrt(mean(x^2) + eps)", solutionSteps: ["Removes mean reduction pass."], finalResult: "Faster with same LLM quality." },
    ],
    practice: [
      makePractice("bld-1", "LayerNorm Forward", "easy", "Implement `layernorm(x, gamma, beta, eps=1e-5)` along `axis=-1`.", "Keepdims=True for broadcasting.", "import numpy as np\ndef layernorm(x, gamma, beta, eps=1e-5):\n    pass\n", "import numpy as np\ndef layernorm(x, gamma, beta, eps=1e-5):\n    x = np.asarray(x, float)\n    mu = x.mean(axis=-1, keepdims=True)\n    var = x.var(axis=-1, keepdims=True)\n    return gamma * (x - mu) / np.sqrt(var + eps) + beta\n", "Zero mean unit var", "y = layernorm([[1., 2., 3.]], np.ones(3), np.zeros(3))\nassert np.allclose(y.mean(axis=-1), 0.0) and np.allclose(y.std(axis=-1), 1.0, atol=1e-3)", "Affine shift", "y = layernorm([[1., 3.]], np.array([2., 2.]), np.array([5., 5.]))\nassert np.allclose(y.mean(axis=-1), 5.0)"),
      makePractice("bld-2", "RMSNorm", "easy", "Implement `rmsnorm(x, weight, eps=1e-6)`.", "Divide by sqrt(mean(x^2) + eps).", "import numpy as np\ndef rmsnorm(x, weight, eps=1e-6):\n    pass\n", "import numpy as np\ndef rmsnorm(x, weight, eps=1e-6):\n    x = np.asarray(x, float)\n    return weight * x / np.sqrt(np.mean(x ** 2, axis=-1, keepdims=True) + eps)\n", "Unit RMS", "y = rmsnorm([[3.0, 4.0]], np.ones(2))\nassert abs(np.sqrt(np.mean(y**2)) - 1.0) < 1e-5", "Preserves sign", "assert y[0, 0] > 0 and y[0, 1] > 0"),
      makePractice("bld-3", "Inverted Dropout", "medium", "Implement `dropout(x, p, training=True, seed=0)` scaling by `1/(1-p)` when `training=True`.", "Return `x` unchanged when `training=False` or `p==0`.", "import numpy as np\ndef dropout(x, p, training=True, seed=0):\n    pass\n", "import numpy as np\ndef dropout(x, p, training=True, seed=0):\n    x = np.asarray(x, float)\n    if not training or p == 0.0: return x\n    rng = np.random.default_rng(seed)\n    mask = (rng.random(x.shape) >= p).astype(float)\n    return x * mask / (1.0 - p)\n", "Eval is identity", "x = np.ones((2, 3))\nassert np.allclose(dropout(x, 0.5, training=False), x)", "Expected mean preserved", "out = dropout(np.ones(10000), 0.5, True, 42)\nassert abs(out.mean() - 1.0) < 0.05"),
      makePractice("bld-4", "BatchNorm Train & Running Stats", "medium", "Normalize `X (B,D)` across `axis=0` and return `(out, new_running_mean, new_running_var)` with `momentum=0.1`.", "running = (1-m)*running + m*batch_stat.", "import numpy as np\ndef batchnorm_train(X, r_mean, r_var, momentum=0.1, eps=1e-5):\n    pass\n", "import numpy as np\ndef batchnorm_train(X, r_mean, r_var, momentum=0.1, eps=1e-5):\n    X = np.asarray(X, float)\n    mu = X.mean(axis=0)\n    var = X.var(axis=0)\n    out = (X - mu) / np.sqrt(var + eps)\n    return (out, (1 - momentum)*r_mean + momentum*mu, (1 - momentum)*r_var + momentum*var)\n", "Zero column mean", "X = np.array([[0.0, 2.0], [2.0, 4.0]])\nout, rm, rv = batchnorm_train(X, np.zeros(2), np.ones(2))\nassert np.allclose(out.mean(axis=0), 0.0) and np.allclose(rm, [0.1, 0.3])", "Running var updated", "assert np.allclose(rv, [1.0, 1.0])"),
      makePractice("bld-5", "Pre-Norm Residual Block", "hard", "Compute `x + fn(layernorm(x))` with `gamma=1, beta=0`.", "Preserve residual shape.", "import numpy as np\ndef prenorm_residual(x, fn, eps=1e-5):\n    pass\n", "import numpy as np\ndef prenorm_residual(x, fn, eps=1e-5):\n    x = np.asarray(x, float)\n    mu = x.mean(axis=-1, keepdims=True)\n    var = x.var(axis=-1, keepdims=True)\n    xn = (x - mu) / np.sqrt(var + eps)\n    return x + fn(xn)\n", "Zero fn returns x", "x = np.array([[1.0, 3.0]])\nassert np.allclose(prenorm_residual(x, lambda z: np.zeros_like(z)), x)", "Adds fn output", "assert np.allclose(prenorm_residual([[1.0, 3.0]], lambda z: z), [[0.0, 4.0]], atol=1e-4)"),
    ],
    commonMistakes: ["Leaving Dropout active during evaluation (`model.train()` instead of `model.eval()`).", "Normalizing along the wrong axis (batch vs feature)."],
    quiz: [{ question: "Why does inverted dropout divide surviving activations by (1 - p) during training?", options: ["To increase variance", "So the expected activation magnitude matches test time with no extra scaling", "To prevent ReLU saturation", "To make p > 1"], correctIndex: 1, explanation: "Scaling at train time keeps E[mask * x / (1-p)] = x, making inference a plain identity." }],
    cheatSheet: ["BatchNorm: normalize across batch (B)", "LayerNorm: normalize across features (D)", "Inverted dropout: scale by 1/(1-p) at train time"],
    interviewQuestions: ["Why do LLMs use LayerNorm/RMSNorm instead of BatchNorm?", "Why is Pre-LN preferred over Post-LN in deep Transformers?"],
  }),

  buildConcept({
    slug: "cnn-convolutions",
    title: "Convolutional Neural Networks (CNNs)",
    subtitle: "Detecting local spatial patterns with shared sliding kernels, stride, padding, and pooling.",
    trackId: "deep-learning",
    moduleNumber: 6,
    order: 4,
    difficulty: "intermediate",
    estimatedMinutes: 30,
    prerequisites: ["batchnorm-layernorm-dropout"],
    nextConceptSlug: "rnn-lstm-sequences",
    intuition: "Flattening a 224×224 image into an MLP destroys spatial layout and wastes millions of parameters. A CNN slides small 3×3 filters across the image—sharing weights everywhere—to detect edges, textures, and objects anywhere they appear.",
    realWorldExample: "ResNet/ConvNeXt image classification, medical X-ray segmentation, and object detection.",
    formalMath: "O = \\left\\lfloor \\frac{H + 2P - K}{S} \\right\\rfloor + 1, \\qquad (I * K)_{i,j} = \\sum_{u=0}^{k-1}\\sum_{v=0}^{k-1} I_{iS+u,\\, jS+v} K_{u,v}",
    mathDefinitions: [
      { symbol: "H, K, P, S", meaning: "Input size, Kernel size, Padding, Stride" },
      { symbol: "O", meaning: "Output spatial dimension" },
    ],
    diagramMermaid: `flowchart LR
  IMG["Image (H, W)"] --> PAD["Zero Pad P"] --> CONV["Slide Kernel K×K (Stride S)"] --> POOL["MaxPool -> Downsample"]`,
    flowchartSteps: [
      { id: "n1", label: "Compute output size", detail: "floor((H + 2P - K)/S) + 1" },
      { id: "n2", label: "Pad input", detail: "Zero-pad borders by P" },
      { id: "n3", label: "Slide kernel", detail: "Dot product of K×K patch with kernel at stride S" },
    ],
    pseudocode: [
      "O = (H + 2*P - K) // S + 1",
      "for i in 0..O-1: for j in 0..O-1:",
      "  out[i,j] = sum(I_pad[i*S:i*S+K, j*S:j*S+K] * kernel)",
    ],
    params: [
      { key: "H", label: "Input H", min: 4, max: 32, step: 2, defaultValue: 8 },
      { key: "K", label: "Kernel K", min: 2, max: 5, step: 1, defaultValue: 3 },
      { key: "P", label: "Padding P", min: 0, max: 2, step: 1, defaultValue: 1 },
      { key: "S", label: "Stride S", min: 1, max: 3, step: 1, defaultValue: 1 },
    ],
    buildTrace: (p) => {
      const H = Math.round(p.H ?? 8), K = Math.round(p.K ?? 3), P = Math.round(p.P ?? 1), S = Math.round(p.S ?? 1);
      const O = Math.floor((H + 2 * P - K) / S) + 1;
      return [
        { step: 0, pseudocodeLine: 1, flowchartNodeId: "n1", explanation: `H=${H}, K=${K}, P=${P}, S=${S} -> Output size O=${O}.`, variables: { H, K, P, S, O } },
        { step: 1, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: `Total output cells = ${O}×${O} = ${O * O}.`, variables: { O, cells: O * O } },
      ];
    },
    scratchCode: `import numpy as np

def conv2d_valid(img, kernel):
    H, W = img.shape
    kH, kW = kernel.shape
    out = np.zeros((H - kH + 1, W - kW + 1))
    for i in range(out.shape[0]):
        for j in range(out.shape[1]):
            out[i, j] = np.sum(img[i:i+kH, j:j+kW] * kernel)
    return out

img = np.eye(4)
edge_k = np.array([[1, -1], [1, -1]])
print("Conv output:\\n", conv2d_valid(img, edge_k))`,
    libraryCode: `import numpy as np

# Output size formula check
conv_out = lambda H, K, P, S: (H + 2*P - K) // S + 1
print("224x224 with 3x3, P=1, S=2 ->", conv_out(224, 3, 1, 2))`,
    appliedQuestions: [
      { title: "Same Padding Formula", situation: "Keep H_out == H_in for odd K with S=1.", mathOrLogic: "P = (K - 1) // 2", solutionSteps: ["For K=3, P=1; for K=5, P=2."], finalResult: "Preserves spatial dimensions." },
      { title: "Parameter Count", situation: "Conv2d(in=64, out=128, kernel=3).", mathOrLogic: "64 * 128 * 3 * 3 + 128 = 73,856 params", solutionSteps: ["Far fewer than a dense layer on 56×56 feature maps."], finalResult: "Weight sharing saves orders of magnitude." },
      { title: "1×1 Convolutions", situation: "Why use 1×1 kernels?", mathOrLogic: "Mixes channels across C_in -> C_out cheaply", solutionSteps: ["Reduces channel dimension before expensive 3×3 convs."], finalResult: "Core of ResNet bottleneck blocks." },
    ],
    practice: [
      makePractice("cnn-1", "Output Dimension Formula", "easy", "Implement `conv_out_size(H, K, P=0, S=1)`.", "Use integer floor `(H + 2*P - K) // S + 1`.", "def conv_out_size(H, K, P=0, S=1):\n    pass\n", "def conv_out_size(H, K, P=0, S=1):\n    return (H + 2 * P - K) // S + 1\n", "Same padding", "assert conv_out_size(32, 3, 1, 1) == 32", "Stride 2", "assert conv_out_size(224, 3, 1, 2) == 112"),
      makePractice("cnn-2", "2D Valid Convolution", "easy", "Compute valid 2D cross-correlation of 2D `img` with `kernel` (stride 1, padding 0).", "Slide `kernel` over `img`.", "import numpy as np\ndef conv2d(img, kernel):\n    pass\n", "import numpy as np\ndef conv2d(img, kernel):\n    img, kernel = np.asarray(img, float), np.asarray(kernel, float)\n    H, W = img.shape; kH, kW = kernel.shape\n    out = np.zeros((H - kH + 1, W - kW + 1))\n    for i in range(out.shape[0]):\n        for j in range(out.shape[1]):\n            out[i, j] = np.sum(img[i:i+kH, j:j+kW] * kernel)\n    return out\n", "Identity 1x1", "assert np.allclose(conv2d([[1,2],[3,4]], [[2]]), [[2,4],[6,8]])", "Box sum", "assert np.allclose(conv2d(np.ones((3,3)), np.ones((2,2))), np.full((2,2), 4.0))"),
      makePractice("cnn-3", "MaxPool 2D", "medium", "Implement 2D max pooling with `pool_size` and `stride`.", "Take `np.max` of each window.", "import numpy as np\ndef maxpool2d(img, pool_size=2, stride=2):\n    pass\n", "import numpy as np\ndef maxpool2d(img, pool_size=2, stride=2):\n    img = np.asarray(img, float)\n    H, W = img.shape\n    oH = (H - pool_size) // stride + 1\n    oW = (W - pool_size) // stride + 1\n    out = np.zeros((oH, oW))\n    for i in range(oH):\n        for j in range(oW):\n            out[i, j] = np.max(img[i*stride:i*stride+pool_size, j*stride:j*stride+pool_size])\n    return out\n", "2x2 pool", "X = [[1,3,2,4],[5,6,1,2],[7,2,0,1],[3,4,8,9]]\nassert np.allclose(maxpool2d(X), [[6,4],[7,9]])", "1x1", "assert np.allclose(maxpool2d([[3, 5]], 1, 1), [[3, 5]])"),
      makePractice("cnn-4", "Conv2D with Padding & Stride", "medium", "Implement `conv2d_ps(img, kernel, pad=0, stride=1)`.", "Use `np.pad(img, pad)` first.", "import numpy as np\ndef conv2d_ps(img, kernel, pad=0, stride=1):\n    pass\n", "import numpy as np\ndef conv2d_ps(img, kernel, pad=0, stride=1):\n    img, kernel = np.asarray(img, float), np.asarray(kernel, float)\n    if pad > 0: img = np.pad(img, pad)\n    H, W = img.shape; kH, kW = kernel.shape\n    oH = (H - kH) // stride + 1; oW = (W - kW) // stride + 1\n    out = np.zeros((oH, oW))\n    for i in range(oH):\n        for j in range(oW):\n            out[i, j] = np.sum(img[i*stride:i*stride+kH, j*stride:j*stride+kW] * kernel)\n    return out\n", "Same padding", "assert conv2d_ps(np.ones((5,5)), np.ones((3,3)), pad=1, stride=1).shape == (5, 5)", "Stride 2", "assert conv2d_ps(np.ones((4,4)), np.ones((2,2)), pad=0, stride=2).shape == (2, 2)"),
      makePractice("cnn-5", "Conv2D Parameter Count", "hard", "Return total trainable parameters `(c_in * c_out * k * k) + (c_out if bias else 0)`.", "Exact parameter accounting.", "def conv_params(c_in, c_out, k, bias=True):\n    pass\n", "def conv_params(c_in, c_out, k, bias=True):\n    return c_in * c_out * k * k + (c_out if bias else 0)\n", "With bias", "assert conv_params(3, 16, 3, True) == 448", "Without bias", "assert conv_params(64, 128, 1, False) == 8192"),
    ],
    commonMistakes: ["Forgetting to account for `bias` or `c_in` when counting CNN parameters.", "Off-by-one errors in output spatial size when stride > 1."],
    quiz: [{ question: "What is the output size for H=28, K=3, P=1, S=1?", options: ["26", "27", "28", "30"], correctIndex: 2, explanation: "(28 + 2*1 - 3)//1 + 1 = 28." }],
    cheatSheet: ["O = (H + 2P - K)//S + 1", "Same pad (S=1): P = (K-1)//2", "Params = C_in * C_out * K^2 + C_out"],
    interviewQuestions: ["Why do ResNet skip connections solve degradation in very deep CNNs?", "What is a depthwise separable convolution?"],
  }),

  buildConcept({
    slug: "rnn-lstm-sequences",
    title: "RNNs, Vanishing Gradients & LSTMs",
    subtitle: "Processing variable-length sequences with recurrent hidden state and gating mechanisms.",
    trackId: "deep-learning",
    moduleNumber: 6,
    order: 5,
    difficulty: "intermediate",
    estimatedMinutes: 30,
    prerequisites: ["cnn-convolutions"],
    nextConceptSlug: "autoencoders-vae-diffusion",
    intuition: "An RNN passes a hidden memory vector h_t from step to step. In long sequences, multiplying by W_hh repeatedly shrinks or explodes gradients. LSTMs add a linear 'cell state highway' controlled by forget, input, and output gates so long-range memories survive.",
    realWorldExample: "Time-series sensor forecasting, speech recognition, and low-latency streaming audio models.",
    formalMath: "h_t = \\tanh(W_{xh} x_t + W_{hh} h_{t-1} + b), \\qquad c_t = f_t \\odot c_{t-1} + i_t \\odot \\tilde{c}_t",
    mathDefinitions: [
      { symbol: "h_t", meaning: "Hidden state at time step t" },
      { symbol: "c_t", meaning: "LSTM cell state (additive memory highway)" },
      { symbol: "f_t, i_t, o_t", meaning: "Forget, input, and output sigmoid gates in (0, 1)" },
    ],
    diagramMermaid: `flowchart LR
  C0["c_{t-1}"] -->|"× f_t (forget)"| ADD["+"]
  CAND["i_t × c_tilde"] --> ADD --> C1["c_t"] -->|"o_t × tanh(c_t)"| H1["h_t"]`,
    flowchartSteps: [
      { id: "n1", label: "Concatenate [h_{t-1}, x_t]", detail: "Compute gates f_t, i_t, o_t and candidate c_tilde" },
      { id: "n2", label: "Update cell highway", detail: "c_t = f_t * c_{t-1} + i_t * c_tilde" },
      { id: "n3", label: "Compute hidden state", detail: "h_t = o_t * tanh(c_t)" },
    ],
    pseudocode: [
      "for x_t in sequence:",
      "  f, i, o = sigmoid(gates(x_t, h))",
      "  c = f * c + i * tanh(cand(x_t, h))",
      "  h = o * tanh(c)",
    ],
    params: [
      { key: "forget", label: "Forget Gate f_t", min: 0.1, max: 1.0, step: 0.1, defaultValue: 0.9 },
      { key: "steps", label: "Steps T", min: 2, max: 20, step: 2, defaultValue: 10 },
    ],
    buildTrace: (p) => {
      const f = p.forget ?? 0.9, T = Math.round(p.steps ?? 10);
      const memLeft = Math.pow(f, T);
      return [
        { step: 0, pseudocodeLine: 2, flowchartNodeId: "n1", explanation: `Forget gate f_t=${f} over T=${T} steps.`, variables: { forget: f, T } },
        { step: 1, pseudocodeLine: 3, flowchartNodeId: "n2", explanation: `Memory fraction surviving: f^T = ${memLeft.toFixed(4)} (vs vanishing tanh^T).`, variables: { memory_kept: Number(memLeft.toFixed(4)) } },
      ];
    },
    scratchCode: `import numpy as np

# Simple Elman RNN step over a 3-step sequence
Wxh = np.array([[0.5]])
Whh = np.array([[0.8]])
h = np.zeros(1)
for t, x in enumerate([1.0, 0.5, -0.5]):
    h = np.tanh(Wxh @ np.array([x]) + Whh @ h)
    print(f"t={t} h={round(float(h[0]), 4)}")`,
    libraryCode: `import numpy as np

# LSTM cell update with f=0.9, i=0.2, c_tilde=1.0, o=0.8
c_prev = 2.0
f, i, o, c_tilde = 0.9, 0.2, 0.8, 1.0
c = f * c_prev + i * c_tilde
h = o * np.tanh(c)
print("c_t:", round(c, 4), "h_t:", round(float(h), 4))`,
    appliedQuestions: [
      { title: "Why Vanishing Gradients Happen", situation: "Backprop through T=50 RNN steps.", mathOrLogic: "dL/dh_0 involves (W_hh)^50", solutionSteps: ["If spectral radius < 1, gradients decay exponentially."], finalResult: "RNN forgets distant tokens." },
      { title: "How LSTM Fixes It", situation: "dc_t / dc_{t-1} = f_t.", mathOrLogic: "When f_t ≈ 1, gradient flows unchanged", solutionSteps: ["Additive cell update acts like a residual connection."], finalResult: "Preserves long-term gradients." },
      { title: "Why Transformers Replaced RNNs", situation: "Training on 100k-token corpora.", mathOrLogic: "RNNs are sequential O(T) steps; attention is parallel", solutionSteps: ["GPUs parallelize across all tokens at once in Transformers."], finalResult: "Much faster training at scale." },
    ],
    practice: [
      makePractice("rnn-1", "Vanilla RNN Step", "easy", "Compute `h_t = tanh(x_t @ Wxh + h_prev @ Whh + b)`.", "Use `np.tanh`.", "import numpy as np\ndef rnn_step(x_t, h_prev, Wxh, Whh, b):\n    pass\n", "import numpy as np\ndef rnn_step(x_t, h_prev, Wxh, Whh, b):\n    return np.tanh(x_t @ Wxh + h_prev @ Whh + b)\n", "Shape check", "h = rnn_step(np.ones(2), np.zeros(3), np.ones((2,3)), np.ones((3,3)), np.zeros(3))\nassert h.shape == (3,) and np.all(np.abs(h) <= 1.0)", "Zero input", "assert np.allclose(rnn_step(np.zeros(2), np.zeros(3), np.ones((2,3)), np.ones((3,3)), np.zeros(3)), 0.0)"),
      makePractice("rnn-2", "Unroll RNN Sequence", "easy", "Run `rnn_step` over sequence `xs` `(T, D)` and return all hidden states `(T, H)`.", "Loop over `xs` and stack.", "import numpy as np\ndef rnn_forward(xs, h0, Wxh, Whh, b):\n    pass\n", "import numpy as np\ndef rnn_forward(xs, h0, Wxh, Whh, b):\n    h = np.asarray(h0, float)\n    hs = []\n    for x_t in xs:\n        h = np.tanh(x_t @ Wxh + h @ Whh + b)\n        hs.append(h)\n    return np.stack(hs)\n", "3 steps", "hs = rnn_forward(np.ones((3, 2)), np.zeros(4), np.eye(2,4), np.eye(4), np.zeros(4))\nassert hs.shape == (3, 4)", "Monotonic step 1", "hs = rnn_forward(np.ones((3, 2)), np.zeros(4), np.ones((2,4)), np.eye(4), np.zeros(4))\nassert np.all(hs[0] > 0)"),
      makePractice("rnn-3", "LSTM Cell Step", "medium", "Given `(f, i, o, c_tilde)` gate vectors and `c_prev`, return `(h_t, c_t)`.", "c_t = f*c_prev + i*c_tilde; h_t = o*tanh(c_t).", "import numpy as np\ndef lstm_cell_update(f, i, o, c_tilde, c_prev):\n    pass\n", "import numpy as np\ndef lstm_cell_update(f, i, o, c_tilde, c_prev):\n    c_t = np.asarray(f)*np.asarray(c_prev) + np.asarray(i)*np.asarray(c_tilde)\n    h_t = np.asarray(o) * np.tanh(c_t)\n    return (h_t, c_t)\n", "Pure remember", "h, c = lstm_cell_update([1.0], [0.0], [1.0], [99.0], [2.0])\nassert np.allclose(c, [2.0]) and np.allclose(h, [np.tanh(2.0)])", "Pure forget", "h, c = lstm_cell_update([0.0], [1.0], [1.0], [0.5], [10.0])\nassert np.allclose(c, [0.5])"),
      makePractice("rnn-4", "GRU Update", "medium", "Compute GRU hidden state: `h_t = (1 - z) * h_prev + z * h_tilde`.", "Interpolate between old and candidate state.", "import numpy as np\ndef gru_blend(z, h_prev, h_tilde):\n    pass\n", "import numpy as np\ndef gru_blend(z, h_prev, h_tilde):\n    z = np.asarray(z, float)\n    return (1.0 - z) * np.asarray(h_prev, float) + z * np.asarray(h_tilde, float)\n", "z=0 keeps old", "assert np.allclose(gru_blend([0.0, 0.0], [3.0, 4.0], [9.0, 9.0]), [3.0, 4.0])", "z=1 replaces", "assert np.allclose(gru_blend([1.0], [3.0], [9.0]), [9.0])"),
      makePractice("rnn-5", "Teacher Forcing Loss", "hard", "Compute mean sequence cross-entropy given logits `(T, V)` and target token ids `(T,)`.", "Softmax per step, negative log prob of target.", "import numpy as np\ndef seq_cross_entropy(logits, targets):\n    pass\n", "import numpy as np\ndef seq_cross_entropy(logits, targets):\n    L = np.asarray(logits, float)\n    L = L - L.max(axis=1, keepdims=True)\n    e = np.exp(L)\n    p = e / e.sum(axis=1, keepdims=True)\n    return float(-np.mean(np.log(p[np.arange(len(targets)), targets] + 1e-12)))\n", "Confident sequence", "assert seq_cross_entropy([[10., 0.], [0., 10.]], [0, 1]) < 1e-4", "Uniform", "assert abs(seq_cross_entropy([[0., 0., 0., 0.]], [2]) - np.log(4.0)) < 1e-6"),
    ],
    commonMistakes: ["Confusing hidden state h_t with cell state c_t in LSTMs.", "Forgetting to detach hidden states when doing truncated BPTT."],
    quiz: [{ question: "Which LSTM mechanism prevents gradients from vanishing across many time steps?", options: ["Sigmoid output", "Additive cell state c_t with forget gate f_t", "Larger batch size", "Dropout on inputs"], correctIndex: 1, explanation: "The additive highway lets dc_t/dc_{t-1} = f_t stay near 1." }],
    cheatSheet: ["h_t = tanh(Wxh x_t + Whh h_{t-1})", "LSTM: c_t = f*c + i*c_tilde", "RNNs process sequentially O(T)"],
    interviewQuestions: ["Compare LSTM vs GRU.", "Why did Transformers replace RNNs for NLP?"],
  }),

  buildConcept({
    slug: "autoencoders-vae-diffusion",
    title: "Autoencoders, VAEs & Diffusion Basics",
    subtitle: "Learning compressed latent spaces and generating new data by denoising Gaussian noise.",
    trackId: "deep-learning",
    moduleNumber: 6,
    order: 6,
    difficulty: "advanced",
    estimatedMinutes: 30,
    prerequisites: ["rnn-lstm-sequences", "probability-bayes-distributions"],
    nextConceptSlug: "scaled-dot-product-attention",
    intuition: "An Autoencoder compresses x -> z -> x_hat. A Variational Autoencoder (VAE) forces z to follow a smooth Gaussian distribution using the reparameterization trick + KL loss so you can sample new data. Diffusion models take this further: they add Gaussian noise step-by-step and train a network to predict and subtract that noise.",
    realWorldExample: "Stable Diffusion / Flux image generation and anomaly detection in industrial sensors.",
    formalMath: "z = \\mu + \\sigma \\odot \\epsilon \\;(\\epsilon\\sim\\mathcal{N}(0,I)), \\qquad x_t = \\sqrt{\\bar{\\alpha}_t} x_0 + \\sqrt{1 - \\bar{\\alpha}_t} \\epsilon",
    mathDefinitions: [
      { symbol: "z", meaning: "Reparameterized latent sample allowing backprop through mu and sigma" },
      { symbol: "\\bar{\\alpha}_t", meaning: "Cumulative signal retention at diffusion step t" },
    ],
    diagramMermaid: `flowchart LR
  X["x0"] -->|"Forward Noise"| XT["x_t = sqrt(ᾱ)x0 + sqrt(1-ᾱ)ε"]
  XT -->|"Denoiser ε_θ"| X0["Predicted x0 / ε"]`,
    flowchartSteps: [
      { id: "n1", label: "Reparameterize VAE", detail: "z = mu + exp(0.5*logvar) * eps" },
      { id: "n2", label: "VAE ELBO Loss", detail: "Reconstruction + KL(N(mu, sigma^2) || N(0, I))" },
      { id: "n3", label: "Diffusion forward step", detail: "Mix signal sqrt(alpha_bar)*x0 + noise" },
    ],
    pseudocode: [
      "z = mu + std * randn_like(std)",
      "kl = -0.5 * sum(1 + logvar - mu^2 - exp(logvar))",
      "x_t = sqrt(alpha_bar)*x0 + sqrt(1 - alpha_bar)*eps",
    ],
    params: [
      { key: "alpha_bar", label: "Signal alpha_bar", min: 0.05, max: 0.99, step: 0.05, defaultValue: 0.6 },
    ],
    buildTrace: (p) => {
      const ab = p.alpha_bar ?? 0.6;
      const sig = Math.sqrt(ab), noi = Math.sqrt(1 - ab);
      return [
        { step: 0, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: `alpha_bar=${ab}: signal weight=${sig.toFixed(3)}, noise weight=${noi.toFixed(3)}.`, variables: { alpha_bar: ab, signal_w: Number(sig.toFixed(3)), noise_w: Number(noi.toFixed(3)) } },
      ];
    },
    scratchCode: `import numpy as np

# VAE KL divergence to N(0, I)
def vae_kl(mu, logvar):
    return -0.5 * np.sum(1.0 + logvar - mu**2 - np.exp(logvar))

print("KL at N(0,1):", float(vae_kl(np.zeros(4), np.zeros(4))))
print("KL at shifted:", round(float(vae_kl(np.ones(4), np.zeros(4))), 4))`,
    libraryCode: `import numpy as np

# Forward diffusion sample
x0 = np.array([1.0, -1.0])
alpha_bar = 0.64
eps = np.array([0.2, -0.3])
xt = np.sqrt(alpha_bar) * x0 + np.sqrt(1.0 - alpha_bar) * eps
print("Noised xt:", np.round(xt, 4).tolist())`,
    appliedQuestions: [
      { title: "Why Reparameterization Trick?", situation: "Cannot differentiate through random sampling z ~ N(mu, sigma^2).", mathOrLogic: "Move randomness into parameter-free eps ~ N(0, I)", solutionSteps: ["z = mu + sigma * eps is deterministic in (mu, sigma)."], finalResult: "Gradients flow cleanly." },
      { title: "KL Collapse in VAEs", situation: "Decoder ignores z and KL drops to 0.", mathOrLogic: "KL weight too strong early in training", solutionSteps: ["Use KL warmup / beta-VAE annealing."], finalResult: "Balances latent structure and reconstruction." },
      { title: "DDPM Training Objective", situation: "Why predict noise eps instead of x0?", mathOrLogic: "Predicting unit-variance Gaussian noise is well-conditioned", solutionSteps: ["MSE between true eps and eps_theta(x_t, t)."], finalResult: "Stable training across all noise levels." },
    ],
    practice: [
      makePractice("avd-1", "VAE Reparameterization", "easy", "Compute `z = mu + exp(0.5 * logvar) * eps`.", "Exact element-wise formula.", "import numpy as np\ndef reparameterize(mu, logvar, eps):\n    pass\n", "import numpy as np\ndef reparameterize(mu, logvar, eps):\n    return np.asarray(mu, float) + np.exp(0.5 * np.asarray(logvar, float)) * np.asarray(eps, float)\n", "Standard normal", "assert np.allclose(reparameterize([0,0], [0,0], [1.5, -0.5]), [1.5, -0.5])", "Scaled", "assert np.allclose(reparameterize([1.0], [np.log(4.0)], [2.0]), [5.0])"),
      makePractice("avd-2", "VAE KL Divergence", "easy", "Compute closed-form KL `-0.5 * sum(1 + logvar - mu^2 - exp(logvar))`.", "Sum over latent dims.", "import numpy as np\ndef vae_kl(mu, logvar):\n    pass\n", "import numpy as np\ndef vae_kl(mu, logvar):\n    mu, lv = np.asarray(mu, float), np.asarray(logvar, float)\n    return float(-0.5 * np.sum(1.0 + lv - mu ** 2 - np.exp(lv)))\n", "Zero at N(0,I)", "assert abs(vae_kl([0, 0], [0, 0])) < 1e-12", "Positive otherwise", "assert vae_kl([1.0, 0.0], [0.0, 0.0]) == 0.5"),
      makePractice("avd-3", "Diffusion Forward Noise", "medium", "Compute `x_t = sqrt(alpha_bar)*x0 + sqrt(1 - alpha_bar)*eps`.", "Check variance-preserving weights.", "import numpy as np\ndef forward_diffuse(x0, alpha_bar, eps):\n    pass\n", "import numpy as np\ndef forward_diffuse(x0, alpha_bar, eps):\n    return np.sqrt(alpha_bar) * np.asarray(x0, float) + np.sqrt(1.0 - alpha_bar) * np.asarray(eps, float)\n", "At alpha_bar=1", "assert np.allclose(forward_diffuse([2.0, -3.0], 1.0, [9.0, 9.0]), [2.0, -3.0])", "At alpha_bar=0", "assert np.allclose(forward_diffuse([2.0, -3.0], 0.0, [9.0, 9.0]), [9.0, 9.0])"),
      makePractice("avd-4", "Recover x0 from Predicted Noise", "medium", "Invert forward diffusion: `x0_hat = (x_t - sqrt(1 - alpha_bar)*eps_hat) / sqrt(alpha_bar)`.", "Exact algebraic inverse.", "import numpy as np\ndef predict_x0(x_t, alpha_bar, eps_hat):\n    pass\n", "import numpy as np\ndef predict_x0(x_t, alpha_bar, eps_hat):\n    return (np.asarray(x_t, float) - np.sqrt(1.0 - alpha_bar) * np.asarray(eps_hat, float)) / np.sqrt(alpha_bar)\n", "Round-trip", "x0 = np.array([1.5, -2.0]); eps = np.array([0.4, 0.1])\nxt = np.sqrt(0.7)*x0 + np.sqrt(0.3)*eps\nassert np.allclose(predict_x0(xt, 0.7, eps), x0)", "Exact at 1", "assert np.allclose(predict_x0([3.0], 1.0, [0.0]), [3.0])"),
      makePractice("avd-5", "Linear Beta Schedule", "hard", "Build `T` betas linearly spaced from `b_start` to `b_end` and return `alpha_bar = cumprod(1 - betas)`.", "Use `np.linspace` and `np.cumprod`.", "import numpy as np\ndef make_alpha_bar(T, b_start=1e-4, b_end=0.02):\n    pass\n", "import numpy as np\ndef make_alpha_bar(T, b_start=1e-4, b_end=0.02):\n    betas = np.linspace(b_start, b_end, T)\n    return np.cumprod(1.0 - betas)\n", "Monotonic decay", "ab = make_alpha_bar(100)\nassert ab.shape == (100,) and ab[0] > ab[-1] > 0", "Starts near 1", "assert ab[0] > 0.999"),
    ],
    commonMistakes: ["Using `std` instead of `0.5 * logvar` in `exp(0.5 * logvar)`.", "Forgetting `sqrt` on `alpha_bar` in variance-preserving diffusion."],
    quiz: [{ question: "Why does the VAE use z = mu + sigma * eps?", options: ["To make KL zero", "To allow backpropagation through the sampling node", "To avoid using a decoder", "To double latent dimension"], correctIndex: 1, explanation: "Isolating stochasticity in eps makes z differentiable with respect to mu and sigma." }],
    cheatSheet: ["VAE: z = mu + exp(0.5*logvar)*eps", "KL = -0.5*sum(1 + logvar - mu^2 - exp(logvar))", "Diffusion: x_t = sqrt(ab)*x0 + sqrt(1-ab)*eps"],
    interviewQuestions: ["Compare Autoencoder, VAE, and Diffusion models.", "What is Classifier-Free Guidance (CFG) in diffusion?"],
  }),
];
