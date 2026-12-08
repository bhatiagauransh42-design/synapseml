import fs from "node:fs";
import path from "node:path";
import type { NoteBlueprint } from "./notes-bank/types.ts";
import { PYTHON_AND_MATH_NOTES } from "./notes-bank/part1_python_math.ts";
import { CLASSICAL_AND_DL_NOTES } from "./notes-bank/part2_classical_dl.ts";
import { FRAMEWORKS_AND_LLM_NOTES } from "./notes-bank/part3_frameworks_llm.ts";
import { AGENTIC_AND_CV_SPEECH_TS_RECSYS_NOTES } from "./notes-bank/part4_agents_cv.ts";
import { MLOPS_HEP_INTERVIEW_NOTES } from "./notes-bank/part5_mlops_hep_interview.ts";
import { QUANT_CRYPTO_CP_NOTES } from "./notes-bank/part6_quant_crypto_cp.ts";

const ALL_NOTES: NoteBlueprint[] = [
  ...PYTHON_AND_MATH_NOTES,
  ...CLASSICAL_AND_DL_NOTES,
  ...FRAMEWORKS_AND_LLM_NOTES,
  ...AGENTIC_AND_CV_SPEECH_TS_RECSYS_NOTES,
  ...MLOPS_HEP_INTERVIEW_NOTES,
  ...QUANT_CRYPTO_CP_NOTES,
];

const NOTES_DIR = path.resolve(process.cwd(), "content", "notes");

function escYaml(s: string): string {
  return JSON.stringify(s);
}

/** Escape prose delimiters so MDX v3 never confuses comparisons/tags/braces with JSX. */
function sanitizeMdxProse(s: string): string {
  return s
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\{/g, "&#123;")
    .replace(/\}/g, "&#125;");
}

function buildFiveQuestions(n: NoteBlueprint) {
  const topic = n.topics[0];
  const mod = n.modules[0];
  const prereq = n.prerequisites[0] || "basic Python and linear algebra";

  return [
    {
      id: `${n.slug}-q1`,
      type: "mcq",
      prompt: n.customQuestion.prompt,
      options: n.customQuestion.options,
      correctIndex: n.customQuestion.correctIndex,
      explanation: n.customQuestion.explanation,
    },
    {
      id: `${n.slug}-q2`,
      type: "mcq",
      prompt: `Which common engineering pitfall should you guard against when applying ${topic} (${n.title.split(":")[0]})?`,
      options: [
        n.mistakes[0],
        "Adding unit tests for shapes and boundary conditions",
        "Using deterministic random seeds in validation",
        "Logging validation metrics alongside runtime latency",
      ],
      correctIndex: 0,
      explanation: `Pitfall warning: ${n.mistakes[0]}`,
    },
    {
      id: `${n.slug}-q3`,
      type: "mcq",
      prompt: `Why does ${n.title.split(":")[0]} matter across ${mod} workflows?`,
      options: [
        "It replaces the need for held-out validation splits",
        n.why_it_matters,
        "It guarantees zero generalization gap on all distributions",
        "It removes all hyperparameter choices",
      ],
      correctIndex: 1,
      explanation: n.why_it_matters,
    },
    {
      id: `${n.slug}-q4`,
      type: "mcq",
      prompt: `Which failure mode represents a subtle implementation mistake in ${topic}?`,
      options: [
        "Inspecting edge cases on small synthetic fixtures",
        "Validating schema and tensor shapes upfront",
        n.mistakes[1],
        "Checking upstream prerequisites like " + prereq,
      ],
      correctIndex: 2,
      explanation: `Always avoid: ${n.mistakes[1]}`,
    },
    {
      id: `${n.slug}-q5`,
      type: "mcq",
      prompt: `What summarizes the third key caution highlighted for ${n.title.split(":")[0]}?`,
      options: [
        "Always run unsupervised clustering before tokenization",
        "Disable gradient clipping on unstable losses",
        "Never standardize features of differing units",
        n.mistakes[2],
      ],
      correctIndex: 3,
      explanation: `Key safeguard: ${n.mistakes[2]}`,
    },
  ];
}

function resolveKatanaMeta(n: NoteBlueprint): {
  module: "foundation" | "core" | "edge" | "mastery" | "mastery-quant";
  katanaPart: "hilt" | "blade" | "edge" | "full" | "engraving";
} {
  if (n.tags.includes("mastery-quant")) {
    return { module: "mastery-quant", katanaPart: "engraving" };
  }
  const primary = n.modules[0];
  if (primary === "python-libraries" || primary === "mathematics") {
    return { module: "foundation", katanaPart: "hilt" };
  }
  if (primary === "core-ml") {
    return { module: "core", katanaPart: "blade" };
  }
  if (primary === "deep-learning" || primary === "agentic-ai") {
    return { module: "edge", katanaPart: "edge" };
  }
  return { module: "mastery", katanaPart: "full" };
}

const FRIENDLY_TITLE_OVERRIDES: Record<string, string> = {
  "hessian-condition-number": "Understanding the Learning Landscape: How Models Find the Bottom (Hessians)",
  "backprop-chain-rule-vjps": "Teaching the Network: How AI Learns from Mistakes (Backpropagation)",
  "svd-eckart-young": "Distilling Data to Its Essence: How Matrices Compress Patterns (SVD)",
  "eigendecomposition-spectral": "Finding the Natural Axes: Stretching Space Without Twisting (Eigenvectors)",
  "bayes-map-mle": "Updating Your Beliefs with Evidence: Bayes, MLE & MAP Made Simple",
  "gradient-descent-dynamics": "Walking Downhill in Fog: How Gradient Descent Finds the Minimum",
  "scaled-dot-product-mha": "Spotlighting What Matters: How Transformer Attention Connects Words",
  "rag-hybrid-retrieval": "Giving AI an Open-Book Exam: Hybrid Search & RAG Retrieval",
  "lora-qlora-finetuning": "Teaching Old Models New Tricks Cheaply: LoRA & QLoRA Fine-Tuning",
  "model-drift-monitoring": "Catching Models Before They Slip: Monitoring Drift in Production",
};

function toFriendlyTitle(n: NoteBlueprint): string {
  if (FRIENDLY_TITLE_OVERRIDES[n.slug]) return FRIENDLY_TITLE_OVERRIDES[n.slug];
  if (/^(Understanding|Building|Teaching|Finding|Exploring|How|Making|Using|Mastering)\b/i.test(n.title)) {
    return n.title;
  }
  const mod = resolveKatanaMeta(n).module;
  const prefix =
    mod === "foundation"
      ? "Building Blocks"
      : mod === "core"
      ? "Learning from Data"
      : mod === "edge"
      ? "Modern AI"
      : "Production Craft";
  return `${prefix}: ${n.title}`;
}

function buildFriendlyAnalogy(n: NoteBlueprint): string {
  const hay = `${n.slug} ${n.title} ${n.topics.join(" ")}`.toLowerCase();
  if (hay.includes("backprop") || hay.includes("autograd")) {
    return "Think of backpropagation like adjusting your aim after missing an archery target: you look at how far off the arrow landed, then trace back through your stance, draw, and release so the next shot lands closer.";
  }
  if (hay.includes("gradient") || hay.includes("optimizer") || hay.includes("adam") || hay.includes("hessian")) {
    return "Imagine walking down a foggy hillside at dusk: you cannot see the whole valley, so you feel the slope under your boots and take measured steps downhill toward the lowest point.";
  }
  if (hay.includes("attention") || hay.includes("transformer")) {
    return "Think of attention like reading a sentence with a highlighter: instead of weighing every word equally, your eyes jump straight to the words that give the current word its meaning.";
  }
  if (hay.includes("rag") || hay.includes("vector") || hay.includes("retrieval")) {
    return "RAG is like letting a student bring an indexed reference binder into an exam instead of forcing them to memorize every page from scratch.";
  }
  if (hay.includes("svd") || hay.includes("pca") || hay.includes("eigen")) {
    return "Think of matrix decomposition like summarizing a detailed landscape painting in a few bold brushstrokes: the first few directions capture the shape of the mountains, and the rest is fine detail.";
  }
  if (hay.includes("bayes") || hay.includes("probab") || hay.includes("kl")) {
    return "Bayesian thinking works just like a detective updating a hunch as new clues arrive—never throwing away your prior context, just sharpening it with fresh evidence.";
  }
  if (hay.includes("tree") || hay.includes("xgboost") || hay.includes("boost") || hay.includes("forest")) {
    return "Decision trees play twenty questions with your data, while boosting is a team of specialists where each new tree focuses specifically on fixing the mistakes the previous ones missed.";
  }
  if (hay.includes("agent") || hay.includes("mcp") || hay.includes("tool")) {
    return "An AI agent is like a chef with a recipe book and kitchen tools: instead of guessing the answer in one breath, it plans a step, checks a tool, reads the result, and adjusts.";
  }
  if (hay.includes("drift") || hay.includes("deploy") || hay.includes("serve") || hay.includes("docker") || hay.includes("mlops")) {
    return "Shipping a model is like launching a boat: building it in the harbor is only half the job—you also need instruments on deck to spot changing winds and currents once it sails.";
  }
  return `Think of ${n.topics[0]} as a practical craft tool in your kit: once you see what job it solves in plain terms, the formulas become a helpful blueprint rather than a wall of symbols.`;
}

function renderNoteMdx(n: NoteBlueprint): string {
  const questions = buildFiveQuestions(n);
  const today = new Date().toISOString().slice(0, 10);
  const codeBlock = n.code.replace(/`/g, "\\`");
  const { module: katanaModule, katanaPart } = resolveKatanaMeta(n);
  const friendlyTitle = toFriendlyTitle(n);
  const estimatedMins = n.estimated_time.replace(/\bmin\b/, "mins");
  const analogy = buildFriendlyAnalogy(n);

  const fmLines = [
    "---",
    `title: ${escYaml(friendlyTitle)}`,
    `module: ${escYaml(katanaModule)}`,
    `katanaPart: ${escYaml(katanaPart)}`,
    `estimatedTime: ${escYaml(estimatedMins)}`,
    `crispSummary: ${escYaml(n.crispSummary)}`,
    `why_it_matters: ${escYaml(n.why_it_matters)}`,
    `difficulty: ${escYaml(n.difficulty)}`,
    `estimated_time: ${escYaml(n.estimated_time)}`,
    `last_updated: ${escYaml(today)}`,
    `modules: ${JSON.stringify(n.modules)}`,
    `topics: ${JSON.stringify(n.topics)}`,
    `prerequisites: ${JSON.stringify(n.prerequisites)}`,
    `tags: ${JSON.stringify(n.tags)}`,
    "pointsToRemember:",
    ...n.mistakes.map((m) => `  - ${escYaml(`Avoid: ${m}`)}`),
    "questions:",
    ...questions.flatMap((q) => [
      `  - id: ${escYaml(q.id)}`,
      `    type: "mcq"`,
      `    prompt: ${escYaml(q.prompt)}`,
      `    options:`,
      ...q.options.map((opt) => `      - ${escYaml(opt)}`),
      `    correctIndex: ${q.correctIndex}`,
      `    explanation: ${escYaml(q.explanation)}`,
    ]),
    "---",
  ];

  const body = `
## TL;DR

- **Core Idea:** ${sanitizeMdxProse(n.crispSummary)}
- **Why It Helps You:** ${sanitizeMdxProse(n.why_it_matters)}
- **Time & Stage:** ${sanitizeMdxProse(estimatedMins)} · Module: **${katanaModule}** (Katana: **${katanaPart}**)

## Concept & Intuition

<TheoryBlock title="${friendlyTitle.replace(/"/g, "'")}" layer="deep">
**Everyday Analogy:** ${sanitizeMdxProse(analogy)}

${sanitizeMdxProse(n.intuition)}
</TheoryBlock>

## How the Math Works

<details className="my-3 border border-[#c9a24d]/30 bg-[#14110e] px-4 py-3 text-sm text-[#f2eadc]">
<summary className="cursor-pointer font-medium text-[#c9a24d]">Simple Explanation (No Heavy Jargon)</summary>

In plain words: ${sanitizeMdxProse(n.crispSummary)} You do not need to memorize every symbol on day one—focus on what goes in, what gets measured, and what gets improved.

</details>

<DefinitionBox title="Key Relationship & Invariants" variant="theorem">
${sanitizeMdxProse(n.mathExplain)}

$$
${n.mathLatex}
$$
</DefinitionBox>

## Try It in Python

<CodeTerminal language="python" title="${n.slug}.py">
{\`${codeBlock}\`}
</CodeTerminal>

## Common Mistakes to Watch For

- **Watch out:** ${sanitizeMdxProse(n.mistakes[0])}
- **Keep in mind:** ${sanitizeMdxProse(n.mistakes[1])}
- **Best practice:** ${sanitizeMdxProse(n.mistakes[2])}

## Further Reading

${n.furtherReading.map((r) => `- [${r.label}](${r.url})`).join("\n")}
`;

  return `${fmLines.join("\n")}\n${body.trim()}\n`;
}

function main() {
  fs.mkdirSync(NOTES_DIR, { recursive: true });
  const seen = new Set<string>();
  let written = 0;

  for (const note of ALL_NOTES) {
    if (seen.has(note.slug)) {
      throw new Error(`Duplicate note slug detected: ${note.slug}`);
    }
    seen.add(note.slug);
    const outPath = path.join(NOTES_DIR, `${note.slug}.mdx`);
    fs.writeFileSync(outPath, renderNoteMdx(note), "utf8");
    written++;
  }

  console.log(`[author_notes] Successfully authored ${written} original MDX notes in content/notes/*.mdx`);
}

main();
