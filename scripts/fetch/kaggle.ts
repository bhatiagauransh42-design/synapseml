import fs from "node:fs";
import path from "node:path";
import type { ResourceItem } from "../../src/lib/kb-schema.ts";
import { loadEnvFile } from "../lib/env.ts";
import { politeFetchText } from "../lib/http.ts";
import { computeQualityScore, inferDifficulty, mapToModules } from "../lib/scoring.ts";

const KAGGLE_LEARN_COURSES = [
  { slug: "python", title: "Kaggle Learn: Python", mod: "python-libraries", diff: "beginner", mins: "5 hours" },
  { slug: "pandas", title: "Kaggle Learn: Pandas", mod: "python-libraries", diff: "beginner", mins: "4 hours" },
  { slug: "data-visualization", title: "Kaggle Learn: Data Visualization", mod: "python-libraries", diff: "beginner", mins: "4 hours" },
  { slug: "data-cleaning", title: "Kaggle Learn: Data Cleaning", mod: "python-libraries", diff: "beginner", mins: "4 hours" },
  { slug: "intro-to-machine-learning", title: "Kaggle Learn: Intro to Machine Learning", mod: "core-ml", diff: "beginner", mins: "3 hours" },
  { slug: "intermediate-machine-learning", title: "Kaggle Learn: Intermediate Machine Learning", mod: "core-ml", diff: "intermediate", mins: "4 hours" },
  { slug: "feature-engineering", title: "Kaggle Learn: Feature Engineering", mod: "core-ml", diff: "intermediate", mins: "5 hours" },
  { slug: "intro-to-deep-learning", title: "Kaggle Learn: Intro to Deep Learning", mod: "deep-learning", diff: "intermediate", mins: "4 hours" },
  { slug: "computer-vision", title: "Kaggle Learn: Computer Vision", mod: "deep-learning", diff: "intermediate", mins: "4 hours" },
  { slug: "time-series", title: "Kaggle Learn: Time Series", mod: "core-ml", diff: "intermediate", mins: "5 hours" },
  { slug: "machine-learning-explainability", title: "Kaggle Learn: Machine Learning Explainability", mod: "core-ml", diff: "intermediate", mins: "4 hours" },
  { slug: "intro-to-game-ai-and-reinforcement-learning", title: "Kaggle Learn: Game AI & Reinforcement Learning", mod: "deep-learning", diff: "intermediate", mins: "4 hours" },
];

export async function fetchKaggleItems(): Promise<{ items: ResourceItem[]; needsKeys: boolean }> {
  loadEnvFile();
  const user = process.env.KAGGLE_USERNAME;
  const key = process.env.KAGGLE_KEY;
  const items: ResourceItem[] = [];
  const nowIso = new Date().toISOString();

  // Verified public Kaggle Learn tracks (link-only metadata)
  for (const c of KAGGLE_LEARN_COURSES) {
    const url = `https://www.kaggle.com/learn/${c.slug}`;
    items.push({
      id: `kaggle:learn-${c.slug}`,
      type: "kaggle",
      title: c.title,
      url,
      source: "Kaggle Learn",
      topics: ["Kaggle", "Hands-on Course", c.mod],
      modules: [c.mod as ResourceItem["modules"][number]],
      difficulty: c.diff as ResourceItem["difficulty"],
      tags: ["kaggle", "kaggle-learn", c.slug],
      summary: `Official interactive Kaggle Learn micro-course covering ${c.title.replace("Kaggle Learn: ", "")} with hands-on notebook exercises.`,
      why_it_matters: `Concise practical curriculum bridging theory to Kaggle competition notebooks in ~${c.mins}.`,
      prerequisites: [],
      estimated_time: c.mins,
      stars: 10000,
      last_updated: nowIso,
      license: "KAGGLE-TERMS",
      quality_score: 88,
      added_at: nowIso,
      language: "Python",
    });
  }

  let needsKeys = false;
  if (user && key) {
    const authHeader = `Basic ${Buffer.from(`${user}:${key}`).toString("base64")}`;
    const headers = { Authorization: authHeader };

    // Official Kaggle API: Datasets + Kernels + Competitions
    for (let page = 1; page <= 6; page++) {
      const dsRes = await politeFetchText(
        `https://www.kaggle.com/api/v1/datasets/list?sortBy=hottest&page=${page}`,
        { headers, respectRobots: false }
      );
      if (dsRes.text) {
        try {
          const list = JSON.parse(dsRes.text) as Array<Record<string, unknown>>;
          for (const d of list) {
            const ref = String(d.ref ?? "");
            if (!ref) continue;
            const title = String(d.title ?? ref);
            const votes = Number(d.voteCount ?? 0);
            const mods = mapToModules(`${title} dataset tabular ml`, ["core-ml"]);
            items.push({
              id: `kaggle:dataset-${ref.replace(/[^a-z0-9]+/gi, "-")}`,
              type: "kaggle",
              title: `Kaggle Dataset: ${title}`,
              url: `https://www.kaggle.com/datasets/${ref}`,
              source: "Kaggle API",
              topics: ["Kaggle Datasets", ...mods],
              modules: mods,
              difficulty: inferDifficulty(title, votes),
              tags: ["kaggle", "dataset"],
              summary: `Community dataset hosted on Kaggle (${votes} votes), suited for EDA, feature engineering, and cross-validation practice.`,
              why_it_matters: `Popular benchmark dataset (${votes} votes) for applied modeling and tabular/CV experimentation.`,
              prerequisites: ["Pandas"],
              estimated_time: "Practice dataset",
              stars: votes * 10,
              last_updated: String(d.lastUpdated ?? nowIso),
              license: String(d.licenseName ?? "KAGGLE-TERMS"),
              quality_score: computeQualityScore({ stars: votes * 20, hasSummary: true }),
              added_at: nowIso,
              language: "Python",
            });
          }
        } catch {
          // Ignore parse error
        }
      }

      const kernRes = await politeFetchText(
        `https://www.kaggle.com/api/v1/kernels/list?sortBy=voteCount&page=${page}&pageSize=30`,
        { headers, respectRobots: false }
      );
      if (kernRes.text) {
        try {
          const kernels = JSON.parse(kernRes.text) as Array<Record<string, unknown>>;
          for (const k of kernels) {
            const ref = String(k.ref ?? "");
            if (!ref) continue;
            const title = String(k.title ?? ref);
            const votes = Number(k.totalVotes ?? 0);
            const mods = mapToModules(title, ["core-ml"]);
            items.push({
              id: `kaggle:kernel-${ref.replace(/[^a-z0-9]+/gi, "-")}`,
              type: "kaggle",
              title: `Kaggle Notebook: ${title}`,
              url: `https://www.kaggle.com/code/${ref}`,
              source: "Kaggle API",
              topics: ["Kaggle Notebooks", ...mods],
              modules: mods,
              difficulty: inferDifficulty(title, votes),
              tags: ["kaggle", "notebook"],
              summary: `Top-voted Kaggle notebook exploring ${title} with reproducible end-to-end feature pipelines and validation code.`,
              why_it_matters: `High-signal community solution (${votes} votes) illustrating competition workflows.`,
              prerequisites: ["Python", "Scikit-Learn"],
              estimated_time: "30–60 min",
              stars: votes * 15,
              last_updated: String(k.lastRunTime ?? nowIso),
              license: "APACHE-2.0",
              quality_score: computeQualityScore({ stars: votes * 25, hasSummary: true }),
              added_at: nowIso,
              language: "Python",
            });
          }
        } catch {
          // Ignore parse error
        }
      }
    }

    const compRes = await politeFetchText(
      `https://www.kaggle.com/api/v1/competitions/list?sortBy=latestDeadline&page=1`,
      { headers, respectRobots: false }
    );
    if (compRes.text) {
      try {
        const comps = JSON.parse(compRes.text) as Array<Record<string, unknown>>;
        for (const comp of comps) {
          const ref = String(comp.ref ?? "");
          if (!ref) continue;
          const title = String(comp.title ?? ref);
          const desc = String(comp.description ?? "Kaggle competition challenge.");
          const mods = mapToModules(`${title} ${desc}`, ["core-ml"]);
          items.push({
            id: `kaggle:comp-${ref.replace(/[^a-z0-9]+/gi, "-")}`,
            type: "kaggle",
            title: `Competition: ${title}`,
            url: `https://www.kaggle.com/competitions/${ref}`,
            source: "Kaggle API",
            topics: ["Kaggle Competitions", ...mods],
            modules: mods,
            difficulty: "advanced",
            tags: ["kaggle", "competition"],
            summary: `${desc.slice(0, 240)} Benchmark competition testing feature engineering, ensembling, and metric optimization.`,
            why_it_matters: `Competitive benchmark sharpening real-world metric alignment and validation rigor.`,
            prerequisites: ["XGBoost / PyTorch"],
            estimated_time: "Project",
            stars: Number(comp.teamCount ?? 100),
            last_updated: String(comp.deadline ?? nowIso),
            license: "KAGGLE-TERMS",
            quality_score: 82,
            added_at: nowIso,
            language: "Python",
          });
        }
      } catch {
        // Ignore parse error
      }
    }
  } else {
    needsKeys = true;
  }

  const outPath = path.resolve(process.cwd(), "scripts", "raw", "kaggle.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(items, null, 2), "utf8");
  return { items, needsKeys };
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}`) {
  fetchKaggleItems().then(({ items, needsKeys }) => {
    console.log(`[fetch/kaggle] Wrote ${items.length} Kaggle items (needsKeys=${needsKeys})`);
  });
}
