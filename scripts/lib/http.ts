import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const CACHE_DIR = path.resolve(process.cwd(), "scripts", ".cache");
const ROBOTS_CACHE = new Map<string, string[]>();
const LAST_DOMAIN_REQ = new Map<string, number>();

const DOMAIN_DELAY_MS: Record<string, number> = {
  "export.arxiv.org": 3100,
  "oaipmh.arxiv.org": 3100,
  "api.github.com": 1000,
  "api.semanticscholar.org": 1200,
  "api.openalex.org": 500,
  "huggingface.co": 600,
  "www.kaggle.com": 1000,
  "www.googleapis.com": 500,
};

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function getContactEmail(): string {
  return process.env.KB_CONTACT_EMAIL || "curriculum@synapseml.local";
}

async function waitRateLimit(domain: string): Promise<void> {
  const minDelay = DOMAIN_DELAY_MS[domain] ?? 900;
  const prev = LAST_DOMAIN_REQ.get(domain) ?? 0;
  const elapsed = Date.now() - prev;
  if (elapsed < minDelay) {
    await sleep(minDelay - elapsed);
  }
  LAST_DOMAIN_REQ.set(domain, Date.now());
}

/** Check simple Disallow rules in domain's robots.txt (conservative & cached). */
export async function checkRobotsAllowed(url: string): Promise<boolean> {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  const domain = u.hostname.toLowerCase();
  if (!ROBOTS_CACHE.has(domain)) {
    await waitRateLimit(domain);
    const disallows: string[] = [];
    try {
      const resp = await fetch(`${u.protocol}//${u.host}/robots.txt`, {
        headers: { "User-Agent": `SynapseML-KB/1.0 (+mailto:${getContactEmail()})` },
        signal: AbortSignal.timeout(7000),
      });
      if (resp.ok) {
        const text = await resp.text();
        let activeStar = false;
        for (const rawLine of text.split(/\r?\n/)) {
          const line = rawLine.split("#")[0].trim();
          if (!line) continue;
          const lower = line.toLowerCase();
          if (lower.startsWith("user-agent:")) {
            const agent = line.slice(11).trim();
            activeStar = agent === "*";
          } else if (activeStar && lower.startsWith("disallow:")) {
            const rule = line.slice(9).trim();
            if (rule) disallows.push(rule);
          }
        }
      }
    } catch {
      // Allow on timeout/missing robots.txt
    }
    ROBOTS_CACHE.set(domain, disallows);
  }
  const rules = ROBOTS_CACHE.get(domain) ?? [];
  const reqPath = u.pathname + u.search;
  for (const rule of rules) {
    if (rule === "/" || reqPath.startsWith(rule)) {
      return false;
    }
  }
  return true;
}

export interface PoliteFetchOptions {
  headers?: Record<string, string>;
  cacheTtlMs?: number;
  respectRobots?: boolean;
  retries?: number;
}

export async function politeFetchText(
  url: string,
  opts: PoliteFetchOptions = {}
): Promise<{ status: number; text: string | null; fromCache: boolean; blockedByRobots?: boolean }> {
  const ttl = opts.cacheTtlMs ?? 12 * 60 * 60 * 1000;
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const key = crypto.createHash("sha256").update(url).digest("hex");
  const cachePath = path.join(CACHE_DIR, `${key}.json`);

  if (fs.existsSync(cachePath)) {
    try {
      const cached = JSON.parse(fs.readFileSync(cachePath, "utf8")) as {
        ts: number;
        status: number;
        text: string;
      };
      if (Date.now() - cached.ts < ttl && cached.status >= 200 && cached.status < 300) {
        return { status: cached.status, text: cached.text, fromCache: true };
      }
    } catch {
      // Ignore corrupt cache
    }
  }

  if (opts.respectRobots !== false) {
    const allowed = await checkRobotsAllowed(url);
    if (!allowed) {
      return { status: 451, text: null, fromCache: false, blockedByRobots: true };
    }
  }

  const retries = opts.retries ?? 3;
  const domain = new URL(url).hostname.toLowerCase();

  for (let attempt = 0; attempt < retries; attempt++) {
    await waitRateLimit(domain);
    try {
      const resp = await fetch(url, {
        headers: {
          "User-Agent": `SynapseML-KB/1.0 (+mailto:${getContactEmail()})`,
          ...(opts.headers ?? {}),
        },
        signal: AbortSignal.timeout(15000),
      });

      if (resp.status === 429 || resp.status >= 500) {
        if (attempt < retries - 1) {
          const retryAfter = resp.headers.get("retry-after");
          const delayMs =
            retryAfter && /^\d+$/.test(retryAfter)
              ? Math.min(Number(retryAfter) * 1000, 15000)
              : 1500 * Math.pow(2, attempt);
          await sleep(delayMs);
          continue;
        }
      }

      const text = resp.ok ? await resp.text() : null;
      if (resp.ok && text !== null) {
        fs.writeFileSync(
          cachePath,
          JSON.stringify({ ts: Date.now(), status: resp.status, text }),
          "utf8"
        );
      }
      return { status: resp.status, text, fromCache: false };
    } catch {
      if (attempt < retries - 1) {
        await sleep(1500 * Math.pow(2, attempt));
        continue;
      }
      return { status: 0, text: null, fromCache: false };
    }
  }

  return { status: 0, text: null, fromCache: false };
}
