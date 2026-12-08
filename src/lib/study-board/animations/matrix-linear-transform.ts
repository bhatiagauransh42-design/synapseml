import {
  drawChalkArrow,
  drawChalkLine,
  drawChalkPolygon,
  drawChalkText,
  drawEraserWipe,
  drawSlateBackground,
} from "../chalk-renderer.ts";
import type { ChalkAnimationModule, ChalkRenderCache } from "../types.ts";

export interface Matrix2x2 {
  a: number;
  b: number;
  c: number;
  d: number;
}

export interface Vec2 {
  x: number;
  y: number;
}

export const IDENTITY_MATRIX: Matrix2x2 = { a: 1, b: 0, c: 0, d: 1 };

export function transformPoint(m: Matrix2x2, p: Vec2): Vec2 {
  return {
    x: m.a * p.x + m.b * p.y,
    y: m.c * p.x + m.d * p.y,
  };
}

export function interpolateMatrix(mFrom: Matrix2x2, mTo: Matrix2x2, t: number): Matrix2x2 {
  const clamped = Math.max(0, Math.min(1, t));
  return {
    a: mFrom.a + (mTo.a - mFrom.a) * clamped,
    b: mFrom.b + (mTo.b - mFrom.b) * clamped,
    c: mFrom.c + (mTo.c - mFrom.c) * clamped,
    d: mFrom.d + (mTo.d - mFrom.d) * clamped,
  };
}

export function computeDeterminant(m: Matrix2x2): number {
  return m.a * m.d - m.b * m.c;
}

function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function fmt(n: number): string {
  const rounded = Math.abs(n) < 0.005 ? 0 : n;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(2).replace(/\.?0+$/, "");
}

function readMatrixAndVector(params: Record<string, number>): {
  A: Matrix2x2;
  v: Vec2;
} {
  return {
    A: {
      a: params.a ?? 1.2,
      b: params.b ?? 0.7,
      c: params.c ?? 0.3,
      d: params.d ?? 1.1,
    },
    v: {
      x: params.vx ?? 1.5,
      y: params.vy ?? 1.0,
    },
  };
}

interface CoordMapper {
  ox: number;
  oy: number;
  scale: number;
  toScreen: (p: Vec2) => readonly [number, number];
}

function createCoordMapper(width: number, height: number): CoordMapper {
  const ox = width * 0.44;
  const oy = height * 0.54;
  const scale = Math.max(32, Math.min(width, height) * 0.13);
  return {
    ox,
    oy,
    scale,
    toScreen: (p: Vec2) => [ox + p.x * scale, oy - p.y * scale] as const,
  };
}

function drawStaticReferenceGrid(
  ctx: CanvasRenderingContext2D,
  mapper: CoordMapper,
  range: number,
  progress: number,
  alphaScale = 1
): void {
  if (progress <= 0) return;

  // Faint off-white reference grid
  ctx.save();
  ctx.globalAlpha = 0.22 * alphaScale;
  for (let i = -range; i <= range; i += 1) {
    if (i === 0) continue;
    const [vx1, vy1] = mapper.toScreen({ x: i, y: -range });
    const [vx2, vy2] = mapper.toScreen({ x: i, y: range });
    drawChalkLine(ctx, `ref-v:${i}`, vx1, vy1, vx2, vy2, "ivory", progress, 1);

    const [hx1, hy1] = mapper.toScreen({ x: -range, y: i });
    const [hx2, hy2] = mapper.toScreen({ x: range, y: i });
    drawChalkLine(ctx, `ref-h:${i}`, hx1, hy1, hx2, hy2, "ivory", progress, 1);
  }
  ctx.restore();

  // Main coordinate axes
  ctx.save();
  ctx.globalAlpha = 0.55 * alphaScale;
  const [ax1, ay1] = mapper.toScreen({ x: -range - 0.3, y: 0 });
  const [ax2, ay2] = mapper.toScreen({ x: range + 0.3, y: 0 });
  drawChalkLine(ctx, "axis-x", ax1, ay1, ax2, ay2, "ivory", progress, 1.5);

  const [bx1, by1] = mapper.toScreen({ x: 0, y: -range - 0.3 });
  const [bx2, by2] = mapper.toScreen({ x: 0, y: range + 0.3 });
  drawChalkLine(ctx, "axis-y", bx1, by1, bx2, by2, "ivory", progress, 1.5);
  ctx.restore();
}

function drawTransformedGrid(
  ctx: CanvasRenderingContext2D,
  mapper: CoordMapper,
  m: Matrix2x2,
  range: number,
  color: "ivory" | "vermilion",
  alpha: number
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = -range; i <= range; i += 1) {
    const vStart = mapper.toScreen(transformPoint(m, { x: i, y: -range }));
    const vEnd = mapper.toScreen(transformPoint(m, { x: i, y: range }));
    drawChalkLine(
      ctx,
      `tgrid-v:${i}`,
      vStart[0],
      vStart[1],
      vEnd[0],
      vEnd[1],
      color,
      1,
      i === 0 ? 1.8 : 1.15
    );

    const hStart = mapper.toScreen(transformPoint(m, { x: -range, y: i }));
    const hEnd = mapper.toScreen(transformPoint(m, { x: range, y: i }));
    drawChalkLine(
      ctx,
      `tgrid-h:${i}`,
      hStart[0],
      hStart[1],
      hEnd[0],
      hEnd[1],
      color,
      1,
      i === 0 ? 1.8 : 1.15
    );
  }
  ctx.restore();
}

function drawMatrixReadoutBox(
  ctx: CanvasRenderingContext2D,
  width: number,
  A: Matrix2x2,
  lines: Array<{ text: string; color: "ivory" | "gold" | "vermilion" | "jade" }>
): void {
  const boxX = width - 252;
  const boxY = 24;
  const boxW = 228;
  const boxH = 74 + lines.length * 24;

  ctx.save();
  ctx.fillStyle = "rgba(16, 20, 18, 0.72)";
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.restore();

  drawChalkPolygon(
    ctx,
    "readout-frame",
    [
      [boxX, boxY],
      [boxX + boxW, boxY],
      [boxX + boxW, boxY + boxH],
      [boxX, boxY + boxH],
    ],
    "ivory",
    1,
    { strokeWidth: 1.2, fillAlpha: 0 }
  );

  drawChalkText(ctx, "A =", boxX + 18, boxY + 42, "ivory", 17, "left");
  drawChalkText(ctx, `[ ${fmt(A.a)}   ${fmt(A.b)} ]`, boxX + 54, boxY + 30, "gold", 16, "left");
  drawChalkText(ctx, `[ ${fmt(A.c)}   ${fmt(A.d)} ]`, boxX + 54, boxY + 52, "jade", 16, "left");

  lines.forEach((line, idx) => {
    drawChalkText(ctx, line.text, boxX + 18, boxY + 82 + idx * 24, line.color, 14, "left");
  });
}

export const matrixLinearTransformAnimation: ChalkAnimationModule = {
  id: "matrix-linear-transform",
  title: "Matrix as a Linear Transformation",
  subtitle: "2×2 basis deformation, vector linearity, and determinant area scaling",
  topicSlug: "linear-algebra",
  defaultParams: {
    a: 1.2,
    b: 0.7,
    c: 0.3,
    d: 1.1,
    vx: 1.5,
    vy: 1.0,
  },
  params: [
    { key: "a", label: "a (A₁₁)", min: -2.5, max: 2.5, step: 0.1, defaultValue: 1.2, group: "Matrix A" },
    { key: "b", label: "b (A₁₂)", min: -2.5, max: 2.5, step: 0.1, defaultValue: 0.7, group: "Matrix A" },
    { key: "c", label: "c (A₂₁)", min: -2.5, max: 2.5, step: 0.1, defaultValue: 0.3, group: "Matrix A" },
    { key: "d", label: "d (A₂₂)", min: -2.5, max: 2.5, step: 0.1, defaultValue: 1.1, group: "Matrix A" },
    { key: "vx", label: "v₁", min: -2.5, max: 2.5, step: 0.1, defaultValue: 1.5, group: "Vector v" },
    { key: "vy", label: "v₂", min: -2.5, max: 2.5, step: 0.1, defaultValue: 1.0, group: "Vector v" },
  ],
  steps: [
    {
      id: "basis-vectors",
      title: "1. Standard Basis Vectors",
      explanation: "Every 2D vector is built from the unit basis e₁ = (1, 0) and e₂ = (0, 1).",
    },
    {
      id: "apply-matrix",
      title: "2. Deforming the Grid with A",
      explanation: "Matrix A sends e₁ → (a, c) and e₂ → (b, d), deforming the entire grid linearly.",
    },
    {
      id: "vector-linearity",
      title: "3. Linearity on Vector v",
      explanation: "Linearity keeps grid combinations intact: A(x·e₁ + y·e₂) = x·Ae₁ + y·Ae₂.",
    },
    {
      id: "determinant-area",
      title: "4. Determinant Area Scaling",
      explanation: "The determinant ad − bc measures how much A scales area (and flips orientation if negative).",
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
    const { A, v } = readMatrixAndVector(params);
    const mapper = createCoordMapper(width, height);
    const p = clamp01(stepProgress);
    const range = 3;

    const origin = mapper.toScreen({ x: 0, y: 0 });
    const e1Tip = mapper.toScreen({ x: 1, y: 0 });
    const e2Tip = mapper.toScreen({ x: 0, y: 1 });

    if (stepIndex === 0) {
      const gridProg = clamp01(p / 0.45);
      drawStaticReferenceGrid(ctx, mapper, range, gridProg, 1);

      const unitProg = clamp01((p - 0.25) / 0.35);
      if (unitProg > 0) {
        drawChalkPolygon(
          ctx,
          "unit-sq-0",
          [
            mapper.toScreen({ x: 0, y: 0 }),
            mapper.toScreen({ x: 1, y: 0 }),
            mapper.toScreen({ x: 1, y: 1 }),
            mapper.toScreen({ x: 0, y: 1 }),
          ],
          "ivory",
          unitProg,
          { strokeWidth: 1.3, fillAlpha: 0.08 }
        );
      }

      const vecProg = clamp01((p - 0.35) / 0.5);
      drawChalkArrow(ctx, "e1-0", origin[0], origin[1], e1Tip[0], e1Tip[1], "gold", vecProg, 3);
      drawChalkArrow(ctx, "e2-0", origin[0], origin[1], e2Tip[0], e2Tip[1], "jade", vecProg, 3);

      if (p > 0.72) {
        drawChalkText(ctx, "e₁ = (1, 0)", e1Tip[0] + 10, e1Tip[1] + 20, "gold", 15, "left");
        drawChalkText(ctx, "e₂ = (0, 1)", e2Tip[0] + 10, e2Tip[1] - 8, "jade", 15, "left");
      }

      drawMatrixReadoutBox(ctx, width, A, [
        { text: "I = [1 0; 0 1]", color: "ivory" },
        { text: "e₁ = (1, 0)", color: "gold" },
        { text: "e₂ = (0, 1)", color: "jade" },
      ]);
    } else if (stepIndex === 1) {
      drawStaticReferenceGrid(ctx, mapper, range, 1, 0.45);

      const t = easeInOutCubic(clamp01((p - 0.12) / 0.75));
      const M = interpolateMatrix(IDENTITY_MATRIX, A, t);

      drawTransformedGrid(ctx, mapper, M, range, "vermilion", 0.48);

      const sq = [
        mapper.toScreen(transformPoint(M, { x: 0, y: 0 })),
        mapper.toScreen(transformPoint(M, { x: 1, y: 0 })),
        mapper.toScreen(transformPoint(M, { x: 1, y: 1 })),
        mapper.toScreen(transformPoint(M, { x: 0, y: 1 })),
      ];
      drawChalkPolygon(ctx, "deform-sq", sq, "vermilion", 1, {
        strokeWidth: 1.8,
        fillAlpha: 0.14,
      });

      const ae1 = mapper.toScreen(transformPoint(M, { x: 1, y: 0 }));
      const ae2 = mapper.toScreen(transformPoint(M, { x: 0, y: 1 }));
      drawChalkArrow(ctx, "ae1-1", origin[0], origin[1], ae1[0], ae1[1], "gold", 1, 3.1);
      drawChalkArrow(ctx, "ae2-1", origin[0], origin[1], ae2[0], ae2[1], "jade", 1, 3.1);

      drawChalkText(
        ctx,
        `Ae₁ = (${fmt(M.a)}, ${fmt(M.c)})`,
        ae1[0] + 10,
        ae1[1] + 18,
        "gold",
        15,
        "left"
      );
      drawChalkText(
        ctx,
        `Ae₂ = (${fmt(M.b)}, ${fmt(M.d)})`,
        ae2[0] + 10,
        ae2[1] - 8,
        "jade",
        15,
        "left"
      );

      drawMatrixReadoutBox(ctx, width, A, [
        { text: `Ae₁ = (${fmt(A.a)}, ${fmt(A.c)})`, color: "gold" },
        { text: `Ae₂ = (${fmt(A.b)}, ${fmt(A.d)})`, color: "jade" },
        { text: `t = ${fmt(t)}`, color: "vermilion" },
      ]);
    } else if (stepIndex === 2) {
      drawStaticReferenceGrid(ctx, mapper, range, 1, 0.35);
      drawTransformedGrid(ctx, mapper, A, range, "ivory", 0.34);

      const ae1Vec = transformPoint(A, { x: 1, y: 0 });
      const ae2Vec = transformPoint(A, { x: 0, y: 1 });
      const scaledE1 = { x: v.x * ae1Vec.x, y: v.x * ae1Vec.y };
      const scaledE2 = { x: v.y * ae2Vec.x, y: v.y * ae2Vec.y };
      const av = transformPoint(A, v);

      const ae1Pt = mapper.toScreen(ae1Vec);
      const ae2Pt = mapper.toScreen(ae2Vec);
      const sE1Pt = mapper.toScreen(scaledE1);
      const avPt = mapper.toScreen(av);
      const vOrigPt = mapper.toScreen(v);

      // Ghost original v
      ctx.save();
      ctx.globalAlpha = 0.45;
      drawChalkArrow(ctx, "v-orig", origin[0], origin[1], vOrigPt[0], vOrigPt[1], "ivory", 1, 2);
      ctx.restore();
      drawChalkText(ctx, `v = (${fmt(v.x)}, ${fmt(v.y)})`, vOrigPt[0] + 8, vOrigPt[1] - 8, "ivory", 13, "left");

      // Basis columns
      drawChalkArrow(ctx, "ae1-2", origin[0], origin[1], ae1Pt[0], ae1Pt[1], "gold", 1, 2.5);
      drawChalkArrow(ctx, "ae2-2", origin[0], origin[1], ae2Pt[0], ae2Pt[1], "jade", 1, 2.5);

      // Linear combination path: x*(Ae1) then + y*(Ae2)
      const p1 = clamp01(p / 0.45);
      const p2 = clamp01((p - 0.35) / 0.45);
      const p3 = clamp01((p - 0.65) / 0.35);

      drawChalkLine(ctx, "lin-x", origin[0], origin[1], sE1Pt[0], sE1Pt[1], "gold", p1, 2.2);
      drawChalkLine(ctx, "lin-y", sE1Pt[0], sE1Pt[1], avPt[0], avPt[1], "jade", p2, 2.2);
      drawChalkArrow(ctx, "av-2", origin[0], origin[1], avPt[0], avPt[1], "vermilion", p3, 3.2);

      if (p > 0.78) {
        drawChalkText(
          ctx,
          `Av = (${fmt(av.x)}, ${fmt(av.y)})`,
          avPt[0] + 10,
          avPt[1] - 10,
          "vermilion",
          15,
          "left"
        );
      }

      drawMatrixReadoutBox(ctx, width, A, [
        { text: `v = (${fmt(v.x)}, ${fmt(v.y)})`, color: "ivory" },
        { text: `x·Ae₁ = (${fmt(scaledE1.x)}, ${fmt(scaledE1.y)})`, color: "gold" },
        { text: `y·Ae₂ = (${fmt(scaledE2.x)}, ${fmt(scaledE2.y)})`, color: "jade" },
        { text: `Av = (${fmt(av.x)}, ${fmt(av.y)})`, color: "vermilion" },
      ]);
    } else {
      // Step 3: Determinant area scaling
      drawStaticReferenceGrid(ctx, mapper, range, 1, 0.35);
      drawTransformedGrid(ctx, mapper, A, range, "ivory", 0.3);

      const det = computeDeterminant(A);
      const polyColor = det >= 0 ? "jade" : "vermilion";

      // Original unit square
      drawChalkPolygon(
        ctx,
        "unit-sq-3",
        [
          mapper.toScreen({ x: 0, y: 0 }),
          mapper.toScreen({ x: 1, y: 0 }),
          mapper.toScreen({ x: 1, y: 1 }),
          mapper.toScreen({ x: 0, y: 1 }),
        ],
        "ivory",
        1,
        { strokeWidth: 1.3, fillAlpha: 0.07 }
      );

      // Transformed parallelogram
      const pPoly = clamp01(p / 0.7);
      const paraPts = [
        mapper.toScreen(transformPoint(A, { x: 0, y: 0 })),
        mapper.toScreen(transformPoint(A, { x: 1, y: 0 })),
        mapper.toScreen(transformPoint(A, { x: 1, y: 1 })),
        mapper.toScreen(transformPoint(A, { x: 0, y: 1 })),
      ];
      drawChalkPolygon(ctx, "det-para", paraPts, polyColor, pPoly, {
        strokeWidth: 2.3,
        fillAlpha: 0.24,
      });

      const ae1Pt = mapper.toScreen(transformPoint(A, { x: 1, y: 0 }));
      const ae2Pt = mapper.toScreen(transformPoint(A, { x: 0, y: 1 }));
      drawChalkArrow(ctx, "ae1-3", origin[0], origin[1], ae1Pt[0], ae1Pt[1], "gold", 1, 2.8);
      drawChalkArrow(ctx, "ae2-3", origin[0], origin[1], ae2Pt[0], ae2Pt[1], "jade", 1, 2.8);

      const center = mapper.toScreen(transformPoint(A, { x: 0.5, y: 0.5 }));
      if (p > 0.45) {
        drawChalkText(
          ctx,
          `det(A) = ${fmt(det)}`,
          center[0],
          center[1] + 5,
          polyColor,
          17,
          "center"
        );
      }

      drawMatrixReadoutBox(ctx, width, A, [
        { text: `ad − bc = (${fmt(A.a)})(${fmt(A.d)}) − (${fmt(A.b)})(${fmt(A.c)})`, color: "ivory" },
        { text: `det(A) = ${fmt(det)}`, color: polyColor },
        {
          text: det < 0 ? "Orientation flipped" : det === 0 ? "Collapsed to 0 area" : `Area × ${fmt(Math.abs(det))}`,
          color: det < 0 ? "vermilion" : "gold",
        },
      ]);
    }

    if (eraserProgress > 0) {
      drawEraserWipe(ctx, slate, width, height, eraserProgress);
    }
  },
};
