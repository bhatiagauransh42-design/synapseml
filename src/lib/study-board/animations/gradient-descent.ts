import {
  drawChalkArrow,
  drawChalkLine,
  drawChalkText,
  drawEraserWipe,
  drawSlateBackground,
} from "../chalk-renderer.ts";
import type { ChalkAnimationModule, ChalkRenderCache } from "../types.ts";

export interface Theta2D {
  t1: number;
  t2: number;
}

export function computeLoss(t1: number, t2: number, alpha: number, beta: number): number {
  return 0.5 * (alpha * t1 * t1 + beta * t2 * t2);
}

export function computeGradient(t1: number, t2: number, alpha: number, beta: number): Theta2D {
  return {
    t1: alpha * t1,
    t2: beta * t2,
  };
}

export function stepGradientDescent(
  theta: Theta2D,
  eta: number,
  alpha: number,
  beta: number
): Theta2D {
  const grad = computeGradient(theta.t1, theta.t2, alpha, beta);
  return {
    t1: theta.t1 - eta * grad.t1,
    t2: theta.t2 - eta * grad.t2,
  };
}

export function runGradientDescentTrajectory(
  t1: number,
  t2: number,
  eta: number,
  alpha: number,
  beta: number,
  numSteps: number
): Theta2D[] {
  const path: Theta2D[] = [{ t1, t2 }];
  let cur: Theta2D = { t1, t2 };
  for (let i = 0; i < numSteps; i += 1) {
    cur = stepGradientDescent(cur, eta, alpha, beta);
    path.push(cur);
  }
  return path;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function fmt(n: number): string {
  const rounded = Math.abs(n) < 0.005 ? 0 : n;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(2).replace(/\.?0+$/, "");
}

function drawContourEllipse(
  ctx: CanvasRenderingContext2D,
  strokeId: string,
  ox: number,
  oy: number,
  scale: number,
  level: number,
  alpha: number,
  beta: number,
  progress: number
): void {
  const rx = Math.sqrt((2 * level) / Math.max(0.1, alpha));
  const ry = Math.sqrt((2 * level) / Math.max(0.1, beta));
  const segs = 36;
  const count = Math.max(1, Math.floor(segs * clamp01(progress)));
  for (let i = 0; i < count; i += 1) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    drawChalkLine(
      ctx,
      `${strokeId}:${i}`,
      ox + rx * Math.cos(a0) * scale,
      oy - ry * Math.sin(a0) * scale,
      ox + rx * Math.cos(a1) * scale,
      oy - ry * Math.sin(a1) * scale,
      "ivory",
      1,
      1.2
    );
  }
}

export const gradientDescentAnimation: ChalkAnimationModule = {
  id: "gradient-descent",
  title: "Gradient Descent on Loss Contours",
  subtitle: "Stepping opposite the gradient −∇L(θ) down a quadratic bowl",
  topicSlug: "gradient-descent",
  defaultParams: {
    eta: 0.28,
    alpha: 1.0,
    beta: 3.2,
    t1: 2.2,
    t2: 1.6,
  },
  params: [
    { key: "eta", label: "η (LR)", min: 0.05, max: 0.65, step: 0.02, defaultValue: 0.28, group: "Optimizer" },
    { key: "alpha", label: "α (curv θ₁)", min: 0.4, max: 3.0, step: 0.2, defaultValue: 1.0, group: "Loss L" },
    { key: "beta", label: "β (curv θ₂)", min: 0.4, max: 4.5, step: 0.2, defaultValue: 3.2, group: "Loss L" },
    { key: "t1", label: "θ₁⁽⁰⁾", min: -2.6, max: 2.6, step: 0.2, defaultValue: 2.2, group: "Start θ₀" },
    { key: "t2", label: "θ₂⁽⁰⁾", min: -2.2, max: 2.2, step: 0.2, defaultValue: 1.6, group: "Start θ₀" },
  ],
  steps: [
    {
      id: "gd-contours",
      title: "1. Quadratic Loss Contours",
      explanation: "Elliptical level sets of L(θ₁, θ₂) = ½(αθ₁² + βθ₂²) surround the minimum at (0, 0).",
    },
    {
      id: "gd-gradient",
      title: "2. Steepest Descent Direction −∇L",
      explanation: "The negative gradient −∇L(θ) points perpendicular to the contour toward lower loss.",
    },
    {
      id: "gd-trajectory",
      title: "3. Iterative Parameter Updates",
      explanation: "Each step θₜ₊₁ = θₜ − η∇L(θₜ) moves downhill, zigzagging across steep curvature.",
    },
    {
      id: "gd-convergence",
      title: "4. Convergence to Minimum θ*",
      explanation: "With a stable learning rate η, the loss L(θₜ) decays smoothly toward zero.",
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
    const eta = params.eta ?? 0.28;
    const alpha = params.alpha ?? 1.0;
    const beta = params.beta ?? 3.2;
    const t1 = params.t1 ?? 2.2;
    const t2 = params.t2 ?? 1.6;

    const ox = width * 0.42;
    const oy = height * 0.54;
    const scale = Math.max(32, Math.min(width, height) * 0.13);
    const toScreen = (p: Theta2D): readonly [number, number] => [ox + p.t1 * scale, oy - p.t2 * scale];
    const p = clamp01(stepProgress);

    // Axes
    ctx.save();
    ctx.globalAlpha = 0.38;
    drawChalkLine(ctx, "gd-ax", ox - 2.8 * scale, oy, ox + 2.8 * scale, oy, "ivory", 1, 1.2);
    drawChalkLine(ctx, "gd-ay", ox, oy + 2.2 * scale, ox, oy - 2.2 * scale, "ivory", 1, 1.2);
    ctx.restore();

    // Contours
    const contourLevels = [0.4, 1.2, 2.5, 4.5, 7.0];
    const contourProg = stepIndex === 0 ? clamp01(p / 0.7) : 1;
    ctx.save();
    ctx.globalAlpha = 0.34;
    contourLevels.forEach((lvl, idx) => {
      drawContourEllipse(ctx, `gd-c:${idx}`, ox, oy, scale, lvl, alpha, beta, contourProg);
    });
    ctx.restore();

    const trajectory = runGradientDescentTrajectory(t1, t2, eta, alpha, beta, 7);
    const p0 = toScreen(trajectory[0]);

    if (stepIndex === 0) {
      if (p > 0.55) {
        drawChalkArrow(ctx, "gd-start", ox, oy, p0[0], p0[1], "gold", clamp01((p - 0.55) / 0.45), 2.5);
        drawChalkText(ctx, `θ₀ = (${fmt(t1)}, ${fmt(t2)})`, p0[0] + 10, p0[1] - 8, "gold", 14, "left");
      }
    } else if (stepIndex === 1) {
      const grad = computeGradient(t1, t2, alpha, beta);
      const negGradTip = toScreen({
        t1: t1 - eta * grad.t1,
        t2: t2 - eta * grad.t2,
      });
      drawChalkArrow(ctx, "gd-neggrad", p0[0], p0[1], negGradTip[0], negGradTip[1], "vermilion", clamp01(p / 0.8), 3);
      drawChalkText(ctx, "θ₀", p0[0] + 8, p0[1] - 8, "gold", 15, "left");
      if (p > 0.55) {
        drawChalkText(ctx, "−η∇L(θ₀)", negGradTip[0] + 10, negGradTip[1] + 12, "vermilion", 14, "left");
      }
    } else {
      const maxSteps = trajectory.length - 1;
      const animFrac = stepIndex === 2 ? p * maxSteps : maxSteps;
      for (let i = 0; i < maxSteps; i += 1) {
        const segProg = clamp01(animFrac - i);
        if (segProg <= 0) break;
        const a = toScreen(trajectory[i]);
        const b = toScreen(trajectory[i + 1]);
        drawChalkArrow(
          ctx,
          `gd-step:${i}`,
          a[0],
          a[1],
          b[0],
          b[1],
          i % 2 === 0 ? "vermilion" : "gold",
          segProg,
          2.6,
          8
        );
      }
      const last = trajectory[trajectory.length - 1];
      const lastPt = toScreen(last);
      if (stepIndex === 3 && p > 0.4) {
        drawChalkText(ctx, `θ₇ = (${fmt(last.t1)}, ${fmt(last.t2)})`, lastPt[0] + 10, lastPt[1] - 10, "jade", 14, "left");
      }
    }

    const activeIdx =
      stepIndex <= 1 ? 0 : stepIndex === 2 ? Math.min(trajectory.length - 1, Math.floor(p * (trajectory.length - 1))) : trajectory.length - 1;
    const activeTheta = trajectory[activeIdx];
    const activeLoss = computeLoss(activeTheta.t1, activeTheta.t2, alpha, beta);

    const rx = width - 246;
    const ry = 26;
    drawChalkText(ctx, "θₜ₊₁ = θₜ − η∇L(θₜ)", rx, ry + 20, "ivory", 16, "left");
    drawChalkText(ctx, `η = ${fmt(eta)}`, rx, ry + 48, "gold", 15, "left");
    drawChalkText(ctx, `L(θ_${activeIdx}) = ${fmt(activeLoss)}`, rx, ry + 76, "vermilion", 15, "left");
    drawChalkText(ctx, `θ* = (0, 0)`, rx, ry + 104, "jade", 15, "left");

    if (eraserProgress > 0) {
      drawEraserWipe(ctx, slate, width, height, eraserProgress);
    }
  },
};
