import type {
  AlgorithmTraceStep,
  AppliedProblem,
  ConceptDefinition,
  ConceptParamSpec,
  CurriculumTrackId,
  FlowchartEdge,
  FlowchartNode,
  InterviewQA,
  PracticeQuestion,
  QuizItem,
  SourceCitation,
} from "../../lib/concepts/types.ts";

export function drawChalkStateBoxes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  title: string,
  boxes: { label: string; value: string; active?: boolean }[],
  footer: string
) {
  ctx.fillStyle = "#f2eadc";
  ctx.font = "14px monospace";
  ctx.fillText(title, 28, 34);

  const count = Math.max(1, boxes.length);
  const gap = 14;
  const usableW = width - 56 - gap * (count - 1);
  const boxW = Math.min(175, Math.floor(usableW / count));
  const startX = Math.max(28, (width - (boxW * count + gap * (count - 1))) / 2);
  const boxH = 112;
  const y = 105;

  boxes.forEach((b, idx) => {
    const x = startX + idx * (boxW + gap);
    ctx.strokeStyle = b.active ? "#e07a5f" : "#c9a24d";
    ctx.lineWidth = b.active ? 2.5 : 1.5;
    ctx.fillStyle = b.active ? "rgba(166,44,43,0.22)" : "rgba(255,255,255,0.03)";
    ctx.fillRect(x, y, boxW, boxH);
    ctx.strokeRect(x, y, boxW, boxH);

    ctx.fillStyle = "#c9a24d";
    ctx.font = "11px monospace";
    ctx.fillText(b.label.slice(0, 20), x + 10, y + 24);

    ctx.fillStyle = "#f2eadc";
    ctx.font = "bold 15px monospace";
    ctx.fillText(b.value.slice(0, 16), x + 10, y + 68);
  });

  ctx.fillStyle = "#6fa68e";
  ctx.font = "12px monospace";
  ctx.fillText(footer.slice(0, 88), 28, height - 30);
}

export interface CompactConceptInput {
  slug: string;
  track: CurriculumTrackId;
  moduleTag: string;
  title: string;
  subtitle: string;
  prerequisites: string[];
  intuition: string;
  realExample: string;
  formalIdea: string;
  mathLatex: string[];
  diagramTitle: string;
  diagramCaption: string;
  diagramFormula: string;
  flowchart?: { nodes: FlowchartNode[]; edges: FlowchartEdge[] };
  pseudocode: string[];
  animTitle: string;
  params: ConceptParamSpec[];
  computeTrace: (params: Record<string, number>) => AlgorithmTraceStep[];
  footerNote: string;
  scratchTitle: string;
  scratchCode: string;
  libraryTitle: string;
  libraryCode: string;
  colabUrl?: string;
  colabNote?: string;
  appliedQuestions: AppliedProblem[];
  practice: PracticeQuestion[];
  commonMistakes: string[];
  quiz: QuizItem[];
  cheatSheet: string[];
  interviewQuestions: InterviewQA[];
  nextConceptSlug?: string;
  nextConceptTitle?: string;
  sources: SourceCitation[];
}

export interface RichConceptInput {
  slug: string;
  title: string;
  subtitle: string;
  trackId: CurriculumTrackId;
  moduleNumber: number;
  order: number;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedMinutes: number;
  prerequisites: string[];
  nextConceptSlug?: string;
  intuition: string;
  realWorldExample: string;
  formalMath: string;
  mathDefinitions: { symbol: string; meaning: string }[];
  diagramMermaid: string;
  flowchartSteps: { id: string; label: string; detail: string }[];
  pseudocode: string[];
  params: ConceptParamSpec[];
  buildTrace: (params: Record<string, number>) => {
    step: number;
    pseudocodeLine: number;
    flowchartNodeId: string;
    explanation: string;
    variables: Record<string, string | number | undefined>;
  }[];
  drawCanvas?: unknown;
  scratchCode: string;
  libraryCode: string;
  appliedQuestions: {
    title: string;
    situation: string;
    mathOrLogic: string;
    solutionSteps: string[];
    finalResult: string;
  }[];
  practice: PracticeQuestion[];
  commonMistakes: string[];
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
  cheatSheet: string[];
  interviewQuestions: (string | InterviewQA)[];
}

export function buildConcept(input: CompactConceptInput | RichConceptInput): ConceptDefinition {
  if ("trackId" in input) {
    const nodes: FlowchartNode[] = input.flowchartSteps.map((s, idx) => ({
      id: s.id,
      label: s.label,
      kind: idx === 0 ? "start" : idx === input.flowchartSteps.length - 1 ? "end" : "process",
      x: 210,
      y: 40 + idx * 80,
    }));
    const edges: FlowchartEdge[] = input.flowchartSteps.slice(0, -1).map((s, idx) => ({
      from: s.id,
      to: input.flowchartSteps[idx + 1].id,
    }));
    const normalized: CompactConceptInput = {
      slug: input.slug,
      track: input.trackId,
      moduleTag: `Module ${String(input.moduleNumber).padStart(2, "0")}`,
      title: input.title,
      subtitle: input.subtitle,
      prerequisites: input.prerequisites,
      intuition: input.intuition,
      realExample: input.realWorldExample,
      formalIdea: input.mathDefinitions.map((d) => `${d.symbol}: ${d.meaning}`).join(" | "),
      mathLatex: [input.formalMath],
      diagramTitle: `${input.title} Flow`,
      diagramCaption: input.subtitle,
      diagramFormula: input.flowchartSteps.map((s) => s.label).join(" -> "),
      flowchart: { nodes, edges },
      pseudocode: input.pseudocode,
      animTitle: `${input.title} Trace`,
      params: input.params,
      computeTrace: (params) =>
        input.buildTrace(params).map((t) => ({
          stepIndex: t.step,
          activeLine: t.pseudocodeLine,
          activeNodeId: t.flowchartNodeId,
          variables: Object.fromEntries(
            Object.entries(t.variables).filter(([, v]) => v !== undefined)
          ) as Record<string, string | number>,
          explanation: t.explanation,
          visualState: {},
        })),
      footerNote: input.cheatSheet[0] ?? input.subtitle,
      scratchTitle: "From-Scratch Python",
      scratchCode: input.scratchCode,
      libraryTitle: "NumPy / Idiomatic Python",
      libraryCode: input.libraryCode,
      appliedQuestions: input.appliedQuestions.map((q, idx) => ({
        id: `${input.slug}-app-${idx + 1}`,
        title: q.title,
        domain: input.trackId,
        statement: `${q.situation} (${q.mathOrLogic})`,
        steps: q.solutionSteps,
        answer: q.finalResult,
      })),
      practice: input.practice,
      commonMistakes: input.commonMistakes,
      quiz: input.quiz.map((q, idx) => ({ id: `${input.slug}-q-${idx + 1}`, ...q })),
      cheatSheet: input.cheatSheet,
      interviewQuestions: input.interviewQuestions.map((q) =>
        typeof q === "string" ? { question: q, answer: input.cheatSheet[0] ?? input.intuition } : q
      ),
      nextConceptSlug: input.nextConceptSlug,
      sources: [
        {
          title: "SynapseML Concept Engine",
          url: `https://synapseml.local/concepts/${input.slug}`,
          license: "MIT",
        },
      ],
    };
    return buildConcept(normalized);
  }
  const flowchart = input.flowchart ?? {
    nodes: [
      { id: "start", label: `Initialize ${input.title.slice(0, 22)}`, kind: "start", x: 210, y: 40 },
      { id: "step", label: "Compute core transform", kind: "process", x: 210, y: 120 },
      { id: "check", label: "Converged / Valid?", kind: "decision", x: 210, y: 200 },
      { id: "end", label: "Return result", kind: "end", x: 210, y: 280 },
    ],
    edges: [
      { from: "start", to: "step" },
      { from: "step", to: "check" },
      { from: "check", to: "end", label: "Yes" },
    ],
  };

  return {
    slug: input.slug,
    track: input.track,
    moduleTag: input.moduleTag,
    title: input.title,
    subtitle: input.subtitle,
    katanaTopicSlug: input.slug,
    prerequisites: input.prerequisites,
    theory: {
      intuition: input.intuition,
      realExample: input.realExample,
      formalIdea: input.formalIdea,
      mathLatex: input.mathLatex,
    },
    diagrams: [
      {
        id: `${input.slug}-diag`,
        title: input.diagramTitle,
        caption: input.diagramCaption,
        svgMarkup: `<svg viewBox="0 0 640 120" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto"><rect width="640" height="120" fill="#141815"/><rect x="20" y="20" width="600" height="80" fill="none" stroke="#c9a24d" stroke-opacity="0.45"/><text x="320" y="66" text-anchor="middle" fill="#f2eadc" font-size="13" font-family="monospace">${input.diagramFormula}</text></svg>`,
      },
    ],
    flowchart,
    pseudocode: input.pseudocode,
    animation: {
      title: input.animTitle,
      params: input.params,
      validateParams: (p) => {
        for (const spec of input.params) {
          const val = p[spec.key];
          if (!Number.isFinite(val) || val < spec.min || val > spec.max) {
            return { valid: false, error: `${spec.label} must be in [${spec.min}, ${spec.max}].` };
          }
        }
        return { valid: true };
      },
      computeTrace: input.computeTrace,
      drawFrame: (ctx, w, h, step) => {
        const boxes = Object.entries(step.variables)
          .slice(0, 5)
          .map(([label, val], idx) => ({
            label,
            value: String(val),
            active: idx === Object.keys(step.variables).length - 1,
          }));
        drawChalkStateBoxes(ctx, w, h, input.animTitle, boxes, input.footerNote);
      },
    },
    mainCode: {
      scratchTitle: input.scratchTitle,
      scratchCode: input.scratchCode,
      libraryTitle: input.libraryTitle,
      libraryCode: input.libraryCode,
      colabUrl: input.colabUrl,
      colabNote: input.colabNote,
    },
    appliedQuestions: input.appliedQuestions,
    practice: input.practice,
    wrapUp: {
      commonMistakes: input.commonMistakes,
      quiz: input.quiz,
      cheatSheet: input.cheatSheet,
      interviewQuestions: input.interviewQuestions,
      nextConceptSlug: input.nextConceptSlug,
      nextConceptTitle: input.nextConceptTitle,
      sources: input.sources,
    },
  };
}

export function makePractice(
  id: string,
  title: string,
  difficulty: "Easy" | "Medium" | "Hard" | "easy" | "medium" | "hard",
  prompt: string,
  hint: string,
  starterCode: string,
  referenceSolution: string,
  visLabel: string,
  visCode: string,
  hidLabel: string,
  hidCode: string
): PracticeQuestion {
  const normDiff = (difficulty.charAt(0).toUpperCase() + difficulty.slice(1).toLowerCase()) as
    | "Easy"
    | "Medium"
    | "Hard";
  return {
    id,
    title,
    difficulty: normDiff,
    prompt,
    hint,
    starterCode,
    referenceSolution,
    tests: [
      { id: `${id}_v`, label: visLabel, code: visCode },
      { id: `${id}_h`, label: hidLabel, hidden: true, code: hidCode },
    ],
  };
}
