"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Play, CheckCircle2, XCircle, Loader2, History } from "lucide-react";
import type { PublicPracticeQuestion } from "@/lib/courses/loader";
import type { JudgeLanguage } from "@/lib/courses/schema";
import {
  getSubmissionStore,
  type JudgeVerdict,
  type PerTestResult,
  type SubmissionRecord,
} from "@/lib/courses/submission-store";
import { runPythonInWorker } from "@/components/playground/PyodideRunner";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-[260px] flex items-center justify-center bg-[#0c0a08] text-xs text-[#9c8e78]">
      Loading temple editor...
    </div>
  ),
});

export function CourseJudgePanel({
  course,
  moduleId,
  lessonSlug,
  lessonId,
  question,
  onSolved,
}: {
  course: string;
  moduleId: string;
  lessonSlug: string;
  lessonId: string;
  question: PublicPracticeQuestion;
  onSolved: (qId: string) => void;
}) {
  const [lang, setLang] = useState<JudgeLanguage>(question.languages[0] ?? "python");
  const [code, setCode] = useState<string>(question.starterCode[question.languages[0] ?? "python"] ?? "");
  const [running, setRunning] = useState(false);
  const [verdict, setVerdict] = useState<JudgeVerdict | null>(null);
  const [results, setResults] = useState<PerTestResult[]>([]);
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [history, setHistory] = useState<SubmissionRecord[]>([]);

  useEffect(() => {
    setCode(question.starterCode[lang] ?? "");
  }, [lang, question]);

  useEffect(() => {
    getSubmissionStore()
      .listByQuestion(question.id)
      .then(setHistory)
      .catch(() => {});
  }, [question.id]);

  const handleJudge = async () => {
    setRunning(true);
    setStatusMsg("");
    setVerdict(null);
    setResults([]);
    try {
      // Try server judge first (evaluates visible + hidden tests cleanly)
      const res = await fetch("/api/judge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course,
          module: moduleId,
          lessonSlug,
          questionId: question.id,
          language: lang,
          code,
        }),
      });

      let finalVerdict: JudgeVerdict = "RE";
      let finalResults: PerTestResult[] = [];
      let totalMs = 0;

      if (res.ok) {
        const data = (await res.json()) as {
          verdict: JudgeVerdict;
          runtimeMs: number;
          results: PerTestResult[];
        };
        finalVerdict = data.verdict;
        finalResults = data.results;
        totalMs = data.runtimeMs;
      } else if (lang === "python") {
        // Fallback: evaluate visible tests in client Pyodide Web Worker when /api/judge is disabled
        const vis = question.visibleTests;
        let allPass = true;
        const pyResults: PerTestResult[] = [];
        for (const tc of vis) {
          const wrapped = `import sys, io\nsys.stdin = io.StringIO(${JSON.stringify(tc.input)})\n${code}`;
          const t0 = performance.now();
          const out = await runPythonInWorker(wrapped, [], (msg) => setStatusMsg(msg));
          const dt = Math.round(performance.now() - t0);
          totalMs += dt;
          const actual = (out.stdout || "").trim();
          const exp = tc.expectedOutput.trim();
          const tol = tc.floatTolerance ?? question.floatTolerance;
          let pass = actual === exp;
          if (!pass && tol !== undefined) {
            const aN = Number(actual), eN = Number(exp);
            if (Number.isFinite(aN) && Number.isFinite(eN)) pass = Math.abs(aN - eN) <= tol;
          }
          const v: JudgeVerdict = out.error ? "RE" : pass ? "AC" : "WA";
          if (v !== "AC") allPass = false;
          pyResults.push({
            testId: tc.id,
            label: tc.label,
            hidden: false,
            verdict: v,
            runtimeMs: dt,
            actualOutput: actual,
            expectedOutput: exp,
            error: out.error ?? undefined,
          });
        }
        finalVerdict = pyResults.find((r) => r.verdict !== "AC")?.verdict ?? (allPass ? "AC" : "WA");
        finalResults = pyResults;
        if (question.hiddenTestCount > 0) {
          setStatusMsg(`Visible tests judged in Pyodide. Enable ENABLE_LOCAL_RUNNER=true in .env.local to run ${question.hiddenTestCount} hidden server tests.`);
        }
      } else {
        const errBody = await res.json().catch(() => ({ error: "Local C++ runner disabled" }));
        setStatusMsg(errBody.error || "Enable ENABLE_LOCAL_RUNNER=true in .env.local for local C++ g++ judging.");
        setRunning(false);
        return;
      }

      setVerdict(finalVerdict);
      setResults(finalResults);
      if (finalVerdict === "AC") onSolved(question.id);

      const rec: SubmissionRecord = {
        id: `${question.id}-${Date.now()}`,
        questionId: question.id,
        lessonId,
        language: lang,
        code,
        verdict: finalVerdict,
        results: finalResults,
        runtimeMs: totalMs,
        timestamp: new Date().toISOString(),
      };
      await getSubmissionStore().save(rec);
      setHistory((prev) => [rec, ...prev.slice(0, 4)]);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Execution failed");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="border border-[#c9a24d]/25 bg-[#120f0c] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-[#c9a24d]">{question.difficulty}</span>
          <h4 className="font-temple-serif text-lg text-[#f2eadc]">{question.title}</h4>
        </div>
        <div className="flex items-center gap-2">
          {question.languages.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={`px-3 py-1 text-xs uppercase tracking-wider border ${
                lang === l
                  ? "border-[#c9a24d] bg-[#c9a24d]/15 text-[#c9a24d]"
                  : "border-[#c9a24d]/20 text-[#9c8e78] hover:text-[#f2eadc]"
              }`}
            >
              {l === "cpp" ? "C++17" : l}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-[#d8ccb8]">{question.prompt}</p>

      <div className="border border-[#c9a24d]/20 overflow-hidden">
        <MonacoEditor
          height="240px"
          language={lang === "cpp" ? "cpp" : lang}
          theme="vs-dark"
          value={code}
          onChange={(v) => setCode(v ?? "")}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            scrollBeyondLastLine: false,
            automaticLayout: true,
          }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleJudge}
          disabled={running}
          className="inline-flex items-center gap-2 bg-[#a62c2b] hover:bg-[#b83534] text-[#f2eadc] px-4 py-2 text-xs uppercase tracking-wider disabled:opacity-50"
        >
          {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
          {running ? "Judging..." : "Submit & Judge"}
        </button>

        {verdict && (
          <div className={`inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1 border ${
            verdict === "AC"
              ? "border-[#6fa68e] text-[#6fa68e] bg-[#6fa68e]/10"
              : "border-[#e07a5f] text-[#e07a5f] bg-[#a62c2b]/15"
          }`}>
            {verdict === "AC" ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
            Verdict: {verdict}
          </div>
        )}
      </div>

      {statusMsg && <div className="text-xs text-[#c9a24d] font-mono">{statusMsg}</div>}

      {results.length > 0 && (
        <div className="space-y-1.5 border-t border-[#c9a24d]/15 pt-3">
          {results.map((r) => (
            <div key={r.testId} className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono bg-[#0c0a08] px-3 py-2 border border-[#c9a24d]/10">
              <span className="text-[#f2eadc]">{r.label}</span>
              <span className={r.verdict === "AC" ? "text-[#6fa68e]" : "text-[#e07a5f]"}>
                {r.verdict} ({r.runtimeMs}ms)
              </span>
              {r.error && <div className="w-full text-[11px] text-[#e07a5f] mt-1 whitespace-pre-wrap">{r.error}</div>}
              {!r.hidden && r.verdict === "WA" && (
                <div className="w-full text-[11px] text-[#b5aa97] mt-1">
                  Expected: <code className="text-[#6fa68e]">{r.expectedOutput}</code> · Got:{" "}
                  <code className="text-[#e07a5f]">{r.actualOutput}</code>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {history.length > 0 && (
        <div className="text-[11px] text-[#9c8e78] flex items-center gap-2 pt-1">
          <History className="w-3.5 h-3.5" />
          Last {history.length} saved submission(s): {history.map((h) => `${h.verdict} (${h.language})`).join(" · ")}
        </div>
      )}
    </div>
  );
}
