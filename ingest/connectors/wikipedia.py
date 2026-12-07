"""Connector 4: Wikipedia & Wikidata glossary entries via MediaWiki Action API (CC BY-SA 4.0)."""

from __future__ import annotations

import json
from urllib.parse import quote

from core.http_client import PoliteHttpClient

GLOSSARY_TOPICS = [
    ("Singular value decomposition", "mathematics"),
    ("Gradient descent", "core-ml"),
    ("Transformer (deep learning architecture)", "deep-learning"),
    ("Kullback–Leibler divergence", "mathematics"),
]


def fetch_wikipedia_samples(client: PoliteHttpClient, limit: int = 4) -> list[dict]:
    items: list[dict] = []
    for topic_title, mod_hint in GLOSSARY_TOPICS[:limit]:
        url = (
            "https://en.wikipedia.org/w/api.php?action=query&prop=extracts|pageprops"
            f"&exintro=1&explaintext=1&redirects=1&format=json&titles={quote(topic_title)}"
        )
        res = client.get(url, extra_headers={"Accept": "application/json"})
        if not res.text:
            continue
        try:
            data = json.loads(res.text)
        except json.JSONDecodeError:
            continue

        pages = (data.get("query") or {}).get("pages") or {}
        for page in pages.values():
            title = page.get("title") or topic_title
            extract = (page.get("extract") or "").strip()
            if not extract:
                continue
            page_url = f"https://en.wikipedia.org/wiki/{quote(title.replace(' ', '_'))}"
            qid = (page.get("pageprops") or {}).get("wikibase_item")
            sources = [
                {
                    "title": f"Wikipedia: {title}",
                    "url": page_url,
                    "source_name": "Wikipedia",
                    "license": "CC-BY-SA-4.0",
                    "attribution_text": f"Adapted from Wikipedia ({page_url}), CC BY-SA 4.0.",
                }
            ]
            if qid:
                sources.append({
                    "title": f"Wikidata Entity {qid}",
                    "url": f"https://www.wikidata.org/wiki/{qid}",
                    "source_name": "Wikidata",
                    "license": "CC0-1.0",
                    "attribution_text": f"Structured identifier from Wikidata ({qid}), CC0 1.0.",
                })

            short = extract[:320].rstrip() + ("..." if len(extract) > 320 else "")
            slug_id = title.lower().replace(" ", "_")[:48]
            items.append({
                "id": f"wikipedia:{slug_id}",
                "title": f"Glossary: {title}",
                "summary": short,
                "raw_text": extract,
                "source_url": page_url,
                "source_name": "Wikipedia",
                "author": "Wikipedia Contributors",
                "license": "CC-BY-SA-4.0",
                "type": "glossary",
                "module_hint": mod_hint,
                "etag": res.etag,
                "last_modified": res.last_modified,
                "extra_sources": sources,
            })
            break
    return items
