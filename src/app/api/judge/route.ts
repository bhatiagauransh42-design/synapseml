import fs from "node:fs";
import path from "node:path";
import { CourseQuestionsFileSchema } from "@/lib/courses/schema";
import { runLocalCode } from "@/lib/courses/local-runner";
import type { JudgeVerdict, PerTestResult } from "@/lib/courses/submission-store";

function compareOutputs(actual: string, expected: string, floatTol?: number): boolean {
  const aTrim = actual.trim().replace(/\r\n/g, "\n");
  const eTrim = expected.trim().replace(/\r\n/g, "\n");
  if (aTrim === eTrim) return true;
  if (floatTol !== undefined) {
    const aTokens = aTrim.split(/\s+/);
    const eTokens = eTrim.split(/\s+/);
    if (aTokens.length !== eTokens.length) return false;
    return aTokens.every((at, idx) => {
      const av = Number(at);
      const ev = Number(eTokens[idx]);
      if (Number.isFinite(av) && Number.isFinite(ev)) {
        return Math.abs(av - ev) <= floatTol;
      }
      return at === eTokens[idx];
    });
  }
  return false;
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production" || process.env.ENABLE_LOCAL_RUNNER !== "true") {
    return Response.json(
      { error: "Server judge is disabled unless ENABLE_LOCAL_RUNNER=true in development." },
      { status: 403 }
    );
  }

  const body = (await request.json()) as {
    course: string;
    module: string;
    lessonSlug: string;
    questionId: string;
    language: "python" | "cpp" | "javascript";
    code: string;
  };

  const qPath = path.join(
    process.cwd(),
    "content",
    "courses",
    body.course,
    body.module,
    body.lessonSlug,
    "questions.json"
  );
  if (!fs.existsSync(qPath)) {
    return Response.json({ error: "Question file not found" }, { status: 404 });
  }

  const qFile = CourseQuestionsFileSchema.parse(JSON.parse(fs.readFileSync(qPath, "utf8")));
  const question = qFile.practice.find((q) => q.id === body.questionId);
  if (!question) {
    return Response.json({ error: "Question not found" }, { status: 404 });
  }

  const allTests = [...question.visibleTests, ...question.hiddenTests];
  const results: PerTestResult[] = [];
  let overallVerdict: JudgeVerdict = "AC";
  let totalMs = 0;

  for (const tc of allTests) {
    const exec = await runLocalCode({
      language: body.language,
      code: body.code,
      stdin: tc.input,
    });
    totalMs += exec.runtimeMs;

    let verdict: JudgeVerdict = "AC";
    if (exec.verdict === "CE") verdict = "CE";
    else if (exec.verdict === "TLE") verdict = "TLE";
    else if (exec.verdict === "RE") verdict = "RE";
    else {
      const tol = tc.floatTolerance ?? question.floatTolerance;
      if (!compareOutputs(exec.stdout, tc.expectedOutput, tol)) {
        verdict = "WA";
      }
    }

    if (verdict !== "AC" && overallVerdict === "AC") {
      overallVerdict = verdict;
    }

    results.push({
      testId: tc.id,
      label: tc.hidden ? "Hidden Test" : tc.label,
      hidden: tc.hidden,
      verdict,
      runtimeMs: exec.runtimeMs,
      actualOutput: tc.hidden ? undefined : exec.stdout.trim(),
      expectedOutput: tc.hidden ? undefined : tc.expectedOutput.trim(),
      error: exec.stderr ? exec.stderr.slice(0, 400) : undefined,
    });

    if (verdict === "CE") break;
  }

  return Response.json({
    verdict: overallVerdict,
    runtimeMs: totalMs,
    results,
  });
}
