import { runLocalCode } from "@/lib/courses/local-runner";

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production" || process.env.ENABLE_LOCAL_RUNNER !== "true") {
    return Response.json(
      { error: "Local code runner is disabled. Set ENABLE_LOCAL_RUNNER=true in .env.local (dev only)." },
      { status: 403 }
    );
  }
  const body = (await request.json()) as {
    language?: "python" | "cpp" | "javascript";
    code?: string;
    stdin?: string;
  };
  if (!body.code || !body.language) {
    return Response.json({ error: "Missing language or code" }, { status: 400 });
  }
  const result = await runLocalCode({
    language: body.language,
    code: body.code,
    stdin: body.stdin,
  });
  return Response.json(result);
}
