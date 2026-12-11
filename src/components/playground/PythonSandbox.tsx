"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Play, Square, RotateCcw, ExternalLink, CheckCircle2, XCircle, Terminal } from "lucide-react";
import {
  PyodideRunner,
  type PythonRunResult,
  type PythonTestCase,
  type WorkerStatus,
} from "./PyodideRunner";

const CodeMirrorPythonEditor = dynamic(
  () => import("./CodeMirrorPythonEditor").then((m) => m.CodeMirrorPythonEditor),
  {
    ssr: false,
    loading: () => (
      <div className="h-[220px] w-full border border-[#c9a24d]/25 bg-[#0c0a08] p-4 text-xs text-[#c8bca8]">
        Loading CodeMirror Python editor...
      </div>
    ),
  }
);

interface PythonSandboxProps {
  title?: string;
  initialCode: string;
  tests?: PythonTestCase[];
  colabUrl?: string;
  colabNote?: string;
  minHeight?: string;
  onAllTestsPassed?: () => void;
}

export function PythonSandbox({
  title = "Python Forge (Pyodide Web Worker)",
  initialCode,
  tests,
  colabUrl,
  colabNote,
  minHeight = "220px",
  onAllTestsPassed,
}: PythonSandboxProps) {
  const [code, setCode] = useState(initialCode);
  const [status, setStatus] = useState<WorkerStatus>("idle");
  const [statusMessage, setStatusMessage] = useState("Ready (click Run to boot Python)");
  const [result, setResult] = useState<PythonRunResult | null>(null);
  const [timeoutSec, setTimeoutSec] = useState<number>(12);

  const runnerRef = useRef<PyodideRunner | null>(null);
  const onPassRef = useRef(onAllTestsPassed);
  onPassRef.current = onAllTestsPassed;

  useEffect(() => {
    setCode(initialCode);
    setResult(null);
  }, [initialCode]);

  useEffect(() => {
    const runner = new PyodideRunner((nextStatus, msg) => {
      setStatus(nextStatus);
      if (msg) setStatusMessage(msg);
    });
    runnerRef.current = runner;
    return () => {
      runner.dispose();
      runnerRef.current = null;
    };
  }, []);

  const handleRun = useCallback(async () => {
    const runner = runnerRef.current;
    if (!runner) return;
    setStatus("running");
    setStatusMessage("Running in background worker...");
    const res = await runner.run(code, {
      timeoutMs: timeoutSec * 1000,
      tests,
    });
    setResult(res);
    if (!res.error && tests && tests.length > 0 && res.tests.every((t) => t.passed)) {
      onPassRef.current?.();
    }
  }, [code, tests, timeoutSec]);

  const handleStop = useCallback(() => {
    runnerRef.current?.stop();
  }, []);

  const handleReset = useCallback(() => {
    setCode(initialCode);
    setResult(null);
  }, [initialCode]);

  const isBusy = status === "booting" || status === "running";

  return (
    <div className="border border-[#c9a24d]/30 bg-[#120f0c] text-[#f2eadc]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c9a24d]/20 bg-[#17130f] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-[#c9a24d]" />
          <span className="font-temple-serif text-sm font-semibold">{title}</span>
          <span className="text-[11px] text-[#c8bca8]">· {statusMessage}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1 text-[11px] text-[#c8bca8]">
            <span>Limit</span>
            <select
              value={timeoutSec}
              onChange={(e) => setTimeoutSec(Number(e.target.value))}
              className="border border-[#c9a24d]/25 bg-[#0e0c0a] px-1.5 py-0.5 text-[11px] text-[#f2eadc]"
            >
              <option value={5}>5s</option>
              <option value={12}>12s</option>
              <option value={25}>25s</option>
            </select>
          </label>

          {colabUrl && (
            <a
              href={colabUrl}
              target="_blank"
              rel="noreferrer"
              title={colabNote || "Open full PyTorch / GPU notebook in Google Colab"}
              className="temple-plaque-btn text-[11px]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#c9a24d]" />
              <span>Open in Colab</span>
            </a>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="temple-plaque-btn text-[11px]"
            title="Reset code to original template"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          {isBusy ? (
            <button
              type="button"
              onClick={handleStop}
              className="temple-seal-btn text-[11px] py-1.5 px-3"
            >
              <Square className="h-3.5 w-3.5 inline mr-1" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleRun()}
              className="temple-seal-btn text-[11px] py-1.5 px-3"
            >
              <Play className="h-3.5 w-3.5 inline mr-1" />
              <span>{tests && tests.length > 0 ? "Run & Check Tests" : "Run Python"}</span>
            </button>
          )}
        </div>
      </div>

      {/* CodeMirror 6 Editor */}
      <CodeMirrorPythonEditor
        value={code}
        onChange={setCode}
        onRunShortcut={() => void handleRun()}
        minHeight={minHeight}
      />

      {/* Output, Plots & Test Results */}
      {result && (
        <div className="border-t border-[#c9a24d]/20 bg-[#0b0907] p-4 space-y-3 text-xs font-mono">
          {result.stdout && (
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[#c9a24d] mb-1">
                Output (stdout)
              </div>
              <pre className="whitespace-pre-wrap text-[#f2eadc] bg-[#14110e] p-2.5 border border-[#c9a24d]/15">
                {result.stdout}
              </pre>
            </div>
          )}

          {result.stderr && (
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[#e07a5f] mb-1">
                Stderr
              </div>
              <pre className="whitespace-pre-wrap text-[#e07a5f] bg-[#14110e] p-2.5 border border-[#a62c2b]/30">
                {result.stderr}
              </pre>
            </div>
          )}

          {result.error && (
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[#e07a5f] mb-1">
                Error Traceback
              </div>
              <pre className="whitespace-pre-wrap text-[#f4a29e] bg-[#1d1111] p-2.5 border border-[#a62c2b]/45">
                {result.error}
              </pre>
            </div>
          )}

          {result.plots.length > 0 && (
            <div className="space-y-2">
              <div className="text-[10px] uppercase tracking-wider text-[#c9a24d]">
                Generated Plots ({result.plots.length})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.plots.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`Python plot ${idx + 1}`}
                    className="w-full border border-[#c9a24d]/25 bg-[#0e0c0a]"
                  />
                ))}
              </div>
            </div>
          )}

          {result.tests.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] uppercase tracking-wider text-[#c9a24d]">
                Test Cases ({result.tests.filter((t) => t.passed).length}/{result.tests.length} passed)
              </div>
              {result.tests.map((t) => (
                <div
                  key={t.id}
                  className={`flex items-start justify-between gap-2 px-3 py-2 border ${
                    t.passed
                      ? "border-[#6fa68e]/35 bg-[#111a16] text-[#cfe8dc]"
                      : "border-[#a62c2b]/45 bg-[#1c1010] text-[#f2b8b5]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {t.passed ? (
                      <CheckCircle2 className="h-4 w-4 text-[#6fa68e] shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-[#e07a5f] shrink-0" />
                    )}
                    <span>
                      {t.hidden ? `Hidden Test (${t.label})` : t.label}
                    </span>
                  </div>
                  {!t.passed && t.error && (
                    <span className="text-[11px] text-[#f4a29e] text-right">{t.error}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
