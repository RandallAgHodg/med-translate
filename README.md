# MedTranslate — Ultra-Fast Bilingual Reference for Live Interpreters

Zero-framework vanilla TypeScript + Vite web app built for medical and OPI/VRI interpreters who need sub-millisecond English↔Spanish lookups, broken-down phonetic pronunciations, audio playback, live-call quick phrases, and typo/mishearing-tolerant search — even offline.

## Highlights

- **53,000+ bilingual entries across 7 live-call domains**:
  - **Doctors, Clinics & Hospitals** — NCI Thesaurus (CC BY 4.0), MedlinePlus (Public Domain), NLM Conditions/Procedures/RxTerms, clinical abbreviations (`SOB`, `PRN`, `QID`, `NPO`, `CABG`, `CVA`, `PE`), plus hospital intake, discharge, scheduling, consent, pharmacy, and billing terms
  - **Utility Companies** — electric, natural gas, water/sewer, telecom, billing, outages, shut-offs, reconnections, meters, pilot lights, gas leaks, `LIHEAP`, medical baseline
  - **Health Care Insurance** — `HMO`, `PPO`, `EPO`, `EOB`, `COBRA`, `CHIP`, `COB`, deductible, copay, coinsurance, out-of-pocket maximum, prior authorization, formulary, appeals
  - **Auto Insurance** — liability, bodily injury (`BI`), property damage (`PD`), collision, comprehensive, `UM`/`UIM`, `PIP`, `MedPay`, adjusters, total loss (`ACV`), subrogation, lienholder, `SR-22`, `VIN`
  - **Welfare Agencies & Social Services** — `SNAP`, `EBT`, `WIC`, `TANF`, `SSI`, `SSDI`, Section 8, recertification, Notice of Action (`NOA`), fair hearings, overpayments, recoupment, sanctions, `CPS`/`APS`
  - **Courts & Legal** — arraignment, bail, bond, plea, no contest, probation vs. parole, subpoena, summons, bench warrant, restraining order (`TRO`), eviction/unlawful detainer, custody, `FTA`, `ROR`, Miranda rights
  - **911 Departments & Emergency Dispatch** — cross streets, unconscious/agonal breathing, CPR compressions, Heimlich, direct pressure, tourniquet, overdose/Narcan, domestic violence, armed suspect, entrapment, carbon monoxide, `EMS`/`EMT`/`GSW`/`MVA`/`DOA`
- **Call Mode Switcher (`Alt+1`–`Alt+8`)**: Switch instantly to the active call type to browse top terms for that domain and prioritize ambiguous terms (`hearing`, `claim`, `notice`, `PD`, `PA`, `OOP`, `discharge`, `deductible`) while still keeping cross-domain lookups reachable (or toggle strict `Only [Domain]` filtering).
- **Live Call Phrases Panel (`Alt+P`)**: Ready-to-read EN↔ES call scripts for all 7 call types with inline search, EN/ES audio playback, and one-click Spanish copy — without blocking the main search bar.
- **Interpreter Notes & Live Examples**: Disambiguation callouts for false friends and high-stakes distinctions (e.g., *comprehensive ≠ full coverage*, *probation vs. parole*, *notary public ≠ abogado*, *delinquent ≠ delincuente*, *hospital discharge ≠ bodily discharge*) plus EN↔ES example sentences.
- **Blazing-fast in-browser Web Worker search**:
  - **Two-tier loading**: Tier-1 Core index (7,500 most common terms including all 7 curated call-domain glossaries) loads immediately; Tier-2 Full index (53,000 entries) hydrates silently in the background.
  - **Mishearing rescue**: Handles silent letters and spoken splits across both medical and legal/insurance/utility terms (`"new monia"` → *Pneumonia*, `"suh peena"` → *Subpoena*, `"sub ro gay shun"` → *Subrogation*, `"in dite ment"` → *Indictment*, `"turn a kit"` → *Tourniquet*, `"lie heap"` → *LIHEAP*).
  - **Look-alike / Sound-alike (LASA) guard**: Surfaces phonetic and spelling neighbors directly in every entry card.
- **Pronunciation Studio**: Syllable-by-syllable visual breakdown with stressed syllables highlighted, IPA transcription, Normal (1.0×) and Slow (0.68×) English + Spanish audio playback, voice selection, and ready-to-enable R2 MP3 audio playback.
- **Keyboard-first**: `/` focus search, `Alt+1`–`Alt+8` switch Call Mode, `Alt+P` toggle Call Phrases, `↑`/`↓` navigate, `Ctrl+Space` play audio, `Ctrl+Shift+Space` play slowly, `Esc` clear.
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
