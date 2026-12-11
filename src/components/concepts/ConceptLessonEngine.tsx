"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { CheckCircle2, HelpCircle, Eye, BookOpen, Sword, ArrowRight } from "lucide-react";
import type { AlgorithmTraceStep } from "@/lib/concepts/types";
import { getConceptBySlug } from "@/data/concepts";
import { useReadingMode } from "@/components/providers/ReadingModeProvider";
import { PythonSandbox } from "@/components/playground/PythonSandbox";
import { ChalkConceptCanvas } from "./ChalkConceptCanvas";
import { KatexMath } from "./KatexMath";

interface ConceptLessonEngineProps {
  slug: string;
}

export function ConceptLessonEngine({ slug }: ConceptLessonEngineProps) {
  const concept = getConceptBySlug(slug)!;
  const { isCompleted, markComplete } = useReadingMode();
  const [activeStep, setActiveStep] = useState<AlgorithmTraceStep | null>(null);
  const [codeTab, setCodeTab] = useState<"scratch" | "library">("scratch");
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [attemptedIds, setAttemptedIds] = useState<Record<string, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [passedPracticeIds, setPassedPracticeIds] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const handleStepSync = useCallback((step: AlgorithmTraceStep) => {
    setActiveStep(step);
  }, []);

  const handlePracticePass = useCallback(
    (qId: string) => {
      setAttemptedIds((p) => ({ ...p, [qId]: true }));
      setPassedPracticeIds((prev) => {
        const next = { ...prev, [qId]: true };
        const allPassed = concept.practice.every((q) => next[q.id]);
        if (allPassed) {
          markComplete(concept.katanaTopicSlug);
        }
        return next;
      });
    },
    [concept.katanaTopicSlug, concept.practice, markComplete]
  );

  const completed = isCompleted(concept.katanaTopicSlug);
  const passedCount = Object.values(passedPracticeIds).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#0e0c0a] text-[#f2eadc] px-4 sm:px-8 py-10">
      <div className="mx-auto max-w-5xl space-y-10">
        {/* Header Banner */}
        <header className="border-b border-[#c9a24d]/25 pb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.26em] text-[#c9a24d]">
              {concept.moduleTag} · Track: {concept.track}
            </div>
            <h1 className="font-temple-serif text-3xl sm:text-4xl font-semibold mt-1">
              {concept.title}
            </h1>
            <p className="text-sm text-[#c8bca8] mt-1.5 max-w-2xl">{concept.subtitle}</p>
            {concept.prerequisites.length > 0 && (
              <div className="mt-2 text-xs text-[#b5aa97]">
                Prerequisites: {concept.prerequisites.join(" · ")}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="border border-[#c9a24d]/35 bg-[#161310] px-3 py-1.5 text-xs flex items-center gap-1.5">
              <Sword className="h-3.5 w-3.5 text-[#c9a24d]" />
              <span>
                {completed
                  ? "Katana Progress: Forged"
                  : `Practice: ${passedCount}/${concept.practice.length} solved`}
              </span>
            </span>
            <Link href="/playground" className="temple-plaque-btn text-xs">
              Standalone Playground
            </Link>
            <Link href="/stations/overview" className="temple-seal-btn text-xs">
              Return to Temple
            </Link>
          </div>
        </header>

        {/* 1. CONCEPT & THEORY */}
        <section id="sec-1" className="space-y-4">
          <div className="text-[10px] uppercase tracking-[0.24em] text-[#c9a24d]">
            01 · Concept &amp; Theory
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-[#c9a24d]/25 bg-[#14110e] p-5 space-y-2">
              <h2 className="font-temple-serif text-lg font-semibold text-[#c9a24d]">
                Plain-English Intuition
              </h2>
              <p className="text-sm leading-relaxed text-[#f2eadc]/90">
                {concept.theory.intuition}
              </p>
            </div>
            <div className="border border-[#c9a24d]/25 bg-[#14110e] p-5 space-y-2">
              <h2 className="font-temple-serif text-lg font-semibold text-[#c9a24d]">
                Real-World Example
              </h2>
              <p className="text-sm leading-relaxed text-[#f2eadc]/90">
                {concept.theory.realExample}
              </p>
            </div>
          </div>

          <div className="border border-[#c9a24d]/25 bg-[#120f0c] p-5 space-y-3">
            <h3 className="font-temple-serif text-base font-semibold text-[#f2eadc]">
              Formal Definition &amp; Mathematics
            </h3>
            <p className="text-sm leading-relaxed text-[#c8bca8]">{concept.theory.formalIdea}</p>
            <div className="space-y-2 border-t border-[#c9a24d]/15 pt-3">
              {concept.theory.mathLatex.map((eq, idx) => (
                <KatexMath key={idx} latex={eq} />
              ))}
            </div>
          </div>
        </section>

        {/* 2. DIAGRAMS */}
        <section id="sec-2" className="space-y-4">
          <div className="text-[10px] uppercase tracking-[0.24em] text-[#c9a24d]">
            02 · Visual Diagrams
          </div>
          <div className="grid grid-cols-1 gap-4">
            {concept.diagrams.map((d) => (
              <div key={d.id} className="border border-[#c9a24d]/25 bg-[#141815] p-5 space-y-2">
                <h3 className="font-temple-serif text-base font-semibold text-[#f2eadc]">
                  {d.title}
                </h3>
                <div
                  className="w-full overflow-x-auto"
                  dangerouslySetInnerHTML={{ __html: d.svgMarkup }}
                />
                <p className="text-xs text-[#c8bca8]">{d.caption}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3 & 4. FLOWCHART & NUMBERED PSEUDOCODE (Synced with Interactive Animation) */}
        <section id="sec-3-4" className="space-y-4">
          <div className="text-[10px] uppercase tracking-[0.24em] text-[#c9a24d]">
            03 · Algorithm Flowchart &amp; 04 · Numbered Pseudocode
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 3. Flowchart */}
            <div className="border border-[#c9a24d]/25 bg-[#141815] p-4">
              <div className="text-xs font-temple-serif font-semibold text-[#c9a24d] mb-2">
                03 · Logic Flowchart (highlights active step)
              </div>
              <svg viewBox="0 0 420 340" className="w-full h-auto">
                {concept.flowchart.edges.map((edge, idx) => {
                  const fromN = concept.flowchart.nodes.find((n) => n.id === edge.from);
                  const toN = concept.flowchart.nodes.find((n) => n.id === edge.to);
                  if (!fromN || !toN) return null;
                  return (
                    <g key={idx}>
                      <line
                        x1={fromN.x}
                        y1={fromN.y + 18}
                        x2={toN.x}
                        y2={toN.y - 18}
                        stroke="rgba(201,162,77,0.45)"
                        strokeWidth="1.6"
                      />
                      {edge.label && (
                        <text
                          x={(fromN.x + toN.x) / 2 + 8}
                          y={(fromN.y + toN.y) / 2}
                          fill="#c8bca8"
                          fontSize="10"
                        >
                          {edge.label}
                        </text>
                      )}
                    </g>
                  );
                })}
                {concept.flowchart.nodes.map((node) => {
                  const isActive = activeStep?.activeNodeId === node.id;
                  return (
                    <g key={node.id}>
                      <rect
                        x={node.x - 115}
                        y={node.y - 18}
                        width={230}
                        height={36}
                        rx={node.kind === "start" || node.kind === "end" ? 16 : 3}
                        fill={isActive ? "#a62c2b" : "#1c1814"}
                        stroke={isActive ? "#f2eadc" : "#c9a24d"}
                        strokeWidth={isActive ? 2.2 : 1.2}
                      />
                      <text
                        x={node.x}
                        y={node.y + 4}
                        textAnchor="middle"
                        fill="#f2eadc"
                        fontSize="11"
                        fontWeight={isActive ? "700" : "500"}
                      >
                        {node.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* 4. Numbered Pseudocode */}
            <div className="border border-[#c9a24d]/25 bg-[#120f0c] p-4">
              <div className="text-xs font-temple-serif font-semibold text-[#c9a24d] mb-2">
                04 · Numbered Pseudocode
              </div>
              <ol className="space-y-1 font-mono text-xs">
                {concept.pseudocode.map((line, idx) => {
                  const lineNum = idx + 1;
                  const isActive = activeStep?.activeLine === lineNum;
                  return (
                    <li
                      key={lineNum}
                      className={`flex items-start gap-3 px-2.5 py-1.5 border-l-2 transition-colors ${
                        isActive
                          ? "border-[#e07a5f] bg-[#a62c2b]/25 text-[#f2eadc] font-semibold"
                          : "border-transparent text-[#c8bca8]"
                      }`}
                    >
                      <span className="w-5 text-right text-[#c9a24d]/75 select-none">
                        {lineNum}
                      </span>
                      <span className="whitespace-pre">{line}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>

        {/* 5. INTERACTIVE ANIMATION */}
        <section id="sec-5" className="space-y-4">
          <div className="text-[10px] uppercase tracking-[0.24em] text-[#c9a24d]">
            05 · Interactive Chalk Animation
          </div>
          <ChalkConceptCanvas concept={concept} onStepSync={handleStepSync} />
        </section>

        {/* 6. MAIN CODE (From Scratch & Library, Editable & Runnable) */}
        <section id="sec-6" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-[10px] uppercase tracking-[0.24em] text-[#c9a24d]">
              06 · Main Code (Editable &amp; Runnable in Pyodide)
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCodeTab("scratch")}
                className={`temple-plaque-btn text-xs ${
                  codeTab === "scratch" ? "border-[#c9a24d] bg-[#2a2117]" : ""
                }`}
              >
                {concept.mainCode.scratchTitle}
              </button>
              <button
                type="button"
                onClick={() => setCodeTab("library")}
                className={`temple-plaque-btn text-xs ${
                  codeTab === "library" ? "border-[#c9a24d] bg-[#2a2117]" : ""
                }`}
              >
                {concept.mainCode.libraryTitle}
              </button>
            </div>
          </div>

          <PythonSandbox
            title={
              codeTab === "scratch"
                ? concept.mainCode.scratchTitle
                : concept.mainCode.libraryTitle
            }
            initialCode={
              codeTab === "scratch"
                ? concept.mainCode.scratchCode
                : concept.mainCode.libraryCode
            }
            colabUrl={concept.mainCode.colabUrl}
            colabNote={concept.mainCode.colabNote}
            minHeight="260px"
          />
        </section>

        {/* 7. APPLIED QUESTIONS (3+ Solved Step-by-Step) */}
        <section id="sec-7" className="space-y-4">
          <div className="text-[10px] uppercase tracking-[0.24em] text-[#c9a24d]">
            07 · Applied Questions ({concept.appliedQuestions.length} Solved Problems)
          </div>
          <div className="space-y-4">
            {concept.appliedQuestions.map((aq, idx) => (
              <div key={aq.id} className="border border-[#c9a24d]/25 bg-[#14110e] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-temple-serif text-base font-semibold text-[#f2eadc]">
                    Problem {idx + 1}: {aq.title}
                  </h3>
                  <span className="text-[10px] uppercase tracking-wider border border-[#c9a24d]/30 px-2 py-0.5 text-[#c9a24d]">
                    {aq.domain}
                  </span>
                </div>
                <p className="text-sm text-[#c8bca8]">{aq.statement}</p>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#f2eadc]/90">
                  {aq.steps.map((s, sIdx) => (
                    <li key={sIdx}>{s}</li>
                  ))}
                </ol>
                <div className="border-t border-[#c9a24d]/20 pt-2 text-xs text-[#c9a24d] font-semibold">
                  Answer: {aq.answer}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 8. PRACTICE (5+ Easy -> Hard with Hints, Visible/Hidden Tests & Solution After Attempt) */}
        <section id="sec-8" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[10px] uppercase tracking-[0.24em] text-[#c9a24d]">
              08 · Practice Forge ({passedCount}/{concept.practice.length} Passed)
            </div>
            <button
              type="button"
              onClick={() => markComplete(concept.katanaTopicSlug)}
              className="temple-plaque-btn text-xs"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-[#6fa68e]" />
              <span>{completed ? "Completed in Katana Log" : "Mark Concept Complete"}</span>
            </button>
          </div>

          <div className="space-y-6">
            {concept.practice.map((q, idx) => {
              const isSolved = Boolean(passedPracticeIds[q.id]);
              const isAttempted = Boolean(attemptedIds[q.id]);
              const showHint = Boolean(openHints[q.id]);
              const showSol = Boolean(revealedSolutions[q.id]);

              return (
                <div key={q.id} className="border border-[#c9a24d]/30 bg-[#14110e] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-[#c9a24d] mr-2">
                        Q{idx + 1} · {q.difficulty}
                      </span>
                      <h3 className="inline font-temple-serif text-base font-semibold text-[#f2eadc]">
                        {q.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      {isSolved && (
                        <span className="text-xs text-[#6fa68e] flex items-center gap-1">
                          <CheckCircle2 className="h-4 w-4" /> Passed
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setOpenHints((p) => ({ ...p, [q.id]: !p[q.id] }))}
                        className="temple-plaque-btn text-[11px]"
                      >
                        <HelpCircle className="h-3.5 w-3.5 text-[#c9a24d]" />
                        <span>{showHint ? "Hide Hint" : "Hint"}</span>
                      </button>
                      <button
                        type="button"
                        disabled={!isAttempted}
                        onClick={() =>
                          setRevealedSolutions((p) => ({ ...p, [q.id]: !p[q.id] }))
                        }
                        title={
                          isAttempted
                            ? "Show reference solution"
                            : "Run your code at least once to unlock solution"
                        }
                        className="temple-plaque-btn text-[11px] disabled:opacity-40"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#c9a24d]" />
                        <span>{showSol ? "Hide Solution" : "Solution"}</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-[#c8bca8]">{q.prompt}</p>

                  {showHint && (
                    <div className="border border-[#c9a24d]/30 bg-[#1a1611] px-3 py-2 text-xs text-[#f2eadc]">
                      <strong className="text-[#c9a24d]">Hint:</strong> {q.hint}
                    </div>
                  )}

                  <div
                    onClick={() => setAttemptedIds((p) => ({ ...p, [q.id]: true }))}
                  >
                    <PythonSandbox
                      title={`Practice ${idx + 1}: ${q.title}`}
                      initialCode={q.starterCode}
                      tests={q.tests}
                      minHeight="170px"
                      onAllTestsPassed={() => handlePracticePass(q.id)}
                    />
                  </div>

                  {showSol && (
                    <div className="border border-[#6fa68e]/35 bg-[#0e1512] p-3">
                      <div className="text-[10px] uppercase tracking-wider text-[#6fa68e] mb-1.5">
                        Reference Solution
                      </div>
                      <pre className="whitespace-pre-wrap font-mono text-xs text-[#f2eadc]">
                        {q.referenceSolution}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 9. WRAP-UP */}
        <section id="sec-9" className="space-y-6 border-t border-[#c9a24d]/25 pt-8">
          <div className="text-[10px] uppercase tracking-[0.24em] text-[#c9a24d]">
            09 · Wrap-Up, Quiz, Cheat Sheet &amp; Interviews
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-[#c9a24d]/25 bg-[#14110e] p-5 space-y-2">
              <h3 className="font-temple-serif text-base font-semibold text-[#e07a5f]">
                Common Mistakes
              </h3>
              <ul className="list-disc list-inside space-y-1.5 text-xs text-[#c8bca8]">
                {concept.wrapUp.commonMistakes.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>

            <div className="border border-[#c9a24d]/25 bg-[#14110e] p-5 space-y-2">
              <h3 className="font-temple-serif text-base font-semibold text-[#c9a24d]">
                Quick Cheat Sheet
              </h3>
              <ul className="list-disc list-inside space-y-1.5 text-xs text-[#f2eadc]/90">
                {concept.wrapUp.cheatSheet.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Short Quiz */}
          <div className="border border-[#c9a24d]/25 bg-[#120f0c] p-5 space-y-4">
            <h3 className="font-temple-serif text-base font-semibold text-[#f2eadc]">
              Concept Check Quiz
            </h3>
            {concept.wrapUp.quiz.map((qz, qi) => {
              const chosen = quizAnswers[qz.id];
              return (
                <div key={qz.id} className="space-y-2 border-b border-[#c9a24d]/15 pb-3 last:border-none">
                  <div className="text-sm font-medium text-[#f2eadc]">
                    {qi + 1}. {qz.question}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {qz.options.map((opt, oi) => {
                      const picked = chosen === oi;
                      const isRight = oi === qz.correctIndex;
                      return (
                        <button
                          key={oi}
                          type="button"
                          onClick={() => setQuizAnswers((p) => ({ ...p, [qz.id]: oi }))}
                          className={`text-left px-3 py-2 text-xs border transition-colors ${
                            picked
                              ? isRight
                                ? "border-[#6fa68e] bg-[#14241c] text-[#f2eadc]"
                                : "border-[#a62c2b] bg-[#261212] text-[#f4a29e]"
                              : "border-[#c9a24d]/25 bg-[#17130f] text-[#c8bca8] hover:border-[#c9a24d]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {chosen !== undefined && (
                    <div className="text-xs text-[#c9a24d]">{qz.explanation}</div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Interview Questions */}
          <div className="border border-[#c9a24d]/25 bg-[#14110e] p-5 space-y-3">
            <h3 className="font-temple-serif text-base font-semibold text-[#c9a24d]">
              Interview Questions
            </h3>
            {concept.wrapUp.interviewQuestions.map((iq, idx) => (
              <div key={idx} className="space-y-1 border-b border-[#c9a24d]/15 pb-2.5 last:border-none">
                <div className="text-sm font-semibold text-[#f2eadc]">Q: {iq.question}</div>
                <div className="text-xs text-[#c8bca8]">A: {iq.answer}</div>
              </div>
            ))}
          </div>

          {/* Sources & Next Concept */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#c9a24d]/20 pt-4">
            <div className="text-xs text-[#b5aa97] flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1 text-[#c9a24d]">
                <BookOpen className="h-3.5 w-3.5" /> Sources:
              </span>
              {concept.wrapUp.sources.map((src, i) => (
                <a
                  key={i}
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-[#f2eadc]"
                >
                  {src.title} ({src.license})
                </a>
              ))}
            </div>

            {concept.wrapUp.nextConceptSlug && (
              <Link
                href={`/concepts/${concept.wrapUp.nextConceptSlug}`}
                className="temple-seal-btn text-xs"
              >
                <span>Next: {concept.wrapUp.nextConceptTitle ?? concept.wrapUp.nextConceptSlug}</span>
                <ArrowRight className="h-3.5 w-3.5 inline ml-1" />
              </Link>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
