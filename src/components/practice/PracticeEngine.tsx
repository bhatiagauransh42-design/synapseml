"use client";

import React, { useState } from "react";
import katex from "katex";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Code2,
  HelpCircle,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface McqQuestion {
  id: string;
  type: "mcq";
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  mathDerivation?: string;
}

export interface CodeFillQuestion {
  id: string;
  type: "code-fill";
  prompt: string;
  codeTemplate: string; // Use ___ for each blank
  answers: string[];
  explanation: string;
  mathDerivation?: string;
}

export type PracticeQuestion = McqQuestion | CodeFillQuestion;

function KatexFormula({ tex }: { tex: string }) {
  const html = katex.renderToString(tex, {
    displayMode: true,
    throwOnError: false,
  });
  return (
    <div
      className="my-2 overflow-x-auto rounded-lg bg-black/30 px-3 py-2 text-sm"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function PracticeEngine({
  title = "Knowledge Check & Practice Engine",
  questions,
}: {
  title?: string;
  questions: PracticeQuestion[];
}) {
  const [mcqSelections, setMcqSelections] = useState<Record<string, number>>(
    {}
  );
  const [fillInputs, setFillInputs] = useState<Record<string, string[]>>({});
  const [submitted, setSubmitted] = useState<
    Record<string, { isCorrect: boolean }>
  >({});

  if (!questions || questions.length === 0) return null;

  const totalAnswered = Object.keys(submitted).length;
  const totalCorrect = Object.values(submitted).filter(
    (s) => s.isCorrect
  ).length;

  const submitMcq = (q: McqQuestion) => {
    const selected = mcqSelections[q.id];
    if (selected === undefined) return;
    setSubmitted((prev) => ({
      ...prev,
      [q.id]: { isCorrect: selected === q.correctIndex },
    }));
  };

  const submitFill = (q: CodeFillQuestion) => {
    const userVals = fillInputs[q.id] ?? [];
    const isCorrect = q.answers.every(
      (ans, idx) =>
        (userVals[idx] ?? "").trim().toLowerCase() === ans.trim().toLowerCase()
    );
    setSubmitted((prev) => ({
      ...prev,
      [q.id]: { isCorrect },
    }));
  };

  const resetQuestion = (id: string) => {
    setSubmitted((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  return (
    <section
      id="practice-engine"
      className="my-10 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-lg"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--muted)]/40 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400 border border-violet-500/30">
            <HelpCircle className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold">{title}</h2>
            <p className="text-xs text-[var(--muted-foreground)]">
              MCQ & Code Fill-in-the-Blank with instant math-grounded feedback
            </p>
          </div>
        </div>
        <div className="rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1 font-mono text-xs">
          Score:{" "}
          <span className="text-emerald-400 font-semibold">{totalCorrect}</span>
          /{totalAnswered} ({questions.length} total)
        </div>
      </div>

      {/* Questions */}
      <div className="divide-y divide-[var(--border)]">
        {questions.map((q, qIdx) => {
          const result = submitted[q.id];

          return (
            <div key={q.id} className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 rounded bg-[var(--muted)] px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-[var(--muted-foreground)]">
                    {q.type === "code-fill" ? (
                      <>
                        <Code2 className="h-3 w-3 text-amber-400" />
                        <span>Code Fill-in-the-Blank</span>
                      </>
                    ) : (
                      <span>Multiple Choice</span>
                    )}
                    <span>· Q{qIdx + 1}</span>
                  </span>
                  <p className="text-sm sm:text-[15px] font-medium text-[var(--foreground)] pt-1">
                    {q.prompt}
                  </p>
                </div>

                {result && (
                  <button
                    type="button"
                    onClick={() => resetQuestion(q.id)}
                    className="shrink-0 inline-flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-1 text-[11px] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Retry</span>
                  </button>
                )}
              </div>

              {/* MCQ Body */}
              {q.type === "mcq" && (
                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = mcqSelections[q.id] === oIdx;
                    const showCorrect = result && oIdx === q.correctIndex;
                    const showWrong =
                      result && isSelected && oIdx !== q.correctIndex;

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={Boolean(result)}
                        onClick={() =>
                          setMcqSelections((prev) => ({
                            ...prev,
                            [q.id]: oIdx,
                          }))
                        }
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition-all",
                          showCorrect
                            ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200"
                            : showWrong
                            ? "border-rose-500/60 bg-rose-500/15 text-rose-200"
                            : isSelected
                            ? "border-indigo-500 bg-indigo-500/15 text-[var(--foreground)]"
                            : "border-[var(--border)] bg-[var(--background)]/50 hover:bg-[var(--muted)]/50"
                        )}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px] font-mono">
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span className="flex-1">{opt}</span>
                      </button>
                    );
                  })}

                  {!result && (
                    <button
                      type="button"
                      disabled={mcqSelections[q.id] === undefined}
                      onClick={() => submitMcq(q)}
                      className="mt-2 rounded-lg bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-40 transition-colors"
                    >
                      Check Answer
                    </button>
                  )}
                </div>
              )}

              {/* Code Fill-in-the-Blank Body */}
              {q.type === "code-fill" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-zinc-800 bg-[#0d1117] p-4 font-mono text-xs sm:text-[13px] leading-7 text-zinc-200 overflow-x-auto">
                    {q.codeTemplate.split("___").map((segment, idx, arr) => {
                      const currentInputs = fillInputs[q.id] ?? [];
                      return (
                        <React.Fragment key={idx}>
                          <span className="whitespace-pre-wrap">{segment}</span>
                          {idx < arr.length - 1 && (
                            <input
                              type="text"
                              disabled={Boolean(result)}
                              value={currentInputs[idx] ?? ""}
                              onChange={(e) => {
                                const next = [...currentInputs];
                                next[idx] = e.target.value;
                                setFillInputs((prev) => ({
                                  ...prev,
                                  [q.id]: next,
                                }));
                              }}
                              placeholder="type..."
                              className={cn(
                                "mx-1 inline-block w-28 sm:w-36 rounded border px-2 py-0.5 font-mono text-xs outline-none transition-colors",
                                result
                                  ? (currentInputs[idx] ?? "")
                                      .trim()
                                      .toLowerCase() ===
                                    q.answers[idx].trim().toLowerCase()
                                    ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                                    : "border-rose-500 bg-rose-500/20 text-rose-300"
                                  : "border-indigo-500/50 bg-zinc-900 text-indigo-300 focus:border-indigo-400"
                              )}
                            />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {!result && (
                    <button
                      type="button"
                      onClick={() => submitFill(q)}
                      className="rounded-lg bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 transition-colors"
                    >
                      Verify Code
                    </button>
                  )}
                </div>
              )}

              {/* Immediate Mental-Model Correction / Explanation Block */}
              <AnimatePresence>
                {result && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className={cn(
                      "rounded-xl border p-4 text-sm",
                      result.isCorrect
                        ? "border-emerald-500/35 bg-emerald-500/10"
                        : "border-rose-500/35 bg-rose-500/10"
                    )}
                  >
                    <div className="flex items-center gap-2 font-semibold mb-1.5">
                      {result.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          <span className="text-emerald-300">
                            Correct! Mental Model Verified
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-rose-400" />
                          <span className="text-rose-300">
                            Not quite — Derivation & Crisp Theory Correction
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-[var(--foreground)]/90">
                      {q.explanation}
                    </p>
                    {q.type === "code-fill" && !result.isCorrect && (
                      <p className="mt-2 font-mono text-xs text-amber-300">
                        Expected blank(s): {q.answers.join(" , ")}
                      </p>
                    )}
                    {q.mathDerivation && (
                      <KatexFormula tex={q.mathDerivation} />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
