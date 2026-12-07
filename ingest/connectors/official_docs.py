"""Connector 5: Official ML library docs (PyTorch, scikit-learn, NumPy, pandas, SciPy, JAX, HF, Ray) - link_only."""

from __future__ import annotations

from bs4 import BeautifulSoup

from core.http_client import PoliteHttpClient

DOC_TARGETS = [
    ("PyTorch Autograd Mechanics", "https://pytorch.org/docs/stable/notes/autograd.html", "PyTorch Docs", "PROPRIETARY", "python-libraries"),
    ("PyTorch torch.compile Guide", "https://pytorch.org/tutorials/intermediate/torch_compile_tutorial.html", "PyTorch Docs", "BSD-3-CLAUSE", "python-libraries"),
    ("NumPy Broadcasting Rules", "https://numpy.org/doc/stable/user/basics.broadcasting.html", "NumPy Docs", "BSD-3-CLAUSE", "python-libraries"),
    ("pandas Merge, Join & Concatenate", "https://pandas.pydata.org/docs/user_guide/merging.html", "pandas Docs", "BSD-3-CLAUSE", "python-libraries"),
    ("scikit-learn Cross-Validation Guide", "https://scikit-learn.org/stable/modules/cross_validation.html", "scikit-learn Docs", "BSD-3-CLAUSE", "core-ml"),
    ("scikit-learn Linear Models", "https://scikit-learn.org/stable/modules/linear_model.html", "scikit-learn Docs", "BSD-3-CLAUSE", "core-ml"),
    ("scikit-learn Gradient Boosting & Ensembles", "https://scikit-learn.org/stable/modules/ensemble.html", "scikit-learn Docs", "BSD-3-CLAUSE", "core-ml"),
    ("SciPy Linear Algebra (scipy.linalg)", "https://docs.scipy.org/doc/scipy/tutorial/linalg.html", "SciPy Docs", "BSD-3-CLAUSE", "mathematics"),
    ("SciPy Optimization & Root Finding", "https://docs.scipy.org/doc/scipy/tutorial/optimize.html", "SciPy Docs", "BSD-3-CLAUSE", "mathematics"),
    ("Hugging Face Transformers Attention & KV Cache", "https://huggingface.co/docs/transformers/main/en/kv_cache", "HF Docs", "APACHE-2.0", "deep-learning"),
    ("LangGraph Agentic Workflows", "https://langchain-ai.github.io/langgraph/", "LangGraph Docs", "MIT", "agentic-ai"),
    ("vLLM PagedAttention & Serving", "https://docs.vllm.ai/en/latest/", "vLLM Docs", "APACHE-2.0", "ml-system-design"),
]


def fetch_official_docs_samples(client: PoliteHttpClient, limit: int = 12) -> list[dict]:
    items: list[dict] = []
    for title, url, source_name, lic, mod_hint in DOC_TARGETS[:limit]:
        res = client.get(url)
        page_title = title
        extracted_lead = ""
        if res.text:
            soup = BeautifulSoup(res.text, "html.parser")
            if soup.title and soup.title.string:
                page_title = soup.title.string.strip().split("—")[0].strip() or title
            main_p = soup.select_one("main p, article p, .bd-article p, p")
            if main_p:
                extracted_lead = " ".join(main_p.get_text(" ", strip=True).split())[:300]

        items.append({
            "id": f"docs:{source_name.lower().replace(' ', '-')}:{title[:28].lower().replace(' ', '-')}",
            "title": title,
            "summary": (
                f"Official reference guide for {title} ({source_name}). "
                + (f"Covers: {extracted_lead}" if extracted_lead else f"Authoritative {page_title} API reference and edge cases.")
            ),
            "raw_text": None,
            "source_url": url,
            "source_name": source_name,
            "author": source_name,
            "license": lic,
            "allow_full_text_override": False,  # Link-only card per policy for official docs
            "type": "library",
            "module_hint": mod_hint,
            "etag": res.etag,
            "last_modified": res.last_modified,
        })
    return items
