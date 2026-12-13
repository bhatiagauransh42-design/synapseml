import { z } from "zod";

export const SchoolIdSchema = z.enum([
  "math",
  "python",
  "cpp-systems",
  "dsa",
  "cp",
  "data-science",
  "ml",
  "deep-learning",
  "quant",
  "ai-agents",
  "testing",
  "research-deploy",
]);
export type SchoolId = z.infer<typeof SchoolIdSchema>;

export const LevelIdSchema = z.enum(["L1", "L2", "L3", "L4"]);
export type LevelId = z.infer<typeof LevelIdSchema>;

export interface WorkedExample {
  tier: "Beginner" | "Intermediate" | "Advanced";
  title: string;
  problem: string;
  reasoning: string[];
  result: string;
}

export interface ChapterPracticeItem {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  prompt: string;
  language: "python" | "cpp" | "javascript";
  starterCode: string;
  solutionCode: string;
  tests: Array<{ id: string; label: string; pythonAssert?: string; expectedOutput?: string }>;
}

export interface ChapterQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChapterReference {
  title: string;
  author: string;
  section?: string;
}

export interface Chapter18Content {
  whyItExists: string;
  prerequisitesText: string[];
  intuitionFromZero: { analogy: string; mentalModel: string; tinyExample: string };
  formalFoundations: { definitions: Array<{ term: string; meaning: string }>; invariants: string[] };
  mathAndDerivation: { symbols: Array<{ symbol: string; meaning: string }>; steps: string[] };
  fullTheory: { summary: string; variants: string[]; edgeCases: string[]; failureModes: string[] };
  visualLearning: { animationId: string; staticFallback: string };
  workedExamples: WorkedExample[];
  fromScratchCode: { language: "python" | "cpp" | "javascript"; title: string; code: string; lineByLine: string[] };
  professionalCode: { language: "python" | "cpp" | "javascript"; title: string; code: string; notes: string[] };
  complexityAndPerformance: { time: string; space: string; stabilityAndCost: string };
  mistakesAndDebugging: Array<{ mistake: string; fix: string }>;
  practiceSet: ChapterPracticeItem[];
  advancedChallenge: { title: string; prompt: string; guidance: string };
  assignment: { title: string; requirements: string[]; criteria: string };
  miniProject: { title: string; goal: string; deliverables: string[] };
  assessment: { quiz: ChapterQuizQuestion[]; rubric: string[]; masteryThresholdPct: number };
  references: ChapterReference[];
}

export interface SchoolChapter {
  slug: string;
  school: SchoolId;
  level: LevelId;
  order: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  prerequisites: string[];
  status: "ready" | "planned";
  content?: Chapter18Content;
}

export interface SchoolLevelPlan {
  level: LevelId;
  title: string;
  focus: string;
  coreTexts: string[];
}

export interface SchoolDefinition {
  id: SchoolId;
  number: number;
  kanji: string;
  title: string;
  phaseRange: string;
  description: string;
  dependsOn: SchoolId[];
  levels: SchoolLevelPlan[];
}
