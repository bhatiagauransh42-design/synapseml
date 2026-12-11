#!/usr/bin/env python3
"""
THE SANCTUM KEY — 15-second procedural cinema renderer (pure Python + numpy + Pillow + ffmpeg).
Zero external assets, zero network calls, deterministic RNG seed.
"""

from __future__ import annotations

import argparse
import math
import os
import subprocess
import sys
import tempfile
import time
import wave
from dataclasses import dataclass

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SEED = 20261209
FPS = 24
DURATION = 15.0
TOTAL_FRAMES = int(FPS * DURATION)  # 360 frames
SAMPLE_RATE = 44100

RES_PRESETS = {
    "1080p": (1920, 1080),
    "4k": (3840, 2160),
    "8k": (7680, 4320),
}


def clamp01(x: float) -> float:
    return 0.0 if x < 0.0 else (1.0 if x > 1.0 else x)


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    t = clamp01((x - edge0) / max(1e-6, edge1 - edge0))
    return t * t * (3.0 - 2.0 * t)


# ---------------------------------------------------------------------------
# 1. AUDIO SYNTHESIS (44.1 kHz WAV in numpy)
# ---------------------------------------------------------------------------
def synthesize_audio(wav_path: str) -> None:
    rng = np.random.default_rng(SEED + 101)
    n_samples = int(DURATION * SAMPLE_RATE)
    t = np.linspace(0.0, DURATION, n_samples, endpoint=False, dtype=np.float64)
    audio = np.zeros(n_samples, dtype=np.float64)

    # 1. Wind bed throughout (brown/filtered noise with slow swell)
    white = rng.standard_normal(n_samples)
    # Simple 2-stage IIR-style smoothing via cumulative decay for low wind
    wind = np.empty(n_samples, dtype=np.float64)
    acc = 0.0
    for i in range(0, n_samples, 1024):
        chunk = white[i : i + 1024]
        cs = np.cumsum(chunk * 0.04)
        wind[i : i + len(chunk)] = acc + cs
        acc = (acc + cs[-1]) * 0.35
    wind = np.tanh(wind * 0.35) * (0.14 + 0.06 * np.sin(2.0 * np.pi * 0.11 * t))
    # Duck wind slightly during near-silence before 13.0s water plink
    wind_duck = 1.0 - 0.72 * np.exp(-((t - 12.8) ** 2) / 0.35)
    audio += wind * wind_duck

    # 2. Distant temple bell (~0.6 s)
    bell_t0 = 0.60
    mask = t >= bell_t0
    tb = t[mask] - bell_t0
    bell = (
        0.24 * np.sin(2.0 * np.pi * 176.0 * tb) * np.exp(-tb * 0.9)
        + 0.14 * np.sin(2.0 * np.pi * 354.5 * tb) * np.exp(-tb * 1.35)
        + 0.08 * np.sin(2.0 * np.pi * 539.0 * tb) * np.exp(-tb * 1.9)
        + 0.04 * np.sin(2.0 * np.pi * 812.0 * tb) * np.exp(-tb * 2.6)
    )
    audio[mask] += bell * smoothstep(0.0, 0.015, 1.0)

    # 3. Katana shing (4.2 - 5.0 s)
    m_shing = (t >= 4.20) & (t <= 5.05)
    ts = t[m_shing] - 4.20
    env_s = np.sin(np.pi * np.clip(ts / 0.85, 0.0, 1.0)) ** 1.4
    freq_s = 1450.0 + 1850.0 * (ts / 0.85)
    shing = (
        np.sin(2.0 * np.pi * freq_s * ts) * 0.12
        + np.sin(2.0 * np.pi * (freq_s * 1.49) * ts) * 0.07
        + rng.standard_normal(len(ts)) * 0.05
    ) * env_s
    audio[m_shing] += shing

    # 4. Iron clunk + metallic tick at 5.20 s
    m_clunk = t >= 5.20
    tc = t[m_clunk] - 5.20
    clunk = (
        0.48 * np.sin(2.0 * np.pi * (128.0 * np.exp(-tc * 6.0) + 46.0) * tc) * np.exp(-tc * 9.5)
        + 0.22 * np.sin(2.0 * np.pi * 1840.0 * tc) * np.exp(-tc * 34.0)
        + 0.12 * rng.standard_normal(len(tc)) * np.exp(-tc * 28.0)
    )
    audio[m_clunk] += clunk

    # 5. Ratcheting pulses (5.3 - 7.4 s, ramping tempo)
    pulse_t = 5.30
    step_idx = 0
    while pulse_t < 7.42:
        p_mask = (t >= pulse_t) & (t < pulse_t + 0.09)
        tp = t[p_mask] - pulse_t
        pitch = 260.0 + step_idx * 18.0
        audio[p_mask] += (
            0.16 * np.sin(2.0 * np.pi * pitch * tp) * np.exp(-tp * 45.0)
            + 0.07 * rng.standard_normal(len(tp)) * np.exp(-tp * 55.0)
        )
        progress = (pulse_t - 5.30) / 2.12
        pulse_t += 0.22 - 0.145 * progress
        step_idx += 1

    # 6. Gear-whirl cascade & steam hiss (7.5 - 10.5 s)
    m_whirl = (t >= 7.50) & (t <= 10.50)
    tw = t[m_whirl] - 7.50
    env_w = np.sin(np.pi * np.clip(tw / 3.0, 0.0, 1.0))
    whirl = (
        0.10 * np.sin(2.0 * np.pi * (95.0 + 35.0 * tw) * tw)
        + 0.06 * np.sin(2.0 * np.pi * 240.0 * tw)
        + 0.11 * rng.standard_normal(len(tw)) * (0.4 + 0.6 * np.exp(-((tw - 1.2) ** 2) / 0.8))
    ) * env_w
    audio[m_whirl] += whirl

    # 7. Deep boom at door split (~9.8 s)
    m_boom = t >= 9.80
    tbm = t[m_boom] - 9.80
    boom = 0.52 * np.sin(2.0 * np.pi * (82.0 * np.exp(-tbm * 1.6) + 34.0) * tbm) * np.exp(-tbm * 1.9)
    audio[m_boom] += boom

    # 8. Soft chimes (10.6 - 12.3 s)
    for c_t0, c_freq in [(10.60, 880.0), (10.95, 1174.66), (11.35, 1318.51), (11.80, 1567.98)]:
        mc = t >= c_t0
        tcm = t[mc] - c_t0
        audio[mc] += 0.11 * np.sin(2.0 * np.pi * c_freq * tcm) * np.exp(-tcm * 2.4)

    # 9. Water plink at 13.0 s with one echo (~13.28 s)
    for p_t0, p_amp in [(13.00, 0.34), (13.28, 0.14)]:
        mp = t >= p_t0
        tpm = t[mp] - p_t0
        f_drop = 920.0 + 520.0 * (1.0 - np.exp(-tpm * 42.0))
        audio[mp] += p_amp * np.sin(2.0 * np.pi * f_drop * tpm) * np.exp(-tpm * 16.0)

    # 10. Low ambient pad (11.5 - 14.2 s)
    m_pad = (t >= 11.50) & (t <= 14.30)
    tpd = t[m_pad] - 11.50
    env_pad = np.sin(np.pi * np.clip(tpd / 2.8, 0.0, 1.0)) ** 1.2
    pad = (
        0.13 * np.sin(2.0 * np.pi * 110.0 * tpd)
        + 0.09 * np.sin(2.0 * np.pi * 164.81 * tpd)
        + 0.07 * np.sin(2.0 * np.pi * 220.0 * tpd)
    ) * env_pad
    audio[m_pad] += pad

    # Global smooth fade-in and fade-out to 15.0 s
    audio *= np.clip(t / 0.25, 0.0, 1.0)
    audio *= np.clip((DURATION - t) / 0.65, 0.0, 1.0)
    audio = np.tanh(audio * 0.92)
    pcm = (np.clip(audio, -1.0, 1.0) * 32767.0).astype(np.int16)

    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(pcm.tobytes())


# ---------------------------------------------------------------------------
# 2. STATIC PROCEDURAL LAYERS (Precomputed once per resolution)
# ---------------------------------------------------------------------------
@dataclass
class GearSpec:
    cx_norm: float
    cy_norm: float
    r_norm: float
    teeth: int
    ratio: float
    color_rgb: tuple[float, float, float]
    side: int  # -1 left door, +1 right door
    order: int


GEAR_SPECS = [
    # Symmetric butterfly layout (teal top-outer, gold middle, red inner-top, bronze inner-bottom, gold bottom-outer)
    GearSpec(0.32, 0.41, 0.044, 9, -1.7, (0.36, 0.65, 0.56), -1, 0),
    GearSpec(0.68, 0.41, 0.044, 9, 1.7, (0.36, 0.65, 0.56), 1, 0),
    GearSpec(0.39, 0.50, 0.078, 14, 1.0, (0.82, 0.64, 0.28), -1, 1),
    GearSpec(0.61, 0.50, 0.078, 14, -1.0, (0.82, 0.64, 0.28), 1, 1),
    GearSpec(0.455, 0.44, 0.052, 10, -1.4, (0.72, 0.22, 0.20), -1, 2),
    GearSpec(0.545, 0.44, 0.052, 10, 1.4, (0.72, 0.22, 0.20), 1, 2),
    GearSpec(0.458, 0.57, 0.060, 12, -1.16, (0.58, 0.44, 0.20), -1, 3),
    GearSpec(0.542, 0.57, 0.060, 12, 1.16, (0.58, 0.44, 0.20), 1, 3),
    GearSpec(0.33, 0.62, 0.048, 10, -1.5, (0.78, 0.60, 0.26), -1, 4),
    GearSpec(0.67, 0.62, 0.048, 10, 1.5, (0.78, 0.60, 0.26), 1, 4),
]


def build_sky_and_fractal_tree(w: int, h: int, rng: np.random.Generator) -> np.ndarray:
    """Precompute gradient blue sky + recursive fractal jacaranda branches + soft purple bloom splats."""
    yy = np.linspace(0.0, 1.0, h, dtype=np.float32)[:, None]
    sky_r = 0.22 + 0.36 * yy
    sky_g = 0.42 + 0.34 * yy
    sky_b = 0.78 + 0.16 * (1.0 - yy * 0.4)
    sky = np.stack(
        [
            np.broadcast_to(sky_r, (h, w)),
            np.broadcast_to(sky_g, (h, w)),
            np.broadcast_to(sky_b, (h, w)),
        ],
        axis=-1,
    ).copy()

    # Draw fractal branch skeleton on Pillow image
    branch_img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(branch_img)
    blossom_pts: list[tuple[float, float, float]] = []

    def grow(x: float, y: float, angle: float, length: float, width: float, depth: int) -> None:
        nx = x + math.cos(angle) * length
        ny = y + math.sin(angle) * length
        draw.line([(x, y), (nx, ny)], fill=(38, 25, 22, 245), width=max(1, int(width)))
        if depth <= 2:
            blossom_pts.append((nx, ny, length * 0.55))
        if depth <= 0:
            return
        n_children = 3 if depth >= 4 else 2
        for c in range(n_children):
            spread = (c - (n_children - 1) * 0.5) * 0.44 + float(rng.uniform(-0.14, 0.14))
            grow(nx, ny, angle + spread, length * float(rng.uniform(0.70, 0.78)), width * 0.68, depth - 1)

    grow(w * 0.50, h * 0.86, -math.pi / 2.0, h * 0.20, max(3, w * 0.014), 6)

    # Soft blurred purple bloom splats
    bloom_img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    bdraw = ImageDraw.Draw(bloom_img)
    palette = [
        (164, 102, 232, 165),
        (192, 144, 248, 155),
        (132, 74, 210, 175),
        (216, 178, 255, 140),
    ]
    for bx, by, rad in blossom_pts:
        for _ in range(5):
            ox = bx + float(rng.uniform(-rad * 0.7, rad * 0.7))
            oy = by + float(rng.uniform(-rad * 0.6, rad * 0.6))
            rr = rad * float(rng.uniform(0.32, 0.65))
            col = palette[int(rng.integers(0, len(palette)))]
            bdraw.ellipse((ox - rr, oy - rr, ox + rr, oy + rr), fill=col)

    blur_rad = max(2.0, w / 220.0)
    bloom_img = bloom_img.filter(ImageFilter.GaussianBlur(radius=blur_rad))

    branch_np = np.asarray(branch_img, dtype=np.float32) / 255.0
    bloom_np = np.asarray(bloom_img, dtype=np.float32) / 255.0

    # Composite branches then blooms over sky
    ba = branch_np[..., 3:4]
    sky = sky * (1.0 - ba) + branch_np[..., :3] * ba
    fa = bloom_np[..., 3:4]
    sky = sky * (1.0 - fa) + bloom_np[..., :3] * fa
    return np.clip(sky, 0.0, 1.0)


def build_door_panel(panel_w: int, h: int, side: int, rng: np.random.Generator) -> np.ndarray:
    """Precompute dark hinoki wood panel with grain, plank seams, iron studs & bronze trim."""
    x = np.linspace(0.0, 1.0, panel_w, dtype=np.float32)[None, :]
    grain = (
        0.04 * np.sin(x * 140.0 + 0.5 * np.sin(x * 23.0))
        + 0.025 * np.sin(x * 310.0)
        + rng.normal(0.0, 0.012, (1, panel_w)).astype(np.float32)
    )
    base = np.zeros((h, panel_w, 3), dtype=np.float32)
    base[..., 0] = 0.11 + grain * 0.9
    base[..., 1] = 0.075 + grain * 0.65
    base[..., 2] = 0.052 + grain * 0.45

    # Vertical plank seams
    for p in range(1, 4):
        sx = int(panel_w * p / 4)
        base[:, max(0, sx - 2) : min(panel_w, sx + 2)] *= 0.42

    # Horizontal crossbars & bronze corner plates
    for y_frac in [0.22, 0.78]:
        y0 = int(h * y_frac)
        bh = max(4, int(h * 0.028))
        base[y0 - bh : y0 + bh, :, :] *= 0.65
        # Iron studs
        for s in range(1, 5):
            cx = int(panel_w * s / 5)
            r = max(3, int(panel_w * 0.014))
            yy, xx = np.ogrid[y0 - r : y0 + r + 1, cx - r : cx + r + 1]
            mask = (xx - cx) ** 2 + (yy - y0) ** 2 <= r * r
            patch = base[y0 - r : y0 + r + 1, cx - r : cx + r + 1]
            patch[mask] = np.array([0.07, 0.07, 0.08], dtype=np.float32)

    # Outer hinge strip & bronze plate
    hx0 = 0 if side < 0 else max(0, panel_w - max(6, int(panel_w * 0.03)))
    hx1 = max(6, int(panel_w * 0.03)) if side < 0 else panel_w
    base[:, hx0:hx1] = np.array([0.36, 0.27, 0.14], dtype=np.float32)

    return np.clip(base, 0.0, 1.0)


def build_temple_surround(w: int, h: int) -> tuple[np.ndarray, int, int, int, int]:
    """Vermilion lacquer pillars & top lintel framing the central doors."""
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    door_x0 = int(w * 0.24)
    door_x1 = int(w * 0.76)
    door_y0 = int(h * 0.14)
    door_y1 = int(h * 0.90)

    pw = int(w * 0.065)
    # Dark outer sanctuary wall wings
    d.rectangle([0, 0, door_x0, h], fill=(16, 12, 14, 255))
    d.rectangle([door_x1, 0, w, h], fill=(16, 12, 14, 255))
    # Top lintel & bottom stone step
    d.rectangle([0, 0, w, door_y0], fill=(22, 15, 13, 255))
    d.rectangle([0, door_y1, w, h], fill=(18, 17, 20, 255))

    # Vermilion Shu-iro pillars
    d.rectangle([door_x0 - pw, 0, door_x0, h], fill=(118, 24, 22, 255))
    d.rectangle([door_x1, 0, door_x1 + pw, h], fill=(118, 24, 22, 255))
    # Gold collar inlays
    d.rectangle([door_x0 - pw - 4, door_y0 - 10, door_x0 + 4, door_y0 + 12], fill=(196, 152, 68, 255))
    d.rectangle([door_x1 - 4, door_y0 - 10, door_x1 + pw + 4, door_y0 + 12], fill=(196, 152, 68, 255))

    arr = np.asarray(img, dtype=np.float32) / 255.0
    return arr, door_x0, door_x1, door_y0, door_y1


# ---------------------------------------------------------------------------
# 3. BOUNDING-BOX VECTORIZED DRAWING PRIMITIVES
# ---------------------------------------------------------------------------
def stamp_gear_polar(
    canvas: np.ndarray,
    cx: int,
    cy: int,
    radius: int,
    teeth: int,
    angle: float,
    color_rgb: tuple[float, float, float],
    glow: float,
) -> None:
    """Draw a toothed gear using vectorized polar-coordinate masks in a tight bounding box."""
    h, w, _ = canvas.shape
    pad = int(radius * 1.15) + 2
    x0, x1 = max(0, cx - pad), min(w, cx + pad)
    y0, y1 = max(0, cy - pad), min(h, cy + pad)
    if x1 <= x0 or y1 <= y0:
        return

    yy, xx = np.mgrid[y0:y1, x0:x1]
    dx = (xx - cx).astype(np.float32)
    dy = (yy - cy).astype(np.float32)
    r = np.sqrt(dx * dx + dy * dy)
    theta = np.arctan2(dy, dx) - angle

    # Toothed rim profile
    tooth_wave = np.clip(np.cos(theta * teeth) * 2.2, -1.0, 1.0)
    r_outer = radius * (0.94 + 0.11 * tooth_wave)

    # Axle hole + 4 decorative spoke holes
    in_axle = r < radius * 0.22
    spoke_r = radius * 0.52
    spoke_hole = np.zeros_like(r, dtype=bool)
    for k in range(4):
        sa = angle + k * (math.pi * 0.5)
        sx = math.cos(sa) * spoke_r
        sy = math.sin(sa) * spoke_r
        spoke_hole |= ((dx - sx) ** 2 + (dy - sy) ** 2) < (radius * 0.15) ** 2

    mask = (r <= r_outer) & (~in_axle) & (~spoke_hole)
    if not np.any(mask):
        return

    # Metallic bevel & directional specular shading
    shade = 0.65 + 0.35 * ((dx - dy) / max(1.0, float(radius)))
    col = np.array(color_rgb, dtype=np.float32) * (1.0 + glow * 0.85)
    roi = canvas[y0:y1, x0:x1]
    roi[mask] = np.clip(col[None, :] * shade[mask, None], 0.0, 1.5)


def add_radial_glow(
    canvas: np.ndarray,
    cx: float,
    cy: float,
    radius: float,
    color_rgb: tuple[float, float, float],
    intensity: float,
) -> None:
    if intensity <= 0.002 or radius <= 1.0:
        return
    h, w, _ = canvas.shape
    x0, x1 = max(0, int(cx - radius)), min(w, int(cx + radius) + 1)
    y0, y1 = max(0, int(cy - radius)), min(h, int(cy + radius) + 1)
    if x1 <= x0 or y1 <= y0:
        return
    yy, xx = np.ogrid[y0:y1, x0:x1]
    d2 = ((xx - cx) ** 2 + (yy - cy) ** 2) / (radius * radius)
    falloff = np.exp(-d2 * 3.2) * np.clip(1.0 - d2, 0.0, 1.0)
    col = np.array(color_rgb, dtype=np.float32) * intensity
    canvas[y0:y1, x0:x1] += falloff[..., None] * col[None, None, :]


def draw_katana(canvas: np.ndarray, cx: int, tip_y: int, scale_h: int) -> None:
    """Draw tapered steel blade, bronze tsuba guard, and diamond-wrapped hilt (straight vertical)."""
    h, w, _ = canvas.shape
    blade_len = int(scale_h * 0.28)
    hilt_len = int(scale_h * 0.13)
    guard_y = tip_y - blade_len

    # Steel blade (tapered toward tip_y)
    by0, by1 = max(0, guard_y), min(h, tip_y)
    if by1 > by0:
        ys = np.arange(by0, by1, dtype=np.float32)
        u = (ys - guard_y) / max(1.0, float(blade_len))
        half_w = np.maximum(1.5, (1.0 - 0.55 * (u ** 2)) * (scale_h * 0.0075))
        max_hw = int(np.ceil(np.max(half_w))) + 1
        bx0, bx1 = max(0, cx - max_hw), min(w, cx + max_hw + 1)
        xs = np.arange(bx0, bx1, dtype=np.float32)[None, :]
        dx = np.abs(xs - cx)
        mask = dx <= half_w[:, None]
        # Specular ridge along center
        ridge = np.clip(1.0 - dx / np.maximum(1.0, half_w[:, None]), 0.0, 1.0)
        blade_col = 0.68 + 0.45 * (ridge ** 2)
        roi = canvas[by0:by1, bx0:bx1]
        roi[mask] = np.stack([blade_col * 0.92, blade_col * 0.96, blade_col * 1.04], axis=-1)[mask]

    # Tsuba guard
    gw = max(6, int(scale_h * 0.026))
    gh = max(2, int(scale_h * 0.006))
    gy0, gy1 = max(0, guard_y - gh), min(h, guard_y + gh)
    gx0, gx1 = max(0, cx - gw), min(w, cx + gw)
    if gy1 > gy0 and gx1 > gx0:
        canvas[gy0:gy1, gx0:gx1] = np.array([0.85, 0.67, 0.28], dtype=np.float32)

    # Wrapped Tsuka hilt
    hw = max(3, int(scale_h * 0.0085))
    hy0, hy1 = max(0, guard_y - hilt_len), min(h, guard_y - gh)
    hx0, hx1 = max(0, cx - hw), min(w, cx + hw)
    if hy1 > hy0 and hx1 > hx0:
        yy, xx = np.mgrid[hy0:hy1, hx0:hx1]
        braid = ((np.abs((xx - cx) * 2 + (yy % 12 - 6)) < 4) | (np.abs((xx - cx) * 2 - (yy % 12 - 6)) < 4))
        hilt_patch = np.where(
            braid[..., None],
            np.array([0.16, 0.11, 0.09], dtype=np.float32),
            np.array([0.42, 0.36, 0.28], dtype=np.float32),
        )
        canvas[hy0:hy1, hx0:hx1] = hilt_patch


# ---------------------------------------------------------------------------
# 4. MAIN RENDER PIPELINE
# ---------------------------------------------------------------------------
def render_video(res_key: str, out_path: str) -> None:
    t_start = time.perf_counter()
    w, h = RES_PRESETS[res_key]
    rng = np.random.default_rng(SEED)

    print(f"[sanctum_key] Rendering {TOTAL_FRAMES} frames @ {w}x{h} ({FPS} fps) -> {out_path}", flush=True)

    # Precompute static layers (skip full-frame temple_rgba to keep 8K memory lean)
    sky_tree = build_sky_and_fractal_tree(w, h, rng)
    _, door_x0, door_x1, door_y0, door_y1 = build_temple_surround(w, h)
    door_w = door_x1 - door_x0
    half_door_w = door_w // 2
    door_h = door_y1 - door_y0
    left_panel = build_door_panel(half_door_w, door_h, -1, rng)
    right_panel = build_door_panel(door_w - half_door_w, door_h, 1, rng)

    # Precompute tileable deterministic film grain (fast at 1080p, 4K, and 8K)
    tile_sz = 256
    grain_tile = rng.normal(0.0, 0.014, (tile_sz, tile_sz)).astype(np.float32)
    grain_full = np.tile(grain_tile, (h // tile_sz + 2, w // tile_sz + 2))

    # Precompute polar grids for each gear spec once
    gear_grids = []
    for gs in GEAR_SPECS:
        gr = max(10, int(gs.r_norm * w))
        pad = int(gr * 1.15) + 2
        gy_g, gx_g = np.ogrid[-pad:pad, -pad:pad]
        dx_g = gx_g.astype(np.float32)
        dy_g = gy_g.astype(np.float32)
        r_g = np.sqrt(dx_g * dx_g + dy_g * dy_g)
        theta_g = np.arctan2(dy_g, dx_g)
        shade_g = 0.65 + 0.35 * ((dx_g - dy_g) / max(1.0, float(gr)))
        gear_grids.append((gr, pad, dx_g, dy_g, r_g, theta_g, shade_g))

    # Precompute vignette (H x W x 1)
    vy = np.linspace(-1.0, 1.0, h, dtype=np.float32)[:, None]
    vx = np.linspace(-1.0, 1.0, w, dtype=np.float32)[None, :]
    vignette = np.clip(1.0 - 0.42 * (vx * vx + vy * vy), 0.25, 1.0)[..., None]

    # Precompute petals & steam particle seeds
    n_petals = 90
    petal_x = rng.uniform(0.28 * w, 0.72 * w, n_petals)
    petal_y = rng.uniform(0.18 * h, 0.85 * h, n_petals)
    petal_vy = rng.uniform(0.03 * h, 0.07 * h, n_petals)
    petal_vx = rng.uniform(-0.02 * w, 0.02 * w, n_petals)

    # Synthesize WAV audio
    tmp_wav = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
    tmp_wav.close()
    synthesize_audio(tmp_wav.name)

    # Spawn ffmpeg receiving raw RGB24 via stdin + muxing synthesized WAV
    cmd = [
        "ffmpeg",
        "-y",
        "-loglevel",
        "error",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{w}x{h}",
        "-r",
        str(FPS),
        "-i",
        "-",
        "-i",
        tmp_wav.name,
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "16",
        *(["-threads", "2", "-x264-params", "rc-lookahead=10:ref=1"] if res_key == "8k" else []),
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-shortest",
        out_path,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    assert proc.stdin is not None

    canvas = np.empty((h, w, 3), dtype=np.float32)

    # Precompute row index array for mirror reflection ripples
    row_idx = np.arange(h, dtype=np.float32)

    try:
        for frame_idx in range(TOTAL_FRAMES):
            t = frame_idx / FPS

            # --- Timeline curves ---
            # Camera zoom (0..3.75s) & clunk shake (~5.2s)
            zoom = 1.0 + 0.08 * smoothstep(0.0, 3.75, t)
            if t > 5.20 and t < 5.85:
                shake_env = math.exp(-(t - 5.20) * 8.5)
                shake_x = int(math.sin(t * 72.0) * shake_env * w * 0.006)
                shake_y = int(math.cos(t * 61.0) * shake_env * h * 0.006)
            else:
                shake_x = 0
                shake_y = 0

            # Door split progress (9.2s -> 11.25s)
            door_open = smoothstep(9.20, 11.25, t)

            # Background = sky + fractal jacaranda tree
            np.copyto(canvas, sky_tree)

            # Diamond aperture reveal (7.5s -> 11.25s): |dx|/a + |dy|/b < 1
            if door_open < 0.999:
                # Door panels squash horizontally toward their outer hinges
                squash = max(0.02, 1.0 - door_open * 0.96)
                lw = max(2, int(half_door_w * squash))
                rw = max(2, int((door_w - half_door_w) * squash))

                # Left door panel
                l_idx = (np.linspace(0, half_door_w - 1, lw)).astype(np.int32)
                canvas[door_y0:door_y1, door_x0 : door_x0 + lw] = left_panel[:, l_idx]
                # Right door panel
                r_idx = (np.linspace(0, (door_w - half_door_w) - 1, rw)).astype(np.int32)
                canvas[door_y0:door_y1, door_x1 - rw : door_x1] = right_panel[:, r_idx]

                # Diamond aperture mask inside door opening when door starts parting
                if door_open > 0.02:
                    ap_a = max(10.0, door_w * 0.52 * door_open)
                    ap_b = max(10.0, door_h * 0.56 * door_open)
                    cx, cy = w * 0.5, (door_y0 + door_y1) * 0.5
                    ay0, ay1 = max(door_y0, int(cy - ap_b) - 4), min(door_y1, int(cy + ap_b) + 4)
                    ax0, ax1 = max(door_x0, int(cx - ap_a) - 4), min(door_x1, int(cx + ap_a) + 4)
                    if ay1 > ay0 and ax1 > ax0:
                        yy, xx = np.mgrid[ay0:ay1, ax0:ax1]
                        d_norm = np.abs(xx - cx) / ap_a + np.abs(yy - cy) / ap_b
                        reveal_alpha = np.clip((1.0 - d_norm) * 5.0, 0.0, 1.0)[..., None]
                        canvas[ay0:ay1, ax0:ax1] = (
                            canvas[ay0:ay1, ax0:ax1] * (1.0 - reveal_alpha)
                            + sky_tree[ay0:ay1, ax0:ax1] * reveal_alpha
                        )

            # Vertical insertion slot pulsing amber (before full door open)
            if door_open < 0.35:
                slot_x0, slot_x1 = w // 2 - max(3, int(w * 0.004)), w // 2 + max(3, int(w * 0.004))
                slot_y0, slot_y1 = int(h * 0.43), int(h * 0.57)
                pulse = 0.55 + 0.45 * math.sin(t * 3.4)
                canvas[slot_y0:slot_y1, slot_x0:slot_x1] = np.array([0.95 * pulse, 0.52 * pulse, 0.14 * pulse], dtype=np.float32)
                add_radial_glow(canvas, w * 0.5, h * 0.50, w * 0.07, (1.0, 0.55, 0.15), 0.38 * pulse)

            # 10 procedural gears (spin up 5.2s -> 10.5s with alternating ratios)
            if t < 5.20:
                gear_angle = 0.0
            elif t < 7.50:
                u = (t - 5.20) / 2.30
                gear_angle = (u * u) * 7.5
            else:
                gear_angle = 7.5 + (t - 7.50) * 6.8

            gear_lit = smoothstep(5.20, 7.80, t)
            for gs, (gr, pad, dx_g, dy_g, r_g, theta_g, shade_g) in zip(GEAR_SPECS, gear_grids):
                gx = int(gs.cx_norm * w)
                gy = int(gs.cy_norm * h)
                if door_open > 0.01:
                    hinge_x = door_x0 if gs.side < 0 else door_x1
                    gx = int(hinge_x + (gx - hinge_x) * max(0.04, 1.0 - door_open * 0.95))
                ang = gear_angle * gs.ratio
                x0, x1 = max(0, gx - pad), min(w, gx + pad)
                y0, y1 = max(0, gy - pad), min(h, gy + pad)
                if x1 <= x0 or y1 <= y0:
                    continue
                lx0, lx1 = x0 - (gx - pad), x1 - (gx - pad)
                ly0, ly1 = y0 - (gy - pad), y1 - (gy - pad)
                r_sub = r_g[ly0:ly1, lx0:lx1]
                th_sub = theta_g[ly0:ly1, lx0:lx1] - ang
                r_outer = gr * (0.94 + 0.11 * np.clip(np.cos(th_sub * gs.teeth) * 2.2, -1.0, 1.0))
                mask = (r_sub <= r_outer) & (r_sub >= gr * 0.22)
                for k in range(4):
                    sa = ang + k * (math.pi * 0.5)
                    sx = math.cos(sa) * (gr * 0.52)
                    sy = math.sin(sa) * (gr * 0.52)
                    mask &= ((dx_g[:, lx0:lx1] - sx) ** 2 + (dy_g[ly0:ly1, :] - sy) ** 2) >= (gr * 0.15) ** 2
                if np.any(mask):
                    col = np.array(gs.color_rgb, dtype=np.float32) * (1.0 + gear_lit * 0.45 * 0.85)
                    roi = canvas[y0:y1, x0:x1]
                    roi[mask] = np.clip(col[None, :] * shade_g[ly0:ly1, lx0:lx1][mask, None], 0.0, 1.5)

            # Glowing rune dots tracing door seams (7.5s -> 9.6s)
            if 7.50 <= t <= 10.2:
                rune_p = smoothstep(7.50, 9.40, t)
                for k in range(12):
                    if k / 12.0 <= rune_p:
                        ry = int(door_y0 + (k + 0.5) * door_h / 12.0)
                        add_radial_glow(canvas, w * 0.5, ry, w * 0.014, (1.0, 0.72, 0.25), 0.85)

            # Katana glide (3.75s -> 5.20s) and seated glow
            if t >= 3.75 and door_open < 0.65:
                insert_p = smoothstep(3.75, 5.20, t)
                tip_y = int(h * (0.28 + 0.28 * insert_p))
                draw_katana(canvas, w // 2, tip_y, h)

            # Blue-white seating flash + horizontal anamorphic flare (~5.20 s)
            if 5.15 <= t <= 5.85:
                f_int = math.exp(-((t - 5.20) ** 2) / 0.035)
                add_radial_glow(canvas, w * 0.5, h * 0.50, w * 0.22, (0.65, 0.86, 1.0), 1.25 * f_int)
                # Subtle horizontal anamorphic flare
                fy = h // 2
                fh = max(2, int(h * 0.008))
                canvas[fy - fh : fy + fh, :] += np.array([0.45, 0.72, 1.0], dtype=np.float32) * (0.55 * f_int)

            # Steam wisps rising (5.3s -> 10.5s)
            if 5.30 <= t <= 10.50:
                steam_env = math.sin(math.pi * clamp01((t - 5.30) / 5.20))
                for s_i in range(4):
                    sy = h * (0.50 - ((t * 0.14 + s_i * 0.23) % 0.34))
                    sx = w * 0.5 + math.sin(t * 2.5 + s_i * 1.7) * w * 0.035
                    add_radial_glow(canvas, sx, sy, w * 0.045, (0.75, 0.82, 0.92), 0.16 * steam_env)

            # Drifting purple petals during reveal (8.0s -> 15.0s)
            if t >= 8.0:
                p_alpha = smoothstep(8.0, 9.2, t)
                for p_i in range(n_petals):
                    px = int((petal_x[p_i] + petal_vx[p_i] * (t - 8.0) + math.sin(t * 2.0 + p_i) * 14) % w)
                    py = int((petal_y[p_i] + petal_vy[p_i] * (t - 8.0)) % h)
                    pr = max(1, int(w * 0.0024))
                    canvas[max(0, py - pr) : min(h, py + pr), max(0, px - pr) : min(w, px + pr)] += (
                        np.array([0.78, 0.45, 0.92], dtype=np.float32) * 0.65 * p_alpha
                    )

            # Warm bloom spilling from opening (9.0s -> 12.0s)
            if 9.0 <= t <= 12.2:
                ap_glow = math.sin(math.pi * clamp01((t - 9.0) / 3.2))
                add_radial_glow(canvas, w * 0.5, h * 0.50, w * 0.32, (1.0, 0.78, 0.42), 0.48 * ap_glow)

            # Composite temple pillars/lintel via direct slice assignment (zero full-frame allocation)
            pw = int(w * 0.065)
            wall_col = np.array([16.0 / 255.0, 12.0 / 255.0, 14.0 / 255.0], dtype=np.float32)
            lintel_col = np.array([22.0 / 255.0, 15.0 / 255.0, 13.0 / 255.0], dtype=np.float32)
            step_col = np.array([18.0 / 255.0, 17.0 / 255.0, 20.0 / 255.0], dtype=np.float32)
            pillar_col = np.array([118.0 / 255.0, 24.0 / 255.0, 22.0 / 255.0], dtype=np.float32)
            gold_col = np.array([196.0 / 255.0, 152.0 / 255.0, 68.0 / 255.0], dtype=np.float32)

            canvas[:, :door_x0] = wall_col
            canvas[:, door_x1:] = wall_col
            canvas[:door_y0, :] = lintel_col
            canvas[door_y1:, :] = step_col
            canvas[:, max(0, door_x0 - pw) : door_x0] = pillar_col
            canvas[:, door_x1 : min(w, door_x1 + pw)] = pillar_col
            canvas[max(0, door_y0 - 10) : door_y0 + 12, max(0, door_x0 - pw - 4) : door_x0 + 4] = gold_col
            canvas[max(0, door_y0 - 10) : door_y0 + 12, max(0, door_x1 - 4) : min(w, door_x1 + pw + 4)] = gold_col

            for lx in [w * 0.21, w * 0.79]:
                flicker = 0.88 + 0.12 * math.sin(t * 8.3 + lx)
                add_radial_glow(canvas, lx, h * 0.26, w * 0.12, (1.0, 0.62, 0.22), 0.42 * flicker)

            # Subtle push-in zoom & clunk camera shake
            if abs(zoom - 1.0) > 0.002 or shake_x != 0 or shake_y != 0:
                cw = int(w / zoom)
                ch = int(h / zoom)
                cx0 = max(0, min(w - cw, (w - cw) // 2 + shake_x))
                cy0 = max(0, min(h - ch, (h - ch) // 2 + shake_y))
                crop = canvas[cy0 : cy0 + ch, cx0 : cx0 + cw]
                crop_u8 = (np.clip(crop, 0.0, 1.0) * 255.0).astype(np.uint8)
                zoomed = Image.fromarray(crop_u8).resize((w, h), Image.Resampling.BILINEAR)
                canvas[:] = np.asarray(zoomed, dtype=np.float32) / 255.0

            # --- 11.25 - 15.00 s: THE MIRROR SANCTUM (water-reflection twist) ---
            if t >= 11.25:
                refl_t = smoothstep(11.25, 11.85, t)
                flipped = canvas[::-1].copy()
                # Darker, cooler midnight water tint
                water_tint = flipped * np.array([0.52, 0.62, 0.82], dtype=np.float32)

                # Vectorized per-row sinusoidal displacement ripples (zero Python loops)
                amp = (w * 0.003 + w * 0.014 * smoothstep(11.25, 14.5, t)) * refl_t
                shifts = (amp * np.sin(row_idx * 0.09 - (t - 11.25) * 7.5)).astype(np.int32)
                col_idx = (np.arange(w, dtype=np.int32)[None, :] - shifts[:, None]) % w
                water_tint = water_tint[np.arange(h, dtype=np.int32)[:, None], col_idx]

                # Blend into flipped water reflection
                canvas[:] = canvas * (1.0 - refl_t) + water_tint * refl_t

                # 13.0 s: Off-center petal lands -> expanding concentric ripple ring + faint highlight
                if t >= 13.00:
                    dt = t - 13.00
                    ring_r = max(4.0, dt * w * 0.24)
                    ring_w = max(3.0, w * 0.008)
                    rx, ry = int(w * 0.62), int(h * 0.58)
                    pad = int(ring_r + ring_w * 2)
                    x0, x1 = max(0, rx - pad), min(w, rx + pad)
                    y0, y1 = max(0, ry - pad), min(h, ry + pad)
                    if x1 > x0 and y1 > y0:
                        yy, xx = np.mgrid[y0:y1, x0:x1]
                        dist = np.sqrt((xx - rx) ** 2 + (yy - ry) ** 2)
                        ring_env = np.exp(-((dist - ring_r) ** 2) / (ring_w * ring_w)) * math.exp(-dt * 1.1)
                        canvas[y0:y1, x0:x1] += ring_env[..., None] * np.array([0.45, 0.58, 0.85], dtype=np.float32)

                # Fade to black by 15.00 s
                fade_out = 1.0 - smoothstep(14.15, 15.00, t)
                canvas *= fade_out

            # Vignette + deterministic tiled film grain (in-place to keep 8K lean)
            canvas *= vignette
            gx_off = (frame_idx * 37) % tile_sz
            gy_off = (frame_idx * 53) % tile_sz
            canvas += grain_full[gy_off : gy_off + h, gx_off : gx_off + w, None]

            np.clip(canvas, 0.0, 1.0, out=canvas)
            canvas *= 255.0
            rgb_bytes = canvas.astype(np.uint8).tobytes()
            chunk_sz = 1048576
            for off in range(0, len(rgb_bytes), chunk_sz):
                proc.stdin.write(rgb_bytes[off : off + chunk_sz])

            if (frame_idx + 1) % 60 == 0 or frame_idx == TOTAL_FRAMES - 1:
                elapsed = time.perf_counter() - t_start
                print(f"[sanctum_key] Frame {frame_idx + 1}/{TOTAL_FRAMES} ({t:.2f}s) · elapsed {elapsed:.1f}s", flush=True)

        proc.stdin.close()
        ret = proc.wait()
        if ret != 0:
            raise RuntimeError(f"ffmpeg failed with exit code {ret}")
    finally:
        if proc.stdin and not proc.stdin.closed:
            proc.stdin.close()
        try:
            os.unlink(tmp_wav.name)
        except OSError:
            pass

    total_elapsed = time.perf_counter() - t_start
    print(f"[sanctum_key] Done! Wrote {out_path} in {total_elapsed:.2f}s")


def main() -> None:
    parser = argparse.ArgumentParser(description="THE SANCTUM KEY — Procedural 15s Cinema Renderer")
    parser.add_argument("--res", choices=["1080p", "4k", "8k"], default="1080p", help="Output resolution")
    parser.add_argument("--out", default="sanctum_key.mp4", help="Output MP4 file path")
    args = parser.parse_args()
    render_video(args.res, args.out)


if __name__ == "__main__":
    main()
