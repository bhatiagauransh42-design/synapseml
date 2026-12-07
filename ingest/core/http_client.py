"""Polite HTTP client with User-Agent, robots.txt, ETag caching, rate limits, and backoff."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
import sqlite3
import time
from urllib.parse import urlparse
from urllib.robotparser import RobotFileParser

import httpx

USER_AGENT = "SynapseML-Ingestor/1.0 (+mailto:curriculum@synapseml.local; legal-open-ml-kb)"

DEFAULT_DOMAIN_DELAYS: dict[str, float] = {
    "export.arxiv.org": 3.1,      # arXiv hard rule: >= 3s, single connection
    "arxiv.org": 3.1,
    "huggingface.co": 1.5,
    "api.github.com": 2.0,
    "raw.githubusercontent.com": 1.5,
    "en.wikipedia.org": 1.0,
    "www.wikidata.org": 1.0,
    "api.openalex.org": 1.0,
    "api.crossref.org": 1.0,
    "pytorch.org": 2.0,
    "scikit-learn.org": 2.0,
    "numpy.org": 2.0,
    "pandas.pydata.org": 2.0,
}


@dataclass
class FetchResult:
    url: str
    status_code: int
    not_modified: bool
    text: str | None
    etag: str | None
    last_modified: str | None
    blocked_by_robots: bool = False


class PoliteHttpClient:
    def __init__(self, conn: sqlite3.Connection, timeout: float = 20.0) -> None:
        self.conn = conn
        self.client = httpx.Client(
            headers={"User-Agent": USER_AGENT, "Accept-Encoding": "gzip, deflate"},
            timeout=timeout,
            follow_redirects=True,
        )
        self._last_req: dict[str, float] = {}
        self._robots: dict[str, RobotFileParser] = {}

    def close(self) -> None:
        self.client.close()

    def _wait_rate_limit(self, domain: str) -> None:
        delay = DEFAULT_DOMAIN_DELAYS.get(domain, 2.0)
        last = self._last_req.get(domain, 0.0)
        elapsed = time.monotonic() - last
        if elapsed < delay:
            time.sleep(delay - elapsed)
        self._last_req[domain] = time.monotonic()

    def is_allowed_by_robots(self, url: str) -> bool:
        parsed = urlparse(url)
        domain = parsed.netloc.lower()
        if domain not in self._robots:
            rp = RobotFileParser()
            robots_url = f"{parsed.scheme}://{domain}/robots.txt"
            self._wait_rate_limit(domain)
            try:
                resp = self.client.get(robots_url)
                if resp.status_code == 200:
                    rp.parse(resp.text.splitlines())
                else:
                    rp.allow_all = True
            except httpx.HTTPError:
                rp.allow_all = True
            self._robots[domain] = rp
        rp = self._robots[domain]
        if getattr(rp, "allow_all", False):
            return True
        return rp.can_fetch(USER_AGENT, url)

    def get(self, url: str, extra_headers: dict[str, str] | None = None, max_retries: int = 3) -> FetchResult:
        if not self.is_allowed_by_robots(url):
            return FetchResult(
                url=url,
                status_code=451,
                not_modified=False,
                text=None,
                etag=None,
                last_modified=None,
                blocked_by_robots=True,
            )

        row = self.conn.execute(
            "SELECT etag, last_modified FROM domain_cache WHERE url = ?",
            (url,),
        ).fetchone()

        headers = dict(extra_headers or {})
        if row:
            if row[0]:
                headers["If-None-Match"] = row[0]
            if row[1]:
                headers["If-Modified-Since"] = row[1]

        domain = urlparse(url).netloc.lower()
        now_iso = datetime.now(timezone.utc).isoformat()

        for attempt in range(max_retries):
            self._wait_rate_limit(domain)
            try:
                resp = self.client.get(url, headers=headers)
            except httpx.HTTPError:
                if attempt == max_retries - 1:
                    raise
                time.sleep(2.0 * (2**attempt))
                continue

            if resp.status_code == 304:
                return FetchResult(
                    url=url,
                    status_code=304,
                    not_modified=True,
                    text=None,
                    etag=row[0] if row else None,
                    last_modified=row[1] if row else None,
                )

            if resp.status_code in (429, 500, 502, 503, 504) and attempt < max_retries - 1:
                retry_after = resp.headers.get("Retry-After")
                sleep_s = float(retry_after) if retry_after and retry_after.isdigit() else 2.5 * (2**attempt)
                time.sleep(min(sleep_s, 30.0))
                continue

            etag = resp.headers.get("ETag")
            last_mod = resp.headers.get("Last-Modified")
            if resp.status_code < 400:
                self.conn.execute(
                    """
                    INSERT INTO domain_cache(url, etag, last_modified, robots_allowed, checked_at)
                    VALUES(?, ?, ?, 1, ?)
                    ON CONFLICT(url) DO UPDATE SET
                        etag = excluded.etag,
                        last_modified = excluded.last_modified,
                        checked_at = excluded.checked_at
                    """,
                    (url, etag, last_mod, now_iso),
                )
                self.conn.commit()

            return FetchResult(
                url=url,
                status_code=resp.status_code,
                not_modified=False,
                text=resp.text if resp.status_code < 400 else None,
                etag=etag,
                last_modified=last_mod,
            )

        return FetchResult(
            url=url,
            status_code=500,
            not_modified=False,
            text=None,
            etag=None,
            last_modified=None,
        )
