"""Connector 1: arXiv metadata via OAI-PMH (oaipmh.arxiv.org/oai) at <= 1 req / 3s."""

from __future__ import annotations

import re
import xml.etree.ElementTree as ET

from core.http_client import PoliteHttpClient

ARXIV_OAI = "https://oaipmh.arxiv.org/oai"
NS = {
    "oai": "http://www.openarchives.org/OAI/2.0/",
    "ax": "http://arxiv.org/OAI/arXiv/",
}
TARGET_CATS = {"cs.LG", "cs.CL", "cs.CV", "stat.ML"}


def _clean_ws(s: str) -> str:
    return re.sub(r"\s+", " ", s or "").strip()


def _hint_for_paper(title: str, abstract: str, cats: list[str]) -> str:
    low = f"{title} {abstract}".lower()
    if any(k in low for k in ("agent", "tool", "rag", "retrieval", "reasoning", "workflow")):
        return "agentic-ai"
    if any(k in low for k in ("serving", "latency", "quantiz", "distributed", "recommend", "fraud", "drift", "system")):
        return "ml-system-design"
    if any(k in low for k in ("bound", "theorem", "convex", "hessian", "jacobian", "bayesian", "posterior", "divergence")) or "stat.ML" in cats:
        return "mathematics"
    if any(k in low for k in ("tabular", "boosting", "tree", "regression", "gradient descent", "kernel")):
        return "core-ml"
    return "deep-learning"


def fetch_arxiv_samples(client: PoliteHttpClient, limit: int = 16) -> list[dict]:
    """Fetch arXiv paper metadata via OAI-PMH (never PDFs). Strictly >=3.1s/req via PoliteHttpClient."""
    url = f"{ARXIV_OAI}?verb=ListRecords&metadataPrefix=arXiv&set=cs&from=2026-01-01"
    res = client.get(url)
    if not res.text:
        return []

    root = ET.fromstring(res.text)
    items: list[dict] = []
    for rec in root.findall(".//oai:record", NS):
        meta = rec.find("oai:metadata/ax:arXiv", NS)
        if meta is None:
            continue
        cats = _clean_ws(meta.findtext("ax:categories", "", NS)).split()
        if not any(c in TARGET_CATS for c in cats):
            continue

        arxiv_id = _clean_ws(meta.findtext("ax:id", "", NS))
        title = _clean_ws(meta.findtext("ax:title", "", NS))
        abstract = _clean_ws(meta.findtext("ax:abstract", "", NS))
        authors = []
        for a in meta.findall("ax:authors/ax:author", NS)[:4]:
            fore = _clean_ws(a.findtext("ax:forenames", "", NS))
            key = _clean_ws(a.findtext("ax:keyname", "", NS))
            full = f"{fore} {key}".strip()
            if full:
                authors.append(full)
        author_str = ", ".join(authors) or "arXiv Authors"
        abs_url = f"https://arxiv.org/abs/{arxiv_id}"
        short_abs = abstract[:320].rstrip() + ("..." if len(abstract) > 320 else "")

        items.append({
            "id": f"arxiv:{arxiv_id}",
            "title": title,
            "summary": f"{short_abs} (Authors: {author_str}; Categories: {', '.join(cats[:3])})",
            "raw_text": None,
            "source_url": abs_url,
            "source_name": "arXiv",
            "author": author_str,
            "license": "ARXIV-METADATA",
            "allow_full_text_override": False,
            "type": "paper",
            "module_hint": _hint_for_paper(title, abstract, cats),
            "etag": res.etag,
            "last_modified": res.last_modified,
            "extra_sources": [
                {
                    "title": f"arXiv:{arxiv_id} Abstract",
                    "url": abs_url,
                    "source_name": "arXiv",
                    "license": "ARXIV-METADATA",
                    "attribution_text": f"Metadata & abstract link from {author_str} via arXiv ({abs_url}).",
                }
            ],
        })
        if len(items) >= limit:
            break
    return items
