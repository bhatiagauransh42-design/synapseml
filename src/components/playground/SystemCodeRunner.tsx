"use client";

import React, { useState } from "react";
import { Play, RotateCcw, Edit3, TerminalSquare, Loader2 } from "lucide-react";
import { runPythonInWorker } from "./PyodideRunner";

interface SystemCodeRunnerProps {
  initialCode: string;
  language: string;
  defaultOpen?: boolean;
  tests?: Array<{ id: string; label: string; input?: string; expectedOutput?: string; pythonAssert?: string }>;
}

export function SystemCodeRunner({
  initialCode,
  language,
  defaultOpen = false,
  tests,
}: SystemCodeRunnerProps) {
  const normLang = language.toLowerCase();
  const isRunnable =
    normLang === "python" ||
    normLang === "py" ||
    normLang === "cpp" ||
    normLang === "c++" ||
    normLang === "javascript" ||
    normLang === "js";

  const [editing, setEditing] = useState(defaultOpen);
  const [code, setCode] = useState(initialCode);
  const [stdinText, setStdinText] = useState("");
  const [running, setRunning] = useState(false);
  const [stdout, setStdout] = useState("");
  const [stderr, setStderr] = useState("");
  const [plots, setPlots] = useState<string[]>([]);
  const [testSummary, setTestSummary] = useState<string>("");

  if (!isRunnable) return null;

  const handleRun = async () => {
    setRunning(true);
    setStdout("");
    setStderr("");
    setPlots([]);
    setTestSummary("");
    try {
      if (normLang === "python" || normLang === "py") {
        const wrapped = stdinText
          ? `import sys, io\nsys.stdin = io.StringIO(${JSON.stringify(stdinText)})\n${code}`
          : code;
        const pyTests = (tests ?? [])
          .filter((t) => t.pythonAssert)
          .map((t) => ({ id: t.id, label: t.label, code: t.pythonAssert! }));
        const res = await runPythonInWorker(wrapped, pyTests);
        setStdout(res.stdout || "");
        setStderr(res.error || res.stderr || "");
        if (res.plots?.length) setPlots(res.plots);
        if (res.tests?.length) {
          const passed = res.tests.filter((t) => t.passed).length;
          setTestSummary(`Tests: ${passed}/${res.tests.length} passed`);
        }
      } else if (normLang === "javascript" || normLang === "js") {
        const logs: string[] = [];
        const mockConsole = {
          log: (...args: unknown[]) => logs.push(args.map((a) => String(a)).join(" ")),
          error: (...args: unknown[]) => logs.push("ERR: " + args.map((a) => String(a)).join(" ")),
        };
        try {
          const fn = new Function("console", code);
          fn(mockConsole);
          setStdout(logs.join("\n") || "(finished with no output)");
        } catch (err) {
          setStderr(err instanceof Error ? err.message : String(err));
        }
      } else {
        // C++: runs locally on user's machine via /api/run -> g++
        const res = await fetch("/api/run", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language: "cpp", code, stdin: stdinText }),
        });
        const data = await res.json();
        if (!res.ok) {
          setStderr(
            data.error ||
              "Local C++ runner disabled. Set ENABLE_LOCAL_RUNNER=true in .env.local (with g++ installed) to compile C++ on your machine."
          );
        } else {
          setStdout(data.stdout || "");
          setStderr(data.stderr || "");
        }
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="border-t border-[#c9a24d]/20 bg-[#0b0d0c] px-4 py-3 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-mono text-[#c9a24d]">
          <TerminalSquare className="w-3.5 h-3.5" />
          <span>
            {normLang.startsWith("py")
              ? "In-Browser Python (Pyodide on your system)"
              : normLang.startsWith("js") || normLang === "javascript"
              ? "In-Browser JavaScript Sandbox"
              : "Local C++17 Compiler (g++ on your system)"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="inline-flex items-center gap-1 border border-[#c9a24d]/30 px-2.5 py-1 text-[11px] text-[#c8bca8] hover:text-[#f2eadc]"
          >
            <Edit3 className="w-3 h-3" /> {editing ? "Hide Editor" : "Edit & Test"}
          </button>
          <button
            type="button"
            onClick={() => {
              setCode(initialCode);
              setStdout("");
              setStderr("");
              setPlots([]);
              setTestSummary("");
            }}
            className="inline-flex items-center gap-1 border border-[#c9a24d]/25 px-2 py-1 text-[11px] text-[#9c8e78] hover:text-[#f2eadc]"
            title="Reset code"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={handleRun}
            disabled={running}
            className="inline-flex items-center gap-1.5 bg-[#a62c2b] hover:bg-[#b83534] text-[#f2eadc] px-3 py-1 text-[11px] uppercase tracking-wider disabled:opacity-50"
          >
            {running ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
            {running ? "Running..." : "Run on System"}
          </button>
        </div>
      </div>

      {editing && (
        <div className="space-y-2">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={Math.min(16, Math.max(5, code.split("\n").length + 1))}
            spellCheck={false}
            className="w-full bg-[#080a09] border border-[#c9a24d]/25 p-3 font-mono text-xs text-[#f2eadc] outline-none focus:border-[#c9a24d]"
          />
          <input
            value={stdinText}
            onChange={(e) => setStdinText(e.target.value)}
            placeholder="Optional stdin input (e.g. 17 5)..."
            className="w-full bg-[#080a09] border border-[#c9a24d]/20 px-3 py-1.5 font-mono text-xs text-[#c8bca8] outline-none"
          />
        </div>
      )}

      {(stdout || stderr || testSummary || plots.length > 0) && (
        <div className="bg-[#080a09] border border-[#c9a24d]/20 p-3 space-y-2 font-mono text-xs">
          {testSummary && <div className="text-[#6fa68e]">{testSummary}</div>}
          {stdout && <pre className="text-[#6fa68e] whitespace-pre-wrap">{stdout}</pre>}
          {stderr && <pre className="text-[#e07a5f] whitespace-pre-wrap">{stderr}</pre>}
          {plots.map((src, i) => (
            <img key={i} src={src} alt={`Plot ${i + 1}`} className="max-w-full border border-[#c9a24d]/20" />
          ))}
        </div>
      )}
    </div>
  );
}
