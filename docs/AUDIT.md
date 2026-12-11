# SynapseML Repository Audit (Phase 0)

Generated on branch `feat/courses-v2` (from `master` at `1cc940b`).

---

## 1. Directory Inventory

| Directory | Contents | Count / Role |
|---|---|---|
| `content/aefs/` | MIT-licensed lessons & quizzes synced from `rohitg00/ai-engineering-from-scratch` (`scripts/sync_aefs_content.ts`) + portal README JSON (`aefs-course-portal.json`) | 868 JSON files |
| `content/notes/` | Original authored MDX study notes across 6 modules | 180 `.mdx` files |
| `src/content/` | Core 17 temple-station MDX lessons (`agentic-ai`, `core-ml`, `deep-learning`, `mathematics`, `ml-system-design`, `python-libraries`) | 17 `.mdx` files |
| `data/` | Compiled knowledge hub artifacts: `resources.json` (`2164` items), `notes.json` (`197`), `paths.json` (`11`), `meta.json`, `search-index.json` | 5 JSON artifacts |
| `ingest/` | Offline Python 3.13 ingestion worker (`run_ingest.py`, `schema.sql`, `temple_kb.db` with `84` `knowledge_items`, `57` cached domains, `2` runs) and connectors (`arxiv`, `github`, `huggingface`, `official_docs`, `openalex`, `synthesizer`, `wikipedia`) | 16 Python files + SQLite DB |
| `scripts/` | Node/TS knowledge-hub pipeline (`run-all.ts`, `generate.ts`, `author_notes.ts`, `sync_aefs_content.ts`, `fetch/*`, `notes-bank/*`, `raw/*`, `tests/*`, `reports/*`) + `sanctum_key.py` | ~35 scripts/data files |
| `src/app/` | Next.js 16.5 App Router routes: `/`, `/concepts/[slug]`, `/curriculum`, `/doorway-cinema`, `/explore`, `/forge`, `/paths`, `/playground`, `/resources`, `/resources/[id]`, `/sanctum`, `/stations/[id]`, `/topics/[category]/[slug]` | 13 route groups |
| `src/data/` | `curriculum.ts` (6 legacy modules / 17 lessons), `resources.ts`, `concepts/` (48 TypeScript-defined interactive concepts + `curriculum-map.ts`) | 14 files |
| `temple-renderer/` | Vendored Three.js Golden Temple renderer (world, lighting, post-processing, shots, tools) | 123 files |
| `public/` | Temple panoramas (`panos/`), flight clips (`flights/`), models (`models/`), sanctum textures (`sanctum/`), `kb/quick-index.json`, and `workers/pyodide-worker.js` | Static assets |

---

## 2. Configured APIs, Connectors & Environment Keys

From `.env.example`, `.env`, `ingest/connectors/`, and `scripts/fetch/`:

| Source / API | Env Key(s) | Status in `.env` | Pipeline / Connector |
|---|---|---|---|
| GitHub REST/GraphQL API | `GITHUB_TOKEN` | **SET** | `scripts/fetch/github.ts` (`743` raw -> `602` in `resources.json`) & `ingest/connectors/github.py` |
| Kaggle API | `KAGGLE_USERNAME`, `KAGGLE_KEY` | **SET** | `scripts/fetch/kaggle.ts` (`132` raw -> `125` in `resources.json` incl. `12` Kaggle Learn) |
| YouTube Data API v3 | `YOUTUBE_API_KEY` | **SET** | `scripts/fetch/videos_courses.ts` (`16` raw -> `5` videos + curated courses) |
| Polite Crawler Identity | `KB_CONTACT_EMAIL` | **SET** | `scripts/lib/http.ts` & `ingest/core/http_client.py` |
| OpenAlex & Crossref | None required | **ACTIVE** | `scripts/fetch/papers.ts` (`190` OpenAlex) & `ingest/connectors/openalex.py` |
| Hugging Face Hub & Daily Papers | None required | **ACTIVE** | `scripts/fetch/huggingface.ts` (`90` raw -> `87` HF Hub, `44` Daily Papers/arXiv) & `ingest/connectors/huggingface.py` |
| arXiv OAI-PMH / API | None required | **ACTIVE** | `ingest/connectors/arxiv.py` |
| AI Engineering from Scratch (MIT) | None required | **ACTIVE** | `scripts/fetch/ai_engineering_scratch.ts` + `scripts/sync_aefs_content.ts` (`1024` raw -> `861` in `resources.json`, `868` files in `content/aefs/`) |
| Curated Blogs & Official Docs | None required | **ACTIVE** | `scripts/fetch/blogs_docs.ts` (`29` raw: Lil'Log, Jay Alammar, Distill, Raschka, Chip Huyen, PyTorch, scikit-learn, LangGraph, MCP) & `ingest/connectors/official_docs.py` |
| Semantic Scholar API | `SEMANTIC_SCHOLAR_API_KEY` | **EMPTY** (unauthenticated fallback used) | `scripts/fetch/papers.ts` |
| OpenAI / Gemini Batch Summarizers | `OPENAI_API_KEY`, `GEMINI_API_KEY` | **EMPTY (UNUSED)** | Configured in `.env.example`; not called at runtime |
| Wikipedia / Wikidata Connector | `KB_CONTACT_EMAIL` | **CONFIGURED / UNWIRED TO HUB** | `ingest/connectors/wikipedia.py` populates `ingest/temple_kb.db` (`84` items), but `temple_kb.db` is NOT merged into `data/resources.json` or the Next.js Concept Engine |

---

## 3. Duplications, Gaps & Broken / Incomplete Wiring

1. **Three Parallel Curriculum Models (Duplication):**
   - `src/content/` + `src/data/curriculum.ts`: 6 modules, 17 station lessons.
   - `content/notes/` + `data/notes.json`: 180 original MDX notes.
   - `src/data/concepts/` (`48` concepts): 8-track TypeScript-only Concept Engine (cannot currently scale to hundreds of MDX-based lessons cleanly, and has no C++ runner or server-side judge).
   - **Action (Phase 1):** Unify into `content/courses/<course>/<NN-module>/<NN-lesson>/lesson.mdx` + `questions.json` across `ml`, `quant`, and `cp` while keeping existing routes working and migrating content cleanly.

2. **Unused / Unmerged Sources:**
   - `ingest/temple_kb.db` (`84` items from `arxiv.py`, `wikipedia.py`, `official_docs.py`, `openalex.py`, `huggingface.py`, `github.py`) is isolated in `ingest/` and not fed into the unified course taxonomy.
   - `scripts/raw/ai_engineering_paths.paths.json` (`13` paths) and `compare/*.md` recently pulled in `scripts/.cache/aefs-repo` are not yet mapped into `ml` / `cp` / `quant` courses.
   - **Competitive Programming (CP) Gap:** `data/resources.json` and `content/notes/` focus heavily on ML/AI and Quant (`part6_quant_crypto_cp.ts` has introductory CP notes), lacking a full CSES-ordered CP curriculum (`efficiency`, `sorting-searching`, `data-structures`, `dp`, `graphs`, `trees`, `range-queries`, `math`, `strings`, `geometry`, `advanced`) and lacking a local `g++` C++ runner.
   - **Pyodide Offline Gap:** `public/workers/pyodide-worker.js` loads Pyodide from CDN (`cdn.jsdelivr.net`) rather than self-hosting from npm/local static assets.
   - **Secrets / Hygiene:** `.env` exists locally (properly gitignored, never committed). `.env.example` needs `ENABLE_LOCAL_RUNNER`, `SUBMISSIONS_STORE`, and `SUBMISSIONS_API_URL` documented for Phase 4.

3. **Duplicate / Overlapping Items:**
   - `scripts/generate.ts` already merged `182` duplicates across `scripts/raw/*.json`, but `content/aefs/` (`868` JSON files) vs `data/resources.json` (`861` AEFS entries) has 7 unindexed files (e.g. `aefs-course-portal.json` + newly synced cert/compare files).
   - Several foundational Python & math topics exist simultaneously in `src/content/`, `content/notes/`, and `src/data/concepts/`. Phase 1's canonical-URL + title-similarity deduplicator will map them cleanly and emit `scripts/reports/courses-orphan-duplicate.md`.

---

## 4. Source-to-Course Taxonomy Mapping (Phases 1–3)

| Source | Target Course(s) | Target Modules |
|---|---|---|
| `src/data/concepts/` (Python, DSA, NumPy/Pandas, Math, Classical ML, DL, LLMs/MLOps, Quant) | `ml`, `quant`, `cp` | Shared `00-foundations`, `ml/*`, `quant/*`, `cp/dp`, `cp/graphs` |
| `content/aefs/` & `scripts/raw/ai_engineering_scratch.json` | `ml` | `00-foundations`, `neural-nets`, `transformers-llms`, `mlops`, `agentic-ai` |
| `content/notes/` (`part1`–`part6`) & `src/content/` (17 station lessons) | `ml`, `quant`, `cp` | All matching modules across the 3 courses |
| `scripts/raw/github.json` (`743`), `huggingface.json` (`90`), `papers.json` (`240`) | `ml`, `quant` | Deep learning, transformers, LLMs, RL, MLOps, ML for finance |
| `scripts/raw/kaggle.json` (`132`), `courses_videos.json` (`16`), `blogs_docs.json` (`29`) | `ml`, `quant`, `cp` | Foundations, classical ML, evaluation, time series, optimization |
| `ingest/temple_kb.db` (`84` items incl. Wikipedia glossary & arXiv) | `ml`, `quant` | Theory glossary links & canonical citations on lessons |
| CSES Problem Set topic taxonomy (curated original guides + problem links) | `cp` | `00-foundations`, `01-cpp-basics`, `02-efficiency` → `11-advanced` |
