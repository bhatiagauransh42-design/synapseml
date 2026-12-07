import React from "react";
import {
  AlertTriangle,
  BookMarked,
  Compass,
  Lightbulb,
  Scale,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type DefinitionVariant =
  | "definition"
  | "theorem"
  | "intuition"
  | "warning"
  | "tradeoff";

interface DefinitionBoxProps {
  title: string;
  variant?: DefinitionVariant;
  children: React.ReactNode;
}

const VARIANT_STYLES: Record<
  DefinitionVariant,
  {
    container: string;
    badge: string;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  definition: {
    container: "border-indigo-500/30 bg-indigo-500/10",
    badge: "text-indigo-400",
    label: "Definition",
    Icon: BookMarked,
  },
  theorem: {
    container: "border-violet-500/30 bg-violet-500/10",
    badge: "text-violet-400",
    label: "Theorem / Law",
    Icon: Compass,
  },
  intuition: {
    container: "border-emerald-500/30 bg-emerald-500/10",
    badge: "text-emerald-400",
    label: "Key Intuition",
    Icon: Lightbulb,
  },
  warning: {
    container: "border-rose-500/30 bg-rose-500/10",
    badge: "text-rose-400",
    label: "Common Pitfall",
    Icon: AlertTriangle,
  },
  tradeoff: {
    container: "border-amber-500/30 bg-amber-500/10",
    badge: "text-amber-400",
    label: "Engineering Trade-off",
    Icon: Scale,
  },
};

export function DefinitionBox({
  title,
  variant = "definition",
  children,
}: DefinitionBoxProps) {
  const style = VARIANT_STYLES[variant];
  const Icon = style.Icon;

  return (
    <div
      className={cn(
        "my-6 rounded-xl border p-4 sm:p-5 shadow-sm",
        style.container
      )}
    >
      <div className="flex items-center gap-2.5 mb-2">
        <div
          className={cn(
            "flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--background)]/70 border border-[var(--border)]",
            style.badge
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <span
            className={cn(
              "block text-[10px] font-mono uppercase tracking-wider",
              style.badge
            )}
          >
            {style.label}
          </span>
          <h4 className="text-sm font-semibold text-[var(--foreground)]">
            {title}
          </h4>
        </div>
      </div>
      <div className="text-sm leading-7 text-[var(--foreground)]/90 pl-9 space-y-2">
        {children}
      </div>
    </div>
  );
}
