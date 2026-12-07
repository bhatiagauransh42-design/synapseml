"use client";

import React from "react";
import { SlidersHorizontal } from "lucide-react";

interface VisualizerLayoutProps {
  title: string;
  subtitle?: string;
  badge?: string;
  controls: React.ReactNode;
  canvas: React.ReactNode;
  footer?: React.ReactNode;
}

export function VisualizerLayout({
  title,
  subtitle,
  badge = "Interactive Lab",
  controls,
  canvas,
  footer,
}: VisualizerLayoutProps) {
  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--muted)]/40 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[var(--foreground)]">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-[var(--muted-foreground)]">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-mono text-indigo-400">
          {badge}
        </span>
      </div>

      {/* Controls Panel + Canvas Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Controls Panel */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[var(--border)] bg-[var(--muted)]/20 p-5 space-y-5">
          {controls}
        </div>

        {/* Canvas */}
        <div className="lg:col-span-8 p-5 flex flex-col justify-between bg-[var(--background)]/40">
          {canvas}
        </div>
      </div>

      {footer && (
        <div className="border-t border-[var(--border)] bg-[var(--muted)]/20 px-5 py-3 text-xs text-[var(--muted-foreground)]">
          {footer}
        </div>
      )}
    </div>
  );
}
