"""Standalone offline ingestion worker for SynapseML (never runs in Next.js request path)."""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import sqlite3
import sys
import uuid

INGEST_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = INGEST_DIR.parent
sys.path.insert(0, str(INGEST_DIR))

from connectors.arxiv import fetch_arxiv_samples
from connectors.github import fetch_github_samples
from connectors.huggingface import fetch_huggingface_samples
from connectors.official_docs import fetch_official_docs_samples
from connectors.openalex import fetch_openalex_samples
from connectors.synthesizer import build_synthesized_items
from connectors.wikipedia import fetch_wikipedia_samples
from core.dedupe import compute_simhash, content_sha256, find_duplicate
from core.http_client import PoliteHttpClient
from core.license_gate import evaluate_license
from core.sandbox import run_snippet_in_sandbox
from core.tagger_embed import auto_tag_module, embed_text, infer_difficulty

DB_PATH = INGEST_DIR / "temple_kb.db"
SCHEMA_PATH = INGEST_DIR / "schema.sql"
EXPORT_PATH = PROJECT_ROOT / "src" / "data" / "scrolls.generated.json"
REPORTS_DIR = INGEST_DIR / "reports"


def init_db(conn: sqlite3.Connection) -> None:
    conn.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))
    conn.commit()


def process_and_store(conn: sqlite3.Connection, raw_items: list[dict], run_id: str) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    stats = {"fetched": len(raw_items), "full_text": 0, "link_only": 0, "synthesized": 0, "deduped": 0, "removed": 0}
    changelog_lines: list[str] = []

    for raw in raw_items:
        decision = evaluate_license(
            raw_license=raw.get("license"),
            source_name=raw["source_name"],
            source_url=raw["source_url"],
            author=raw.get("author"),
            allow_full_text_override=raw.get("allow_full_text_override"),
        )

        ingest_mode = raw.get("ingest_mode_override") or decision.ingest_mode
        if ingest_mode == "synthesized" and not decision.allow_full_text:
            ingest_mode = "link_only"

        body_mdx = raw.get("raw_text") if (decision.allow_full_text and raw.get("raw_text")) else None
        if ingest_mode == "link_only":
            body_mdx = None

        text_for_hash = f"{raw['title']}\n{raw['summary']}\n{body_mdx or ''}"
        c_hash = content_sha256(text_for_hash)
        s_hash = compute_simhash(text_for_hash)

        dup_id = find_duplicate(conn, raw["id"], c_hash, s_hash)
        if dup_id:
            stats["deduped"] += 1
            changelog_lines.append(f"- DEDUPED `{raw['id']}` (matches `{dup_id}`)")
            continue

        # Verify code snippet in isolated sandbox; discard on failure
        code_snippet = raw.get("code_snippet")
        code_verified_at = raw.get("code_verified_at")
        if code_snippet and not code_verified_at:
            ok, err = run_snippet_in_sandbox(code_snippet)
            if ok:
                code_verified_at = now
            else:
                changelog_lines.append(f"- SANDBOX DISCARDED snippet on `{raw['id']}`: {err}")
                code_snippet = None

        module_tag, station_id = auto_tag_module(
            f"{raw['title']} {raw['summary']}",
            hint=raw.get("module_hint"),
        )
        difficulty = infer_difficulty(f"{raw['title']} {raw['summary']}", raw["type"])
        embedding = embed_text(f"{raw['title']} {raw['summary']} {module_tag} {raw['type']}")

        sources = raw.get("extra_sources") or [
            {
                "title": raw["title"],
                "url": raw["source_url"],
                "source_name": raw["source_name"],
                "license": decision.normalized_license,
                "attribution_text": decision.attribution_text,
            }
        ]

        # License-change check if item already exists
        prev = conn.execute(
            "SELECT license, ingest_mode FROM knowledge_items WHERE id = ?",
            (raw["id"],),
        ).fetchone()
        if prev and prev[1] == "full_text" and ingest_mode == "link_only":
            changelog_lines.append(
                f"- LICENSE DOWNGRADE `{raw['id']}`: `{prev[0]}` -> `{decision.normalized_license}` (stripped body_mdx -> link_only)"
            )

        conn.execute(
            """
            INSERT INTO knowledge_items (
                id, title, summary, body_mdx, ingest_mode, source_url, source_name,
                license, attribution_text, sources_json, fetched_at, etag, last_modified,
                content_hash, simhash, station_id, module_tag, difficulty, type,
                code_snippet, code_verified_at, embedding_json, review_status, tombstone_reason
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'needs_review', NULL)
            ON CONFLICT(id) DO UPDATE SET
                title = excluded.title,
                summary = excluded.summary,
                body_mdx = excluded.body_mdx,
                ingest_mode = excluded.ingest_mode,
                license = excluded.license,
                attribution_text = excluded.attribution_text,
                sources_json = excluded.sources_json,
                fetched_at = excluded.fetched_at,
                etag = excluded.etag,
                last_modified = excluded.last_modified,
                content_hash = excluded.content_hash,
                simhash = excluded.simhash,
                station_id = excluded.station_id,
                module_tag = excluded.module_tag,
                difficulty = excluded.difficulty,
                code_snippet = excluded.code_snippet,
                code_verified_at = excluded.code_verified_at,
                embedding_json = excluded.embedding_json
            """,
            (
                raw["id"],
                raw["title"],
                raw["summary"],
                body_mdx,
                ingest_mode,
                raw["source_url"],
                raw["source_name"],
                decision.normalized_license,
                decision.attribution_text,
                json.dumps(sources, ensure_ascii=False),
                now,
                raw.get("etag"),
                raw.get("last_modified"),
                c_hash,
                s_hash,
                station_id,
                module_tag,
                difficulty,
                raw["type"],
                code_snippet,
                code_verified_at,
                json.dumps(embedding),
            ),
        )

        stats[ingest_mode] = stats.get(ingest_mode, 0) + 1
        changelog_lines.append(f"- INGESTED `{raw['id']}` [{ingest_mode}] ({decision.normalized_license}) -> `{station_id}`")

    conn.execute(
        """
        INSERT INTO ingestion_runs (
            run_id, started_at, finished_at, connector,
            fetched_count, full_text_count, link_only_count, deduped_count, removed_count, changelog_md
        ) VALUES (?, ?, ?, 'sample_all_6', ?, ?, ?, ?, ?, ?)
        """,
        (
            run_id,
            now,
            datetime.now(timezone.utc).isoformat(),
            stats["fetched"],
            stats["full_text"] + stats["synthesized"],
            stats["link_only"],
            stats["deduped"],
            stats["removed"],
            "\n".join(changelog_lines),
        ),
    )
    conn.commit()
    stats["changelog"] = changelog_lines
    return stats


def export_for_nextjs(conn: sqlite3.Connection) -> int:
    rows = conn.execute(
        """
        SELECT id, title, summary, body_mdx, ingest_mode, source_url, source_name,
               license, attribution_text, sources_json, fetched_at, content_hash,
               station_id, module_tag, difficulty, type, code_snippet, code_verified_at,
               embedding_json, review_status
        FROM knowledge_items
        WHERE review_status != 'removed'
        ORDER BY station_id, type, title
        """
    ).fetchall()

    exported = []
    for r in rows:
        exported.append({
            "id": r[0],
            "title": r[1],
            "summary": r[2],
            "bodyMdx": r[3],
            "ingestMode": r[4],
            "sourceUrl": r[5],
            "sourceName": r[6],
            "license": r[7],
            "attributionText": r[8],
            "sources": json.loads(r[9]),
            "fetchedAt": r[10],
            "contentHash": r[11],
            "stationId": r[12],
            "moduleTag": r[13],
            "difficulty": r[14],
            "type": r[15],
            "codeSnippet": r[16],
            "codeVerifiedAt": r[17],
            "embedding": json.loads(r[18]),
            "reviewStatus": r[19],
        })

    EXPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    EXPORT_PATH.write_text(json.dumps(exported, indent=2, ensure_ascii=False), encoding="utf-8")
    return len(exported)


def remove_item_on_license_change(conn: sqlite3.Connection, item_id: str, reason: str) -> None:
    conn.execute(
        """
        UPDATE knowledge_items
        SET review_status = 'removed', body_mdx = NULL, tombstone_reason = ?
        WHERE id = ?
        """,
        (reason, item_id),
    )
    conn.commit()


def write_reports(conn: sqlite3.Connection, stats: dict, run_id: str) -> None:
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    rows = conn.execute(
        """
        SELECT id, title, source_name, license, ingest_mode, station_id, module_tag,
               difficulty, type, review_status, source_url, attribution_text
        FROM knowledge_items
        WHERE review_status != 'removed'
        ORDER BY rowid
        """
    ).fetchall()

    lines = [
        f"# Sample Ingestion Report ({run_id})",
        "",
        f"- **Total fetched**: {stats['fetched']}",
        f"- **Full text / Synthesized**: {stats['full_text'] + stats['synthesized']}",
        f"- **Link-only cards**: {stats['link_only']}",
        f"- **Deduplicated**: {stats['deduped']}",
        "",
        "## Items (20-Sample Review Batch)",
        "",
        "| # | ID | Type | Station | Mode | License | Status | Source |",
        "|---|---|---|---|---|---|---|---|",
    ]
    for idx, r in enumerate(rows, 1):
        lines.append(
            f"| {idx} | `{r[0]}` | {r[8]} | `{r[5]}` (`{r[6]}`) | `{r[4]}` | `{r[3]}` | `{r[9]}` | [{r[2]}]({r[10]}) |"
        )
    (REPORTS_DIR / "sample_20_report.md").write_text("\n".join(lines), encoding="utf-8")

    changelog_path = REPORTS_DIR / "weekly_changelog.md"
    entry = f"## Run `{run_id}` ({datetime.now(timezone.utc).isoformat()})\n\n" + "\n".join(stats["changelog"]) + "\n\n"
    prev = changelog_path.read_text(encoding="utf-8") if changelog_path.exists() else "# Weekly Ingestion Changelog\n\n"
    changelog_path.write_text(prev + entry, encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="SynapseML offline legal ML content ingestion worker")
    parser.add_argument("--sample", type=int, default=20, help="Cap total items (0 = no cap)")
    parser.add_argument("--per-connector", type=int, default=4, help="Max items per connector")
    parser.add_argument("--bulk", action="store_true", help="Run expanded multi-station ingestion")
    parser.add_argument("--stats", action="store_true", help="Print DB counts by station & status")
    parser.add_argument("--remove-id", type=str, help="Tombstone an item if its source license changed")
    parser.add_argument("--reason", type=str, default="Source license changed to non-permissive", help="Tombstone reason")
    parser.add_argument("--approve-id", type=str, help="Mark an item review_status='approved'")
    args = parser.parse_args()

    conn = sqlite3.connect(DB_PATH)
    init_db(conn)

    if args.stats:
        rows = conn.execute(
            "SELECT station_id, ingest_mode, review_status, COUNT(*) FROM knowledge_items GROUP BY station_id, ingest_mode, review_status ORDER BY station_id"
        ).fetchall()
        print(json.dumps([{"station": r[0], "mode": r[1], "status": r[2], "count": r[3]} for r in rows], indent=2))
        return

    if args.remove_id:
        remove_item_on_license_change(conn, args.remove_id, args.reason)
        n = export_for_nextjs(conn)
        print(f"Tombstoned {args.remove_id}; exported {n} active items.")
        return

    if args.approve_id:
        conn.execute("UPDATE knowledge_items SET review_status = 'approved' WHERE id = ?", (args.approve_id,))
        conn.commit()
        n = export_for_nextjs(conn)
        print(f"Approved {args.approve_id}; exported {n} active items.")
        return

    client = PoliteHttpClient(conn)
    try:
        per_lim = 16 if args.bulk else args.per_connector
        raw: list[dict] = []
        raw.extend(fetch_arxiv_samples(client, limit=per_lim))
        raw.extend(fetch_huggingface_samples(client, limit=per_lim))
        raw.extend(fetch_github_samples(client, limit=per_lim))
        raw.extend(fetch_wikipedia_samples(client, limit=per_lim))
        raw.extend(fetch_official_docs_samples(client, limit=min(12, per_lim)))
        raw.extend(fetch_openalex_samples(client, limit=per_lim))
        raw.extend(build_synthesized_items(raw))
        if not args.bulk and args.sample > 0:
            raw = raw[: args.sample]

        run_id = f"run-{uuid.uuid4().hex[:8]}"
        stats = process_and_store(conn, raw, run_id)
        exported_count = export_for_nextjs(conn)
        write_reports(conn, stats, run_id)
        print(json.dumps({"run_id": run_id, "exported": exported_count, **{k: v for k, v in stats.items() if k != "changelog"}}, indent=2))
    finally:
        client.close()
        conn.close()


if __name__ == "__main__":
    main()
