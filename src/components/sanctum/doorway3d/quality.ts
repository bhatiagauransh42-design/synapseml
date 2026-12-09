import type { PerfStats, QualityPreset, QualityTier } from "./types";

export const QUALITY_PRESETS: Record<QualityTier, QualityPreset> = {
  low: {
    tier: "low",
    label: "Low",
    maxDpr: 1,
    baseResolutionScale: 0.75,
    shadowMapSize: 512,
    reflectorSize: 256,
    enableShadows: false,
    enableReflector: false,
    enableBloom: false,
    enableBokeh: false,
    particleDensity: 0.35,
  },
  medium: {
    tier: "medium",
    label: "Medium",
    maxDpr: 1.25,
    baseResolutionScale: 0.85,
    shadowMapSize: 1024,
    reflectorSize: 512,
    enableShadows: true,
    enableReflector: true,
    enableBloom: true,
    enableBokeh: false,
    particleDensity: 0.65,
  },
  high: {
    tier: "high",
    label: "High",
    maxDpr: 1.5,
    baseResolutionScale: 1.0,
    shadowMapSize: 2048,
    reflectorSize: 1024,
    enableShadows: true,
    enableReflector: true,
    enableBloom: true,
    enableBokeh: true,
    particleDensity: 1.0,
  },
  ultra: {
    tier: "ultra",
    label: "Ultra",
    maxDpr: 2.0,
    baseResolutionScale: 1.0,
    shadowMapSize: 2048,
    reflectorSize: 1024,
    enableShadows: true,
    enableReflector: true,
    enableBloom: true,
    enableBokeh: true,
    particleDensity: 1.35,
  },
  "4k": {
    tier: "4k",
    label: "4K (3840×2160)",
    maxDpr: 2.0,
    baseResolutionScale: 1.0,
    targetWidth: 3840,
    targetHeight: 2160,
    shadowMapSize: 2048,
    reflectorSize: 1024,
    enableShadows: true,
    enableReflector: true,
    enableBloom: true,
    enableBokeh: true,
    particleDensity: 1.25,
  },
};

export class QualityManager {
  private tier: QualityTier;
  private resolutionScale: number;
  private frameTimes: number[] = [];
  private lastAdjustAt = 0;

  constructor(initialTier: QualityTier = "high") {
    this.tier = initialTier;
    this.resolutionScale = QUALITY_PRESETS[initialTier].baseResolutionScale;
  }

  getPreset(): QualityPreset {
    return QUALITY_PRESETS[this.tier];
  }

  getTier(): QualityTier {
    return this.tier;
  }

  setTier(tier: QualityTier): void {
    this.tier = tier;
    this.resolutionScale = QUALITY_PRESETS[tier].baseResolutionScale;
    this.frameTimes = [];
  }

  getResolutionScale(): number {
    return this.resolutionScale;
  }

  /**
   * Samples frame delta (ms) and dynamically scales internal resolution to hold ~60fps.
   * Returns true if resolution scale changed.
   */
  recordFrame(deltaMs: number, nowMs: number): boolean {
    if (deltaMs <= 0 || deltaMs > 250) return false;
    this.frameTimes.push(deltaMs);
    if (this.frameTimes.length > 30) this.frameTimes.shift();
    if (nowMs - this.lastAdjustAt < 1200 || this.frameTimes.length < 18) {
      return false;
    }

    const avgMs =
      this.frameTimes.reduce((acc, v) => acc + v, 0) / this.frameTimes.length;
    this.lastAdjustAt = nowMs;

    const minScale = this.tier === "4k" ? 0.65 : 0.6;
    const maxScale = QUALITY_PRESETS[this.tier].baseResolutionScale;

    if (avgMs > 20.5 && this.resolutionScale > minScale) {
      this.resolutionScale = Math.max(minScale, +(this.resolutionScale - 0.08).toFixed(2));
      return true;
    }
    if (avgMs < 14.0 && this.resolutionScale < maxScale) {
      this.resolutionScale = Math.min(maxScale, +(this.resolutionScale + 0.05).toFixed(2));
      return true;
    }
    return false;
  }

  computeStats(
    renderWidth: number,
    renderHeight: number,
    drawCalls: number,
    triangles: number
  ): PerfStats {
    const avgMs =
      this.frameTimes.length > 0
        ? this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length
        : 16.67;
    return {
      fps: Math.min(240, Math.round(1000 / Math.max(1, avgMs))),
      frameTimeMs: +avgMs.toFixed(1),
      resolutionScale: this.resolutionScale,
      renderWidth,
      renderHeight,
      drawCalls,
      triangles,
      tier: this.tier,
    };
  }
}
