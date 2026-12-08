import assert from "node:assert/strict";
import test from "node:test";
import { computeBayes } from "../../src/lib/study-board/animations/bayes-theorem.ts";
import { computeEigen2x2 } from "../../src/lib/study-board/animations/eigenvectors.ts";
import {
  computeLoss,
  stepGradientDescent,
} from "../../src/lib/study-board/animations/gradient-descent.ts";
import {
  IDENTITY_MATRIX,
  computeDeterminant,
  interpolateMatrix,
  transformPoint,
} from "../../src/lib/study-board/animations/matrix-linear-transform.ts";
import {
  computeSvd2x2,
  multiplyMat2,
  transposeMat2,
} from "../../src/lib/study-board/animations/svd.ts";
import {
  STUDY_BOARD_REGISTRY,
  getStudyBoardById,
  getStudyBoardByTopicSlug,
} from "../../src/lib/study-board/registry.ts";

function assertClose(actual: number, expected: number, eps = 1e-9): void {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `Expected ${actual} to be within ${eps} of ${expected}`
  );
}

test("transformPoint computes 2x2 matrix-vector product accurately", () => {
  const A = { a: 2, b: -1, c: 0.5, d: 3 };
  const p = { x: 4, y: -2 };
  const result = transformPoint(A, p);
  assertClose(result.x, 10);
  assertClose(result.y, -4);
});

test("interpolateMatrix smoothly blends from I to A at t=0, t=0.5, t=1", () => {
  const A = { a: 3, b: 2, c: -4, d: 5 };

  const m0 = interpolateMatrix(IDENTITY_MATRIX, A, 0);
  assert.deepEqual(m0, IDENTITY_MATRIX);

  const mHalf = interpolateMatrix(IDENTITY_MATRIX, A, 0.5);
  assertClose(mHalf.a, 2);
  assertClose(mHalf.b, 1);
  assertClose(mHalf.c, -2);
  assertClose(mHalf.d, 3);

  const m1 = interpolateMatrix(IDENTITY_MATRIX, A, 1);
  assert.deepEqual(m1, A);
});

test("linearity holds: A(alpha*u + beta*v) = alpha*A(u) + beta*A(v)", () => {
  const A = { a: 1.4, b: -0.8, c: 0.6, d: 2.1 };
  const u = { x: 1.5, y: -2.2 };
  const v = { x: -0.7, y: 3.1 };
  const alpha = 2.5;
  const beta = -1.3;

  const combined = {
    x: alpha * u.x + beta * v.x,
    y: alpha * u.y + beta * v.y,
  };
  const lhs = transformPoint(A, combined);

  const au = transformPoint(A, u);
  const av = transformPoint(A, v);
  const rhs = {
    x: alpha * au.x + beta * av.x,
    y: alpha * au.y + beta * av.y,
  };

  assertClose(lhs.x, rhs.x);
  assertClose(lhs.y, rhs.y);
});

test("computeDeterminant matches rotation (det = 1), shear (det = 1), and reflection (det < 0)", () => {
  const theta = Math.PI / 5;
  const rotation = {
    a: Math.cos(theta),
    b: -Math.sin(theta),
    c: Math.sin(theta),
    d: Math.cos(theta),
  };
  assertClose(computeDeterminant(rotation), 1);

  const shear = { a: 1, b: 1.75, c: 0, d: 1 };
  assertClose(computeDeterminant(shear), 1);

  const reflection = { a: 1, b: 0, c: 0, d: -1 };
  assertClose(computeDeterminant(reflection), -1);
});

test("computeEigen2x2 satisfies Av = lambda * v for real symmetric/diagonalizable matrices", () => {
  const A = { a: 1.5, b: 0.5, c: 0.5, d: 1.2 };
  const eigen = computeEigen2x2(A);
  assert.equal(eigen.hasRealEigenvalues, true);
  assert.equal(eigen.eigenvalues.length, 2);

  for (let i = 0; i < 2; i += 1) {
    const lambda = eigen.eigenvalues[i];
    const v = eigen.eigenvectors[i];
    const av = transformPoint(A, v);
    assertClose(av.x, lambda * v.x);
    assertClose(av.y, lambda * v.y);
    assertClose(Math.hypot(v.x, v.y), 1);
  }
});

test("computeSvd2x2 reconstructs A = U * Sigma * V^T to < 1e-9 with orthonormal U and V", () => {
  const cases = [
    { a: 1.4, b: 0.8, c: -0.4, d: 1.1 },
    { a: 2.0, b: -1.5, c: 0.9, d: 0.3 },
    { a: 1.0, b: 2.0, c: 0.5, d: 1.0 }, // rank-1 singular matrix
    { a: 0, b: -1, c: 1, d: 0 }, // pure rotation
  ];

  for (const A of cases) {
    const { U, Sigma, Vt, V, sigma1, sigma2 } = computeSvd2x2(A);
    assert.ok(sigma1 >= sigma2 && sigma2 >= 0);

    const UtU = multiplyMat2(transposeMat2(U), U);
    assertClose(UtU.a, 1);
    assertClose(UtU.b, 0);
    assertClose(UtU.c, 0);
    assertClose(UtU.d, 1);

    const VtV = multiplyMat2(transposeMat2(V), V);
    assertClose(VtV.a, 1);
    assertClose(VtV.b, 0);
    assertClose(VtV.c, 0);
    assertClose(VtV.d, 1);

    const recon = multiplyMat2(U, multiplyMat2(Sigma, Vt));
    assertClose(recon.a, A.a);
    assertClose(recon.b, A.b);
    assertClose(recon.c, A.c);
    assertClose(recon.d, A.d);
  }
});

test("stepGradientDescent decreases quadratic loss for stable learning rate", () => {
  const alpha = 1.0;
  const beta = 3.2;
  const eta = 0.25;
  const theta0 = { t1: 2.2, t2: 1.6 };
  const loss0 = computeLoss(theta0.t1, theta0.t2, alpha, beta);
  const theta1 = stepGradientDescent(theta0, eta, alpha, beta);
  const loss1 = computeLoss(theta1.t1, theta1.t2, alpha, beta);
  assert.ok(loss1 < loss0, `Expected ${loss1} < ${loss0}`);
});

test("computeBayes normalizes posterior probabilities to 1 and matches Bayes rule", () => {
  const res = computeBayes(0.25, 0.85, 0.15);
  assertClose(res.posteriorH + res.posteriorNotH, 1);
  assertClose(res.evidence, 0.25 * 0.85 + 0.75 * 0.15);
  assertClose(res.posteriorH, (0.25 * 0.85) / res.evidence);
});

test("STUDY_BOARD_REGISTRY contains all 6 animations (5 math + katana-forging)", () => {
  assert.equal(STUDY_BOARD_REGISTRY.length, 6);
  const expectedIds = [
    "matrix-linear-transform",
    "eigenvectors",
    "svd",
    "gradient-descent",
    "bayes-theorem",
    "katana-forging",
  ];
  assert.deepEqual(
    STUDY_BOARD_REGISTRY.map((a) => a.id),
    expectedIds
  );
  for (const mod of STUDY_BOARD_REGISTRY) {
    assert.equal(mod.steps.length, mod.id === "katana-forging" ? 5 : 4);
    assert.ok(getStudyBoardById(mod.id));
  }
  assert.ok(getStudyBoardByTopicSlug("linear-algebra"));
  assert.ok(getStudyBoardByTopicSlug("gradient-descent"));
  assert.ok(getStudyBoardByTopicSlug("probability-stats"));
  assert.ok(getStudyBoardByTopicSlug("katana-forging"));
});
