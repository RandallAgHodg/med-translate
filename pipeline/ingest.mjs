/**
 * MedTranslate Data Ingestion Pipeline
 *
 * Downloads and caches authoritative, publicly redistributable medical sources
 * into .cache/raw/ (skipped if already present unless --force is passed):
 *   1. NCI Thesaurus (NCIt) flat TSV  — CC BY 4.0 (~180k clinical concepts)
 *   2. MedlinePlus Health Topics XML  — NLM Public Domain (~1,000+ plain-language topics)
 *   3. NLM Clinical Tables Conditions — NLM Public Domain (2,418 frequency-ranked conditions)
 *   4. NLM Clinical Tables RxTerms    — NLM Public Domain (9,422 frequency-ranked drugs)
 *   5. NLM Clinical Tables Procedures — NLM Public Domain (284 frequency-ranked procedures)
 *   6. NLM SPECIALIST Lexicon LRABR   — NLM Open License (medical abbreviations, optional)
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { unzipSync, gunzipSync } from 'fflate';

const CACHE_DIR = path.resolve('.cache/raw');
const FORCE = process.argv.includes('--force');

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function exists(filePath) {
  try {
    const stat = await fs.stat(filePath);
    return stat.size > 0;
  } catch {
    return false;
  }
}

async function downloadBuffer(url, label) {
  console.log(`  ↓ Downloading ${label}: ${url}`);
  const res = await fetch(url, {
    headers: { 'User-Agent': 'MedTranslate-Dictionary-Builder/1.0' }
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  const ab = await res.arrayBuffer();
  return new Uint8Array(ab);
}

async function ingestNCIt() {
  const outPath = path.join(CACHE_DIR, 'ncit_thesaurus.txt');
  if (!FORCE && (await exists(outPath))) {
    console.log('✓ NCIt already cached:', outPath);
    return;
  }
  const zipBuf = await downloadBuffer(
    'https://evs.nci.nih.gov/ftp1/NCI_Thesaurus/Thesaurus.FLAT.zip',
    'NCI Thesaurus (CC BY 4.0)'
  );
  console.log(`  ⚙ Extracting NCIt zip (${(zipBuf.byteLength / 1e6).toFixed(1)} MB)...`);
  const entries = unzipSync(zipBuf);
  const firstKey = Object.keys(entries).find((k) => k.endsWith('.txt')) || Object.keys(entries)[0];
  await fs.writeFile(outPath, entries[firstKey]);
  console.log(`✓ NCIt saved (${(entries[firstKey].byteLength / 1e6).toFixed(1)} MB)`);
}

async function ingestMedlinePlus() {
  const outPath = path.join(CACHE_DIR, 'medlineplus_topics.xml');
  if (!FORCE && (await exists(outPath))) {
    console.log('✓ MedlinePlus already cached:', outPath);
    return;
  }
  const indexHtml = await (await fetch('https://medlineplus.gov/xml.html')).text();
  const zipMatch = indexHtml.match(/href="(https:\/\/medlineplus\.gov\/xml\/mplus_topics_compressed_[^"]+\.zip)"/i);
  const xmlMatch = indexHtml.match(/href="(https:\/\/medlineplus\.gov\/xml\/mplus_topics_[^"]+\.xml)"/i);

  if (zipMatch) {
    const zipBuf = await downloadBuffer(zipMatch[1], 'MedlinePlus Health Topics XML (compressed)');
    const entries = unzipSync(zipBuf);
    const key = Object.keys(entries).find((k) => k.endsWith('.xml')) || Object.keys(entries)[0];
    await fs.writeFile(outPath, entries[key]);
    console.log(`✓ MedlinePlus XML saved (${(entries[key].byteLength / 1e6).toFixed(1)} MB)`);
  } else if (xmlMatch) {
    const xmlBuf = await downloadBuffer(xmlMatch[1], 'MedlinePlus Health Topics XML');
    await fs.writeFile(outPath, xmlBuf);
    console.log(`✓ MedlinePlus XML saved (${(xmlBuf.byteLength / 1e6).toFixed(1)} MB)`);
  } else {
    throw new Error('Could not find MedlinePlus XML link on medlineplus.gov/xml.html');
  }
}

async function fetchClinicalTableAll(endpoint, extraFields, outFile, label) {
  const outPath = path.join(CACHE_DIR, outFile);
  if (!FORCE && (await exists(outPath))) {
    console.log(`✓ ${label} already cached:`, outPath);
    return;
  }

  console.log(`  ↓ Fetching ${label} from NLM Clinical Tables...`);
  const pageSize = 500;
  let offset = 0;
  let total = Infinity;
  const rows = [];

  while (offset < total && offset < 7500) {
    const url = `https://clinicaltables.nlm.nih.gov/api/${endpoint}/v3/search?terms=&count=${pageSize}&maxList=${pageSize}&offset=${offset}&ef=${encodeURIComponent(extraFields)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (res.status === 400 && offset > 0) break;
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    const data = await res.json();
    total = data[0];
    const codes = data[1] || [];
    const extras = data[2] || {};
    const display = data[3] || [];

    if (codes.length === 0) break;

    for (let i = 0; i < codes.length; i++) {
      const rec = {
        rank: offset + i + 1,
        code: codes[i],
        display: display[i] || []
      };
      for (const field of Object.keys(extras)) {
        rec[field] = extras[field][i];
      }
      rows.push(rec);
    }

    offset += codes.length;
    if (offset % 2500 === 0 || offset >= total) {
      console.log(`    ... ${label}: ${rows.length} / ${total}`);
    }
  }

  await fs.writeFile(outPath, JSON.stringify(rows));
  console.log(`✓ ${label} saved (${rows.length} records)`);
}

/**
 * Minimal tar extractor for finding a single file (LRABR) inside LEX.tgz
 */
function extractFileFromTar(tarBytes, targetSuffix) {
  let offset = 0;
  const decoder = new TextDecoder('ascii');
  while (offset + 512 <= tarBytes.length) {
    const nameRaw = decoder.decode(tarBytes.subarray(offset, offset + 100)).replace(/\0.*$/, '');
    if (!nameRaw) break;
    const sizeOctal = decoder.decode(tarBytes.subarray(offset + 124, offset + 136)).replace(/\0.*$/, '').trim();
    const size = parseInt(sizeOctal || '0', 8);
    const dataStart = offset + 512;
    if (nameRaw.endsWith(targetSuffix) && size > 0) {
      return tarBytes.subarray(dataStart, dataStart + size);
    }
    offset = dataStart + Math.ceil(size / 512) * 512;
  }
  return null;
}

async function ingestSpecialistAbbreviations() {
  const outPath = path.join(CACHE_DIR, 'specialist_lrabr.txt');
  if (!FORCE && (await exists(outPath))) {
    console.log('✓ SPECIALIST LRABR already cached:', outPath);
    return;
  }
  try {
    const tgzBuf = await downloadBuffer(
      'https://data.lhncbc.nlm.nih.gov/public/lsg/lexicon/2026/release/LEX.tgz',
      'NLM SPECIALIST Lexicon 2026 (LRABR abbreviations)'
    );
    console.log(`  ⚙ Decompressing LEX.tgz (${(tgzBuf.byteLength / 1e6).toFixed(1)} MB) to extract LRABR...`);
    const tarBytes = gunzipSync(tgzBuf);
    const lrabr = extractFileFromTar(tarBytes, '/LRABR') || extractFileFromTar(tarBytes, 'LRABR');
    if (lrabr) {
      await fs.writeFile(outPath, lrabr);
      console.log(`✓ SPECIALIST LRABR saved (${(lrabr.byteLength / 1e6).toFixed(2)} MB)`);
    } else {
      console.warn('⚠ LRABR not found inside LEX.tgz; continuing with NCIt + curated abbreviations.');
    }
  } catch (err) {
    console.warn(`⚠ Could not fetch SPECIALIST LEX.tgz (${err.message}); continuing with NCIt + curated abbreviations.`);
  }
}

async function main() {
  const t0 = performance.now();
  await ensureDir(CACHE_DIR);
  console.log('=== MedTranslate Data Ingestion ===');

  await Promise.all([
    ingestNCIt(),
    ingestMedlinePlus(),
    fetchClinicalTableAll(
      'conditions',
      'primary_name,consumer_name,synonyms,word_synonyms,icd10cm,info_link_data',
      'nlm_conditions.json',
      'NLM Conditions'
    ),
    fetchClinicalTableAll(
      'rxterms',
      'DISPLAY_NAME,SYNONYMS,STRENGTHS_AND_FORMS,SXDG_NAME,ROUTE,RXCUIS',
      'nlm_rxterms.json',
      'NLM RxTerms'
    ),
    fetchClinicalTableAll(
      'procedures',
      'key_id,consumer_name,primary_name,synonyms,info_link_data',
      'nlm_procedures.json',
      'NLM Procedures'
    )
  ]);

  // SPECIALIST LEX.tgz is ~1.06 GB; opt-in via --with-specialist
  if (process.argv.includes('--with-specialist')) {
    await ingestSpecialistAbbreviations();
  } else {
    console.log('ℹ Skipping 1 GB SPECIALIST LEX.tgz (pass --with-specialist to include); using NCIt + Curated Clinical Abbreviations.');
  }

  console.log(`=== Ingestion complete in ${((performance.now() - t0) / 1000).toFixed(1)}s ===`);
}

main().catch((err) => {
  console.error('Ingestion failed:', err);
  process.exit(1);
});
