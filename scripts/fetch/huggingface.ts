import fs from "node:fs";
import path from "node:path";
import type { ResourceItem } from "../../src/lib/kb-schema.ts";
import { politeFetchText } from "../lib/http.ts";
import { computeQualityScore, inferDifficulty, mapToModules } from "../lib/scoring.ts";

export async function fetchHuggingFaceHub(limitEach = 45): Promise<ResourceItem[]> {
  const items: ResourceItem[] = [];
  const nowIso = new Date().toISOString();

  // 1. Practice Datasets
  const dsRes = await politeFetchText(
    `https://huggingface.co/api/datasets?sort=downloads&direction=-1&limit=${limitEach}&full=true`
  );
  if (dsRes.text) {
    try {
      const datasets = JSON.parse(dsRes.text) as Array<Record<string, unknown>>;
      for (const ds of datasets) {
        const id = String(ds.id ?? "");
        if (!id) continue;
        const card = (ds.cardData as Record<string, unknown> | undefined) ?? {};
        const rawLic = Array.isArray(card.license) ? card.license[0] : card.license;
        const license = String(rawLic ?? "UNKNOWN").toUpperCase();
        const dl = Number(ds.downloads ?? 0);
        const desc = String(ds.description ?? `Hugging Face dataset ${id} for training, fine-tuning, and benchmarking.`).trim();
        const combined = `${id} ${desc}`;
        const modules = mapToModules(combined, ["core-ml"]);

        items.push({
          id: `dataset:hf-${id.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          type: "dataset",
          title: `Dataset: ${id}`,
          url: `https://huggingface.co/datasets/${id}`,
          source: "Hugging Face Hub",
          topics: ["Datasets", ...modules],
          modules,
          difficulty: inferDifficulty(combined, dl),
          tags: ["dataset", "huggingface", ...modules],
          summary: `${desc.slice(0, 260)}${desc.length > 260 ? "..." : ""} Widely downloaded open dataset for reproducible ML experimentation.`,
          why_it_matters: `Enables hands-on benchmarking across ${modules[0]} tasks (${dl.toLocaleString()} downloads).`,
          prerequisites: ["Pandas / Datasets"],
          estimated_time: "Practice dataset",
          stars: Number(ds.likes ?? 0) + Math.round(dl / 1000),
          popularity: dl,
          last_updated: String(ds.lastModified ?? nowIso),
          license,
          quality_score: computeQualityScore({ stars: dl, license, hasSummary: true }),
          added_at: nowIso,
          language: "Python",
        });
      }
    } catch {
      // Ignore parse error
    }
  }

  // 2. Open Models
  const modRes = await politeFetchText(
    `https://huggingface.co/api/models?sort=downloads&direction=-1&limit=${limitEach}&full=true`
  );
  if (modRes.text) {
    try {
      const models = JSON.parse(modRes.text) as Array<Record<string, unknown>>;
      for (const m of models) {
        const id = String(m.id ?? "");
        if (!id) continue;
        const tag = String(m.pipeline_tag ?? "machine-learning");
        const card = (m.cardData as Record<string, unknown> | undefined) ?? {};
        const rawLic = Array.isArray(card.license) ? card.license[0] : card.license;
        const license = String(rawLic ?? "UNKNOWN").toUpperCase();
        const dl = Number(m.downloads ?? 0);
        const combined = `${id} ${tag} transformers model`;
        const modules = mapToModules(combined, ["deep-learning"]);

        items.push({
          id: `model:hf-${id.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          type: "model",
          title: `Model: ${id} (${tag})`,
          url: `https://huggingface.co/${id}`,
          source: "Hugging Face Hub",
          topics: [tag, "Models", ...modules],
          modules,
          difficulty: inferDifficulty(combined, dl),
          tags: ["model", tag, "huggingface"],
          summary: `Pretrained Hugging Face model for ${tag} with ${dl.toLocaleString()} downloads, ready for inference, quantization, or LoRA fine-tuning practice.`,
          why_it_matters: `Standard baseline checkpoint for ${tag} evaluation and fine-tuning in ${modules[0]}.`,
          prerequisites: ["PyTorch", "Transformers"],
          estimated_time: "Model checkpoint",
          stars: Number(m.likes ?? 0) + Math.round(dl / 1000),
          popularity: dl,
          last_updated: String(m.lastModified ?? nowIso),
          license,
          quality_score: computeQualityScore({ stars: dl, license, hasSummary: true }),
          added_at: nowIso,
          language: "Python",
        });
      }
    } catch {
      // Ignore parse error
    }
  }

  const outPath = path.resolve(process.cwd(), "scripts", "raw", "huggingface.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(items, null, 2), "utf8");
  return items;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}`) {
  fetchHuggingFaceHub().then((items) => {
    console.log(`[fetch/huggingface] Wrote ${items.length} HF Hub items to scripts/raw/huggingface.json`);
  });
}
