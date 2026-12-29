/**
 * Automated Search Speed & Accuracy Benchmark (per implementation plan)
 *
 * Loads the full 52,000-entry index into the exact production MedicalSearchEngine,
 * verifies interpreter-critical mishearing / typo / abbreviation test cases,
 * and replays 10,000 realistic misspelled & misheard queries, failing if p95 > 15 ms.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { MedicalSearchEngine } from '../src/search/engine.ts';

function percentile(sorted, p) {
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

// Deterministic PRNG for reproducible benchmarks
function makeRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function mutateTypo(term, rng) {
  const clean = term.toLowerCase().replace(/[^a-z ]/g, '').trim();
  if (clean.length < 4) return clean;
  const mode = Math.floor(rng() * 5);
  const pos = 1 + Math.floor(rng() * (clean.length - 2));

  if (mode === 0) {
    // Delete a letter
    return clean.slice(0, pos) + clean.slice(pos + 1);
  } else if (mode === 1) {
    // Transpose adjacent letters
    return clean.slice(0, pos) + clean[pos + 1] + clean[pos] + clean.slice(pos + 2);
  } else if (mode === 2) {
    // Substitute a nearby phonetic vowel/consonant
    const swaps = { a: 'e', e: 'i', i: 'y', o: 'u', c: 'k', s: 'c', f: 'p', p: 'b', t: 'd', m: 'n' };
    const ch = swaps[clean[pos]] || 'e';
    return clean.slice(0, pos) + ch + clean.slice(pos + 1);
  } else if (mode === 3) {
    // Prefix (mid-typing)
    return clean.slice(0, Math.max(3, Math.min(clean.length - 1, 3 + Math.floor(rng() * 6))));
  } else {
    // Insert duplicate letter
    return clean.slice(0, pos) + clean[pos] + clean.slice(pos);
  }
}

console.log('=== MedTranslate Search Engine Benchmark ===\n');

const coreRaw = fs.readFileSync(path.resolve('public/data/core-index.json'));
const fullRaw = fs.readFileSync(path.resolve('public/data/full-index.json'));
const coreGz = zlib.gzipSync(coreRaw);
const fullGz = zlib.gzipSync(fullRaw);
console.log(`Wire sizes:`);
console.log(`  core-index.json: ${(coreRaw.length / 1e6).toFixed(2)} MB raw | ${(coreGz.length / 1e3).toFixed(0)} KB gzipped`);
console.log(`  full-index.json: ${(fullRaw.length / 1e6).toFixed(2)} MB raw | ${(fullGz.length / 1e6).toFixed(2)} MB gzipped\n`);

const fullData = JSON.parse(fullRaw.toString('utf8'));
const engine = new MedicalSearchEngine();
const buildMs = engine.load(fullData.rows, 'full');
console.log(`Loaded & indexed ${engine.size.toLocaleString()} entries in ${buildMs.toFixed(1)} ms\n`);

// 1. Interpreter Mishearing, Typo & Abbreviation Accuracy Suite
const interpreterCases = [
  // Misheard spoken medical terms (silent letters, split syllables, phonetic spelling)
  { q: 'new monia', expect: 'pneumonia', desc: 'Misheard split silent-pn' },
  { q: 'newmonia', expect: 'pneumonia', desc: 'Misheard silent-pn' },
  { q: 'sore eye a sis', expect: 'psoriasis', desc: 'Misheard split silent-ps' },
  { q: 'soriasis', expect: 'psoriasis', desc: 'Misheard silent-ps' },
  { q: 'zero stomia', expect: 'xerostomia', desc: 'Misheard leading-x as z' },
  { q: 'kole sis tectomy', expect: 'cholecystectomy', desc: 'Misheard split ch->k + y->i' },
  { q: 'colisistectomy', expect: 'cholecystectomy', desc: 'Misheard phonetic spelling' },
  { q: 'an a fill axis', expect: 'anaphylaxis', desc: 'Misheard split ph->f' },
  { q: 'anafilaxis', expect: 'anaphylaxis', desc: 'Misheard ph->f' },
  { q: 'far in jitis', expect: 'pharyngitis', desc: 'Misheard split ph->f g->j' },
  { q: 'esofagus', expect: 'esophagus', desc: 'Misheard ph->f' },
  { q: 'hemoroids', expect: 'hemorrhoid', desc: 'Typo dropped rrh' },
  { q: 'arithmia', expect: 'arrhythmia', desc: 'Misheard rrh + y + th' },
  { q: 'sirosis', expect: 'cirrhosis', desc: 'Misheard c->s + rrh' },
  { q: 'azma', expect: 'asthma', desc: 'Misheard silent th' },
  { q: 'hypertention', expect: 'hypertension', desc: 'Common typo t/s' },
  { q: 'diabetis', expect: 'diabetes', desc: 'Common vowel typo' },
  { q: 'acetominophen', expect: 'acetaminophen', desc: 'Drug vowel typo' },
  { q: 'amoxycillin', expect: 'amoxicillin', desc: 'Drug spelling variant' },
  { q: 'zarelto', expect: 'xarelto', desc: 'Misheard brand drug leading-x' },
  { q: 'elikwis', expect: 'eliquis', desc: 'Misheard brand drug qu->kw' },
  { q: 'ozempik', expect: 'ozempic', desc: 'Misheard brand drug c->k' },
  { q: 'metforman', expect: 'metformin', desc: 'Drug vowel typo' },
  { q: 'SOB', expect: 'sob', desc: 'Exact abbreviation' },
  { q: 'q.i.d.', expect: 'qid', desc: 'Punctuated prescription abbreviation' },
  { q: 'NPO', expect: 'npo', desc: 'Hospital abbreviation' },
  { q: 'CABG', expect: 'cabg', desc: 'Surgical acronym' },
  { q: 'heart attack', expect: 'heart attack', desc: 'Plain-language multi-word synonym' },
  { q: 'high blood pressure', expect: 'high blood pressure', desc: 'Consumer phrase match' },
  { q: 'hyperten', expect: 'hypertension', desc: 'Fast prefix lookup' },
  // Multi-domain OPI/VRI interpreter cases (Courts, Auto/Health Ins., Utilities, Welfare, 911)
  { q: 'suh peena', expect: 'subpoena', desc: 'Misheard legal silent-b' },
  { q: 'sub ro gay shun', expect: 'subrogation', desc: 'Misheard auto insurance term' },
  { q: 'in dite ment', expect: 'indictment', desc: 'Misheard legal silent-c' },
  { q: 'turn a kit', expect: 'tourniquet', desc: 'Misheard 911 trauma term' },
  { q: 'lie heap', expect: 'liheap', desc: 'Misheard utility assistance acronym' },
  { q: 'EOB', expect: 'eob', desc: 'Health insurance abbreviation' },
  { q: 'SNAP', expect: 'snap', desc: 'Welfare program acronym' },
  { q: 'desconexion', expect: 'disconnection', desc: 'Spanish utility lookup' },
  { q: 'lectura de cargos', expect: 'arraignment', desc: 'Spanish court lookup' }
];

console.log('Interpreter Accuracy Checks (Top-5 Hit Rate):');
let passed = 0;
let top1 = 0;
for (const tc of interpreterCases) {
  const res = engine.search(tc.q, 'all', 10);
  const idx = res.hits.findIndex(
    (h) =>
      h.term.toLowerCase().includes(tc.expect) ||
      h.matchedText.toLowerCase().includes(tc.expect) ||
      h.abbrevs.some((a) => a.toLowerCase() === tc.expect)
  );
  const ok = idx >= 0 && idx < 5;
  if (ok) passed++;
  if (idx === 0) top1++;
  const topTerms = res.hits.slice(0, 3).map((h) => `${h.term}[${h.matchKind}]`).join(', ');
  console.log(
    `  ${ok ? '✓' : '✗'} "${tc.q}" (${tc.desc}) -> rank ${idx === -1 ? 'MISS' : idx + 1} | ${res.elapsedMs.toFixed(2)}ms | Top3: ${topTerms}`
  );
}
console.log(`\nAccuracy: ${passed}/${interpreterCases.length} in Top 5 (${top1}/${interpreterCases.length} at #1)\n`);

// 2. 10,000-query latency benchmark
const QUERY_COUNT = 10000;
const rng = makeRng(2026);
const queries = [];
const samplePool = fullData.rows.slice(0, 15000);
for (let i = 0; i < QUERY_COUNT; i++) {
  const row = samplePool[Math.floor(rng() * samplePool.length)];
  queries.push(mutateTypo(row[1], rng));
}

// Warm up JIT
for (let i = 0; i < 300; i++) {
  engine.search(queries[i % queries.length], 'all', 20);
}

const times = new Array(QUERY_COUNT);
const tStart = performance.now();
for (let i = 0; i < QUERY_COUNT; i++) {
  const t0 = performance.now();
  engine.search(queries[i], 'all', 20);
  times[i] = performance.now() - t0;
}
const totalElapsed = performance.now() - tStart;
times.sort((a, b) => a - b);

const mean = times.reduce((a, b) => a + b, 0) / times.length;
const p50 = percentile(times, 50);
const p95 = percentile(times, 95);
const p99 = percentile(times, 99);
const max = times[times.length - 1];

console.log(`Latency across ${QUERY_COUNT.toLocaleString()} misspelled/prefix queries (${engine.size.toLocaleString()} indexed entries):`);
console.log(`  Total : ${totalElapsed.toFixed(0)} ms (${Math.round((QUERY_COUNT / totalElapsed) * 1000).toLocaleString()} queries/sec)`);
console.log(`  Mean  : ${mean.toFixed(2)} ms`);
console.log(`  p50   : ${p50.toFixed(2)} ms`);
console.log(`  p95   : ${p95.toFixed(2)} ms  (target: < 15.00 ms)`);
console.log(`  p99   : ${p99.toFixed(2)} ms`);
console.log(`  Max   : ${max.toFixed(2)} ms`);

if (p95 > 15) {
  console.error(`\n✗ FAIL: p95 latency (${p95.toFixed(2)} ms) exceeded 15 ms target!`);
  process.exit(1);
}
if (passed < interpreterCases.length - 2) {
  console.error(`\n✗ FAIL: Too many interpreter accuracy misses (${passed}/${interpreterCases.length})!`);
  process.exit(1);
}
console.log('\n✓ PASS: Both latency (p95 < 15 ms) and interpreter accuracy targets met!');
