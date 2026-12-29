/**
 * MedTranslate Dictionary Builder Pipeline
 *
 * Merges, cleans, filters, deduplicates, ranks, generates phonetic breakdowns + IPA,
 * and outputs:
 *   - public/data/core-index.json   (Tier 1: top ~10,000 high-frequency clinical terms)
 *   - public/data/full-index.json   (Tier 2: complete clinically filtered dictionary)
 *   - public/data/shards/s_XXX.json (On-demand full entry definitions & metadata)
 *   - public/data/meta.json         (Dataset summary, source attributions & licenses)
 */

import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import readline from 'node:readline';
import path from 'node:path';
import { CURATED_ABBREVIATIONS } from './curated-abbrevs.mjs';
import { ALL_DOMAIN_VOCAB, EXISTING_ENTRY_ENRICHMENTS } from './domains/index.mjs';
import { generatePronunciation } from './phonetics.mjs';
import { VERIFIED_PRONUNCIATIONS } from './verified-pronunciations.mjs';
import { resolveSpanishCounterpart } from './spanish-translator.mjs';

const RAW_DIR = path.resolve('.cache/raw');
const OUT_DIR = path.resolve('public/data');
const SHARD_DIR = path.join(OUT_DIR, 'shards');
const SHARD_SIZE = 250;
const CORE_LIMIT = 7500;
const FULL_LIMIT = 53000;
const AUDIO_BASE_URL = process.env.AUDIO_BASE_URL || '';

const ENTRY_TYPES = [
  'condition',
  'drug',
  'procedure',
  'anatomy',
  'abbreviation',
  'device',
  'other',
  'clinical_admin',
  'utility',
  'health_insurance',
  'auto_insurance',
  'welfare',
  'legal',
  'emergency'
];
const TYPE_TO_CODE = Object.fromEntries(ENTRY_TYPES.map((t, i) => [t, i]));

const CALL_DOMAINS = [
  'medical',
  'utilities',
  'health_insurance',
  'auto_insurance',
  'welfare',
  'court',
  'emergency'
];
const DOMAIN_BITS = {
  medical: 1,
  utilities: 2,
  health_insurance: 4,
  auto_insurance: 8,
  welfare: 16,
  court: 32,
  emergency: 64
};

function canonicalKey(str) {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function cleanHtml(html) {
  return (html || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<p class="attribution">[\s\S]*?<\/p>/gi, '')
    .replace(/<\/(p|li|h\d|div)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function decodeXmlEntities(str) {
  return (str || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function titleCaseDrug(name) {
  // RxTerms encodes brand names in ALL CAPS (e.g., "SYNTHROID", "TYLENOL")
  if (/^[A-Z0-9\s/-]+$/.test(name) && name.length >= 4) {
    return name
      .toLowerCase()
      .replace(/(^|[\s/-])([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase());
  }
  return name;
}

function shortPreview(text, maxLen = 115) {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 60 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:\s]+$/, '') + '…';
}

function mapNCItSemanticType(semTypeRaw) {
  const s = (semTypeRaw || '').toLowerCase();
  if (!s) return null;
  if (
    s.includes('disease or syndrome') ||
    s.includes('sign or symptom') ||
    s.includes('neoplastic process') ||
    s.includes('injury or poisoning') ||
    s.includes('mental or behavioral dysfunction') ||
    s.includes('congenital abnormality') ||
    s.includes('acquired abnormality') ||
    s.includes('anatomical abnormality') ||
    s.includes('pathologic function')
  ) {
    return 'condition';
  }
  if (
    s.includes('pharmacologic substance') ||
    s.includes('clinical drug') ||
    s.includes('antibiotic') ||
    s.includes('vitamin') ||
    s.includes('hormone')
  ) {
    return 'drug';
  }
  if (
    s.includes('therapeutic or preventive procedure') ||
    s.includes('diagnostic procedure') ||
    s.includes('laboratory procedure')
  ) {
    return 'procedure';
  }
  if (
    s.includes('body part, organ, or organ component') ||
    s.includes('body location or region') ||
    s.includes('body system') ||
    s.includes('body space or junction') ||
    s === 'tissue'
  ) {
    return 'anatomy';
  }
  if (s.includes('medical device') || s.includes('drug delivery device')) {
    return 'device';
  }
  if (s === 'finding') {
    return 'condition';
  }
  return null;
}

const NOISE_TERM_REGEX =
  /\b(mouse|murine|bovine|canine|feline|porcine|zebrafish|drosophila|yeast|recombinant|autologous|allogeneic|chimeric|monoclonal antibody|bispecific|conjugate|inhibitor\s+[A-Z0-9-]+|vaccine\s+[A-Z0-9-]+|ctcae|ajcc|figo|sdtm|cdisc|grade\s+[1-5]|stage\s+[ivx]+[abc]?|type\s+[a-z0-9]{2,}\s+variant|unspecified|not otherwise specified|nos\b|per\s+protocol|clinical trial|study\s+arm|questionnaire|subscale|scoring|percentile|t-score|z-score)\b/i;

const CODE_LIKE_REGEX = /(^[A-Z]{1,6}[- ]?\d{2,}|^\d{2,}-|\bNSC[- ]?\d|\bMK-\d|\bBMS-\d|\bGSK\d|\bPF-\d|\bAZD\d|\bLY\d{4}|\bRO\d{4}|\bBAY\s?\d)/i;

function isClinicallyUsefulNCItTerm(term, def, type, subsets) {
  if (!term || term.length < 2 || term.length > 56) return false;
  if (!def || def.length < 18) return false;
  if (term.split(/\s+/).length > 6) return false;
  if (NOISE_TERM_REGEX.test(term)) return false;
  if (CODE_LIKE_REGEX.test(term)) return false;
  if (/[<>{}\[\]=;]/.test(term)) return false;

  // For drugs from NCIt, skip hyper-obscure investigational molecules unless FDA/NCI recognized or concise
  if (type === 'drug') {
    if (/\d/.test(term) && term.length > 18) return false;
    if (/(yl|ate|ide|ene|one|ine|ol)\s+(hydrochloride|mesylate|maleate|fumarate|tartrate|succinate|besylate|tosylate|citrate|phosphate|acetate|sodium|potassium|calcium)/i.test(term)) {
      return false; // Salt variants are redundant with base drug
    }
    if (/(peptide|antigen|vector|plasmid|adenovirus|lentivirus|liposome|nanoparticle|radiolabeled|18f|68ga|177lu|99mtc|111in|131i)/i.test(term)) {
      return false;
    }
  }

  // Filter out hyper-specific oncology sub-classifications if overly wordy
  if (term.length > 42 && !subsets.includes('FDA') && !subsets.includes('CTCAE')) {
    return false;
  }

  return true;
}

class EntryRegistry {
  constructor() {
    this.byKey = new Map(); // canonicalKey -> entry draft
    this.sourceCounts = {
      curated: 0,
      interpreter_domains: 0,
      medlineplus: 0,
      nlm_conditions: 0,
      nlm_procedures: 0,
      nlm_rxterms: 0,
      ncit: 0,
      specialist: 0
    };
  }

  upsert({
    term,
    type,
    domains = [],
    definition = '',
    plainSummary = '',
    exampleEn = '',
    exampleEs = '',
    interpreterNote = '',
    aliases = [],
    abbrevs = [],
    brands = [],
    forms = [],
    expansions = [],
    sources = [],
    sourceUrl = '',
    esTerm = '',
    icd10 = [],
    freqRank = 100,
    explicitRespelling = '',
    explicitIpa = '',
    explicitVerified = false,
    preferTermCase = false,
    preferCuratedMeta = false
  }) {
    const key = type === 'abbreviation' ? `abbr:${canonicalKey(term)}` : canonicalKey(term);
    if (!key || key === 'abbr:') return null;

    let entry = this.byKey.get(key);
    if (!entry) {
      entry = {
        term: term.trim(),
        type,
        domains: new Set(domains.length ? domains : ['medical']),
        definition: definition.trim(),
        plainSummary: plainSummary.trim(),
        exampleEn: exampleEn.trim(),
        exampleEs: exampleEs.trim(),
        interpreterNote: interpreterNote.trim(),
        aliases: new Set(),
        abbrevs: new Set(),
        brands: new Set(),
        forms: new Set(),
        expansions: new Set(),
        sources: new Set(),
        sourceUrl: sourceUrl || '',
        esTerm: esTerm || '',
        icd10: new Set(),
        freqRank,
        explicitRespelling,
        explicitIpa,
        explicitVerified
      };
      this.byKey.set(key, entry);
    } else {
      if (preferTermCase && term.trim().length > 0) {
        entry.term = term.trim();
      }
      if (freqRank > entry.freqRank) entry.freqRank = freqRank;
      // Prefer richer authoritative definition (NCIt / curated) if existing is empty or generic stub
      if (
        definition.trim().length > 20 &&
        (preferCuratedMeta ||
          !entry.definition ||
          entry.definition.startsWith('Prescription or over-the-counter medication') ||
          entry.definition.startsWith('Clinical condition'))
      ) {
        entry.definition = definition.trim();
      }
      if (plainSummary.trim().length > entry.plainSummary.length) {
        entry.plainSummary = plainSummary.trim();
      }
      if (exampleEn.trim()) entry.exampleEn = exampleEn.trim();
      if (exampleEs.trim()) entry.exampleEs = exampleEs.trim();
      if (interpreterNote.trim()) entry.interpreterNote = interpreterNote.trim();
      if (sourceUrl && !entry.sourceUrl) entry.sourceUrl = sourceUrl;
      if (esTerm && (!entry.esTerm || preferCuratedMeta)) entry.esTerm = esTerm;
      if (explicitVerified && explicitRespelling) {
        entry.explicitRespelling = explicitRespelling;
        entry.explicitIpa = explicitIpa;
        entry.explicitVerified = true;
      }
      // Keep higher-priority type if merging, or honor curated domain reclassification (e.g. Medicaid/Medicare)
      if ((entry.type === 'other' && type !== 'other') || (preferCuratedMeta && type !== 'other')) {
        entry.type = type;
      }
      for (const dm of domains) {
        if (dm) entry.domains.add(dm);
      }
    }

    const normSelf = canonicalKey(entry.term);
    for (const a of aliases) {
      const clean = (a || '').trim();
      if (clean && clean.length <= 64 && canonicalKey(clean) !== normSelf) {
        entry.aliases.add(clean);
      }
    }
    for (const ab of abbrevs) {
      const clean = (ab || '').trim();
      if (clean && clean.length >= 2 && clean.length <= 12 && canonicalKey(clean) !== normSelf) {
        entry.abbrevs.add(clean);
      }
    }
    for (const br of brands) {
      const clean = (br || '').trim();
      if (clean && clean.length <= 48 && canonicalKey(clean) !== normSelf) {
        entry.brands.add(clean);
      }
    }
    for (const fm of forms) {
      const clean = (fm || '').trim();
      if (clean) entry.forms.add(clean);
    }
    for (const ex of expansions) {
      const clean = (ex || '').trim();
      if (clean) entry.expansions.add(clean);
    }
    for (const src of sources) {
      if (src) entry.sources.add(src);
    }
    for (const code of icd10) {
      if (code) entry.icd10.add(code);
    }
    return entry;
  }
}

async function loadMedlinePlus(registry) {
  const xmlPath = path.join(RAW_DIR, 'medlineplus_topics.xml');
  const xml = await fs.readFile(xmlPath, 'utf8');
  const topicRegex = /<health-topic\s+([^>]+)>([\s\S]*?)<\/health-topic>/g;
  let match;
  let count = 0;

  while ((match = topicRegex.exec(xml)) !== null) {
    const attrs = match[1];
    const body = match[2];
    if (!/language="English"/i.test(attrs)) continue;

    const titleMatch = attrs.match(/title="([^"]+)"/i);
    const urlMatch = attrs.match(/url="([^"]+)"/i);
    const metaDescMatch = attrs.match(/meta-desc="([^"]+)"/i);
    if (!titleMatch) continue;

    const title = decodeXmlEntities(titleMatch[1]).trim();
    const url = urlMatch ? decodeXmlEntities(urlMatch[1]) : '';
    const metaDesc = metaDescMatch ? decodeXmlEntities(metaDescMatch[1]).replace(/\s*Learn more\.?$/i, '').trim() : '';

    const summaryMatch = body.match(/<full-summary>([\s\S]*?)<\/full-summary>/i);
    let plainSummary = summaryMatch ? cleanHtml(summaryMatch[1]) : metaDesc;
    if (plainSummary.length > 750) {
      const paraEnd = plainSummary.indexOf('\n', 380);
      plainSummary = (paraEnd > 0 && paraEnd < 750 ? plainSummary.slice(0, paraEnd) : plainSummary.slice(0, 720).replace(/\s+\S*$/, '') + '…');
    }
    // Remove dangling list-intro paragraph ending in ":" if its bullet list was trimmed
    const paras = plainSummary.split('\n').map((p) => p.trim()).filter(Boolean);
    while (paras.length > 1 && paras[paras.length - 1].endsWith(':')) {
      paras.pop();
    }
    plainSummary = paras.join('\n\n');

    const aliases = [...body.matchAll(/<also-called>([\s\S]*?)<\/also-called>/gi)].map((m) =>
      decodeXmlEntities(m[1]).trim()
    );
    const seeRefs = [...body.matchAll(/<see-reference>([\s\S]*?)<\/see-reference>/gi)].map((m) =>
      decodeXmlEntities(m[1]).trim()
    );
    const groups = [...body.matchAll(/<group[^>]*>([\s\S]*?)<\/group>/gi)].map((m) =>
      decodeXmlEntities(m[1]).toLowerCase()
    );
    const esMatch = body.match(/<language-mapped-topic[^>]*language="Spanish"[^>]*>([\s\S]*?)<\/language-mapped-topic>/i);
    const esTerm = esMatch ? decodeXmlEntities(esMatch[1]).trim() : '';

    // Determine category from MedlinePlus groups
    let type = 'condition';
    const grpStr = groups.join(' ');
    if (grpStr.includes('diagnostic tests') || grpStr.includes('surgery') || grpStr.includes('therapies') || grpStr.includes('rehabilitation')) {
      type = 'procedure';
    } else if (grpStr.includes('drug therapy') || grpStr.includes('medicines') || grpStr.includes('vitamins')) {
      type = 'drug';
    } else if (grpStr.includes('anatomy') || grpStr.includes('body location')) {
      type = 'anatomy';
    }

    // Separate short ALL-CAPS abbreviations from regular aliases
    const abbrevs = [];
    const normalAliases = [];
    for (const a of [...aliases, ...seeRefs]) {
      if (/^[A-Z0-9/-]{2,8}$/.test(a)) abbrevs.push(a);
      else normalAliases.push(a);
    }

    registry.upsert({
      term: title,
      type,
      definition: metaDesc || plainSummary.split('\n')[0],
      plainSummary,
      aliases: normalAliases,
      abbrevs,
      sources: ['MedlinePlus'],
      sourceUrl: url,
      esTerm,
      freqRank: 860,
      preferTermCase: true
    });
    count++;
  }
  registry.sourceCounts.medlineplus = count;
  console.log(`  ✓ MedlinePlus English topics parsed: ${count}`);
}

async function loadNLMConditions(registry) {
  const data = JSON.parse(await fs.readFile(path.join(RAW_DIR, 'nlm_conditions.json'), 'utf8'));
  for (const row of data) {
    const primary = (row.primary_name || row.consumer_name || '').trim();
    if (!primary) continue;
    const consumer = (row.consumer_name || '').trim();
    const synonyms = Array.isArray(row.synonyms) ? row.synonyms : [];
    const icd10 = Array.isArray(row.icd10cm) ? row.icd10cm.map((x) => x.code).filter(Boolean).slice(0, 3) : [];
    const infoUrl = Array.isArray(row.info_link_data) && row.info_link_data[0] ? row.info_link_data[0][0] : '';

    const aliases = [];
    if (consumer && canonicalKey(consumer) !== canonicalKey(primary)) aliases.push(consumer);
    for (const s of synonyms) {
      if (s && s.length <= 56) aliases.push(s);
    }

    const icdDesc = Array.isArray(row.icd10cm) && row.icd10cm[0]?.name ? ` (ICD-10: ${row.icd10cm[0].code} — ${row.icd10cm[0].name}).` : '.';
    const rankScore = Math.round(830 - (row.rank / Math.max(1, data.length)) * 310);

    registry.upsert({
      term: primary,
      type: 'condition',
      definition: `Clinical condition listed in the NLM Clinical Conditions database${icdDesc}`,
      aliases,
      icd10,
      sources: ['NLM Conditions'],
      sourceUrl: infoUrl,
      freqRank: rankScore
    });
  }
  registry.sourceCounts.nlm_conditions = data.length;
  console.log(`  ✓ NLM Conditions loaded: ${data.length}`);
}

async function loadNLMProcedures(registry) {
  const data = JSON.parse(await fs.readFile(path.join(RAW_DIR, 'nlm_procedures.json'), 'utf8'));
  for (const row of data) {
    const primary = (row.primary_name || row.consumer_name || '').trim();
    if (!primary) continue;
    const consumer = (row.consumer_name || '').trim();
    const synonyms = Array.isArray(row.synonyms) ? row.synonyms : [];
    const infoUrl = Array.isArray(row.info_link_data) && row.info_link_data[0] ? row.info_link_data[0][0] : '';

    const aliases = [];
    const abbrevs = [];
    if (consumer && canonicalKey(consumer) !== canonicalKey(primary)) aliases.push(consumer);
    for (const s of synonyms) {
      if (/^[A-Z0-9/-]{2,8}$/.test(s)) abbrevs.push(s);
      else if (s && s.length <= 56) aliases.push(s);
    }

    const rankScore = Math.round(810 - (row.rank / Math.max(1, data.length)) * 210);
    registry.upsert({
      term: primary,
      type: 'procedure',
      definition: `Medical or surgical procedure listed in the NLM Clinical Procedures database.`,
      aliases,
      abbrevs,
      sources: ['NLM Procedures'],
      sourceUrl: infoUrl,
      freqRank: rankScore
    });
  }
  registry.sourceCounts.nlm_procedures = data.length;
  console.log(`  ✓ NLM Procedures loaded: ${data.length}`);
}

async function loadNLMRxTerms(registry) {
  const data = JSON.parse(await fs.readFile(path.join(RAW_DIR, 'nlm_rxterms.json'), 'utf8'));
  // Group route/dosage variants under base drug name
  const grouped = new Map();

  for (const row of data) {
    const displayName = (row.DISPLAY_NAME || row.code || '').trim();
    if (!displayName) continue;
    const routeMatch = displayName.match(/\(([^)]+)\)\s*$/);
    const route = routeMatch ? routeMatch[1].trim() : '';
    const rawBase = displayName.replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (!rawBase || rawBase.length > 56) continue;

    const isBrandAllCaps = /^[A-Z0-9\s/-]+$/.test(rawBase) && rawBase.length >= 3 && /[A-Z]{3}/.test(rawBase);
    const cleanName = titleCaseDrug(rawBase);
    const key = canonicalKey(cleanName);
    if (!key) continue;

    const strengths = Array.isArray(row.STRENGTHS_AND_FORMS)
      ? row.STRENGTHS_AND_FORMS.map((s) => s.trim()).filter(Boolean).slice(0, 6)
      : [];

    let rec = grouped.get(key);
    if (!rec) {
      rec = {
        term: cleanName,
        isBrand: isBrandAllCaps,
        bestRank: row.rank,
        routes: new Map(),
        aliases: new Set()
      };
      grouped.set(key, rec);
    }
    if (row.rank < rec.bestRank) rec.bestRank = row.rank;
    if (route) {
      const existing = rec.routes.get(route) || new Set();
      for (const st of strengths) existing.add(st);
      rec.routes.set(route, existing);
    }
    if (row.SYNONYMS && typeof row.SYNONYMS === 'string') {
      for (const syn of row.SYNONYMS.split(/[;|,]/)) {
        const s = syn.trim();
        if (s && s.length >= 3 && s.length <= 48) rec.aliases.add(titleCaseDrug(s));
      }
    }
  }

  let count = 0;
  for (const rec of grouped.values()) {
    const formSummaries = [];
    for (const [rt, stSet] of rec.routes) {
      const stList = Array.from(stSet).slice(0, 5);
      formSummaries.push(stList.length ? `${rt}: ${stList.join(', ')}` : rt);
    }
    const formsText = formSummaries.slice(0, 3).join(' | ');
    const kindLabel = rec.isBrand ? 'Brand-name medication' : 'Medication';
    const def = formsText
      ? `${kindLabel} in NLM RxTerms (prescribable RxNorm subset). Available forms: ${formsText}.`
      : `${kindLabel} in NLM RxTerms (prescribable RxNorm subset).`;

    const rankScore = Math.round(790 - (rec.bestRank / Math.max(1, data.length)) * 390);
    registry.upsert({
      term: rec.term,
      type: 'drug',
      definition: def,
      aliases: Array.from(rec.aliases),
      brands: rec.isBrand ? [rec.term] : [],
      forms: formSummaries.slice(0, 5),
      sources: ['RxTerms / RxNorm'],
      freqRank: rankScore
    });
    count++;
  }
  registry.sourceCounts.nlm_rxterms = count;
  console.log(`  ✓ NLM RxTerms merged into unique medications: ${count} (from ${data.length} dosage rows)`);
}

async function loadNCIt(registry) {
  const ncitPath = path.join(RAW_DIR, 'ncit_thesaurus.txt');
  const rl = readline.createInterface({
    input: createReadStream(ncitPath, { encoding: 'utf8' }),
    crlfDelay: Infinity
  });

  let scanned = 0;
  let kept = 0;

  for await (const line of rl) {
    if (!line) continue;
    scanned++;
    const cols = line.split('\t');
    if (cols.length < 8) continue;

    const code = cols[0];
    const namesRaw = cols[3] || '';
    const def = (cols[4] || '').trim();
    const displayName = (cols[5] || '').trim();
    const status = cols[6] || '';
    const semType = cols[7] || '';
    const subsets = cols[8] || '';

    if (status.includes('Obsolete') || status.includes('Retired')) continue;

    const mappedType = mapNCItSemanticType(semType);
    if (!mappedType) continue;

    const nameList = namesRaw.split('|').map((s) => s.trim()).filter(Boolean);
    const primary = displayName || nameList[0];
    if (!primary) continue;

    const key = canonicalKey(primary);
    const alreadyExists = registry.byKey.has(key);

    // If it already exists in our high-priority NLM/MedlinePlus set, ALWAYS merge NCIt's authoritative definition & synonyms!
    if (!alreadyExists && !isClinicallyUsefulNCItTerm(primary, def, mappedType, subsets)) {
      continue;
    }

    // Separate synonyms & abbreviations
    const aliases = [];
    const abbrevs = [];
    const seenNorm = new Set([key]);
    for (const syn of nameList) {
      const sk = canonicalKey(syn);
      if (!sk || seenNorm.has(sk)) continue;
      seenNorm.add(sk);
      if (/^[A-Z0-9/-]{2,7}$/.test(syn) && !/^\d+$/.test(syn)) {
        if (abbrevs.length < 4) abbrevs.push(syn);
      } else if (syn.length <= 54 && !CODE_LIKE_REGEX.test(syn) && aliases.length < 8) {
        aliases.push(syn);
      }
    }

    // Compute clinical relevance score for NCIt-only entries
    let freqRank = 140;
    const wordCount = primary.split(/\s+/).length;
    if (VERIFIED_PRONUNCIATIONS[primary.toLowerCase()]) freqRank += 340;
    if (wordCount === 1) freqRank += 110;
    else if (wordCount === 2) freqRank += 65;
    else if (wordCount === 3) freqRank += 25;
    if (subsets.includes('CTCAE')) freqRank += 110;
    if (subsets.includes('FDA')) freqRank += 85;
    if (subsets.includes('MedDRA')) freqRank += 60;
    if (mappedType === 'anatomy' && wordCount <= 2) freqRank += 70;
    if (mappedType === 'procedure' && wordCount <= 2) freqRank += 60;
    if (mappedType === 'condition' && wordCount <= 2) freqRank += 65;

    // Clean trailing attribution parenthesis if overly noisy, keep concise source in sources[]
    const cleanDef = def.replace(/\s+\((NCI|ACC|CDISC|FDA|MedDRA|CTCAE|CPTAC|NICHD|PCDC|BRIDG)\)\s*$/g, '').trim();

    registry.upsert({
      term: primary,
      type: mappedType,
      definition: cleanDef || def,
      aliases,
      abbrevs,
      sources: [`NCIt:${code}`],
      freqRank: Math.min(760, freqRank)
    });
    kept++;
  }

  registry.sourceCounts.ncit = kept;
  console.log(`  ✓ NCIt scanned ${scanned.toLocaleString()} concepts -> kept/merged ${kept.toLocaleString()} clinical entries`);
}

async function loadSpecialistLRABR(registry) {
  const lrabrPath = path.join(RAW_DIR, 'specialist_lrabr.txt');
  try {
    await fs.access(lrabrPath);
  } catch {
    console.log('  ℹ SPECIALIST LRABR not cached; skipping (curated + NCIt abbreviations active).');
    return;
  }

  const rl = readline.createInterface({
    input: createReadStream(lrabrPath, { encoding: 'utf8' }),
    crlfDelay: Infinity
  });

  // Group expansions per clean uppercase acronym/abbreviation whose expansion matches a known term in registry
  const abbrevGroups = new Map();
  let lines = 0;

  for await (const line of rl) {
    if (!line) continue;
    lines++;
    const parts = line.split('|');
    if (parts.length < 5) continue;
    const shortForm = parts[1].trim();
    const longForm = parts[4].trim();

    if (!shortForm || !longForm) continue;
    if (!/^[A-Z][A-Z0-9/-]{1,6}$/.test(shortForm)) continue; // Clean 2-7 char clinical acronyms
    if (longForm.length < 4 || longForm.length > 64) continue;

    // Only keep abbreviations whose expansion exists in our clinical dictionary!
    // This eliminates non-medical English/organization noise cleanly while keeping 100% clinical abbreviations.
    const longKey = canonicalKey(longForm);
    const matchedEntry = registry.byKey.get(longKey);
    if (!matchedEntry) continue;

    // Attach abbreviation to the target clinical entry as well
    if (matchedEntry.abbrevs.size < 4) {
      matchedEntry.abbrevs.add(shortForm);
    }

    let grp = abbrevGroups.get(shortForm);
    if (!grp) {
      grp = { term: shortForm, expansions: new Set(), bestFreq: 0 };
      abbrevGroups.set(shortForm, grp);
    }
    if (grp.expansions.size < 6) grp.expansions.add(matchedEntry.term);
    if (matchedEntry.freqRank > grp.bestFreq) grp.bestFreq = matchedEntry.freqRank;
  }

  let added = 0;
  for (const grp of abbrevGroups.values()) {
    const expList = Array.from(grp.expansions);
    const existingCurated = registry.byKey.get(`abbr:${canonicalKey(grp.term)}`);
    if (existingCurated) {
      for (const e of expList) existingCurated.expansions.add(e);
      existingCurated.sources.add('SPECIALIST Lexicon');
      continue;
    }

    registry.upsert({
      term: grp.term,
      type: 'abbreviation',
      definition: `Medical abbreviation standing for: ${expList.join('; ')}.`,
      expansions: expList,
      aliases: expList.slice(0, 4),
      sources: ['SPECIALIST Lexicon'],
      freqRank: Math.min(540, Math.max(180, Math.round(grp.bestFreq * 0.62)))
    });
    added++;
  }

  registry.sourceCounts.specialist = added;
  console.log(`  ✓ SPECIALIST LRABR scanned ${lines.toLocaleString()} rows -> linked/added ${added.toLocaleString()} clinical abbreviations`);
}

async function main() {
  const t0 = performance.now();
  console.log('=== MedTranslate Dictionary Build ===');
  const registry = new EntryRegistry();

  // 1. Curated hospital/interpreter abbreviations (gold standard)
  for (const ab of CURATED_ABBREVIATIONS) {
    registry.upsert({
      term: ab.term,
      type: 'abbreviation',
      definition: ab.def,
      expansions: ab.expansions,
      aliases: ab.aliases || [],
      sources: ['Clinical Standard'],
      freqRank: 920,
      explicitRespelling: ab.respelling,
      explicitIpa: ab.ipa,
      explicitVerified: true,
      preferTermCase: true
    });
  }
  registry.sourceCounts.curated = CURATED_ABBREVIATIONS.length;
  console.log(`  ✓ Curated clinical abbreviations loaded: ${CURATED_ABBREVIATIONS.length}`);

  // 2. Load authoritative NLM & NCI sources
  await loadMedlinePlus(registry);
  await loadNLMConditions(registry);
  await loadNLMProcedures(registry);
  await loadNLMRxTerms(registry);
  await loadNCIt(registry);
  await loadSpecialistLRABR(registry);

  // 2b. Load Curated Multi-Domain Interpreter Glossaries (Utilities, Health Ins., Auto Ins., Welfare, Courts, 911, Hospital Admin)
  for (const item of ALL_DOMAIN_VOCAB) {
    registry.upsert({
      term: item.term,
      type: item.type,
      domains: item.domains,
      definition: item.def,
      exampleEn: item.exampleEn || '',
      exampleEs: item.exampleEs || '',
      interpreterNote: item.note || '',
      aliases: item.aliases || [],
      abbrevs: item.abbrevs || [],
      expansions: item.expansions || [],
      sources: ['Interpreter Call Glossary'],
      esTerm: item.es || '',
      freqRank: item.freqRank ?? 900,
      explicitRespelling: item.respelling,
      explicitIpa: item.ipa,
      explicitVerified: Boolean(item.respelling),
      preferTermCase: true,
      preferCuratedMeta: true
    });
  }
  registry.sourceCounts.interpreter_domains = ALL_DOMAIN_VOCAB.length;
  console.log(`  ✓ Curated 7-domain interpreter entries loaded: ${ALL_DOMAIN_VOCAB.length}`);

  // 2c. Enrich existing high-frequency clinical entries with cross-domain tags (911 / Auto / Health Ins. / Welfare)
  let enrichedCount = 0;
  for (const [k, patch] of Object.entries(EXISTING_ENTRY_ENRICHMENTS)) {
    const existing = registry.byKey.get(k);
    if (!existing) continue;
    for (const dm of patch.domains || []) existing.domains.add(dm);
    if (patch.es && !existing.esTerm) existing.esTerm = patch.es;
    enrichedCount++;
  }
  console.log(`  ✓ Cross-domain clinical enrichments applied: ${enrichedCount}`);

  // Promote clean clinical abbreviations extracted from NCIt / MedlinePlus into dedicated abbreviation entries
  const promotedAbbrevs = new Map();
  for (const entry of registry.byKey.values()) {
    if (entry.type === 'abbreviation') continue;
    for (const ab of entry.abbrevs) {
      if (!/^[A-Z][A-Z0-9/-]{1,6}$/.test(ab)) continue;
      if (/^\d+$/.test(ab)) continue;
      const existingCurated = registry.byKey.get(`abbr:${canonicalKey(ab)}`);
      if (existingCurated) {
        if (existingCurated.expansions.size < 6) existingCurated.expansions.add(entry.term);
        continue;
      }
      let grp = promotedAbbrevs.get(ab);
      if (!grp) {
        grp = { term: ab, expansions: new Set(), bestFreq: 0, sources: new Set(), domains: new Set() };
        promotedAbbrevs.set(ab, grp);
      }
      if (grp.expansions.size < 5) grp.expansions.add(entry.term);
      if (entry.freqRank > grp.bestFreq) grp.bestFreq = entry.freqRank;
      for (const s of entry.sources) {
        if (grp.sources.size < 3) grp.sources.add(s);
      }
      for (const dm of entry.domains || []) {
        grp.domains.add(dm);
      }
    }
  }
  let promotedCount = 0;
  for (const grp of promotedAbbrevs.values()) {
    if (grp.bestFreq < 220) continue; // Only promote abbreviations tied to relevant entries
    const expList = Array.from(grp.expansions);
    registry.upsert({
      term: grp.term,
      type: 'abbreviation',
      domains: Array.from(grp.domains),
      definition: `Abbreviation for: ${expList.join('; ')}.`,
      expansions: expList,
      aliases: expList.slice(0, 4),
      sources: Array.from(grp.sources),
      freqRank: Math.min(620, Math.max(240, Math.round(grp.bestFreq * 0.72)))
    });
    promotedCount++;
  }
  console.log(`  ✓ Promoted clinical abbreviations from NCIt/NLM: ${promotedCount.toLocaleString()}`);

  // Load optional Wikidata CC0 Spanish mappings
  let wikidataEs = null;
  try {
    wikidataEs = JSON.parse(await fs.readFile(path.join(RAW_DIR, 'wikidata_es.json'), 'utf8'));
    console.log(
      `  ✓ Wikidata CC0 Spanish mappings loaded: ${wikidataEs.stats.byNcit.toLocaleString()} NCIt, ${wikidataEs.stats.byEn.toLocaleString()} EN->ES, ${wikidataEs.stats.byIcd10.toLocaleString()} ICD-10`
    );
  } catch {
    console.log('  ℹ wikidata_es.json not cached; using MedlinePlus + Curated + WHO INN/Cognate Spanish.');
  }

  // 3. Finalize, rank, cap to FULL_LIMIT, assign IDs, shards, pronunciations, and Spanish counterparts
  let allDrafts = Array.from(registry.byKey.values());
  console.log(`  ⚙ Total unique merged clinical concepts: ${allDrafts.length.toLocaleString()}`);

  // Sort by freqRank DESC, then shorter clean names first, then alphabetically
  allDrafts.sort((a, b) => {
    if (b.freqRank !== a.freqRank) return b.freqRank - a.freqRank;
    if (a.term.length !== b.term.length) return a.term.length - b.term.length;
    return a.term.localeCompare(b.term);
  });

  if (allDrafts.length > FULL_LIMIT) {
    allDrafts = allDrafts.slice(0, FULL_LIMIT);
    console.log(`  ⚙ Capped to top ${FULL_LIMIT.toLocaleString()} highest-relevance clinical concepts for instant browser speed`);
  }

  // Prepare output directories
  await fs.rm(SHARD_DIR, { recursive: true, force: true });
  await fs.mkdir(SHARD_DIR, { recursive: true });

  const categoryCounts = Object.fromEntries(ENTRY_TYPES.map((t) => [t, 0]));
  const domainCounts = Object.fromEntries(CALL_DOMAINS.map((d) => [d, 0]));
  const fullCompactRows = [];
  const shards = new Map(); // shardNum -> DictionaryEntry[]
  let verifiedPronCount = 0;
  let esTotalCount = 0;
  let esVerifiedCount = 0;

  for (let i = 0; i < allDrafts.length; i++) {
    const d = allDrafts[i];
    const id = `t_${String(i + 1).padStart(6, '0')}`;
    const shard = Math.floor(i / SHARD_SIZE);
    const typeCode = TYPE_TO_CODE[d.type] ?? TYPE_TO_CODE.other;
    categoryCounts[d.type] = (categoryCounts[d.type] || 0) + 1;

    const domains = d.domains && d.domains.size > 0 ? Array.from(d.domains) : ['medical'];
    let domainMask = 0;
    for (const dm of domains) {
      if (DOMAIN_BITS[dm]) {
        domainMask |= DOMAIN_BITS[dm];
        domainCounts[dm] = (domainCounts[dm] || 0) + 1;
      }
    }
    if (domainMask === 0) {
      domainMask = DOMAIN_BITS.medical;
      domainCounts.medical++;
    }

    let respelling = d.explicitRespelling;
    let ipa = d.explicitIpa;
    let pronStatus = d.explicitVerified ? 'verified' : 'generated';

    if (!respelling) {
      const pron = generatePronunciation(d.term);
      respelling = pron.respelling;
      ipa = pron.ipa;
      pronStatus = pron.pronStatus;
    }
    if (pronStatus === 'verified') verifiedPronCount++;

    const esMatch = resolveSpanishCounterpart(d, wikidataEs);
    const esTerm = esMatch?.esTerm || '';
    const esStatus = esMatch?.esStatus;
    if (esTerm) {
      esTotalCount++;
      if (esStatus === 'verified') esVerifiedCount++;
    }

    const aliases = Array.from(d.aliases).slice(0, 10);
    const abbrevs = Array.from(d.abbrevs).slice(0, 5);
    const brands = Array.from(d.brands).slice(0, 6);
    const forms = Array.from(d.forms).slice(0, 5);
    const expansions = Array.from(d.expansions).slice(0, 6);
    const sources = Array.from(d.sources);
    const icd10 = Array.from(d.icd10).slice(0, 4);

    const num = id.slice(2);
    const audioPath = AUDIO_BASE_URL ? `${num.slice(0, 2)}/${num}.mp3` : undefined;

    const fullEntry = {
      id,
      term: d.term,
      type: d.type,
      domains,
      definition: d.definition || d.plainSummary || `Reference term (${d.type}).`,
      ...(d.plainSummary && d.plainSummary !== d.definition ? { plainSummary: d.plainSummary } : {}),
      ...(d.exampleEn ? { exampleEn: d.exampleEn } : {}),
      ...(d.exampleEs ? { exampleEs: d.exampleEs } : {}),
      ...(d.interpreterNote ? { interpreterNote: d.interpreterNote } : {}),
      aliases,
      abbrevs,
      brands,
      ...(forms.length ? { forms } : {}),
      ...(expansions.length ? { expansions } : {}),
      respelling,
      ipa,
      ...(audioPath ? { audio: audioPath } : {}),
      sources,
      ...(d.sourceUrl ? { sourceUrl: d.sourceUrl } : {}),
      ...(esTerm ? { esTerm, esStatus } : {}),
      ...(icd10.length ? { icd10 } : {}),
      pronStatus,
      freqRank: d.freqRank,
      shard
    };

    let shardArr = shards.get(shard);
    if (!shardArr) {
      shardArr = [];
      shards.set(shard, shardArr);
    }
    shardArr.push(fullEntry);

    const previewSource = d.type === 'abbreviation' && expansions.length
      ? `${expansions.join(' / ')} — ${d.definition}`
      : d.definition || d.plainSummary;

    const maxIndexAliases = i < CORE_LIMIT ? 6 : 3;
    fullCompactRows.push([
      id,
      d.term,
      typeCode,
      shard,
      d.freqRank,
      respelling,
      ipa,
      pronStatus === 'verified' ? 1 : 0,
      shortPreview(previewSource, 88),
      aliases.slice(0, maxIndexAliases),
      abbrevs.slice(0, 4),
      brands.slice(0, 4),
      esTerm,
      domainMask
    ]);
  }

  // Write detail shards
  const shardWrites = [];
  for (const [shardNum, entries] of shards) {
    const fileName = `s_${String(shardNum).padStart(3, '0')}.json`;
    // Keyed object by id for O(1) lookup inside each shard
    const shardObj = {};
    for (const e of entries) shardObj[e.id] = e;
    shardWrites.push(fs.writeFile(path.join(SHARD_DIR, fileName), JSON.stringify(shardObj)));
  }
  await Promise.all(shardWrites);

  const generatedAt = new Date().toISOString();
  const coreRows = fullCompactRows.slice(0, Math.min(CORE_LIMIT, fullCompactRows.length));

  const corePayload = {
    version: 1,
    tier: 'core',
    generatedAt,
    totalEntries: coreRows.length,
    rows: coreRows
  };
  const fullPayload = {
    version: 1,
    tier: 'full',
    generatedAt,
    totalEntries: fullCompactRows.length,
    rows: fullCompactRows
  };

  const coreStr = JSON.stringify(corePayload);
  const fullStr = JSON.stringify(fullPayload);

  await Promise.all([
    fs.writeFile(path.join(OUT_DIR, 'core-index.json'), coreStr),
    fs.writeFile(path.join(OUT_DIR, 'full-index.json'), fullStr)
  ]);

  const meta = {
    version: 2,
    generatedAt,
    coreCount: coreRows.length,
    fullCount: fullCompactRows.length,
    verifiedPronCount,
    esTotalCount,
    esVerifiedCount,
    shardCount: shards.size,
    shardSize: SHARD_SIZE,
    audioBaseUrl: AUDIO_BASE_URL,
    categoryCounts,
    domainCounts,
    sources: [
      {
        name: 'Interpreter Call Glossaries (Medical Admin, Utilities, Health & Auto Ins., Welfare, Courts, 911)',
        license: 'Curated Bilingual Interpreter Standard',
        count: registry.sourceCounts.interpreter_domains,
        url: ''
      },
      {
        name: 'NCI Thesaurus (NCIt)',
        license: 'CC BY 4.0',
        count: registry.sourceCounts.ncit,
        url: 'https://evs.nci.nih.gov/ftp1/NCI_Thesaurus/'
      },
      {
        name: 'MedlinePlus Health Topics (NLM)',
        license: 'Public Domain (NLM-authored text)',
        count: registry.sourceCounts.medlineplus,
        url: 'https://medlineplus.gov/xml.html'
      },
      {
        name: 'NLM RxTerms / RxNorm Prescribable',
        license: 'Public Domain (NLM)',
        count: registry.sourceCounts.nlm_rxterms,
        url: 'https://clinicaltables.nlm.nih.gov/apidoc/rxterms/v3/doc.html'
      },
      {
        name: 'NLM Clinical Conditions & Procedures',
        license: 'Public Domain (NLM)',
        count: registry.sourceCounts.nlm_conditions + registry.sourceCounts.nlm_procedures,
        url: 'https://clinicaltables.nlm.nih.gov/'
      },
      {
        name: 'SPECIALIST Lexicon & Curated Clinical Abbreviations',
        license: 'NLM Open License / Curated',
        count: registry.sourceCounts.specialist + registry.sourceCounts.curated,
        url: 'https://lhncbc.nlm.nih.gov/LSG/Projects/lexicon/current/web/release/index.html'
      },
      {
        name: 'Wikidata Clinical Spanish (NCIt / RxNorm / ICD-10)',
        license: 'CC0 1.0 Public Domain',
        count: wikidataEs ? wikidataEs.stats.byEn : 0,
        url: 'https://www.wikidata.org/'
      }
    ]
  };

  await fs.writeFile(path.join(OUT_DIR, 'meta.json'), JSON.stringify(meta, null, 2));

  console.log('\n=== Build Summary ===');
  console.log(`  Core index : ${coreRows.length.toLocaleString()} entries (${(coreStr.length / 1e6).toFixed(2)} MB raw)`);
  console.log(`  Full index : ${fullCompactRows.length.toLocaleString()} entries (${(fullStr.length / 1e6).toFixed(2)} MB raw)`);
  console.log(`  Detail shards: ${shards.size} files (${SHARD_SIZE} entries/shard)`);
  console.log(`  Verified pronunciations: ${verifiedPronCount.toLocaleString()}`);
  console.log(`  Spanish counterparts   : ${esTotalCount.toLocaleString()} total (${esVerifiedCount.toLocaleString()} verified, ${(esTotalCount - esVerifiedCount).toLocaleString()} INN/cognates)`);
  console.log('  Categories :', categoryCounts);
  console.log('  Domains    :', domainCounts);
  console.log(`  Elapsed    : ${((performance.now() - t0) / 1000).toFixed(1)}s`);
}

main().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
