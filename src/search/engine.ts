import {
  DOMAIN_BITS,
  ENTRY_TYPES,
  type CallDomain,
  type CompactIndexRow,
  type EntryType,
  type MatchKind,
  type RelatedHit,
  type SearchHit,
  type SearchResponse
} from '../types.ts';
import {
  damerauLevenshtein,
  medicalPhoneticKeys,
  medicalPhoneticKeysFromNorm,
  medicalPhoneticNorm,
  normalizeAbbrev,
  normalizeCompact,
  normalizeText
} from './phonetic-keys.ts';

interface SearchableName {
  entryIdx: number;
  kind: 0 | 1 | 2 | 3 | 4; // 0=term, 1=abbrev, 2=alias, 3=brand, 4=spanish
  norm: string;
  compact: string;
  phonNorm: string;
  display: string;
}

const MAX_TRIGRAM_SCAN = 1400;

export class MedicalSearchEngine {
  private rows: CompactIndexRow[] = [];
  private tier: 'core' | 'full' = 'core';

  // Primary entry normalized arrays
  private entryNorm: string[] = [];
  private entryCompact: string[] = [];
  private entryPhonNorm: string[] = [];
  private entryPhonPrimary: string[] = [];
  private entryPhonSecondary: string[] = [];
  private idToIdx = new Map<string, number>();

  // Multi-surface searchable strings (terms + abbrevs + aliases + brands)
  private names: SearchableName[] = [];
  private sortedNames: SearchableName[] = [];

  // Exact & abbreviation maps (key -> array of name indices)
  private exactMap = new Map<string, number[]>();
  private exactCompactMap = new Map<string, number[]>();
  private abbrevMap = new Map<string, number[]>();

  // Token index (word -> sorted entry indices)
  private tokenMap = new Map<string, Int32Array>();

  // Phonetic bucket maps (phonetic key -> entry indices)
  private phonPrimaryMap = new Map<string, Int32Array>();
  private phonSecondaryMap = new Map<string, Int32Array>();

  // Character trigram indexes (trigram -> entry indices sorted by freqRank DESC)
  private spellTrigramMap = new Map<string, Int32Array>();
  private phonTrigramMap = new Map<string, Int32Array>();

  // Pre-allocated scratch buffers for zero-GC candidate scoring
  private candScore = new Uint16Array(0);
  private candTouched = new Int32Array(0);
  private candTouchedLen = 0;

  get size(): number {
    return this.rows.length;
  }

  get currentTier(): 'core' | 'full' {
    return this.tier;
  }

  /**
   * Builds all in-memory search structures from compact index rows.
   * Rows should ideally be pre-sorted by freqRank DESC, and we enforce that order
   * for trigram posting lists so capped scans always prioritize common clinical terms.
   */
  load(rows: CompactIndexRow[], tier: 'core' | 'full'): number {
    const t0 = performance.now();

    // Sort rows by freqRank DESC so entryIdx 0..K are the most clinically frequent terms
    const sortedRows = [...rows].sort((a, b) => b[4] - a[4]);
    this.rows = sortedRows;
    this.tier = tier;
    const n = sortedRows.length;

    this.entryNorm = new Array(n);
    this.entryCompact = new Array(n);
    this.entryPhonNorm = new Array(n);
    this.entryPhonPrimary = new Array(n);
    this.entryPhonSecondary = new Array(n);
    this.idToIdx.clear();
    this.names = [];
    this.exactMap.clear();
    this.exactCompactMap.clear();
    this.abbrevMap.clear();

    const tempTokens = new Map<string, number[]>();
    const tempPhon1 = new Map<string, number[]>();
    const tempPhon2 = new Map<string, number[]>();
    const tempSpellTri = new Map<string, number[]>();
    const tempPhonTri = new Map<string, number[]>();

    const pushUnique = (map: Map<string, number[]>, key: string, idx: number) => {
      if (!key) return;
      let arr = map.get(key);
      if (!arr) {
        arr = [idx];
        map.set(key, arr);
      } else if (arr[arr.length - 1] !== idx) {
        arr.push(idx);
      }
    };

    const indexTrigrams = (map: Map<string, number[]>, str: string, entryIdx: number) => {
      if (str.length < 3) return;
      const padded = `^${str}$`;
      for (let i = 0; i <= padded.length - 3; i++) {
        pushUnique(map, padded.slice(i, i + 3), entryIdx);
      }
    };

    const addSurface = (
      entryIdx: number,
      kind: 0 | 1 | 2 | 3 | 4,
      rawText: string,
      preNorm?: string,
      preCompact?: string,
      prePhonNorm?: string
    ) => {
      const norm = preNorm ?? normalizeText(rawText);
      const compact = preCompact ?? normalizeCompact(rawText);
      if (!norm || !compact) return;

      const phonNorm = prePhonNorm ?? (kind === 1 ? '' : medicalPhoneticNorm(rawText));
      const nameIdx = this.names.length;
      this.names.push({
        entryIdx,
        kind,
        norm,
        compact,
        phonNorm,
        display: rawText
      });

      // Exact lookups
      let ex = this.exactMap.get(norm);
      if (!ex) {
        ex = [nameIdx];
        this.exactMap.set(norm, ex);
      } else if (ex.length < 24) {
        ex.push(nameIdx);
      }

      if (compact !== norm) {
        let exc = this.exactCompactMap.get(compact);
        if (!exc) {
          exc = [nameIdx];
          this.exactCompactMap.set(compact, exc);
        } else if (exc.length < 24) {
          exc.push(nameIdx);
        }
      }

      // Abbreviation lookup
      if (kind === 1 || (kind === 0 && sortedRows[entryIdx][2] === 4)) {
        const abKey = normalizeAbbrev(rawText);
        if (abKey.length >= 1 && abKey.length <= 12) {
          let abArr = this.abbrevMap.get(abKey);
          if (!abArr) {
            abArr = [nameIdx];
            this.abbrevMap.set(abKey, abArr);
          } else if (abArr.length < 24) {
            abArr.push(nameIdx);
          }
          const abNoSlash = abKey.replace(/\//g, '');
          if (abNoSlash !== abKey && abNoSlash.length >= 2) {
            let abArr2 = this.abbrevMap.get(abNoSlash);
            if (!abArr2) {
              abArr2 = [nameIdx];
              this.abbrevMap.set(abNoSlash, abArr2);
            } else if (abArr2.length < 24) {
              abArr2.push(nameIdx);
            }
          }
        }
      }

      // Phonetic keys for primary term, brands, Spanish counterparts, and important aliases
      if (phonNorm.length >= 3 && (kind === 0 || kind === 3 || kind === 4 || (kind === 2 && compact.length <= 28))) {
        const [p1, p2] = medicalPhoneticKeysFromNorm(phonNorm);
        if (p1.length >= 2) pushUnique(tempPhon1, p1, entryIdx);
        if (p2.length >= 2 && p2 !== p1) pushUnique(tempPhon2, p2, entryIdx);

        // Index individual words of multi-word primary terms for partial phonetic matching
        if ((kind === 0 || kind === 4) && norm.includes(' ')) {
          const words = norm.split(' ');
          for (let wi = 0; wi < words.length; wi++) {
            const w = words[wi];
            if (w.length >= 5) {
              const [wp1, wp2] = medicalPhoneticKeys(w);
              if (wp1.length >= 3) pushUnique(tempPhon1, wp1, entryIdx);
              if (wp2.length >= 3 && wp2 !== wp1) pushUnique(tempPhon2, wp2, entryIdx);
            }
          }
        }
      }

      // Trigrams for primary terms, brands, Spanish counterparts (plus top short aliases)
      if (kind === 0 || kind === 3 || (kind === 4 && compact.length <= 28)) {
        indexTrigrams(tempSpellTri, compact.slice(0, 32), entryIdx);
        if (phonNorm.length >= 3) {
          indexTrigrams(tempPhonTri, phonNorm.slice(0, 28), entryIdx);
        }
      } else if (kind === 2 && sortedRows[entryIdx][4] >= 120 && compact.length >= 4 && compact.length <= 24) {
        indexTrigrams(tempSpellTri, compact, entryIdx);
        if (phonNorm.length >= 4) {
          indexTrigrams(tempPhonTri, phonNorm, entryIdx);
        }
      }

      // Word tokens for multi-word phrase queries (English + Spanish!)
      if (kind === 0 || kind === 2 || kind === 3 || kind === 4) {
        const words = norm.split(' ');
        for (let wi = 0; wi < words.length; wi++) {
          const w = words[wi];
          if (w.length >= 2) {
            pushUnique(tempTokens, w, entryIdx);
          }
        }
      }
    };

    for (let i = 0; i < n; i++) {
      const row = sortedRows[i];
      const [id, term, , , , , , , , aliases, abbrevs, brands, esTerm] = row;
      this.idToIdx.set(id, i);

      const norm = normalizeText(term);
      const compact = normalizeCompact(term);
      const phonNorm = medicalPhoneticNorm(term);
      const [p1, p2] = medicalPhoneticKeysFromNorm(phonNorm);

      this.entryNorm[i] = norm;
      this.entryCompact[i] = compact;
      this.entryPhonNorm[i] = phonNorm;
      this.entryPhonPrimary[i] = p1;
      this.entryPhonSecondary[i] = p2;

      addSurface(i, 0, term, norm, compact, phonNorm);
      if (esTerm) {
        // Index Spanish counterpart and any slash/parenthetical Spanish alternatives cleanly
        addSurface(i, 4, esTerm);
        const esBase = esTerm.replace(/\s*\([^)]*\)\s*/g, '').trim();
        if (esBase && esBase !== esTerm) addSurface(i, 4, esBase);
        if (esBase.includes('/')) {
          for (const part of esBase.split('/')) {
            const p = part.trim();
            if (p.length >= 3) addSurface(i, 4, p);
          }
        }
      }
      for (let k = 0; k < abbrevs.length; k++) addSurface(i, 1, abbrevs[k]);
      for (let k = 0; k < brands.length; k++) addSurface(i, 3, brands[k]);
      const maxAliases = row[4] >= 200 ? 6 : 3;
      for (let a = 0; a < Math.min(aliases.length, maxAliases); a++) {
        addSurface(i, 2, aliases[a]);
      }
    }

    // Sort names lexicographically for O(log M) binary-search prefix matching
    this.sortedNames = [...this.names].sort((a, b) => (a.norm < b.norm ? -1 : a.norm > b.norm ? 1 : a.entryIdx - b.entryIdx));

    // Convert posting lists to compact Int32Arrays (already sorted by freqRank DESC because i goes 0..n-1!)
    this.tokenMap = new Map();
    for (const [k, v] of tempTokens) this.tokenMap.set(k, Int32Array.from(v));

    this.phonPrimaryMap = new Map();
    for (const [k, v] of tempPhon1) this.phonPrimaryMap.set(k, Int32Array.from(v));

    this.phonSecondaryMap = new Map();
    for (const [k, v] of tempPhon2) this.phonSecondaryMap.set(k, Int32Array.from(v));

    this.spellTrigramMap = new Map();
    for (const [k, v] of tempSpellTri) this.spellTrigramMap.set(k, Int32Array.from(v));

    this.phonTrigramMap = new Map();
    for (const [k, v] of tempPhonTri) this.phonTrigramMap.set(k, Int32Array.from(v));

    // Pre-allocate scratch buffers
    this.candScore = new Uint16Array(n);
    this.candTouched = new Int32Array(n);
    this.candTouchedLen = 0;

    return performance.now() - t0;
  }

  private resetCandidates(): void {
    for (let i = 0; i < this.candTouchedLen; i++) {
      this.candScore[this.candTouched[i]] = 0;
    }
    this.candTouchedLen = 0;
  }

  private addCandidateWeight(entryIdx: number, weight: number): void {
    const prev = this.candScore[entryIdx];
    if (prev === 0) {
      this.candTouched[this.candTouchedLen++] = entryIdx;
    }
    const next = prev + weight;
    this.candScore[entryIdx] = next > 65535 ? 65535 : next;
  }

  private binarySearchPrefixStart(prefix: string): number {
    let lo = 0;
    let hi = this.sortedNames.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (this.sortedNames[mid].norm < prefix) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  /**
   * Executes a multi-strategy search in < 5–10ms:
   * 1. Exact term / alias / brand / abbreviation lookup
   * 2. Binary-search prefix scan (primary terms, brands, aliases, abbreviations)
   * 3. Multi-word token intersection (for phrases like "heart attack", "blood pressure")
   * 4. Medical phonetic bucket lookup (handles spoken mishearings like "new monia", "sore eye a sis", "kole sis tectomy", "zero stomia")
   * 5. Dual trigram candidate retrieval (spelling trigrams + phonetic trigrams) + bounded Damerau-Levenshtein scoring
   */
  search(
    rawQuery: string,
    category: EntryType | 'all' = 'all',
    limit = 25,
    queryId = 0,
    domain: CallDomain | 'all' = 'all',
    strictDomain = false
  ): SearchResponse {
    const t0 = performance.now();
    const trimmed = rawQuery.trim();
    const catCode = category === 'all' ? -1 : ENTRY_TYPES.indexOf(category);
    const domainBit = domain === 'all' ? 0 : DOMAIN_BITS[domain];

    if (!trimmed || this.rows.length === 0) {
      // Return top frequent entries when empty (filtered by call domain and category)
      const hits: SearchHit[] = [];
      for (let i = 0; i < this.rows.length && hits.length < limit; i++) {
        const row = this.rows[i];
        if (catCode !== -1 && row[2] !== catCode) continue;
        if (domainBit !== 0 && ((row[13] ?? DOMAIN_BITS.medical) & domainBit) === 0) continue;
        hits.push(this.toHit(row, row[4], 'exact', row[1]));
      }
      return {
        queryId,
        query: rawQuery,
        elapsedMs: performance.now() - t0,
        tier: this.tier,
        totalIndexed: this.rows.length,
        hits
      };
    }

    const normQ = normalizeText(trimmed);
    const compactQ = normalizeCompact(trimmed);
    const abbrevQ = normalizeAbbrev(trimmed);
    const phonNormQ = medicalPhoneticNorm(trimmed);
    const [phonKey1, phonKey2] = medicalPhoneticKeys(trimmed);

    // Track best score & match metadata per entryIdx
    const bestScore = new Map<number, number>();
    const bestKind = new Map<number, MatchKind>();
    const bestMatchedText = new Map<number, string>();

    const recordHit = (entryIdx: number, score: number, kind: MatchKind, matchedText: string) => {
      const row = this.rows[entryIdx];
      if (catCode !== -1 && row[2] !== catCode) return;
      const rowMask = row[13] ?? DOMAIN_BITS.medical;
      const inDomain = domainBit !== 0 && (rowMask & domainBit) !== 0;
      if (domainBit !== 0 && strictDomain && !inDomain) return;

      const freqBoost = row[4] * 0.28;
      // Context priority boost: when in a specific Call Mode (e.g. Courts, Auto Ins., 911),
      // terms belonging to that call type rank first while cross-domain lookups still remain reachable!
      const domainBoost = inDomain ? 240 : 0;
      const total = score + freqBoost + domainBoost;
      const prev = bestScore.get(entryIdx);
      if (prev === undefined || total > prev) {
        bestScore.set(entryIdx, total);
        bestKind.set(entryIdx, kind);
        bestMatchedText.set(entryIdx, matchedText);
      }
    };

    // === 1. Exact abbreviation match ===
    if (abbrevQ.length >= 1 && abbrevQ.length <= 12) {
      const abHits = this.abbrevMap.get(abbrevQ);
      if (abHits) {
        for (const nameIdx of abHits) {
          const nm = this.names[nameIdx];
          const isAbbrevEntry = this.rows[nm.entryIdx][2] === 4;
          recordHit(nm.entryIdx, isAbbrevEntry ? 1150 : 1080, 'abbrev', nm.display);
        }
      }
    }

    // === 2. Exact normalized or space-collapsed match ===
    const exHits = this.exactMap.get(normQ);
    if (exHits) {
      for (const nameIdx of exHits) {
        const nm = this.names[nameIdx];
        const isAbbrEntry = this.rows[nm.entryIdx][2] === 4;
        const base =
          nm.kind === 0
            ? 1200
            : nm.kind === 4
              ? isAbbrEntry
                ? 1050
                : 1140
              : nm.kind === 3
                ? 1120
                : nm.kind === 1
                  ? 1110
                  : 1040;
        const mk: MatchKind = nm.kind === 0 ? 'exact' : nm.kind === 4 ? 'spanish' : nm.kind === 3 ? 'brand' : nm.kind === 1 ? 'abbrev' : 'alias';
        recordHit(nm.entryIdx, base, mk, nm.display);
      }
    }
    const excHits = this.exactCompactMap.get(compactQ);
    if (excHits) {
      for (const nameIdx of excHits) {
        const nm = this.names[nameIdx];
        const isAbbrEntry = this.rows[nm.entryIdx][2] === 4;
        const base =
          nm.kind === 0
            ? 1160
            : nm.kind === 4
              ? isAbbrEntry
                ? 1020
                : 1100
              : nm.kind === 3
                ? 1090
                : 1020;
        const mk: MatchKind = nm.kind === 0 ? 'exact' : nm.kind === 4 ? 'spanish' : nm.kind === 3 ? 'brand' : 'alias';
        recordHit(nm.entryIdx, base, mk, nm.display);
      }
    }

    // === 3. Binary-search prefix scan ===
    if (normQ.length >= 1) {
      const start = this.binarySearchPrefixStart(normQ);
      const maxScan = normQ.length <= 2 ? 400 : 350;
      const end = Math.min(this.sortedNames.length, start + maxScan);
      for (let i = start; i < end; i++) {
        const nm = this.sortedNames[i];
        if (!nm.norm.startsWith(normQ)) break;
        const lenRatio = normQ.length / Math.max(nm.norm.length, 1);
        const kindBase = nm.kind === 0 ? 860 : nm.kind === 4 ? 830 : nm.kind === 3 ? 810 : nm.kind === 1 ? 820 : 740;
        const mk: MatchKind = nm.kind === 0 ? 'prefix' : nm.kind === 4 ? 'spanish' : nm.kind === 3 ? 'brand' : nm.kind === 1 ? 'abbrev' : 'alias';
        recordHit(nm.entryIdx, kindBase + lenRatio * 140, mk, nm.display);
      }
    }

    // === 4. Multi-word token matching (for phrases like "chest pain", "heart att", "blood thinner") ===
    const tokens = normQ.split(' ').filter((w) => w.length >= 2);
    if (tokens.length >= 2) {
      const tokenCounts = new Map<number, number>();
      for (let t = 0; t < tokens.length; t++) {
        const tok = tokens[t];
        const isLast = t === tokens.length - 1;
        const exactList = this.tokenMap.get(tok);
        if (exactList) {
          const cap = Math.min(exactList.length, 600);
          for (let j = 0; j < cap; j++) {
            const idx = exactList[j];
            tokenCounts.set(idx, (tokenCounts.get(idx) || 0) + 2);
          }
        }
        // Prefix support on the last token while user is mid-typing
        if (isLast && tok.length >= 3) {
          const pStart = this.binarySearchPrefixStart(tok);
          const pEnd = Math.min(this.sortedNames.length, pStart + 120);
          for (let j = pStart; j < pEnd; j++) {
            const nm = this.sortedNames[j];
            if (!nm.norm.startsWith(tok)) break;
            if (tokenCounts.has(nm.entryIdx)) {
              tokenCounts.set(nm.entryIdx, (tokenCounts.get(nm.entryIdx) || 0) + 1);
            }
          }
        }
      }

      const targetScore = tokens.length * 2;
      for (const [entryIdx, count] of tokenCounts) {
        if (count >= Math.max(3, targetScore - 1)) {
          const fullCoverage = count >= targetScore;
          const eNorm = this.entryNorm[entryIdx];
          const isExactPhraseSubstr = eNorm.includes(normQ);
          const score = fullCoverage ? (isExactPhraseSubstr ? 930 : 840) : 700;
          recordHit(entryIdx, score, isExactPhraseSubstr ? 'substring' : 'alias', this.rows[entryIdx][1]);
        }
      }
    }

    // === 5. Medical phonetic bucket lookup (spoken mishearings!) ===
    // e.g. "new monia" -> pneumonia, "sore eye a sis" -> psoriasis, "kole sis tectomy" -> cholecystectomy
    if (phonKey1.length >= 2) {
      const bucket1 = this.phonPrimaryMap.get(phonKey1);
      if (bucket1) {
        const cap = Math.min(bucket1.length, 300);
        for (let i = 0; i < cap; i++) {
          const idx = bucket1[i];
          const pDist = damerauLevenshtein(phonNormQ, this.entryPhonNorm[idx], 4);
          const sDist = damerauLevenshtein(compactQ, this.entryCompact[idx], 5);
          const exactPhon = phonNormQ === this.entryPhonNorm[idx];
          const score = exactPhon
            ? 940
            : Math.max(660, 890 - pDist * 45 - Math.min(sDist, 5) * 10);
          recordHit(idx, score, 'phonetic', this.rows[idx][1]);
        }
      }
    }
    if (phonKey2.length >= 2) {
      const bucket2 = this.phonSecondaryMap.get(phonKey2);
      if (bucket2) {
        const cap = Math.min(bucket2.length, 250);
        for (let i = 0; i < cap; i++) {
          const idx = bucket2[i];
          const pDist = damerauLevenshtein(phonNormQ, this.entryPhonNorm[idx], 5);
          if (pDist <= 4 || phonKey2.length >= 4) {
            const score = Math.max(600, 810 - pDist * 40);
            recordHit(idx, score, 'phonetic', this.rows[idx][1]);
          }
        }
      }
    }

    // === 6. Dual-trigram fuzzy & phonetic-fuzzy candidate search ===
    // Always run when query >= 3 chars so we return rich "similar suggestions" even if 1 exact hit exists!
    if (compactQ.length >= 3) {
      this.resetCandidates();

      // A) Spelling trigrams (handles typos, swapped letters, dropped/extra letters)
      const paddedSpell = `^${compactQ.slice(0, 32)}$`;
      const qSpellTriCount = Math.max(1, paddedSpell.length - 2);
      for (let i = 0; i <= paddedSpell.length - 3; i++) {
        const tri = paddedSpell.slice(i, i + 3);
        const list = this.spellTrigramMap.get(tri);
        if (!list) continue;
        const cap = Math.min(list.length, MAX_TRIGRAM_SCAN);
        for (let j = 0; j < cap; j++) {
          this.addCandidateWeight(list[j], 10);
        }
      }

      // B) Phonetic trigrams (handles misheard words even when phonetic key differs by 1-2 sounds!)
      let qPhonTriCount = 0;
      if (phonNormQ.length >= 3) {
        const paddedPhon = `^${phonNormQ.slice(0, 28)}$`;
        qPhonTriCount = Math.max(1, paddedPhon.length - 2);
        for (let i = 0; i <= paddedPhon.length - 3; i++) {
          const tri = paddedPhon.slice(i, i + 3);
          const list = this.phonTrigramMap.get(tri);
          if (!list) continue;
          const cap = Math.min(list.length, MAX_TRIGRAM_SCAN);
          for (let j = 0; j < cap; j++) {
            this.addCandidateWeight(list[j], 11);
          }
        }
      }

      // Filter and select top ~180 trigram candidates for exact Damerau-Levenshtein re-ranking
      const minThreshold = compactQ.length <= 4 ? 10 : compactQ.length <= 7 ? 20 : 30;
      const topCands: { idx: number; raw: number }[] = [];
      for (let i = 0; i < this.candTouchedLen; i++) {
        const idx = this.candTouched[i];
        const row = this.rows[idx];
        if (catCode !== -1 && row[2] !== catCode) continue;
        const rowMask = row[13] ?? DOMAIN_BITS.medical;
        const inDomain = domainBit !== 0 && (rowMask & domainBit) !== 0;
        if (domainBit !== 0 && strictDomain && !inDomain) continue;
        const w = this.candScore[idx];
        if (w >= minThreshold) {
          topCands.push({ idx, raw: w + (row[4] >> 4) + (inDomain ? 14 : 0) });
        }
      }

      if (topCands.length > 180) {
        topCands.sort((a, b) => b.raw - a.raw);
        topCands.length = 180;
      }

      const maxSpellDist = compactQ.length <= 4 ? 1 : compactQ.length <= 8 ? 2 : compactQ.length <= 13 ? 3 : 4;
      const maxPhonDist = phonNormQ.length <= 4 ? 1 : phonNormQ.length <= 8 ? 2 : 3;

      for (let i = 0; i < topCands.length; i++) {
        const idx = topCands[i].idx;
        const targetCompact = this.entryCompact[idx];
        const targetPhon = this.entryPhonNorm[idx];

        // Compute spelling edit distance (full string OR prefix window for incomplete words)
        let sDist = damerauLevenshtein(compactQ, targetCompact, maxSpellDist);
        let isPrefixFuzzy = false;
        if (sDist > maxSpellDist && targetCompact.length > compactQ.length + 2 && compactQ.length >= 4) {
          // Check fuzzy prefix (user typed a misspelled prefix of a longer medical word!)
          const prefDist = damerauLevenshtein(compactQ, targetCompact.slice(0, compactQ.length + 1), Math.min(2, maxSpellDist));
          if (prefDist <= 2) {
            sDist = prefDist;
            isPrefixFuzzy = true;
          }
        }

        // Compute phonetic edit distance
        let pDist = maxPhonDist + 1;
        let isPhonPrefix = false;
        if (phonNormQ.length >= 3 && targetPhon.length >= 3) {
          pDist = damerauLevenshtein(phonNormQ, targetPhon, maxPhonDist);
          if (pDist > maxPhonDist && targetPhon.length > phonNormQ.length + 2 && phonNormQ.length >= 4) {
            const pPref = damerauLevenshtein(phonNormQ, targetPhon.slice(0, phonNormQ.length + 1), Math.min(2, maxPhonDist));
            if (pPref <= 2) {
              pDist = pPref;
              isPhonPrefix = true;
            }
          }
        }

        // Also check substring containment on compact or phonetic string (e.g. "tectomy" -> cholecystectomy)
        const isSubstr = compactQ.length >= 4 && targetCompact.includes(compactQ);
        const isPhonSubstr = phonNormQ.length >= 4 && targetPhon.includes(phonNormQ);

        if (sDist <= maxSpellDist) {
          const sim = 1 - sDist / Math.max(compactQ.length, isPrefixFuzzy ? compactQ.length + 1 : targetCompact.length);
          const base = isPrefixFuzzy ? 650 : 770;
          recordHit(idx, base + sim * 180 - sDist * 45, 'fuzzy', this.rows[idx][1]);
        }

        if (pDist <= maxPhonDist) {
          const sim = 1 - pDist / Math.max(phonNormQ.length, isPhonPrefix ? phonNormQ.length + 1 : targetPhon.length);
          const base = isPhonPrefix ? 640 : 790;
          recordHit(idx, base + sim * 190 - pDist * 45, 'phonetic', this.rows[idx][1]);
        } else if (isSubstr || isPhonSubstr) {
          const ratio = compactQ.length / Math.max(targetCompact.length, 1);
          recordHit(idx, 560 + ratio * 150, isSubstr ? 'substring' : 'phonetic', this.rows[idx][1]);
        } else {
          // Still allow strong trigram overlap as a soft "similar" suggestion when user misspelled heavily
          const denom = Math.max(1, qSpellTriCount * 10 + qPhonTriCount * 11);
          const overlapRatio = this.candScore[idx] / denom;
          if (overlapRatio >= 0.34) {
            recordHit(idx, 420 + overlapRatio * 220, 'fuzzy', this.rows[idx][1]);
          }
        }
      }
    }

    // Sort all scored hits by descending score
    const ranked = Array.from(bestScore.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit);

    const hits: SearchHit[] = ranked.map(([entryIdx, score]) => {
      const row = this.rows[entryIdx];
      return this.toHit(
        row,
        Math.round(score),
        bestKind.get(entryIdx) || 'fuzzy',
        bestMatchedText.get(entryIdx) || row[1]
      );
    });

    // Determine "Did you mean" banner when top hit was found via phonetic/fuzzy correction
    let didYouMean: string | undefined;
    if (
      hits.length > 0 &&
      (hits[0].matchKind === 'phonetic' || hits[0].matchKind === 'fuzzy') &&
      normalizeCompact(hits[0].term) !== compactQ
    ) {
      didYouMean = hits[0].term;
    }

    return {
      queryId,
      query: rawQuery,
      elapsedMs: performance.now() - t0,
      tier: this.tier,
      totalIndexed: this.rows.length,
      hits,
      didYouMean
    };
  }

  /**
   * Finds look-alike / sound-alike (LASA) and root-related terms for a selected entry,
   * so interpreters can immediately verify they didn't mishear a near-homophone
   * (e.g., Hydroxyzine vs Hydralazine, Hypoglycemia vs Hyperglycemia, Nephritis vs Nephrosis).
   */
  findRelated(entryId: string, term: string, limit = 10): RelatedHit[] {
    const selfIdx = this.idToIdx.get(entryId);
    const compact = normalizeCompact(term);
    const phonNorm = medicalPhoneticNorm(term);
    const [p1, p2] = medicalPhoneticKeys(term);

    const results = new Map<number, { score: number; reason: RelatedHit['reason'] }>();

    const add = (idx: number, score: number, reason: RelatedHit['reason']) => {
      if (idx === selfIdx) return;
      const prev = results.get(idx);
      if (!prev || score > prev.score) {
        results.set(idx, { score, reason });
      }
    };

    // 1. Same phonetic buckets -> "Sounds similar"
    if (p1.length >= 2) {
      const b1 = this.phonPrimaryMap.get(p1);
      if (b1) {
        for (let i = 0; i < Math.min(b1.length, 40); i++) {
          const idx = b1[i];
          add(idx, 900 + this.rows[idx][4] * 0.2, 'Sounds similar');
        }
      }
    }
    if (p2.length >= 2) {
      const b2 = this.phonSecondaryMap.get(p2);
      if (b2) {
        for (let i = 0; i < Math.min(b2.length, 40); i++) {
          const idx = b2[i];
          const pDist = damerauLevenshtein(phonNorm, this.entryPhonNorm[idx], 3);
          if (pDist <= 3) {
            add(idx, 820 - pDist * 40 + this.rows[idx][4] * 0.2, 'Sounds similar');
          }
        }
      }
    }

    // 2. Trigram neighbors -> "Similar spelling" / "Sounds similar"
    if (compact.length >= 4) {
      this.resetCandidates();
      const padded = `^${compact.slice(0, 28)}$`;
      for (let i = 0; i <= padded.length - 3; i++) {
        const list = this.spellTrigramMap.get(padded.slice(i, i + 3));
        if (!list) continue;
        for (let j = 0; j < Math.min(list.length, 400); j++) {
          this.addCandidateWeight(list[j], 10);
        }
      }
      const paddedP = `^${phonNorm.slice(0, 24)}$`;
      for (let i = 0; i <= paddedP.length - 3; i++) {
        const list = this.phonTrigramMap.get(paddedP.slice(i, i + 3));
        if (!list) continue;
        for (let j = 0; j < Math.min(list.length, 400); j++) {
          this.addCandidateWeight(list[j], 11);
        }
      }

      const topCands: { idx: number; w: number }[] = [];
      for (let i = 0; i < this.candTouchedLen; i++) {
        const idx = this.candTouched[i];
        if (idx === selfIdx) continue;
        const w = this.candScore[idx];
        if (w >= 30) topCands.push({ idx, w: w + (this.rows[idx][4] >> 4) });
      }
      topCands.sort((a, b) => b.w - a.w);
      if (topCands.length > 80) topCands.length = 80;

      for (const c of topCands) {
        const sDist = damerauLevenshtein(compact, this.entryCompact[c.idx], 4);
        const pDist = damerauLevenshtein(phonNorm, this.entryPhonNorm[c.idx], 4);
        if (pDist <= 3) {
          add(c.idx, 780 - pDist * 45 + this.rows[c.idx][4] * 0.2, 'Sounds similar');
        } else if (sDist <= 3) {
          add(c.idx, 740 - sDist * 45 + this.rows[c.idx][4] * 0.2, 'Similar spelling');
        } else if (c.w >= 60) {
          add(c.idx, 520 + c.w + this.rows[c.idx][4] * 0.15, 'Related term');
        }
      }
    }

    return Array.from(results.entries())
      .sort((a, b) => b[1].score - a[1].score)
      .slice(0, limit)
      .map(([idx, meta]) => {
        const row = this.rows[idx];
        return {
          id: row[0],
          term: row[1],
          type: ENTRY_TYPES[row[2]] || 'other',
          shard: row[3],
          respelling: row[5],
          esTerm: row[12] || undefined,
          reason: meta.reason
        };
      });
  }

  private toHit(
    row: CompactIndexRow,
    score: number,
    matchKind: MatchKind,
    matchedText: string
  ): SearchHit {
    return {
      id: row[0],
      term: row[1],
      type: ENTRY_TYPES[row[2]] || 'other',
      domainMask: row[13] ?? DOMAIN_BITS.medical,
      shard: row[3],
      freqRank: row[4],
      respelling: row[5],
      ipa: row[6],
      pronStatus: row[7] === 1 ? 'verified' : 'generated',
      preview: row[8],
      esTerm: row[12] || '',
      score,
      matchKind,
      matchedText,
      abbrevs: row[10],
      brands: row[11]
    };
  }
}
