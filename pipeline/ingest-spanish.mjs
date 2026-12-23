/**
 * Fetches authoritative CC0 Spanish medical terminology mappings from Wikidata SPARQL
 * matched directly to our official medical identifiers:
 *   1. NCI Thesaurus ID (wdt:P1748) -> Spanish label + English label
 *   2. MeSH Descriptor ID (wdt:P486) -> Spanish label + English label
 *   3. RxNorm ID (wdt:P3345) / WHO INN (wdt:P2275) -> Spanish drug name + English drug name
 *   4. ICD-10 (wdt:P494 / wdt:P4229) -> Spanish disease name + English disease name
 *
 * Output: .cache/raw/wikidata_es.json
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_PATH = path.resolve('.cache/raw/wikidata_es.json');
const FORCE = process.argv.includes('--force');

async function runSparql(query, label) {
  console.log(`  ↓ Querying Wikidata SPARQL: ${label}...`);
  const url = `https://query.wikidata.org/sparql?query=${encodeURIComponent(query)}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/sparql-results+json',
      'User-Agent': 'MedTranslate-Dictionary-Builder/1.0 (https://github.com/med-translate)'
    },
    signal: AbortSignal.timeout(45000)
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${label}: ${(await res.text()).slice(0, 200)}`);
  }
  const json = await res.json();
  const rows = json?.results?.bindings || [];
  console.log(`  ✓ ${label}: ${rows.length.toLocaleString()} mappings`);
  return rows;
}

async function main() {
  if (!FORCE) {
    try {
      const stat = await fs.stat(OUT_PATH);
      if (stat.size > 1000) {
        console.log('✓ Wikidata Spanish mappings already cached:', OUT_PATH);
        return;
      }
    } catch {
      // fetch
    }
  }

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  const t0 = performance.now();

  const byNcit = {};
  const byEn = {};
  const byIcd10 = {};

  // 1. NCI Thesaurus ID -> Spanish label (+ optional English label)
  try {
    const ncitRows = await runSparql(
      `SELECT ?ncit ?esLabel ?enLabel WHERE {
        ?item wdt:P1748 ?ncit ;
              rdfs:label ?esLabel .
        FILTER(LANG(?esLabel) = "es")
        OPTIONAL { ?item rdfs:label ?enLabel . FILTER(LANG(?enLabel) = "en") }
      }`,
      'NCI Thesaurus (P1748) -> Spanish'
    );
    for (const r of ncitRows) {
      const code = r.ncit?.value?.trim();
      const es = r.esLabel?.value?.trim();
      const en = r.enLabel?.value?.trim();
      if (code && es && !byNcit[code]) byNcit[code] = es;
      if (en && es) {
        const k = en.toLowerCase();
        if (!byEn[k]) byEn[k] = es;
      }
    }
  } catch (err) {
    console.warn(`  ⚠ NCIt SPARQL warning: ${err.message}`);
  }

  // 2. MeSH Descriptor ID -> English & Spanish labels
  try {
    const meshRows = await runSparql(
      `SELECT ?enLabel ?esLabel WHERE {
        ?item wdt:P486 ?mesh ;
              rdfs:label ?esLabel ;
              rdfs:label ?enLabel .
        FILTER(LANG(?esLabel) = "es" && LANG(?enLabel) = "en")
      }`,
      'MeSH Descriptors (P486) -> EN/ES'
    );
    for (const r of meshRows) {
      const en = r.enLabel?.value?.trim();
      const es = r.esLabel?.value?.trim();
      if (en && es) {
        const k = en.toLowerCase();
        if (!byEn[k]) byEn[k] = es;
      }
    }
  } catch (err) {
    console.warn(`  ⚠ MeSH SPARQL warning: ${err.message}`);
  }

  // 3. RxNorm ID -> English & Spanish drug names
  try {
    const rxRows = await runSparql(
      `SELECT ?enLabel ?esLabel WHERE {
        ?item wdt:P3345 ?rx ;
              rdfs:label ?esLabel ;
              rdfs:label ?enLabel .
        FILTER(LANG(?esLabel) = "es" && LANG(?enLabel) = "en")
      }`,
      'RxNorm Medications (P3345) -> EN/ES'
    );
    for (const r of rxRows) {
      const en = r.enLabel?.value?.trim();
      const es = r.esLabel?.value?.trim();
      if (en && es) {
        const k = en.toLowerCase();
        if (!byEn[k]) byEn[k] = es;
      }
    }
  } catch (err) {
    console.warn(`  ⚠ RxNorm SPARQL warning: ${err.message}`);
  }

  // 4. WHO INN (P2275) -> official Spanish INN
  try {
    const innRows = await runSparql(
      `SELECT ?enInn ?esInn WHERE {
        ?item wdt:P2275 ?enInn ;
              wdt:P2275 ?esInn .
        FILTER(LANG(?enInn) = "en" && LANG(?esInn) = "es")
      }`,
      'WHO INN Drug Names (P2275) -> EN/ES'
    );
    for (const r of innRows) {
      const en = r.enInn?.value?.trim();
      const es = r.esInn?.value?.trim();
      if (en && es) {
        const k = en.toLowerCase();
        // WHO INN Spanish is authoritative for generic drug names
        byEn[k] = es;
      }
    }
  } catch (err) {
    console.warn(`  ⚠ WHO INN SPARQL warning: ${err.message}`);
  }

  // 5. ICD-10 (P494 / P4229) -> Spanish disease label
  try {
    const icdRows = await runSparql(
      `SELECT ?icd ?esLabel ?enLabel WHERE {
        { ?item wdt:P494 ?icd } UNION { ?item wdt:P4229 ?icd }
        ?item rdfs:label ?esLabel .
        FILTER(LANG(?esLabel) = "es")
        OPTIONAL { ?item rdfs:label ?enLabel . FILTER(LANG(?enLabel) = "en") }
      }`,
      'ICD-10 Diseases (P494/P4229) -> Spanish'
    );
    for (const r of icdRows) {
      const icd = r.icd?.value?.trim();
      const es = r.esLabel?.value?.trim();
      const en = r.enLabel?.value?.trim();
      if (icd && es && !byIcd10[icd]) byIcd10[icd] = es;
      if (en && es) {
        const k = en.toLowerCase();
        if (!byEn[k]) byEn[k] = es;
      }
    }
  } catch (err) {
    console.warn(`  ⚠ ICD-10 SPARQL warning: ${err.message}`);
  }

  const out = {
    generatedAt: new Date().toISOString(),
    stats: {
      byNcit: Object.keys(byNcit).length,
      byEn: Object.keys(byEn).length,
      byIcd10: Object.keys(byIcd10).length
    },
    byNcit,
    byEn,
    byIcd10
  };

  await fs.writeFile(OUT_PATH, JSON.stringify(out));
  console.log(
    `✓ Saved Wikidata CC0 Spanish medical dictionary in ${((performance.now() - t0) / 1000).toFixed(1)}s:`,
    out.stats
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
