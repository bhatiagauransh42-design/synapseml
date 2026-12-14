"""Fetch structured Competitive Programming algorithms & C++ codebooks from user-specified GitHub repos."""
import json
import os
import time
import urllib.request
from pathlib import Path

REPOS = [
    ("jeffrey-xiao/competitive-programming", "Competitive Programmer's Codebook (C++, Java, Pseudocode)"),
    ("ADJA/algos", "ADJA – Competitive Programming Algorithms"),
    ("ShahjalalShohag/code-library", "ShahjalalShohag – Competitive Programming Code Library"),
    ("ncduy0303/Competitive-Programming", "NC Duy – Competitive Programming"),
    ("ippeb/ACM-ICPC", "ACM-ICPC – Standard Algorithms Handbook"),
    ("ar-pavel/CP-CheatSheet", "Competitive Programming Cheat Sheet"),
    ("reidenong/CompetitiveProgramming", "Competitive Programming – Algorithms & Data Structures"),
    ("rakibulhossain/competetive-programming-library", "Competitive Programming Library"),
    ("ks-iitjmu/MyCSES", "CSES Solutions – C++"),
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
            return json.loads(raw)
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

def main() -> None:
    results = []
    for slug, display_name in REPOS:
        meta = gh_get(f"https://api.github.com/repos/{slug}")
        if not isinstance(meta, dict) or meta.get("message") == "Not Found":
            print(f"[skip] {slug}: not found or unreachable")
            continue
        spdx = (meta.get("license") or {}).get("spdx_id") or "NONE"
        permissive = spdx in PERMISSIVE_LICENSES
        branch = meta.get("default_branch") or "main"
        stars = meta.get("stargazers_count", 0)
        desc = meta.get("description") or ""

        tree_resp = gh_get(f"https://api.github.com/repos/{slug}/git/trees/{branch}?recursive=1")
        paths: list[str] = []
        if isinstance(tree_resp, dict):
            for node in tree_resp.get("tree", []):
                if node.get("type") == "blob":
                    p = str(node.get("path", ""))
                    if p.endswith((".cpp", ".cc", ".h", ".hpp", ".py", ".md")) and not p.startswith("."):
                        paths.append(p)

        cpp_files = [p for p in paths if p.endswith((".cpp", ".cc", ".h", ".hpp"))]
        py_files = [p for p in paths if p.endswith(".py")]
        md_files = [p for p in paths if p.endswith(".md")]

        # Prioritize canonical CP topics (segment tree, fenwick, dsu, dijkstra, dp, fft, kmp, flow)
        priority_kw = ("segment", "fenwick", "bit", "dsu", "union", "dijkstra", "dp", "kmp", "fft", "flow", "trie", "lca", "segtree")
        cpp_sorted = sorted(cpp_files, key=lambda p: (0 if any(k in p.lower() for k in priority_kw) else 1, len(p)))

        items = []
        if permissive:
            for p in (cpp_sorted[:8] + py_files[:3]):
                raw_url = f"https://raw.githubusercontent.com/{slug}/{branch}/{urllib.request.quote(p)}"
                content = raw_get(raw_url)
                if not content:
                    continue
                stem = Path(p).stem.replace("_", " ").replace("-", " ").title()
                items.append({
                    "path": p,
                    "title": stem,
                    "lang": "python" if p.endswith(".py") else "cpp",
                    "summary": f"Competitive programming implementation `{p}` from {display_name}.",
                    "code": content[:1400],
                })
                time.sleep(0.12)
        else:
            for p in (cpp_sorted[:10] + md_files[:4]):
                stem = Path(p).stem.replace("_", " ").replace("-", " ").title()
                items.append({
                    "path": p,
                    "title": stem,
                    "lang": "cpp",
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
        print(f"[cp:repo] {slug} | license={spdx} | permissive={permissive} | files={len(paths)} | extracted={len(items)}")
        time.sleep(0.25)

    out_path = Path("data/schools/cp-repos.json")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(results, indent=2), encoding="utf-8")
    print(f"[cp:done] Wrote {len(results)} repos to {out_path}")

if __name__ == "__main__":
    main()
