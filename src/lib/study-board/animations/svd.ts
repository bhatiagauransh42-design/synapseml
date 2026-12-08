import {
  drawChalkArrow,
  drawChalkLine,
  drawChalkText,
  drawEraserWipe,
  drawSlateBackground,
} from "../chalk-renderer.ts";
import type { ChalkAnimationModule, ChalkRenderCache } from "../types.ts";
import {
  IDENTITY_MATRIX,
  interpolateMatrix,
  transformPoint,
  type Matrix2x2,
  type Vec2,
} from "./matrix-linear-transform.ts";

export interface Svd2x2Result {
  U: Matrix2x2;
  sigma1: number;
  sigma2: number;
  Sigma: Matrix2x2;
  V: Matrix2x2;
  Vt: Matrix2x2;
}

export function transposeMat2(m: Matrix2x2): Matrix2x2 {
  return { a: m.a, b: m.c, c: m.b, d: m.d };
}

export function multiplyMat2(x: Matrix2x2, y: Matrix2x2): Matrix2x2 {
  return {
    a: x.a * y.a + x.b * y.c,
    b: x.a * y.b + x.b * y.d,
    c: x.c * y.a + x.d * y.c,
    d: x.c * y.b + x.d * y.d,
  };
}

/**
 * Analytic 2x2 Singular Value Decomposition A = U * Sigma * V^T.
 * Guarantees U^T U = I, V^T V = I, sigma1 >= sigma2 >= 0, and U*Sigma*V^T = A.
 */
export function computeSvd2x2(A: Matrix2x2): Svd2x2Result {
  // M = A^T A (symmetric PSD)
  const m11 = A.a * A.a + A.c * A.c;
  const m12 = A.a * A.b + A.c * A.d;
  const m22 = A.b * A.b + A.d * A.d;

  const trace = m11 + m22;
  const diff = m11 - m22;
  const radius = Math.hypot(diff, 2 * m12);

  const l1 = Math.max(0, 0.5 * (trace + radius));
  const l2 = Math.max(0, 0.5 * (trace - radius));
  const sigma1 = Math.sqrt(l1);
  const sigma2 = Math.sqrt(l2);

  let thetaV = 0;
  if (Math.abs(m12) > 1e-13) {
    thetaV = 0.5 * Math.atan2(2 * m12, diff);
  } else if (m11 < m22) {
    thetaV = Math.PI * 0.5;
  }

  const cv = Math.cos(thetaV);
  const sv = Math.sin(thetaV);
  const V: Matrix2x2 = { a: cv, b: -sv, c: sv, d: cv };
  const Vt = transposeMat2(V);

  const av1 = transformPoint(A, { x: V.a, y: V.c });
  const av2 = transformPoint(A, { x: V.b, y: V.d });

  let u1: Vec2 = sigma1 > 1e-11 ? { x: av1.x / sigma1, y: av1.y / sigma1 } : { x: 1, y: 0 };
  const u1Len = Math.hypot(u1.x, u1.y);
  if (u1Len > 1e-12) {
    u1 = { x: u1.x / u1Len, y: u1.y / u1Len };
  }

  let u2: Vec2;
  if (sigma2 > 1e-11) {
    u2 = { x: av2.x / sigma2, y: av2.y / sigma2 };
    const u2Len = Math.hypot(u2.x, u2.y);
    if (u2Len > 1e-12) {
      u2 = { x: u2.x / u2Len, y: u2.y / u2Len };
    }
  } else {
    u2 = { x: -u1.y, y: u1.x };
  }

  const U: Matrix2x2 = { a: u1.x, b: u2.x, c: u1.y, d: u2.y };
  const Sigma: Matrix2x2 = { a: sigma1, b: 0, c: 0, d: sigma2 };

  return { U, sigma1, sigma2, Sigma, V, Vt };
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function fmt(n: number): string {
  const rounded = Math.abs(n) < 0.005 ? 0 : n;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(2).replace(/\.?0+$/, "");
}

function drawTransformedCircle(
  ctx: CanvasRenderingContext2D,
  strokeId: string,
  ox: number,
  oy: number,
  scale: number,
  m: Matrix2x2,
  color: "ivory" | "gold" | "vermilion" | "jade",
  segments = 42
): void {
  for (let i = 0; i < segments; i += 1) {
    const t0 = (i / segments) * Math.PI * 2;
    const t1 = ((i + 1) / segments) * Math.PI * 2;
    const p0 = transformPoint(m, { x: Math.cos(t0), y: Math.sin(t0) });
    const p1 = transformPoint(m, { x: Math.cos(t1), y: Math.sin(t1) });
    drawChalkLine(
      ctx,
      `${strokeId}:${i}`,
      ox + p0.x * scale,
      oy - p0.y * scale,
      ox + p1.x * scale,
      oy - p1.y * scale,
      color,
      1,
      1.7
    );
  }
}

export const svdAnimation: ChalkAnimationModule = {
  id: "svd",
  title: "Singular Value Decomposition (SVD)",
  subtitle: "Decomposing any matrix A = U Σ Vᵀ into rotation, scaling, and rotation",
  topicSlug: "linear-algebra",
  defaultParams: {
    a: 1.4,
    b: 0.8,
    c: -0.4,
    d: 1.1,
  },
  params: [
    { key: "a", label: "a (A₁₁)", min: -2.2, max: 2.2, step: 0.1, defaultValue: 1.4, group: "Matrix A" },
    { key: "b", label: "b (A₁₂)", min: -2.2, max: 2.2, step: 0.1, defaultValue: 0.8, group: "Matrix A" },
    { key: "c", label: "c (A₂₁)", min: -2.2, max: 2.2, step: 0.1, defaultValue: -0.4, group: "Matrix A" },
    { key: "d", label: "d (A₂₂)", min: -2.2, max: 2.2, step: 0.1, defaultValue: 1.1, group: "Matrix A" },
  ],
  steps: [
    {
      id: "svd-vt",
      title: "1. Right Singular Rotation Vᵀ",
      explanation: "First, Vᵀ rotates the orthogonal input basis v₁, v₂ onto the coordinate axes.",
    },
    {
      id: "svd-sigma",
      title: "2. Singular Value Stretch Σ",
      explanation: "Next, Σ scales the axes by singular values σ₁ and σ₂ to form an axis-aligned ellipse.",
    },
    {
      id: "svd-u",
      title: "3. Left Singular Rotation U",
      explanation: "Finally, U rotates the stretched ellipse into its final orientation A = UΣVᵀ.",
    },
    {
      id: "svd-rank1",
      title: "4. Rank-1 vs Full Reconstruction",
      explanation: "Keeping only σ₁u₁v₁ᵀ captures the dominant direction; adding σ₂u₂v₂ᵀ recovers A exactly.",
    },
  ],

  drawStep(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    stepIndex: number,
    stepProgress: number,
    params: Record<string, number>,
    eraserProgress: number,
    cache: ChalkRenderCache
  ): void {
    const slate = drawSlateBackground(ctx, width, height, cache);
    const A: Matrix2x2 = {
      a: params.a ?? 1.4,
      b: params.b ?? 0.8,
      c: params.c ?? -0.4,
      d: params.d ?? 1.1,
    };
    const { U, sigma1, sigma2, Sigma, V, Vt } = computeSvd2x2(A);

    const ox = width * 0.42;
    const oy = height * 0.54;
    const scale = Math.max(34, Math.min(width, height) * 0.14);
    const toScreen = (v: Vec2): readonly [number, number] => [ox + v.x * scale, oy - v.y * scale];
    const p = clamp01(stepProgress);

    ctx.save();
    ctx.globalAlpha = 0.35;
    drawChalkLine(ctx, "svd-ax", ox - 2.6 * scale, oy, ox + 2.6 * scale, oy, "ivory", 1, 1.2);
    drawChalkLine(ctx, "svd-ay", ox, oy + 2.2 * scale, ox, oy - 2.2 * scale, "ivory", 1, 1.2);
    ctx.restore();

    const v1: Vec2 = { x: V.a, y: V.c };
    const v2: Vec2 = { x: V.b, y: V.d };

    if (stepIndex === 0) {
      const t = easeInOutCubic(clamp01((p - 0.1) / 0.8));
      const M = interpolateMatrix(IDENTITY_MATRIX, Vt, t);
      drawTransformedCircle(ctx, "svd-c0", ox, oy, scale, M, "jade");

      const p1 = toScreen(transformPoint(M, v1));
      const p2 = toScreen(transformPoint(M, v2));
      drawChalkArrow(ctx, "svd-v1-0", ox, oy, p1[0], p1[1], "gold", 1, 2.8);
      drawChalkArrow(ctx, "svd-v2-0", ox, oy, p2[0], p2[1], "ivory", 1, 2.6);
      drawChalkText(ctx, "Vᵀv₁", p1[0] + 8, p1[1] - 6, "gold", 14, "left");
      drawChalkText(ctx, "Vᵀv₂", p2[0] + 8, p2[1] - 6, "ivory", 14, "left");
    } else if (stepIndex === 1) {
      const t = easeInOutCubic(clamp01((p - 0.1) / 0.8));
      const SigmaVt = multiplyMat2(Sigma, Vt);
      const M = interpolateMatrix(Vt, SigmaVt, t);

      ctx.save();
      ctx.globalAlpha = 0.25;
      drawTransformedCircle(ctx, "svd-c1-ref", ox, oy, scale, Vt, "ivory");
      ctx.restore();

      drawTransformedCircle(ctx, "svd-c1", ox, oy, scale, M, "vermilion");

      const p1 = toScreen(transformPoint(M, v1));
      const p2 = toScreen(transformPoint(M, v2));
      drawChalkArrow(ctx, "svd-s1", ox, oy, p1[0], p1[1], "vermilion", 1, 3);
      drawChalkArrow(ctx, "svd-s2", ox, oy, p2[0], p2[1], "jade", 1, 2.8);
      drawChalkText(ctx, `σ₁ = ${fmt(sigma1)}`, p1[0] + 8, p1[1] - 6, "vermilion", 14, "left");
      drawChalkText(ctx, `σ₂ = ${fmt(sigma2)}`, p2[0] + 8, p2[1] - 6, "jade", 14, "left");
    } else if (stepIndex === 2) {
      const t = easeInOutCubic(clamp01((p - 0.1) / 0.8));
      const SigmaVt = multiplyMat2(Sigma, Vt);
      const M = interpolateMatrix(SigmaVt, A, t);

      ctx.save();
      ctx.globalAlpha = 0.24;
      drawTransformedCircle(ctx, "svd-c2-ref", ox, oy, scale, SigmaVt, "vermilion");
      ctx.restore();

      drawTransformedCircle(ctx, "svd-c2", ox, oy, scale, M, "gold");

      const p1 = toScreen(transformPoint(M, v1));
      const p2 = toScreen(transformPoint(M, v2));
      drawChalkArrow(ctx, "svd-u1", ox, oy, p1[0], p1[1], "gold", 1, 3);
      drawChalkArrow(ctx, "svd-u2", ox, oy, p2[0], p2[1], "jade", 1, 2.8);
      drawChalkText(ctx, "σ₁u₁", p1[0] + 8, p1[1] - 6, "gold", 15, "left");
      drawChalkText(ctx, "σ₂u₂", p2[0] + 8, p2[1] - 6, "jade", 15, "left");
    } else {
      // Rank-1 vs full
      const rank1Mat: Matrix2x2 = {
        a: sigma1 * U.a * V.a,
        b: sigma1 * U.a * V.c,
        c: sigma1 * U.c * V.a,
        d: sigma1 * U.c * V.c,
      };
      const t = easeInOutCubic(clamp01((p - 0.15) / 0.75));
      const M = interpolateMatrix(rank1Mat, A, t);

      drawTransformedCircle(ctx, "svd-c3-full", ox, oy, scale, A, "ivory");
      drawTransformedCircle(ctx, "svd-c3-blend", ox, oy, scale, M, "gold");

      const u1Tip = toScreen({ x: sigma1 * U.a, y: sigma1 * U.c });
      const u2Tip = toScreen({ x: sigma2 * U.b, y: sigma2 * U.d });
      drawChalkArrow(ctx, "svd-r1", ox, oy, u1Tip[0], u1Tip[1], "gold", 1, 3.1);
      drawChalkArrow(ctx, "svd-r2", ox, oy, u2Tip[0], u2Tip[1], "vermilion", t, 2.6);
      drawChalkText(ctx, "σ₁u₁ (rank-1)", u1Tip[0] + 8, u1Tip[1] - 6, "gold", 14, "left");
    }

    const rx = width - 246;
    const ry = 26;
    drawChalkText(ctx, "A = U Σ Vᵀ", rx, ry + 20, "ivory", 17, "left");
    drawChalkText(ctx, `σ₁ = ${fmt(sigma1)}`, rx, ry + 50, "gold", 16, "left");
    drawChalkText(ctx, `σ₂ = ${fmt(sigma2)}`, rx, ry + 76, "jade", 16, "left");
    drawChalkText(ctx, `cond(A) = ${sigma2 > 1e-4 ? fmt(sigma1 / sigma2) : "∞"}`, rx, ry + 104, "vermilion", 14, "left");

    if (eraserProgress > 0) {
      drawEraserWipe(ctx, slate, width, height, eraserProgress);
    }
  },
};
