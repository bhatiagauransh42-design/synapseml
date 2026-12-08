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
    iconBox: string;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  definition: {
    container: "border-[#c9a24d]/30 border-l-2 border-l-[#c9a24d] bg-[#120f0c]",
    badge: "text-[#c9a24d]",
    iconBox: "border-[#c9a24d]/35 bg-[#1b1510] text-[#c9a24d]",
    label: "Definition",
    Icon: BookMarked,
  },
  theorem: {
    container: "border-[#c9a24d]/35 border-l-2 border-l-[#c9a24d] bg-[#1b1510]",
    badge: "text-[#c9a24d]",
    iconBox: "border-[#c9a24d]/40 bg-[#120f0c] text-[#c9a24d]",
    label: "Theorem / Law",
    Icon: Compass,
  },
  intuition: {
    container: "border-[#c9a24d]/30 border-l-2 border-l-[#c9a24d]/80 bg-[#120f0c]",
    badge: "text-[#c9a24d]",
    iconBox: "border-[#c9a24d]/35 bg-[#1b1510] text-[#c9a24d]",
    label: "Key Intuition",
    Icon: Lightbulb,
  },
  warning: {
    container: "border-[#c9a24d]/30 border-l-2 border-l-[#a62c2b] bg-[#1b1510]",
    badge: "text-[#c9a24d]",
    iconBox: "border-[#a62c2b]/55 bg-[#a62c2b]/15 text-[#f2eadc]",
    label: "Common Pitfall",
    Icon: AlertTriangle,
  },
  tradeoff: {
    container: "border-[#c9a24d]/35 border-l-2 border-l-[#c9a24d] bg-[#120f0c]",
    badge: "text-[#c9a24d]",
    iconBox: "border-[#c9a24d]/35 bg-[#1b1510] text-[#c9a24d]",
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
        "my-6 border p-4 sm:p-5",
        style.container
      )}
    >
      <div className="flex items-center gap-2.5 mb-2.5">
        <div
          className={cn(
            "flex h-7 w-7 items-center justify-center border",
            style.iconBox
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
          <h4 className="font-temple-serif text-sm font-semibold text-[#f2eadc]">
            {title}
          </h4>
        </div>
      </div>
      <div className="text-sm leading-7 text-[#f2eadc]/90 pl-9 space-y-2">
        {children}
      </div>
    </div>
  );
}
