import fs from "node:fs";
import path from "node:path";
import type { ResourceItem } from "../../src/lib/kb-schema.ts";
import { loadEnvFile } from "../lib/env.ts";
import { politeFetchText } from "../lib/http.ts";
import { mapToModules } from "../lib/scoring.ts";

const CURATED_COURSES: Array<{
  id: string;
  title: string;
  url: string;
  source: string;
  modules: ResourceItem["modules"];
  difficulty: ResourceItem["difficulty"];
  summary: string;
  time: string;
}> = [
  {
    id: "course:fastai-practical-dl",
    title: "fast.ai — Practical Deep Learning for Coders",
    url: "https://course.fast.ai/",
    source: "fast.ai",
    modules: ["deep-learning", "core-ml"],
    difficulty: "beginner",
    summary: "Top-down hands-on deep learning course teaching vision, NLP, tabular ensembles, and deployment in PyTorch from lesson one.",
    time: "25 hours",
  },
  {
    id: "video:karpathy-zero-to-hero",
    title: "Andrej Karpathy — Neural Networks: Zero to Hero",
    url: "https://karpathy.ai/zero-to-hero.html",
    source: "Karpathy.ai / YouTube",
    modules: ["deep-learning", "python-libraries"],
    difficulty: "intermediate",
    summary: "Step-by-step video series building micrograd, bigram/makemore language models, backpropagation, and a GPT Transformer from scratch in Python and PyTorch.",
    time: "14 hours",
  },
  {
    id: "course:stanford-cs229",
    title: "Stanford CS229 — Machine Learning",
    url: "https://cs229.stanford.edu/",
    source: "Stanford University",
    modules: ["core-ml", "mathematics"],
    difficulty: "intermediate",
    summary: "Rigorous graduate treatment of supervised learning, generalized linear models, kernels, generative learning, and reinforcement learning theory.",
    time: "30 hours",
  },
  {
    id: "course:stanford-cs231n",
    title: "Stanford CS231n — Deep Learning for Computer Vision",
    url: "https://cs231n.stanford.edu/",
    source: "Stanford University",
    modules: ["deep-learning"],
    difficulty: "intermediate",
    summary: "Foundational computer vision course covering CNN architectures, spatial backprop gradients, object detection, segmentation, and vision transformers.",
    time: "25 hours",
  },
  {
    id: "course:stanford-cs224n",
    title: "Stanford CS224n — Natural Language Processing with Deep Learning",
    url: "https://web.stanford.edu/class/cs224n/",
    source: "Stanford University",
    modules: ["deep-learning", "agentic-ai"],
    difficulty: "intermediate",
    summary: "Comprehensive NLP and LLM curriculum covering word embeddings, sequence modeling, attention, pretraining, alignment, and RAG.",
    time: "25 hours",
  },
  {
    id: "course:d2l-ai",
    title: "Dive into Deep Learning (d2l.ai)",
    url: "https://d2l.ai/",
    source: "d2l.ai",
    modules: ["deep-learning", "mathematics"],
    difficulty: "intermediate",
    summary: "Open interactive textbook combining mathematical derivations with executable PyTorch, JAX, and TensorFlow code for deep architectures.",
    time: "40 hours",
  },
  {
    id: "course:hf-llm-course",
    title: "Hugging Face LLM & NLP Course",
    url: "https://huggingface.co/learn/llm-course",
    source: "Hugging Face",
    modules: ["deep-learning", "agentic-ai"],
    difficulty: "beginner",
    summary: "Practical course on the Hugging Face ecosystem: tokenizers, Transformers fine-tuning, Datasets, PEFT/LoRA, and model sharing.",
    time: "18 hours",
  },
  {
    id: "course:hf-agents-course",
    title: "Hugging Face AI Agents Course",
    url: "https://huggingface.co/learn/agents-course",
    source: "Hugging Face",
    modules: ["agentic-ai"],
    difficulty: "intermediate",
    summary: "Structured hands-on track on tool calling, ReAct reasoning loops, smolagents, LangGraph, LlamaIndex, and agent evaluations.",
    time: "15 hours",
  },
  {
    id: "course:mit-6s191",
    title: "MIT 6.S191 — Introduction to Deep Learning",
    url: "https://introtodeeplearning.com/",
    source: "MIT",
    modules: ["deep-learning"],
    difficulty: "beginner",
    summary: "Annual MIT bootcamp introducing neural sequence models, computer vision, generative diffusion, and safe alignment.",
    time: "10 hours",
  },
  {
    id: "course:full-stack-dl",
    title: "Full Stack Deep Learning",
    url: "https://fullstackdeeplearning.com/",
    source: "Full Stack Deep Learning",
    modules: ["ml-system-design"],
    difficulty: "intermediate",
    summary: "Production ML engineering course covering project scoping, data labeling, CI/CD evals, LLM application architecture, and monitoring.",
    time: "15 hours",
  },
  {
    id: "course:made-with-ml",
    title: "Made With ML — MLOps & Production ML",
    url: "https://madewithml.com/",
    source: "Made With ML",
    modules: ["ml-system-design", "core-ml"],
    difficulty: "intermediate",
    summary: "End-to-end engineering walkthrough covering experimental design, reproducible training pipelines, Ray clusters, serving, and testing.",
    time: "12 hours",
  },
  {
    id: "course:hsf-scikit-hep-training",
    title: "HSF Training — Uproot & Scikit-HEP for High-Energy Physics ML",
    url: "https://hsf-training.github.io/analysis-essentials/",
    source: "HEP Software Foundation",
    modules: ["python-libraries", "core-ml"],
    difficulty: "intermediate",
    summary: "Scientific computing curriculum for particle physics data analysis with uproot, Awkward Array, Coffea, and ML classifiers over ROOT tuples.",
    time: "8 hours",
  },
];

const YOUTUBE_PLAYLIST_IDS = [
  "PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ", // Karpathy Neural Networks: Zero to Hero
  "PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab", // 3Blue1Brown Essence of Linear Algebra
  "PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr", // 3Blue1Brown Essence of Calculus
  "PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF", // StatQuest Machine Learning
];

export async function fetchCoursesAndVideos(): Promise<{ items: ResourceItem[]; needsYoutubeKey: boolean }> {
  loadEnvFile();
  const items: ResourceItem[] = [];
  const nowIso = new Date().toISOString();

  for (const c of CURATED_COURSES) {
    items.push({
      id: c.id,
      type: c.id.startsWith("video:") ? "video" : "course",
      title: c.title,
      url: c.url,
      source: c.source,
      topics: ["Courses", ...c.modules],
      modules: c.modules,
      difficulty: c.difficulty,
      tags: ["course", "free", ...c.modules],
      summary: c.summary,
      why_it_matters: `High-signal structured curriculum verified by the global ML community (${c.time}).`,
      prerequisites: c.difficulty === "beginner" ? [] : ["Python Foundations"],
      estimated_time: c.time,
      stars: 20000,
      last_updated: nowIso,
      license: "LINK-ONLY",
      quality_score: 93,
      added_at: nowIso,
    });
  }

  let needsYoutubeKey = false;
  const ytKey = process.env.YOUTUBE_API_KEY;
  if (ytKey) {
    for (const pid of YOUTUBE_PLAYLIST_IDS) {
      const apiUrl = `https://www.googleapis.com/youtube/v3/playlists?part=snippet,contentDetails&id=${pid}&key=${ytKey}`;
      const res = await politeFetchText(apiUrl, { respectRobots: false });
      if (!res.text) continue;
      try {
        const data = JSON.parse(res.text) as { items?: Array<Record<string, unknown>> };
        for (const pl of data.items ?? []) {
          const sn = (pl.snippet as Record<string, unknown>) ?? {};
          const cd = (pl.contentDetails as Record<string, unknown>) ?? {};
          const title = String(sn.title ?? `YouTube Playlist ${pid}`);
          const channel = String(sn.channelTitle ?? "YouTube");
          const count = Number(cd.itemCount ?? 10);
          const desc = String(sn.description ?? title).slice(0, 220);
          items.push({
            id: `video:yt-${pid}`,
            type: "video",
            title: `${title} (${count} videos)`,
            url: `https://www.youtube.com/playlist?list=${pid}`,
            source: `YouTube · ${channel}`,
            topics: ["Video Lecture Series", ...mapToModules(`${title} ${desc}`)],
            modules: mapToModules(`${title} ${desc}`),
            difficulty: "intermediate",
            tags: ["youtube", "playlist", "lectures"],
            summary: `${desc} Structured ${count}-video playlist curated from ${channel}.`,
            why_it_matters: `Visual intuition and worked step-by-step derivations from ${channel}.`,
            prerequisites: [],
            estimated_time: `${count} lectures`,
            stars: 15000,
            last_updated: String(sn.publishedAt ?? nowIso),
            license: "YOUTUBE-STANDARD",
            quality_score: 90,
            added_at: nowIso,
          });
        }
      } catch {
        // Ignore API failure
      }
    }
  } else {
    needsYoutubeKey = true;
  }

  const outPath = path.resolve(process.cwd(), "scripts", "raw", "courses_videos.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(items, null, 2), "utf8");
  return { items, needsYoutubeKey };
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}`) {
  fetchCoursesAndVideos().then(({ items, needsYoutubeKey }) => {
    console.log(`[fetch/videos_courses] Wrote ${items.length} items (needsYoutubeKey=${needsYoutubeKey})`);
  });
}
