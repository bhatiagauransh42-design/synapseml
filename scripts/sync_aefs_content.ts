import fs from "node:fs";
import path from "node:path";

interface RawItem {
  id: string;
  url: string;
  title: string;
  source: string;
  license: string;
}

interface QuizQuestion {
  id: string;
  type: "mcq";
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AefsStudyMaterial {
  id: string;
  title: string;
  sourcePath: string;
  markdown: string;
  codeExamples: Array<{ filename: string; language: string; code: string }>;
  questions: QuizQuestion[];
}

const ROOT = process.cwd();
const RAW_FILE = path.join(ROOT, "scripts", "raw", "ai_engineering_scratch.json");
const REPO_CACHE = path.join(ROOT, "scripts", ".cache", "aefs-repo");
const OUT_DIR = path.join(ROOT, "content", "aefs");
const PREFIX = "https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/";

function main() {
  if (!fs.existsSync(RAW_FILE) || !fs.existsSync(REPO_CACHE)) {
    console.error("Missing raw ai_engineering_scratch.json or scripts/.cache/aefs-repo");
    process.exit(1);
  }

  const rawItems = JSON.parse(fs.readFileSync(RAW_FILE, "utf8")) as RawItem[];
  fs.mkdirSync(OUT_DIR, { recursive: true });

  let synced = 0;
  let withQuizzes = 0;
  let withCode = 0;

  for (const item of rawItems) {
    if (!item.url.startsWith(PREFIX)) continue;
    const relPath = item.url.slice(PREFIX.length);
    const absMd = path.join(REPO_CACHE, ...relPath.split("/"));
    if (!fs.existsSync(absMd)) continue;

    const markdown = fs.readFileSync(absMd, "utf8");
    const lessonDir = relPath.endsWith("/docs/en.md")
      ? path.dirname(path.dirname(absMd))
      : path.dirname(absMd);

    // Collect sibling quiz.json if present
    const questions: QuizQuestion[] = [];
    const quizPath = path.join(lessonDir, "quiz.json");
    if (fs.existsSync(quizPath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(quizPath, "utf8")) as {
          questions?: Array<{
            question?: string;
            options?: string[];
            correct?: number;
            explanation?: string;
          }>;
        };
        (parsed.questions ?? []).forEach((q, idx) => {
          if (q.question && Array.isArray(q.options) && q.options.length >= 2) {
            questions.push({
              id: `${item.id}-q${idx + 1}`,
              type: "mcq",
              prompt: q.question,
              options: q.options,
              correctIndex: Number(q.correct ?? 0),
              explanation: q.explanation ?? "",
            });
          }
        });
      } catch {
        // Ignore malformed quiz JSON
      }
    }
    if (questions.length > 0) withQuizzes++;

    // Collect up to 2 Python/TypeScript code examples from sibling code/ dir
    const codeExamples: Array<{ filename: string; language: string; code: string }> = [];
    const codeDir = path.join(lessonDir, "code");
    if (fs.existsSync(codeDir)) {
      const codeFiles = fs
        .readdirSync(codeDir)
        .filter((f) => /\.(py|ts|js)$/i.test(f))
        .slice(0, 2);
      for (const cf of codeFiles) {
        const codeText = fs.readFileSync(path.join(codeDir, cf), "utf8").slice(0, 6000);
        codeExamples.push({
          filename: cf,
          language: cf.endsWith(".py") ? "python" : "typescript",
          code: codeText,
        });
      }
    }
    if (codeExamples.length > 0) withCode++;

    const payload: AefsStudyMaterial = {
      id: item.id.replace(/[^a-zA-Z0-9._-]+/g, "-"),
      title: item.title,
      sourcePath: relPath,
      markdown,
      codeExamples,
      questions,
    };

    fs.writeFileSync(path.join(OUT_DIR, `${payload.id}.json`), JSON.stringify(payload), "utf8");
    synced++;
  }

  console.log(
    `[sync_aefs_content] Synced ${synced} full study materials into content/aefs/*.json (${withQuizzes} with quizzes, ${withCode} with code examples).`
  );
}

main();
