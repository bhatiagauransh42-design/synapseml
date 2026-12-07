"""Connector 3: GitHub ML repositories & awesome-lists (README summary only if license permits)."""

from __future__ import annotations

import base64
import json
import re

from core.http_client import PoliteHttpClient

TARGET_REPOS = [
    ("numpy/numpy", "python-libraries"),
    ("pandas-dev/pandas", "python-libraries"),
    ("pytorch/pytorch", "python-libraries"),
    ("google/jax", "python-libraries"),
    ("scikit-learn/scikit-learn", "core-ml"),
    ("dmlc/xgboost", "core-ml"),
    ("microsoft/LightGBM", "core-ml"),
    ("huggingface/transformers", "deep-learning"),
    ("langchain-ai/langgraph", "agentic-ai"),
    ("run-llama/llama_index", "agentic-ai"),
    ("modelcontextprotocol/python-sdk", "agentic-ai"),
    ("vllm-project/vllm", "ml-system-design"),
    ("mlflow/mlflow", "ml-system-design"),
    ("qdrant/qdrant", "ml-system-design"),
    ("josephmisiti/awesome-machine-learning", "core-ml"),
    ("eugeneyan/applied-ml", "ml-system-design"),
]


def _strip_md(md: str) -> str:
    txt = re.sub(r"!\[[^\]]*\]\([^)]+\)", "", md)
    txt = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", txt)
    txt = re.sub(r"<[^>]+>", " ", txt)
    txt = re.sub(r"[#*`>|]+", " ", txt)
    return re.sub(r"\s+", " ", txt).strip()


def fetch_github_samples(client: PoliteHttpClient, limit: int = 16) -> list[dict]:
    items: list[dict] = []
    headers = {"Accept": "application/vnd.github+json"}

    for repo, mod_hint in TARGET_REPOS[:limit]:
        meta_res = client.get(f"https://api.github.com/repos/{repo}", extra_headers=headers)
        if not meta_res.text:
            continue
        try:
            meta = json.loads(meta_res.text)
        except json.JSONDecodeError:
            continue

        lic_obj = meta.get("license") or {}
        spdx = lic_obj.get("spdx_id") or "UNKNOWN"
        html_url = meta.get("html_url") or f"https://github.com/{repo}"
        desc = (meta.get("description") or f"Open-source ML repository {repo}.").strip()
        stars = meta.get("stargazers_count", 0)

        readme_text: str | None = None
        if spdx.upper() in {"MIT", "APACHE-2.0", "BSD-2-CLAUSE", "BSD-3-CLAUSE", "CC0-1.0", "CC-BY-4.0"}:
            rm_res = client.get(f"https://api.github.com/repos/{repo}/readme", extra_headers=headers)
            if rm_res.text:
                try:
                    rm_json = json.loads(rm_res.text)
                    b64 = rm_json.get("content", "")
                    if b64:
                        raw_md = base64.b64decode(b64).decode("utf-8", errors="ignore")
                        readme_text = _strip_md(raw_md)[:1200]
                except Exception:
                    readme_text = None

        items.append({
            "id": f"github:{repo.replace('/', '__')}",
            "title": f"{repo} ({stars:,} stars)",
            "summary": f"{desc} Open-source repository tracked for {mod_hint.replace('-', ' ')}.",
            "raw_text": readme_text,
            "source_url": html_url,
            "source_name": "GitHub",
            "author": repo.split("/")[0],
            "license": spdx,
            "type": "library",
            "module_hint": mod_hint,
            "etag": meta_res.etag,
            "last_modified": meta_res.last_modified,
        })
    return items
