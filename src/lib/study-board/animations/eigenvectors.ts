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

export interface Eigen2x2Result {
  hasRealEigenvalues: boolean;
  eigenvalues: number[];
  eigenvectors: Vec2[];
}

function normalizeVec(v: Vec2): Vec2 {
  const len = Math.hypot(v.x, v.y);
  if (len < 1e-12) return { x: 1, y: 0 };
  return { x: v.x / len, y: v.y / len };
}

export function computeEigen2x2(m: Matrix2x2): Eigen2x2Result {
  const trace = m.a + m.d;
  const det = m.a * m.d - m.b * m.c;
  const disc = trace * trace - 4 * det;

  if (disc < -1e-9) {
    return { hasRealEigenvalues: false, eigenvalues: [], eigenvectors: [] };
  }

  const sqrtDisc = Math.sqrt(Math.max(0, disc));
  const l1 = 0.5 * (trace + sqrtDisc);
  const l2 = 0.5 * (trace - sqrtDisc);

  const pickVector = (lambda: number, fallbackIdx: number): Vec2 => {
    if (Math.abs(m.b) > 1e-9) {
      return normalizeVec({ x: m.b, y: lambda - m.a });
    }
    if (Math.abs(m.c) > 1e-9) {
      return normalizeVec({ x: lambda - m.d, y: m.c });
    }
    if (Math.abs(m.a - lambda) < 1e-9 && fallbackIdx === 0) {
      return { x: 1, y: 0 };
    }
    if (Math.abs(m.d - lambda) < 1e-9 && fallbackIdx === 1) {
      return { x: 0, y: 1 };
    }
    return fallbackIdx === 0 ? { x: 1, y: 0 } : { x: 0, y: 1 };
  };

  const v1 = pickVector(l1, 0);
  const v2 = pickVector(l2, 1);

  return {
    hasRealEigenvalues: true,
    eigenvalues: [l1, l2],
    eigenvectors: [v1, v2],
  };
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

function drawCircleOrEllipse(
  ctx: CanvasRenderingContext2D,
  strokeId: string,
  ox: number,
  oy: number,
  scale: number,
  m: Matrix2x2,
  color: "ivory" | "vermilion" | "gold" | "jade",
  progress: number,
  segments = 40
): void {
  const count = Math.max(1, Math.floor(segments * clamp01(progress)));
  for (let i = 0; i < count; i += 1) {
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
      1.6
    );
  }
}

export const eigenvectorsAnimation: ChalkAnimationModule = {
  id: "eigenvectors",
  title: "Eigenvectors & Eigenvalues",
  subtitle: "Directions that remain invariant under linear transformation Av = λv",
  topicSlug: "linear-algebra",
  defaultParams: {
    a: 1.5,
    b: 0.5,
    c: 0.5,
    d: 1.2,
  },
  params: [
    { key: "a", label: "a (A₁₁)", min: -2.2, max: 2.2, step: 0.1, defaultValue: 1.5, group: "Matrix A" },
    { key: "b", label: "b (A₁₂)", min: -2.2, max: 2.2, step: 0.1, defaultValue: 0.5, group: "Matrix A" },
    { key: "c", label: "c (A₂₁)", min: -2.2, max: 2.2, step: 0.1, defaultValue: 0.5, group: "Matrix A" },
    { key: "d", label: "d (A₂₂)", min: -2.2, max: 2.2, step: 0.1, defaultValue: 1.2, group: "Matrix A" },
  ],
  steps: [
    {
      id: "unit-circle-vectors",
      title: "1. Vectors on the Unit Circle",
      explanation: "Most vectors rotate off their line when A acts, but special directions stay on their span.",
    },
    {
      id: "non-eigen-rotates",
      title: "2. Non-Eigenvectors Rotate Off Span",
      explanation: "Applying A deforms the unit circle into an ellipse and knocks a generic vector u off its line.",
    },
    {
      id: "eigen-invariant",
      title: "3. Eigenvectors Stay on Their Span",
      explanation: "For eigenvectors v₁, v₂, the image Avᵢ = λᵢvᵢ only stretches or flips along the same line.",
    },
    {
      id: "eigen-equation",
      title: "4. Characteristic Spectrum Av = λv",
      explanation: "Each real eigenvalue λ solves det(A − λI) = 0 and scales its eigenvector by λ.",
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
      a: params.a ?? 1.5,
      b: params.b ?? 0.5,
      c: params.c ?? 0.5,
      d: params.d ?? 1.2,
    };
    const eigen = computeEigen2x2(A);

    const ox = width * 0.42;
    const oy = height * 0.54;
    const scale = Math.max(36, Math.min(width, height) * 0.15);
    const toScreen = (v: Vec2): readonly [number, number] => [ox + v.x * scale, oy - v.y * scale];
    const p = clamp01(stepProgress);

    // Subtle axes
    ctx.save();
    ctx.globalAlpha = 0.4;
    drawChalkLine(ctx, "eig-ax", ox - 2.6 * scale, oy, ox + 2.6 * scale, oy, "ivory", 1, 1.3);
    drawChalkLine(ctx, "eig-ay", ox, oy + 2.2 * scale, ox, oy - 2.2 * scale, "ivory", 1, 1.3);
    ctx.restore();

    const genericU = normalizeVec({ x: 0.25, y: 0.97 });

    if (stepIndex === 0) {
      drawCircleOrEllipse(ctx, "eig-uc", ox, oy, scale, IDENTITY_MATRIX, "ivory", clamp01(p / 0.55));
      const vp = clamp01((p - 0.3) / 0.6);
      const uPt = toScreen(genericU);
      drawChalkArrow(ctx, "eig-u0", ox, oy, uPt[0], uPt[1], "vermilion", vp, 2.6);
      if (eigen.hasRealEigenvalues) {
        const v1Pt = toScreen(eigen.eigenvectors[0]);
        const v2Pt = toScreen(eigen.eigenvectors[1]);
        drawChalkArrow(ctx, "eig-v10", ox, oy, v1Pt[0], v1Pt[1], "gold", vp, 2.8);
        drawChalkArrow(ctx, "eig-v20", ox, oy, v2Pt[0], v2Pt[1], "jade", vp, 2.8);
        if (p > 0.75) {
          drawChalkText(ctx, "v₁", v1Pt[0] + 8, v1Pt[1] - 6, "gold", 15, "left");
          drawChalkText(ctx, "v₂", v2Pt[0] + 8, v2Pt[1] - 6, "jade", 15, "left");
        }
      }
      if (p > 0.75) {
        drawChalkText(ctx, "u", uPt[0] + 8, uPt[1] - 6, "vermilion", 15, "left");
      }
    } else if (stepIndex === 1) {
      const t = easeInOutCubic(clamp01((p - 0.1) / 0.8));
      const M = interpolateMatrix(IDENTITY_MATRIX, A, t);
      ctx.save();
      ctx.globalAlpha = 0.25;
      drawCircleOrEllipse(ctx, "eig-uc-ghost", ox, oy, scale, IDENTITY_MATRIX, "ivory", 1);
      ctx.restore();

      drawCircleOrEllipse(ctx, "eig-ell", ox, oy, scale, M, "vermilion", 1);

      const uSpan1 = toScreen({ x: -genericU.x * 2.2, y: -genericU.y * 2.2 });
      const uSpan2 = toScreen({ x: genericU.x * 2.2, y: genericU.y * 2.2 });
      ctx.save();
      ctx.globalAlpha = 0.35;
      drawChalkLine(ctx, "eig-uspan", uSpan1[0], uSpan1[1], uSpan2[0], uSpan2[1], "ivory", 1, 1.2);
      ctx.restore();

      const muPt = toScreen(transformPoint(M, genericU));
      drawChalkArrow(ctx, "eig-mu", ox, oy, muPt[0], muPt[1], "vermilion", 1, 3);
      drawChalkText(ctx, "Au (off span)", muPt[0] + 10, muPt[1] - 8, "vermilion", 14, "left");
    } else {
      ctx.save();
      ctx.globalAlpha = 0.24;
      drawCircleOrEllipse(ctx, "eig-uc-bg", ox, oy, scale, IDENTITY_MATRIX, "ivory", 1);
      ctx.restore();
      drawCircleOrEllipse(ctx, "eig-ell-final", ox, oy, scale, A, "ivory", 1);

      if (eigen.hasRealEigenvalues) {
        const [l1, l2] = eigen.eigenvalues;
        const [v1, v2] = eigen.eigenvectors;
        const t = stepIndex === 2 ? easeInOutCubic(clamp01((p - 0.1) / 0.75)) : 1;
        const M = interpolateMatrix(IDENTITY_MATRIX, A, t);

        // Span lines
        ctx.save();
        ctx.globalAlpha = 0.38;
        const s1a = toScreen({ x: -v1.x * 2.4, y: -v1.y * 2.4 });
        const s1b = toScreen({ x: v1.x * 2.4, y: v1.y * 2.4 });
        drawChalkLine(ctx, "eig-span1", s1a[0], s1a[1], s1b[0], s1b[1], "gold", 1, 1.2);
        const s2a = toScreen({ x: -v2.x * 2.4, y: -v2.y * 2.4 });
        const s2b = toScreen({ x: v2.x * 2.4, y: v2.y * 2.4 });
        drawChalkLine(ctx, "eig-span2", s2a[0], s2a[1], s2b[0], s2b[1], "jade", 1, 1.2);
        ctx.restore();

        const av1 = toScreen(transformPoint(M, v1));
        const av2 = toScreen(transformPoint(M, v2));
        drawChalkArrow(ctx, "eig-av1", ox, oy, av1[0], av1[1], "gold", 1, 3.1);
        drawChalkArrow(ctx, "eig-av2", ox, oy, av2[0], av2[1], "jade", 1, 3.1);

        drawChalkText(ctx, `Av₁ = ${fmt(l1)}v₁`, av1[0] + 10, av1[1] - 6, "gold", 15, "left");
        drawChalkText(ctx, `Av₂ = ${fmt(l2)}v₂`, av2[0] + 10, av2[1] + 16, "jade", 15, "left");
      } else {
        drawChalkText(ctx, "Complex eigenvalues (pure rotation)", ox, oy - scale * 1.4, "vermilion", 16, "center");
      }
    }

    // Live readout panel
    const rx = width - 246;
    const ry = 26;
    drawChalkText(ctx, `A = [${fmt(A.a)}, ${fmt(A.b)}; ${fmt(A.c)}, ${fmt(A.d)}]`, rx, ry + 20, "ivory", 15, "left");
    if (eigen.hasRealEigenvalues) {
      drawChalkText(ctx, `λ₁ = ${fmt(eigen.eigenvalues[0])}`, rx, ry + 50, "gold", 16, "left");
      drawChalkText(ctx, `λ₂ = ${fmt(eigen.eigenvalues[1])}`, rx, ry + 76, "jade", 16, "left");
    } else {
      drawChalkText(ctx, "λ₁, λ₂ ∈ ℂ (no real span)", rx, ry + 52, "vermilion", 14, "left");
    }

    if (eraserProgress > 0) {
      drawEraserWipe(ctx, slate, width, height, eraserProgress);
    }
  },
};
