import type { Difficulty, ModuleId } from "../../src/lib/kb-schema.ts";

export interface NoteBlueprint {
  slug: string;
  title: string;
  modules: ModuleId[];
  topics: string[];
  difficulty: Difficulty;
  estimated_time: string;
  prerequisites: string[];
  tags: string[];
  crispSummary: string;
  why_it_matters: string;
  intuition: string;
  mathLatex: string;
  mathExplain: string;
  code: string;
  mistakes: [string, string, string];
  furtherReading: { label: string; url: string }[];
  customQuestion: {
    prompt: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation: string;
  };
}
