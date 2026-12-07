import scrollsJson from "./scrolls.generated.json";

export interface ScrollSource {
  title: string;
  url: string;
  source_name: string;
  license: string;
  attribution_text: string;
}

export interface KnowledgeScrollItem {
  id: string;
  title: string;
  summary: string;
  bodyMdx: string | null;
  ingestMode: "full_text" | "link_only" | "synthesized";
  sourceUrl: string;
  sourceName: string;
  license: string;
  attributionText: string;
  sources: ScrollSource[];
  fetchedAt: string;
  contentHash: string;
  stationId: string;
  moduleTag: string;
  difficulty: "foundational" | "intermediate" | "advanced";
  type: "paper" | "library" | "glossary" | "dataset" | "benchmark" | "practice_question";
  codeSnippet: string | null;
  codeVerifiedAt: string | null;
  embedding: number[];
  reviewStatus: "auto" | "needs_review" | "approved" | "removed";
}

export const KNOWLEDGE_SCROLLS: KnowledgeScrollItem[] =
  scrollsJson as KnowledgeScrollItem[];

export function getScrollsByStation(stationId: string): KnowledgeScrollItem[] {
  return KNOWLEDGE_SCROLLS.filter(
    (item) => item.stationId === stationId && item.reviewStatus !== "removed"
  );
}
