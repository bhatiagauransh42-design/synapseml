import fs from "node:fs";
import path from "node:path";

/** Load key=value pairs from .env without logging secrets or mutating git. */
export function loadEnvFile(rootDir = process.cwd()): Record<string, string> {
  const result: Record<string, string> = {};
  for (const name of [".env", ".env.local"]) {
    const p = path.join(rootDir, name);
    if (!fs.existsSync(p)) continue;
    const raw = fs.readFileSync(p, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (val && !(key in process.env)) {
        process.env[key] = val;
      }
      result[key] = val;
    }
  }
  return result;
}
