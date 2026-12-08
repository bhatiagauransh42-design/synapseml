import assert from "node:assert/strict";
import test from "node:test";
import {
  IDENTITY_MATRIX,
  computeDeterminant,
  interpolateMatrix,
  matrixLinearTransformAnimation,
  transformPoint,
} from "../../src/lib/study-board/animations/matrix-linear-transform.ts";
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

test("STUDY_BOARD_REGISTRY contains only matrix-linear-transform with 4 steps", () => {
  assert.equal(STUDY_BOARD_REGISTRY.length, 1);
  assert.equal(STUDY_BOARD_REGISTRY[0].id, "matrix-linear-transform");
  assert.equal(STUDY_BOARD_REGISTRY[0].topicSlug, "linear-algebra");
  assert.equal(matrixLinearTransformAnimation.steps.length, 4);
  assert.ok(getStudyBoardById("matrix-linear-transform"));
  assert.ok(getStudyBoardByTopicSlug("linear-algebra"));
});
