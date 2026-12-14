import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { execFileSync } from "node:child_process";
import type { SchoolId } from "../src/lib/schools/schema.ts";

export interface EnrichedStudyEntry {
  id: string;
  school: SchoolId;
  title: string;
  sourceLabel: string;
  license: string;
  summary: string;
  code?: string;
  codeLang?: "python" | "cpp" | "javascript";
  internalHref?: string;
}

function classifyTextToSchool(text: string): SchoolId {
  const t = text.toLowerCase();
  if (/black-scholes|option|sharpe|markowitz|backtest|order book|microstructure|volatility|quant|trading|cointegration|portfolio|var\b|hull|shreve|lopez de prado/.test(t)) return "quant";
  if (/cses|codeforces|segment tree|fenwick|atcoder|competitive programming|bitmask dp|halim|laaksonen|prefix sum|modular inverse/.test(t)) return "cp";
  if (/dijkstra|bellman|knapsack|dynamic programming|binary search|two pointers|topological|linked list|hash table|heap|trie|big-o/.test(t)) return "dsa";
  if (/c\+\+|std::vector|raii|pointer|concurrency|lock-free|kernel|allocator/.test(t)) return "cpp-systems";
  if (/transformer|llm|rag|agent|mcp|langchain|langgraph|prompt|tokeniz|lora|qlora|raschka|huyen/.test(t)) return "ai-agents";
  if (/neural|backprop|cnn|rnn|lstm|diffusion|vae|autoencoder|relu|pytorch|activation|goodfellow/.test(t)) return "deep-learning";
  if (/pytest|unit test|drift|psi|eval|red-team|prompt injection|boundary value|assertion/.test(t)) return "testing";
  if (/deployment|docker|serving|mlflow|latency|p99|kleppmann|distributed|reproduc|keshav/.test(t)) return "research-deploy";
  if (/pandas|sql|eda|cleaning|imput|histogram|matplotlib|causal|ab test|mckinney/.test(t)) return "data-science";
  if (/gradient descent|regression|classification|random forest|xgboost|gbdt|svm|kernel|kmeans|silhouette|bishop|hastie/.test(t)) return "ml";
  if (/eigen|svd|calculus|derivative|bayes|probability|convex|linear algebra|matrix|norm|vector/.test(t)) return "math";
  return "python";
}

function main() {
  const entries: EnrichedStudyEntry[] = [];
  const seen = new Set<string>();

  // 1. Ingest ALL MIT-licensed AI Engineering from Scratch (content/aefs/*.json)
  const aefsManifestBySchool: Record<
    string,
    Array<{
      id: string;
      file: string;
      title: string;
      sourcePath: string;
      summary: string;
      codeCount: number;
      quizCount: number;
    }>
  > = {};
  const aefsDir = path.join(process.cwd(), "content", "aefs");
  if (fs.existsSync(aefsDir)) {
    for (const file of fs.readdirSync(aefsDir)) {
      if (!file.endsWith(".json") || file === "aefs-course-portal.json") continue;
      try {
        const raw = JSON.parse(fs.readFileSync(path.join(aefsDir, file), "utf8"));
        const title = String(raw.title || file.replace(".json", ""));
        const md = String(raw.markdown || "");
        const cleanBody = md
          .replace(/^#.*$/gm, "")
          .replace(/```[\s\S]*?```/g, "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 420);
        const codeExamples = Array.isArray(raw.codeExamples) ? raw.codeExamples : [];
        const questions = Array.isArray(raw.questions) ? raw.questions : [];
        const ex = codeExamples[0];
        const school = classifyTextToSchool(`${title} ${raw.sourcePath || ""} ${cleanBody}`);
        aefsManifestBySchool[school] = aefsManifestBySchool[school] || [];
        aefsManifestBySchool[school].push({
          id: String(raw.id || file.replace(".json", "")),
          file,
          title,
          sourcePath: String(raw.sourcePath || ""),
          summary: cleanBody || title,
          codeCount: codeExamples.length,
          quizCount: questions.length,
        });
        if (seen.has(title.toLowerCase())) continue;
        seen.add(title.toLowerCase());
        entries.push({
          id: `aefs:${raw.id || file}`,
          school,
          title,
          sourceLabel: "AI Engineering from Scratch",
          license: "MIT",
          summary: cleanBody || title,
          code: ex?.code ? String(ex.code).slice(0, 1200) : undefined,
          codeLang: ex?.language === "python" ? "python" : undefined,
          internalHref: `/resources/${encodeURIComponent(raw.id || file.replace(".json", ""))}`,
        });
      } catch {
        // skip malformed
      }
    }
  }

  // 2. Ingest Original MDX Notes (content/notes/*.mdx)
  const notesDir = path.join(process.cwd(), "content", "notes");
  if (fs.existsSync(notesDir)) {
    for (const file of fs.readdirSync(notesDir)) {
      if (!file.endsWith(".mdx")) continue;
      try {
        const parsed = matter(fs.readFileSync(path.join(notesDir, file), "utf8"));
        const title = String(parsed.data?.title || file.replace(".mdx", ""));
        if (seen.has(title.toLowerCase())) continue;
        seen.add(title.toLowerCase());
        const body = parsed.content.replace(/```[\s\S]*?```/g, "").replace(/\s+/g, " ").trim().slice(0, 400);
        const pyMatch = parsed.content.match(/```python\s*([\s\S]*?)```/);
        const slug = file.replace(".mdx", "");
        entries.push({
          id: `note:${slug}`,
          school: classifyTextToSchool(`${title} ${body}`),
          title,
          sourceLabel: "SynapseML Original Notes",
          license: "Original",
          summary: body || title,
          code: pyMatch ? pyMatch[1].trim().slice(0, 1000) : undefined,
          codeLang: pyMatch ? "python" : undefined,
          internalHref: `/resources/${encodeURIComponent(slug)}`,
        });
      } catch {
        // skip
      }
    }
  }

  // 3. Ingest Wikipedia CC BY-SA & arXiv summaries from ingest/temple_kb.db
  const dbPath = path.join(process.cwd(), "ingest", "temple_kb.db");
  if (fs.existsSync(dbPath)) {
    try {
      const pyScript = `
import sqlite3, json
con = sqlite3.connect(${JSON.stringify(dbPath)})
rows = con.execute("SELECT id, title, source_name, license, summary FROM knowledge_items WHERE summary IS NOT NULL").fetchall()
print(json.dumps([{"id": r[0], "title": r[1], "source": r[2], "license": r[3], "summary": r[4]} for r in rows]))
`;
      const out = execFileSync("python", ["-c", pyScript], { encoding: "utf8" });
      const rows = JSON.parse(out) as Array<{ id: string; title: string; source: string; license: string; summary: string }>;
      for (const r of rows) {
        if (!r.title || seen.has(r.title.toLowerCase())) continue;
        seen.add(r.title.toLowerCase());
        entries.push({
          id: `kb:${r.id}`,
          school: classifyTextToSchool(`${r.title} ${r.summary}`),
          title: r.title,
          sourceLabel: r.source || "Wikipedia / Knowledge DB",
          license: r.license || "CC BY-SA 4.0",
          summary: String(r.summary).slice(0, 420),
        });
      }
    } catch {
      // skip if sqlite unavailable
    }
  }

  // Group by school (cap at 18 highest-value per school so static pages stay fast & rich)
  const bySchool: Record<string, EnrichedStudyEntry[]> = {};
  for (const e of entries) {
    bySchool[e.school] = bySchool[e.school] || [];
    if (bySchool[e.school].length < 18) {
      bySchool[e.school].push(e);
    }
  }

  const outDir = path.join(process.cwd(), "data", "schools");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "enrichment.json"), JSON.stringify(bySchool, null, 2), "utf8");
  fs.writeFileSync(path.join(outDir, "aefs-manifest.json"), JSON.stringify(aefsManifestBySchool, null, 2), "utf8");
  const counts = Object.fromEntries(Object.entries(bySchool).map(([k, v]) => [k, v.length]));
  const aefsCounts = Object.fromEntries(Object.entries(aefsManifestBySchool).map(([k, v]) => [k, v.length]));
  console.log("[schools:enrich] Indexed total:", entries.length, "| Kept per school:", JSON.stringify(counts));
  console.log("[schools:aefs] AEFS per school:", JSON.stringify(aefsCounts));
}

main();
