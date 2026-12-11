import type { ConceptDefinition } from "../../lib/concepts/types.ts";
import { buildConcept, makePractice, drawChalkStateBoxes } from "./concept-factory.ts";

export const MATHEMATICS_CORE_CONCEPTS: readonly ConceptDefinition[] = [
  buildConcept({
    slug: "vectors-norms-projections",
    title: "Vectors, Norms, Dot Products & Projections",
    subtitle: "Representing data points as arrows in space and measuring similarity or distance.",
    trackId: "mathematics",
    moduleNumber: 4,
    order: 1,
    difficulty: "beginner",
    estimatedMinutes: 25,
    prerequisites: ["numpy-linear-algebra-ops"],
    nextConceptSlug: "matrices-linear-transforms",
    intuition: "Every row of features in machine learning—pixel intensities, word embeddings, or sensor readings—is a vector. The dot product measures how much two vectors point in the same direction, while norms measure their length.",
    realWorldExample: "Cosine similarity between two user embedding vectors in a recommender system equals their dot product divided by the product of their L2 norms.",
    formalMath: "u \\cdot v = \\sum_{i=1}^d u_i v_i = \\|u\\|_2 \\|v\\|_2 \\cos\\theta, \\quad \\text{proj}_v(u) = \\frac{u \\cdot v}{\\|v\\|_2^2} v",
    mathDefinitions: [
      { symbol: "u \\cdot v", meaning: "Inner (dot) product of vectors u and v" },
      { symbol: "\\|u\\|_2", meaning: "Euclidean (L2) norm: sqrt(sum(u_i^2))" },
      { symbol: "\\|u\\|_1", meaning: "Manhattan (L1) norm: sum(|u_i|)" },
      { symbol: "\\text{proj}_v(u)", meaning: "Orthogonal projection of u onto v" },
    ],
    diagramMermaid: `flowchart LR
  U["Vector u"] --> DOT["Dot Product u·v"]
  V["Vector v"] --> DOT
  DOT --> COS["Cosine Similarity = (u·v)/(||u||·||v||)"]
  DOT --> PROJ["Projection = ((u·v)/||v||^2) v"]`,
    flowchartSteps: [
      { id: "n1", label: "Read vectors u, v", detail: "Ensure u and v have equal dimension d" },
      { id: "n2", label: "Compute dot product", detail: "Sum element-wise products u_i * v_i" },
      { id: "n3", label: "Compute norms", detail: "||u||_2 = sqrt(u·u), ||v||_2 = sqrt(v·v)" },
      { id: "n4", label: "Cosine & projection", detail: "Divide dot product by norm products" },
    ],
    pseudocode: [
      "function vector_metrics(u, v):",
      "  dot = sum(u[i] * v[i] for i in range(len(u)))",
      "  nu = sqrt(sum(x*x for x in u))",
      "  nv = sqrt(sum(y*y for y in v))",
      "  cos = dot / (nu * nv)",
      "  proj = [(dot / (nv*nv)) * y for y in v]",
      "  return dot, cos, proj",
    ],
    params: [
      { key: "ux", label: "u_x", min: -5, max: 5, step: 0.5, defaultValue: 3 },
      { key: "uy", label: "u_y", min: -5, max: 5, step: 0.5, defaultValue: 4 },
      { key: "vx", label: "v_x", min: 1, max: 5, step: 0.5, defaultValue: 4 },
    ],
    buildTrace: (p) => {
      const ux = p.ux ?? 3, uy = p.uy ?? 4, vx = p.vx ?? 4, vy = 0;
      const dot = ux * vx + uy * vy;
      const nu = Math.hypot(ux, uy), nv = Math.hypot(vx, vy);
      const cos = nu > 0 && nv > 0 ? dot / (nu * nv) : 0;
      const px = nv > 0 ? (dot / (nv * nv)) * vx : 0;
      return [
        { step: 0, pseudocodeLine: 1, flowchartNodeId: "n1", explanation: "Initialize u and v in R^2.", variables: { ux, uy, vx, vy } },
        { step: 1, pseudocodeLine: 2, flowchartNodeId: "n2", explanation: `Dot product u·v = ${dot.toFixed(2)}.`, variables: { dot: Number(dot.toFixed(2)) } },
        { step: 2, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: `||u||_2 = ${nu.toFixed(3)}, ||v||_2 = ${nv.toFixed(3)}.`, variables: { norm_u: Number(nu.toFixed(3)), norm_v: Number(nv.toFixed(3)) } },
        { step: 3, pseudocodeLine: 5, flowchartNodeId: "n4", explanation: `cos(theta) = ${cos.toFixed(3)}, proj_x = ${px.toFixed(2)}.`, variables: { cos: Number(cos.toFixed(3)), proj_x: Number(px.toFixed(2)) } },
      ];
    },
    scratchCode: `import math

def dot(u, v):
    return sum(a * b for a, b in zip(u, v))

def l2_norm(u):
    return math.sqrt(dot(u, u))

def cosine_similarity(u, v):
    return dot(u, v) / (l2_norm(u) * l2_norm(v))

u = [3.0, 4.0]
v = [4.0, 0.0]
print("dot:", dot(u, v))
print("norm u:", l2_norm(u))
print("cos:", round(cosine_similarity(u, v), 4))`,
    libraryCode: `import numpy as np

u = np.array([3.0, 4.0])
v = np.array([4.0, 0.0])
cos = np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v))
proj = (np.dot(u, v) / np.dot(v, v)) * v
print("cos:", round(float(cos), 4), "proj:", proj.tolist())`,
    appliedQuestions: [
      { title: "Cosine Similarity Search", situation: "Compare two TF-IDF document vectors.", mathOrLogic: "cos(u, v) = (u·v)/(||u|| ||v||)", solutionSteps: ["Compute dot product.", "Divide by product of L2 norms.", "Higher cosine means closer topic."], finalResult: "Scale-invariant similarity in [-1, 1]." },
      { title: "Orthogonal Residual", situation: "Remove the component of u along v.", mathOrLogic: "r = u - proj_v(u)", solutionSteps: ["Compute projection onto v.", "Subtract from u.", "Verify r · v == 0."], finalResult: "Residual is perpendicular to v." },
      { title: "L1 vs L2 Distance", situation: "Compare Manhattan and Euclidean distance for [3, 4].", mathOrLogic: "L1 = 3+4=7, L2 = sqrt(9+16)=5", solutionSteps: ["Sum absolute values for L1.", "Take sqrt of sum of squares for L2."], finalResult: "L1 = 7, L2 = 5." },
    ],
    practice: [
      makePractice("vnp-1", "Dot Product", "easy", "Implement `dot_product(u, v)`.", "Multiply pairs and sum.", "def dot_product(u, v):\n    pass\n", "def dot_product(u, v):\n    return sum(a * b for a, b in zip(u, v))\n", "dot([1,2,3],[4,5,6])", "assert dot_product([1, 2, 3], [4, 5, 6]) == 32", "Negative values", "assert dot_product([-1, 2], [3, 4]) == 5"),
      makePractice("vnp-2", "L1 and L2 Norms", "easy", "Return `(l1, l2)` for vector `u`.", "Use `abs(x)` and `sum(x*x)**0.5`.", "def norms(u):\n    pass\n", "def norms(u):\n    l1 = sum(abs(x) for x in u)\n    l2 = sum(x * x for x in u) ** 0.5\n    return (l1, l2)\n", "norms([3, -4])", "assert norms([3, -4]) == (7, 5.0)", "Zero vector", "assert norms([0, 0, 0]) == (0, 0.0)"),
      makePractice("vnp-3", "Cosine Similarity", "medium", "Return cosine similarity of two non-zero vectors.", "Divide dot product by product of L2 norms.", "def cosine_sim(u, v):\n    pass\n", "def cosine_sim(u, v):\n    d = sum(a * b for a, b in zip(u, v))\n    nu = sum(a * a for a in u) ** 0.5\n    nv = sum(b * b for b in v) ** 0.5\n    return d / (nu * nv)\n", "Identical vectors", "assert abs(cosine_sim([1, 2], [2, 4]) - 1.0) < 1e-9", "Orthogonal vectors", "assert abs(cosine_sim([1, 0], [0, 1])) < 1e-9"),
      makePractice("vnp-4", "Vector Projection", "medium", "Return the projection of `u` onto `v` as a list.", "proj = ((u·v)/(v·v)) * v", "def project(u, v):\n    pass\n", "def project(u, v):\n    scale = sum(a * b for a, b in zip(u, v)) / sum(b * b for b in v)\n    return [scale * b for b in v]\n", "project([3,4],[1,0])", "assert project([3, 4], [1, 0]) == [3.0, 0.0]", "Diagonal v", "p = project([2, 0], [1, 1])\nassert abs(p[0] - 1.0) < 1e-9 and abs(p[1] - 1.0) < 1e-9"),
      makePractice("vnp-5", "Gram-Schmidt Two Vectors", "hard", "Given linearly independent `u, v`, return orthonormal pair `(e1, e2)`.", "Normalize u -> e1, subtract projection of v onto e1, then normalize.", "def gram_schmidt_2(u, v):\n    pass\n", "def gram_schmidt_2(u, v):\n    nu = sum(x*x for x in u) ** 0.5\n    e1 = [x / nu for x in u]\n    proj = sum(a*b for a, b in zip(v, e1))\n    r = [b - proj * a for a, b in zip(e1, v)]\n    nr = sum(x*x for x in r) ** 0.5\n    e2 = [x / nr for x in r]\n    return e1, e2\n", "Orthogonality check", "e1, e2 = gram_schmidt_2([3.0, 0.0], [1.0, 2.0])\nassert abs(sum(a*b for a,b in zip(e1, e2))) < 1e-9", "Unit length", "e1, e2 = gram_schmidt_2([1.0, 1.0], [0.0, 1.0])\nassert abs(sum(x*x for x in e2) - 1.0) < 1e-9"),
    ],
    commonMistakes: ["Forgetting to divide by ||v||^2 (using ||v|| once instead of twice) in vector projection.", "Dividing by zero in cosine similarity when a vector is all zeros."],
    quiz: [{ question: "Two vectors have dot product 0. What is the angle between them?", options: ["0 degrees", "45 degrees", "90 degrees", "180 degrees"], correctIndex: 2, explanation: "cos(90°) = 0, so a zero dot product means orthogonal vectors." }],
    cheatSheet: ["dot(u,v) = sum(u_i * v_i)", "cos(theta) = (u·v)/(||u|| ||v||)", "proj_v(u) = ((u·v)/(v·v)) v"],
    interviewQuestions: ["Why does cosine similarity ignore vector magnitude while Euclidean distance depends on it?", "When is L1 distance preferred over L2 distance in high dimensions?"],
  }),

  buildConcept({
    slug: "matrices-linear-transforms",
    title: "Matrices as Linear Transformations",
    subtitle: "Seeing matrix multiplication as rotating, scaling, and shearing coordinate space.",
    trackId: "mathematics",
    moduleNumber: 4,
    order: 2,
    difficulty: "beginner",
    estimatedMinutes: 25,
    prerequisites: ["vectors-norms-projections"],
    nextConceptSlug: "eigenvalues-svd-pca",
    intuition: "A 2×2 matrix tells you where the two standard basis vectors î=(1,0) and ĵ=(0,1) land after transformation. Every other vector moves linearly along the warped grid.",
    realWorldExample: "Every dense layer y = Wx + b in a neural network applies a linear transformation W followed by a bias shift b.",
    formalMath: "T(x) = Ax = x_1 A e_1 + x_2 A e_2, \\quad \\det\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc",
    mathDefinitions: [
      { symbol: "A e_1", meaning: "First column of A (image of î)" },
      { symbol: "A e_2", meaning: "Second column of A (image of ĵ)" },
      { symbol: "\\det(A)", meaning: "Signed area scaling factor of the transformation" },
    ],
    diagramMermaid: `flowchart LR
  X["Input Vector x"] --> MUL["Multiply Ax"]
  A["Matrix A columns"] --> MUL
  MUL --> Y["Transformed Vector y"]
  A --> DET["det(A) = Area Scale"]`,
    flowchartSteps: [
      { id: "n1", label: "Read matrix A and vector x", detail: "A is m×n, x is n×1" },
      { id: "n2", label: "Linear combination", detail: "Multiply each column of A by corresponding x_j" },
      { id: "n3", label: "Compute determinant", detail: "For 2×2: ad - bc gives area scaling" },
    ],
    pseudocode: [
      "function transform(A, x):",
      "  y = [sum(A[i][j] * x[j] for j) for i]",
      "  det = A[0][0]*A[1][1] - A[0][1]*A[1][0]",
      "  return y, det",
    ],
    params: [
      { key: "a", label: "A[0,0]", min: -3, max: 3, step: 0.5, defaultValue: 2 },
      { key: "b", label: "A[0,1]", min: -3, max: 3, step: 0.5, defaultValue: 1 },
      { key: "c", label: "A[1,0]", min: -3, max: 3, step: 0.5, defaultValue: 0 },
      { key: "d", label: "A[1,1]", min: -3, max: 3, step: 0.5, defaultValue: 1.5 },
    ],
    buildTrace: (p) => {
      const a = p.a ?? 2, b = p.b ?? 1, c = p.c ?? 0, d = p.d ?? 1.5;
      const det = a * d - b * c;
      const yx = a * 1 + b * 1, yy = c * 1 + d * 1;
      return [
        { step: 0, pseudocodeLine: 1, flowchartNodeId: "n1", explanation: "Basis vectors î=(1,0), ĵ=(0,1), test x=(1,1).", variables: { a, b, c, d } },
        { step: 1, pseudocodeLine: 2, flowchartNodeId: "n2", explanation: `A * (1,1) = (${yx.toFixed(2)}, ${yy.toFixed(2)}).`, variables: { yx: Number(yx.toFixed(2)), yy: Number(yy.toFixed(2)) } },
        { step: 2, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: `Determinant det(A) = ${det.toFixed(2)} (invertible: ${det !== 0}).`, variables: { det: Number(det.toFixed(2)), invertible: det !== 0 ? 1 : 0 } },
      ];
    },
    scratchCode: `import numpy as np

A = np.array([[2.0, 1.0], [0.0, 1.5]])
x = np.array([1.0, 1.0])
y = A @ x
det = np.linalg.det(A)
print("y =", y.tolist(), "det =", round(float(det), 4))`,
    libraryCode: `import numpy as np

theta = np.pi / 4
R = np.array([[np.cos(theta), -np.sin(theta)], [np.sin(theta), np.cos(theta)]])
print("Rotated (1, 0):", np.round(R @ np.array([1.0, 0.0]), 4).tolist())`,
    appliedQuestions: [
      { title: "2D Rotation Matrix", situation: "Rotate (1, 0) by 90 degrees counterclockwise.", mathOrLogic: "R = [[0, -1], [1, 0]]", solutionSteps: ["Plug theta=pi/2 into [[cos,-sin],[sin,cos]].", "Multiply by [1, 0]."], finalResult: "(0, 1)." },
      { title: "Singular Matrix Check", situation: "Why is [[1, 2], [2, 4]] not invertible?", mathOrLogic: "det = 1*4 - 2*2 = 0", solutionSteps: ["Columns are linearly dependent.", "2D plane collapses onto a 1D line."], finalResult: "Area collapses to zero -> non-invertible." },
      { title: "Composition Order", situation: "Apply A then B to vector x.", mathOrLogic: "y = B(Ax) = (BA)x", solutionSteps: ["Rightmost matrix acts first.", "Matrix multiplication is not commutative."], finalResult: "BA != AB in general." },
    ],
    practice: [
      makePractice("mlt-1", "2x2 Determinant", "easy", "Return `det(A) = a*d - b*c` for 2×2 list `A`.", "Index `A[0][0]*A[1][1] - A[0][1]*A[1][0]`.", "def det2(A):\n    pass\n", "def det2(A):\n    return A[0][0]*A[1][1] - A[0][1]*A[1][0]\n", "det2([[2,1],[0,3]])", "assert det2([[2, 1], [0, 3]]) == 6", "Singular", "assert det2([[1, 2], [2, 4]]) == 0"),
      makePractice("mlt-2", "Matrix-Vector Product", "easy", "Compute `A @ x` using pure Python loops.", "Row dot product for each row in A.", "def matvec(A, x):\n    pass\n", "def matvec(A, x):\n    return [sum(a * b for a, b in zip(row, x)) for row in A]\n", "2x2 matvec", "assert matvec([[1, 2], [3, 4]], [5, 6]) == [17, 39]", "Rectangular", "assert matvec([[1, 0, 2]], [3, 4, 5]) == [13]"),
      makePractice("mlt-3", "Transpose", "medium", "Return transpose of matrix `A`.", "Swap rows and columns.", "def transpose(A):\n    pass\n", "def transpose(A):\n    return [[A[r][c] for r in range(len(A))] for c in range(len(A[0]))]\n", "2x3 transpose", "assert transpose([[1, 2, 3], [4, 5, 6]]) == [[1, 4], [2, 5], [3, 6]]", "1x2 transpose", "assert transpose([[7, 8]]) == [[7], [8]]"),
      makePractice("mlt-4", "2x2 Inverse", "medium", "Return inverse of 2×2 matrix `A`, or `None` if singular.", "Divide [[d, -b], [-c, a]] by det.", "def inv2(A):\n    pass\n", "def inv2(A):\n    d = A[0][0]*A[1][1] - A[0][1]*A[1][0]\n    if d == 0:\n        return None\n    return [[A[1][1]/d, -A[0][1]/d], [-A[1][0]/d, A[0][0]/d]]\n", "Invertible", "assert inv2([[2, 0], [0, 4]]) == [[0.5, 0.0], [0.0, 0.25]]", "Singular", "assert inv2([[1, 2], [2, 4]]) is None"),
      makePractice("mlt-5", "Orthogonal Matrix Check", "hard", "Return True if `A^T @ A == I` within `1e-6`.", "Check every entry of A.T @ A against identity.", "import numpy as np\ndef is_orthogonal(A):\n    pass\n", "import numpy as np\ndef is_orthogonal(A):\n    M = np.asarray(A, dtype=float)\n    I = np.eye(M.shape[1])\n    return bool(np.allclose(M.T @ M, I, atol=1e-6))\n", "Rotation matrix", "import math\nc, s = math.cos(0.7), math.sin(0.7)\nassert is_orthogonal([[c, -s], [s, c]])", "Non-orthogonal", "assert not is_orthogonal([[1, 1], [0, 1]])"),
    ],
    commonMistakes: ["Applying matrices left-to-right instead of right-to-left in (BA)x.", "Confusing element-wise Hadamard product (A * B) with matrix multiplication (A @ B)."],
    quiz: [{ question: "What does det(A) = 0 mean geometrically in 2D?", options: ["Space rotates 180 degrees", "Space squishes onto a line or point", "Space doubles in area", "Matrix is orthogonal"], correctIndex: 1, explanation: "Determinant is the area scaling factor; 0 means area collapsed." }],
    cheatSheet: ["(BA)x = B(Ax)", "det(AB) = det(A)det(B)", "(AB)^T = B^T A^T"],
    interviewQuestions: ["What is the rank of a matrix and how does it relate to null space?", "Why are orthogonal matrices numerically stable in deep networks?"],
  }),

  buildConcept({
    slug: "eigenvalues-svd-pca",
    title: "Eigenvalues, SVD & Dimensionality Reduction",
    subtitle: "Finding invariant directions and compressing high-dimensional data cleanly.",
    trackId: "mathematics",
    moduleNumber: 4,
    order: 3,
    difficulty: "intermediate",
    estimatedMinutes: 30,
    prerequisites: ["matrices-linear-transforms"],
    nextConceptSlug: "multivariable-calculus-chain-rule",
    intuition: "Most vectors change direction when multiplied by a matrix, but eigenvectors only stretch or shrink. Singular Value Decomposition (SVD) generalizes this to ANY rectangular matrix and powers PCA.",
    realWorldExample: "Compressing a 784-dimensional MNIST digit into 50 principal components while preserving over 85% of variance.",
    formalMath: "Av = \\lambda v, \\qquad X = U \\Sigma V^T, \\qquad Z_k = X_{\\text{centered}} V_k",
    mathDefinitions: [
      { symbol: "\\lambda, v", meaning: "Eigenvalue (stretch factor) and eigenvector (invariant direction)" },
      { symbol: "U, \\Sigma, V^T", meaning: "Left singular vectors, singular values, right singular vectors" },
      { symbol: "V_k", meaning: "Top-k principal directions explaining maximum variance" },
    ],
    diagramMermaid: `flowchart LR
  X["Centered Data X"] --> SVD["SVD: X = U Σ V^T"]
  SVD --> TOP["Take top k columns of V"]
  TOP --> PROJ["Z = X V_k (Compressed)"]`,
    flowchartSteps: [
      { id: "n1", label: "Center data", detail: "Subtract column means: Xc = X - mean(X)" },
      { id: "n2", label: "Compute SVD", detail: "U, S, Vt = np.linalg.svd(Xc, full_matrices=False)" },
      { id: "n3", label: "Project to k dims", detail: "Z = Xc @ Vt[:k].T" },
    ],
    pseudocode: [
      "function pca(X, k):",
      "  Xc = X - mean(X, axis=0)",
      "  U, S, Vt = svd(Xc)",
      "  return Xc @ Vt[:k].T",
    ],
    params: [
      { key: "k", label: "Components k", min: 1, max: 3, step: 1, defaultValue: 2 },
      { key: "noise", label: "Noise Scale", min: 0.05, max: 0.8, step: 0.05, defaultValue: 0.1 },
    ],
    buildTrace: (p) => {
      const k = Math.round(p.k ?? 2), noise = p.noise ?? 0.1;
      const varRatio = Math.min(0.999, 1 - noise * 0.25 * (3 - k));
      return [
        { step: 0, pseudocodeLine: 1, flowchartNodeId: "n1", explanation: "Center each feature column to zero mean.", variables: { k, noise } },
        { step: 1, pseudocodeLine: 2, flowchartNodeId: "n2", explanation: "Run SVD to extract orthogonal singular directions.", variables: { k, top_sv: Number((4.2 / (1 + noise)).toFixed(2)) } },
        { step: 2, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: `Project onto top ${k} component(s); retained variance ≈ ${(varRatio * 100).toFixed(1)}%.`, variables: { k, variance_pct: Number((varRatio * 100).toFixed(1)) } },
      ];
    },
    scratchCode: `import numpy as np

X = np.array([[2.5, 2.4], [0.5, 0.7], [2.2, 2.9], [1.9, 2.2], [3.1, 3.0]])
Xc = X - X.mean(axis=0)
U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
Z = Xc @ Vt[:1].T
print("Singular values:", np.round(S, 4).tolist())
print("1D PCA shape:", Z.shape)`,
    libraryCode: `import numpy as np

A = np.array([[4.0, 1.0], [1.0, 3.0]])
vals, vecs = np.linalg.eigh(A)
print("Eigenvalues:", np.round(vals, 4).tolist())`,
    appliedQuestions: [
      { title: "Low-Rank Matrix Approximation", situation: "Approximate matrix A using rank-1 SVD.", mathOrLogic: "A_1 = sigma_1 * u_1 * v_1^T", solutionSteps: ["Compute SVD.", "Keep only largest singular value.", "Multiply outer product."], finalResult: "Best rank-1 approximation in Frobenius norm." },
      { title: "Explained Variance Ratio", situation: "Compute variance explained from singular values S.", mathOrLogic: "ratio_i = S_i^2 / sum(S^2)", solutionSteps: ["Square singular values.", "Divide each by total sum."], finalResult: "Fraction of total variance per component." },
      { title: "Power Iteration", situation: "Find dominant eigenvector without full eigendecomposition.", mathOrLogic: "v <- A v / ||A v||", solutionSteps: ["Start with random unit vector.", "Repeatedly multiply by A and normalize."], finalResult: "Converges to top eigenvector." },
    ],
    practice: [
      makePractice("esvd-1", "Reconstruct from SVD", "easy", "Given `(U, S, Vt)`, reconstruct `A = U @ diag(S) @ Vt`.", "Use `np.diag(S)`.", "import numpy as np\ndef reconstruct(U, S, Vt):\n    pass\n", "import numpy as np\ndef reconstruct(U, S, Vt):\n    return U @ np.diag(S) @ Vt\n", "Exact reconstruction", "A = np.array([[1.0, 2.0], [3.0, 4.0]])\nU, S, Vt = np.linalg.svd(A, full_matrices=False)\nassert np.allclose(reconstruct(U, S, Vt), A)", "Rectangular", "A = np.array([[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]])\nU, S, Vt = np.linalg.svd(A, full_matrices=False)\nassert np.allclose(reconstruct(U, S, Vt), A)"),
      makePractice("esvd-2", "Explained Variance Ratio", "easy", "Given singular values array `S`, return explained variance ratios summing to 1.", "Square `S` and divide by sum.", "import numpy as np\ndef explained_variance_ratio(S):\n    pass\n", "import numpy as np\ndef explained_variance_ratio(S):\n    s2 = np.asarray(S, dtype=float) ** 2\n    return s2 / s2.sum()\n", "Ratios", "r = explained_variance_ratio([3.0, 4.0])\nassert np.allclose(r, [0.36, 0.64])", "Sum to 1", "assert abs(explained_variance_ratio([2.0, 1.0, 1.0]).sum() - 1.0) < 1e-9"),
      makePractice("esvd-3", "PCA via SVD", "medium", "Implement `pca_transform(X, k)` returning centered data projected onto top `k` components.", "Center X, compute SVD, multiply by `Vt[:k].T`.", "import numpy as np\ndef pca_transform(X, k):\n    pass\n", "import numpy as np\ndef pca_transform(X, k):\n    Xc = X - X.mean(axis=0)\n    _, _, Vt = np.linalg.svd(Xc, full_matrices=False)\n    return Xc @ Vt[:k].T\n", "Shape check", "X = np.random.default_rng(0).normal(size=(20, 5))\nassert pca_transform(X, 2).shape == (20, 2)", "Zero mean", "X = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])\nZ = pca_transform(X, 1)\nassert np.allclose(Z.mean(axis=0), 0.0)"),
      makePractice("esvd-4", "Power Iteration", "medium", "Run `iters` steps of power iteration on symmetric matrix `A` and return unit top eigenvector.", "Initialize ones, loop `v = A @ v; v /= norm(v)`.", "import numpy as np\ndef power_iter(A, iters=50):\n    pass\n", "import numpy as np\ndef power_iter(A, iters=50):\n    v = np.ones(A.shape[0], dtype=float)\n    v /= np.linalg.norm(v)\n    for _ in range(iters):\n        v = A @ v\n        v /= np.linalg.norm(v)\n    return v\n", "Top eigenvector", "A = np.array([[3.0, 0.0], [0.0, 1.0]])\nv = power_iter(A)\nassert abs(abs(v[0]) - 1.0) < 1e-6", "Symmetric 2x2", "A = np.array([[2.0, 1.0], [1.0, 2.0]])\nv = power_iter(A)\nassert np.allclose(np.abs(v), [0.70710678, 0.70710678], atol=1e-4)"),
      makePractice("esvd-5", "Rank-k Approximation Error", "hard", "Return Frobenius norm error `||A - A_k||_F` for rank-`k` SVD approximation.", "It equals sqrt(sum(S[k:]**2)) or direct norm.", "import numpy as np\ndef approx_error(A, k):\n    pass\n", "import numpy as np\ndef approx_error(A, k):\n    _, S, _ = np.linalg.svd(A, full_matrices=False)\n    return float(np.sqrt(np.sum(S[k:] ** 2)))\n", "Full rank error is 0", "A = np.array([[1.0, 2.0], [3.0, 4.0]])\nassert approx_error(A, 2) < 1e-12", "Rank 1 error", "A = np.diag([5.0, 3.0, 1.0])\nassert abs(approx_error(A, 1) - np.sqrt(10.0)) < 1e-9"),
    ],
    commonMistakes: ["Running PCA without centering the data columns first.", "Using `eig` on covariance matrix instead of SVD directly (SVD is more numerically stable)."],
    quiz: [{ question: "Why must features be centered before PCA?", options: ["To make singular values negative", "So the first component aligns with variance rather than the mean offset", "To double the rank", "Because SVD fails on positive numbers"], correctIndex: 1, explanation: "Without centering, the first component points toward the data mean instead of maximum variance." }],
    cheatSheet: ["Av = lambda v", "X = U Sigma Vt", "PCA: center X -> SVD -> Xc @ Vt[:k].T"],
    interviewQuestions: ["What is the relationship between PCA and SVD?", "Why do we standardize features before PCA when units differ?"],
  }),

  buildConcept({
    slug: "multivariable-calculus-chain-rule",
    title: "Multivariable Calculus, Gradients & Chain Rule",
    subtitle: "How partial derivatives and the chain rule measure sensitivity across composed functions.",
    trackId: "mathematics",
    moduleNumber: 4,
    order: 4,
    difficulty: "beginner",
    estimatedMinutes: 25,
    prerequisites: ["vectors-norms-projections"],
    nextConceptSlug: "gradient-descent",
    intuition: "The gradient points in the direction of steepest ascent. When functions are chained together—like layers in a neural network—the chain rule multiplies local slopes from output back to input.",
    realWorldExample: "Computing dL/dw for a linear layer y = w*x + b and squared loss L = (y - target)^2.",
    formalMath: "\\nabla f(x) = \\begin{bmatrix} \\frac{\\partial f}{\\partial x_1} \\\\ \\vdots \\\\ \\frac{\\partial f}{\\partial x_d} \\end{bmatrix}, \\qquad \\frac{\\partial L}{\\partial x} = \\frac{\\partial L}{\\partial y} \\frac{\\partial y}{\\partial x}",
    mathDefinitions: [
      { symbol: "\\nabla f", meaning: "Gradient vector of partial derivatives" },
      { symbol: "\\frac{\\partial L}{\\partial y}", meaning: "Upstream derivative from the loss" },
      { symbol: "J", meaning: "Jacobian matrix of all first-order partial derivatives" },
    ],
    diagramMermaid: `flowchart LR
  X["Input w, x"] --> Y["y = w*x + b"] --> L["L = (y - t)^2"]
  L -. "dL/dy = 2(y-t)" .-> Y
  Y -. "dL/dw = dL/dy * x" .-> X`,
    flowchartSteps: [
      { id: "n1", label: "Forward pass", detail: "Compute y = w*x + b and loss L = (y - t)^2" },
      { id: "n2", label: "Upstream gradient", detail: "dL/dy = 2 * (y - t)" },
      { id: "n3", label: "Local derivatives", detail: "dy/dw = x, dy/db = 1" },
      { id: "n4", label: "Chain rule", detail: "dL/dw = dL/dy * x, dL/db = dL/dy" },
    ],
    pseudocode: [
      "function grad_linear_mse(w, b, x, t):",
      "  y = w * x + b",
      "  L = (y - t) ** 2",
      "  dL_dy = 2 * (y - t)",
      "  dL_dw = dL_dy * x",
      "  dL_db = dL_dy * 1",
      "  return L, dL_dw, dL_db",
    ],
    params: [
      { key: "w", label: "Weight w", min: -3, max: 3, step: 0.5, defaultValue: 1.5 },
      { key: "x", label: "Input x", min: 1, max: 4, step: 0.5, defaultValue: 2 },
      { key: "t", label: "Target t", min: 0, max: 8, step: 0.5, defaultValue: 5 },
    ],
    buildTrace: (p) => {
      const w = p.w ?? 1.5, x = p.x ?? 2, t = p.t ?? 5, b = 0;
      const y = w * x + b, L = (y - t) ** 2, dL_dy = 2 * (y - t), dL_dw = dL_dy * x;
      return [
        { step: 0, pseudocodeLine: 2, flowchartNodeId: "n1", explanation: `Forward: y = ${y.toFixed(2)}, L = ${L.toFixed(2)}.`, variables: { w, x, y: Number(y.toFixed(2)), L: Number(L.toFixed(2)) } },
        { step: 1, pseudocodeLine: 4, flowchartNodeId: "n2", explanation: `Upstream dL/dy = ${dL_dy.toFixed(2)}.`, variables: { dL_dy: Number(dL_dy.toFixed(2)) } },
        { step: 2, pseudocodeLine: 5, flowchartNodeId: "n4", explanation: `Chain rule: dL/dw = ${dL_dy.toFixed(2)} * ${x} = ${dL_dw.toFixed(2)}.`, variables: { dL_dw: Number(dL_dw.toFixed(2)), dL_db: Number(dL_dy.toFixed(2)) } },
      ];
    },
    scratchCode: `def finite_diff(f, x, eps=1e-6):
    return (f(x + eps) - f(x - eps)) / (2 * eps)

f = lambda x: (2 * x + 1 - 5) ** 2
print("numerical:", round(finite_diff(f, 1.5), 5))
print("analytic: ", 2 * (2 * 1.5 + 1 - 5) * 2)`,
    libraryCode: `import numpy as np

x = np.array([1.5, 2.0])
grad = np.array([2 * x[0], 2 * x[1]])  # grad of x0^2 + x1^2
print("Gradient at [1.5, 2.0]:", grad.tolist())`,
    appliedQuestions: [
      { title: "Sigmoid Derivative", situation: "Differentiate sigma(z) = 1 / (1 + e^-z).", mathOrLogic: "sigma'(z) = sigma(z)(1 - sigma(z))", solutionSteps: ["Apply quotient/chain rule.", "Simplify to s*(1-s)."], finalResult: "Maximum slope is 0.25 at z=0." },
      { title: "Gradient Check", situation: "Verify analytic gradient using central differences.", mathOrLogic: "(f(x+h) - f(x-h)) / (2h)", solutionSteps: ["Use h = 1e-6.", "Compare relative error < 1e-5."], finalResult: "Catches sign and scaling bugs." },
      { title: "Directional Derivative", situation: "Rate of change of f along unit vector u.", mathOrLogic: "D_u f = grad(f) · u", solutionSteps: ["Dot product of gradient and u."], finalResult: "Maximized when u points along grad(f)." },
    ],
    practice: [
      makePractice("mcc-1", "Central Difference", "easy", "Implement `numerical_deriv(f, x, h=1e-6)`.", "Use `(f(x+h)-f(x-h))/(2*h)`.", "def numerical_deriv(f, x, h=1e-6):\n    pass\n", "def numerical_deriv(f, x, h=1e-6):\n    return (f(x + h) - f(x - h)) / (2 * h)\n", "Derivative of x^3 at 2", "assert abs(numerical_deriv(lambda x: x**3, 2.0) - 12.0) < 1e-4", "Derivative of x^2 at -3", "assert abs(numerical_deriv(lambda x: x**2, -3.0) - (-6.0)) < 1e-4"),
      makePractice("mcc-2", "Chain Rule Linear MSE", "easy", "Return `(dL_dw, dL_db)` for `L = ((w*x + b) - t)**2`.", "dL_dy = 2*(w*x+b-t)", "def linear_mse_grad(w, b, x, t):\n    pass\n", "def linear_mse_grad(w, b, x, t):\n    d = 2.0 * (w * x + b - t)\n    return (d * x, d)\n", "At w=1,b=0,x=2,t=5", "assert linear_mse_grad(1.0, 0.0, 2.0, 5.0) == (-12.0, -6.0)", "Exact match", "assert linear_mse_grad(2.0, 1.0, 2.0, 5.0) == (0.0, 0.0)"),
      makePractice("mcc-3", "Numeric Gradient Vector", "medium", "Compute gradient vector of `f(np_array)` at `x`.", "Perturb each coordinate `i` by `+-h`.", "import numpy as np\ndef numerical_grad(f, x, h=1e-6):\n    pass\n", "import numpy as np\ndef numerical_grad(f, x, h=1e-6):\n    x = np.asarray(x, dtype=float)\n    g = np.zeros_like(x)\n    for i in range(len(x)):\n        xp, xm = x.copy(), x.copy()\n        xp[i] += h; xm[i] -= h\n        g[i] = (f(xp) - f(xm)) / (2 * h)\n    return g\n", "Sum of squares", "g = numerical_grad(lambda v: float(np.sum(v**2)), [1.0, -2.0, 3.0])\nassert np.allclose(g, [2.0, -4.0, 6.0], atol=1e-4)", "Quadratic form", "g = numerical_grad(lambda v: float(v[0]*v[1]), [3.0, 4.0])\nassert np.allclose(g, [4.0, 3.0], atol=1e-4)"),
      makePractice("mcc-4", "Sigmoid Gradient", "medium", "Return `(s, ds)` where `s = sigmoid(z)` and `ds = s*(1-s)`.", "Use `math.exp(-z)`.", "import math\ndef sigmoid_and_grad(z):\n    pass\n", "import math\ndef sigmoid_and_grad(z):\n    s = 1.0 / (1.0 + math.exp(-z))\n    return (s, s * (1.0 - s))\n", "At z=0", "assert sigmoid_and_grad(0.0) == (0.5, 0.25)", "At z=2", "s, ds = sigmoid_and_grad(2.0)\nassert abs(ds - s*(1-s)) < 1e-12"),
      makePractice("mcc-5", "2-Layer Chain Rule", "hard", "Given `z = w1*x`, `a = max(0, z)` (ReLU), `L = (w2*a - t)**2`, return `(dL_dw1, dL_dw2)`.", "ReLU derivative is 1 if z > 0 else 0.", "def two_layer_grad(w1, w2, x, t):\n    pass\n", "def two_layer_grad(w1, w2, x, t):\n    z = w1 * x\n    a = max(0.0, z)\n    y = w2 * a\n    dL_dy = 2.0 * (y - t)\n    dL_dw2 = dL_dy * a\n    dL_da = dL_dy * w2\n    dL_dz = dL_da * (1.0 if z > 0 else 0.0)\n    return (dL_dz * x, dL_dw2)\n", "Active ReLU", "g1, g2 = two_layer_grad(2.0, 3.0, 1.0, 4.0)\nassert (g1, g2) == (12.0, 8.0)", "Dead ReLU", "assert two_layer_grad(-1.0, 3.0, 1.0, 4.0) == (0.0, 0.0)"),
    ],
    commonMistakes: ["Using forward difference `(f(x+h)-f(x))/h` instead of more accurate central difference.", "Forgetting to multiply by the upstream gradient when applying the chain rule."],
    quiz: [{ question: "In which direction does -grad(f) point?", options: ["Steepest ascent", "Steepest descent", "Along the contour line", "Orthogonal to the surface"], correctIndex: 1, explanation: "The negative gradient points in the direction of fastest local decrease." }],
    cheatSheet: ["Central diff: (f(x+h)-f(x-h))/(2h)", "Chain rule: dL/dw = (dL/dy)(dy/dw)", "sigmoid'(z) = s(1-s)"],
    interviewQuestions: ["Why does sigmoid cause vanishing gradients in deep networks?", "What is a Jacobian vs a Hessian matrix?"],
  }),

  buildConcept({
    slug: "probability-bayes-distributions",
    title: "Probability, Bayes' Theorem & Distributions",
    subtitle: "Updating beliefs with evidence and modeling uncertainty with Bernoulli, Gaussian, and Categorical laws.",
    trackId: "mathematics",
    moduleNumber: 4,
    order: 5,
    difficulty: "beginner",
    estimatedMinutes: 25,
    prerequisites: ["python-collections"],
    nextConceptSlug: "statistics-mle-hypothesis",
    intuition: "Bayes' theorem turns prior belief + new evidence likelihood into a posterior belief. Even a 99% accurate medical test yields many false positives when a condition is very rare.",
    realWorldExample: "Naive Bayes spam filters compute P(spam | words) from word frequencies and prior spam rate.",
    formalMath: "P(H \\mid E) = \\frac{P(E \\mid H) P(H)}{P(E)}, \\qquad \\mathcal{N}(x; \\mu, \\sigma^2) = \\frac{1}{\\sqrt{2\\pi\\sigma^2}} e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}",
    mathDefinitions: [
      { symbol: "P(H)", meaning: "Prior probability of hypothesis H" },
      { symbol: "P(E \\mid H)", meaning: "Likelihood of evidence E given H" },
      { symbol: "P(H \\mid E)", meaning: "Posterior probability after seeing E" },
    ],
    diagramMermaid: `flowchart LR
  PRI["Prior P(H)"] --> NUM["P(E|H) * P(H)"]
  LIK["Likelihood P(E|H)"] --> NUM
  NUM --> POST["Posterior = Num / P(E)"]`,
    flowchartSteps: [
      { id: "n1", label: "Set prior P(H)", detail: "Base rate before observing evidence" },
      { id: "n2", label: "Compute P(E)", detail: "P(E|H)P(H) + P(E|~H)(1 - P(H))" },
      { id: "n3", label: "Update posterior", detail: "P(H|E) = P(E|H)P(H) / P(E)" },
    ],
    pseudocode: [
      "function bayes(prior, sens, fpr):",
      "  p_pos = sens * prior + fpr * (1 - prior)",
      "  return (sens * prior) / p_pos",
    ],
    params: [
      { key: "prior", label: "Prior P(H)", min: 0.01, max: 0.5, step: 0.01, defaultValue: 0.01 },
      { key: "sens", label: "Sensitivity P(+|H)", min: 0.5, max: 0.99, step: 0.01, defaultValue: 0.99 },
      { key: "fpr", label: "False Pos P(+|~H)", min: 0.01, max: 0.2, step: 0.01, defaultValue: 0.05 },
    ],
    buildTrace: (p) => {
      const prior = p.prior ?? 0.01, sens = p.sens ?? 0.99, fpr = p.fpr ?? 0.05;
      const pPos = sens * prior + fpr * (1 - prior);
      const post = (sens * prior) / pPos;
      return [
        { step: 0, pseudocodeLine: 1, flowchartNodeId: "n1", explanation: `Prior=${prior.toFixed(3)}, Sensitivity=${sens.toFixed(2)}, FPR=${fpr.toFixed(2)}.`, variables: { prior, sens, fpr } },
        { step: 1, pseudocodeLine: 2, flowchartNodeId: "n2", explanation: `Marginal P(+) = ${pPos.toFixed(4)}.`, variables: { p_pos: Number(pPos.toFixed(4)) } },
        { step: 2, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: `Posterior P(H|+) = ${(post * 100).toFixed(2)}%.`, variables: { posterior_pct: Number((post * 100).toFixed(2)) } },
      ];
    },
    scratchCode: `def bayes_posterior(prior, sensitivity, false_pos_rate):
    p_evidence = sensitivity * prior + false_pos_rate * (1.0 - prior)
    return (sensitivity * prior) / p_evidence

print("Rare disease posterior:", round(bayes_posterior(0.01, 0.99, 0.05), 4))`,
    libraryCode: `import numpy as np

rng = np.random.default_rng(42)
samples = rng.normal(loc=0.0, scale=1.0, size=10000)
print("Sample mean:", round(float(samples.mean()), 3), "std:", round(float(samples.std()), 3))`,
    appliedQuestions: [
      { title: "Base Rate Fallacy", situation: "1% prevalence, 99% sensitivity, 5% false positive.", mathOrLogic: "(0.99*0.01) / (0.99*0.01 + 0.05*0.99)", solutionSteps: ["True pos = 0.0099.", "False pos = 0.0495.", "Posterior = 0.0099 / 0.0594 ≈ 16.7%."], finalResult: "16.7% posterior despite 99% test accuracy." },
      { title: "Gaussian PDF", situation: "Evaluate N(0, 1) at x = 0.", mathOrLogic: "1 / sqrt(2 * pi)", solutionSteps: ["exp(0) = 1.", "Divide by sqrt(2*pi)."], finalResult: "≈ 0.3989." },
      { title: "Expectation Linearity", situation: "Find E[2X + 3Y] when E[X]=1, E[Y]=4.", mathOrLogic: "2E[X] + 3E[Y] = 2 + 12 = 14", solutionSteps: ["Expectation is always linear, even if X, Y are dependent."], finalResult: "14." },
    ],
    practice: [
      makePractice("pbd-1", "Bayes Posterior", "easy", "Implement `bayes(prior, sens, fpr)`.", "Use total probability in denominator.", "def bayes(prior, sens, fpr):\n    pass\n", "def bayes(prior, sens, fpr):\n    return (sens * prior) / (sens * prior + fpr * (1 - prior))\n", "Rare event", "assert abs(bayes(0.01, 0.99, 0.05) - (0.0099 / 0.0594)) < 1e-6", "50/50 fair", "assert abs(bayes(0.5, 0.8, 0.2) - 0.8) < 1e-9"),
      makePractice("pbd-2", "Gaussian PDF", "easy", "Compute normal PDF `normal_pdf(x, mu=0, sigma=1)`.", "1/(sigma*sqrt(2*pi)) * exp(-0.5*((x-mu)/sigma)^2)", "import math\ndef normal_pdf(x, mu=0.0, sigma=1.0):\n    pass\n", "import math\ndef normal_pdf(x, mu=0.0, sigma=1.0):\n    z = (x - mu) / sigma\n    return math.exp(-0.5 * z * z) / (sigma * math.sqrt(2.0 * math.pi))\n", "Standard normal at 0", "assert abs(normal_pdf(0.0) - 0.39894228) < 1e-6", "Shifted", "assert abs(normal_pdf(5.0, 5.0, 2.0) - normal_pdf(0.0, 0.0, 2.0)) < 1e-9"),
      makePractice("pbd-3", "Entropy in Bits", "medium", "Compute Shannon entropy `-sum(p * log2(p))` ignoring `p == 0`.", "Use `math.log2` for positive p.", "import math\ndef entropy(probs):\n    pass\n", "import math\ndef entropy(probs):\n    return -sum(p * math.log2(p) for p in probs if p > 0)\n", "Fair coin", "assert abs(entropy([0.5, 0.5]) - 1.0) < 1e-9", "Certain outcome", "assert abs(entropy([1.0, 0.0])) < 1e-9"),
      makePractice("pbd-4", "KL Divergence", "medium", "Compute `KL(P || Q) = sum(p * log(p / q))` (natural log) for positive `p`.", "Skip terms where `p == 0`.", "import math\ndef kl_div(P, Q):\n    pass\n", "import math\ndef kl_div(P, Q):\n    return sum(p * math.log(p / q) for p, q in zip(P, Q) if p > 0)\n", "Identical", "assert abs(kl_div([0.4, 0.6], [0.4, 0.6])) < 1e-12", "Different", "assert kl_div([0.9, 0.1], [0.5, 0.5]) > 0"),
      makePractice("pbd-5", "Naive Bayes Prediction", "hard", "Given class priors and binary feature likelihoods `P(f_i=1|c)`, return predicted class index for binary vector `x` using log-sum.", "Use `math.log` to avoid underflow.", "import math\ndef nb_predict(priors, likelihoods, x):\n    pass\n", "import math\ndef nb_predict(priors, likelihoods, x):\n    best_c, best_s = 0, float('-inf')\n    for c, prior in enumerate(priors):\n        s = math.log(prior)\n        for xi, p in zip(x, likelihoods[c]):\n            s += math.log(p if xi == 1 else (1.0 - p))\n        if s > best_s:\n            best_s, best_c = s, c\n    return best_c\n", "Class 1 favored", "assert nb_predict([0.5, 0.5], [[0.1, 0.2], [0.8, 0.9]], [1, 1]) == 1", "Class 0 favored", "assert nb_predict([0.5, 0.5], [[0.1, 0.2], [0.8, 0.9]], [0, 0]) == 0"),
    ],
    commonMistakes: ["Confusing P(A|B) with P(B|A).", "Multiplying tiny probabilities directly instead of adding log-probabilities."],
    quiz: [{ question: "Why do we sum log-probabilities in Naive Bayes?", options: ["Logs make probabilities > 1", "To prevent floating-point underflow from multiplying small numbers", "Logs remove the prior", "To ignore independence"], correctIndex: 1, explanation: "Multiplying hundreds of small probabilities underflows to 0.0; log-sum stays stable." }],
    cheatSheet: ["P(H|E) = P(E|H)P(H)/P(E)", "H(P) = -sum p log2 p", "Use log-probs in products"],
    interviewQuestions: ["Explain the base rate fallacy with an example.", "Why is KL divergence asymmetric?"],
  }),

  buildConcept({
    slug: "statistics-mle-hypothesis",
    title: "Statistics, MLE & Hypothesis Testing",
    subtitle: "Estimating parameters from data via Maximum Likelihood and testing claims with p-values.",
    trackId: "mathematics",
    moduleNumber: 4,
    order: 6,
    difficulty: "intermediate",
    estimatedMinutes: 25,
    prerequisites: ["probability-bayes-distributions"],
    nextConceptSlug: "convex-optimization-adam",
    intuition: "Maximum Likelihood Estimation (MLE) asks: which parameter value makes the observed data most probable? Minimizing cross-entropy or MSE is mathematically identical to MLE under Bernoulli or Gaussian noise.",
    realWorldExample: "An A/B test comparing click-through rates of two ML models uses a z-score / p-value to decide if the lift is real or random noise.",
    formalMath: "\\hat{\\theta}_{\\text{MLE}} = \\arg\\max_\\theta \\sum_{i=1}^n \\log p(x_i \\mid \\theta), \\qquad z = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}}",
    mathDefinitions: [
      { symbol: "\\hat{\\theta}_{\\text{MLE}}", meaning: "Parameter maximizing log-likelihood of data" },
      { symbol: "s / \\sqrt{n}", meaning: "Standard error of the sample mean" },
      { symbol: "p\\text{-value}", meaning: "Probability of observing a statistic at least as extreme under H0" },
    ],
    diagramMermaid: `flowchart LR
  DATA["Observed Sample"] --> LL["Log-Likelihood sum log p(x|θ)"]
  LL --> MAX["Maximize θ -> MLE"]
  DATA --> SE["Compute z = (mean - μ0)/SE"]`,
    flowchartSteps: [
      { id: "n1", label: "Compute sample mean & std", detail: "Estimate mu_hat and standard error" },
      { id: "n2", label: "Evaluate log-likelihood", detail: "Sum log probabilities across samples" },
      { id: "n3", label: "Compute z-statistic", detail: "(mean - mu0) / (std / sqrt(n))" },
    ],
    pseudocode: [
      "function z_test(mean, mu0, std, n):",
      "  se = std / sqrt(n)",
      "  z = (mean - mu0) / se",
      "  return z",
    ],
    params: [
      { key: "mean", label: "Sample Mean", min: -2, max: 5, step: 0.2, defaultValue: 1.2 },
      { key: "n", label: "Sample Size n", min: 4, max: 100, step: 4, defaultValue: 25 },
      { key: "std", label: "Std Dev", min: 0.5, max: 3, step: 0.5, defaultValue: 2 },
    ],
    buildTrace: (p) => {
      const mean = p.mean ?? 1.2, n = Math.round(p.n ?? 25), std = p.std ?? 2;
      const se = std / Math.sqrt(n), z = mean / se;
      return [
        { step: 0, pseudocodeLine: 1, flowchartNodeId: "n1", explanation: `Sample mean=${mean}, std=${std}, n=${n} (H0: mu=0).`, variables: { mean, std, n } },
        { step: 1, pseudocodeLine: 2, flowchartNodeId: "n2", explanation: `Standard error SE = ${se.toFixed(3)}.`, variables: { se: Number(se.toFixed(3)) } },
        { step: 2, pseudocodeLine: 3, flowchartNodeId: "n3", explanation: `z = ${z.toFixed(3)} (|z|>1.96 => p<0.05).`, variables: { z: Number(z.toFixed(3)), sig_05: Math.abs(z) > 1.96 ? 1 : 0 } },
      ];
    },
    scratchCode: `import numpy as np

flips = np.array([1, 1, 0, 1, 1, 0, 1, 1, 1, 0])
p_mle = flips.mean()
print("Bernoulli MLE p_hat:", float(p_mle))`,
    libraryCode: `import numpy as np

x = np.array([2.1, 2.5, 1.9, 2.8, 2.3])
z = (x.mean() - 2.0) / (x.std(ddof=1) / np.sqrt(len(x)))
print("t/z statistic:", round(float(z), 4))`,
    appliedQuestions: [
      { title: "Gaussian MLE", situation: "Find MLE for mu and sigma^2 from sample x.", mathOrLogic: "mu_hat = mean(x), sigma^2_hat = mean((x - mu_hat)^2)", solutionSteps: ["Differentiate log-likelihood w.r.t. mu and sigma^2.", "Set to 0."], finalResult: "MLE variance divides by n (slightly biased vs n-1)." },
      { title: "Why MSE = Gaussian MLE", situation: "Linear regression y ~ N(w^T x, sigma^2).", mathOrLogic: "-log L proportional to sum (y - w^T x)^2", solutionSteps: ["Take negative log of Gaussian density.", "Drop constant terms."], finalResult: "Minimizing MSE maximizes Gaussian likelihood." },
      { title: "Multiple Testing", situation: "You run 20 A/B tests at alpha=0.05.", mathOrLogic: "1 - 0.95^20 ≈ 64% chance of >=1 false positive", solutionSteps: ["Apply Bonferroni correction alpha/20 = 0.0025."], finalResult: "Controls family-wise false discoveries." },
    ],
    practice: [
      makePractice("smh-1", "Bernoulli MLE", "easy", "Given binary list `flips`, return MLE probability `p_hat`.", "Mean of 0/1 values.", "def bernoulli_mle(flips):\n    pass\n", "def bernoulli_mle(flips):\n    return sum(flips) / len(flips)\n", "7 heads in 10", "assert bernoulli_mle([1]*7 + [0]*3) == 0.7", "All tails", "assert bernoulli_mle([0, 0, 0]) == 0.0"),
      makePractice("smh-2", "Sample vs MLE Variance", "easy", "Return `(var_mle, var_unbiased)` dividing by `n` and `n-1`.", "Compute mean, then sum squared deviations.", "def variances(x):\n    pass\n", "def variances(x):\n    m = sum(x) / len(x)\n    ss = sum((v - m) ** 2 for v in x)\n    return (ss / len(x), ss / (len(x) - 1))\n", "Simple list", "assert variances([1.0, 3.0]) == (1.0, 2.0)", "Uniform", "assert variances([2.0, 2.0, 2.0]) == (0.0, 0.0)"),
      makePractice("smh-3", "Z-Statistic", "medium", "Compute `(mean(x) - mu0) / (std(x, ddof=1) / sqrt(n))`.", "Use `ddof=1`.", "import numpy as np\ndef z_stat(x, mu0):\n    pass\n", "import numpy as np\ndef z_stat(x, mu0):\n    arr = np.asarray(x, dtype=float)\n    se = arr.std(ddof=1) / np.sqrt(len(arr))\n    return float((arr.mean() - mu0) / se)\n", "Zero diff", "assert abs(z_stat([1.0, 2.0, 3.0], 2.0)) < 1e-12", "Positive diff", "assert z_stat([10.0, 12.0, 14.0], 8.0) > 0"),
      makePractice("smh-4", "Bernoulli Log-Likelihood", "medium", "Return sum of `y*log(p) + (1-y)*log(1-p)`.", "Use `math.log`.", "import math\ndef bernoulli_ll(ys, p):\n    pass\n", "import math\ndef bernoulli_ll(ys, p):\n    return sum(y * math.log(p) + (1 - y) * math.log(1 - p) for y in ys)\n", "Fair coin", "assert abs(bernoulli_ll([1, 0], 0.5) - 2*math.log(0.5)) < 1e-12", "Biased", "assert bernoulli_ll([1, 1], 0.8) > bernoulli_ll([1, 1], 0.2)"),
      makePractice("smh-5", "Bootstrap Mean CI", "hard", "Compute 95% bootstrap percentile CI `(low, high)` for `x` with fixed seed.", "Use `np.random.default_rng(seed)` and `np.percentile(..., [2.5, 97.5])`.", "import numpy as np\ndef bootstrap_ci(x, n_boot=500, seed=0):\n    pass\n", "import numpy as np\ndef bootstrap_ci(x, n_boot=500, seed=0):\n    rng = np.random.default_rng(seed)\n    arr = np.asarray(x, dtype=float)\n    means = [rng.choice(arr, size=len(arr), replace=True).mean() for _ in range(n_boot)]\n    lo, hi = np.percentile(means, [2.5, 97.5])\n    return (float(lo), float(hi))\n", "Bracket mean", "lo, hi = bootstrap_ci([10, 11, 12, 13, 14])\nassert lo < 12.0 < hi", "Constant data", "assert bootstrap_ci([5.0, 5.0, 5.0]) == (5.0, 5.0)"),
    ],
    commonMistakes: ["Interpreting a p-value as 'the probability that H0 is true'.", "Peeking at A/B test results early and stopping as soon as p < 0.05."],
    quiz: [{ question: "Minimizing Mean Squared Error corresponds to Maximum Likelihood under which noise model?", options: ["Uniform", "Gaussian", "Poisson", "Cauchy"], correctIndex: 1, explanation: "The exponent in the Gaussian PDF is proportional to -(y - y_hat)^2." }],
    cheatSheet: ["MLE maximizes sum log p(x_i | theta)", "SE = s / sqrt(n)", "MSE <-> Gaussian MLE; Cross-Entropy <-> Bernoulli/Categorical MLE"],
    interviewQuestions: ["Difference between p-value and confidence interval?", "When is statistical significance not practical significance?"],
  }),

  buildConcept({
    slug: "convex-optimization-adam",
    title: "Convex Optimization, Momentum & Adam",
    subtitle: "Why convexity guarantees a global minimum and how adaptive optimizers navigate steep ravines.",
    trackId: "mathematics",
    moduleNumber: 4,
    order: 7,
    difficulty: "intermediate",
    estimatedMinutes: 30,
    prerequisites: ["gradient-descent"],
    nextConceptSlug: "linear-regression",
    intuition: "Vanilla gradient descent oscillates in narrow valleys. Momentum acts like a heavy ball rolling downhill, smoothing zigzags. Adam adds per-parameter adaptive learning rates using running first and second moments.",
    realWorldExample: "Training Transformers and LLMs almost universally uses AdamW (Adam with decoupled weight decay).",
    formalMath: "m_t = \\beta_1 m_{t-1} + (1-\\beta_1) g_t, \\quad v_t = \\beta_2 v_{t-1} + (1-\\beta_2) g_t^2, \\quad \\theta_t = \\theta_{t-1} - \\eta \\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t} + \\epsilon}",
    mathDefinitions: [
      { symbol: "m_t", meaning: "Exponentially decaying average of gradients (momentum)" },
      { symbol: "v_t", meaning: "Exponentially decaying average of squared gradients" },
      { symbol: "\\hat{m}_t, \\hat{v}_t", meaning: "Bias-corrected estimates dividing by (1 - beta^t)" },
    ],
    diagramMermaid: `flowchart LR
  G["Gradient g_t"] --> M["m_t = β1 m + (1-β1) g_t"]
  G --> V["v_t = β2 v + (1-β2) g_t^2"]
  M --> UPD["θ <- θ - η * m_hat / (sqrt(v_hat)+ε)"]
  V --> UPD`,
    flowchartSteps: [
      { id: "n1", label: "Compute gradient g_t", detail: "Evaluate grad f(theta) at current step t" },
      { id: "n2", label: "Update m_t and v_t", detail: "EMA of g_t and g_t^2" },
      { id: "n3", label: "Bias correction", detail: "m_hat = m_t / (1 - b1^t), v_hat = v_t / (1 - b2^t)" },
      { id: "n4", label: "Parameter step", detail: "theta -= lr * m_hat / (sqrt(v_hat) + eps)" },
    ],
    pseudocode: [
      "m = 0; v = 0",
      "for t in 1..steps:",
      "  g = grad(theta)",
      "  m = b1*m + (1-b1)*g; v = b2*v + (1-b2)*g*g",
      "  mh = m/(1-b1**t); vh = v/(1-b2**t)",
      "  theta = theta - lr * mh / (sqrt(vh) + eps)",
    ],
    params: [
      { key: "lr", label: "Learning Rate", min: 0.05, max: 0.8, step: 0.05, defaultValue: 0.2 },
      { key: "b1", label: "Beta1", min: 0.5, max: 0.95, step: 0.05, defaultValue: 0.9 },
    ],
    buildTrace: (p) => {
      const lr = p.lr ?? 0.2, b1 = p.b1 ?? 0.9, b2 = 0.999, eps = 1e-8;
      let th = 4.0, m = 0, v = 0;
      const out = [];
      for (let t = 1; t <= 4; t++) {
        const g = 2 * th;
        m = b1 * m + (1 - b1) * g;
        v = b2 * v + (1 - b2) * g * g;
        const mh = m / (1 - b1 ** t), vh = v / (1 - b2 ** t);
        th = th - lr * mh / (Math.sqrt(vh) + eps);
        out.push({
          step: t - 1,
          pseudocodeLine: 6,
          flowchartNodeId: "n4",
          explanation: `Adam step ${t}: g=${g.toFixed(2)}, theta=${th.toFixed(3)}.`,
          variables: { t, theta: Number(th.toFixed(3)), m_hat: Number(mh.toFixed(3)), v_hat: Number(vh.toFixed(3)) },
        });
      }
      return out;
    },
    scratchCode: `import math

theta, m, v = 4.0, 0.0, 0.0
lr, b1, b2, eps = 0.2, 0.9, 0.999, 1e-8
for t in range(1, 26):
    g = 2 * theta  # f(theta) = theta^2
    m = b1 * m + (1 - b1) * g
    v = b2 * v + (1 - b2) * g * g
    mh = m / (1 - b1 ** t)
    vh = v / (1 - b2 ** t)
    theta -= lr * mh / (math.sqrt(vh) + eps)
print("Final theta:", round(theta, 4))`,
    libraryCode: `import numpy as np

# Convexity check on f(x) = x^2
f = lambda x: x ** 2
x, y, lam = 1.0, 3.0, 0.4
lhs = f(lam * x + (1 - lam) * y)
rhs = lam * f(x) + (1 - lam) * f(y)
print("Convex holds:", lhs <= rhs, round(lhs, 3), "<=", round(rhs, 3))`,
    appliedQuestions: [
      { title: "Why Bias Correction?", situation: "At t=1, m_0=0 biases m_1 toward 0.", mathOrLogic: "E[m_1] = (1 - b1) E[g_1]", solutionSteps: ["Divide m_t by (1 - b1^t).", "At t=1, divides by (1-b1) to unbias."], finalResult: "Prevents tiny first steps." },
      { title: "Convexity Definition", situation: "Check if f(x) = x^2 is convex.", mathOrLogic: "f''(x) = 2 >= 0 everywhere", solutionSteps: ["Second derivative is non-negative."], finalResult: "Any local minimum is global." },
      { title: "Adam vs AdamW", situation: "Why decouple weight decay from Adam?", mathOrLogic: "theta -= lr*(adam_step + wd*theta)", solutionSteps: ["In L2 reg, gradient wd*theta gets scaled by 1/sqrt(v_t).", "AdamW applies decay directly to weights."], finalResult: "Better generalization in deep learning." },
    ],
    practice: [
      makePractice("coa-1", "Convexity Tester", "easy", "Return True if `f(lam*x + (1-lam)*y) <= lam*f(x) + (1-lam)*f(y)`.", "Direct Jensen check.", "def is_convex_pair(f, x, y, lam=0.5):\n    pass\n", "def is_convex_pair(f, x, y, lam=0.5):\n    return f(lam * x + (1 - lam) * y) <= lam * f(x) + (1 - lam) * f(y) + 1e-12\n", "x^2 is convex", "assert is_convex_pair(lambda x: x*x, -2.0, 3.0, 0.3)", "-x^2 is not", "assert not is_convex_pair(lambda x: -x*x, -2.0, 2.0, 0.5)"),
      makePractice("coa-2", "Momentum Update", "easy", "Run 1 step of classical momentum: `v = mu*v + g; theta -= lr*v`. Return `(theta, v)`.", "Update velocity first, then theta.", "def momentum_step(theta, v, g, lr=0.1, mu=0.9):\n    pass\n", "def momentum_step(theta, v, g, lr=0.1, mu=0.9):\n    v_new = mu * v + g\n    return (theta - lr * v_new, v_new)\n", "Step 1", "th, v = momentum_step(5.0, 0.0, 2.0, 0.1, 0.9)\nassert abs(th - 4.8) < 1e-9 and abs(v - 2.0) < 1e-9", "Step 2", "th, v = momentum_step(4.8, 2.0, 2.0, 0.1, 0.9)\nassert abs(v - 3.8) < 1e-9"),
      makePractice("coa-3", "Single Adam Step", "medium", "Implement `adam_step(theta, m, v, g, t, lr=0.1, b1=0.9, b2=0.999, eps=1e-8)` returning `(theta, m, v)`.", "Apply bias correction before dividing.", "import math\ndef adam_step(theta, m, v, g, t, lr=0.1, b1=0.9, b2=0.999, eps=1e-8):\n    pass\n", "import math\ndef adam_step(theta, m, v, g, t, lr=0.1, b1=0.9, b2=0.999, eps=1e-8):\n    m = b1 * m + (1.0 - b1) * g\n    v = b2 * v + (1.0 - b2) * g * g\n    mh = m / (1.0 - b1 ** t)\n    vh = v / (1.0 - b2 ** t)\n    theta = theta - lr * mh / (math.sqrt(vh) + eps)\n    return (theta, m, v)\n", "First step moves by ~lr", "th, m, v = adam_step(2.0, 0.0, 0.0, 4.0, 1, lr=0.1)\nassert abs(th - 1.9) < 1e-5", "Zero grad keeps theta", "th, m, v = adam_step(2.0, 0.0, 0.0, 0.0, 1)\nassert th == 2.0"),
      makePractice("coa-4", "Minimize Quadratic with Adam", "medium", "Run `steps` of Adam on `f(x) = (x - 3)**2` starting at `0.0`.", "Gradient is `2*(x - 3)`.", "import math\ndef solve_adam(steps=100, lr=0.2):\n    pass\n", "import math\ndef solve_adam(steps=100, lr=0.2):\n    x, m, v = 0.0, 0.0, 0.0\n    for t in range(1, steps + 1):\n        g = 2.0 * (x - 3.0)\n        m = 0.9 * m + 0.1 * g\n        v = 0.999 * v + 0.001 * g * g\n        mh = m / (1.0 - 0.9 ** t)\n        vh = v / (1.0 - 0.999 ** t)\n        x -= lr * mh / (math.sqrt(vh) + 1e-8)\n    return x\n", "Converges near 3", "assert abs(solve_adam(200, 0.2) - 3.0) < 0.05", "Moves positive", "assert solve_adam(5, 0.2) > 0.5"),
      makePractice("coa-5", "Cosine Annealing LR", "hard", "Return learning rate at step `t` of `T` from `lr_max` to `lr_min`.", "lr_min + 0.5*(lr_max - lr_min)*(1 + cos(pi*t/T))", "import math\ndef cosine_lr(t, T, lr_max, lr_min=0.0):\n    pass\n", "import math\ndef cosine_lr(t, T, lr_max, lr_min=0.0):\n    return lr_min + 0.5 * (lr_max - lr_min) * (1.0 + math.cos(math.pi * t / T))\n", "Start at lr_max", "assert abs(cosine_lr(0, 100, 0.1, 0.01) - 0.1) < 1e-12", "End at lr_min", "assert abs(cosine_lr(100, 100, 0.1, 0.01) - 0.01) < 1e-12"),
    ],
    commonMistakes: ["Using L2 weight decay inside Adam instead of decoupled AdamW.", "Forgetting bias correction in custom Adam implementations."],
    quiz: [{ question: "Why does Adam adapt the learning rate per parameter?", options: ["Using the EMA of squared gradients v_t", "By randomizing lr each epoch", "By freezing half the weights", "Using the Hessian inverse"], correctIndex: 0, explanation: "Dividing by sqrt(v_hat) scales down large gradients and boosts sparse/small ones." }],
    cheatSheet: ["Convex: global min = local min", "Adam = Momentum (m_t) + RMSProp (v_t) + bias correction", "AdamW decouples weight decay"],
    interviewQuestions: ["Why does Adam often need a smaller weight decay or AdamW?", "Compare SGD+Momentum vs Adam for generalization."],
  }),
];
