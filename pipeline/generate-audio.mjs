/**
 * Phase 3 Optional Batch Audio Generator (Google Cloud TTS SSML with IPA -> MP3)
 *
 * Generates studio-quality, consistent MP3 pronunciation files using exact IPA
 * phonetic markup (<phoneme alphabet="ipa" ph="...">) so medical words are
 * pronounced accurately across all devices and stored in Cloudflare R2.
 *
 * Usage:
 *   GOOGLE_TTS_API_KEY=... node pipeline/generate-audio.mjs --limit 500 --out .cache/audio
 *   # Then upload .cache/audio/ to your Cloudflare R2 bucket and set AUDIO_BASE_URL in build-dictionary.mjs
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const API_KEY = process.env.GOOGLE_TTS_API_KEY;
const LIMIT_ARG = process.argv.indexOf('--limit');
const LIMIT = LIMIT_ARG !== -1 ? Number(process.argv[LIMIT_ARG + 1]) : 100;
const OUT_ARG = process.argv.indexOf('--out');
const OUT_DIR = path.resolve(OUT_ARG !== -1 ? process.argv[OUT_ARG + 1] : '.cache/audio');

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function synthesizeEntry(term, ipa) {
  const cleanTerm = term.replace(/\s*\([^)]*\)\s*$/g, '').trim();
  const cleanIpa = (ipa || '').replace(/^\/|\/$/g, '').trim();
  const ssml = cleanIpa
    ? `<speak><phoneme alphabet="ipa" ph="${escapeXml(cleanIpa)}">${escapeXml(cleanTerm)}</phoneme></speak>`
    : `<speak>${escapeXml(cleanTerm)}</speak>`;

  const res = await fetch(
    `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(API_KEY)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input: { ssml },
        voice: { languageCode: 'en-US', name: 'en-US-Neural2-F' },
        audioConfig: { audioEncoding: 'MP3', speakingRate: 0.95 }
      })
    }
  );
  if (!res.ok) {
    throw new Error(`TTS HTTP ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  return Buffer.from(json.audioContent, 'base64');
}

async function main() {
  if (!API_KEY) {
    console.log('Set GOOGLE_TTS_API_KEY to generate pre-rendered MP3 audio files for R2.');
    console.log('Example: $env:GOOGLE_TTS_API_KEY="..."; node pipeline/generate-audio.mjs --limit 1000');
    process.exit(0);
  }

  const coreRaw = await fs.readFile(path.resolve('public/data/core-index.json'), 'utf8');
  const core = JSON.parse(coreRaw);
  const rows = core.rows.slice(0, LIMIT);

  console.log(`Generating MP3 audio for top ${rows.length} entries -> ${OUT_DIR}`);
  let done = 0;

  for (const row of rows) {
    const [id, term, , , , , ipa] = row;
    const num = id.replace(/^t_/, '');
    const sub = num.slice(0, 2);
    const outFile = path.join(OUT_DIR, sub, `${num}.mp3`);
    await fs.mkdir(path.dirname(outFile), { recursive: true });
    try {
      await fs.access(outFile);
      done++;
      continue;
    } catch {
      // generate
    }
    const mp3 = await synthesizeEntry(term, ipa);
    await fs.writeFile(outFile, mp3);
    done++;
    if (done % 25 === 0 || done === rows.length) {
      console.log(`  ✓ ${done}/${rows.length}`);
    }
  }
  console.log('Done! Upload the output folder to Cloudflare R2 and set AUDIO_BASE_URL when building.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
