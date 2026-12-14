"""Master Ingestion, Licensing, Classification, Deduplication & Validation Pipeline.
Processes all 14 user-provided GitHub repositories (9 CP + 5 Quant) into:
- /research/* persistent tracking & audit artifacts
- /data/tracks/cp-track.json & /data/tracks/quant-track.json (18-part educational format)
"""
import ast
import hashlib
import json
import os
import re
import subprocess
import tempfile
import time
import urllib.parse
import urllib.request
from pathlib import Path

CP_REPOS = [
    ("jeffrey-xiao/competitive-programming", "Competitive Programmer's Codebook (C++, Java, Pseudocode)"),
    ("ADJA/algos", "ADJA - Competitive Programming Algorithms"),
    ("ShahjalalShohag/code-library", "ShahjalalShohag - Competitive Programming Code Library"),
    ("ncduy0303/Competitive-Programming", "NC Duy - Competitive Programming"),
    ("ippeb/ACM-ICPC", "ACM-ICPC - Standard Algorithms Handbook"),
    ("ar-pavel/CP-CheatSheet", "Competitive Programming Cheat Sheet"),
    ("reidenong/CompetitiveProgramming", "Competitive Programming - Algorithms & Data Structures"),
    ("rakibulhossain/competetive-programming-library", "Competitive Programming Library"),
    ("ks-iitjmu/MyCSES", "CSES Solutions - C++"),
]

QUANT_REPOS = [
    ("zcoderz/quant-finance-practice-and-theory", "Quantitative Finance - Mathematical Foundations to Trading Desk Reality"),
    ("olekssy/quant-finance", "Quant Finance"),
    ("bualpha/quant-library", "Quant Library"),
    ("tingwei-chuang/quant-finance-foundations", "Quant Finance Foundations"),
    ("notaconduit/Quant-Finance-Notebooks", "Quant Finance Notebooks"),
]

CP_MODULES = [
    ("01-cpp-foundations", "01. C++ Foundations"),
    ("02-stl-complexity", "02. STL and Computational Complexity"),
    ("03-math-cp", "03. Mathematics for Competitive Programming"),
    ("04-arrays-strings-hashing", "04. Arrays, Strings and Hashing"),
    ("05-two-pointers-sliding-window", "05. Two Pointers and Sliding Window"),
    ("06-binary-search-sorting", "06. Binary Search and Sorting"),
    ("07-recursion-backtracking", "07. Recursion and Backtracking"),
    ("08-greedy", "08. Greedy Algorithms"),
    ("09-divide-conquer", "09. Divide and Conquer"),
    ("10-dynamic-programming", "10. Dynamic Programming"),
    ("11-graph-theory", "11. Graph Theory"),
    ("12-trees-binary-lifting", "12. Trees and Binary Lifting"),
    ("13-number-theory", "13. Number Theory"),
    ("14-combinatorics", "14. Combinatorics"),
    ("15-advanced-ds", "15. Advanced Data Structures"),
    ("16-segtree-fenwick", "16. Segment Trees and Fenwick Trees"),
    ("17-string-algorithms", "17. String Algorithms"),
    ("18-computational-geometry", "18. Computational Geometry"),
    ("19-network-flow", "19. Network Flow and Matching"),
    ("20-advanced-cp", "20. Advanced Competitive Programming"),
]

QUANT_MODULES = [
    ("01-math-foundations", "01. Mathematical Foundations"),
    ("02-linear-algebra", "02. Linear Algebra"),
    ("03-calculus", "03. Calculus"),
    ("04-probability", "04. Probability Theory"),
    ("05-statistics", "05. Statistics"),
    ("06-numerical-methods", "06. Numerical Methods"),
    ("07-optimization", "07. Optimization"),
    ("08-python-quant", "08. Python for Quantitative Research"),
    ("09-cpp-quant", "09. C++ for Quantitative Development"),
    ("10-financial-markets", "10. Financial Markets"),
    ("11-financial-math", "11. Financial Mathematics"),
    ("12-derivatives-options", "12. Derivatives and Options"),
    ("13-stochastic-processes", "13. Stochastic Processes"),
    ("14-stochastic-calculus", "14. Stochastic Calculus"),
    ("15-time-series", "15. Time Series Analysis"),
    ("16-stat-arb", "16. Statistical Arbitrage"),
    ("17-portfolio-optimization", "17. Portfolio Optimization"),
    ("18-quant-research", "18. Quantitative Research"),
    ("19-market-microstructure", "19. Market Microstructure"),
    ("20-algo-hft", "20. Algorithmic Trading and HFT"),
    ("21-low-latency", "21. Low-Latency Systems Engineering"),
    ("22-advanced-quant", "22. Advanced Quantitative Research"),
]

CACHE_ROOT = Path("research/cache")
RESEARCH_ROOT = Path("research")
TRACKS_ROOT = Path("data/tracks")


def load_token() -> str:
    tok = os.environ.get("GITHUB_TOKEN", "").strip()
    if tok:
        return tok
    env_p = Path(".env")
    if env_p.exists():
        for ln in env_p.read_text(encoding="utf-8", errors="ignore").splitlines():
            if ln.startswith("GITHUB_TOKEN="):
                return ln.split("=", 1)[1].strip().strip('"').strip("'")
    return ""


TOKEN = load_token()


def http_get(url: str, is_json: bool = True):
    headers = {"User-Agent": "SynapseML-Curriculum-Pipeline/1.0"}
    if is_json:
        headers["Accept"] = "application/vnd.github+json"
    if TOKEN and "github" in url:
        headers["Authorization"] = f"Bearer {TOKEN}"
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            txt = resp.read().decode("utf-8", errors="replace")
            return json.loads(txt) if is_json else txt
    except Exception as exc:
        return {"__error__": str(exc)} if is_json else None


def classify_license(spdx: str, license_text: str) -> tuple[str, bool, str]:
    s = (spdx or "").upper()
    lt = (license_text or "").lower()
    if s == "MIT" or "mit license" in lt or "permission is hereby granted, free of charge" in lt:
        return "A", True, "A: MIT-licensed"
    if s in {"APACHE-2.0", "BSD-2-CLAUSE", "BSD-3-CLAUSE", "ISC", "UNLICENSE", "CC0-1.0"}:
        return "B", True, f"B: Permissive ({spdx})"
    if s in {"CC-BY-4.0", "CC-BY-SA-4.0"}:
        return "C", True, f"C: Attribution-required ({spdx})"
    if "all rights reserved" in lt or s in {"GPL-3.0", "AGPL-3.0"}:
        return "D", False, f"D: Restricted/Copyleft ({spdx})"
    return "E", False, f"E: Unknown ({spdx or 'NONE'})"


def classify_cp_module(path_str: str, content: str) -> str:
    s = (path_str + " " + content[:400]).lower()
    if re.search(r"segment|segtree|fenwick|bit\b|lazy|sparse_table|rmq", s): return "16-segtree-fenwick"
    if re.search(r"flow|dinic|edmonds|kuhn|bipartite|matching|hungarian|min_cost", s): return "19-network-flow"
    if re.search(r"geometry|convex_hull|point|polygon|line|circle|sweep", s): return "18-computational-geometry"
    if re.search(r"kmp|z_algo|aho|corasick|suffix|trie|manacher|rabin|palindrome|hash_str", s): return "17-string-algorithms"
    if re.search(r"lca|binary_lifting|centroid|hld|heavy_light|euler_tour|tree", s): return "12-trees-binary-lifting"
    if re.search(r"dsu|union_find|treap|splay|ordered_set|pbds|sqrt|mo_algo", s): return "15-advanced-ds"
    if re.search(r"prime|sieve|gcd|extgcd|modinv|crt|totient|miller|pollard|ntt|fft|number", s): return "13-number-theory"
    if re.search(r"comb|ncr|catalan|stirling|inclusion|pigeonhole|perm", s): return "14-combinatorics"
    if re.search(r"dijkstra|bellman|floyd|bfs|dfs|topo|scc|tarjan|kosaraju|kruskal|prim|mst|bridge|articulation|graph", s): return "11-graph-theory"
    if re.search(r"\bdp\b|knapsack|lis\b|lcs\b|bitmask|digit_dp|dynamic_prog|coin|grid_paths", s): return "10-dynamic-programming"
    if re.search(r"divide|conquer|merge_sort|inversion", s): return "09-divide-conquer"
    if re.search(r"greedy|interval|scheduling|huffman", s): return "08-greedy"
    if re.search(r"backtrack|n_queen|subset|recursion", s): return "07-recursion-backtracking"
    if re.search(r"binary_search|ternary|bisect|lower_bound|sort", s): return "06-binary-search-sorting"
    if re.search(r"two_pointer|sliding|window", s): return "05-two-pointers-sliding-window"
    if re.search(r"prefix|array|string|hash|subarray", s): return "04-arrays-strings-hashing"
    if re.search(r"stl|vector|map|set|priority_queue|complexity|big_o", s): return "02-stl-complexity"
    if re.search(r"fast_io|template|setup|intro|weird|missing", s): return "01-cpp-foundations"
    if re.search(r"game|nim|grundy|matrix_exp|gauss|simplex", s): return "20-advanced-cp"
    return "03-math-cp"


def classify_quant_module(path_str: str, content: str) -> str:
    s = (path_str + " " + content[:500]).lower()
    if re.search(r"ito|feynman|girsanov|sde|stochastic_calc|brownian|wiener", s): return "14-stochastic-calculus"
    if re.search(r"black.?scholes|binomial_tree|greek|delta|gamma|vega|theta|implied_vol|option|barrier|american", s): return "12-derivatives-options"
    if re.search(r"markov|poisson|martingale|levy|jump|stochastic_proc", s): return "13-stochastic-processes"
    if re.search(r"markowitz|efficient_frontier|sharpe|capm|kelly|black_litterman|portfolio|var\b|cvar", s): return "17-portfolio-optimization"
    if re.search(r"pairs|cointegrat|mean_rever|stat_arb|ou_process|ornstein", s): return "16-stat-arb"
    if re.search(r"arima|garch|autocorr|stationar|kalman|time_series|volatility", s): return "15-time-series"
    if re.search(r"order_book|lob|microstructure|bid_ask|kyle|glosten|market_making", s): return "19-market-microstructure"
    if re.search(r"twap|vwap|execution|almgren|hft|backtest|walk_forward|alpha", s): return "20-algo-hft"
    if re.search(r"low_latency|lock_free|cache|kernel|ring_buffer", s): return "21-low-latency"
    if re.search(r"\.cpp$|\.hpp$|c\+\+", s): return "09-cpp-quant"
    if re.search(r"monte_carlo|finite_diff|crank|root|newton|bisection|fft|quadrature", s): return "06-numerical-methods"
    if re.search(r"convex|simplex|gradient|lagrang|optim", s): return "07-optimization"
    if re.search(r"eigen|svd|cholesky|pca|matrix|linear_algebra", s): return "02-linear-algebra"
    if re.search(r"bayes|normal|gaussian|expectation|variance|distribution|prob", s): return "04-probability"
    if re.search(r"regression|mle|hypothesis|bootstrap|stat", s): return "05-statistics"
    if re.search(r"yield|bond|duration|convexity|discount|swap|interest_rate|tvm", s): return "11-financial-math"
    if re.search(r"market|equity|fx|fixed_income|exchange", s): return "10-financial-markets"
    if re.search(r"pandas|numpy|scipy|matplotlib|python", s): return "08-python-quant"
    if re.search(r"factor|regime|ml_alpha", s): return "18-quant-research"
    return "01-math-foundations"


def validate_cpp(code: str) -> tuple[str, str]:
    if "int main" not in code and "#include" not in code:
        return "SKIPPED", "Algorithm snippet/header without standalone main()"
    with tempfile.NamedTemporaryFile("w", suffix=".cpp", delete=False, encoding="utf-8") as tf:
        tf.write(code)
        tmp = tf.name
    try:
        res = subprocess.run(
            ["g++", "-std=c++17", "-fsyntax-only", tmp],
            capture_output=True,
            text=True,
            timeout=10,
        )
        if res.returncode == 0:
            return "PASS", "g++ -std=c++17 syntax check passed"
        return "FAIL", (res.stderr or "compile error").strip().splitlines()[0][:180]
    except Exception as exc:
        return "SKIPPED", str(exc)
    finally:
        try:
            os.remove(tmp)
        except OSError:
            pass


def validate_python(code: str) -> tuple[str, str]:
    try:
        ast.parse(code)
        return "PASS", "Python AST syntax check passed"
    except SyntaxError as exc:
        return "FAIL", f"SyntaxError: {exc.msg} (line {exc.lineno})"


def extract_notebook(raw_json: str) -> tuple[str, str]:
    try:
        nb = json.loads(raw_json)
        md_blocks, code_blocks = [], []
        for cell in nb.get("cells", []):
            src = "".join(cell.get("source", []))
            if cell.get("cell_type") == "markdown" and src.strip():
                md_blocks.append(src.strip())
            elif cell.get("cell_type") == "code" and src.strip():
                code_blocks.append(src.strip())
        return "\n\n".join(md_blocks[:4])[:1400], "\n\n".join(code_blocks[:3])[:2200]
    except Exception:
        return "", ""


def main() -> None:
    RESEARCH_ROOT.mkdir(parents=True, exist_ok=True)
    CACHE_ROOT.mkdir(parents=True, exist_ok=True)
    TRACKS_ROOT.mkdir(parents=True, exist_ok=True)

    all_specs = [("cp", slug, name) for slug, name in CP_REPOS] + [("quant", slug, name) for slug, name in QUANT_REPOS]
    source_registry = []
    manifest_entries = []
    validation_rows = []
    licensing_lines = [
        "# Repository Licensing Verification Report",
        "",
        "Classifications: **A** MIT · **B** Other Permissive (Apache-2.0/BSD/ISC) · **C** Attribution-required · **D** Restricted/Copyleft · **E** Unknown.",
        "",
        "| Track | Repository | SPDX | License Class | Permissive | Copyright / Third-Party Notes |",
        "|---|---|---|---|---|---|",
    ]

    extracted_items = []

    for track, slug, display_name in all_specs:
        cache_dir = CACHE_ROOT / slug.replace("/", "__")
        cache_dir.mkdir(parents=True, exist_ok=True)
        meta_cache = cache_dir / "_meta.json"
        if meta_cache.exists():
            meta = json.loads(meta_cache.read_text(encoding="utf-8"))
        else:
            meta = http_get(f"https://api.github.com/repos/{slug}", is_json=True)
            if isinstance(meta, dict) and "__error__" not in meta:
                meta_cache.write_text(json.dumps(meta, indent=2), encoding="utf-8")

        if not isinstance(meta, dict) or "__error__" in meta or meta.get("message") == "Not Found":
            source_registry.append({"track": track, "repo": slug, "name": display_name, "status": "unreachable"})
            continue

        branch = meta.get("default_branch") or "main"
        spdx = (meta.get("license") or {}).get("spdx_id") or "NONE"

        # Fetch LICENSE file explicitly
        lic_cache = cache_dir / "_LICENSE.txt"
        if lic_cache.exists():
            lic_text = lic_cache.read_text(encoding="utf-8", errors="ignore")
        else:
            lic_text = http_get(f"https://raw.githubusercontent.com/{slug}/{branch}/LICENSE", is_json=False) or ""
            if not lic_text:
                lic_text = http_get(f"https://raw.githubusercontent.com/{slug}/{branch}/LICENSE.md", is_json=False) or ""
            lic_cache.write_text(lic_text, encoding="utf-8")

        lic_class, permissive, lic_note = classify_license(spdx, lic_text)
        copyright_line = next((ln.strip() for ln in lic_text.splitlines() if "copyright" in ln.lower()), "Not stated in LICENSE")

        tree_cache = cache_dir / "_tree.json"
        if tree_cache.exists():
            tree_data = json.loads(tree_cache.read_text(encoding="utf-8"))
        else:
            tree_data = http_get(f"https://api.github.com/repos/{slug}/git/trees/{branch}?recursive=1", is_json=True)
            if isinstance(tree_data, dict) and "tree" in tree_data:
                tree_cache.write_text(json.dumps(tree_data), encoding="utf-8")

        all_blobs = [n.get("path", "") for n in (tree_data.get("tree", []) if isinstance(tree_data, dict) else []) if n.get("type") == "blob"]
        restricted_assets = [p for p in all_blobs if p.lower().endswith((".pdf", ".epub", ".djvu", ".docx"))]
        edu_files = [
            p for p in all_blobs
            if p.lower().endswith((".md", ".cpp", ".cc", ".h", ".hpp", ".py", ".ipynb", ".txt"))
            and not p.startswith(".")
            and not p.lower().startswith("license")
        ]

        note = f"{len(restricted_assets)} PDF/book files skipped" if restricted_assets else "No restricted PDF/ebook blobs detected"
        licensing_lines.append(f"| {track.upper()} | `{slug}` | `{spdx}` | {lic_note} | `{permissive}` | {copyright_line[:70]} ({note}) |")

        source_registry.append({
            "track": track,
            "repo": slug,
            "name": display_name,
            "url": f"https://github.com/{slug}",
            "licenseSpdx": spdx,
            "licenseClass": lic_class,
            "permissive": permissive,
            "copyright": copyright_line,
            "filesDiscovered": len(all_blobs),
            "educationalFiles": len(edu_files),
            "restrictedSkipped": len(restricted_assets),
            "status": "accessed",
        })

        # Select balanced sample up to 18 high-value files per repo for deep extraction
        selected = sorted(
            edu_files,
            key=lambda p: (0 if p.lower().endswith((".cpp", ".py", ".ipynb")) else 1, len(p)),
        )[:18]

        for rel_path in edu_files:
            if rel_path not in selected:
                manifest_entries.append({
                    "track": track,
                    "repo": slug,
                    "path": rel_path,
                    "status": "indexed_unextracted",
                    "reason": "Batch cap reached; recorded in manifest",
                })
                continue

            safe_name = hashlib.sha1(rel_path.encode("utf-8")).hexdigest()[:16] + Path(rel_path).suffix
            f_cache = cache_dir / safe_name
            if f_cache.exists():
                raw_content = f_cache.read_text(encoding="utf-8", errors="ignore")
            else:
                raw_url = f"https://raw.githubusercontent.com/{slug}/{branch}/{urllib.parse.quote(rel_path)}"
                raw_content = http_get(raw_url, is_json=False) or ""
                f_cache.write_text(raw_content, encoding="utf-8")
                time.sleep(0.06)

            if not raw_content.strip():
                manifest_entries.append({"track": track, "repo": slug, "path": rel_path, "status": "skipped_empty"})
                continue

            ext = Path(rel_path).suffix.lower()
            title = Path(rel_path).stem.replace("_", " ").replace("-", " ").title()
            explanation = ""
            code = ""
            lang = "cpp" if ext in {".cpp", ".cc", ".h", ".hpp"} else ("python" if ext in {".py", ".ipynb"} else "markdown")

            if ext == ".ipynb":
                explanation, code = extract_notebook(raw_content)
            elif ext == ".md" or ext == ".txt":
                explanation = re.sub(r"\s+", " ", raw_content)[:1200] if permissive else f"Reference documentation `{rel_path}` in {slug} (non-permissive license; summary only)."
            else:
                code = raw_content[:2600] if permissive else ""
                explanation = f"Source implementation `{rel_path}` from {slug}."

            mod_id = classify_cp_module(rel_path, raw_content) if track == "cp" else classify_quant_module(rel_path, raw_content)

            val_status, val_note = "N/A", "Markdown/non-code"
            if code:
                if lang == "cpp":
                    val_status, val_note = validate_cpp(code)
                elif lang == "python":
                    val_status, val_note = validate_python(code)
                validation_rows.append((track, slug, rel_path, lang, val_status, val_note))

            manifest_entries.append({
                "track": track,
                "repo": slug,
                "path": rel_path,
                "module": mod_id,
                "licenseClass": lic_class,
                "status": "extracted" if permissive else "metadata_only",
                "validation": val_status,
            })

            extracted_items.append({
                "track": track,
                "module": mod_id,
                "slug": re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") or "topic",
                "title": title,
                "repo": slug,
                "repoName": display_name,
                "repoUrl": f"https://github.com/{slug}",
                "path": rel_path,
                "license": spdx,
                "licenseClass": lic_class,
                "permissive": permissive,
                "lang": lang,
                "explanation": explanation,
                "code": code if permissive else None,
                "validationStatus": val_status,
                "validationNote": val_note,
            })

    # Deduplicate by (track, module, normalized title)
    dedup_map = {}
    dup_log = ["# Deduplication Report", "", "| Track | Module | Topic | Contributing Sources | Merged? |", "|---|---|---|---|---|"]
    for item in extracted_items:
        key = (item["track"], item["module"], item["slug"])
        if key not in dedup_map:
            dedup_map[key] = {
                "id": f"{item['track']}:{item['module']}:{item['slug']}",
                "track": item["track"],
                "module": item["module"],
                "slug": item["slug"],
                "title": item["title"],
                "sources": [{
                    "repo": item["repo"],
                    "repoName": item["repoName"],
                    "repoUrl": item["repoUrl"],
                    "path": item["path"],
                    "license": item["license"],
                    "licenseClass": item["licenseClass"],
                }],
                "implementations": [{
                    "repo": item["repo"],
                    "path": item["path"],
                    "lang": item["lang"],
                    "code": item["code"],
                    "validationStatus": item["validationStatus"],
                    "validationNote": item["validationNote"],
                }] if item["code"] else [],
                "explanations": [item["explanation"]] if item["explanation"] else [],
            }
        else:
            existing = dedup_map[key]
            existing["sources"].append({
                "repo": item["repo"],
                "repoName": item["repoName"],
                "repoUrl": item["repoUrl"],
                "path": item["path"],
                "license": item["license"],
                "licenseClass": item["licenseClass"],
            })
            if item["code"]:
                existing["implementations"].append({
                    "repo": item["repo"],
                    "path": item["path"],
                    "lang": item["lang"],
                    "code": item["code"],
                    "validationStatus": item["validationStatus"],
                    "validationNote": item["validationNote"],
                })
            if item["explanation"]:
                existing["explanations"].append(item["explanation"])

    for t in dedup_map.values():
        if len(t["sources"]) > 1:
            srcs = ", ".join(f"`{s['repo']}`" for s in t["sources"])
            dup_log.append(f"| {t['track'].upper()} | `{t['module']}` | {t['title']} | {srcs} | Preserved separately with shared attribution |")

    # Build Track A & Track B structures marking Coverage Gaps honestly
    def build_track(track_id: str, modules_def: list[tuple[str, str]]) -> dict:
        mods_out = []
        for mod_id, mod_title in modules_def:
            topics = [v for v in dedup_map.values() if v["track"] == track_id and v["module"] == mod_id]
            mods_out.append({
                "id": mod_id,
                "title": mod_title,
                "status": "populated" if topics else "gap",
                "topicCount": len(topics),
                "topics": topics,
            })
        return {"track": track_id, "modules": mods_out}

    cp_track = build_track("cp", CP_MODULES)
    quant_track = build_track("quant", QUANT_MODULES)

    (TRACKS_ROOT / "cp-track.json").write_text(json.dumps(cp_track, indent=2), encoding="utf-8")
    (TRACKS_ROOT / "quant-track.json").write_text(json.dumps(quant_track, indent=2), encoding="utf-8")
    (RESEARCH_ROOT / "source_registry.json").write_text(json.dumps(source_registry, indent=2), encoding="utf-8")
    (RESEARCH_ROOT / "extraction_manifest.json").write_text(json.dumps(manifest_entries, indent=2), encoding="utf-8")
    (RESEARCH_ROOT / "licensing_report.md").write_text("\n".join(licensing_lines), encoding="utf-8")
    (RESEARCH_ROOT / "duplicate_report.md").write_text("\n".join(dup_log), encoding="utf-8")
    (RESEARCH_ROOT / "content_mapping.json").write_text(
        json.dumps(
            {
                "cp": {m["id"]: m["topicCount"] for m in cp_track["modules"]},
                "quant": {m["id"]: m["topicCount"] for m in quant_track["modules"]},
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    val_lines = [
        "# Code Validation Report",
        "",
        "| Track | Repo | File | Lang | Verdict | Notes |",
        "|---|---|---|---|---|---|",
    ]
    for tr, rp, fl, lg, vd, nt in validation_rows:
        val_lines.append(f"| {tr.upper()} | `{rp}` | `{fl}` | {lg} | **{vd}** | {nt} |")
    (RESEARCH_ROOT / "validation_report.md").write_text("\n".join(val_lines), encoding="utf-8")

    idx_lines = [
        "# Curriculum Index (Track A: CP · Track B: Quant)",
        "",
        "## Track A: Competitive Programming",
    ]
    for m in cp_track["modules"]:
        idx_lines.append(f"- **{m['title']}**: {m['topicCount']} topics ({m['status']})")
    idx_lines.extend(["", "## Track B: Quantitative Engineering"])
    for m in quant_track["modules"]:
        idx_lines.append(f"- **{m['title']}**: {m['topicCount']} topics ({m['status']})")
    (RESEARCH_ROOT / "curriculum_index.md").write_text("\n".join(idx_lines), encoding="utf-8")

    print(
        f"[master:done] Repos={len(source_registry)} | Manifest={len(manifest_entries)} | "
        f"CP Topics={sum(m['topicCount'] for m in cp_track['modules'])} | "
        f"Quant Topics={sum(m['topicCount'] for m in quant_track['modules'])} | "
        f"Validated={len(validation_rows)}"
    )


if __name__ == "__main__":
    main()
