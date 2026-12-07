"""Connector 2: Hugging Face Papers/Models/Datasets + archived Papers With Code metadata."""

from __future__ import annotations

import json

from core.http_client import PoliteHttpClient


def fetch_huggingface_samples(client: PoliteHttpClient, limit: int = 16) -> list[dict]:
    items: list[dict] = []

    # 1. HF Daily Papers (metadata + link_only)
    papers_res = client.get("https://huggingface.co/api/daily_papers?limit=10")
    if papers_res.text:
        try:
            data = json.loads(papers_res.text)
            for row in data[:6]:
                p = row.get("paper", {})
                pid = p.get("id")
                if not pid:
                    continue
                title = p.get("title", "").strip()
                summary = (p.get("summary") or row.get("title") or title).strip()
                short = summary[:300].rstrip() + ("..." if len(summary) > 300 else "")
                hf_url = f"https://huggingface.co/papers/{pid}"
                low = f"{title} {summary}".lower()
                hint = "agentic-ai" if any(k in low for k in ("agent", "rag", "tool", "reasoning")) else (
                    "ml-system-design" if any(k in low for k in ("serving", "quant", "eval", "benchmark")) else "deep-learning"
                )
                items.append({
                    "id": f"hf-paper:{pid}",
                    "title": title,
                    "summary": short,
                    "raw_text": None,
                    "source_url": hf_url,
                    "source_name": "Hugging Face Papers",
                    "author": "Hugging Face Daily Papers",
                    "license": "LINK-ONLY",
                    "allow_full_text_override": False,
                    "type": "paper",
                    "module_hint": hint,
                    "etag": papers_res.etag,
                    "last_modified": papers_res.last_modified,
                })
        except json.JSONDecodeError:
            pass

    # 2. HF Hub Datasets (check cardData.license via License Gate)
    ds_res = client.get("https://huggingface.co/api/datasets?sort=downloads&direction=-1&limit=10&full=true")
    if ds_res.text:
        try:
            datasets = json.loads(ds_res.text)
            for ds in datasets[:6]:
                ds_id = ds.get("id")
                if not ds_id:
                    continue
                card = ds.get("cardData") or {}
                lic = card.get("license")
                if isinstance(lic, list):
                    lic = lic[0] if lic else "UNKNOWN"
                desc = (ds.get("description") or f"Hugging Face dataset {ds_id} for ML evaluation and training.").strip()
                short = desc[:300].rstrip() + ("..." if len(desc) > 300 else "")
                ds_url = f"https://huggingface.co/datasets/{ds_id}"
                items.append({
                    "id": f"hf-dataset:{ds_id.replace('/', '__')}",
                    "title": f"Dataset: {ds_id}",
                    "summary": short,
                    "raw_text": desc if desc else None,
                    "source_url": ds_url,
                    "source_name": "Hugging Face Datasets",
                    "author": ds_id.split("/")[0] if "/" in ds_id else "Hugging Face Community",
                    "license": lic or "UNKNOWN",
                    "type": "dataset",
                    "module_hint": "ml-system-design",
                    "etag": ds_res.etag,
                    "last_modified": ds_res.last_modified,
                })
        except json.JSONDecodeError:
            pass

    # 3. HF Hub Models (top downloaded open models)
    mod_res = client.get("https://huggingface.co/api/models?sort=downloads&direction=-1&limit=6&full=true")
    if mod_res.text:
        try:
            models = json.loads(mod_res.text)
            for m in models[:4]:
                mid = m.get("id")
                if not mid:
                    continue
                card = m.get("cardData") or {}
                lic = card.get("license")
                if isinstance(lic, list):
                    lic = lic[0] if lic else "UNKNOWN"
                task = m.get("pipeline_tag") or "machine-learning"
                m_url = f"https://huggingface.co/{mid}"
                items.append({
                    "id": f"hf-model:{mid.replace('/', '__')}",
                    "title": f"Model: {mid} ({task})",
                    "summary": f"Widely adopted Hugging Face model for {task} ({m.get('downloads', 0):,} downloads).",
                    "raw_text": None,
                    "source_url": m_url,
                    "source_name": "Hugging Face Hub",
                    "author": mid.split("/")[0] if "/" in mid else "Hugging Face Community",
                    "license": lic or "UNKNOWN",
                    "allow_full_text_override": False,
                    "type": "benchmark",
                    "module_hint": "deep-learning",
                    "etag": mod_res.etag,
                    "last_modified": mod_res.last_modified,
                })
        except json.JSONDecodeError:
            pass

    return items[:limit]
