# SynapseML Knowledge Base Pipeline (`/scripts`)

Re-runnable, polite, Zod-validated pipeline that fetches open ML metadata, indexes original MDX study notes from `/content/notes/*.mdx` and core lessons, builds `/data/*.json` + a static `MiniSearch` full-text index, and outputs `scripts/reports/coverage-report.md`.

## Environment Setup
Copy `.env.example` to `.env` (git-ignored) and optionally populate:
- `GITHUB_TOKEN`: unlocks 5,000 req/hr for `scripts/fetch/github.ts` (`500+` repos)
- `KAGGLE_USERNAME` & `KAGGLE_KEY`: unlocks official Kaggle API (`300+` datasets, notebooks, competitions)
- `YOUTUBE_API_KEY`: unlocks YouTube Data API v3 playlists
- `KB_CONTACT_EMAIL`: sent in polite `User-Agent` headers

## Commands
- `npm run kb:refresh` — Run all source fetchers + Zod normalize + dedupe + `/data/*.json` + static search index + coverage report
- `npm run kb:build-index` — Rebuild `/data/*.json`, MiniSearch index, and coverage report from cached raw JSON & `/content/notes/*.mdx` without re-fetching APIs
- `npm run test:kb` — Run schema validation, URL normalization, fuzzy dedupe, and stale-repo unit tests

## Adding a New Fetcher
1. Create `scripts/fetch/<source>.ts` exporting an async fetcher using `politeFetchText` from `../lib/http.ts`.
2. Return items conforming to `ResourceItemSchema` (`src/lib/kb-schema.ts`) and write raw output to `scripts/raw/<source>.json`.
3. Never store copyrighted full text unless license is permissive (`MIT`, `Apache-2.0`, `CC-BY*`, `BSD-*`, `CC0-1.0`).
4. Call the new fetcher inside `scripts/run-all.ts` and re-run `npm run kb:refresh`.
