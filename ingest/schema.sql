-- Master SQLite schema for SynapseML legal ML knowledge ingestion
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS knowledge_items (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    body_mdx TEXT,
    ingest_mode TEXT NOT NULL CHECK (ingest_mode IN ('full_text', 'link_only', 'synthesized')),
    source_url TEXT NOT NULL,
    source_name TEXT NOT NULL,
    license TEXT NOT NULL,
    attribution_text TEXT NOT NULL,
    sources_json TEXT NOT NULL,
    fetched_at TEXT NOT NULL,
    etag TEXT,
    last_modified TEXT,
    content_hash TEXT NOT NULL,
    simhash TEXT NOT NULL,
    station_id TEXT NOT NULL CHECK (station_id IN ('chumon', 'bridge', 'pavilion', 'pagoda', 'hondo', 'shoro')),
    module_tag TEXT NOT NULL CHECK (module_tag IN (
        'python-libraries',
        'mathematics',
        'core-ml',
        'deep-learning',
        'agentic-ai',
        'ml-system-design'
    )),
    difficulty TEXT NOT NULL CHECK (difficulty IN ('foundational', 'intermediate', 'advanced')),
    type TEXT NOT NULL CHECK (type IN ('paper', 'library', 'glossary', 'dataset', 'benchmark', 'practice_question')),
    code_snippet TEXT,
    code_verified_at TEXT,
    embedding_json TEXT NOT NULL,
    review_status TEXT NOT NULL DEFAULT 'needs_review' CHECK (review_status IN ('auto', 'needs_review', 'approved', 'removed')),
    tombstone_reason TEXT
);

CREATE INDEX IF NOT EXISTS idx_items_station ON knowledge_items(station_id, review_status);
CREATE INDEX IF NOT EXISTS idx_items_hash ON knowledge_items(content_hash);
CREATE INDEX IF NOT EXISTS idx_items_type ON knowledge_items(type);

CREATE TABLE IF NOT EXISTS ingestion_runs (
    run_id TEXT PRIMARY KEY,
    started_at TEXT NOT NULL,
    finished_at TEXT,
    connector TEXT NOT NULL,
    fetched_count INTEGER NOT NULL DEFAULT 0,
    full_text_count INTEGER NOT NULL DEFAULT 0,
    link_only_count INTEGER NOT NULL DEFAULT 0,
    deduped_count INTEGER NOT NULL DEFAULT 0,
    removed_count INTEGER NOT NULL DEFAULT 0,
    changelog_md TEXT
);

CREATE TABLE IF NOT EXISTS domain_cache (
    url TEXT PRIMARY KEY,
    etag TEXT,
    last_modified TEXT,
    robots_allowed INTEGER NOT NULL DEFAULT 1,
    checked_at TEXT NOT NULL
);
