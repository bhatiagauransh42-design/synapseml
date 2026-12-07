# SynapseML Offline Ingestion Worker

Standalone Python 3.13 pipeline (`ingest/`) that populates `ingest/temple_kb.db` and exports `src/data/scrolls.generated.json` for Next.js. Never runs inside the Next.js request path.

## Commands
- Sample 20-item run: `python ingest/run_ingest.py --sample 20`
- Approve an item: `python ingest/run_ingest.py --approve-id <id>`
- Tombstone on license change: `python ingest/run_ingest.py --remove-id <id> --reason "License changed"`

## Weekly Schedule (Windows Task Scheduler)
Register a weekly refresh (Sundays 03:00 local) with:
`schtasks /Create /SC WEEKLY /D SUN /TN "SynapseML-Weekly-Ingest" /TR "python E:\mlops\ingest\run_ingest.py --sample 50" /ST 03:00 /F`
