import { z } from "zod";

export const CourseIdSchema = z.enum(["ml", "quant", "cp"]);
export type CourseId = z.infer<typeof CourseIdSchema>;

export const CourseSourceSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),
  license: z.string().min(1),
});

export const CourseFrontmatterSchema = z.object({
  id: z.string().min(1),
  course: CourseIdSchema,
  module: z.string().min(1),
  order: z.number().int().nonnegative(),
  title: z.string().min(1),
  aliases: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  keywords: z.array(z.string()).default([]),
  prerequisites: z.array(z.string()).default([]),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  estimatedMinutes: z.number().int().positive(),
  sources: z.array(CourseSourceSchema).min(1),
  animationId: z.string().min(1),
  status: z.enum(["draft", "ready"]),
});

export type CourseFrontmatter = z.infer<typeof CourseFrontmatterSchema>;

export const JudgeLanguageSchema = z.enum(["python", "cpp", "javascript"]);
export type JudgeLanguage = z.infer<typeof JudgeLanguageSchema>;

export const CourseTestCaseSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  input: z.string().default(""),
  expectedOutput: z.string().default(""),
  pythonAssert: z.string().optional(),
  cppAssert: z.string().optional(),
  floatTolerance: z.number().positive().optional(),
  customChecker: z.string().optional(),
  hidden: z.boolean().default(false),
});

export type CourseTestCase = z.infer<typeof CourseTestCaseSchema>;

export const CoursePracticeQuestionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  prompt: z.string().min(1),
  languages: z.array(JudgeLanguageSchema).min(1),
  starterCode: z.record(z.string(), z.string()),
  floatTolerance: z.number().positive().optional(),
  visibleTests: z.array(CourseTestCaseSchema).min(1),
  hiddenTests: z.array(CourseTestCaseSchema).default([]),
  referenceSolution: z.record(z.string(), z.string()).optional(),
});

export type CoursePracticeQuestion = z.infer<typeof CoursePracticeQuestionSchema>;

export const IntuitionVariantSchema = z.enum([
  "change-constraint",
  "predict-output",
  "spot-bug",
  "complexity",
  "what-if",
]);

export const CourseIntuitionQuestionSchema = z.object({
  id: z.string().min(1),
  variant: IntuitionVariantSchema,
  prompt: z.string().min(1),
  options: z.array(z.string()).min(2),
  correctIndex: z.number().int().nonnegative(),
  explanation: z.string().min(1),
  hints: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1)]),
});

export type CourseIntuitionQuestion = z.infer<typeof CourseIntuitionQuestionSchema>;

export const CourseQuestionsFileSchema = z.object({
  lessonId: z.string().min(1),
  practice: z.array(CoursePracticeQuestionSchema),
  intuition: z.array(CourseIntuitionQuestionSchema),
});

export type CourseQuestionsFile = z.infer<typeof CourseQuestionsFileSchema>;

export const REGISTERED_ANIMATION_IDS = [
  "python-variables-memory",
  "gradient-descent-2d",
  "black-scholes-greeks",
  "binary-search-bounds",
  "linear-regression-ols",
  "matrix-transform-2d",
  "attention-weights",
  "dp-grid-knapsack",
  "bfs-graph-queue",
  "markowitz-frontier",
] as const;

export type RegisteredAnimationId = (typeof REGISTERED_ANIMATION_IDS)[number];

export interface CourseModuleMeta {
  id: string;
  course: CourseId;
  order: number;
  title: string;
  hallName: string;
  kanji: string;
  description: string;
}

export interface CourseMeta {
  id: CourseId;
  title: string;
  subtitle: string;
  description: string;
  estimatedHours: number;
  kanji: string;
}

export const COURSES_META: Record<CourseId, CourseMeta> = {
  ml: {
    id: "ml",
    title: "Advanced Machine Learning",
    subtitle: "Foundations → Math → Classical ML → Deep Learning → LLMs & MLOps",
    description: "Master first-principles math, neural architectures, transformers, agentic systems, and production ML.",
    estimatedHours: 85,
    kanji: "智",
  },
  quant: {
    id: "quant",
    title: "Quantitative Finance",
    subtitle: "Foundations → Probability → Stochastic Calculus → Options, Risk & Alpha",
    description: "Build pricing engines, risk models, statistical arbitrage, and walk-forward backtests from scratch.",
    estimatedHours: 70,
    kanji: "算",
  },
  cp: {
    id: "cp",
    title: "Competitive Programming",
    subtitle: "Foundations → C++ & Complexity → CSES Sorting, DP, Graphs, Trees & Math",
    description: "Train algorithmic speed and proof-driven problem solving following the CSES & CPH progression.",
    estimatedHours: 90,
    kanji: "剣",
  },
};
