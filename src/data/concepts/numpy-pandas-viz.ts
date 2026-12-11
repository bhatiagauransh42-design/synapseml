import { buildConcept, makePractice } from "./concept-factory.ts";
import type { ConceptDefinition } from "../../lib/concepts/types.ts";

export const NUMPY_PANDAS_VIZ_CONCEPTS: readonly ConceptDefinition[] = [
  buildConcept({
    slug: "numpy-arrays-broadcasting",
    track: "numpy-pandas-viz",
    moduleTag: "Track 03 · NumPy, Pandas & Viz",
    title: "NumPy Arrays, Views & Broadcasting",
    subtitle: "Contiguous C-order memory, zero-copy slicing views, and shape broadcasting rules.",
    prerequisites: ["python-collections"],
    intuition: "Python loops execute millions of dynamic type checks; NumPy packs numbers tightly in C arrays so vectorized math runs 50–100× faster, and broadcasting aligns smaller shapes automatically.",
    realExample: "Subtracting a per-feature mean vector `(D,)` from a batch matrix `(N, D)` uses `X - mean` directly without tiling `mean` N times in memory.",
    formalIdea: "Two dimensions are broadcast-compatible if they are equal or one of them is 1 (aligned right-to-left). Slicing creates a zero-copy view sharing the underlying buffer.",
    mathLatex: [String.raw`(N, D) - (D,) \longrightarrow (N, D)`],
    diagramTitle: "Right-Aligned Shape Broadcasting",
    diagramCaption: "Compare shapes from trailing dimension inward; dimensions of size 1 stretch virtually.",
    diagramFormula: "(64, 128) + (1, 128) -> (64, 128)  |  (64, 1) * (1, 128) -> (64, 128)",
    pseudocode: [
      "function standardize(X):",
      "  mu = X.mean(axis=0)",
      "  sd = X.std(axis=0)",
      "  return (X - mu) / sd  # broadcast (N,D) with (D,)",
    ],
    animTitle: "Broadcasting Shape Alignment",
    params: [{ key: "n", label: "Batch N", min: 2, max: 16, step: 2, defaultValue: 4 }],
    computeTrace: (p) => {
      const n = Math.round(p.n ?? 4);
      const steps: import("../../lib/concepts/types.ts").AlgorithmTraceStep[] = [
        { stepIndex: 0, activeLine: 2, activeNodeId: "start", variables: { X_shape: `(${n}, 3)`, mu_shape: "(3,)" }, explanation: "Compute column means along axis=0.", visualState: {} },
        { stepIndex: 1, activeLine: 4, activeNodeId: "end", variables: { aligned: `(1, 3) -> (${n}, 3)`, out_shape: `(${n}, 3)` }, explanation: "Broadcast (3,) across N rows cleanly.", visualState: {} },
      ];
      return steps;
    },
    footerNote: "Slicing `a[1:3]` is a view (mutates `a`); `a.copy()` allocates fresh memory",
    scratchTitle: "Standardize via Broadcasting",
    scratchCode: `import numpy as np
X = np.array([[1.0, 10.0], [2.0, 20.0], [3.0, 30.0]])
mu = X.mean(axis=0)
sd = X.std(axis=0)
Z = (X - mu) / sd
print("Column means:", Z.mean(axis=0))
print("Z:\\n", Z)`,
    libraryTitle: "Outer Diff Matrix via None Indexing",
    libraryCode: `import numpy as np
a = np.array([1.0, 4.0, 9.0])
pairwise_diff = a[:, None] - a[None, :]
print("Pairwise diffs (3x3):\\n", pairwise_diff)`,
    appliedQuestions: [
      { id: "aq1", title: "Pairwise Distance Matrix", domain: "KNN / K-Means", statement: "Compute `(N, 1) - (1, M)` difference matrix.", steps: ["Expand dims with `[:, None]` and `[None, :]`."], answer: "Produces `(N, M)` matrix in one C-loop." },
      { id: "aq2", title: "Axis Semantics", domain: "Preprocessing", statement: "Why does `axis=0` aggregate columns?", steps: ["`axis=0` collapses rows, leaving shape `(D,)`."], answer: "Mean per feature." },
      { id: "aq3", title: "View Mutation Bug", domain: "Debugging", statement: "Why did editing `sub = X[:2]` alter `X`?", steps: ["Basic slicing returns a view sharing memory."], answer: "Use `.copy()` when independent buffer is needed." },
    ],
    practice: [
      makePractice("npb1", "Z-Score Standardization", "Easy", "Standardize 2D NumPy array `X` column-wise (`(X - mean)/std`).", "Use `axis=0`.", "import numpy as np\ndef standardize(X: np.ndarray) -> np.ndarray:\n    pass", "import numpy as np\ndef standardize(X: np.ndarray) -> np.ndarray:\n    return (X - X.mean(axis=0)) / X.std(axis=0)", "Zero mean, unit std", "import numpy as np\nZ = standardize(np.array([[1.,2.],[3.,4.]]))\nassert np.allclose(Z.mean(axis=0), 0)", "Preserves shape", "import numpy as np\nassert standardize(np.arange(6.).reshape(3,2)).shape == (3,2)"),
      makePractice("npb2", "Outer Sum Matrix", "Easy", "Return `(len(a), len(b))` matrix where `M[i,j] = a[i] + b[j]` using broadcasting.", "Use `a[:, None] + b[None, :]`.", "import numpy as np\ndef outer_sum(a: np.ndarray, b: np.ndarray) -> np.ndarray:\n    pass", "import numpy as np\ndef outer_sum(a: np.ndarray, b: np.ndarray) -> np.ndarray:\n    return a[:, None] + b[None, :]", "2x3 outer sum", "import numpy as np\nM = outer_sum(np.array([1,2]), np.array([10,20,30]))\nassert M.shape == (2,3) and M[1,2] == 32", "1x1", "import numpy as np\nassert outer_sum(np.array([5]), np.array([7]))[0,0] == 12"),
      makePractice("npb3", "Boolean Mask Clipping", "Medium", "Replace all negative entries in a copy of `arr` with `0.0` (ReLU) without mutating input.", "Copy then `out[out < 0] = 0` or `np.maximum(0, arr)`.", "import numpy as np\ndef relu(arr: np.ndarray) -> np.ndarray:\n    pass", "import numpy as np\ndef relu(arr: np.ndarray) -> np.ndarray:\n    return np.maximum(0.0, arr)", "Clips negatives", "import numpy as np\na = np.array([-2., 0., 3.])\nassert np.allclose(relu(a), [0.,0.,3.]) and a[0] == -2.", "All negative", "import numpy as np\nassert np.all(relu(np.array([-1.,-5.])) == 0)"),
      makePractice("npb4", "Row-Wise Softmax", "Medium", "Implement numerically stable row-wise softmax for 2D `X`.", "Subtract `X.max(axis=1, keepdims=True)` first.", "import numpy as np\ndef softmax_rows(X: np.ndarray) -> np.ndarray:\n    pass", "import numpy as np\ndef softmax_rows(X: np.ndarray) -> np.ndarray:\n    e = np.exp(X - X.max(axis=1, keepdims=True))\n    return e / e.sum(axis=1, keepdims=True)", "Rows sum to 1", "import numpy as np\nS = softmax_rows(np.array([[1.,2.,3.],[1000.,1001.,1002.]]))\nassert np.allclose(S.sum(axis=1), 1.0)", "No NaN on large logits", "import numpy as np\nassert np.isfinite(softmax_rows(np.array([[1e4, 1e4]]))).all()"),
      makePractice("npb5", "Squared Euclidean Pairwise Distances", "Hard", "Given `A` `(N,D)` and `B` `(M,D)`, compute `(N,M)` squared Euclidean distance matrix without loops.", "Use `(A[:, None, :] - B[None, :, :])**2` summed over `axis=-1`.", "import numpy as np\ndef pairwise_sq_dist(A: np.ndarray, B: np.ndarray) -> np.ndarray:\n    pass", "import numpy as np\ndef pairwise_sq_dist(A: np.ndarray, B: np.ndarray) -> np.ndarray:\n    diff = A[:, None, :] - B[None, :, :]\n    return np.sum(diff * diff, axis=-1)", "Exact 3-4-5 dist^2=25", "import numpy as np\nD = pairwise_sq_dist(np.array([[0.,0.]]), np.array([[3.,4.]]))\nassert np.allclose(D, [[25.]])", "Shape (2,3)", "import numpy as np\nassert pairwise_sq_dist(np.zeros((2,4)), np.ones((3,4))).shape == (2,3)"),
    ],
    commonMistakes: ["Forgetting `keepdims=True` when dividing a 2D array by row sums.", "Mutating a NumPy slice thinking it was a copy."],
    quiz: [{ id: "q1", question: "What is the broadcast result of shapes `(5, 1)` and `(1, 4)`?", options: ["Error", "(5, 1)", "(5, 4)", "(1, 4)"], correctIndex: 2, explanation: "Size-1 axes expand to match `(5, 4)`." }],
    cheatSheet: ["axis=0 collapses rows; axis=1 collapses cols", "keepdims=True preserves rank for division", "np.maximum(0, x) is safe & non-mutating"],
    interviewQuestions: [{ question: "View vs Copy in NumPy?", answer: "A view shares the same underlying data buffer with different strides/offset (O(1)), while a copy allocates new memory." }],
    nextConceptSlug: "numpy-linear-algebra-ops",
    nextConceptTitle: "Vectorized Matrix Ops & Einstein Sum",
    sources: [{ title: "NumPy Broadcasting Docs", url: "https://numpy.org/doc/stable/user/basics.broadcasting.html", license: "BSD-3-Clause" }],
  }),

  buildConcept({
    slug: "numpy-linear-algebra-ops",
    track: "numpy-pandas-viz",
    moduleTag: "Track 03 · NumPy, Pandas & Viz",
    title: "Vectorized Matrix Ops & Einstein Sum",
    subtitle: "Batched `@` matmul, `np.einsum` index contractions, and numerically stable linear solvers.",
    prerequisites: ["numpy-arrays-broadcasting"],
    intuition: "`@` multiplies 2D matrices and batched 3D/4D tensors cleanly, while `np.einsum` lets you write any tensor contraction explicitly by naming its indices.",
    realExample: "Multi-head attention computes `Q @ K^T` across `(Batch, Heads, Seq, Dim)` in one line: `np.einsum('bhqd,bhkd->bhqk', Q, K)`.",
    formalIdea: "Matrix multiplication `C = A @ B` contracts inner dimension `k`: `C_{ij} = \\sum_k A_{ik} B_{kj}`. `np.linalg.solve(A, b)` solves linear systems via LU factorization without inverting `A`.",
    mathLatex: [String.raw`C_{ij} = \sum_k A_{ik} B_{kj}, \quad \text{Attention} = \text{einsum}(\text{'bhqd,bhkd->bhqk'}, Q, K)`],
    diagramTitle: "Einsum Index Contraction",
    diagramCaption: "Indices present in inputs but omitted in output are summed over.",
    diagramFormula: "einsum('ik,kj->ij', A, B)  ==  A @ B",
    pseudocode: [
      "function batched_bilinear(Q, K):",
      "  scores = einsum('bqd,bkd->bqk', Q, K)",
      "  return scores / sqrt(d)",
    ],
    animTitle: "Matrix Contraction Trace",
    params: [{ key: "d", label: "Head dim d", min: 2, max: 64, step: 2, defaultValue: 16 }],
    computeTrace: (p) => {
      const d = Math.round(p.d ?? 16);
      const steps: import("../../lib/concepts/types.ts").AlgorithmTraceStep[] = [
        { stepIndex: 0, activeLine: 1, activeNodeId: "start", variables: { Q: `(2,4,${d})`, K: `(2,4,${d})` }, explanation: "Align batch & head dims.", visualState: {} },
        { stepIndex: 1, activeLine: 2, activeNodeId: "end", variables: { scores: "(2,4,4)", scale: +(1 / Math.sqrt(d)).toFixed(4) }, explanation: "Contract over d and scale by 1/sqrt(d).", visualState: {} },
      ];
      return steps;
    },
    footerNote: "Prefer np.linalg.solve(A, b) over np.linalg.inv(A) @ b for stability",
    scratchTitle: "Matmul & Solve",
    scratchCode: `import numpy as np
A = np.array([[3.0, 1.0], [1.0, 2.0]])
b = np.array([9.0, 8.0])
x = np.linalg.solve(A, b)
print("Solved x:", x, "Check A@x:", A @ x)`,
    libraryTitle: "np.einsum Contractions",
    libraryCode: `import numpy as np
Q = np.ones((2, 4, 8))
K = np.ones((2, 4, 8))
scores = np.einsum("bqd,bkd->bqk", Q, K) / np.sqrt(8)
print("Attention score shape:", scores.shape, "val:", scores[0,0,0])`,
    appliedQuestions: [
      { id: "aq1", title: "Trace via Einsum", domain: "Linear Algebra", statement: "Compute matrix trace cleanly.", steps: ["`np.einsum('ii->', M)` sums diagonal elements."], answer: "O(n) diagonal sum." },
      { id: "aq2", title: "Avoid Matrix Inverse", domain: "Numerical Stability", statement: "Solve `Ax = b` cleanly.", steps: ["Use `np.linalg.solve(A, b)` instead of `inv(A) @ b`."], answer: "More accurate & faster." },
      { id: "aq3", title: "Batch Covariance", domain: "Quant", statement: "Compute `X^T X / N`.", steps: ["`(X.T @ X) / len(X)`."], answer: "(D, D) Gram matrix." },
    ],
    practice: [
      makePractice("la1", "Batched Dot Product", "Easy", "Given `(N, D)` arrays `A` and `B`, return `(N,)` dot products per row.", "Use `np.einsum('nd,nd->n', A, B)` or `(A*B).sum(axis=1)`.", "import numpy as np\ndef row_dots(A: np.ndarray, B: np.ndarray) -> np.ndarray:\n    pass", "import numpy as np\ndef row_dots(A: np.ndarray, B: np.ndarray) -> np.ndarray:\n    return np.einsum('nd,nd->n', A, B)", "Computes row dots", "import numpy as np\nassert np.allclose(row_dots(np.array([[1.,2.],[3.,4.]]), np.array([[5.,6.],[1.,0.]])), [17., 3.])", "Zero vector", "import numpy as np\nassert np.allclose(row_dots(np.zeros((2,3)), np.ones((2,3))), [0.,0.])"),
      makePractice("la2", "Linear System Solver", "Easy", "Solve `A x = b` cleanly using `np.linalg.solve`.", "Return `np.linalg.solve(A, b)`.", "import numpy as np\ndef solve_sys(A: np.ndarray, b: np.ndarray) -> np.ndarray:\n    pass", "import numpy as np\ndef solve_sys(A: np.ndarray, b: np.ndarray) -> np.ndarray:\n    return np.linalg.solve(A, b)", "Solves 2x2", "import numpy as np\nx = solve_sys(np.array([[3.,1.],[1.,2.]]), np.array([9.,8.]))\nassert np.allclose(x, [2., 3.])", "Identity system", "import numpy as np\nassert np.allclose(solve_sys(np.eye(3), np.array([1.,2.,3.])), [1.,2.,3.])"),
      makePractice("la3", "Cosine Similarity Matrix", "Medium", "Return `(N, M)` pairwise cosine similarity between rows of `A` and `B`.", "Normalize rows with `np.linalg.norm(..., axis=1, keepdims=True)` then `A_n @ B_n.T`.", "import numpy as np\ndef cosine_sim(A: np.ndarray, B: np.ndarray) -> np.ndarray:\n    pass", "import numpy as np\ndef cosine_sim(A: np.ndarray, B: np.ndarray) -> np.ndarray:\n    An = A / np.linalg.norm(A, axis=1, keepdims=True)\n    Bn = B / np.linalg.norm(B, axis=1, keepdims=True)\n    return An @ Bn.T", "Identical -> 1.0", "import numpy as np\nassert np.allclose(cosine_sim(np.array([[1.,0.]]), np.array([[5.,0.]])), [[1.]])", "Orthogonal -> 0.0", "import numpy as np\nassert np.allclose(cosine_sim(np.array([[1.,0.]]), np.array([[0.,2.]])), [[0.]])"),
      makePractice("la4", "Trace via Einsum", "Medium", "Return scalar trace of square matrix `M` using `np.einsum`.", "Use `float(np.einsum('ii->', M))`.", "import numpy as np\ndef mat_trace(M: np.ndarray) -> float:\n    pass", "import numpy as np\ndef mat_trace(M: np.ndarray) -> float:\n    return float(np.einsum('ii->', M))", "Identity trace=3", "import numpy as np\nassert mat_trace(np.eye(3)) == 3.0", "Custom matrix", "import numpy as np\nassert mat_trace(np.array([[2.,9.],[1.,5.]])) == 7.0"),
      makePractice("la5", "Scaled Dot-Product Attention Scores", "Hard", "Compute `softmax((Q @ K^T) / sqrt(d)) @ V` for 2D `(T, d)` arrays.", "Scale by `np.sqrt(Q.shape[-1])`, apply stable softmax, then `@ V`.", "import numpy as np\ndef attention(Q: np.ndarray, K: np.ndarray, V: np.ndarray) -> np.ndarray:\n    pass", "import numpy as np\ndef attention(Q: np.ndarray, K: np.ndarray, V: np.ndarray) -> np.ndarray:\n    d = Q.shape[-1]\n    logits = (Q @ K.T) / np.sqrt(d)\n    e = np.exp(logits - logits.max(axis=-1, keepdims=True))\n    w = e / e.sum(axis=-1, keepdims=True)\n    return w @ V", "Preserves (T, dv)", "import numpy as np\nQ = np.eye(2); K = np.eye(2); V = np.array([[1.,0.],[0.,1.]])\nassert attention(Q, K, V).shape == (2,2)", "Uniform weights on zeros", "import numpy as np\nassert np.allclose(attention(np.zeros((2,2)), np.zeros((2,2)), np.array([[2.,0.],[4.,0.]])), [[3.,0.],[3.,0.]])"),
    ],
    commonMistakes: ["Using `*` (elementwise) instead of `@` (matrix product).", "Calling `np.linalg.inv(A) @ b` instead of `np.linalg.solve(A, b)`."],
    quiz: [{ id: "q1", question: "What does `np.einsum('ij,jk->ik', A, B)` compute?", options: ["Elementwise product", "Matrix multiplication A @ B", "Outer product", "Dot product"], correctIndex: 1, explanation: "Summing over shared index `j` is standard matrix multiplication." }],
    cheatSheet: ["A @ B: matmul", "np.linalg.solve(A, b)", "np.einsum('bhqd,bhkd->bhqk', Q, K)"],
    interviewQuestions: [{ question: "Why avoid `np.linalg.inv(A) @ b`?", answer: "Computing an explicit inverse is ~2-3x slower and amplifies floating-point condition number errors compared to LU solve." }],
    nextConceptSlug: "pandas-dataframes-groupby",
    nextConceptTitle: "Pandas DataFrames, GroupBy & Joins",
    sources: [{ title: "NumPy einsum & linalg Docs", url: "https://numpy.org/doc/stable/reference/routines.linalg.html", license: "BSD-3-Clause" }],
  }),

  buildConcept({
    slug: "pandas-dataframes-groupby",
    track: "numpy-pandas-viz",
    moduleTag: "Track 03 · NumPy, Pandas & Viz",
    title: "Pandas DataFrames, GroupBy & Joins",
    subtitle: "Split-apply-combine aggregations, `.loc`/`.iloc`, missing value hygiene, and relational merges.",
    prerequisites: ["numpy-arrays-broadcasting", "python-files-exceptions"],
    intuition: "Pandas brings SQL-style tables to Python: filter rows cleanly, fill missing values without leaking future test statistics, and summarize categories via `groupby`.",
    realExample: "Grouping stock trades by ticker symbol to compute per-ticker average volume and VWAP, then merging with sector metadata.",
    formalIdea: "Split-apply-combine partitions rows by key `K`, applies aggregate/transform functions per group, and combines results; `merge` performs relational inner/left/outer joins.",
    mathLatex: [String.raw`\text{GroupMean}(k) = \frac{1}{|G_k|} \sum_{i \in G_k} x_i`],
    diagramTitle: "Split-Apply-Combine Pipeline",
    diagramCaption: "Group rows by key, aggregate within each bucket, and merge outputs.",
    diagramFormula: "df.groupby('ticker')['ret'].agg(['mean', 'std'])",
    pseudocode: [
      "function group_mean(rows, key_col, val_col):",
      "  buckets = defaultdict(list)",
      "  for r in rows: buckets[r[key_col]].append(r[val_col])",
      "  return {k: sum(v)/len(v) for k, v in buckets.items()}",
    ],
    animTitle: "Split-Apply-Combine Trace",
    params: [{ key: "groups", label: "Distinct keys", min: 2, max: 3, step: 1, defaultValue: 2 }],
    computeTrace: () => {
      const steps: import("../../lib/concepts/types.ts").AlgorithmTraceStep[] = [
        { stepIndex: 0, activeLine: 2, activeNodeId: "start", variables: { rows: 4, phase: "Split" }, explanation: "Partition rows by key.", visualState: {} },
        { stepIndex: 1, activeLine: 4, activeNodeId: "end", variables: { A_mean: 15.0, B_mean: 30.0 }, explanation: "Aggregate mean per group.", visualState: {} },
      ];
      return steps;
    },
    footerNote: "Always compute imputation medians on TRAIN split only to avoid leakage",
    scratchTitle: "Pure Python GroupBy (Dicts)",
    scratchCode: `from collections import defaultdict
rows = [{"cat": "A", "v": 10}, {"cat": "B", "v": 30}, {"cat": "A", "v": 20}]
groups = defaultdict(list)
for r in rows:
    groups[r["cat"]].append(r["v"])
means = {k: sum(vs) / len(vs) for k, vs in groups.items()}
print("Group means:", means)`,
    libraryTitle: "Pandas / Dict-Record Aggregation",
    libraryCode: `import numpy as np
# Fast grouped mean using NumPy unique inverse indices
cats = np.array(["A", "B", "A", "B"])
vals = np.array([10.0, 30.0, 20.0, 50.0])
keys, inv = np.unique(cats, return_inverse=True)
for idx, k in enumerate(keys):
    print(k, "mean =", vals[inv == idx].mean())`,
    appliedQuestions: [
      { id: "aq1", title: "Prevent Imputation Leakage", domain: "Tabular ML", statement: "Fill missing `age` values before model training.", steps: ["Fit median on `X_train` only; transform both train & test with train median."], answer: "Zero test leakage." },
      { id: "aq2", title: "Left Join vs Inner Join", domain: "Data Pipelines", statement: "Keep all user rows even if purchase history is missing.", steps: ["Use `how='left'` so unmatched users stay with NaN."], answer: "Left join preserves base rows." },
      { id: "aq3", title: "Group-Wise Normalization", domain: "Feature Eng", statement: "Z-score features within each sector.", steps: ["Subtract group mean and divide by group std."], answer: "Cross-sectional sector z-score." },
    ],
    practice: [
      makePractice("pd1", "Group Sum Aggregator", "Easy", "Given list of `(key, val)` pairs, return `{key: sum_of_vals}`.", "Accumulate into dict.", "def group_sum(pairs):\n    pass", "def group_sum(pairs):\n    out = {}\n    for k, v in pairs:\n        out[k] = out.get(k, 0) + v\n    return out", "Sums by key", "assert group_sum([('a',2),('b',5),('a',3)]) == {'a':5,'b':5}", "Empty", "assert group_sum([]) == {}"),
      makePractice("pd2", "Median Imputation (Train-Only)", "Easy", "Replace `None` in `vals` with the median of non-None values in `ref_vals`.", "Sort non-None `ref_vals` to compute median.", "def impute_median(vals, ref_vals):\n    pass", "def impute_median(vals, ref_vals):\n    clean = sorted(v for v in ref_vals if v is not None)\n    n = len(clean)\n    med = clean[n//2] if n % 2 == 1 else (clean[n//2 - 1] + clean[n//2]) / 2.0\n    return [med if v is None else v for v in vals]", "Imputes 20.0", "assert impute_median([10, None, 30], [10, 20, 30]) == [10, 20.0, 30]", "Even ref median", "assert impute_median([None], [10, 20]) == [15.0]"),
      makePractice("pd3", "Inner Join Records", "Medium", "Join `left` and `right` list-of-dicts on `key` (inner join).", "Index `right` by `key` first for O(n+m).", "def inner_join(left, right, key: str):\n    pass", "def inner_join(left, right, key: str):\n    rmap = {r[key]: r for r in right}\n    out = []\n    for l in left:\n        if l[key] in rmap:\n            out.append({**l, **rmap[l[key]]})\n    return out", "Joins matching IDs", "assert inner_join([{'id':1,'a':2},{'id':2,'a':3}], [{'id':1,'b':9}], 'id') == [{'id':1,'a':2,'b':9}]", "No matches", "assert inner_join([{'id':1}], [{'id':2}], 'id') == []"),
      makePractice("pd4", "Group-Wise Mean Demean", "Medium", "Subtract each item's group mean in `[(grp, val), ...]` returning transformed values in order.", "Two passes: compute group means, then subtract.", "def demean_by_group(rows):\n    pass", "def demean_by_group(rows):\n    sums, cnts = {}, {}\n    for g, v in rows:\n        sums[g] = sums.get(g, 0.0) + v\n        cnts[g] = cnts.get(g, 0) + 1\n    means = {g: sums[g] / cnts[g] for g in sums}\n    return [v - means[g] for g, v in rows]", "Demeans cleanly", "assert demean_by_group([('A',10),('A',20),('B',5)]) == [-5.0, 5.0, 0.0]", "Single row", "assert demean_by_group([('X',7)]) == [0.0]"),
      makePractice("pd5", "Pivot Summary Table", "Hard", "Given `rows = [(row_k, col_k, val), ...]`, return nested `{row_k: {col_k: sum}}`.", "Use `out.setdefault(r, {})`.", "def pivot_sum(rows):\n    pass", "def pivot_sum(rows):\n    out = {}\n    for r, c, v in rows:\n        row = out.setdefault(r, {})\n        row[c] = row.get(c, 0) + v\n    return out", "Aggregates 2D cells", "assert pivot_sum([('r1','c1',2),('r1','c1',3),('r2','c2',5)]) == {'r1':{'c1':5},'r2':{'c2':5}}", "Empty", "assert pivot_sum([]) == {}"),
    ],
    commonMistakes: ["Using chained indexing `df[mask]['col'] = x` instead of `.loc[mask, 'col'] = x`.", "Imputing missing values using the full dataset before train/test split."],
    quiz: [{ id: "q1", question: "Why should `.fillna(median)` be fit only on training data?", options: ["Faster", "Prevents data leakage from test distribution", "Required by NumPy", "Reduces file size"], correctIndex: 1, explanation: "Using test statistics during training leaks future/unseen information." }],
    cheatSheet: ["df.loc[row_mask, col]", "df.groupby(key)[col].agg(['mean','count'])", "pd.merge(a, b, on='id', how='left')"],
    interviewQuestions: [{ question: "Difference between `.loc` and `.iloc`?", answer: "`.loc` slices by label (inclusive end), whereas `.iloc` slices by integer position (exclusive end)." }],
    nextConceptSlug: "matplotlib-eda-plotting",
    nextConceptTitle: "Matplotlib & Exploratory Visualization",
    sources: [{ title: "Pandas User Guide", url: "https://pandas.pydata.org/docs/user_guide/index.html", license: "BSD-3-Clause" }],
  }),

  buildConcept({
    slug: "matplotlib-eda-plotting",
    track: "numpy-pandas-viz",
    moduleTag: "Track 03 · NumPy, Pandas & Viz",
    title: "Matplotlib & Exploratory Visualization",
    subtitle: "Subplots, histograms, scatter correlation checks, and loss curve diagnostics.",
    prerequisites: ["pandas-dataframes-groupby"],
    intuition: "Numbers hide outliers and regime shifts; plotting loss curves, residual scatters, and histograms immediately exposes overfitting, skew, and bugs.",
    realExample: "Plotting training vs validation loss on a log-y axis reveals at a glance whether learning rate is too high or validation loss has diverged.",
    formalIdea: "Matplotlib follows an explicit Object-Oriented `fig, ax = plt.subplots()` hierarchy, separating Figure container from Axes coordinate plots.",
    mathLatex: [String.raw`\text{Bin Width} = \frac{\max(x) - \min(x)}{B}`],
    diagramTitle: "Figure & Axes Hierarchy",
    diagramCaption: "Always use `fig, ax = plt.subplots()` for reproducible multi-panel ML diagnostics.",
    diagramFormula: "fig, (ax1, ax2) = plt.subplots(1, 2) -> ax1.plot(...) / ax2.hist(...)",
    pseudocode: [
      "function compute_histogram(xs, bins):",
      "  lo, hi = min(xs), max(xs); width = (hi - lo) / bins",
      "  counts = [0] * bins",
      "  for x in xs: increment bin min(bins-1, int((x-lo)/width))",
      "  return counts",
    ],
    animTitle: "Histogram Binning Trace",
    params: [{ key: "bins", label: "Bin count", min: 2, max: 6, step: 1, defaultValue: 4 }],
    computeTrace: (p) => {
      const bins = Math.round(p.bins ?? 4);
      const steps: import("../../lib/concepts/types.ts").AlgorithmTraceStep[] = [
        { stepIndex: 0, activeLine: 2, activeNodeId: "start", variables: { min: 0, max: 10, bins }, explanation: "Compute uniform bin width.", visualState: {} },
        { stepIndex: 1, activeLine: 5, activeNodeId: "end", variables: { bins, width: +(10 / bins).toFixed(2) }, explanation: "Assign points to bins and render bars.", visualState: {} },
      ];
      return steps;
    },
    footerNote: "Use plt.yscale('log') when plotting exponential loss decay",
    scratchTitle: "Manual Histogram Binning",
    scratchCode: `import numpy as np
xs = np.array([0.1, 0.2, 0.45, 0.7, 0.9, 0.95])
counts, edges = np.histogram(xs, bins=3, range=(0.0, 1.0))
print("Bin counts:", counts, "Edges:", edges)`,
    libraryTitle: "Matplotlib Loss & Scatter Plot",
    libraryCode: `import numpy as np
import matplotlib.pyplot as plt

epochs = np.arange(1, 16)
train_loss = np.exp(-0.22 * epochs)
val_loss = train_loss + 0.04 * np.maximum(0, epochs - 9)

fig, ax = plt.subplots(figsize=(5.5, 3.0))
ax.plot(epochs, train_loss, label="Train", color="#c9a24d")
ax.plot(epochs, val_loss, label="Val", color="#e07a5f")
ax.set_xlabel("Epoch"); ax.set_ylabel("Loss")
ax.legend(); ax.grid(alpha=0.2)
plt.show()`,
    appliedQuestions: [
      { id: "aq1", title: "Detect Overfitting Visually", domain: "Diagnostics", statement: "Train loss falls while val loss rises after epoch 10.", steps: ["Gap widening indicates overfitting; stop around epoch 10 or add regularization."], answer: "Classic overfitting U-curve." },
      { id: "aq2", title: "Log Scale for Heavy Tails", domain: "EDA", statement: "Histogram of transaction sizes has 99% near $10 and 1% at $100,000.", steps: ["Plot `np.log1p(x)` instead of raw values."], answer: "Log transform reveals structure." },
      { id: "aq3", title: "OO API vs Pyplot State", domain: "Code Quality", statement: "Why prefer `ax.plot` over `plt.plot`?", steps: ["Explicit `ax` avoids accidental drawing on the wrong subplot."], answer: "Cleaner multi-panel layouts." },
    ],
    practice: [
      makePractice("viz1", "Uniform Bin Index", "Easy", "Return integer bin index in `0..bins-1` for `x` in `[lo, hi]`.", "Clamp right endpoint `hi` into `bins - 1`.", "def bin_index(x: float, lo: float, hi: float, bins: int) -> int:\n    pass", "def bin_index(x: float, lo: float, hi: float, bins: int) -> int:\n    idx = int(((x - lo) / (hi - lo)) * bins)\n    return max(0, min(bins - 1, idx))", "Midpoint in 4 bins -> 2", "assert bin_index(5.0, 0.0, 10.0, 4) == 2", "Right edge clamped", "assert bin_index(10.0, 0.0, 10.0, 4) == 3"),
      makePractice("viz2", "Compute Histogram Counts", "Easy", "Return list of `bins` counts for `xs` over `[lo, hi]`.", "Reuse bin clamping logic.", "def hist_counts(xs, lo: float, hi: float, bins: int):\n    pass", "def hist_counts(xs, lo: float, hi: float, bins: int):\n    counts = [0] * bins\n    for x in xs:\n        idx = max(0, min(bins - 1, int(((x - lo) / (hi - lo)) * bins)))\n        counts[idx] += 1\n    return counts", "Counts correctly", "assert hist_counts([1, 2, 8, 9], 0, 10, 2) == [2, 2]", "Empty", "assert hist_counts([], 0, 10, 3) == [0, 0, 0]"),
      makePractice("viz3", "Pearson Correlation", "Medium", "Return Pearson correlation r between 1D NumPy arrays `x` and `y`.", "Compute `np.dot(dx, dy) / sqrt(sum(dx^2)*sum(dy^2))`.", "import numpy as np\ndef pearson_r(x: np.ndarray, y: np.ndarray) -> float:\n    pass", "import numpy as np\ndef pearson_r(x: np.ndarray, y: np.ndarray) -> float:\n    dx = x - x.mean()\n    dy = y - y.mean()\n    denom = np.sqrt(np.sum(dx*dx) * np.sum(dy*dy))\n    return float(np.dot(dx, dy) / denom) if denom > 0 else 0.0", "Perfect positive", "import numpy as np\nassert abs(pearson_r(np.array([1.,2.,3.]), np.array([2.,4.,6.])) - 1.0) < 1e-9", "Negative", "import numpy as np\nassert abs(pearson_r(np.array([1.,2.,3.]), np.array([6.,4.,2.])) + 1.0) < 1e-9"),
      makePractice("viz4", "Log1p Feature Transform", "Medium", "Return `np.log1p(x)` for non-negative skew correction.", "Use `np.log1p`.", "import numpy as np\ndef log1p_scale(x: np.ndarray) -> np.ndarray:\n    pass", "import numpy as np\ndef log1p_scale(x: np.ndarray) -> np.ndarray:\n    return np.log1p(x)", "Zero stays zero", "import numpy as np\nassert np.allclose(log1p_scale(np.array([0., np.e - 1])), [0., 1.])", "Shape preserved", "import numpy as np\nassert log1p_scale(np.ones((2,2))).shape == (2,2)"),
      makePractice("viz5", "Rolling EMA Smoother", "Hard", "Smooth noisy loss curve `xs` via `s_t = alpha * x_t + (1 - alpha) * s_{t-1}` (`s_0 = x_0`).", "Loop cleanly over `xs`.", "def ema_smooth(xs, alpha: float):\n    pass", "def ema_smooth(xs, alpha: float):\n    if not xs: return []\n    out = [float(xs[0])]\n    for x in xs[1:]:\n        out.append(alpha * x + (1.0 - alpha) * out[-1])\n    return out", "Smooths step", "assert ema_smooth([10, 0], 0.3) == [10.0, 7.0]", "Empty", "assert ema_smooth([], 0.5) == []"),
    ],
    commonMistakes: ["Mixing global `plt.*` calls across multiple figures.", "Interpreting correlation scatter plots as causation."],
    quiz: [{ id: "q1", question: "Why use `np.log1p(x)` instead of `np.log(x)` on positive skewed counts?", options: ["Avoids log(0) = -inf when x contains zeros", "Faster on GPUs", "Normalizes to [-1,1]", "None"], correctIndex: 0, explanation: "`log1p(0) = log(1) = 0` handles zero counts cleanly." }],
    cheatSheet: ["fig, ax = plt.subplots()", "ax.set_yscale('log')", "np.histogram(x, bins=20)"],
    interviewQuestions: [{ question: "What diagnostic plot checks regression residuals?", answer: "A scatter plot of residuals (y - y_hat) vs predicted y_hat; any curved pattern or funneling reveals nonlinearity or heteroscedasticity." }],
    nextConceptSlug: "vectors-norms-projections",
    nextConceptTitle: "Vectors, Norms & Orthogonal Projections",
    sources: [{ title: "Matplotlib Tutorials", url: "https://matplotlib.org/stable/tutorials/index.html", license: "Matplotlib License" }],
  }),
];
