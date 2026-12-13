import React from "react";
import { codeToHtml } from "shiki";
import { Terminal } from "lucide-react";
import { CopyButton } from "./CopyButton";
import { SystemCodeRunner } from "@/components/playground/SystemCodeRunner";

interface CodeTerminalProps {
  language?: "python" | "bash" | "json" | "sql" | "typescript" | "cpp" | "javascript";
  title?: string;
  code?: string;
  children?: React.ReactNode;
}

export async function CodeTerminal({
  language = "python",
  title,
  code,
  children,
}: CodeTerminalProps) {
  const rawCode = (
    code ?? (typeof children === "string" ? children : "")
  ).trim();

  let highlightedHtml = "";
  try {
    highlightedHtml = await codeToHtml(rawCode, {
      lang: language,
      theme: "github-dark-default",
    });
  } catch {
    highlightedHtml = `<pre class="p-4 text-xs text-zinc-200 overflow-x-auto"><code>${rawCode
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")}</code></pre>`;
  }

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-zinc-800 bg-[#0d1117] shadow-lg">
      {/* Terminal Top Bar */}
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/90 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <div className="flex items-center gap-1.5 text-xs font-mono text-zinc-400">
            <Terminal className="h-3.5 w-3.5 text-indigo-400" />
            <span>{title ?? `${language} terminal`}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-mono uppercase text-zinc-400">
            {language}
          </span>
          <CopyButton text={rawCode} />
        </div>
      </div>

      {/* Highlighted Code */}
      <div
        className="overflow-x-auto text-[13px] leading-6 [&>pre]:!bg-transparent [&>pre]:p-4 [&>pre]:m-0 font-mono"
        dangerouslySetInnerHTML={{ __html: highlightedHtml }}
      />

      {/* Interactive Local / In-Browser System Compiler */}
      <SystemCodeRunner initialCode={rawCode} language={language} />
    </div>
  );
}
