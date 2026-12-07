import fs from "node:fs";
import path from "node:path";
import type { NoteBlueprint } from "./notes-bank/types.ts";
import { PYTHON_AND_MATH_NOTES } from "./notes-bank/part1_python_math.ts";
import { CLASSICAL_AND_DL_NOTES } from "./notes-bank/part2_classical_dl.ts";
import { FRAMEWORKS_AND_LLM_NOTES } from "./notes-bank/part3_frameworks_llm.ts";
import { AGENTIC_AND_CV_SPEECH_TS_RECSYS_NOTES } from "./notes-bank/part4_agents_cv.ts";
import { MLOPS_HEP_INTERVIEW_NOTES } from "./notes-bank/part5_mlops_hep_interview.ts";

const ALL_NOTES: NoteBlueprint[] = [
  ...PYTHON_AND_MATH_NOTES,
  ...CLASSICAL_AND_DL_NOTES,
  ...FRAMEWORKS_AND_LLM_NOTES,
  ...AGENTIC_AND_CV_SPEECH_TS_RECSYS_NOTES,
  ...MLOPS_HEP_INTERVIEW_NOTES,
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

function renderNoteMdx(n: NoteBlueprint): string {
  const questions = buildFiveQuestions(n);
  const today = new Date().toISOString().slice(0, 10);
  const codeBlock = n.code.replace(/`/g, "\\`");

  const fmLines = [
    "---",
    `title: ${escYaml(n.title)}`,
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
## Concept & Intuition

<TheoryBlock title="${n.title.replace(/"/g, "'")}" layer="deep">
${sanitizeMdxProse(n.intuition)}

${sanitizeMdxProse(n.why_it_matters)}
</TheoryBlock>

## Mathematical Formulation

<DefinitionBox title="Key Relationship & Invariants" variant="theorem">
${sanitizeMdxProse(n.mathExplain)}

$$
${n.mathLatex}
$$
</DefinitionBox>

## Runnable Code Example

<CodeTerminal language="python" title="${n.slug}.py">
{\`${codeBlock}\`}
</CodeTerminal>

## Common Mistakes

- ${sanitizeMdxProse(n.mistakes[0])}
- ${sanitizeMdxProse(n.mistakes[1])}
- ${sanitizeMdxProse(n.mistakes[2])}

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
