import type { AlgorithmTraceStep, ConceptDefinition } from "../../lib/concepts/types.ts";

function drawChalkBoxScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  title: string,
  boxes: { label: string; value: string; active?: boolean }[],
  footer: string
) {
  ctx.fillStyle = "#f2eadc";
  ctx.font = "14px monospace";
  ctx.fillText(title, 32, 36);

  const count = Math.max(1, boxes.length);
  const gap = 18;
  const usableW = width - 64 - gap * (count - 1);
  const boxW = Math.min(180, Math.floor(usableW / count));
  const startX = Math.max(32, (width - (boxW * count + gap * (count - 1))) / 2);
  const boxH = 110;
  const y = 110;

  boxes.forEach((b, idx) => {
    const x = startX + idx * (boxW + gap);
    ctx.strokeStyle = b.active ? "#e07a5f" : "#c9a24d";
    ctx.lineWidth = b.active ? 2.6 : 1.6;
    ctx.fillStyle = b.active ? "rgba(166,44,43,0.22)" : "rgba(255,255,255,0.03)";
    ctx.fillRect(x, y, boxW, boxH);
    ctx.strokeRect(x, y, boxW, boxH);

    ctx.fillStyle = "#c9a24d";
    ctx.font = "12px monospace";
    ctx.fillText(b.label, x + 12, y + 26);

    ctx.fillStyle = "#f2eadc";
    ctx.font = "bold 16px monospace";
    ctx.fillText(b.value.slice(0, 14), x + 12, y + 70);
  });

  ctx.fillStyle = "#6fa68e";
  ctx.font = "13px monospace";
  ctx.fillText(footer, 32, height - 34);
}

// ---------------------------------------------------------------------------
// 1. Variables, Types & Expressions
// ---------------------------------------------------------------------------
export const pythonVariablesTypes: ConceptDefinition = {
  slug: "python-variables-types",
  track: "python-basics",
  moduleTag: "Track 01 · Python Basics",
  title: "Variables, Types & Expressions",
  subtitle: "Dynamic name binding, core primitives (int, float, bool, str), and operator precedence.",
  katanaTopicSlug: "python-variables-types",
  prerequisites: [],
  theory: {
    intuition:
      "In Python, a variable is a sticky label attached to an object in memory—not a fixed-size box. Reassigning `x = 10` then `x = 10.5` simply moves the label `x` from an integer object to a float object.",
    realExample:
      "When logging a training run, `epoch = 3` (int), `lr = 0.001` (float), `converged = False` (bool), and `run_name = 'resnet_v1'` (str) let you combine counts, metrics, flags, and labels in one script.",
    formalIdea:
      "Python uses dynamic strong typing: objects carry their type at runtime (`type(obj)`), names bind references to objects, and expressions evaluate according to standard precedence (`**` > `* / // %` > `+ -` > comparisons > `not/and/or`).",
    mathLatex: [
      String.raw`a // b = \lfloor a / b \rfloor, \quad a \bmod b = a - b \lfloor a / b \rfloor`,
      String.raw`\text{MSE} = \frac{1}{n} \sum_{i=1}^{n} (y_i - \hat{y}_i)^2`,
    ],
  },
  diagrams: [
    {
      id: "py-var-binding",
      title: "Name-to-Object Reference Binding",
      caption: "Variables point to typed heap objects; `is` checks identity while `==` checks value equality.",
      svgMarkup: `<svg viewBox="0 0 640 140" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <rect width="640" height="140" fill="#141815"/>
        <rect x="40" y="30" width="120" height="36" fill="#1c1814" stroke="#c9a24d"/><text x="100" y="53" text-anchor="middle" fill="#f2eadc" font-size="12">epoch</text>
        <line x1="160" y1="48" x2="250" y2="48" stroke="#e07a5f" stroke-width="2"/>
        <rect x="250" y="25" width="160" height="46" fill="#18221d" stroke="#6fa68e"/><text x="330" y="52" text-anchor="middle" fill="#f2eadc" font-size="12">int: 5</text>
        <rect x="40" y="85" width="120" height="36" fill="#1c1814" stroke="#c9a24d"/><text x="100" y="108" text-anchor="middle" fill="#f2eadc" font-size="12">lr</text>
        <line x1="160" y1="103" x2="250" y2="103" stroke="#e07a5f" stroke-width="2"/>
        <rect x="250" y="80" width="160" height="46" fill="#18221d" stroke="#6fa68e"/><text x="330" y="107" text-anchor="middle" fill="#f2eadc" font-size="12">float: 0.01</text>
      </svg>`,
    },
  ],
  flowchart: {
    nodes: [
      { id: "start", label: "Bind inputs (a, b)", kind: "start", x: 210, y: 40 },
      { id: "eval", label: "Evaluate floor div & mod", kind: "process", x: 210, y: 120 },
      { id: "cast", label: "Cast & format string", kind: "process", x: 210, y: 200 },
      { id: "end", label: "Return typed tuple", kind: "end", x: 210, y: 280 },
    ],
    edges: [
      { from: "start", to: "eval" },
      { from: "eval", to: "cast" },
      { from: "cast", to: "end" },
    ],
  },
  pseudocode: [
    "function inspect_expr(a, b):",
    "  q = a // b       # integer floor division",
    "  r = a % b        # remainder",
    "  ratio = float(a) / float(b)",
    "  tag = f'{a}/{b}={ratio:.2f}'",
    "  return (q, r, ratio, tag)",
  ],
  animation: {
    title: "Live Type Binding & Division Trace",
    params: [
      { key: "a", label: "Dividend (a)", min: 1, max: 50, step: 1, defaultValue: 17 },
      { key: "b", label: "Divisor (b)", min: 1, max: 12, step: 1, defaultValue: 5 },
    ],
    validateParams: (p) => (p.b === 0 ? { valid: false, error: "Divisor b cannot be zero." } : { valid: true }),
    computeTrace: (p): AlgorithmTraceStep[] => {
      const a = Math.round(p.a ?? 17);
      const b = Math.round(p.b ?? 5);
      const q = Math.floor(a / b);
      const r = a % b;
      const ratio = +(a / b).toFixed(3);
      return [
        {
          stepIndex: 0,
          activeLine: 1,
          activeNodeId: "start",
          variables: { a, b },
          explanation: `Bind integer labels a = ${a} (int) and b = ${b} (int).`,
          visualState: { step: 0, a, b, q: "?", r: "?", ratio: "?" },
        },
        {
          stepIndex: 1,
          activeLine: 2,
          activeNodeId: "eval",
          variables: { a, b, q, r },
          explanation: `Compute floor quotient q = ${a} // ${b} = ${q} and remainder r = ${r}.`,
          visualState: { step: 1, a, b, q, r, ratio: "?" },
        },
        {
          stepIndex: 2,
          activeLine: 4,
          activeNodeId: "cast",
          variables: { a, b, q, r, ratio },
          explanation: `True division promotes result to float: ${a} / ${b} = ${ratio}.`,
          visualState: { step: 2, a, b, q, r, ratio },
        },
        {
          stepIndex: 3,
          activeLine: 6,
          activeNodeId: "end",
          variables: { a, b, q, r, ratio, tag: `${a}/${b}=${ratio.toFixed(2)}` },
          explanation: `Format string tag and return (q, r, ratio, tag).`,
          visualState: { step: 3, a, b, q, r, ratio },
        },
      ];
    },
    drawFrame: (ctx, w, h, step) => {
      const vs = step.visualState as { step: number; a: number; b: number; q: unknown; r: unknown; ratio: unknown };
      drawChalkBoxScene(
        ctx,
        w,
        h,
        "Python Name Bindings & Runtime Types",
        [
          { label: "a (int)", value: String(vs.a), active: vs.step === 0 },
          { label: "b (int)", value: String(vs.b), active: vs.step === 0 },
          { label: "q = a // b", value: String(vs.q), active: vs.step === 1 },
          { label: "r = a % b", value: String(vs.r), active: vs.step === 1 },
          { label: "a / b (float)", value: String(vs.ratio), active: vs.step >= 2 },
        ],
        `Identity invariant: b * q + r == ${vs.a}`
      );
    },
  },
  mainCode: {
    scratchTitle: "Pure Python Primitives",
    scratchCode: `epochs = 12
batch_size = 32
samples = 1000

full_batches = samples // batch_size
leftover = samples % batch_size
progress_pct = (epochs / 20) * 100.0
summary = f"batches={full_batches}, remainder={leftover}, progress={progress_pct:.1f}%"
print(summary)
print("Types:", type(epochs).__name__, type(progress_pct).__name__)`,
    libraryTitle: "Typed Config with math",
    libraryCode: `import math

samples = 1000
batch_size = 32
num_batches = math.ceil(samples / batch_size)
print(f"Total batches with ceil: {num_batches}")`,
  },
  appliedQuestions: [
    {
      id: "aq1",
      title: "Computing Mini-Batch Remainder",
      domain: "ML DataLoader",
      statement: "You have 1,025 training examples and batch_size = 64. How many full batches and leftover samples exist?",
      steps: ["full = 1025 // 64 = 16", "leftover = 1025 % 64 = 1"],
      answer: "16 full batches and 1 leftover sample",
    },
    {
      id: "aq2",
      title: "Temperature Conversion Guard",
      domain: "Scientific Computing",
      statement: "Convert 98.6°F to Celsius cleanly without integer truncation.",
      steps: ["Use float arithmetic: (98.6 - 32.0) * (5.0 / 9.0) = 37.0°C."],
      answer: "37.0°C",
    },
    {
      id: "aq3",
      title: "Boolean Early-Stopping Gate",
      domain: "Training Loop",
      statement: "Trigger stop when `val_loss > best_loss and patience >= 3` with `val_loss=0.45, best_loss=0.42, patience=3`.",
      steps: ["0.45 > 0.42 is True", "3 >= 3 is True", "True and True evaluates to True."],
      answer: "True (stop training)",
    },
  ],
  practice: [
    {
      id: "vt1",
      title: "Batch Split Calculator",
      difficulty: "Easy",
      prompt: "Write `split_batches(n, batch_size)` returning `(full_batches, remainder)`.",
      hint: "Use `//` and `%`.",
      starterCode: `def split_batches(n: int, batch_size: int):
    # TODO
    pass`,
      referenceSolution: `def split_batches(n: int, batch_size: int):
    return (n // batch_size, n % batch_size)`,
      tests: [
        { id: "v1", label: "100 samples, batch 32 -> (3, 4)", code: "assert split_batches(100, 32) == (3, 4)" },
        { id: "h1", label: "Exact multiple", hidden: true, code: "assert split_batches(64, 16) == (4, 0)" },
      ],
    },
    {
      id: "vt2",
      title: "Safe String-to-Float Parse",
      difficulty: "Easy",
      prompt: "Write `parse_scaled(s, scale)` that converts numeric string `s` to float and multiplies by `scale`.",
      hint: "Use `float(s) * scale`.",
      starterCode: `def parse_scaled(s: str, scale: float) -> float:
    pass`,
      referenceSolution: `def parse_scaled(s: str, scale: float) -> float:
    return float(s) * scale`,
      tests: [
        { id: "v1", label: "'2.5' * 4 == 10.0", code: "assert abs(parse_scaled('2.5', 4.0) - 10.0) < 1e-9" },
        { id: "h1", label: "Negative string", hidden: true, code: "assert abs(parse_scaled('-0.5', 2.0) + 1.0) < 1e-9" },
      ],
    },
    {
      id: "vt3",
      title: "Clamp Learning Rate",
      difficulty: "Medium",
      prompt: "Write `clamp_lr(lr, lo, hi)` using min/max expressions so lr stays inside [lo, hi].",
      hint: "Combine `max(lo, min(hi, lr))`.",
      starterCode: `def clamp_lr(lr: float, lo: float, hi: float) -> float:
    pass`,
      referenceSolution: `def clamp_lr(lr: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, lr))`,
      tests: [
        { id: "v1", label: "Clamps high", code: "assert clamp_lr(2.0, 0.01, 1.0) == 1.0" },
        { id: "h1", label: "Clamps low", hidden: true, code: "assert clamp_lr(-0.5, 0.01, 1.0) == 0.01" },
      ],
    },
    {
      id: "vt4",
      title: "Boolean Alert Flag",
      difficulty: "Medium",
      prompt: "Return True iff `loss` is finite (not NaN) and strictly less than `threshold`.",
      hint: "In Python `x == x` is False for NaN, or use `math.isfinite`.",
      starterCode: `import math
def is_good_loss(loss: float, threshold: float) -> bool:
    pass`,
      referenceSolution: `import math
def is_good_loss(loss: float, threshold: float) -> bool:
    return math.isfinite(loss) and loss < threshold`,
      tests: [
        { id: "v1", label: "0.2 < 0.5 is True", code: "assert is_good_loss(0.2, 0.5) is True" },
        { id: "h1", label: "NaN returns False", hidden: true, code: "assert is_good_loss(float('nan'), 1.0) is False" },
      ],
    },
    {
      id: "vt5",
      title: "Format Training Metric Log",
      difficulty: "Hard",
      prompt: "Write `format_log(epoch, loss, acc)` returning `'E03 | loss=0.125 | acc=94.2%'` (2-digit zero-padded epoch, 3-dec loss, 1-dec pct acc).",
      hint: "Use f-string specs `:02d`, `:.3f`, `:.1%` (or `*100:.1f%`).",
      starterCode: `def format_log(epoch: int, loss: float, acc: float) -> str:
    pass`,
      referenceSolution: `def format_log(epoch: int, loss: float, acc: float) -> str:
    return f"E{epoch:02d} | loss={loss:.3f} | acc={acc * 100:.1f}%"`,
      tests: [
        { id: "v1", label: "Formats E03 correctly", code: "assert format_log(3, 0.1254, 0.9421) == 'E03 | loss=0.125 | acc=94.2%'" },
        { id: "h1", label: "Formats E12 correctly", hidden: true, code: "assert format_log(12, 1.5, 0.5) == 'E12 | loss=1.500 | acc=50.0%'" },
      ],
    },
  ],
  wrapUp: {
    commonMistakes: [
      "Using `/` when integer division `//` was intended (e.g., index calculation).",
      "Comparing floats with `==` instead of `abs(a - b) < 1e-9`.",
    ],
    quiz: [
      {
        id: "q1",
        question: "What does `7 // 2` evaluate to in Python 3?",
        options: ["3.5", "3", "4", "1"],
        correctIndex: 1,
        explanation: "`//` performs floor division, returning integer 3.",
      },
    ],
    cheatSheet: ["// floor div, % modulo, ** power", "bool(0) == False, bool('') == False", "f'{val:.3f}' formats 3 decimals"],
    interviewQuestions: [
      {
        question: "What is the difference between `is` and `==` in Python?",
        answer: "`==` checks value equality (`__eq__`), whereas `is` checks object identity in memory (`id(a) == id(b)`).",
      },
    ],
    nextConceptSlug: "python-control-flow",
    nextConceptTitle: "Control Flow & Loops",
    sources: [
      { title: "Python 3 Official Tutorial — Built-in Types", url: "https://docs.python.org/3/library/stdtypes.html", license: "PSF License" },
    ],
  },
};

// ---------------------------------------------------------------------------
// 2. Control Flow & Loops
// ---------------------------------------------------------------------------
export const pythonControlFlow: ConceptDefinition = {
  slug: "python-control-flow",
  track: "python-basics",
  moduleTag: "Track 01 · Python Basics",
  title: "Control Flow & Loops",
  subtitle: "Branching with if/elif/else, iterating with for/while, early break/continue, and comprehensions.",
  katanaTopicSlug: "python-control-flow",
  prerequisites: ["python-variables-types"],
  theory: {
    intuition:
      "Control flow lets your program choose paths (if loss drops, save weights; else decay learning rate) and repeat work cleanly over datasets using `for` and `while` loops.",
    realExample:
      "An early-stopping training loop checks validation loss each epoch: if it improves, reset patience; otherwise increment patience and `break` out of the loop once patience hits the limit.",
    formalIdea:
      "Conditional guards evaluate boolean predicates sequentially; `for` iterates over any iterable protocol (`__iter__`), while `while` repeats until a predicate becomes False or `break` executes.",
    mathLatex: [String.raw`S_N = \sum_{i=1}^{N} x_i, \quad \text{stop if } \Delta J < \varepsilon`],
  },
  diagrams: [
    {
      id: "cf-loop-diag",
      title: "Accumulator Loop Trace",
      caption: "Each iteration tests the loop condition, updates running state, and advances the index.",
      svgMarkup: `<svg viewBox="0 0 640 120" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto"><rect width="640" height="120" fill="#141815"/><text x="320" y="65" text-anchor="middle" fill="#c9a24d" font-size="14">for i in range(1, n+1): total += i  (if i % 2 == 0: skip/keep)</text></svg>`,
    },
  ],
  flowchart: {
    nodes: [
      { id: "start", label: "total = 0, i = 1", kind: "start", x: 210, y: 36 },
      { id: "cond", label: "i <= n ?", kind: "decision", x: 210, y: 112 },
      { id: "body", label: "total += i; i += 1", kind: "process", x: 210, y: 196 },
      { id: "end", label: "Return total", kind: "end", x: 210, y: 278 },
    ],
    edges: [
      { from: "start", to: "cond" },
      { from: "cond", to: "body", label: "Yes" },
      { from: "cond", to: "end", label: "No" },
    ],
  },
  pseudocode: [
    "function sum_upto(n):",
    "  total = 0",
    "  for i in range(1, n + 1):",
    "    total += i",
    "  return total",
  ],
  animation: {
    title: "Loop Accumulator Step-by-Step",
    params: [{ key: "n", label: "Upper bound n", min: 1, max: 10, step: 1, defaultValue: 5 }],
    validateParams: (p) => (p.n >= 1 && p.n <= 20 ? { valid: true } : { valid: false, error: "n must be 1..20" }),
    computeTrace: (p): AlgorithmTraceStep[] => {
      const n = Math.round(p.n ?? 5);
      const steps: AlgorithmTraceStep[] = [];
      let total = 0;
      steps.push({
        stepIndex: 0,
        activeLine: 2,
        activeNodeId: "start",
        variables: { n, i: 0, total: 0 },
        explanation: "Initialize total = 0 before entering loop.",
        visualState: { n, i: 0, total: 0 },
      });
      for (let i = 1; i <= n; i++) {
        total += i;
        steps.push({
          stepIndex: steps.length,
          activeLine: 4,
          activeNodeId: "body",
          variables: { n, i, total },
          explanation: `Iteration i=${i}: total becomes ${total}.`,
          visualState: { n, i, total },
        });
      }
      steps.push({
        stepIndex: steps.length,
        activeLine: 5,
        activeNodeId: "end",
        variables: { n, i: n, total },
        explanation: `Loop finished. Return total = ${total}.`,
        visualState: { n, i: n, total },
      });
      return steps;
    },
    drawFrame: (ctx, w, h, step) => {
      const vs = step.visualState as { n: number; i: number; total: number };
      drawChalkBoxScene(
        ctx,
        w,
        h,
        "For-Loop Accumulator Trace",
        [
          { label: "Limit (n)", value: String(vs.n) },
          { label: "Index (i)", value: String(vs.i), active: step.activeNodeId === "body" },
          { label: "Running total", value: String(vs.total), active: true },
        ],
        `Gauss check: n*(n+1)/2 = ${(vs.n * (vs.n + 1)) / 2}`
      );
    },
  },
  mainCode: {
    scratchTitle: "Early Stopping Loop",
    scratchCode: `losses = [0.92, 0.74, 0.61, 0.63, 0.65, 0.66]
best = float("inf")
patience = 0
for epoch, loss in enumerate(losses, start=1):
    if loss < best:
        best = loss
        patience = 0
    else:
        patience += 1
        if patience >= 2:
            print(f"Early stop at epoch {epoch}, best={best}")
            break`,
    libraryTitle: "Comprehensions & enumerate",
    libraryCode: `nums = list(range(1, 11))
squares_even = [x * x for x in nums if x % 2 == 0]
print("Even squares:", squares_even)`,
  },
  appliedQuestions: [
    {
      id: "aq1",
      title: "Count Values Above Threshold",
      domain: "Classification Metrics",
      statement: "Count predicted probabilities >= 0.5 in `[0.2, 0.8, 0.5, 0.1, 0.9]`.",
      steps: ["Iterate each p; increment count when p >= 0.5.", "Matches: 0.8, 0.5, 0.9."],
      answer: "3 positive predictions",
    },
    {
      id: "aq2",
      title: "While-Loop Halving Learning Rate",
      domain: "Optimization",
      statement: "Start lr = 0.8 and halve until lr < 0.15. How many halvings occur?",
      steps: ["0.8 -> 0.4 (1) -> 0.2 (2) -> 0.1 (3 < 0.15, stop)."],
      answer: "3 halvings (final lr = 0.1)",
    },
    {
      id: "aq3",
      title: "Filter Missing Values with Continue",
      domain: "Data Cleaning",
      statement: "Average non-negative readings in `[12, -1, 18, -1, 15]` skipping `-1`.",
      steps: ["Use `if x < 0: continue`.", "Sum = 45, count = 3 -> average = 15.0."],
      answer: "15.0",
    },
  ],
  practice: [
    {
      id: "cf1",
      title: "Sum of Evens",
      difficulty: "Easy",
      prompt: "Write `sum_evens(n)` returning the sum of even integers in `1..n`.",
      hint: "Use `range(2, n + 1, 2)` or `if i % 2 == 0`.",
      starterCode: `def sum_evens(n: int) -> int:
    pass`,
      referenceSolution: `def sum_evens(n: int) -> int:
    return sum(i for i in range(2, n + 1, 2))`,
      tests: [
        { id: "v1", label: "n=6 -> 12", code: "assert sum_evens(6) == 12" },
        { id: "h1", label: "n=1 -> 0", hidden: true, code: "assert sum_evens(1) == 0" },
      ],
    },
    {
      id: "cf2",
      title: "First Index Exceeding Target",
      difficulty: "Easy",
      prompt: "Return the index of the first element in `xs` strictly greater than `target`, or `-1` if none.",
      hint: "Loop with `enumerate(xs)` and return immediately on match.",
      starterCode: `def first_above(xs, target: float) -> int:
    pass`,
      referenceSolution: `def first_above(xs, target: float) -> int:
    for i, v in enumerate(xs):
        if v > target:
            return i
    return -1`,
      tests: [
        { id: "v1", label: "Finds index 2", code: "assert first_above([1, 3, 7, 2], 5) == 2" },
        { id: "h1", label: "Returns -1 when absent", hidden: true, code: "assert first_above([1, 2], 5) == -1" },
      ],
    },
    {
      id: "cf3",
      title: "Patience Counter",
      difficulty: "Medium",
      prompt: "Given `losses`, return the 1-based epoch where `patience` non-improving steps occur consecutively, else `len(losses)`.",
      hint: "Track `best` and reset `streak = 0` whenever `loss < best`.",
      starterCode: `def early_stop_epoch(losses, patience: int) -> int:
    pass`,
      referenceSolution: `def early_stop_epoch(losses, patience: int) -> int:
    best = float("inf")
    streak = 0
    for ep, loss in enumerate(losses, start=1):
        if loss < best:
            best = loss
            streak = 0
        else:
            streak += 1
            if streak >= patience:
                return ep
    return len(losses)`,
      tests: [
        { id: "v1", label: "Stops at epoch 4", code: "assert early_stop_epoch([1.0, 0.8, 0.9, 0.95, 0.5], 2) == 4" },
        { id: "h1", label: "Runs all epochs if improving", hidden: true, code: "assert early_stop_epoch([1.0, 0.8, 0.6], 2) == 3" },
      ],
    },
    {
      id: "cf4",
      title: "FizzBuzz ML Tags",
      difficulty: "Medium",
      prompt: "Return list for 1..n: `'ML'` if %3==0, `'Ops'` if %5==0, `'MLOps'` if both, else `str(i)`.",
      hint: "Check `% 15 == 0` before `% 3` and `% 5`.",
      starterCode: `def mlops_tags(n: int):
    pass`,
      referenceSolution: `def mlops_tags(n: int):
    out = []
    for i in range(1, n + 1):
        if i % 15 == 0: out.append("MLOps")
        elif i % 3 == 0: out.append("ML")
        elif i % 5 == 0: out.append("Ops")
        else: out.append(str(i))
    return out`,
      tests: [
        { id: "v1", label: "First 5 items", code: "assert mlops_tags(5) == ['1','2','ML','4','Ops']" },
        { id: "h1", label: "15th is MLOps", hidden: true, code: "assert mlops_tags(15)[-1] == 'MLOps'" },
      ],
    },
    {
      id: "cf5",
      title: "Run-Length Encoding",
      difficulty: "Hard",
      prompt: "Compress non-empty list `xs` into `[(val, count), ...]` for consecutive runs.",
      hint: "Compare current element to `out[-1][0]`.",
      starterCode: `def rle(xs):
    pass`,
      referenceSolution: `def rle(xs):
    if not xs:
        return []
    out = [[xs[0], 1]]
    for x in xs[1:]:
        if x == out[-1][0]:
            out[-1][1] += 1
        else:
            out.append([x, 1])
    return [(v, c) for v, c in out]`,
      tests: [
        { id: "v1", label: "Compresses runs", code: "assert rle([1,1,2,3,3,3]) == [(1,2),(2,1),(3,3)]" },
        { id: "h1", label: "Single item", hidden: true, code: "assert rle(['a']) == [('a', 1)]" },
      ],
    },
  ],
  wrapUp: {
    commonMistakes: ["Mutating a list while iterating over it.", "Off-by-one errors in `range(start, stop)` where `stop` is exclusive."],
    quiz: [
      {
        id: "q1",
        question: "How many times does `for i in range(2, 6):` execute?",
        options: ["3", "4", "5", "6"],
        correctIndex: 1,
        explanation: "`range(2, 6)` yields 2, 3, 4, 5 (4 values).",
      },
    ],
    cheatSheet: ["`enumerate(xs, start=1)` yields `(idx, val)`", "`zip(a, b)` pairs iterables cleanly", "`break` exits loop, `continue` skips to next iteration"],
    interviewQuestions: [
      { question: "When is `while` preferred over `for`?", answer: "When iteration count is unknown upfront (e.g., convergence tolerance or user input loops)." },
    ],
    nextConceptSlug: "python-functions-scope",
    nextConceptTitle: "Functions, Scope & Lambdas",
    sources: [{ title: "Python Control Flow Docs", url: "https://docs.python.org/3/tutorial/controlflow.html", license: "PSF License" }],
  },
};

// ---------------------------------------------------------------------------
// 3. Functions, Scope & Lambdas
// ---------------------------------------------------------------------------
export const pythonFunctionsScope: ConceptDefinition = {
  slug: "python-functions-scope",
  track: "python-basics",
  moduleTag: "Track 01 · Python Basics",
  title: "Functions, Scope & Lambdas",
  subtitle: "First-class functions, LEGB scope, *args/**kwargs, closures, and safe default arguments.",
  katanaTopicSlug: "python-functions-scope",
  prerequisites: ["python-control-flow"],
  theory: {
    intuition:
      "A function packages a reusable transformation so you write logic once and test it cleanly. Python follows LEGB (Local -> Enclosing -> Global -> Built-in) when looking up any variable name.",
    realExample:
      "A factory function `make_lr_decay(gamma)` returns a closure `schedule(epoch)` that remembers `gamma` across epochs without polluting global variables.",
    formalIdea:
      "Functions are first-class objects supporting higher-order composition, lexical closures, positional/keyword unpacking (`*args`, `**kwargs`), and anonymous `lambda` expressions.",
    mathLatex: [String.raw`f_\gamma(t) = \eta_0 \cdot \gamma^t`],
  },
  diagrams: [
    {
      id: "fn-legb",
      title: "LEGB Scope Lookup Order",
      caption: "Python searches Local -> Enclosing -> Global -> Built-in before raising NameError.",
      svgMarkup: `<svg viewBox="0 0 640 120" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto"><rect width="640" height="120" fill="#141815"/><text x="320" y="65" text-anchor="middle" fill="#c9a24d" font-size="14">Local (L) -> Enclosing (E) -> Global (G) -> Built-in (B)</text></svg>`,
    },
  ],
  flowchart: {
    nodes: [
      { id: "start", label: "Call make_scaler(factor)", kind: "start", x: 210, y: 40 },
      { id: "bind", label: "Capture factor in closure", kind: "process", x: 210, y: 120 },
      { id: "invoke", label: "Invoke fn(x) -> x * factor", kind: "process", x: 210, y: 200 },
      { id: "end", label: "Return scaled output", kind: "end", x: 210, y: 280 },
    ],
    edges: [{ from: "start", to: "bind" }, { from: "bind", to: "invoke" }, { from: "invoke", to: "end" }],
  },
  pseudocode: [
    "function make_scaler(factor):",
    "  function scale(x):",
    "    return x * factor",
    "  return scale",
  ],
  animation: {
    title: "Closure Capture & Invocation Trace",
    params: [
      { key: "factor", label: "Captured factor", min: 1, max: 10, step: 1, defaultValue: 3 },
      { key: "x", label: "Input x", min: 1, max: 20, step: 1, defaultValue: 7 },
    ],
    validateParams: () => ({ valid: true }),
    computeTrace: (p): AlgorithmTraceStep[] => {
      const f = Math.round(p.factor ?? 3);
      const x = Math.round(p.x ?? 7);
      return [
        { stepIndex: 0, activeLine: 1, activeNodeId: "start", variables: { factor: f }, explanation: `Call make_scaler(${f}).`, visualState: { f, x, res: "?" } },
        { stepIndex: 1, activeLine: 2, activeNodeId: "bind", variables: { factor: f, x }, explanation: `Closure retains factor = ${f} in enclosing scope.`, visualState: { f, x, res: "?" } },
        { stepIndex: 2, activeLine: 3, activeNodeId: "invoke", variables: { factor: f, x, result: f * x }, explanation: `Compute ${x} * ${f} = ${f * x}.`, visualState: { f, x, res: f * x } },
      ];
    },
    drawFrame: (ctx, w, h, step) => {
      const vs = step.visualState as { f: number; x: number; res: unknown };
      drawChalkBoxScene(
        ctx,
        w,
        h,
        "Lexical Closure & LEGB Lookup",
        [
          { label: "Enclosing factor", value: String(vs.f), active: step.activeNodeId === "bind" },
          { label: "Local x", value: String(vs.x), active: step.activeNodeId === "invoke" },
          { label: "Output", value: String(vs.res), active: vs.res !== "?" },
        ],
        "Never use mutable defaults like def f(a=[]): use a=None"
      );
    },
  },
  mainCode: {
    scratchTitle: "Closures & *args",
    scratchCode: `def make_exp_lr(eta0: float, gamma: float):
    def schedule(epoch: int) -> float:
        return eta0 * (gamma ** epoch)
    return schedule

sched = make_exp_lr(0.1, 0.9)
for e in range(4):
    print(f"epoch {e}: lr={sched(e):.5f}")`,
    libraryTitle: "functools.partial",
    libraryCode: `from functools import partial

def power_scale(x: float, exp: float) -> float:
    return x ** exp

square = partial(power_scale, exp=2.0)
print("Squares:", [square(v) for v in [2, 3, 4]])`,
  },
  appliedQuestions: [
    { id: "aq1", title: "Avoid Mutable Default Trap", domain: "Bug Fix", statement: "Why does `def add_item(x, buf=[]): buf.append(x); return buf` leak across calls?", steps: ["Default `[]` is evaluated once at `def` time.", "Fix with `buf=None` and `if buf is None: buf = []`."], answer: "Use `None` sentinel for mutable defaults." },
    { id: "aq2", title: "Sort Pairs by Second Key", domain: "Ranking", statement: "Sort `[('a', 0.2), ('b', 0.9), ('c', 0.5)]` descending by score.", steps: ["Use `sorted(items, key=lambda pair: pair[1], reverse=True)`."], answer: "[('b', 0.9), ('c', 0.5), ('a', 0.2)]" },
    { id: "aq3", title: "Variadic Mean Helper", domain: "Utilities", statement: "Compute mean of arbitrary positional args `mean_all(2, 4, 6)`.", steps: ["Use `*args` and return `sum(args) / len(args)`."], answer: "4.0" },
  ],
  practice: [
    {
      id: "fn1",
      title: "Safe Append with None Default",
      difficulty: "Easy",
      prompt: "Write `safe_append(val, target=None)` returning a fresh list when `target` is None.",
      hint: "Check `if target is None: target = []`.",
      starterCode: `def safe_append(val, target=None):
    pass`,
      referenceSolution: `def safe_append(val, target=None):
    if target is None:
        target = []
    target.append(val)
    return target`,
      tests: [
        { id: "v1", label: "Fresh list per call", code: "a = safe_append(1); b = safe_append(2)\nassert a == [1] and b == [2]" },
        { id: "h1", label: "Appends to provided list", hidden: true, code: "xs = [9]; assert safe_append(3, xs) == [9, 3]" },
      ],
    },
    {
      id: "fn2",
      title: "Step Decay Closure",
      difficulty: "Easy",
      prompt: "Write `make_decay(eta0, gamma)` returning `fn(epoch)` = `eta0 * (gamma ** epoch)`.",
      hint: "Define an inner function inside `make_decay`.",
      starterCode: `def make_decay(eta0: float, gamma: float):
    pass`,
      referenceSolution: `def make_decay(eta0: float, gamma: float):
    def fn(epoch: int) -> float:
        return eta0 * (gamma ** epoch)
    return fn`,
      tests: [
        { id: "v1", label: "epoch=2 gives 0.1*0.25", code: "f = make_decay(0.1, 0.5)\nassert abs(f(2) - 0.025) < 1e-9" },
        { id: "h1", label: "epoch=0 returns eta0", hidden: true, code: "assert abs(make_decay(0.3, 0.9)(0) - 0.3) < 1e-9" },
      ],
    },
    {
      id: "fn3",
      title: "Variadic Weighted Sum",
      difficulty: "Medium",
      prompt: "Write `weighted_avg(*scores, bonus=0.0)` returning `sum(scores)/len(scores) + bonus` (0.0 if no scores).",
      hint: "Guard `if not scores: return bonus`.",
      starterCode: `def weighted_avg(*scores: float, bonus: float = 0.0) -> float:
    pass`,
      referenceSolution: `def weighted_avg(*scores: float, bonus: float = 0.0) -> float:
    if not scores:
        return bonus
    return sum(scores) / len(scores) + bonus`,
      tests: [
        { id: "v1", label: "Basic average + bonus", code: "assert abs(weighted_avg(10, 20, bonus=5.0) - 20.0) < 1e-9" },
        { id: "h1", label: "Empty scores", hidden: true, code: "assert weighted_avg(bonus=1.5) == 1.5" },
      ],
    },
    {
      id: "fn4",
      title: "Top-K by Lambda Key",
      difficulty: "Medium",
      prompt: "Write `top_k_names(records, k)` given `[(name, score), ...]` returning top `k` names sorted by score descending.",
      hint: "Use `sorted(records, key=lambda r: r[1], reverse=True)[:k]`.",
      starterCode: `def top_k_names(records, k: int):
    pass`,
      referenceSolution: `def top_k_names(records, k: int):
    return [r[0] for r in sorted(records, key=lambda r: r[1], reverse=True)[:k]]`,
      tests: [
        { id: "v1", label: "Top 2 names", code: "assert top_k_names([('a',0.2),('b',0.9),('c',0.5)], 2) == ['b','c']" },
        { id: "h1", label: "k=0 returns empty", hidden: true, code: "assert top_k_names([('a',1)], 0) == []" },
      ],
    },
    {
      id: "fn5",
      title: "Function Composition Pipeline",
      difficulty: "Hard",
      prompt: "Write `compose(*funcs)` returning a function that applies `funcs` left-to-right: `compose(f, g)(x) == g(f(x))`.",
      hint: "Loop through `funcs` updating `val = fn(val)`.",
      starterCode: `def compose(*funcs):
    pass`,
      referenceSolution: `def compose(*funcs):
    def pipeline(x):
        val = x
        for fn in funcs:
            val = fn(val)
        return val
    return pipeline`,
      tests: [
        { id: "v1", label: "Two functions left-to-right", code: "p = compose(lambda x: x + 1, lambda x: x * 3)\nassert p(4) == 15" },
        { id: "h1", label: "Identity when empty", hidden: true, code: "assert compose()(42) == 42" },
      ],
    },
  ],
  wrapUp: {
    commonMistakes: ["Using mutable default arguments (`[]` or `{}`).", "Forgetting `nonlocal` when rebinding an enclosing variable."],
    quiz: [{ id: "q1", question: "What order is LEGB?", options: ["Local, Enclosing, Global, Built-in", "Loop, Eval, Global, Base", "List, Enum, Graph, Bool", "None"], correctIndex: 0, explanation: "Python resolves names Local -> Enclosing -> Global -> Built-in." }],
    cheatSheet: ["def f(x, *args, **kwargs)", "lambda x: x * 2", "Use `None` default for mutable args"],
    interviewQuestions: [{ question: "What is a closure?", answer: "A nested function that captures and remembers bindings from its enclosing lexical scope even after the outer function returns." }],
    nextConceptSlug: "python-collections",
    nextConceptTitle: "Lists, Dicts, Sets & Tuples",
    sources: [{ title: "Python Defining Functions Docs", url: "https://docs.python.org/3/tutorial/controlflow.html#defining-functions", license: "PSF License" }],
  },
};

// ---------------------------------------------------------------------------
// 4. Lists, Dicts, Sets & Tuples
// ---------------------------------------------------------------------------
export const pythonCollections: ConceptDefinition = {
  slug: "python-collections",
  track: "python-basics",
  moduleTag: "Track 01 · Python Basics",
  title: "Lists, Dicts, Sets & Tuples",
  subtitle: "Core containers, mutability vs immutability, slicing, and O(1) hash-table lookups.",
  katanaTopicSlug: "python-collections",
  prerequisites: ["python-control-flow"],
  theory: {
    intuition:
      "Choosing the right container makes code both clean and fast: lists keep ordered sequences, tuples lock fixed records, sets deduplicate in O(1), and dicts map keys to values in O(1).",
    realExample:
      "When building an NLP vocabulary, a `set` extracts unique tokens while a `dict` (`token_to_id`) maps each word to an integer index in constant time.",
    formalIdea:
      "Lists are dynamic arrays (O(1) amortized append, O(n) membership); dicts and sets are open-addressed hash tables (average O(1) lookup, insert, delete); tuples are immutable sequences usable as dict keys.",
    mathLatex: [String.raw`\text{Lookup}: \quad \text{list } O(n), \quad \text{set/dict } O(1) \text{ avg}`],
  },
  diagrams: [
    {
      id: "col-table",
      title: "Container Properties",
      caption: "Pick mutable vs immutable and sequence vs hash-indexed based on access pattern.",
      svgMarkup: `<svg viewBox="0 0 640 120" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto"><rect width="640" height="120" fill="#141815"/><text x="320" y="65" text-anchor="middle" fill="#c9a24d" font-size="13">list [ordered, mutable] · tuple (ordered, immutable) · set {unique, O(1)} · dict {k: v, O(1)}</text></svg>`,
    },
  ],
  flowchart: {
    nodes: [
      { id: "start", label: "Initialize counts = {}", kind: "start", x: 210, y: 40 },
      { id: "step", label: "For token in tokens:", kind: "process", x: 210, y: 120 },
      { id: "inc", label: "counts[token] = get(token,0)+1", kind: "process", x: 210, y: 200 },
      { id: "end", label: "Return counts dict", kind: "end", x: 210, y: 280 },
    ],
    edges: [{ from: "start", to: "step" }, { from: "step", to: "inc" }, { from: "inc", to: "end" }],
  },
  pseudocode: [
    "function word_counts(tokens):",
    "  counts = {}",
    "  for tok in tokens:",
    "    counts[tok] = counts.get(tok, 0) + 1",
    "  return counts",
  ],
  animation: {
    title: "Hash-Map Frequency Counter",
    params: [{ key: "n", label: "Tokens to process", min: 2, max: 6, step: 1, defaultValue: 5 }],
    validateParams: () => ({ valid: true }),
    computeTrace: (p): AlgorithmTraceStep[] => {
      const sample = ["ml", "ai", "ml", "code", "ai", "ml"].slice(0, Math.round(p.n ?? 5));
      const counts: Record<string, number> = {};
      const steps: AlgorithmTraceStep[] = [
        { stepIndex: 0, activeLine: 2, activeNodeId: "start", variables: { counts: "{}" }, explanation: "Create empty hash map.", visualState: { tok: "-", counts: {} } },
      ];
      sample.forEach((tok, idx) => {
        counts[tok] = (counts[tok] ?? 0) + 1;
        steps.push({
          stepIndex: idx + 1,
          activeLine: 4,
          activeNodeId: "inc",
          variables: { tok, counts: JSON.stringify(counts) },
          explanation: `Process '${tok}' -> counts['${tok}'] = ${counts[tok]}.`,
          visualState: { tok, counts: { ...counts } },
        });
      });
      return steps;
    },
    drawFrame: (ctx, w, h, step) => {
      const vs = step.visualState as { tok: string; counts: Record<string, number> };
      const entries = Object.entries(vs.counts).map(([k, v]) => ({ label: `key: '${k}'`, value: String(v), active: k === vs.tok }));
      drawChalkBoxScene(
        ctx,
        w,
        h,
        "Dict O(1) Frequency Map",
        entries.length ? entries : [{ label: "dict", value: "{}" }],
        `Current token: ${vs.tok}`
      );
    },
  },
  mainCode: {
    scratchTitle: "Vocab Builder (dict + set)",
    scratchCode: `tokens = ["data", "model", "train", "data", "eval", "model"]
unique = sorted(set(tokens))
vocab = {tok: idx for idx, tok in enumerate(unique)}
print("Vocab:", vocab)
print("ID for 'model':", vocab.get("model", -1))`,
    libraryTitle: "collections.Counter & defaultdict",
    libraryCode: `from collections import Counter
tokens = ["data", "model", "train", "data", "eval", "model", "data"]
print("Top 2:", Counter(tokens).most_common(2))`,
  },
  appliedQuestions: [
    { id: "aq1", title: "O(1) Membership Check", domain: "Filtering", statement: "Check 100,000 IDs against a blocklist of 10,000 IDs.", steps: ["Convert blocklist to a `set` once: `blocked = set(blocklist)`.", "Each `id in blocked` check runs in O(1)."], answer: "Use `set` instead of `list`." },
    { id: "aq2", title: "Reverse Slicing", domain: "Sequences", statement: "Reverse `[10, 20, 30, 40]` with slicing.", steps: ["`xs[::-1]` steps backward by 1."], answer: "[40, 30, 20, 10]" },
    { id: "aq3", title: "Invert Bijective Dict", domain: "Tokenizers", statement: "Turn `{'a': 0, 'b': 1}` into `{0: 'a', 1: 'b'}`.", steps: ["Use dict comprehension `{v: k for k, v in d.items()}`."], answer: "{0: 'a', 1: 'b'}" },
  ],
  practice: [
    {
      id: "col1",
      title: "Unique Preserving Order",
      difficulty: "Easy",
      prompt: "Write `dedupe(xs)` returning unique items in their first-seen order.",
      hint: "Track seen items in a `set`.",
      starterCode: `def dedupe(xs):
    pass`,
      referenceSolution: `def dedupe(xs):
    seen = set()
    out = []
    for x in xs:
        if x not in seen:
            seen.add(x)
            out.append(x)
    return out`,
      tests: [
        { id: "v1", label: "Preserves first seen order", code: "assert dedupe([3,1,3,2,1]) == [3,1,2]" },
        { id: "h1", label: "Empty list", hidden: true, code: "assert dedupe([]) == []" },
      ],
    },
    {
      id: "col2",
      title: "Token Frequency Dict",
      difficulty: "Easy",
      prompt: "Write `freq_map(tokens)` returning `{token: count}` without importing Counter.",
      hint: "Use `d[t] = d.get(t, 0) + 1`.",
      starterCode: `def freq_map(tokens):
    pass`,
      referenceSolution: `def freq_map(tokens):
    d = {}
    for t in tokens:
        d[t] = d.get(t, 0) + 1
    return d`,
      tests: [
        { id: "v1", label: "Counts tokens", code: "assert freq_map(['a','b','a']) == {'a':2,'b':1}" },
        { id: "h1", label: "Empty", hidden: true, code: "assert freq_map([]) == {}" },
      ],
    },
    {
      id: "col3",
      title: "Two-Sum Indices",
      difficulty: "Medium",
      prompt: "Return `(i, j)` with `i < j` such that `nums[i] + nums[j] == target` using a dict in O(n).",
      hint: "Store `seen[num] = idx` and check `target - num in seen`.",
      starterCode: `def two_sum(nums, target: int):
    pass`,
      referenceSolution: `def two_sum(nums, target: int):
    seen = {}
    for i, x in enumerate(nums):
        if (target - x) in seen:
            return (seen[target - x], i)
        seen[x] = i
    return None`,
      tests: [
        { id: "v1", label: "[2,7,11,15], 9 -> (0,1)", code: "assert two_sum([2,7,11,15], 9) == (0, 1)" },
        { id: "h1", label: "Negative numbers", hidden: true, code: "assert two_sum([-3, 4, 3, 90], 0) == (0, 2)" },
      ],
    },
    {
      id: "col4",
      title: "Invert & Group Dict",
      difficulty: "Medium",
      prompt: "Given `{student: grade}`, return `{grade: sorted_list_of_students}`.",
      hint: "Use `res.setdefault(grade, []).append(student)` then sort each list.",
      starterCode: `def group_by_value(d):
    pass`,
      referenceSolution: `def group_by_value(d):
    res = {}
    for k, v in d.items():
        res.setdefault(v, []).append(k)
    return {v: sorted(ks) for v, ks in res.items()}`,
      tests: [
        { id: "v1", label: "Groups students", code: "assert group_by_value({'Bo':'A','Al':'A','Cy':'B'}) == {'A':['Al','Bo'],'B':['Cy']}" },
        { id: "h1", label: "Empty dict", hidden: true, code: "assert group_by_value({}) == {}" },
      ],
    },
    {
      id: "col5",
      title: "Jaccard Similarity of Two Sets",
      difficulty: "Hard",
      prompt: "Compute `|A ∩ B| / |A ∪ B|` for two iterables `a` and `b` (return `1.0` if both empty).",
      hint: "Use `sa, sb = set(a), set(b)`, `len(sa & sb) / len(sa | sb)`.",
      starterCode: `def jaccard(a, b) -> float:
    pass`,
      referenceSolution: `def jaccard(a, b) -> float:
    sa, sb = set(a), set(b)
    if not sa and not sb:
        return 1.0
    return len(sa & sb) / len(sa | sb)`,
      tests: [
        { id: "v1", label: "Basic overlap", code: "assert abs(jaccard([1,2,3], [2,3,4]) - 0.5) < 1e-9" },
        { id: "h1", label: "Both empty -> 1.0", hidden: true, code: "assert jaccard([], []) == 1.0" },
      ],
    },
  ],
  wrapUp: {
    commonMistakes: ["Using a `list` instead of a `set` for repeated `in` checks.", "Attempting to use a mutable `list` as a `dict` key."],
    quiz: [{ id: "q1", question: "Which container cannot be a dict key?", options: ["int", "tuple of ints", "str", "list"], correctIndex: 3, explanation: "Lists are mutable and unhashable." }],
    cheatSheet: ["`d.get(k, default)` avoids KeyError", "`sa & sb` intersection, `sa | sb` union", "`xs[::-1]` reverses sequence"],
    interviewQuestions: [{ question: "Why are dicts and sets O(1) average lookup?", answer: "They hash keys directly to bucket indices instead of scanning sequentially." }],
    nextConceptSlug: "python-files-exceptions",
    nextConceptTitle: "Files, JSON & Exceptions",
    sources: [{ title: "Python Data Structures Docs", url: "https://docs.python.org/3/tutorial/datastructures.html", license: "PSF License" }],
  },
};

// ---------------------------------------------------------------------------
// 5. Files, JSON & Exceptions
// ---------------------------------------------------------------------------
export const pythonFilesExceptions: ConceptDefinition = {
  slug: "python-files-exceptions",
  track: "python-basics",
  moduleTag: "Track 01 · Python Basics",
  title: "Files, JSON & Exceptions",
  subtitle: "Context managers (`with open`), JSON serialization, and resilient try/except/finally handling.",
  katanaTopicSlug: "python-files-exceptions",
  prerequisites: ["python-functions-scope", "python-collections"],
  theory: {
    intuition:
      "Data pipelines read messy files and APIs. `with open(...)` guarantees files close even if an error strikes mid-read, while `try/except` lets you handle malformed rows gracefully without crashing a 6-hour job.",
    realExample:
      "While parsing 50,000 JSONL dataset records, two rows have invalid JSON. Wrapping `json.loads(line)` in `try ... except json.JSONDecodeError` skips/logs bad lines instead of aborting ingestion.",
    formalIdea:
      "Context managers implement `__enter__`/`__exit__` for deterministic resource cleanup; exceptions unwind the call stack until caught by matching `except` handlers, with `finally` always executing.",
    mathLatex: [String.raw`\text{Valid Rate} = \frac{N_{\text{parsed}}}{N_{\text{total}}}`],
  },
  diagrams: [
    {
      id: "fe-try-flow",
      title: "try / except / else / finally Lifecycle",
      caption: "`else` runs only if no exception occurred; `finally` always runs for cleanup.",
      svgMarkup: `<svg viewBox="0 0 640 120" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto"><rect width="640" height="120" fill="#141815"/><text x="320" y="65" text-anchor="middle" fill="#c9a24d" font-size="13">try (risky parse) -> except Error (recover) / else (success) -> finally (cleanup)</text></svg>`,
    },
  ],
  flowchart: {
    nodes: [
      { id: "start", label: "Read JSON lines", kind: "start", x: 210, y: 40 },
      { id: "parse", label: "try json.loads(line)", kind: "process", x: 210, y: 120 },
      { id: "err", label: "except DecodeError -> skip", kind: "decision", x: 210, y: 200 },
      { id: "end", label: "Return valid records", kind: "end", x: 210, y: 280 },
    ],
    edges: [{ from: "start", to: "parse" }, { from: "parse", to: "err" }, { from: "err", to: "end" }],
  },
  pseudocode: [
    "function parse_jsonl(lines):",
    "  ok, bad = [], 0",
    "  for line in lines:",
    "    try: ok.append(json.loads(line))",
    "    except JSONDecodeError: bad += 1",
    "  return ok, bad",
  ],
  animation: {
    title: "Resilient JSONL Stream Parser",
    params: [{ key: "badIdx", label: "Corrupt line index (1-3)", min: 1, max: 3, step: 1, defaultValue: 2 }],
    validateParams: () => ({ valid: true }),
    computeTrace: (p): AlgorithmTraceStep[] => {
      const badIdx = Math.round(p.badIdx ?? 2);
      const steps: AlgorithmTraceStep[] = [];
      let ok = 0;
      let bad = 0;
      for (let i = 1; i <= 3; i++) {
        const isBad = i === badIdx;
        if (isBad) bad += 1;
        else ok += 1;
        steps.push({
          stepIndex: i - 1,
          activeLine: isBad ? 5 : 4,
          activeNodeId: isBad ? "err" : "parse",
          variables: { line: i, status: isBad ? "JSONDecodeError" : "OK", parsed: ok, skipped: bad },
          explanation: isBad ? `Line ${i} failed JSON parse; caught and skipped.` : `Line ${i} parsed cleanly.`,
          visualState: { line: i, isBad, ok, bad },
        });
      }
      return steps;
    },
    drawFrame: (ctx, w, h, step) => {
      const vs = step.visualState as { line: number; isBad: boolean; ok: number; bad: number };
      drawChalkBoxScene(
        ctx,
        w,
        h,
        "Exception-Safe JSONL Ingestion",
        [
          { label: "Current Line", value: `#${vs.line}`, active: true },
          { label: "Status", value: vs.isBad ? "CAUGHT ERR" : "PARSED", active: vs.isBad },
          { label: "Valid Count", value: String(vs.ok) },
          { label: "Skipped", value: String(vs.bad) },
        ],
        "Always catch specific exceptions (ValueError, JSONDecodeError), never bare `except:`"
      );
    },
  },
  mainCode: {
    scratchTitle: "In-Memory JSON & StringIO",
    scratchCode: `import io, json

buf = io.StringIO('{"id": 1, "loss": 0.25}\\nCORRUPT\\n{"id": 2, "loss": 0.18}\\n')
records, errors = [], 0
for raw in buf:
    try:
        records.append(json.loads(raw))
    except json.JSONDecodeError:
        errors += 1

print(f"Parsed {len(records)} rows, skipped {errors}:", records)`,
    libraryTitle: "pathlib + json.dumps",
    libraryCode: `import json
from pathlib import Path

payload = {"model": "synapse", "epochs": 10}
text = json.dumps(payload, indent=2)
print(text)`,
  },
  appliedQuestions: [
    { id: "aq1", title: "Safe Config Loader", domain: "MLOps", statement: "Parse JSON string with fallback `{}` on malformed input.", steps: ["Wrap `json.loads(s)` in `try/except json.JSONDecodeError` returning `{}`."], answer: "Returns parsed dict or `{}` safely." },
    { id: "aq2", title: "Division-by-Zero Guard", domain: "Metrics", statement: "Compute `tp / (tp + fp)` safely when `tp == fp == 0`.", steps: ["Catch `ZeroDivisionError` (or check denominator == 0) and return `0.0`."], answer: "0.0" },
    { id: "aq3", title: "Raise ValueError on Bad LR", domain: "Validation", statement: "Reject negative learning rate immediately.", steps: ["`if lr <= 0: raise ValueError('lr must be positive')`."], answer: "Fails fast with clear message." },
  ],
  practice: [
    {
      id: "fe1",
      title: "Safe Integer Conversion",
      difficulty: "Easy",
      prompt: "Write `to_int(s, default=0)` using `try/except ValueError`.",
      hint: "Return `int(s)` inside `try`, and `default` inside `except ValueError`.",
      starterCode: `def to_int(s: str, default: int = 0) -> int:
    pass`,
      referenceSolution: `def to_int(s: str, default: int = 0) -> int:
    try:
        return int(s)
    except ValueError:
        return default`,
      tests: [
        { id: "v1", label: "'42' -> 42", code: "assert to_int('42') == 42" },
        { id: "h1", label: "'abc' -> default", hidden: true, code: "assert to_int('abc', -1) == -1" },
      ],
    },
    {
      id: "fe2",
      title: "Safe Ratio",
      difficulty: "Easy",
      prompt: "Write `safe_div(a, b)` returning `a / b` or `0.0` on `ZeroDivisionError`.",
      hint: "Catch `ZeroDivisionError`.",
      starterCode: `def safe_div(a: float, b: float) -> float:
    pass`,
      referenceSolution: `def safe_div(a: float, b: float) -> float:
    try:
        return a / b
    except ZeroDivisionError:
        return 0.0`,
      tests: [
        { id: "v1", label: "10 / 2 == 5.0", code: "assert safe_div(10.0, 2.0) == 5.0" },
        { id: "h1", label: "10 / 0 == 0.0", hidden: true, code: "assert safe_div(10.0, 0.0) == 0.0" },
      ],
    },
    {
      id: "fe3",
      title: "Resilient JSONL Parser",
      difficulty: "Medium",
      prompt: "Write `parse_jsonl_lines(lines)` returning `(valid_dicts, bad_count)`.",
      hint: "Ignore blank lines; catch `json.JSONDecodeError`.",
      starterCode: `import json
def parse_jsonl_lines(lines):
    pass`,
      referenceSolution: `import json
def parse_jsonl_lines(lines):
    valid, bad = [], 0
    for line in lines:
        s = line.strip()
        if not s:
            continue
        try:
            valid.append(json.loads(s))
        except json.JSONDecodeError:
            bad += 1
    return (valid, bad)`,
      tests: [
        { id: "v1", label: "Skips corrupt line", code: `v, b = parse_jsonl_lines(['{"a":1}', 'bad', '{"a":2}'])\nassert len(v) == 2 and b == 1` },
        { id: "h1", label: "Blank lines ignored", hidden: true, code: `v, b = parse_jsonl_lines(['', '   '])\nassert v == [] and b == 0` },
      ],
    },
    {
      id: "fe4",
      title: "Validate Positive Hyperparameter",
      difficulty: "Medium",
      prompt: "Write `require_positive(name, val)` that returns `val` if `val > 0` else raises `ValueError`.",
      hint: "Use `if val <= 0: raise ValueError(...)`.",
      starterCode: `def require_positive(name: str, val: float) -> float:
    pass`,
      referenceSolution: `def require_positive(name: str, val: float) -> float:
    if val <= 0:
        raise ValueError(f"{name} must be positive")
    return val`,
      tests: [
        { id: "v1", label: "Accepts 0.1", code: "assert require_positive('lr', 0.1) == 0.1" },
        { id: "h1", label: "Raises ValueError on <= 0", hidden: true, code: "ok = False\ntry:\n    require_positive('lr', 0)\nexcept ValueError:\n    ok = True\nassert ok" },
      ],
    },
    {
      id: "fe5",
      title: "JSON Round-Trip Normalizer",
      difficulty: "Hard",
      prompt: "Write `normalize_json(raw)` that parses `raw` JSON string, sorts keys, and returns compact JSON (`separators=(',', ':')`), or `None` if invalid.",
      hint: "Use `json.dumps(obj, sort_keys=True, separators=(',', ':'))`.",
      starterCode: `import json
def normalize_json(raw: str):
    pass`,
      referenceSolution: `import json
def normalize_json(raw: str):
    try:
        obj = json.loads(raw)
        return json.dumps(obj, sort_keys=True, separators=(",", ":"))
    except json.JSONDecodeError:
        return None`,
      tests: [
        { id: "v1", label: "Sorts keys compactly", code: `assert normalize_json('{"b": 2, "a": 1}') == '{"a":1,"b":2}'` },
        { id: "h1", label: "Invalid returns None", hidden: true, code: "assert normalize_json('{bad') is None" },
      ],
    },
  ],
  wrapUp: {
    commonMistakes: ["Opening files without `with` (leaks file descriptors).", "Using bare `except:` which hides KeyboardInterrupt and bugs."],
    quiz: [{ id: "q1", question: "Why use `with open(path) as f:`?", options: ["Faster disk", "Guarantees file closes automatically even on exceptions", "Compresses JSON", "None"], correctIndex: 1, explanation: "`with` invokes `__exit__` to close the file deterministically." }],
    cheatSheet: ["with open(p, 'r', encoding='utf-8') as f:", "json.loads(s) / json.dumps(obj)", "except (ValueError, KeyError) as e:"],
    interviewQuestions: [{ question: "What is the purpose of `finally`?", answer: "Code in `finally` executes unconditionally whether an exception occurred or not, ideal for cleanup." }],
    nextConceptSlug: "gradient-descent",
    nextConceptTitle: "Gradient Descent",
    sources: [{ title: "Python Errors and Exceptions Docs", url: "https://docs.python.org/3/tutorial/errors.html", license: "PSF License" }],
  },
};

export const PYTHON_BASICS_CONCEPTS: readonly ConceptDefinition[] = [
  pythonVariablesTypes,
  pythonControlFlow,
  pythonFunctionsScope,
  pythonCollections,
  pythonFilesExceptions,
];
