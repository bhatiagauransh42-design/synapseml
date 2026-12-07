"""Connector 6: OpenAlex scholarly works & CC0 ML concept glossary entries."""

from __future__ import annotations

import json

from core.http_client import PoliteHttpClient

OPENALEX_QUERIES = [
    ("attention is all you need OR vision transformer OR flashattention", "deep-learning"),
    ("singular value decomposition OR kullback leibler OR hessian optimization", "mathematics"),
    ("xgboost OR random forest OR gradient boosting", "core-ml"),
    ("retrieval augmented generation OR react reasoning acting language models", "agentic-ai"),
    ("recommendation system matrix factorization OR fraud detection machine learning", "ml-system-design"),
]

OPENALEX_GLOSSARY_CONCEPTS = [
    ("Singular value decomposition", "mathematics"),
    ("Kullback-Leibler divergence", "mathematics"),
    ("Stochastic gradient descent", "core-ml"),
    ("Backpropagation", "deep-learning"),
    ("Information retrieval", "agentic-ai"),
    ("Recommender system", "ml-system-design"),
]


def fetch_openalex_samples(client: PoliteHttpClient, limit: int = 16) -> list[dict]:
    items: list[dict] = []

    # 1. OpenAlex CC0 Scholarly Works across all modules
    for q, mod_hint in OPENALEX_QUERIES:
        if len(items) >= limit:
            break
        url = (
            "https://api.openalex.org/works?"
            f"search={q.replace(' ', '+')}"
            "&sort=cited_by_count:desc&per-page=3&mailto=curriculum@synapseml.local"
        )
        res = client.get(url)
        if not res.text:
            continue
        try:
            data = json.loads(res.text)
        except json.JSONDecodeError:
            continue

        for w in (data.get("results") or [])[:2]:
            wid = (w.get("id") or "").rsplit("/", 1)[-1]
            title = (w.get("title") or "").strip()
            if not wid or not title:
                continue
            doi = w.get("doi") or w.get("id")
            cited = w.get("cited_by_count", 0)
            year = w.get("publication_year", "")
            items.append({
                "id": f"openalex:{wid}",
                "title": f"{title} ({year})",
                "summary": f"Indexed scholarly work ({year}) with {cited:,} citations tracked via OpenAlex.",
                "raw_text": None,
                "source_url": doi,
                "source_name": "OpenAlex",
                "author": "OpenAlex Metadata",
                "license": "CC0-1.0",
                "allow_full_text_override": False,
                "type": "benchmark" if "benchmark" in title.lower() else "paper",
                "module_hint": mod_hint,
                "etag": res.etag,
                "last_modified": res.last_modified,
            })

    # 2. OpenAlex CC0 Concept Glossary Entries
    for concept_name, mod_hint in OPENALEX_GLOSSARY_CONCEPTS:
        if len(items) >= limit:
            break
        url = (
            "https://api.openalex.org/concepts?"
            f"search={concept_name.replace(' ', '+')}&per-page=1&mailto=curriculum@synapseml.local"
        )
        res = client.get(url)
        if not res.text:
            continue
        try:
            data = json.loads(res.text)
        except json.JSONDecodeError:
            continue

        for c in (data.get("results") or [])[:1]:
            cid = (c.get("id") or "").rsplit("/", 1)[-1]
            name = (c.get("display_name") or concept_name).strip()
            desc = (c.get("description") or f"Core machine learning concept: {name}.").strip()
            works_count = c.get("works_count", 0)
            if not cid:
                continue
            c_url = c.get("id") or f"https://openalex.org/{cid}"
            items.append({
                "id": f"openalex-concept:{cid}",
                "title": f"Glossary: {name}",
                "summary": f"{desc} (Indexed across {works_count:,} scholarly works in OpenAlex.)",
                "raw_text": f"{desc}\n\nOpenAlex Concept ID: {cid} ({works_count:,} indexed works).",
                "source_url": c_url,
                "source_name": "OpenAlex Concepts",
                "author": "OpenAlex CC0",
                "license": "CC0-1.0",
                "type": "glossary",
                "module_hint": mod_hint,
                "etag": res.etag,
                "last_modified": res.last_modified,
            })

    return items[:limit]
