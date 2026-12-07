import fs from "node:fs";
import path from "node:path";
import type { ResourceItem } from "../../src/lib/kb-schema.ts";
import { loadEnvFile } from "../lib/env.ts";
import { politeFetchText } from "../lib/http.ts";
import { computeQualityScore, inferDifficulty, mapToModules } from "../lib/scoring.ts";

const SEARCH_QUERIES = [
  "topic:machine-learning stars:>500",
  "topic:deep-learning stars:>500",
  "topic:pytorch stars:>500",
  "topic:llm stars:>500",
  "topic:ai-agents OR topic:agentic-ai stars:>200",
  "topic:model-context-protocol OR mcp stars:>150",
  "topic:mlops stars:>300",
  "topic:computer-vision stars:>400",
  "topic:nlp OR topic:natural-language-processing stars:>400",
  "topic:reinforcement-learning stars:>300",
  "topic:data-science stars:>800",
  "awesome-machine-learning OR awesome-llm OR awesome-ai-agents stars:>400",
  "scikit-hep OR uproot OR hepatml stars:>50",
];

const CLASSIC_REPOS = new Set([
  "pytorch/pytorch",
  "tensorflow/tensorflow",
  "scikit-learn/scikit-learn",
  "numpy/numpy",
  "pandas-dev/pandas",
  "scipy/scipy",
  "google/jax",
  "matplotlib/matplotlib",
  "dmlc/xgboost",
  "microsoft/LightGBM",
  "huggingface/transformers",
  "josephmisiti/awesome-machine-learning",
]);

export async function fetchGitHubRepos(targetCount = 650): Promise<ResourceItem[]> {
  loadEnvFile();
  const token = process.env.GITHUB_TOKEN;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const results: ResourceItem[] = [];
  const seen = new Set<string>();
  const nowIso = new Date().toISOString();
  const perPage = 100;
  const maxPages = token ? 2 : 1;

  for (const q of SEARCH_QUERIES) {
    if (results.length >= targetCount) break;
    for (let page = 1; page <= maxPages; page++) {
      if (results.length >= targetCount) break;
      const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=${perPage}&page=${page}`;
      const res = await politeFetchText(url, { headers, respectRobots: false });
      if (!res.text) break;

      let parsed: { items?: Array<Record<string, unknown>> };
      try {
        parsed = JSON.parse(res.text);
      } catch {
        break;
      }

      for (const r of parsed.items ?? []) {
        const fullName = String(r.full_name ?? "");
        if (!fullName || seen.has(fullName)) continue;
        seen.add(fullName);

        const desc = String(r.description ?? "").trim();
        if (desc.length < 15) continue;

        const stars = Number(r.stargazers_count ?? 0);
        const pushedAt = String(r.pushed_at ?? r.updated_at ?? nowIso);
        const licObj = (r.license as Record<string, unknown> | null) ?? {};
        const license = String(licObj.spdx_id ?? "UNKNOWN").toUpperCase();
        const rawTopics = Array.isArray(r.topics) ? r.topics.map(String) : [];
        const lang = r.language ? String(r.language) : "Python";
        const combined = `${fullName} ${desc} ${rawTopics.join(" ")}`;
        const modules = mapToModules(combined);
        const isAwesome = fullName.toLowerCase().includes("awesome");

        results.push({
          id: `repo:${fullName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          type: "repo",
          title: fullName,
          url: String(r.html_url ?? `https://github.com/${fullName}`),
          source: "GitHub",
          topics: rawTopics.length > 0 ? rawTopics.slice(0, 6) : ["machine-learning"],
          modules,
          difficulty: inferDifficulty(combined, stars),
          tags: [
            ...new Set([lang.toLowerCase(), isAwesome ? "awesome-list" : "code", ...rawTopics.slice(0, 4)]),
          ],
          summary: `${desc.slice(0, 260).trim()}${desc.length > 260 ? "..." : ""} Curated repository tracked for ${modules.join(" & ")} workflows.`,
          why_it_matters: isAwesome
            ? `Community-maintained curated index (${stars.toLocaleString()} stars) mapping active tooling across ${modules[0]}.`
            : `Widely adopted ${lang} implementation (${stars.toLocaleString()} stars) demonstrating production patterns in ${modules[0]}.`,
          prerequisites: modules[0] === "python-libraries" ? [] : ["Python Foundations"],
          estimated_time: isAwesome ? "Reference" : "2–4 hours",
          stars,
          popularity: stars,
          last_updated: pushedAt,
          license,
          quality_score: computeQualityScore({
            stars,
            lastUpdated: pushedAt,
            license,
            hasSummary: true,
          }),
          added_at: nowIso,
          language: lang,
          is_classic: CLASSIC_REPOS.has(fullName),
        });
      }
    }
  }

  const outPath = path.resolve(process.cwd(), "scripts", "raw", "github.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2), "utf8");
  return results;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}`) {
  fetchGitHubRepos().then((items) => {
    console.log(`[fetch/github] Wrote ${items.length} GitHub repos to scripts/raw/github.json`);
  });
}
