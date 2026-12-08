"use client";

import React, { useEffect, useRef } from "react";

interface AmbientLifeCanvasProps {
  reducedMotion: boolean;
  paused?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  alpha: number;
  kind: "petal" | "mote";
}

export function AmbientLifeCanvas({
  reducedMotion,
  paused: externalPaused = false,
}: AmbientLifeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (reducedMotion || externalPaused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let paused = document.hidden;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const count = window.innerWidth < 768 ? 22 : 40;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const isPetal = i % 3 === 0;
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: isPetal ? 0.35 + Math.random() * 0.45 : 0.1 + Math.random() * 0.18,
        vy: isPetal ? 0.2 + Math.random() * 0.3 : -0.08 + Math.random() * 0.16,
        size: isPetal ? 3.5 + Math.random() * 3 : 1.1 + Math.random() * 1.4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.02,
        alpha: isPetal ? 0.25 + Math.random() * 0.25 : 0.15 + Math.random() * 0.22,
        kind: isPetal ? "petal" : "mote",
      };
    });

    const onVisibility = () => {
      paused = document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", resize);

    const tick = () => {
      if (!paused) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // Faint golden-hour mist band along the lower horizon
        const mist = ctx.createLinearGradient(0, h * 0.65, 0, h);
        mist.addColorStop(0, "rgba(242, 234, 220, 0)");
        mist.addColorStop(1, "rgba(201, 162, 77, 0.045)");
        ctx.fillStyle = mist;
        ctx.fillRect(0, h * 0.65, w, h * 0.35);

        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy + Math.sin(p.x * 0.01) * 0.12;
          p.rot += p.vrot;

          if (p.x > w + 20) p.x = -20;
          if (p.y > h + 20) p.y = -20;
          if (p.y < -20) p.y = h + 20;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          if (p.kind === "petal") {
            ctx.fillStyle = `rgba(218, 174, 96, ${p.alpha})`;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(242, 234, 220, ${p.alpha})`;
            ctx.beginPath();
            ctx.arc(0, 0, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
    };
  }, [reducedMotion, externalPaused]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10"
    />
  );
}
