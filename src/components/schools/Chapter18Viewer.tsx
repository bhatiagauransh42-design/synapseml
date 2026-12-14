"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, CheckCircle2, EyeOff, BookOpen } from "lucide-react";
import type { SchoolChapter, SchoolDefinition } from "@/lib/schools/schema";
import { ChalkAnimationHost } from "@/lib/courses/animation-registry";
import { ManimTopicPlayer } from "@/components/schools/ManimTopicPlayer";
import { SystemCodeRunner } from "@/components/playground/SystemCodeRunner";

const PARTS = [
  "01 — Why it exists",
  "02 — Prerequisites",
  "03 — Intuition from zero",
  "04 — Formal foundations",
  "05 — Mathematics & derivation",
  "06 — Full theory",
  "07 — Visual learning",
  "08 — Worked examples (Beginner -> Advanced)",
  "09 — From-scratch implementation (System Compiler)",
  "10 — Professional implementation (System Compiler)",
  "11 — Complexity & performance",
  "12 — Mistakes & debugging",
  "13 — Practice set & tests",
  "14 — Advanced challenge",
  "15 — Assignment",
  "16 — Mini-project",
  "17 — Assessment & rubric",
  "18 — References",
];

function PartBox({ idx, children }: { idx: number; children: React.ReactNode }) {
  return (
    <section
      id={`part-${idx + 1}`}
      className="scroll-mt-20 border border-[#c9a24d]/20 bg-[#14110e] p-5 sm:p-6 space-y-3"
    >
      <div className="border-b border-[#c9a24d]/15 pb-2.5 flex items-center justify-between">
        <h2 className="font-temple-serif text-lg sm:text-xl text-[#c9a24d]">{PARTS[idx]}</h2>
      </div>
      <div className="text-sm text-[#e3d9c8] leading-relaxed space-y-3">{children}</div>
    </section>
  );
}

export function Chapter18Viewer({
  school,
  chapter,
}: {
  school: SchoolDefinition;
  chapter: SchoolChapter;
}) {
  const key = `${school.id}/${chapter.slug}`;
  const [completed, setCompleted] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [note, setNote] = useState("");
  const [staticVisual, setStaticVisual] = useState(false);
  const [quizChoice, setQuizChoice] = useState<Record<string, number>>({});
  const [revealedSol, setRevealedSol] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setStaticVisual(true);
      }
      const prog = JSON.parse(localStorage.getItem("synapse_schools_progress_v1") || "{}");
      setCompleted(Boolean(prog.completed?.[key]));
      setBookmarked(Boolean(prog.bookmarks?.[key]));
      setNote(prog.notes?.[key] || "");
    } catch {
      // ignore
    }
  }, [key]);

  const updateStorage = (patch: { completed?: boolean; bookmarked?: boolean; note?: string }) => {
    try {
      const prog = JSON.parse(localStorage.getItem("synapse_schools_progress_v1") || "{}");
      prog.completed = prog.completed || {};
      prog.bookmarks = prog.bookmarks || {};
      prog.notes = prog.notes || {};
      if (patch.completed !== undefined) prog.completed[key] = patch.completed;
      if (patch.bookmarked !== undefined) prog.bookmarks[key] = patch.bookmarked;
      if (patch.note !== undefined) prog.notes[key] = patch.note;
      localStorage.setItem("synapse_schools_progress_v1", JSON.stringify(prog));
    } catch {
      // ignore
    }
  };

  if (chapter.status !== "ready" || !chapter.content) {
    return (
      <div className="min-h-screen bg-[#0c0a08] text-[#f2eadc] px-4 sm:px-8 py-10 max-w-4xl mx-auto space-y-6">
        <Link href={`/schools/${school.id}`} className="text-xs uppercase tracking-widest text-[#c9a24d] hover:underline">
          ← Back to {school.title}
        </Link>
        <div className="border border-[#c9a24d]/30 bg-[#14110e] p-6 space-y-3">
          <span className="text-[11px] font-mono uppercase tracking-widest px-2 py-0.5 border border-[#c9a24d]/40 text-[#c9a24d]">
            {chapter.level} · Planned Syllabus
          </span>
          <h1 className="font-temple-serif text-3xl">{chapter.title}</h1>
          <p className="text-sm text-[#c8bca8]">{chapter.subtitle}</p>
          <p className="text-xs text-[#9c8e78]">
            Honest status: This {chapter.level} chapter is structured in the 12-school blueprint and scheduled for full 18-part authoring after L1 mastery.
          </p>
        </div>
      </div>
    );
  }

  const c = chapter.content;

  return (
    <div className="min-h-screen bg-[#0c0a08] text-[#f2eadc] px-4 sm:px-8 py-8 max-w-5xl mx-auto space-y-6">
      <header className="border-b border-[#c9a24d]/25 pb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 uppercase tracking-widest text-[#c9a24d]">
            <Link href="/schools" className="hover:underline">12 Schools</Link>
            <span>/</span>
            <Link href={`/schools/${school.id}`} className="hover:underline">{school.title}</Link>
            <span>/</span>
            <span>{chapter.level}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !bookmarked;
                setBookmarked(next);
                updateStorage({ bookmarked: next });
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 border ${
                bookmarked ? "border-[#c9a24d] text-[#c9a24d] bg-[#c9a24d]/15" : "border-[#c9a24d]/25 text-[#9c8e78]"
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" /> {bookmarked ? "Bookmarked" : "Bookmark"}
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !completed;
                setCompleted(next);
                updateStorage({ completed: next });
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 border ${
                completed ? "border-[#6fa68e] text-[#6fa68e] bg-[#6fa68e]/15" : "border-[#c9a24d]/30 bg-[#a62c2b]/25 text-[#f2eadc]"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> {completed ? "Mastered" : "Mark Mastered"}
            </button>
          </div>
        </div>

        <h1 className="font-temple-serif text-3xl sm:text-4xl">{chapter.title}</h1>
        <p className="text-sm text-[#c8bca8]">{chapter.subtitle}</p>
        <div className="flex flex-wrap gap-3 text-xs text-[#9c8e78]">
          <span>Level: {chapter.level}</span>
          <span>·</span>
          <span>Est. {chapter.estimatedMinutes} min</span>
          <span>·</span>
          <span>18-Part Textbook Format</span>
        </div>
      </header>

      <PartBox idx={0}><p>{c.whyItExists}</p></PartBox>

      <PartBox idx={1}>
        <ul className="list-disc pl-5 space-y-1">
          {c.prerequisitesText.map((p, i) => <li key={i}>{p}</li>)}
        </ul>
      </PartBox>

      <PartBox idx={2}>
        <p><strong className="text-[#c9a24d]">Analogy:</strong> {c.intuitionFromZero.analogy}</p>
        <p><strong className="text-[#c9a24d]">Mental Model:</strong> {c.intuitionFromZero.mentalModel}</p>
        <p><strong className="text-[#c9a24d]">Tiny Example:</strong> {c.intuitionFromZero.tinyExample}</p>
      </PartBox>

      <PartBox idx={3}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {c.formalFoundations.definitions.map((d) => (
            <div key={d.term} className="border border-[#c9a24d]/20 bg-[#0e0c0a] p-3">
              <div className="font-mono text-xs text-[#c9a24d]">{d.term}</div>
              <div className="text-xs text-[#dfd5c5] mt-1">{d.meaning}</div>
            </div>
          ))}
        </div>
        <div className="pt-2 space-y-1">
          <div className="text-xs uppercase tracking-wider text-[#6fa68e]">Core Invariants</div>
          {c.formalFoundations.invariants.map((inv, i) => <div key={i} className="text-xs">• {inv}</div>)}
        </div>
      </PartBox>

      <PartBox idx={4}>
        <div className="flex flex-wrap gap-2">
          {c.mathAndDerivation.symbols.map((s) => (
            <div key={s.symbol} className="border border-[#c9a24d]/20 bg-[#0e0c0a] px-3 py-1.5 text-xs">
              <code className="text-[#c9a24d] mr-2">{s.symbol}</code>
              <span>{s.meaning}</span>
            </div>
          ))}
        </div>
        <ol className="list-decimal pl-5 space-y-1">
          {c.mathAndDerivation.steps.map((st, i) => <li key={i}>{st}</li>)}
        </ol>
      </PartBox>

      <PartBox idx={5}>
        <p>{c.fullTheory.summary}</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="border border-[#c9a24d]/15 p-3 space-y-1">
            <div className="text-[#c9a24d] uppercase">Variants</div>
            {c.fullTheory.variants.map((v, i) => <div key={i}>• {v}</div>)}
          </div>
          <div className="border border-[#c9a24d]/15 p-3 space-y-1">
            <div className="text-[#6fa68e] uppercase">Edge Cases</div>
            {c.fullTheory.edgeCases.map((v, i) => <div key={i}>• {v}</div>)}
          </div>
          <div className="border border-[#c9a24d]/15 p-3 space-y-1">
            <div className="text-[#e07a5f] uppercase">Failure Modes</div>
            {c.fullTheory.failureModes.map((v, i) => <div key={i}>• {v}</div>)}
          </div>
        </div>
      </PartBox>

      <PartBox idx={6}>
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#9c8e78]">Interactive simulation (supports static reduced-motion alternative)</span>
          <button
            type="button"
            onClick={() => setStaticVisual((v) => !v)}
            className="inline-flex items-center gap-1 border border-[#c9a24d]/30 px-2.5 py-1 text-xs text-[#c9a24d]"
          >
            {staticVisual ? <BookOpen className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            {staticVisual ? "Show Interactive Animation" : "Static Explanation Mode"}
          </button>
        </div>
        {staticVisual ? (
          <div className="border border-[#c9a24d]/25 bg-[#0e1310] p-4 font-mono text-xs text-[#6fa68e]">
            {c.visualLearning.staticFallback}
          </div>
        ) : (
          <div className="space-y-4">
            <ManimTopicPlayer hint={`${chapter.slug} ${chapter.title} ${c.visualLearning.animationId}`} schoolId={school.id} />
            <ChalkAnimationHost animationId={c.visualLearning.animationId} />
          </div>
        )}
      </PartBox>

      <PartBox idx={7}>
        <div className="space-y-4">
          {c.workedExamples.map((ex) => (
            <div key={ex.title} className="border border-[#c9a24d]/20 bg-[#0e0c0a] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#c9a24d] uppercase tracking-wider">{ex.tier} Example</span>
                <span className="font-temple-serif text-base text-[#f2eadc]">{ex.title}</span>
              </div>
              <p className="text-xs text-[#c8bca8]">{ex.problem}</p>
              <ol className="list-decimal pl-5 text-xs space-y-0.5">
                {ex.reasoning.map((r, i) => <li key={i}>{r}</li>)}
              </ol>
              <div className="text-xs font-mono text-[#6fa68e]">Result: {ex.result}</div>
            </div>
          ))}
        </div>
      </PartBox>

      <PartBox idx={8}>
        <div className="font-mono text-xs text-[#c9a24d]">{c.fromScratchCode.title}</div>
        <pre className="bg-[#080a09] border border-[#c9a24d]/20 p-3 text-xs font-mono overflow-x-auto">{c.fromScratchCode.code}</pre>
        <SystemCodeRunner initialCode={c.fromScratchCode.code} language={c.fromScratchCode.language} defaultOpen />
        <ul className="list-disc pl-5 text-xs text-[#b5aa97] space-y-1">
          {c.fromScratchCode.lineByLine.map((l, i) => <li key={i}>{l}</li>)}
        </ul>
      </PartBox>

      <PartBox idx={9}>
        <div className="font-mono text-xs text-[#c9a24d]">{c.professionalCode.title}</div>
        <pre className="bg-[#080a09] border border-[#c9a24d]/20 p-3 text-xs font-mono overflow-x-auto">{c.professionalCode.code}</pre>
        <SystemCodeRunner initialCode={c.professionalCode.code} language={c.professionalCode.language} />
        <ul className="list-disc pl-5 text-xs text-[#b5aa97] space-y-1">
          {c.professionalCode.notes.map((n, i) => <li key={i}>{n}</li>)}
        </ul>
      </PartBox>

      <PartBox idx={10}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="border border-[#c9a24d]/20 p-3"><strong className="text-[#c9a24d]">Time:</strong> {c.complexityAndPerformance.time}</div>
          <div className="border border-[#c9a24d]/20 p-3"><strong className="text-[#c9a24d]">Space:</strong> {c.complexityAndPerformance.space}</div>
          <div className="border border-[#c9a24d]/20 p-3"><strong className="text-[#c9a24d]">Stability:</strong> {c.complexityAndPerformance.stabilityAndCost}</div>
        </div>
      </PartBox>

      <PartBox idx={11}>
        {c.mistakesAndDebugging.map((m, i) => (
          <div key={i} className="border border-[#c9a24d]/20 bg-[#0e0c0a] p-3 text-xs space-y-1">
            <div className="text-[#e07a5f]">Mistake: {m.mistake}</div>
            <div className="text-[#6fa68e]">Fix: {m.fix}</div>
          </div>
        ))}
      </PartBox>

      <PartBox idx={12}>
        {c.practiceSet.map((p) => (
          <div key={p.id} className="border border-[#c9a24d]/25 bg-[#0e0c0a] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-temple-serif text-base">{p.title}</span>
              <span className="text-[11px] font-mono text-[#c9a24d]">{p.difficulty}</span>
            </div>
            <p className="text-xs text-[#c8bca8]">{p.prompt}</p>
            <SystemCodeRunner initialCode={p.starterCode} language={p.language} defaultOpen tests={p.tests} />
            <button
              type="button"
              onClick={() => setRevealedSol((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
              className="text-xs text-[#c9a24d] underline"
            >
              {revealedSol[p.id] ? "Hide Reference Solution" : "Reveal Reference Solution"}
            </button>
            {revealedSol[p.id] && (
              <pre className="bg-[#080a09] border border-[#6fa68e]/30 p-3 text-xs font-mono text-[#6fa68e] overflow-x-auto">
                {p.solutionCode}
              </pre>
            )}
          </div>
        ))}
      </PartBox>

      <PartBox idx={13}>
        <div className="font-temple-serif text-base text-[#f2eadc]">{c.advancedChallenge.title}</div>
        <p>{c.advancedChallenge.prompt}</p>
        <div className="text-xs text-[#6fa68e]">Guidance: {c.advancedChallenge.guidance}</div>
      </PartBox>

      <PartBox idx={14}>
        <div className="font-temple-serif text-base text-[#f2eadc]">{c.assignment.title}</div>
        <ul className="list-disc pl-5 text-xs space-y-1">
          {c.assignment.requirements.map((r, i) => <li key={i}>{r}</li>)}
        </ul>
        <div className="text-xs text-[#c9a24d]">Evaluation Criteria: {c.assignment.criteria}</div>
      </PartBox>

      <PartBox idx={15}>
        <div className="font-temple-serif text-base text-[#f2eadc]">{c.miniProject.title}</div>
        <p>{c.miniProject.goal}</p>
        <ul className="list-disc pl-5 text-xs space-y-1">
          {c.miniProject.deliverables.map((d, i) => <li key={i}>{d}</li>)}
        </ul>
      </PartBox>

      <PartBox idx={16}>
        {c.assessment.quiz.map((q) => {
          const picked = quizChoice[q.id];
          return (
            <div key={q.id} className="border border-[#c9a24d]/20 bg-[#0e0c0a] p-4 space-y-2">
              <div className="text-sm font-medium">{q.question}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setQuizChoice((p) => ({ ...p, [q.id]: idx }))}
                    className={`text-left px-3 py-2 text-xs border ${
                      picked === idx
                        ? idx === q.correctIndex
                          ? "border-[#6fa68e] text-[#6fa68e] bg-[#6fa68e]/10"
                          : "border-[#e07a5f] text-[#e07a5f] bg-[#a62c2b]/15"
                        : "border-[#c9a24d]/20 text-[#dfd5c5]"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {picked !== undefined && (
                <div className="text-xs font-mono text-[#6fa68e]">{q.explanation}</div>
              )}
            </div>
          );
        })}
        <div className="text-xs text-[#c9a24d] pt-2">
          Mastery Threshold: {c.assessment.masteryThresholdPct}% · Rubric: {c.assessment.rubric.join(" | ")}
        </div>
      </PartBox>

      <PartBox idx={17}>
        <ul className="space-y-1 text-xs">
          {c.references.map((r, i) => (
            <li key={i}>
              <strong className="text-[#f2eadc]">{r.title}</strong> — {r.author}
              {r.section ? ` (${r.section})` : ""}
            </li>
          ))}
        </ul>
      </PartBox>

      <section className="border border-[#c9a24d]/25 bg-[#14110e] p-5 space-y-2">
        <div className="text-xs uppercase tracking-widest text-[#c9a24d]">Personal Study Notes (Saved Locally)</div>
        <textarea
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            updateStorage({ note: e.target.value });
          }}
          rows={3}
          placeholder="Write your own takeaways, formulas, or questions..."
          className="w-full bg-[#0c0a08] border border-[#c9a24d]/20 p-3 text-xs text-[#f2eadc] outline-none"
        />
      </section>
    </div>
  );
}
