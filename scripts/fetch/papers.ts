import fs from "node:fs";
import path from "node:path";
import type { ResourceItem } from "../../src/lib/kb-schema.ts";
import { loadEnvFile } from "../lib/env.ts";
import { politeFetchText } from "../lib/http.ts";
import { computeQualityScore, inferDifficulty, mapToModules } from "../lib/scoring.ts";

const OPENALEX_SEARCHES = [
  { q: "transformer attention language models neural networks", topics: ["Transformers", "Deep Learning"] },
  { q: "retrieval augmented generation tool use llm agents", topics: ["RAG", "Agentic AI"] },
  { q: "lora qlora fine tuning reinforcement learning human feedback", topics: ["Fine-Tuning", "LLMs"] },
  { q: "xgboost gradient boosting decision trees tabular", topics: ["Classical ML", "Ensembles"] },
  { q: "diffusion model vision transformer object detection", topics: ["Computer Vision", "Generative AI"] },
  { q: "high energy physics machine learning particle collider", topics: ["Physics-ML", "Scientific Computing"] },
];

export async function fetchPapers(targetCount = 240): Promise<ResourceItem[]> {
  loadEnvFile();
  const items: ResourceItem[] = [];
  const seen = new Set<string>();
  const nowIso = new Date().toISOString();

  // 1. OpenAlex Works (high-citation classics + recent works across domains, CC0 metadata)
  for (const { q, topics } of OPENALEX_SEARCHES) {
    if (items.length >= targetCount) break;
    const mailto = encodeURIComponent(process.env.KB_CONTACT_EMAIL || "curriculum@synapseml.local");
    const url = `https://api.openalex.org/works?search=${encodeURIComponent(q)}&sort=cited_by_count:desc&per-page=35&mailto=${mailto}`;
    const res = await politeFetchText(url);
    if (!res.text) continue;

    let data: { results?: Array<Record<string, unknown>> };
    try {
      data = JSON.parse(res.text);
    } catch {
      continue;
    }

    for (const w of data.results ?? []) {
      if (items.length >= targetCount) break;
      const wid = String(w.id ?? "").split("/").pop() || "";
      const title = String(w.title ?? "").trim();
      const paperUrl = String(w.doi ?? w.id ?? "");
      if (!wid || !title || !paperUrl || seen.has(paperUrl)) continue;
      seen.add(paperUrl);

      const year = Number(w.publication_year ?? 2024);
      const cites = Number(w.cited_by_count ?? 0);
      const combined = `${title} ${topics.join(" ")}`;
      const modules = mapToModules(combined, ["deep-learning"]);

      items.push({
        id: `paper:openalex-${wid.toLowerCase()}`,
        type: "paper",
        title: title.slice(0, 220),
        url: paperUrl,
        source: "OpenAlex",
        topics,
        modules,
        difficulty: inferDifficulty(combined, cites),
        tags: [...new Set(["paper", String(year), ...topics.map((t) => t.toLowerCase())])],
        summary: `Scholarly work published in ${year} with ${cites.toLocaleString()} citations, exploring core methods in ${topics.join(" and ")}. Tracked with DOI metadata for rigorous foundational and applied ML study.`,
        why_it_matters: `High-impact reference (${cites.toLocaleString()} citations) informing modern architectures in ${modules[0]}.`,
        prerequisites: ["Linear Algebra", "Probability"],
        estimated_time: "45–90 min",
        stars: Math.min(cites, 200000),
        popularity: cites,
        last_updated: `${year}-01-01T00:00:00Z`,
        license: "METADATA-ONLY",
        quality_score: computeQualityScore({
          stars: cites,
          license: "CC0-1.0",
          hasSummary: true,
        }),
        added_at: nowIso,
        is_classic: year <= 2022 && cites > 500,
      });
    }
  }

  // 2. Hugging Face Daily Papers (recent community-curated papers)
  const hfRes = await politeFetchText("https://huggingface.co/api/daily_papers?limit=50");
  if (hfRes.text) {
    try {
      const list = JSON.parse(hfRes.text) as Array<{ paper?: Record<string, unknown>; title?: string }>;
      for (const row of list) {
        if (items.length >= targetCount) break;
        const p = row.paper ?? {};
        const pid = String(p.id ?? "");
        const title = String(p.title ?? row.title ?? "").trim();
        const paperUrl = pid ? `https://arxiv.org/abs/${pid}` : "";
        if (!pid || !title || seen.has(paperUrl)) continue;
        seen.add(paperUrl);

        const rawAbs = String(p.summary ?? "").replace(/\s+/g, " ").trim();
        const shortAbs = rawAbs.slice(0, 260) || `Recent machine learning research paper (arXiv:${pid}).`;
        const modules = mapToModules(`${title} ${shortAbs}`, ["deep-learning"]);

        items.push({
          id: `paper:arxiv-${pid.replace(/[^a-z0-9.]/gi, "-")}`,
          type: "paper",
          title: title.slice(0, 220),
          url: paperUrl,
          source: "Hugging Face Daily Papers / arXiv",
          topics: ["Recent Research", ...modules],
          modules,
          difficulty: "advanced",
          tags: ["arxiv", "recent-paper", ...modules],
          summary: `${shortAbs}${rawAbs.length > 260 ? "..." : ""} Link-only metadata card pointing to canonical arXiv abstract.`,
          why_it_matters: `Recent frontier research relevant to ${modules[0]} practitioners tracking state-of-the-art methods.`,
          prerequisites: ["Transformers & Attention"],
          estimated_time: "60 min",
          stars: Number(p.upvotes ?? 25) * 20,
          last_updated: String(p.publishedAt ?? nowIso),
          license: "ARXIV-METADATA",
          quality_score: computeQualityScore({
            stars: Number(p.upvotes ?? 25) * 40,
            lastUpdated: nowIso,
            hasSummary: true,
          }),
          added_at: nowIso,
        });
      }
    } catch {
      // Ignore malformed HF daily papers payload
    }
  }

  // 3. Semantic Scholar public API (classic & systems landmarks)
  const s2Queries = ["FlashAttention", "Direct Preference Optimization", "PagedAttention vLLM"];
  for (const q of s2Queries) {
    if (items.length >= targetCount) break;
    const s2Url = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(q)}&limit=15&fields=title,url,year,citationCount`;
    const headers: Record<string, string> = {};
    if (process.env.SEMANTIC_SCHOLAR_API_KEY) {
      headers["x-api-key"] = process.env.SEMANTIC_SCHOLAR_API_KEY;
    }
    const s2Res = await politeFetchText(s2Url, { headers, respectRobots: false });
    if (!s2Res.text) continue;
    try {
      const s2Data = JSON.parse(s2Res.text) as { data?: Array<Record<string, unknown>> };
      for (const p of s2Data.data ?? []) {
        const paperUrl = String(p.url ?? "");
        const title = String(p.title ?? "").trim();
        if (!paperUrl || !title || seen.has(paperUrl)) continue;
        seen.add(paperUrl);
        const cites = Number(p.citationCount ?? 10);
        const year = Number(p.year ?? 2024);
        const modules = mapToModules(title, ["deep-learning"]);
        items.push({
          id: `paper:s2-${String(p.paperId ?? title).slice(0, 24).toLowerCase().replace(/[^a-z0-9]/g, "")}`,
          type: "paper",
          title: title.slice(0, 220),
          url: paperUrl,
          source: "Semantic Scholar",
          topics: [q, ...modules],
          modules,
          difficulty: "advanced",
          tags: ["paper", "semantic-scholar", String(year)],
          summary: `Indexed research paper (${year}, ${cites.toLocaleString()} citations) covering ${q} and scalable optimization methods.`,
          why_it_matters: `Key empirical and algorithmic contribution cited ${cites.toLocaleString()} times in ${modules[0]}.`,
          prerequisites: ["Deep Learning"],
          estimated_time: "60 min",
          stars: cites,
          last_updated: `${year}-01-01T00:00:00Z`,
          license: "METADATA-ONLY",
          quality_score: computeQualityScore({ stars: cites, hasSummary: true }),
          added_at: nowIso,
          is_classic: true,
        });
      }
    } catch {
      // Ignore rate-limit or parse error
    }
  }

  const outPath = path.resolve(process.cwd(), "scripts", "raw", "papers.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(items, null, 2), "utf8");
  return items;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}`) {
  fetchPapers().then((items) => {
    console.log(`[fetch/papers] Wrote ${items.length} papers to scripts/raw/papers.json`);
  });
}
