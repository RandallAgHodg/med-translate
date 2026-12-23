# MedTranslate — Ultra-Fast Medical Dictionary for Interpreters

Zero-framework vanilla TypeScript + Vite web app built for medical interpreters and translators who need sub-millisecond lookups, broken-down phonetic pronunciations, audio playback, and typo/mishearing-tolerant search — even offline on hospital Wi-Fi.

## Highlights

- **52,000+ clinical entries** merged from authoritative public sources:
  - **NCI Thesaurus (NCIt)** (CC BY 4.0) — clinical conditions, procedures, anatomy, drugs, devices
  - **MedlinePlus Health Topics (NLM)** (Public Domain) — plain-language patient summaries & Spanish equivalents
  - **NLM Clinical Tables (Conditions, Procedures, RxTerms / RxNorm)** (Public Domain) — frequency-ranked diagnoses, procedures, and generic/brand medications with dosage forms
  - **Clinical Abbreviations & Acronyms** — curated hospital/pharmacy/ER abbreviations (`SOB`, `PRN`, `QID`, `NPO`, `CABG`, `CVA`, `PE`, etc.) plus promoted clinical acronyms
- **Blazing-fast in-browser Web Worker search** (0.76 ms median, 2.00 ms p95 across 10,000 misspelled/prefix queries on all 52,000 entries):
  - **Two-tier loading**: Tier-1 Core index (6,500 most common terms, ~369 KB gzipped) loads immediately; Tier-2 Full index (52,000 entries, ~3.3 MB gzipped) hydrates silently in the background.
  - **Mishearing rescue**: Handles Greek/Latin silent letters and spoken splits (`"new monia"` → *Pneumonia*, `"sore eye a sis"` → *Psoriasis*, `"kole sis tectomy"` → *Cholecystectomy*, `"zero stomia"` → *Xerostomia*, `"an a fill axis"` → *Anaphylaxis*, `"elikwis"` → *Eliquis*).
  - **Look-alike / Sound-alike (LASA) guard**: Surfaces phonetic and spelling neighbors directly in every entry card.
- **Pronunciation Studio**: Syllable-by-syllable visual breakdown with stressed syllables highlighted, IPA transcription, Normal (1.0×) and Slow (0.68×) audio playback, voice selection, and ready-to-enable R2 MP3 audio playback.
- **Keyboard-first**: `/` focus search, `↑`/`↓` navigate, `Ctrl+Space` play audio, `Ctrl+Shift+Space` play slowly, `Esc` clear.
- **Offline PWA**: Service Worker caches the app shell, indexes, and visited detail shards locally.

## Commands

```bash
# Install dev dependencies (zero runtime framework dependencies)
npm install

# Download raw datasets (NCIt, MedlinePlus, NLM Conditions/RxTerms/Procedures)
# Pass --with-specialist to also include the 1 GB NLM SPECIALIST Lexicon
npm run data:ingest

# Merge, filter, rank, generate pronunciations, shard details, and build indexes
npm run data:build

# Run unit tests and 10,000-query latency + accuracy benchmark
npm test
npm run bench

# Start local dev server
npm run dev

# Type-check and build production static site -> dist/
npm run build
```

## Deploying to Cloudflare Workers (Free Static Assets)

The build outputs a pure static site to `dist/` with [wrangler.jsonc](./wrangler.jsonc) and [public/_headers](./public/_headers) preconfigured:

### Automatic deploys (Cloudflare Workers Builds + GitHub)
1. Push this repo to GitHub.
2. In **Cloudflare Dashboard → Workers & Pages → Create → Import a repository**, connect this repo with:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`

### Manual CLI deploy
```bash
npm run deploy
```

### Optional Phase 3: Pre-generated Studio Audio (Google Cloud TTS → Cloudflare R2)

```bash
GOOGLE_TTS_API_KEY="your-key" node pipeline/generate-audio.mjs --limit 5000 --out .cache/audio
# Upload .cache/audio/ to your public R2 bucket, then rebuild with:
AUDIO_BASE_URL="https://audio.yourdomain.com" npm run data:build
```
