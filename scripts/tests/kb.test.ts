import assert from "node:assert/strict";
import test from "node:test";
import { ResourceItemSchema } from "../../src/lib/kb-schema.ts";
import {
  deduplicateResources,
  isStaleUnmaintainedRepo,
  normalizeUrl,
  titleSimilarity,
} from "../lib/dedupe.ts";
import { computeQualityScore, mapToModules } from "../lib/scoring.ts";

test("Zod ResourceItemSchema validates a complete resource item", () => {
  const sample = {
    id: "repo:pytorch-pytorch",
    type: "repo",
    title: "PyTorch",
    url: "https://github.com/pytorch/pytorch",
    source: "GitHub",
    topics: ["Deep Learning", "Frameworks"],
    modules: ["python-libraries", "deep-learning"],
    difficulty: "intermediate",
    tags: ["pytorch", "autograd", "tensors"],
    summary:
      "Tensors and dynamic neural networks in Python with strong GPU acceleration and torch.compile JIT support.",
    why_it_matters:
      "Industry-standard tensor and autograd runtime powering modern deep learning research and production.",
    prerequisites: ["Python Foundations"],
    estimated_time: "Self-paced",
    stars: 85000,
    last_updated: "2026-12-01T00:00:00Z",
    license: "BSD-3-CLAUSE",
    quality_score: 96,
    added_at: "2026-12-08T00:00:00Z",
    language: "Python",
  };
  const parsed = ResourceItemSchema.parse(sample);
  assert.equal(parsed.id, "repo:pytorch-pytorch");
  assert.equal(parsed.modules.length, 2);
});

test("Zod ResourceItemSchema rejects invalid module or quality_score > 100", () => {
  const bad = {
    id: "bad-1",
    type: "note",
    title: "Broken Note",
    url: "https://example.com/note",
    source: "SynapseML",
    topics: ["Math"],
    modules: ["non-existent-module"],
    difficulty: "beginner",
    tags: ["math"],
    summary: "A short summary long enough to pass length validation rules.",
    why_it_matters: "Important enough to pass.",
    prerequisites: [],
    estimated_time: "10 min",
    stars: 10,
    last_updated: "2026-12-01",
    license: "MIT",
    quality_score: 120,
    added_at: "2026-12-08",
  };
  assert.throws(() => ResourceItemSchema.parse(bad));
});

test("normalizeUrl strips tracking params, www, trailing slashes, and normalizes arXiv PDF links", () => {
  assert.equal(
    normalizeUrl("http://www.github.com/pytorch/pytorch.git/?utm_source=x"),
    "https://github.com/pytorch/pytorch"
  );
  assert.equal(
    normalizeUrl("https://arxiv.org/pdf/1706.03762.pdf"),
    "https://arxiv.org/abs/1706.03762"
  );
});

test("deduplicateResources merges URL & fuzzy duplicates and drops unmaintained non-classic repos", () => {
  const now = Date.parse("2026-12-08T00:00:00Z");
  const base = {
    source: "GitHub",
    topics: ["Agentic AI"],
    modules: ["agentic-ai" as const],
    difficulty: "intermediate" as const,
    tags: ["agents", "mcp"],
    summary:
      "Framework for building stateful agent workflows and deterministic tool execution loops.",
    why_it_matters: "Provides reproducible graph execution for multi-agent workflows.",
    prerequisites: [],
    estimated_time: "1 hour",
    stars: 5000,
    license: "MIT",
    added_at: "2026-12-08T00:00:00Z",
  };

  const items = [
    ResourceItemSchema.parse({
      ...base,
      id: "repo-1",
      type: "repo",
      title: "LangGraph Agent Workflows",
      url: "https://github.com/langchain-ai/langgraph/",
      last_updated: "2026-11-01T00:00:00Z",
      quality_score: 88,
    }),
    ResourceItemSchema.parse({
      ...base,
      id: "repo-2",
      type: "repo",
      title: "LangGraph Agent Workflow",
      url: "https://www.github.com/langchain-ai/langgraph?ref=awesome",
      last_updated: "2026-11-01T00:00:00Z",
      quality_score: 75,
    }),
    ResourceItemSchema.parse({
      ...base,
      id: "r-stale",
      type: "repo",
      title: "Abandoned Legacy Agent Framework",
      url: "https://github.com/example/abandoned-repo",
      last_updated: "2022-01-01T00:00:00Z",
      quality_score: 60,
    }),
    ResourceItemSchema.parse({
      ...base,
      id: "r-classic",
      type: "repo",
      title: "Word2Vec Classic Implementation",
      url: "https://github.com/example/word2vec-classic",
      last_updated: "2020-01-01T00:00:00Z",
      is_classic: true,
      quality_score: 85,
    }),
  ];

  assert.equal(isStaleUnmaintainedRepo(items[2], now), true);
  assert.equal(isStaleUnmaintainedRepo(items[3], now), false);

  const res = deduplicateResources(items, now);
  assert.equal(res.items.length, 2);
  assert.equal(res.duplicatesMerged, 1);
  assert.equal(res.staleReposDropped, 1);
  assert.ok(titleSimilarity("Transformers in PyTorch", "Transformers in PyTorch!") > 0.9);
  assert.ok(mapToModules("LangGraph multi-agent MCP tool use").includes("agentic-ai"));
  assert.ok(computeQualityScore({ stars: 50000, license: "MIT", hasSummary: true }) > 75);
});
