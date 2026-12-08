import fs from "node:fs";
import path from "node:path";
import type { ModuleId, ResourceItem } from "../../src/lib/kb-schema.ts";
import { loadEnvFile } from "../lib/env.ts";
import { politeFetchText } from "../lib/http.ts";
import { computeQualityScore, mapToModules } from "../lib/scoring.ts";

const REPO = "rohitg00/ai-engineering-from-scratch";
const SITE_URL = "https://aiengineeringfromscratch.com";

const PHASE_TO_MODULE: Record<string, { module: ModuleId; difficulty: ResourceItem["difficulty"]; label: string }> = {
  "00-setup-and-tooling": { module: "python-libraries", difficulty: "beginner", label: "Phase 00 · Setup & Tooling" },
  "01-math-foundations": { module: "mathematics", difficulty: "beginner", label: "Phase 01 · Math Foundations" },
  "02-ml-fundamentals": { module: "core-ml", difficulty: "intermediate", label: "Phase 02 · ML Fundamentals" },
  "03-deep-learning-core": { module: "deep-learning", difficulty: "intermediate", label: "Phase 03 · Deep Learning Core" },
  "04-computer-vision": { module: "deep-learning", difficulty: "intermediate", label: "Phase 04 · Computer Vision" },
  "05-nlp-foundations-to-advanced": { module: "deep-learning", difficulty: "intermediate", label: "Phase 05 · NLP Foundations" },
  "06-speech-and-audio": { module: "deep-learning", difficulty: "intermediate", label: "Phase 06 · Speech & Audio" },
  "07-transformers-deep-dive": { module: "deep-learning", difficulty: "intermediate", label: "Phase 07 · Transformers Deep Dive" },
  "08-generative-ai": { module: "deep-learning", difficulty: "advanced", label: "Phase 08 · Generative AI" },
  "09-reinforcement-learning": { module: "deep-learning", difficulty: "advanced", label: "Phase 09 · Reinforcement Learning" },
  "10-llms-from-scratch": { module: "deep-learning", difficulty: "advanced", label: "Phase 10 · LLMs from Scratch" },
  "11-llm-engineering": { module: "agentic-ai", difficulty: "intermediate", label: "Phase 11 · LLM Engineering" },
  "12-multimodal-ai": { module: "deep-learning", difficulty: "advanced", label: "Phase 12 · Multimodal AI" },
  "13-tools-and-protocols": { module: "agentic-ai", difficulty: "intermediate", label: "Phase 13 · Tools & MCP Protocols" },
  "14-agent-engineering": { module: "agentic-ai", difficulty: "intermediate", label: "Phase 14 · Agent Engineering" },
  "15-autonomous-systems": { module: "agentic-ai", difficulty: "advanced", label: "Phase 15 · Autonomous Systems" },
  "16-multi-agent-and-swarms": { module: "agentic-ai", difficulty: "advanced", label: "Phase 16 · Multi-Agent & Swarms" },
  "17-infrastructure-and-production": { module: "ml-system-design", difficulty: "advanced", label: "Phase 17 · Infrastructure & Production" },
  "18-ethics-safety-alignment": { module: "ml-system-design", difficulty: "intermediate", label: "Phase 18 · Safety & Alignment" },
  "19-capstone-projects": { module: "ml-system-design", difficulty: "advanced", label: "Phase 19 · Capstone Projects" },
};

function humanizeSlug(slug: string): string {
  return slug
    .replace(/^\d+-/, "")
    .split("-")
    .filter(Boolean)
    .map((w) => {
      const upper = w.toUpperCase();
      if (["AI", "ML", "DL", "LLM", "LLMS", "RAG", "MCP", "A2A", "RL", "RLHF", "DPO", "PPO", "CNN", "RNN", "GNN", "KV", "MOE", "NLP", "API", "SQL", "GPU", "CPU", "SIMD", "SFT", "GRPO", "VLM", "TTS", "ASR", "NER"].includes(upper)) {
        return upper;
      }
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(" ");
}

export interface AefsCareerPath {
  id: string;
  title: string;
  summary: string;
  module: ModuleId;
  difficulty: "beginner" | "intermediate" | "advanced";
  keywords: string[];
}

export async function fetchAiEngineeringFromScratch(): Promise<{
  items: ResourceItem[];
  careerPaths: AefsCareerPath[];
}> {
  loadEnvFile();
  const token = process.env.GITHUB_TOKEN;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const nowIso = new Date().toISOString();
  const items: ResourceItem[] = [];
  const careerPaths: AefsCareerPath[] = [];

  // Root curriculum portal entry
  items.push({
    id: "aefs-course-portal",
    type: "course",
    title: "AI Engineering from Scratch (6 Volumes · 20 Phases · 500+ Lessons)",
    url: SITE_URL,
    source: "AI Engineering from Scratch (MIT)",
    topics: ["AI Engineering", "First Principles", "Transformers", "Agents", "MCP", "MLOps"],
    modules: ["python-libraries", "mathematics", "core-ml", "deep-learning", "agentic-ai", "ml-system-design"],
    difficulty: "beginner",
    tags: ["aiengineeringfromscratch", "mit", "first-principles", "open-source"],
    summary:
      "Open-source MIT-licensed curriculum covering AI engineering from first principles across 6 volumes and 20 progressive phases—from linear algebra and backprop to transformers, LLM pretraining, MCP, multi-agent swarms, and production serving.",
    why_it_matters:
      "Unifies raw mathematical derivations, from-scratch implementations, interactive quizzes, cheatsheets, and production capstones without hiding behind cloud abstractions.",
    prerequisites: [],
    estimated_time: "200+ hours",
    stars: 82000,
    last_updated: nowIso,
    license: "MIT",
    quality_score: 98,
    added_at: nowIso,
    language: "Python",
  });

  // Fetch full repo tree in one polite API call
  const treeRes = await politeFetchText(
    `https://api.github.com/repos/${REPO}/git/trees/main?recursive=1`,
    { headers, respectRobots: false, cacheTtlMs: 1000 * 60 * 60 * 12 }
  );

  if (!treeRes.text) {
    return { items, careerPaths };
  }

  let files: string[] = [];
  try {
    const parsed = JSON.parse(treeRes.text) as { tree?: Array<{ path?: string }> };
    files = (parsed.tree ?? []).map((t) => String(t.path ?? "")).filter(Boolean);
  } catch {
    return { items, careerPaths };
  }

  // 1. All 20 Phase Overview hubs
  const phaseReadmes = files.filter((f) => /^phases\/[^/]+\/README\.md$/.test(f));
  for (const p of phaseReadmes) {
    const phaseSlug = p.split("/")[1];
    const meta = PHASE_TO_MODULE[phaseSlug] ?? {
      module: "deep-learning" as ModuleId,
      difficulty: "intermediate" as const,
      label: humanizeSlug(phaseSlug),
    };
    items.push({
      id: `aefs-phase-${phaseSlug}`,
      type: "roadmap",
      title: `AI Engineering from Scratch: ${meta.label}`,
      url: `https://github.com/${REPO}/blob/main/${p}`,
      source: "AI Engineering from Scratch (MIT)",
      topics: ["AI Engineering from Scratch", meta.label, meta.module],
      modules: [meta.module],
      difficulty: meta.difficulty,
      tags: ["aiengineeringfromscratch", "phase-roadmap", phaseSlug],
      summary: `Phase overview and lesson index for ${meta.label} from AI Engineering from Scratch (MIT), pairing first-principles derivations with code and quizzes.`,
      why_it_matters: "Structures each stage of the 20-phase AI engineering progression with clear prerequisites and hands-on checkpoints.",
      prerequisites: [],
      estimated_time: "Phase module",
      stars: 82000,
      last_updated: nowIso,
      license: "MIT",
      quality_score: 94,
      added_at: nowIso,
      language: "Python",
    });
  }

  // 2. All 542 Phase Lessons (phases/<phase>/<lesson>/docs/en.md)
  const lessonFiles = files.filter((f) => /^phases\/[^/]+\/[^/]+\/docs\/en\.md$/.test(f));
  for (const lf of lessonFiles) {
    const parts = lf.split("/");
    const phaseSlug = parts[1];
    const lessonSlug = parts[2];
    const meta = PHASE_TO_MODULE[phaseSlug] ?? {
      module: "deep-learning" as ModuleId,
      difficulty: "intermediate" as const,
      label: humanizeSlug(phaseSlug),
    };
    const titleText = humanizeSlug(lessonSlug);
    const inferredMods = mapToModules(`${titleText} ${phaseSlug}`, [meta.module]);
    items.push({
      id: `aefs-lesson-${phaseSlug}-${lessonSlug}`.replace(/[^a-zA-Z0-9._-]+/g, "-"),
      type: "course",
      title: `${titleText} (${meta.label})`,
      url: `https://github.com/${REPO}/blob/main/${lf}`,
      source: "AI Engineering from Scratch (MIT)",
      topics: [meta.label, titleText, "First Principles"],
      modules: inferredMods,
      difficulty: meta.difficulty,
      tags: ["aiengineeringfromscratch", "lesson", phaseSlug],
      summary: `First-principles lesson on ${titleText} in ${meta.label} from AI Engineering from Scratch (MIT), combining mathematical intuition, code implementations, and self-check quizzes.`,
      why_it_matters: `Builds ${titleText} from scratch without black-box wrappers as part of the open-source ${meta.label} curriculum.`,
      prerequisites: [],
      estimated_time: "25–45 min",
      stars: 82000,
      last_updated: nowIso,
      license: "MIT",
      quality_score: computeQualityScore({ stars: 82000, hasSummary: true, isOfficialOrNote: true }),
      added_at: nowIso,
      language: "Python",
    });
  }

  // 3. Certification lessons (Claude & MCPA certifications)
  const certLessons = files.filter((f) => /^certifications\/[^/]+\/lessons\/[^/]+\/docs\/en\.md$/.test(f));
  for (const cf of certLessons) {
    const parts = cf.split("/");
    const certName = parts[1].toUpperCase();
    const lessonSlug = parts[3];
    const titleText = humanizeSlug(lessonSlug);
    items.push({
      id: `aefs-cert-${parts[1]}-${lessonSlug}`.replace(/[^a-zA-Z0-9._-]+/g, "-"),
      type: "course",
      title: `${certName} Track: ${titleText}`,
      url: `https://github.com/${REPO}/blob/main/${cf}`,
      source: "AI Engineering from Scratch (MIT)",
      topics: ["Agentic AI", certName, titleText],
      modules: ["agentic-ai", "ml-system-design"],
      difficulty: "intermediate",
      tags: ["aiengineeringfromscratch", "certification", parts[1]],
      summary: `Applied ${certName} certification lesson covering ${titleText}, structured outputs, evaluation contracts, and production agent reliability.`,
      why_it_matters: `Practical engineering drills and quizzes for production ${certName} and MCP workflows.`,
      prerequisites: ["Agent Loops"],
      estimated_time: "30 min",
      stars: 82000,
      last_updated: nowIso,
      license: "MIT",
      quality_score: 91,
      added_at: nowIso,
      language: "TypeScript",
    });
  }

  // 4. All Cheatsheets (cheatsheets/*.md excluding authoring meta)
  const cheatFiles = files.filter(
    (f) => /^cheatsheets\/.+\.md$/.test(f) && !/AUTHORING\.md$/i.test(f) && !/README\.md$/i.test(f)
  );
  for (const ch of cheatFiles) {
    const base = path.posix.basename(ch, ".md");
    const titleText = humanizeSlug(base);
    const mods = mapToModules(titleText, ["deep-learning"]);
    items.push({
      id: `aefs-cheat-${base}`.replace(/[^a-zA-Z0-9._-]+/g, "-"),
      type: "cheatsheet",
      title: `${titleText} — Cheatsheet`,
      url: `https://github.com/${REPO}/blob/main/${ch}`,
      source: "AI Engineering from Scratch (MIT)",
      topics: ["Cheatsheets", titleText, ...mods],
      modules: mods,
      difficulty: "intermediate",
      tags: ["aiengineeringfromscratch", "cheatsheet", base],
      summary: `Quick-reference cheatsheet on ${titleText} from AI Engineering from Scratch (MIT), summarizing key formulas, failure modes, and architectural trade-offs.`,
      why_it_matters: `Distills ${titleText} into a fast revision reference for engineering reviews and interviews.`,
      prerequisites: [],
      estimated_time: "10 min",
      stars: 82000,
      last_updated: nowIso,
      license: "MIT",
      quality_score: 90,
      added_at: nowIso,
    });
  }

  // 5. Projects (projects/<name>/README.md)
  const projectFiles = files.filter(
    (f) => /^projects\/[^/]+\/README\.md$/.test(f) && !f.includes("_template")
  );
  for (const pf of projectFiles) {
    const slug = pf.split("/")[1];
    const titleText = humanizeSlug(slug);
    const mods = mapToModules(titleText, ["agentic-ai"]);
    items.push({
      id: `aefs-proj-${slug}`.replace(/[^a-zA-Z0-9._-]+/g, "-"),
      type: "project",
      title: `Build Project: ${titleText}`,
      url: `https://github.com/${REPO}/blob/main/${pf}`,
      source: "AI Engineering from Scratch (MIT)",
      topics: ["Hands-on Projects", titleText, ...mods],
      modules: mods,
      difficulty: "intermediate",
      tags: ["aiengineeringfromscratch", "project", slug],
      summary: `End-to-end MIT-licensed build project (${titleText}) with specification, starter structure, and production verification steps.`,
      why_it_matters: `Turns theory into a working system artifact for ${titleText}.`,
      prerequisites: ["Python Foundations"],
      estimated_time: "3–6 hours",
      stars: 82000,
      last_updated: nowIso,
      license: "MIT",
      quality_score: 91,
      added_at: nowIso,
      language: "Python",
    });
  }

  // 6. Glossary & Interview Hubs
  for (const extra of [
    {
      id: "aefs-glossary-terms",
      type: "cheatsheet" as const,
      title: "AI Engineering Glossary: Core Terms & Definitions",
      path: "glossary/terms.md",
      mods: ["deep-learning", "agentic-ai", "core-ml"] as ModuleId[],
      summary: "Comprehensive MIT-licensed glossary defining foundational ML, transformer, alignment, and agentic engineering terminology.",
    },
    {
      id: "aefs-glossary-myths",
      type: "cheatsheet" as const,
      title: "AI Engineering Myths vs Reality",
      path: "glossary/myths.md",
      mods: ["agentic-ai", "ml-system-design"] as ModuleId[],
      summary: "Clarifies common misconceptions around LLM scaling, RAG accuracy, quantization, and autonomous agent reliability.",
    },
    {
      id: "aefs-interviews-hub",
      type: "interview_qa" as const,
      title: "AI Engineering Interview Scenarios & Prep Bank",
      path: "interviews/README.md",
      mods: ["ml-system-design", "deep-learning", "agentic-ai"] as ModuleId[],
      summary: "Structured technical interview scenarios, grading rubrics, and system design drills from AI Engineering from Scratch (MIT).",
    },
  ]) {
    items.push({
      id: extra.id,
      type: extra.type,
      title: extra.title,
      url: `https://github.com/${REPO}/blob/main/${extra.path}`,
      source: "AI Engineering from Scratch (MIT)",
      topics: ["AI Engineering", "Reference"],
      modules: extra.mods,
      difficulty: "intermediate",
      tags: ["aiengineeringfromscratch", "mit"],
      summary: extra.summary,
      why_it_matters: "High-signal MIT-licensed reference distilled from 20 phases of AI engineering practice.",
      prerequisites: [],
      estimated_time: "20 min",
      stars: 82000,
      last_updated: nowIso,
      license: "MIT",
      quality_score: 92,
      added_at: nowIso,
    });
  }

  // 7. Fetch all career learning-paths/*.json
  const lpFiles = files.filter((f) => /^learning-paths\/[^/]+\.json$/.test(f));
  for (const lpf of lpFiles) {
    const rawRes = await politeFetchText(
      `https://raw.githubusercontent.com/${REPO}/main/${lpf}`,
      { respectRobots: false, cacheTtlMs: 1000 * 60 * 60 * 12 }
    );
    if (!rawRes.text) continue;
    try {
      const lp = JSON.parse(rawRes.text) as {
        id?: string;
        title?: string;
        summary?: string;
        keywords?: string;
      };
      if (!lp.id || !lp.title) continue;
      const mods = mapToModules(`${lp.title} ${lp.summary ?? ""} ${lp.keywords ?? ""}`, ["agentic-ai"]);
      careerPaths.push({
        id: `aefs-path-${lp.id}`,
        title: `${lp.title} (AI Engineering from Scratch)`,
        summary: lp.summary ?? `Career learning route for ${lp.title}.`,
        module: mods[0],
        difficulty: lp.id.includes("fundamentals") ? "beginner" : "intermediate",
        keywords: String(lp.keywords ?? "")
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 10),
      });
    } catch {
      // Ignore malformed JSON
    }
  }

  const outDir = path.resolve(process.cwd(), "scripts", "raw");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, "ai_engineering_scratch.json"),
    JSON.stringify(items, null, 2),
    "utf8"
  );
  fs.writeFileSync(
    path.join(outDir, "ai_engineering_paths.paths.json"),
    JSON.stringify(careerPaths, null, 2),
    "utf8"
  );

  return { items, careerPaths };
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}`) {
  fetchAiEngineeringFromScratch().then(({ items, careerPaths }) => {
    console.log(
      `[fetch/ai_engineering_scratch] Wrote ${items.length} items and ${careerPaths.length} career paths`
    );
  });
}
