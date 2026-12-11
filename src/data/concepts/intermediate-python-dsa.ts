import { buildConcept, makePractice } from "./concept-factory.ts";
import type { ConceptDefinition } from "../../lib/concepts/types.ts";

export const INTERMEDIATE_PYTHON_DSA_CONCEPTS: readonly ConceptDefinition[] = [
  buildConcept({
    slug: "python-oop-dataclasses",
    track: "intermediate-python-dsa",
    moduleTag: "Track 02 · Intermediate Python & DSA",
    title: "OOP, Classes & Dataclasses",
    subtitle: "Encapsulating state, dunder methods, and clean `@dataclass` configs for ML models.",
    prerequisites: ["python-functions-scope", "python-collections"],
    intuition: "Classes bundle data (weights, hyperparameters) with the methods that operate on them (`fit`, `predict`), keeping pipelines modular.",
    realExample: "Every PyTorch `nn.Module` or scikit-learn estimator is a class holding learned parameters alongside a `.forward()` or `.predict()` method.",
    formalIdea: "Python classes define type blueprints with `__init__` constructors, `@dataclass` auto-generates boilerplate `__init__`/`__repr__`/`__eq__`, and composition beats deep inheritance.",
    mathLatex: [String.raw`\text{Model}(x; \theta) = w^\top x + b`],
    diagramTitle: "Instance State & Method Dispatch",
    diagramCaption: "Each instance owns its own attributes while sharing methods defined on the class.",
    diagramFormula: "class LinearModel -> self.w, self.b | .predict(x) -> self.w * x + self.b",
    pseudocode: [
      "dataclass TrainConfig:",
      "  lr: float = 0.01",
      "  epochs: int = 10",
      "function scale_lr(cfg, factor):",
      "  return TrainConfig(cfg.lr * factor, cfg.epochs)",
    ],
    animTitle: "Dataclass State Transition",
    params: [{ key: "lr", label: "Base lr", min: 0.01, max: 0.5, step: 0.01, defaultValue: 0.1 }],
    computeTrace: (p) => {
      const lr = +(p.lr ?? 0.1).toFixed(3);
      return [
        { stepIndex: 0, activeLine: 1, activeNodeId: "start", variables: { lr, epochs: 10 }, explanation: "Instantiate TrainConfig.", visualState: {} },
        { stepIndex: 1, activeLine: 5, activeNodeId: "end", variables: { lr: +(lr * 0.5).toFixed(4), epochs: 10 }, explanation: "Return decayed config.", visualState: {} },
      ];
    },
    footerNote: "Use @dataclass(frozen=True) for immutable configs",
    scratchTitle: "Custom Model Class",
    scratchCode: `class Linear1D:
    def __init__(self, w: float, b: float):
        self.w = w
        self.b = b
    def predict(self, x: float) -> float:
        return self.w * x + self.b

m = Linear1D(2.0, 1.0)
print("Predict(3):", m.predict(3.0))`,
    libraryTitle: "dataclasses.dataclass",
    libraryCode: `from dataclasses import dataclass

@dataclass(frozen=True)
class HyperParams:
    lr: float = 1e-3
    batch_size: int = 32

cfg = HyperParams()
print(cfg)`,
    appliedQuestions: [
      { id: "aq1", title: "Callable Layer", domain: "Deep Learning", statement: "Make an object callable like a function.", steps: ["Implement `__call__(self, x)`."], answer: "obj(x) invokes obj.__call__(x)." },
      { id: "aq2", title: "Frozen Config", domain: "MLOps", statement: "Prevent accidental mutation of experiment hyperparams.", steps: ["Use `@dataclass(frozen=True)`."], answer: "Raises FrozenInstanceError on mutation." },
      { id: "aq3", title: "Default Factory", domain: "Python Safety", statement: "Give each dataclass instance a fresh list field.", steps: ["Use `field(default_factory=list)`."], answer: "Avoids shared mutable list bug." },
    ],
    practice: [
      makePractice("oop1", "Meter Class", "Easy", "Build `Meter` with `add(v)` and `mean()` returning running average.", "Track total and count.", "class Meter:\n    def __init__(self):\n        pass\n    def add(self, v: float):\n        pass\n    def mean(self) -> float:\n        pass", "class Meter:\n    def __init__(self):\n        self.total = 0.0\n        self.n = 0\n    def add(self, v: float):\n        self.total += v\n        self.n += 1\n    def mean(self) -> float:\n        return self.total / self.n if self.n else 0.0", "Computes mean", "m = Meter(); m.add(2); m.add(6)\nassert m.mean() == 4.0", "Empty gives 0.0", "assert Meter().mean() == 0.0"),
      makePractice("oop2", "Dataclass Point Norm", "Easy", "Create `@dataclass class Vec2` with `x: float, y: float` and `norm2()` returning `x*x + y*y`.", "Decorate with @dataclass.", "from dataclasses import dataclass\n# TODO", "from dataclasses import dataclass\n@dataclass\nclass Vec2:\n    x: float\n    y: float\n    def norm2(self) -> float:\n        return self.x * self.x + self.y * self.y", "3-4-5 norm2=25", "assert Vec2(3.0, 4.0).norm2() == 25.0", "Zero norm2", "assert Vec2(0.0, 0.0).norm2() == 0.0"),
      makePractice("oop3", "Callable Scaler", "Medium", "Build `Scaler(factor)` implementing `__call__(x)` -> `x * factor`.", "Define `__call__`.", "class Scaler:\n    pass", "class Scaler:\n    def __init__(self, factor: float):\n        self.factor = factor\n    def __call__(self, x: float) -> float:\n        return x * self.factor", "Scales input", "s = Scaler(2.5)\nassert s(4.0) == 10.0", "Zero scale", "assert Scaler(0.0)(9.0) == 0.0"),
      makePractice("oop4", "Counter Reset", "Medium", "Add `reset()` to `StepCounter` starting at 0 with `inc()` returning new value.", "Keep `self.val = 0`.", "class StepCounter:\n    pass", "class StepCounter:\n    def __init__(self):\n        self.val = 0\n    def inc(self) -> int:\n        self.val += 1\n        return self.val\n    def reset(self):\n        self.val = 0", "Increments & resets", "c = StepCounter(); assert c.inc() == 1; c.reset(); assert c.inc() == 1", "Multiple inc", "c = StepCounter(); c.inc(); assert c.inc() == 2"),
      makePractice("oop5", "Vector Addition __add__", "Hard", "Implement `Vec(x, y)` supporting `v1 + v2` via `__add__` and equality via `@dataclass`.", "Return `Vec(self.x + other.x, self.y + other.y)`.", "from dataclasses import dataclass\n# TODO", "from dataclasses import dataclass\n@dataclass\nclass Vec:\n    x: float\n    y: float\n    def __add__(self, other):\n        return Vec(self.x + other.x, self.y + other.y)", "Adds vectors", "assert Vec(1, 2) + Vec(3, 4) == Vec(4, 6)", "Negative add", "assert Vec(-1, 5) + Vec(1, -5) == Vec(0, 0)"),
    ],
    commonMistakes: ["Forgetting `self` as the first parameter of instance methods.", "Sharing mutable class attributes across instances."],
    quiz: [{ id: "q1", question: "Which dunder makes an instance callable as `obj(x)`?", options: ["__init__", "__call__", "__repr__", "__iter__"], correctIndex: 1, explanation: "`__call__` is invoked on function-call syntax." }],
    cheatSheet: ["@dataclass(frozen=True)", "def __call__(self, x):", "field(default_factory=list)"],
    interviewQuestions: [{ question: "When should you prefer composition over inheritance?", answer: "When a class 'has-a' dependency (e.g., Trainer has a Optimizer) rather than 'is-a' subtype, avoiding fragile base classes." }],
    nextConceptSlug: "python-generators-iterators",
    nextConceptTitle: "Iterators, Generators & Streaming",
    sources: [{ title: "Python Dataclasses Docs", url: "https://docs.python.org/3/library/dataclasses.html", license: "PSF License" }],
  }),

  buildConcept({
    slug: "python-generators-iterators",
    track: "intermediate-python-dsa",
    moduleTag: "Track 02 · Intermediate Python & DSA",
    title: "Iterators, Generators & Streaming",
    subtitle: "Lazy `yield` pipelines for streaming datasets without blowing up RAM.",
    prerequisites: ["python-oop-dataclasses"],
    intuition: "Instead of loading a 50 GB file into a list at once, a generator produces one batch at a time on demand and pauses between yields.",
    realExample: "PyTorch/TF DataLoaders stream mini-batches lazily from disk using generator/iterator protocols so RAM stays O(batch_size).",
    formalIdea: "Generators implement `__iter__` and `__next__` with `O(1)` auxiliary memory via `yield` suspension frames.",
    mathLatex: [String.raw`\text{RAM}_{\text{list}} = O(N), \quad \text{RAM}_{\text{generator}} = O(\text{batch\_size})`],
    diagramTitle: "Lazy Yield Pipeline",
    diagramCaption: "Items flow one-by-one from source -> transform -> sink without materializing intermediate lists.",
    diagramFormula: "disk_stream() --yield--> normalize() --yield--> batch(32)",
    pseudocode: [
      "function chunk_stream(xs, size):",
      "  for i in range(0, len(xs), size):",
      "    yield xs[i : i + size]",
    ],
    animTitle: "Lazy Mini-Batch Generator",
    params: [{ key: "bs", label: "Batch size", min: 1, max: 4, step: 1, defaultValue: 2 }],
    computeTrace: (p) => {
      const bs = Math.round(p.bs ?? 2);
      const data = [10, 20, 30, 40, 50];
      const steps = [];
      for (let i = 0; i < data.length; i += bs) {
        steps.push({
          stepIndex: steps.length,
          activeLine: 3,
          activeNodeId: "step",
          variables: { idx: i, batch: JSON.stringify(data.slice(i, i + bs)), ram_items: bs },
          explanation: `Yield batch [${data.slice(i, i + bs).join(", ")}] lazily.`,
          visualState: {},
        });
      }
      return steps;
    },
    footerNote: "Generators can only be iterated once unless re-created",
    scratchTitle: "Batch Generator with yield",
    scratchCode: `def batch_iter(xs, size: int):
    for i in range(0, len(xs), size):
        yield xs[i : i + size]

for b in batch_iter(list(range(7)), 3):
    print("Yielded batch:", b)`,
    libraryTitle: "itertools.islice",
    libraryCode: `from itertools import islice
squares = (x * x for x in range(1_000_000))
print("First 5 lazy squares:", list(islice(squares, 5)))`,
    appliedQuestions: [
      { id: "aq1", title: "O(1) Memory Sum", domain: "Streaming", statement: "Sum squares up to 10M without building a list.", steps: ["Use generator expression `sum(x*x for x in range(10_000_000))`."], answer: "Uses O(1) memory." },
      { id: "aq2", title: "Exhaustion Bug", domain: "Debugging", statement: "Why is `list(g)` empty on a second pass?", steps: ["Generators are single-pass iterators once exhausted."], answer: "Recreate the generator for a second pass." },
      { id: "aq3", title: "Sliding Window Stream", domain: "Time Series", statement: "Yield overlapping pairs `(xs[i], xs[i+1])` lazily.", steps: ["Loop `range(len(xs) - 1)` and `yield (xs[i], xs[i+1])`."], answer: "Streams transitions without extra copy." },
    ],
    practice: [
      makePractice("gen1", "Even Number Generator", "Easy", "Write generator `gen_evens(n)` yielding even numbers `0, 2, ... <= n`.", "Use `yield i` inside `range(0, n + 1, 2)`.", "def gen_evens(n: int):\n    pass", "def gen_evens(n: int):\n    for i in range(0, n + 1, 2):\n        yield i", "Yields 0,2,4,6", "assert list(gen_evens(6)) == [0, 2, 4, 6]", "n=1 yields [0]", "assert list(gen_evens(1)) == [0]"),
      makePractice("gen2", "Batch Chunker", "Easy", "Write generator `chunks(xs, size)` yielding slices of length `size`.", "Step `range(0, len(xs), size)`.", "def chunks(xs, size: int):\n    pass", "def chunks(xs, size: int):\n    for i in range(0, len(xs), size):\n        yield xs[i : i + size]", "Chunks list of 5 by 2", "assert list(chunks([1,2,3,4,5], 2)) == [[1,2],[3,4],[5]]", "Empty list", "assert list(chunks([], 3)) == []"),
      makePractice("gen3", "Fibonacci Stream", "Medium", "Write infinite generator `fib()` yielding 0, 1, 1, 2, 3, ...", "Keep `a, b = 0, 1; while True: yield a; a, b = b, a + b`.", "def fib():\n    pass", "def fib():\n    a, b = 0, 1\n    while True:\n        yield a\n        a, b = b, a + b", "First 6 fibs", "from itertools import islice\nassert list(islice(fib(), 6)) == [0,1,1,2,3,5]", "8th fib is 13", "from itertools import islice\nassert list(islice(fib(), 8))[-1] == 13"),
      makePractice("gen4", "Running Mean Stream", "Medium", "Write generator `running_mean(xs)` yielding cumulative float average after each item.", "Track `s` and `k`.", "def running_mean(xs):\n    pass", "def running_mean(xs):\n    s = 0.0\n    for k, x in enumerate(xs, start=1):\n        s += x\n        yield s / k", "Running averages", "assert list(running_mean([2, 4, 6])) == [2.0, 3.0, 4.0]", "Single item", "assert list(running_mean([5])) == [5.0]"),
      makePractice("gen5", "Windowed Sequence Generator", "Hard", "Yield tuples of length `k` sliding by 1 over `xs`.", "Loop `range(len(xs) - k + 1)` and `yield tuple(xs[i:i+k])`.", "def sliding_windows(xs, k: int):\n    pass", "def sliding_windows(xs, k: int):\n    if k <= 0 or k > len(xs):\n        return\n    for i in range(len(xs) - k + 1):\n        yield tuple(xs[i : i + k])", "Windows of 3", "assert list(sliding_windows([1,2,3,4], 3)) == [(1,2,3),(2,3,4)]", "k > len returns empty", "assert list(sliding_windows([1,2], 5)) == []"),
    ],
    commonMistakes: ["Trying to index a generator (`g[0]`) or call `len(g)`.", "Reusing an already-exhausted generator."],
    quiz: [{ id: "q1", question: "What memory complexity does `(x*x for x in range(10**9))` have?", options: ["O(N)", "O(1)", "O(N log N)", "O(N^2)"], correctIndex: 1, explanation: "Generator expressions yield lazily in O(1) memory." }],
    cheatSheet: ["yield suspends state between next() calls", "itertools.islice(gen, k) takes first k", "Generator expr: (f(x) for x in xs)"],
    interviewQuestions: [{ question: "Difference between `return` and `yield`?", answer: "`return` terminates the function and discards local state; `yield` pauses execution, emits a value, and resumes on the next `next()` call." }],
    nextConceptSlug: "dsa-big-o-two-pointers",
    nextConceptTitle: "Big-O Complexity & Two Pointers",
    sources: [{ title: "Python Generators Docs", url: "https://docs.python.org/3/howto/functional.html#generators", license: "PSF License" }],
  }),

  buildConcept({
    slug: "dsa-big-o-two-pointers",
    track: "intermediate-python-dsa",
    moduleTag: "Track 02 · Intermediate Python & DSA",
    title: "Big-O Complexity & Two Pointers",
    subtitle: "Asymptotic scaling and O(n) sliding-window / two-pointer array scans.",
    prerequisites: ["python-collections"],
    intuition: "Nested loops cost O(n²)—fine for n=100, fatal for n=1,000,000. Two pointers slide across sorted arrays or time windows in a single O(n) pass.",
    realExample: "Computing a rolling 20-day moving average over 10 years of stock prices takes O(n) with a sliding window instead of O(n·k) re-summing every window.",
    formalIdea: "Big-O bounds worst-case step growth f(n) <= c·g(n). Two-pointer and sliding-window invariants maintain monotonicity so each pointer advances at most n times.",
    mathLatex: [String.raw`S_i = S_{i-1} + x_i - x_{i-k} \implies O(n) \text{ total}`],
    diagramTitle: "Sliding Window Invariant",
    diagramCaption: "Add entering right element, subtract leaving left element in O(1) per step.",
    diagramFormula: "[ l ---- window k ---- r ] -> shift right: +x[r+1] - x[l]",
    pseudocode: [
      "function max_window_sum(xs, k):",
      "  cur = sum(xs[:k]); best = cur",
      "  for r in range(k, len(xs)):",
      "    cur += xs[r] - xs[r - k]",
      "    best = max(best, cur)",
      "  return best",
    ],
    animTitle: "O(n) Sliding Window Trace",
    params: [{ key: "k", label: "Window k", min: 2, max: 4, step: 1, defaultValue: 3 }],
    computeTrace: (p) => {
      const k = Math.round(p.k ?? 3);
      const xs = [2, 5, 1, 8, 2, 9];
      let cur = xs.slice(0, k).reduce((a, b) => a + b, 0);
      let best = cur;
      const steps = [{ stepIndex: 0, activeLine: 2, activeNodeId: "start", variables: { k, r: k - 1, cur, best }, explanation: `Initial window sum = ${cur}.`, visualState: {} }];
      for (let r = k; r < xs.length; r++) {
        cur += xs[r] - xs[r - k];
        best = Math.max(best, cur);
        steps.push({ stepIndex: steps.length, activeLine: 4, activeNodeId: "step", variables: { k, r, cur, best }, explanation: `Slide to r=${r}: +${xs[r]} -${xs[r - k]} -> cur=${cur}, best=${best}.`, visualState: {} });
      }
      return steps;
    },
    footerNote: "Each element enters and leaves the window once -> O(n)",
    scratchTitle: "O(n) Sliding Window",
    scratchCode: `xs = [2, 5, 1, 8, 2, 9, 1]
k = 3
cur = sum(xs[:k])
best = cur
for r in range(k, len(xs)):
    cur += xs[r] - xs[r - k]
    best = max(best, cur)
print("Max window sum:", best)`,
    libraryTitle: "bisect Binary Search (O(log n))",
    libraryCode: `import bisect
sorted_vals = [10, 20, 35, 50, 80]
idx = bisect.bisect_left(sorted_vals, 35)
print("Index of 35:", idx)`,
    appliedQuestions: [
      { id: "aq1", title: "Rolling Average", domain: "Quant / Signals", statement: "Update 20-day SMA in O(1) when day 21 arrives.", steps: ["`sma += (p_new - p_old) / 20`."], answer: "O(1) per bar, O(n) total." },
      { id: "aq2", title: "Sorted Pair Sum", domain: "Algorithms", statement: "Find two numbers summing to target in sorted array.", steps: ["Start l=0, r=n-1; move l++ if sum < target else r--."], answer: "O(n) time, O(1) space." },
      { id: "aq3", title: "In-Place Dedupe", domain: "Data Cleaning", statement: "Remove duplicates from sorted array in O(1) extra space.", steps: ["Keep write pointer `w`, overwrite when `xs[r] != xs[w]`."], answer: "O(n) time, O(1) space." },
    ],
    practice: [
      makePractice("tp1", "Max Window Sum", "Easy", "Return maximum sum of any contiguous subarray of length `k`.", "Use sliding window `cur += xs[r] - xs[r - k]`.", "def max_subarray_k(xs, k: int) -> int:\n    pass", "def max_subarray_k(xs, k: int) -> int:\n    cur = sum(xs[:k])\n    best = cur\n    for r in range(k, len(xs)):\n        cur += xs[r] - xs[r - k]\n        if cur > best:\n            best = cur\n    return best", "Max of length 3", "assert max_subarray_k([2,5,1,8,2,9], 3) == 19", "k=1", "assert max_subarray_k([4,9,2], 1) == 9"),
      makePractice("tp2", "Sorted Two Sum", "Easy", "Given sorted `xs`, return `(i, j)` with `xs[i] + xs[j] == target` or `None`.", "Converge pointers `l=0, r=len(xs)-1`.", "def two_sum_sorted(xs, target: int):\n    pass", "def two_sum_sorted(xs, target: int):\n    l, r = 0, len(xs) - 1\n    while l < r:\n        s = xs[l] + xs[r]\n        if s == target: return (l, r)\n        if s < target: l += 1\n        else: r -= 1\n    return None", "Finds (1,3)", "assert two_sum_sorted([1,2,4,7,11], 9) == (1, 3)", "None if missing", "assert two_sum_sorted([1,2,3], 10) is None"),
      makePractice("tp3", "Palindrome Check", "Medium", "Ignore non-alphanumerics and case; return True if `s` is a palindrome using two pointers.", "Filter or skip non-`isalnum()` characters.", "def is_pal(s: str) -> bool:\n    pass", "def is_pal(s: str) -> bool:\n    l, r = 0, len(s) - 1\n    while l < r:\n        while l < r and not s[l].isalnum(): l += 1\n        while l < r and not s[r].isalnum(): r -= 1\n        if s[l].lower() != s[r].lower(): return False\n        l += 1; r -= 1\n    return True", "Racecar passes", "assert is_pal('A man, a plan, a canal: Panama') is True", "Non-pal fails", "assert is_pal('mlops') is False"),
      makePractice("tp4", "Longest Substring Without Repeats", "Medium", "Return length of longest substring of `s` with all unique characters.", "Use dict `last_seen[ch]` + left pointer `l`.", "def longest_unique(s: str) -> int:\n    pass", "def longest_unique(s: str) -> int:\n    seen = {}\n    l = best = 0\n    for r, ch in enumerate(s):\n        if ch in seen and seen[ch] >= l:\n            l = seen[ch] + 1\n        seen[ch] = r\n        best = max(best, r - l + 1)\n    return best", "abcabcbb -> 3", "assert longest_unique('abcabcbb') == 3", "Empty -> 0", "assert longest_unique('') == 0"),
      makePractice("tp5", "Container With Most Water", "Hard", "Given heights `h`, return max `min(h[l], h[r]) * (r - l)`.", "Move the pointer at the shorter wall inward.", "def max_water(h) -> int:\n    pass", "def max_water(h) -> int:\n    l, r = 0, len(h) - 1\n    best = 0\n    while l < r:\n        best = max(best, min(h[l], h[r]) * (r - l))\n        if h[l] < h[r]: l += 1\n        else: r -= 1\n    return best", "Classic example -> 49", "assert max_water([1,8,6,2,5,4,8,3,7]) == 49", "Two bars", "assert max_water([5,5]) == 5"),
    ],
    commonMistakes: ["Moving both pointers at once in Two Sum.", "Forgetting `seen[ch] >= l` when shrinking sliding window."],
    quiz: [{ id: "q1", question: "What is the time complexity of two-pointer scan on sorted array?", options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"], correctIndex: 2, explanation: "Each pointer traverses at most n elements." }],
    cheatSheet: ["O(1) < O(log n) < O(n) < O(n log n) < O(n^2)", "Sliding window: add right, shrink left", "Sorted array -> Two pointers or Binary Search"],
    interviewQuestions: [{ question: "Why does moving the shorter wall in Container With Most Water never miss the optimum?", answer: "Moving the taller wall cannot increase min(h[l], h[r]) while width shrinks, so area can only decrease." }],
    nextConceptSlug: "dsa-trees-graphs",
    nextConceptTitle: "Trees, Tries & Graph Traversal",
    sources: [{ title: "Python TimeComplexity Wiki", url: "https://wiki.python.org/moin/TimeComplexity", license: "PSF Wiki" }],
  }),

  buildConcept({
    slug: "dsa-trees-graphs",
    track: "intermediate-python-dsa",
    moduleTag: "Track 02 · Intermediate Python & DSA",
    title: "Trees, Tries & Graph Traversal",
    subtitle: "BFS, DFS, and Kahn's topological sort for dependency DAGs and computation graphs.",
    prerequisites: ["dsa-big-o-two-pointers"],
    intuition: "Neural networks, compiler IRs, and curriculum prerequisites are all Directed Acyclic Graphs (DAGs). BFS explores layer-by-layer; DFS dives deep; topological sort orders dependencies.",
    realExample: "PyTorch autograd walks the computation graph in reverse topological order during `.backward()` so every node's downstream gradients are ready before it executes.",
    formalIdea: "Given graph G=(V,E), BFS uses a FIFO queue (`collections.deque`) in O(V+E), DFS uses recursion/stack in O(V+E), and topological sort orders vertices u -> v with u before v iff G is a DAG.",
    mathLatex: [String.raw`\text{BFS / DFS / TopoSort}: \quad O(|V| + |E|)`],
    diagramTitle: "BFS Queue vs DFS Stack",
    diagramCaption: "BFS finds shortest unweighted path; Topological Sort resolves DAG prerequisite order.",
    diagramFormula: "Queue (deque.popleft) -> Level-order BFS  |  In-degree == 0 -> Kahn's TopoSort",
    pseudocode: [
      "function bfs(adj, start):",
      "  q = deque([start]); seen = {start}; order = []",
      "  while q:",
      "    u = q.popleft(); order.append(u)",
      "    for v in adj[u]: if v not in seen: seen.add(v); q.append(v)",
    ],
    animTitle: "BFS Graph Traversal",
    params: [{ key: "start", label: "Start Node", min: 0, max: 2, step: 1, defaultValue: 0 }],
    computeTrace: () => {
      const steps: import("../../lib/concepts/types.ts").AlgorithmTraceStep[] = [
        { stepIndex: 0, activeLine: 2, activeNodeId: "start", variables: { q: "[0]", visited: "{0}" }, explanation: "Seed queue with node 0.", visualState: {} },
        { stepIndex: 1, activeLine: 4, activeNodeId: "step", variables: { u: 0, q: "[1, 2]", visited: "{0,1,2}" }, explanation: "Pop 0, enqueue neighbors 1 and 2.", visualState: {} },
        { stepIndex: 2, activeLine: 5, activeNodeId: "end", variables: { order: "[0, 1, 2, 3]" }, explanation: "Finish level-order traversal.", visualState: {} },
      ];
      return steps;
    },
    footerNote: "Always use collections.deque for O(1) popleft(), never list.pop(0)",
    scratchTitle: "BFS + Kahn's TopoSort",
    scratchCode: `from collections import deque

adj = {0: [1, 2], 1: [3], 2: [3], 3: []}
q = deque([0])
seen = {0}
order = []
while q:
    u = q.popleft()
    order.append(u)
    for v in adj[u]:
        if v not in seen:
            seen.add(v)
            q.append(v)
print("BFS order:", order)`,
    libraryTitle: "graphlib.TopologicalSorter (Python Stdlib)",
    libraryCode: `from graphlib import TopologicalSorter
dag = {"train": {"features", "model"}, "features": {"raw"}, "model": {"features"}, "raw": set()}
print("Execution order:", list(TopologicalSorter(dag).static_order()))`,
    appliedQuestions: [
      { id: "aq1", title: "Autograd Execution Order", domain: "Deep Learning", statement: "Order nodes before running backward pass.", steps: ["Topologically sort forward graph, then traverse in reverse."], answer: "Reverse topological order." },
      { id: "aq2", title: "Prefix Autocomplete", domain: "NLP / Search", statement: "Suggest all stored tokens starting with `'grad'`.", steps: ["Store words in a Trie; walk `'g'->'r'->'a'->'d'` in O(len(prefix))."], answer: "Trie prefix lookup." },
      { id: "aq3", title: "Cycle Detection in Configs", domain: "MLOps", statement: "Detect circular task dependencies.", steps: ["If Kahn's TopoSort emits fewer than |V| nodes, a cycle exists."], answer: "len(order) < |V| implies cycle." },
    ],
    practice: [
      makePractice("tg1", "BFS Shortest Distance", "Easy", "Return shortest edge distance from `start` to `target` in unweighted `adj` dict, or `-1`.", "Store `(node, dist)` in `deque`.", "from collections import deque\ndef shortest_dist(adj, start, target) -> int:\n    pass", "from collections import deque\ndef shortest_dist(adj, start, target) -> int:\n    q = deque([(start, 0)])\n    seen = {start}\n    while q:\n        u, d = q.popleft()\n        if u == target: return d\n        for v in adj.get(u, []):\n            if v not in seen:\n                seen.add(v)\n                q.append((v, d + 1))\n    return -1", "Distance 0->3 is 2", "assert shortest_dist({0:[1,2],1:[3],2:[],3:[]}, 0, 3) == 2", "Unreachable -> -1", "assert shortest_dist({0:[1],1:[],2:[]}, 0, 2) == -1"),
      makePractice("tg2", "DFS Reachable Count", "Easy", "Return count of nodes reachable from `start` via DFS.", "Use stack or recursion + `seen` set.", "def reachable_count(adj, start) -> int:\n    pass", "def reachable_count(adj, start) -> int:\n    seen = set()\n    stack = [start]\n    while stack:\n        u = stack.pop()\n        if u in seen: continue\n        seen.add(u)\n        stack.extend(adj.get(u, []))\n    return len(seen)", "Reaches 3 nodes", "assert reachable_count({0:[1],1:[2],2:[],3:[]}, 0) == 3", "Isolated node", "assert reachable_count({5:[]}, 5) == 1"),
      makePractice("tg3", "Tree Max Depth", "Medium", "Given dict `tree = {node: (left, right)}` (children or None), return max depth from `root`.", "Recurse `1 + max(depth(l), depth(r))`.", "def max_depth(tree, root) -> int:\n    pass", "def max_depth(tree, root) -> int:\n    if root is None: return 0\n    l, r = tree.get(root, (None, None))\n    return 1 + max(max_depth(tree, l), max_depth(tree, r))", "Depth 3", "assert max_depth({1:(2,3),2:(4,None),3:(None,None),4:(None,None)}, 1) == 3", "Empty root", "assert max_depth({}, None) == 0"),
      makePractice("tg4", "Topological Sort (Kahn's)", "Medium", "Return valid topological order for DAG `adj` over nodes `0..n-1`, or `[]` if cycle.", "Track `indeg`, pop zero-indegree from `deque`.", "from collections import deque\ndef topo_sort(n: int, adj):\n    pass", "from collections import deque\ndef topo_sort(n: int, adj):\n    indeg = [0] * n\n    for u in range(n):\n        for v in adj.get(u, []): indeg[v] += 1\n    q = deque(i for i in range(n) if indeg[i] == 0)\n    out = []\n    while q:\n        u = q.popleft(); out.append(u)\n        for v in adj.get(u, []):\n            indeg[v] -= 1\n            if indeg[v] == 0: q.append(v)\n    return out if len(out) == n else []", "Valid order", "res = topo_sort(3, {0:[1],1:[2],2:[]}); assert res == [0,1,2]", "Cycle returns []", "assert topo_sort(2, {0:[1],1:[0]}) == []"),
      makePractice("tg5", "Trie Prefix Search", "Hard", "Build `Trie` with `insert(word)` and `starts_with(prefix) -> bool`.", "Nest dicts per character.", "class Trie:\n    pass", "class Trie:\n    def __init__(self):\n        self.root = {}\n    def insert(self, word: str):\n        cur = self.root\n        for ch in word:\n            cur = cur.setdefault(ch, {})\n        cur['#'] = True\n    def starts_with(self, prefix: str) -> bool:\n        cur = self.root\n        for ch in prefix:\n            if ch not in cur: return False\n            cur = cur[ch]\n        return True", "Prefix matches", "t = Trie(); t.insert('gradient'); assert t.starts_with('grad')", "Missing prefix", "t = Trie(); t.insert('adam'); assert not t.starts_with('sgd')"),
    ],
    commonMistakes: ["Using `list.pop(0)` (O(n)) instead of `deque.popleft()` (O(1)).", "Forgetting `seen` set in cyclic graphs causing infinite loops."],
    quiz: [{ id: "q1", question: "Which data structure powers BFS?", options: ["LIFO Stack", "FIFO Queue (deque)", "Min-Heap", "Trie"], correctIndex: 1, explanation: "BFS explores level by level using a FIFO queue." }],
    cheatSheet: ["deque.popleft() for BFS", "TopoSort fails iff cycle exists", "Trie lookup is O(len(prefix))"],
    interviewQuestions: [{ question: "Why does BFS guarantee shortest path in unweighted graphs?", answer: "It explores all distance-d nodes before any distance-(d+1) node." }],
    nextConceptSlug: "dsa-dynamic-programming",
    nextConceptTitle: "Dynamic Programming & Heaps",
    sources: [{ title: "Python graphlib & collections", url: "https://docs.python.org/3/library/graphlib.html", license: "PSF License" }],
  }),

  buildConcept({
    slug: "dsa-dynamic-programming",
    track: "intermediate-python-dsa",
    moduleTag: "Track 02 · Intermediate Python & DSA",
    title: "Dynamic Programming & Heaps",
    subtitle: "Optimal substructure, memoization vs tabulation, and O(log n) `heapq` top-K selection.",
    prerequisites: ["dsa-trees-graphs"],
    intuition: "DP turns exponential recursion into polynomial time by caching overlapping subproblems; heaps maintain the top-K largest/smallest items dynamically in O(log k).",
    realExample: "Beam search in LLM decoding keeps the top-K highest-probability sequences at every token step using a min-heap, and edit distance / Viterbi alignment use 2D DP tables.",
    formalIdea: "DP applies whenever a problem has optimal substructure and overlapping subproblems; `heapq` maintains a binary min-heap with O(log n) push/pop.",
    mathLatex: [String.raw`dp[i] = \max(dp[i-1], \, dp[i-2] + v_i)`],
    diagramTitle: "Top-Down Memoization vs Bottom-Up DP",
    diagramCaption: "Store subproblem answers once instead of recomputing them exponentially.",
    diagramFormula: "dp[0..n] bottom-up table  |  heapq.nlargest(k, stream) in O(N log k)",
    pseudocode: [
      "function max_non_adjacent(nums):",
      "  prev2 = 0; prev1 = 0",
      "  for x in nums:",
      "    cur = max(prev1, prev2 + x)",
      "    prev2, prev1 = prev1, cur",
      "  return prev1",
    ],
    animTitle: "1D DP State Transition",
    params: [{ key: "n", label: "Array prefix", min: 2, max: 5, step: 1, defaultValue: 4 }],
    computeTrace: (p) => {
      const nums = [3, 2, 7, 10, 4].slice(0, Math.round(p.n ?? 4));
      let p2 = 0, p1 = 0;
      return nums.map((x, idx) => {
        const cur = Math.max(p1, p2 + x);
        p2 = p1; p1 = cur;
        return { stepIndex: idx, activeLine: 4, activeNodeId: "step", variables: { idx, x, prev2: p2, best: p1 }, explanation: `Take/skip ${x} -> best=${p1}.`, visualState: {} };
      });
    },
    footerNote: "Rolling 2 variables reduces DP space from O(n) to O(1)",
    scratchTitle: "Bottom-Up DP (0/1 Knapsack)",
    scratchCode: `weights = [1, 3, 4]; values = [15, 20, 30]; cap = 4
dp = [0] * (cap + 1)
for w, v in zip(weights, values):
    for c in range(cap, w - 1, -1):
        dp[c] = max(dp[c], dp[c - w] + v)
print("Max knapsack value:", dp[cap])`,
    libraryTitle: "heapq Top-K & functools.lru_cache",
    libraryCode: `import heapq
from functools import lru_cache

scores = [0.12, 0.94, 0.45, 0.88, 0.71]
print("Top 3 scores:", heapq.nlargest(3, scores))

@lru_cache(maxsize=None)
def ways(n): return 1 if n <= 1 else ways(n - 1) + ways(n - 2)
print("Climb stairs(10):", ways(10))`,
    appliedQuestions: [
      { id: "aq1", title: "Top-K Beam Search", domain: "LLM Decoding", statement: "Keep top 5 beams out of 50,000 vocab logits.", steps: ["Use a size-5 min-heap in O(V log 5) instead of O(V log V) full sort."], answer: "O(V log k) with heapq." },
      { id: "aq2", title: "Levenshtein Edit Distance", domain: "NLP Evaluation", statement: "Compare predicted transcript to ground truth.", steps: ["2D DP over insert/delete/replace cost."], answer: "O(m·n) DP." },
      { id: "aq3", title: "Maximum Drawdown in O(n)", domain: "Quant", statement: "Find worst peak-to-trough drop in a price series.", steps: ["Track running `peak = max(peak, p)` and `max_dd = min(max_dd, p/peak - 1)`."], answer: "O(n) DP scan." },
    ],
    practice: [
      makePractice("dp1", "House Robber / Non-Adjacent Max", "Easy", "Return max sum of non-adjacent elements in `nums`.", "Use `prev2, prev1 = prev1, max(prev1, prev2 + x)`.", "def max_non_adj(nums) -> int:\n    pass", "def max_non_adj(nums) -> int:\n    p2 = p1 = 0\n    for x in nums:\n        p2, p1 = p1, max(p1, p2 + x)\n    return p1", "[3,2,7,10] -> 13", "assert max_non_adj([3,2,7,10]) == 13", "Empty -> 0", "assert max_non_adj([]) == 0"),
      makePractice("dp2", "Top-K Largest via Heap", "Easy", "Return sorted descending list of top `k` numbers from `xs` using `heapq`.", "Use `heapq.nlargest(k, xs)`.", "import heapq\ndef top_k(xs, k: int):\n    pass", "import heapq\ndef top_k(xs, k: int):\n    return heapq.nlargest(k, xs)", "Top 2", "assert top_k([4,1,9,7,2], 2) == [9, 7]", "k=0", "assert top_k([1,2], 0) == []"),
      makePractice("dp3", "Coin Change Min Coins", "Medium", "Return min coins from `coins` to make `amount`, or `-1` if impossible.", "DP array initialized to `amount + 1`.", "def coin_change(coins, amount: int) -> int:\n    pass", "def coin_change(coins, amount: int) -> int:\n    dp = [amount + 1] * (amount + 1)\n    dp[0] = 0\n    for a in range(1, amount + 1):\n        for c in coins:\n            if a >= c:\n                dp[a] = min(dp[a], dp[a - c] + 1)\n    return dp[amount] if dp[amount] <= amount else -1", "11 with [1,2,5] -> 3", "assert coin_change([1,2,5], 11) == 3", "Impossible -> -1", "assert coin_change([2], 3) == -1"),
      makePractice("dp4", "Kadane Max Subarray", "Medium", "Return maximum contiguous subarray sum of non-empty `nums`.", "Track `cur = max(x, cur + x)`.", "def max_subarray(nums) -> int:\n    pass", "def max_subarray(nums) -> int:\n    cur = best = nums[0]\n    for x in nums[1:]:\n        cur = max(x, cur + x)\n        best = max(best, cur)\n    return best", "Mixed signs -> 6", "assert max_subarray([-2,1,-3,4,-1,2,1,-5,4]) == 6", "All negative", "assert max_subarray([-5,-2,-9]) == -2"),
      makePractice("dp5", "Edit Distance (Levenshtein)", "Hard", "Return min edits (insert, delete, replace) to transform `a` into `b`.", "Standard 2D DP `(len(a)+1) x (len(b)+1)`.", "def edit_dist(a: str, b: str) -> int:\n    pass", "def edit_dist(a: str, b: str) -> int:\n    m, n = len(a), len(b)\n    dp = list(range(n + 1))\n    for i in range(1, m + 1):\n        prev, dp[0] = dp[0], i\n        for j in range(1, n + 1):\n            cur = dp[j]\n            if a[i-1] == b[j-1]: dp[j] = prev\n            else: dp[j] = 1 + min(prev, dp[j], dp[j-1])\n            prev = cur\n    return dp[n]", "kitten->sitting == 3", "assert edit_dist('kitten', 'sitting') == 3", "Identical -> 0", "assert edit_dist('abc', 'abc') == 0"),
    ],
    commonMistakes: ["Iterating knapsack capacity forward instead of backward in 1D DP.", "Forgetting `heapq` is a min-heap in Python (negate values for max-heap)."],
    quiz: [{ id: "q1", question: "What type of heap does Python's `heapq` implement?", options: ["Max-heap", "Min-heap", "Fibonacci heap", "Skip list"], correctIndex: 1, explanation: "`heapq[0]` is always the smallest element." }],
    cheatSheet: ["heapq.heappush / heappop: O(log n)", "@lru_cache memoizes pure recursion", "1D Knapsack loops capacity backward"],
    interviewQuestions: [{ question: "Memoization vs Tabulation?", answer: "Memoization is top-down recursion with caching (only computes reachable states); tabulation is bottom-up iteration (avoids recursion limit & stack overhead)." }],
    nextConceptSlug: "numpy-arrays-broadcasting",
    nextConceptTitle: "NumPy Arrays, Views & Broadcasting",
    sources: [{ title: "Python heapq Docs", url: "https://docs.python.org/3/library/heapq.html", license: "PSF License" }],
  }),
];
