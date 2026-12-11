"use client";

import React, { useMemo } from "react";
import katex from "katex";

export function KatexMath({ latex, displayMode = true }: { latex: string; displayMode?: boolean }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex, displayMode]);

  return (
    <div
      className="overflow-x-auto py-1 text-[#f2eadc]"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
