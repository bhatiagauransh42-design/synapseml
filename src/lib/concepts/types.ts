import type { PythonTestCase } from "@/components/playground/PyodideRunner";

export type CurriculumTrackId =
  | "python-basics"
  | "intermediate-python-dsa"
  | "numpy-pandas-viz"
  | "mathematics"
  | "classical-ml"
  | "deep-learning"
  | "transformers-llms-mlops"
  | "quant-trading";

export interface ConceptParamSpec {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export interface FlowchartNode {
  id: string;
  label: string;
  kind: "start" | "process" | "decision" | "end";
  x: number;
  y: number;
}

export interface FlowchartEdge {
  from: string;
  to: string;
  label?: string;
}

export interface AlgorithmTraceStep {
  stepIndex: number;
  activeLine: number; // 1-based line in pseudocode
  activeNodeId: string;
  variables: Record<string, string | number>;
  explanation: string;
  visualState: Record<string, unknown>;
}

export interface ConceptDiagram {
  id: string;
  title: string;
  caption: string;
  svgMarkup: string;
}

export interface AppliedProblem {
  id: string;
  title: string;
  domain: string;
  statement: string;
  steps: string[];
  answer: string;
}

export interface PracticeQuestion {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  prompt: string;
  hint: string;
  starterCode: string;
  referenceSolution: string;
  tests: PythonTestCase[];
}

export interface QuizItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface InterviewQA {
  question: string;
  answer: string;
}

export interface SourceCitation {
  title: string;
  url: string;
  license: string;
}

export interface ConceptDefinition {
  slug: string;
  track: CurriculumTrackId;
  moduleTag: string;
  title: string;
  subtitle: string;
  katanaTopicSlug: string;
  prerequisites: string[];

  // Section 1: Concept & theory
  theory: {
    intuition: string;
    realExample: string;
    formalIdea: string;
    mathLatex: string[];
  };

  // Section 2: Diagrams
  diagrams: ConceptDiagram[];

  // Section 3: Flowchart
  flowchart: {
    nodes: FlowchartNode[];
    edges: FlowchartEdge[];
  };

  // Section 4: Numbered Pseudocode
  pseudocode: string[];

  // Section 5: Real-algorithm Interactive Animation
  animation: {
    title: string;
    params: ConceptParamSpec[];
    validateParams: (params: Record<string, number>) => { valid: boolean; error?: string };
    computeTrace: (params: Record<string, number>) => AlgorithmTraceStep[];
    drawFrame: (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      step: AlgorithmTraceStep,
      trace: AlgorithmTraceStep[],
      params: Record<string, number>
    ) => void;
  };

  // Section 6: Main Code (From scratch + Library)
  mainCode: {
    scratchTitle: string;
    scratchCode: string;
    libraryTitle: string;
    libraryCode: string;
    colabUrl?: string;
    colabNote?: string;
  };

  // Section 7: Applied Questions (3+)
  appliedQuestions: AppliedProblem[];

  // Section 8: Practice (5+ Easy -> Hard)
  practice: PracticeQuestion[];

  // Section 9: Wrap-up
  wrapUp: {
    commonMistakes: string[];
    quiz: QuizItem[];
    cheatSheet: string[];
    interviewQuestions: InterviewQA[];
    nextConceptSlug?: string;
    nextConceptTitle?: string;
    sources: SourceCitation[];
  };
}
