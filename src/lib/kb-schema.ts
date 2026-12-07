import { z } from "zod";

export const RESOURCE_TYPES = [
  "note",
  "repo",
  "kaggle",
  "paper",
  "course",
  "video",
  "dataset",
  "model",
  "cheatsheet",
  "roadmap",
  "project",
  "interview_qa",
] as const;

export const MODULE_IDS = [
  "python-libraries",
  "mathematics",
  "core-ml",
  "deep-learning",
  "agentic-ai",
  "ml-system-design",
] as const;

export const DIFFICULTIES = ["beginner", "intermediate", "advanced"] as const;

export const PERMISSIVE_LICENSES = new Set([
  "MIT",
  "APACHE-2.0",
  "BSD-2-CLAUSE",
  "BSD-3-CLAUSE",
  "BSD",
  "CC0-1.0",
  "CC-BY-3.0",
  "CC-BY-4.0",
  "CC-BY-SA-3.0",
  "CC-BY-SA-4.0",
  "ISC",
  "PUBLIC-DOMAIN",
]);

export const ResourceTypeSchema = z.enum(RESOURCE_TYPES);
export const ModuleIdSchema = z.enum(MODULE_IDS);
export const DifficultySchema = z.enum(DIFFICULTIES);

export const ResourceItemSchema = z.object({
  id: z.string().min(3),
  type: ResourceTypeSchema,
  title: z.string().min(2).max(240),
  url: z.string().url().or(z.string().startsWith("/")),
  source: z.string().min(2),
  topics: z.array(z.string().min(1)).min(1),
  modules: z.array(ModuleIdSchema).min(1),
  difficulty: DifficultySchema,
  tags: z.array(z.string().min(1)).min(1),
  summary: z.string().min(20).max(900),
  why_it_matters: z.string().min(12).max(500),
  prerequisites: z.array(z.string()),
  estimated_time: z.string().min(2),
  stars: z.number().int().min(0),
  popularity: z.number().min(0).optional(),
  last_updated: z.string().min(4),
  license: z.string().min(1),
  quality_score: z.number().min(0).max(100),
  added_at: z.string().min(4),
  language: z.string().optional(),
  note_slug: z.string().optional(),
  is_classic: z.boolean().optional(),
  attribution: z.string().optional(),
  full_text_allowed: z.boolean().optional(),
  uncertainty_flag: z.string().optional(),
});

export type ResourceType = z.infer<typeof ResourceTypeSchema>;
export type ModuleId = z.infer<typeof ModuleIdSchema>;
export type Difficulty = z.infer<typeof DifficultySchema>;
export type ResourceItem = z.infer<typeof ResourceItemSchema>;

export const KnowledgeMetaSchema = z.object({
  last_updated: z.string(),
  total_items: z.number().int().nonnegative(),
  by_type: z.record(z.string(), z.number().int().nonnegative()),
  by_module: z.record(z.string(), z.number().int().nonnegative()),
  by_difficulty: z.record(z.string(), z.number().int().nonnegative()),
  dead_links_dropped: z.number().int().nonnegative(),
  stale_repos_dropped: z.number().int().nonnegative(),
  duplicates_merged: z.number().int().nonnegative(),
});

export type KnowledgeMeta = z.infer<typeof KnowledgeMetaSchema>;
