"""Fetch structured Quant Finance topics, summaries, and permissive code from user-specified GitHub repos."""
import json
import os
import time
import urllib.request
import urllib.error
from pathlib import Path

REPOS = [
    ("zcoderz/quant-finance-practice-and-theory", "Quantitative Finance – Mathematical Foundations to Trading Desk Reality"),
    ("olekssy/quant-finance", "Quant Finance"),
    ("bualpha/quant-library", "Quant Library"),
    ("tingwei-chuang/quant-finance-foundations", "Quant Finance Foundations"),
    ("notaconduit/Quant-Finance-Notebooks", "Quant Finance Notebooks"),
]

PERMISSIVE_LICENSES = {
    "MIT", "Apache-2.0", "BSD-3-Clause", "BSD-2-Clause",
    "CC0-1.0", "CC-BY-4.0", "CC-BY-SA-4.0", "Unlicense", "ISC",
}

def load_token() -> str:
    tok = os.environ.get("GITHUB_TOKEN", "").strip()
    if tok:
        return tok
    env_path = Path(".env")
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8", errors="ignore").splitlines():
            if line.startswith("GITHUB_TOKEN="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return ""

TOKEN = load_token()

def gh_get(url: str) -> dict | list | str | None:
    headers = {
        "User-Agent": "SynapseML-Knowledge-Ingest/1.0",
        "Accept": "application/vnd.github+json",
    }
    if TOKEN:
        headers["Authorization"] = f"Bearer {TOKEN}"
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            if resp.headers.get("Content-Type", "").startswith("application/json") or url.startswith("https://api.github.com"):
                return json.loads(raw)
            return raw
    except Exception as exc:
        print(f"[warn] {url}: {exc}")
        return None

def raw_get(url: str) -> str | None:
    headers = {"User-Agent": "SynapseML-Knowledge-Ingest/1.0"}
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return resp.read().decode("utf-8", errors="replace")
    except Exception:
        return None

def extract_ipynb_preview(raw_json: str) -> tuple[str, str]:
    try:
        nb = json.loads(raw_json)
        md_parts: list[str] = []
        code_parts: list[str] = []
        for cell in nb.get("cells", []):
            src = "".join(cell.get("source", []))
            if cell.get("cell_type") == "markdown" and len(md_parts) < 3:
                clean = " ".join(line.lstrip("# ").strip() for line in src.splitlines() if line.strip())
                if clean:
                    md_parts.append(clean[:260])
            elif cell.get("cell_type") == "code" and len(code_parts) < 2:
                if "import " in src or "def " in src or "np." in src:
                    code_parts.append(src[:900])
        return " | ".join(md_parts)[:420], "\n\n".join(code_parts)[:1100]
    except Exception:
        return "", ""

def main() -> None:
    results = []
    for slug, display_name in REPOS:
        meta = gh_get(f"https://api.github.com/repos/{slug}")
        if not isinstance(meta, dict) or meta.get("message") == "Not Found":
            print(f"[skip] {slug}: not reachable or not found")
            continue
        spdx = (meta.get("license") or {}).get("spdx_id") or "NONE"
        permissive = spdx in PERMISSIVE_LICENSES
        branch = meta.get("default_branch") or "main"
        stars = meta.get("stargazers_count", 0)
        desc = meta.get("description") or ""

        tree_resp = gh_get(f"https://api.github.com/repos/{slug}/git/trees/{branch}?recursive=1")
        paths = []
        if isinstance(tree_resp, dict):
            for node in tree_resp.get("tree", []):
                if node.get("type") == "blob":
                    p = str(node.get("path", ""))
                    if p.endswith((".ipynb", ".md", ".py")) and not p.startswith("."):
                        paths.append(p)

        # Group top notebooks/scripts/chapters
        notebooks = [p for p in paths if p.endswith(".ipynb")][:14]
        modules = [p for p in paths if p.endswith(".py")][:12]
        docs = [p for p in paths if p.endswith(".md")][:10]

        items = []
        if permissive:
            # Extract up to 8 notebook/script study items with runnable code
            for p in (notebooks[:6] + modules[:4]):
                raw_url = f"https://raw.githubusercontent.com/{slug}/{branch}/{urllib.request.quote(p)}"
                content = raw_get(raw_url)
                if not content:
                    continue
                if p.endswith(".ipynb"):
                    summary, code = extract_ipynb_preview(content)
                else:
                    lines = [ln for ln in content.splitlines() if ln.strip()]
                    summary = f"Python quant module `{p}` ({len(lines)} lines) in {display_name}."
                    code = content[:1100]
                if summary or code:
                    items.append({
                        "path": p,
                        "title": Path(p).stem.replace("_", " ").replace("-", " ").title(),
                        "summary": summary or f"Quant study module {p}",
                        "code": code if code else None,
                    })
                time.sleep(0.15)
        else:
            # Non-permissive / unspecified license: original outline cards only (never copy body text)
            for p in (notebooks[:8] + modules[:4] + docs[:4]):
                stem = Path(p).stem.replace("_", " ").replace("-", " ").title()
                items.append({
                    "path": p,
                    "title": stem,
                    "summary": f"Topic index from {display_name} (`{p}`). Stored as metadata + original topic reference (license: {spdx}).",
                    "code": None,
                })

        results.append({
            "repo": slug,
            "name": display_name,
            "url": f"https://github.com/{slug}",
            "license": spdx,
            "permissive": permissive,
            "stars": stars,
            "description": desc,
            "totalFiles": len(paths),
            "items": items,
        })
        print(f"[quant:repo] {slug} | license={spdx} | permissive={permissive} | files={len(paths)} | extracted={len(items)}")
        time.sleep(0.25)

    out_path = Path("data/schools/quant-repos.json")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(results, indent=2), encoding="utf-8")
    print(f"[quant:done] Wrote {len(results)} repos to {out_path}")

if __name__ == "__main__":
    main()
