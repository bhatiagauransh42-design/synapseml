import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const API_DIR = path.join(ROOT, "src", "app", "api");
const API_STASH = path.join(ROOT, ".cf-api-stash");
const OUT_DIR = path.join(ROOT, "out");
const CF_ROOT = path.join(ROOT, ".cloudflare");
const CF_V1 = path.join(CF_ROOT, "output", "v1");
const CF_WORKER = path.join(CF_V1, "workers", "default");
const CF_ASSETS = path.join(CF_WORKER, "assets");

let stashed = false;
try {
  // Dev-only local runner APIs return 403 in production and are incompatible with `output: "export"`.
  if (fs.existsSync(API_DIR)) {
    if (fs.existsSync(API_STASH)) fs.rmSync(API_STASH, { recursive: true, force: true });
    try {
      fs.renameSync(API_DIR, API_STASH);
    } catch {
      fs.cpSync(API_DIR, API_STASH, { recursive: true });
      fs.rmSync(API_DIR, { recursive: true, force: true });
    }
    stashed = true;
    console.log("[build-cf] Temporarily stashed dev-only src/app/api for static export");
  }

  for (const dir of [path.join(ROOT, ".next"), OUT_DIR, CF_ROOT]) {
    if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  }

  const res = spawnSync("npx next build", {
    cwd: ROOT,
    stdio: "inherit",
    shell: true,
    env: { ...process.env, CLOUDFLARE_EXPORT: "1" },
  });
  if (res.status !== 0) {
    process.exitCode = res.status || 1;
    throw new Error(`next build exited with code ${res.status}`);
  }

  fs.mkdirSync(CF_WORKER, { recursive: true });
  fs.writeFileSync(
    path.join(CF_V1, "config.json"),
    JSON.stringify({ buildContext: { isPreview: false } }, null, 2),
    "utf8"
  );
  fs.writeFileSync(
    path.join(CF_WORKER, "worker.config.json"),
    JSON.stringify(
      {
        name: "synapseml",
        compatibilityDate: "2026-12-01",
        assets: {
          htmlHandling: "auto-trailing-slash",
          notFoundHandling: "404-page",
        },
      },
      null,
      2
    ),
    "utf8"
  );
  fs.renameSync(OUT_DIR, CF_ASSETS);
  console.log("[build-cf] Packaged Cloudflare v1 Build Output at .cloudflare/output/v1/");
} finally {
  if (stashed && fs.existsSync(API_STASH)) {
    fs.renameSync(API_STASH, API_DIR);
    console.log("[build-cf] Restored src/app/api");
  }
}
