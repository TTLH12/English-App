# Dictionary Importer Guide

Lexi. separates the app into:
1. **Built-in compact core (~65 rich sample words)** for instant, tiny download size across Android, iOS, and Web.
2. **Expandable open-source dictionary** (5,000–100,000+ words) generated via `import-dictionary.ts`.

## Recommended Legal Open Datasets
- **Kaikki / Wiktextract** (English Wiktionary JSONL dump): definitions, IPA (UK/US), parts of speech, inflections (`went` → `go`), examples.
- **WordNet**: synonyms, antonyms, semantic hierarchy.
- **CMU Pronouncing Dictionary**: phonetic stress verification.

> **Do NOT scrape commercial dictionaries** (Cambridge, Oxford, Longman, etc.).

## How to Run (Windows PowerShell / CMD)
1. Download an open JSONL file and place it in `scripts/data/english.jsonl`.
2. Run with Node.js 24+ (native TypeScript stripping):
   ```powershell
   node --experimental-strip-types scripts/import-dictionary.ts scripts/data/english.jsonl scripts/data/dictionary-compact.json 5000
   ```
3. Notice the output includes both `words` and `lemmaMap` so tapping inflected words (`studies`, `went`, `better`) in Reading lessons resolves cleanly back to their base word.

## Scaling Tip: Split Two Databases
When moving to large offline mobile packs with `expo-sqlite`:
- `dictionary.db`: **read-only**, safe to replace/update when you fix Vietnamese meanings or expand words.
- `user_data.db`: **read-write**, stores `review_logs`, `bookmarks`, `mistakes`, and `daily_stats` so users never lose SRS progress.
