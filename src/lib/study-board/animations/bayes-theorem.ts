import {
  drawChalkLine,
  drawChalkPolygon,
  drawChalkText,
  drawEraserWipe,
  drawSlateBackground,
} from "../chalk-renderer.ts";
import type { ChalkAnimationModule, ChalkRenderCache } from "../types.ts";

export interface BayesResult {
  prior: number;
  priorNotH: number;
  likH: number;
  likNotH: number;
  jointHE: number;
  jointNotHE: number;
  evidence: number;
  posteriorH: number;
  posteriorNotH: number;
}

export function computeBayes(prior: number, likH: number, likNotH: number): BayesResult {
  const pH = Math.max(0.01, Math.min(0.99, prior));
  const pNotH = 1 - pH;
  const lH = Math.max(0.01, Math.min(0.99, likH));
  const lNotH = Math.max(0.01, Math.min(0.99, likNotH));

  const jointHE = pH * lH;
  const jointNotHE = pNotH * lNotH;
  const evidence = jointHE + jointNotHE;
  const posteriorH = evidence > 0 ? jointHE / evidence : 0;
  const posteriorNotH = evidence > 0 ? jointNotHE / evidence : 0;

  return {
    prior: pH,
    priorNotH: pNotH,
    likH: lH,
    likNotH: lNotH,
    jointHE,
    jointNotHE,
    evidence,
    posteriorH,
    posteriorNotH,
  };
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function fmtPct(n: number): string {
  return `${(n * 100).toFixed(1)}%`;
}

export const bayesTheoremAnimation: ChalkAnimationModule = {
  id: "bayes-theorem",
  title: "Bayes' Theorem as Area Updating",
  subtitle: "Updating prior belief P(H) to posterior P(H|E) by restricting to evidence E",
  topicSlug: "probability-stats",
  defaultParams: {
    prior: 0.25,
    likH: 0.85,
    likNotH: 0.15,
  },
  params: [
    { key: "prior", label: "P(H) Prior", min: 0.05, max: 0.95, step: 0.05, defaultValue: 0.25, group: "Belief" },
    { key: "likH", label: "P(E|H)", min: 0.05, max: 0.95, step: 0.05, defaultValue: 0.85, group: "Likelihood" },
    { key: "likNotH", label: "P(E|¬H)", min: 0.05, max: 0.95, step: 0.05, defaultValue: 0.15, group: "Likelihood" },
  ],
  steps: [
    {
      id: "bayes-prior",
      title: "1. Prior Probability Square",
      explanation: "The unit square splits horizontally into Prior P(H) and complement P(¬H) = 1 − P(H).",
    },
    {
      id: "bayes-likelihood",
      title: "2. Likelihoods Inside Each Hypothesis",
      explanation: "Given H or ¬H, the likelihoods P(E|H) and P(E|¬H) shade the vertical evidence strips.",
    },
    {
      id: "bayes-evidence",
      title: "3. Total Evidence P(E)",
      explanation: "Observing E restricts the universe to the total shaded area P(E) = P(H∩E) + P(¬H∩E).",
    },
    {
      id: "bayes-posterior",
      title: "4. Normalized Posterior P(H|E)",
      explanation: "Dividing P(H∩E) by P(E) gives the updated posterior probability P(H|E).",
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
    const b = computeBayes(
      params.prior ?? 0.25,
      params.likH ?? 0.85,
      params.likNotH ?? 0.15
    );
    const p = clamp01(stepProgress);

    const sqSize = Math.min(width * 0.42, height * 0.62);
    const sx = width * 0.14;
    const sy = height * 0.2;
    const splitX = sx + sqSize * b.prior;

    // Outer unit square
    drawChalkPolygon(
      ctx,
      "bayes-outer",
      [
        [sx, sy],
        [sx + sqSize, sy],
        [sx + sqSize, sy + sqSize],
        [sx, sy + sqSize],
      ],
      "ivory",
      stepIndex === 0 ? clamp01(p / 0.5) : 1,
      { strokeWidth: 2, fillAlpha: 0.04 }
    );

    // Prior split line
    drawChalkLine(ctx, "bayes-split", splitX, sy, splitX, sy + sqSize, "gold", 1, 2);
    drawChalkText(ctx, `P(H)=${fmtPct(b.prior)}`, sx + (splitX - sx) * 0.5, sy - 10, "gold", 13, "center");
    drawChalkText(
      ctx,
      `P(¬H)=${fmtPct(b.priorNotH)}`,
      splitX + (sx + sqSize - splitX) * 0.5,
      sy - 10,
      "ivory",
      13,
      "center"
    );

    // Likelihood sub-rectangles
    if (stepIndex >= 1) {
      const lp = stepIndex === 1 ? clamp01(p / 0.75) : 1;
      const hHeight = sqSize * b.likH;
      const notHHeight = sqSize * b.likNotH;

      drawChalkPolygon(
        ctx,
        "bayes-he",
        [
          [sx, sy + sqSize - hHeight],
          [splitX, sy + sqSize - hHeight],
          [splitX, sy + sqSize],
          [sx, sy + sqSize],
        ],
        "jade",
        lp,
        { strokeWidth: 2, fillAlpha: stepIndex === 2 ? 0.32 : 0.22 }
      );

      drawChalkPolygon(
        ctx,
        "bayes-nothe",
        [
          [splitX, sy + sqSize - notHHeight],
          [sx + sqSize, sy + sqSize - notHHeight],
          [sx + sqSize, sy + sqSize],
          [splitX, sy + sqSize],
        ],
        "vermilion",
        lp,
        { strokeWidth: 2, fillAlpha: stepIndex === 2 ? 0.32 : 0.22 }
      );

      if (lp > 0.6) {
        drawChalkText(ctx, `P(E|H)`, sx + (splitX - sx) * 0.5, sy + sqSize - hHeight * 0.5 + 4, "jade", 13, "center");
        drawChalkText(
          ctx,
          `P(E|¬H)`,
          splitX + (sx + sqSize - splitX) * 0.5,
          sy + sqSize - notHHeight * 0.5 + 4,
          "vermilion",
          13,
          "center"
        );
      }
    }

    // Posterior normalized bar in step 3
    if (stepIndex === 3) {
      const barX = sx;
      const barY = sy + sqSize + 28;
      const barW = sqSize;
      const barH = 26;
      const postSplitX = barX + barW * b.posteriorH * clamp01(p / 0.7);

      drawChalkPolygon(
        ctx,
        "bayes-post-h",
        [
          [barX, barY],
          [postSplitX, barY],
          [postSplitX, barY + barH],
          [barX, barY + barH],
        ],
        "jade",
        1,
        { strokeWidth: 1.8, fillAlpha: 0.35 }
      );
      drawChalkPolygon(
        ctx,
        "bayes-post-nh",
        [
          [postSplitX, barY],
          [barX + barW, barY],
          [barX + barW, barY + barH],
          [postSplitX, barY + barH],
        ],
        "vermilion",
        1,
        { strokeWidth: 1.8, fillAlpha: 0.25 }
      );
      drawChalkText(ctx, `Posterior P(H|E) = ${fmtPct(b.posteriorH)}`, barX + barW * 0.5, barY + barH + 20, "gold", 15, "center");
    }

    // Right-hand equation readout
    const rx = width - 252;
    const ry = 28;
    drawChalkText(ctx, "P(H|E) = P(H)P(E|H) / P(E)", rx, ry + 20, "ivory", 15, "left");
    drawChalkText(ctx, `P(H∩E) = ${b.jointHE.toFixed(3)}`, rx, ry + 52, "jade", 15, "left");
    drawChalkText(ctx, `P(¬H∩E) = ${b.jointNotHE.toFixed(3)}`, rx, ry + 78, "vermilion", 15, "left");
    drawChalkText(ctx, `P(E) = ${b.evidence.toFixed(3)}`, rx, ry + 106, "ivory", 15, "left");
    drawChalkText(ctx, `P(H|E) = ${fmtPct(b.posteriorH)}`, rx, ry + 138, "gold", 17, "left");

    if (eraserProgress > 0) {
      drawEraserWipe(ctx, slate, width, height, eraserProgress);
    }
  },
};
