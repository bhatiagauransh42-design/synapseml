import type { ChalkAnimationModule } from "../types.ts";
import {
  drawChalkArrow,
  drawChalkLine,
  drawChalkPolygon,
  drawChalkText,
} from "../chalk-renderer.ts";

export function katanaDimensionsForStage(stage: number): {
  showHilt: boolean;
  showRoughBlade: boolean;
  showHamon: boolean;
  showStandAndAura: boolean;
  showEngraving: boolean;
} {
  const s = Math.max(1, Math.min(5, Math.round(stage)));
  return {
    showHilt: s >= 1,
    showRoughBlade: s >= 2,
    showHamon: s >= 3,
    showStandAndAura: s >= 4,
    showEngraving: s >= 5,
  };
}

export const katanaForgingAnimation: ChalkAnimationModule = {
  id: "katana-forging",
  title: "Forging the Synapse Katana",
  subtitle: "Tsuka -> Sunobe -> Shiage -> Koshirae -> Secret Engraving",
  topicSlug: "katana-forging",
  defaultParams: { stage: 5 },
  params: [
    { key: "stage", label: "Forge Stage (1-5)", min: 1, max: 5, step: 1, defaultValue: 5 },
  ],
  steps: [
    {
      id: "hilt",
      title: "1. Tsuka & Tsuba (Hilt & Guard)",
      explanation: "Stage 1 (Foundation): Wrap the tsuka hilt and fit the gilt tsuba guard.",
    },
    {
      id: "sunobe",
      title: "2. Sunobe (Rough Forged Blade)",
      explanation: "Stage 2 (Core ML): Draw out the rough steel blade from glowing forge embers.",
    },
    {
      id: "shiage",
      title: "3. Shiage (Tempered Hamon Edge)",
      explanation: "Stage 3 (Deep Learning): Polish the blade and quench the crystalline hamon temper line.",
    },
    {
      id: "koshirae",
      title: "4. Koshirae (Mounted Masterpiece)",
      explanation: "Stage 4 (Mastery): Mount the completed Synapse Katana on the temple stand.",
    },
    {
      id: "engraving",
      title: "5. Secret Engraving (Quant, Crypto & Algo)",
      explanation: "Stage 5 (Quant & CP): Engrave glowing mathematical runes along the fuller with final aura.",
    },
  ],
  drawStep(ctx, width, height, stepIndex, stepProgress, params) {
    const paramStage = Math.max(1, Math.min(5, Math.round(params.stage ?? stepIndex + 1)));
    const activeStage = Math.min(stepIndex + 1, paramStage);
    const cy = height * 0.54;
    const leftX = width * 0.16;
    const tsubaX = width * 0.34;
    const tipX = width * 0.84;

    // 1. Tsuka (hilt) + Tsuba (guard)
    const hiltP = stepIndex === 0 ? stepProgress : 1;
    drawChalkPolygon(
      ctx,
      "katana-tsuka",
      [
        [leftX, cy - 11],
        [tsubaX - 8, cy - 10],
        [tsubaX - 8, cy + 10],
        [leftX, cy + 11],
      ],
      "ivory",
      hiltP
    );
    for (let i = 0; i < 6; i++) {
      const wx = leftX + 14 + i * ((tsubaX - leftX - 32) / 6);
      const wp = Math.max(0, Math.min(1, hiltP * 1.4 - i * 0.12));
      drawChalkLine(ctx, `ito-a-${i}`, wx, cy - 10, wx + 12, cy + 10, "gold", wp, 1.5);
      drawChalkLine(ctx, `ito-b-${i}`, wx + 12, cy - 10, wx, cy + 10, "gold", wp, 1.5);
    }
    drawChalkPolygon(
      ctx,
      "katana-tsuba",
      [
        [tsubaX - 6, cy - 30],
        [tsubaX + 5, cy - 30],
        [tsubaX + 5, cy + 30],
        [tsubaX - 6, cy + 30],
      ],
      "gold",
      hiltP
    );

    // 2. Sunobe (rough blade)
    if (activeStage >= 2 || stepIndex >= 1) {
      const bladeP = stepIndex === 1 ? stepProgress : 1;
      const spine = [
        { x: tsubaX + 5, y: cy - 11 },
        { x: (tsubaX + tipX) * 0.52, y: cy - 17 },
        { x: tipX - 24, y: cy - 23 },
        { x: tipX, y: cy - 26 },
      ];
      const edge = [
        { x: tsubaX + 5, y: cy + 6 },
        { x: (tsubaX + tipX) * 0.52, y: cy + 1 },
        { x: tipX - 20, y: cy - 7 },
        { x: tipX, y: cy - 26 },
      ];
      for (let i = 0; i < spine.length - 1; i++) {
        const segP = Math.max(0, Math.min(1, bladeP * 3 - i * 0.7));
        drawChalkLine(
          ctx,
          `blade-spine-${i}`,
          spine[i].x,
          spine[i].y,
          spine[i + 1].x,
          spine[i + 1].y,
          stepIndex === 1 ? "vermilion" : "ivory",
          segP,
          2.2
        );
        drawChalkLine(
          ctx,
          `blade-edge-${i}`,
          edge[i].x,
          edge[i].y,
          edge[i + 1].x,
          edge[i + 1].y,
          stepIndex === 1 ? "vermilion" : "ivory",
          segP,
          2.0
        );
      }
      if (stepIndex === 1) {
        for (let sp = 0; sp < 5; sp++) {
          const sx = tsubaX + 40 + sp * 75;
          drawChalkArrow(ctx, `spark-${sp}`, sx, cy + 28, sx + 14, cy + 8, "vermilion", bladeP, 1.4);
        }
      }
    }

    // 3. Shiage (tempered hamon edge line)
    if (activeStage >= 3 || stepIndex >= 2) {
      const hamonP = stepIndex === 2 ? stepProgress : 1;
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps;
        const t1 = (i + 1) / steps;
        const x0 = tsubaX + 12 + t0 * (tipX - tsubaX - 28);
        const x1 = tsubaX + 12 + t1 * (tipX - tsubaX - 28);
        const y0 = cy - 4 - t0 * 14 + Math.sin(i * 1.4) * 3.5;
        const y1 = cy - 4 - t1 * 14 + Math.sin((i + 1) * 1.4) * 3.5;
        const segP = Math.max(0, Math.min(1, hamonP * 2 - t0));
        drawChalkLine(ctx, `hamon-${i}`, x0, y0, x1, y1, "jade", segP, 1.8);
      }
    }

    // 4. Koshirae stand & golden aura
    if (activeStage >= 4 || stepIndex >= 3) {
      const standP = stepIndex === 3 ? stepProgress : 1;
      drawChalkLine(ctx, "stand-base", leftX + 20, cy + 68, tipX - 30, cy + 68, "gold", standP, 2.4);
      drawChalkLine(ctx, "stand-left", leftX + 60, cy + 68, leftX + 60, cy + 14, "gold", standP, 2.2);
      drawChalkLine(ctx, "stand-right", tipX - 95, cy + 68, tipX - 95, cy + 2, "gold", standP, 2.2);
      for (let r = 0; r < 6; r++) {
        const ax = leftX + 50 + r * ((tipX - leftX - 100) / 5);
        drawChalkLine(ctx, `aura-${r}`, ax, cy - 45, ax + 6, cy - 64, "gold", standP, 1.3);
      }
    }

    // 5. Secret Mathematical Engraving (Quant, Options, AMM, Algorithms)
    if (activeStage >= 5 || stepIndex >= 4) {
      const engP = stepIndex === 4 ? stepProgress : 1;
      if (engP > 0.15) {
        drawChalkText(ctx, "Δ  ·  Γ  ·  x·y=k  ·  Σ  ·  O(log n)", tsubaX + 26, cy - 9, "gold", 13, "left");
      }
      for (let r = 0; r < 8; r++) {
        const ax = tsubaX + 12 + r * ((tipX - tsubaX - 24) / 7);
        drawChalkLine(ctx, `final-aura-${r}`, ax, cy - 32, ax + 10, cy - 58, "vermilion", engP, 1.4);
      }
    }

    const badgeLabels = [
      "Stage 1: Tsuka & Tsuba · Apprentice Smith",
      "Stage 2: Sunobe · Blade Forger",
      "Stage 3: Shiage · Edge Sharpener",
      "Stage 4: Koshirae · Master Swordsmith",
      "Stage 5: Secret Engraving · Grandmaster of the Blade",
    ];
    drawChalkText(ctx, badgeLabels[Math.min(4, stepIndex)], leftX, height * 0.22, "gold", 17, "left");
    drawChalkText(
      ctx,
      "Foundation -> Core ML -> Deep AI -> Mastery -> Quant/Crypto/CP",
      leftX,
      height * 0.85,
      "jade",
      13,
      "left"
    );
  },
};
