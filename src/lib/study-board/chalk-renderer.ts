import type { ChalkColor, ChalkRenderCache } from "./types.ts";

export const CHALK_COLORS: Record<ChalkColor, string> = {
  ivory: "#efe8d8",
  gold: "#d8b45c",
  vermilion: "#dc5c52",
  jade: "#6fa68e",
};

export const SLATE_BASE_HEX = "#141816";

const SUBSCRIPT_MAP: Record<string, string> = {
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
  "₅": "5",
  "₆": "6",
  "₇": "7",
  "₈": "8",
  "₉": "9",
  "ₐ": "a",
  "ₑ": "e",
  "ₒ": "o",
  "ₓ": "x",
  "ᵢ": "i",
  "ⱼ": "j",
};

function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createPrng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Returns (and caches) a pre-rendered offscreen slate board canvas with
 * weathered dark charcoal-slate (#141816), subtle mineral grain, and faint
 * residual chalk dust so 60fps rendering stays fast.
 */
export function getOrCreateSlateCanvas(
  width: number,
  height: number,
  cache: ChalkRenderCache
): HTMLCanvasElement {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));

  if (cache.slateCanvas && cache.slateWidth === w && cache.slateHeight === h) {
    return cache.slateCanvas;
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const sctx = canvas.getContext("2d");
  if (!sctx) {
    cache.slateCanvas = canvas;
    cache.slateWidth = w;
    cache.slateHeight = h;
    return canvas;
  }

  // Base dark charcoal-slate fill with subtle radial vignette
  sctx.fillStyle = SLATE_BASE_HEX;
  sctx.fillRect(0, 0, w, h);

  const vignette = sctx.createRadialGradient(
    w * 0.5,
    h * 0.48,
    Math.min(w, h) * 0.15,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.78
  );
  vignette.addColorStop(0, "rgba(32, 39, 35, 0.28)");
  vignette.addColorStop(0.65, "rgba(20, 24, 22, 0.0)");
  vignette.addColorStop(1, "rgba(8, 10, 9, 0.45)");
  sctx.fillStyle = vignette;
  sctx.fillRect(0, 0, w, h);

  // Subtle mineral grain
  const rand = createPrng(0x5a7e19b3);
  const grainCount = Math.min(7500, Math.floor((w * h) / 75));
  for (let i = 0; i < grainCount; i += 1) {
    const gx = rand() * w;
    const gy = rand() * h;
    const bright = rand() > 0.5;
    const alpha = 0.015 + rand() * 0.032;
    sctx.fillStyle = bright
      ? `rgba(239, 232, 216, ${alpha})`
      : `rgba(6, 8, 7, ${alpha * 1.4})`;
    const size = rand() > 0.85 ? 1.6 : 1;
    sctx.fillRect(gx, gy, size, size);
  }

  // Faint residual chalk dust clouds & horizontal wipe ghosts
  for (let i = 0; i < 18; i += 1) {
    const cx = rand() * w;
    const cy = rand() * h;
    const r = 45 + rand() * 110;
    const dust = sctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    const a = 0.012 + rand() * 0.016;
    dust.addColorStop(0, `rgba(239, 232, 216, ${a})`);
    dust.addColorStop(1, "rgba(239, 232, 216, 0)");
    sctx.fillStyle = dust;
    sctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  cache.slateCanvas = canvas;
  cache.slateWidth = w;
  cache.slateHeight = h;
  return canvas;
}

/**
 * Returns (and caches) a pre-rendered chalk brush grain pattern.
 */
export function getOrCreateBrushPattern(
  ctx: CanvasRenderingContext2D,
  cache: ChalkRenderCache
): CanvasPattern | null {
  if (cache.brushPattern !== undefined) {
    return cache.brushPattern;
  }

  const tile = document.createElement("canvas");
  tile.width = 48;
  tile.height = 48;
  const bctx = tile.getContext("2d");
  if (!bctx) {
    cache.brushPattern = null;
    return null;
  }

  const rand = createPrng(0xc4a1b2d9);
  for (let y = 0; y < 48; y += 2) {
    for (let x = 0; x < 48; x += 2) {
      const v = rand();
      if (v > 0.32) {
        const a = 0.28 + v * 0.55;
        bctx.fillStyle = `rgba(255, 255, 255, ${a})`;
        bctx.fillRect(x, y, 1.5, 1.5);
      }
    }
  }

  cache.brushCanvas = tile;
  cache.brushPattern = ctx.createPattern(tile, "repeat");
  return cache.brushPattern;
}

export function drawSlateBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cache: ChalkRenderCache
): HTMLCanvasElement {
  const slate = getOrCreateSlateCanvas(width, height, cache);
  getOrCreateBrushPattern(ctx, cache);
  ctx.drawImage(slate, 0, 0, width, height);
  return slate;
}

/**
 * Draws a chalk line from (x1, y1) to (x2, y2) at the given progress [0..1].
 * Uses deterministic fixed-seed PRNG jitter per strokeId (<= 1.2px) so there
 * is zero shimmer across frames and mathematical coordinates stay accurate.
 */
export function drawChalkLine(
  ctx: CanvasRenderingContext2D,
  strokeId: string,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: ChalkColor,
  progress = 1,
  width = 2.2
): void {
  const p = clamp01(progress);
  if (p <= 0) return;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;

  const hex = CHALK_COLORS[color];
  const rand = createPrng(hashString(strokeId));

  const nx = -dy / len;
  const ny = dx / len;
  const drawnLen = len * p;
  const stepPx = Math.max(4, Math.min(9, len / 14));
  const totalSteps = Math.max(2, Math.ceil(len / stepPx));

  // Pre-generate deterministic offsets for the full line so partial progress
  // never shifts earlier segments.
  const pts: Array<{ x: number; y: number; alpha: number; w: number }> = [];
  for (let i = 0; i <= totalSteps; i += 1) {
    const t = i / totalSteps;
    const taper = i === 0 || i === totalSteps ? 0.35 : 1;
    const jitter = (rand() - 0.5) * 2 * 1.15 * taper; // <= 1.15px amplitude
    const alongJitter = (rand() - 0.5) * 0.7 * taper;
    const px = x1 + dx * t + nx * jitter + (dx / len) * alongJitter;
    const py = y1 + dy * t + ny * jitter + (dy / len) * alongJitter;
    const alpha = 0.72 + rand() * 0.26;
    const w = width * (0.85 + rand() * 0.3);
    pts.push({ x: px, y: py, alpha, w });
  }

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Pass 1: soft chalk under-glow / dusty edge
  ctx.strokeStyle = hexToRgba(hex, 0.24);
  ctx.lineWidth = width * 1.65;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i += 1) {
    const segDist = (i / totalSteps) * len;
    if (segDist > drawnLen) {
      const prevDist = ((i - 1) / totalSteps) * len;
      const frac = clamp01((drawnLen - prevDist) / (segDist - prevDist));
      const ex = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * frac;
      const ey = pts[i - 1].y + (pts[i].y - pts[i - 1].y) * frac;
      ctx.lineTo(ex, ey);
      break;
    }
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.stroke();

  // Pass 2: crisp chalk core
  ctx.strokeStyle = hexToRgba(hex, 0.9);
  ctx.lineWidth = width;
  ctx.stroke();

  // Pass 3: grainy chalk bristle dots along the stroke for tooth & uneven edges
  const dotCount = Math.floor(drawnLen / 3.5);
  for (let d = 0; d < dotCount; d += 1) {
    const u = (d + rand() * 0.8) / Math.max(1, len / 3.5);
    if (u > p) break;
    const spread = (rand() - 0.5) * width * 1.7;
    const dotX = x1 + dx * u + nx * spread;
    const dotY = y1 + dy * u + ny * spread;
    const dotAlpha = 0.16 + rand() * 0.34;
    const dotSize = 0.7 + rand() * (width * 0.42);
    ctx.fillStyle = hexToRgba(hex, dotAlpha);
    ctx.fillRect(dotX - dotSize * 0.5, dotY - dotSize * 0.5, dotSize, dotSize);
  }

  // Faint chalk dust motes along active drawing tip
  if (p > 0.02 && p < 0.995) {
    const tipX = x1 + dx * p;
    const tipY = y1 + dy * p;
    for (let m = 0; m < 5; m += 1) {
      const angle = rand() * Math.PI * 2;
      const dist = 1.5 + rand() * (width * 3.2);
      const mx = tipX + Math.cos(angle) * dist;
      const my = tipY + Math.sin(angle) * dist;
      const r = 0.6 + rand() * 1.1;
      ctx.fillStyle = hexToRgba(hex, 0.25 + rand() * 0.35);
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Draws a chalk arrow from (x1, y1) to (x2, y2).
 */
export function drawChalkArrow(
  ctx: CanvasRenderingContext2D,
  strokeId: string,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: ChalkColor,
  progress = 1,
  width = 2.6,
  headSize = 11
): void {
  const p = clamp01(progress);
  if (p <= 0) return;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;

  const shaftProgress = clamp01(p / 0.85);
  drawChalkLine(ctx, `${strokeId}:shaft`, x1, y1, x2, y2, color, shaftProgress, width);

  if (p > 0.72) {
    const headProgress = clamp01((p - 0.72) / 0.28);
    const angle = Math.atan2(dy, dx);
    const wingAngle = Math.PI / 6.2;
    const actualHead = Math.min(headSize, len * 0.42);

    const lx = x2 - actualHead * Math.cos(angle - wingAngle);
    const ly = y2 - actualHead * Math.sin(angle - wingAngle);
    const rx = x2 - actualHead * Math.cos(angle + wingAngle);
    const ry = y2 - actualHead * Math.sin(angle + wingAngle);

    drawChalkLine(ctx, `${strokeId}:hl`, x2, y2, lx, ly, color, headProgress, width * 0.92);
    drawChalkLine(ctx, `${strokeId}:hr`, x2, y2, rx, ry, color, headProgress, width * 0.92);
  }
}

export interface ChalkPolygonOptions {
  strokeWidth?: number;
  fillAlpha?: number;
  closed?: boolean;
}

/**
 * Draws a chalk-outlined (and optionally lightly chalk-shaded) polygon.
 */
export function drawChalkPolygon(
  ctx: CanvasRenderingContext2D,
  strokeId: string,
  points: ReadonlyArray<readonly [number, number]>,
  color: ChalkColor,
  progress = 1,
  options: ChalkPolygonOptions = {}
): void {
  const p = clamp01(progress);
  if (p <= 0 || points.length < 2) return;

  const { strokeWidth = 2, fillAlpha = 0, closed = true } = options;
  const hex = CHALK_COLORS[color];

  if (fillAlpha > 0 && closed && points.length >= 3) {
    ctx.save();
    ctx.globalAlpha = fillAlpha * clamp01(p * 1.15);
    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) {
      ctx.lineTo(points[i][0], points[i][1]);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  const edgeCount = closed ? points.length : points.length - 1;
  for (let i = 0; i < edgeCount; i += 1) {
    const startT = i / edgeCount;
    const endT = (i + 1) / edgeCount;
    if (p <= startT) break;
    const edgeProgress = clamp01((p - startT) / (endT - startT));
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    drawChalkLine(
      ctx,
      `${strokeId}:e${i}`,
      x1,
      y1,
      x2,
      y2,
      color,
      edgeProgress,
      strokeWidth
    );
  }
}

interface TextRun {
  text: string;
  isSub: boolean;
}

function parseChalkTextRuns(text: string): TextRun[] {
  const runs: TextRun[] = [];
  let buf = "";
  let currentSub = false;

  const flush = () => {
    if (buf.length > 0) {
      runs.push({ text: buf, isSub: currentSub });
      buf = "";
    }
  };

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const mappedSub = SUBSCRIPT_MAP[ch];
    if (mappedSub !== undefined) {
      if (!currentSub) {
        flush();
        currentSub = true;
      }
      buf += mappedSub;
      continue;
    }

    if (ch === "_" && i + 1 < text.length) {
      flush();
      if (text[i + 1] === "{") {
        const closeIdx = text.indexOf("}", i + 2);
        if (closeIdx !== -1) {
          runs.push({ text: text.slice(i + 2, closeIdx), isSub: true });
          i = closeIdx;
          currentSub = false;
          continue;
        }
      }
      runs.push({ text: text[i + 1], isSub: true });
      i += 1;
      currentSub = false;
      continue;
    }

    if (currentSub) {
      flush();
      currentSub = false;
    }
    buf += ch;
  }

  flush();
  return runs;
}

/**
 * Renders chalk handwriting text supporting mathematical symbols (λ, Σ, ∇, θ, etc.)
 * and clean subscripts (e.g. e₁, e₂, v₁, v₂, A₁₁ or A_{11}).
 */
export function drawChalkText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: ChalkColor,
  size = 16,
  align: CanvasTextAlign = "left"
): void {
  const hex = CHALK_COLORS[color];
  const runs = parseChalkTextRuns(text);
  const mainFont = `500 ${size}px "Caveat", "Kalam", "Segoe Print", "Bradley Hand", Georgia, serif`;
  const subSize = Math.max(10, Math.round(size * 0.72));
  const subFont = `500 ${subSize}px "Caveat", "Kalam", "Segoe Print", "Bradley Hand", Georgia, serif`;

  ctx.save();
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  let totalWidth = 0;
  const widths = runs.map((run) => {
    ctx.font = run.isSub ? subFont : mainFont;
    const w = ctx.measureText(run.text).width;
    totalWidth += w;
    return w;
  });

  let cursorX = x;
  if (align === "center") {
    cursorX = x - totalWidth * 0.5;
  } else if (align === "right" || align === "end") {
    cursorX = x - totalWidth;
  }

  ctx.shadowColor = hexToRgba(hex, 0.25);
  ctx.shadowBlur = 1.5;
  ctx.fillStyle = hexToRgba(hex, 0.94);

  for (let i = 0; i < runs.length; i += 1) {
    const run = runs[i];
    ctx.font = run.isSub ? subFont : mainFont;
    const drawY = run.isSub ? y + size * 0.22 : y;
    ctx.fillText(run.text, cursorX, drawY);
    cursorX += widths[i];
  }

  ctx.restore();
}

/**
 * Draws a smudgy chalk-eraser sweep across the slate between steps.
 * As wipeProgress advances from 0 to 1, a felt-eraser band sweeps left-to-right,
 * restoring the clean slate behind it and trailing soft chalk smudge streaks.
 */
export function drawEraserWipe(
  ctx: CanvasRenderingContext2D,
  slatePattern: HTMLCanvasElement | CanvasPattern | null,
  width: number,
  height: number,
  wipeProgress: number
): void {
  const p = clamp01(wipeProgress);
  if (p <= 0) return;

  const frontX = -60 + p * (width + 180);
  const cleanEdgeX = Math.max(0, Math.min(width, frontX - 48));

  ctx.save();

  // Restore clean slate behind the eraser front
  if (cleanEdgeX > 0 && slatePattern) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, cleanEdgeX, height);
    ctx.clip();
    if (typeof CanvasPattern !== "undefined" && slatePattern instanceof CanvasPattern) {
      ctx.fillStyle = slatePattern;
      ctx.fillRect(0, 0, cleanEdgeX, height);
    } else if ("width" in slatePattern) {
      ctx.drawImage(slatePattern, 0, 0, width, height);
    }
    ctx.restore();
  }

  // Smudgy felt-eraser band & horizontal chalk streaks
  const fadeOut = p > 0.82 ? 1 - (p - 0.82) / 0.18 : 1;
  const bandLeft = frontX - 110;
  const bandRight = frontX + 36;
  const grad = ctx.createLinearGradient(bandLeft, 0, bandRight, 0);
  grad.addColorStop(0, "rgba(239, 232, 216, 0)");
  grad.addColorStop(0.45, `rgba(239, 232, 216, ${0.14 * fadeOut})`);
  grad.addColorStop(0.75, `rgba(210, 206, 194, ${0.22 * fadeOut})`);
  grad.addColorStop(1, "rgba(239, 232, 216, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(Math.max(0, bandLeft), 0, bandRight - bandLeft, height);

  // Horizontal felt-swipe streaks
  const rand = createPrng(0x77e4a10f);
  const streakCount = 16;
  for (let i = 0; i < streakCount; i += 1) {
    const sy = ((i + 0.35 + rand() * 0.3) / streakCount) * height;
    const sh = 6 + rand() * 14;
    const offset = (rand() - 0.5) * 44;
    const sx = frontX - 95 + offset;
    const sw = 70 + rand() * 75;
    const sGrad = ctx.createLinearGradient(sx, 0, sx + sw, 0);
    sGrad.addColorStop(0, "rgba(239, 232, 216, 0)");
    sGrad.addColorStop(0.5, `rgba(239, 232, 216, ${(0.08 + rand() * 0.08) * fadeOut})`);
    sGrad.addColorStop(1, "rgba(239, 232, 216, 0)");
    ctx.fillStyle = sGrad;
    ctx.fillRect(sx, sy, sw, sh);
  }

  ctx.restore();
}
