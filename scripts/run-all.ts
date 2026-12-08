import { loadEnvFile } from "./lib/env.ts";
import { fetchGitHubRepos } from "./fetch/github.ts";
import { fetchPapers } from "./fetch/papers.ts";
import { fetchHuggingFaceHub } from "./fetch/huggingface.ts";
import { fetchKaggleItems } from "./fetch/kaggle.ts";
import { fetchCoursesAndVideos } from "./fetch/videos_courses.ts";
import { fetchBlogsAndDocs } from "./fetch/blogs_docs.ts";
import { buildCuratedCatalogItems } from "./fetch/curated_catalog.ts";
import { fetchAiEngineeringFromScratch } from "./fetch/ai_engineering_scratch.ts";
import { buildDatabase } from "./generate.ts";

async function main() {
  loadEnvFile();
  const skipFetch = process.argv.includes("--generate-only");
  const checkLinks = process.argv.includes("--check-links");

  if (!skipFetch) {
    console.log("[kb] Step 1: Fetching GitHub repos...");
    const gh = await fetchGitHubRepos();
    console.log(`[kb] GitHub repos fetched: ${gh.length}`);

    console.log("[kb] Step 2: Fetching Papers (OpenAlex, arXiv/HF Daily Papers, Semantic Scholar)...");
    const papers = await fetchPapers();
    console.log(`[kb] Papers fetched: ${papers.length}`);

    console.log("[kb] Step 3: Fetching Hugging Face Hub datasets & models...");
    const hf = await fetchHuggingFaceHub();
    console.log(`[kb] HF Hub items fetched: ${hf.length}`);

    console.log("[kb] Step 4: Fetching Kaggle items...");
    const kg = await fetchKaggleItems();
    console.log(`[kb] Kaggle items: ${kg.items.length} (API keys missing: ${kg.needsKeys})`);

    console.log("[kb] Step 5: Fetching Courses & Videos...");
    const cv = await fetchCoursesAndVideos();
    console.log(`[kb] Courses/Videos: ${cv.items.length} (YouTube key missing: ${cv.needsYoutubeKey})`);

    console.log("[kb] Step 6: Fetching Engineering Blogs & Official Docs...");
    const bd = await fetchBlogsAndDocs();
    console.log(`[kb] Blogs/Docs: ${bd.length}`);

    console.log("[kb] Step 7: Generating Cheatsheets, Roadmaps, Projects, and Interview Q&A...");
    const cat = buildCuratedCatalogItems();
    console.log(`[kb] Catalog items: ${cat.length}`);

    console.log("[kb] Step 8: Fetching AI Engineering from Scratch (MIT curriculum)...");
    const aefs = await fetchAiEngineeringFromScratch();
    console.log(`[kb] AI Engineering from Scratch items: ${aefs.items.length}, career paths: ${aefs.careerPaths.length}`);
  }

  console.log("[kb] Validating (Zod), deduplicating, building /data/*.json + MiniSearch index...");
  const meta = await buildDatabase({ checkLinks });
  console.log("[kb] Done!", JSON.stringify(meta, null, 2));
}

main().catch((err) => {
  console.error("[kb] Failed:", err);
  process.exit(1);
});
