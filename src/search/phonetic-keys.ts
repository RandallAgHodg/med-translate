/**
 * Ultra-fast medical-domain phonetic encoder & normalizer for interpreters.
 *
 * Optimizations:
 * - Fast-path ASCII normalization (skips costly NFD when pure ASCII)
 * - O(1) spoken-word dictionary lookup (replaces 34 regex scans)
 * - `medicalPhoneticKeysFromNorm()` avoids double-encoding during index build
 */

const NON_ASCII_RE = /[^\x00-\x7f]/;
const DIACRITIC_RE = /[\u0300-\u036f]/g;

const SPOKEN_WORDS: Record<string, string> = {
  new: 'nu',
  knew: 'nu',
  eye: 'i',
  high: 'hi',
  sigh: 'si',
  see: 'si',
  sea: 'si',
  sore: 'sor',
  sir: 'sir',
  hear: 'hir',
  here: 'hir',
  knee: 'ni',
  knuckle: 'nukl',
  phlegm: 'flem',
  ache: 'ak',
  zero: 'ziro',
  flu: 'flu',
  flew: 'flu',
  blue: 'blu',
  blew: 'blu',
  fill: 'fil',
  feel: 'fil',
  pill: 'pil',
  peel: 'pil',
  sist: 'sist',
  cyst: 'sist',
  coly: 'koli',
  kole: 'koli',
  coal: 'kol',
  core: 'kor',
  die: 'di',
  dye: 'di',
  my: 'mi',
  by: 'bi',
  tie: 'ti',
  thy: 'ti',
  suh: 'su',
  peena: 'pina',
  dite: 'dit',
  rayn: 'ran',
  leen: 'lin',
  lean: 'lin',
  lie: 'li',
  heap: 'hip',
  vwahr: 'fwar',
  vwar: 'fwar',
  deer: 'dir',
  crow: 'kro',
  turn: 'turn',
  shun: 'shun'
};

function stripAccents(s: string): string {
  return NON_ASCII_RE.test(s) ? s.normalize('NFD').replace(DIACRITIC_RE, '') : s;
}

export function normalizeText(input: string): string {
  let s = stripAccents(input.toLowerCase());
  s = s.replace(/[^a-z0-9]+/g, ' ').trim();
  return s;
}

export function normalizeCompact(input: string): string {
  return stripAccents(input.toLowerCase()).replace(/[^a-z0-9]/g, '');
}

export function normalizeAbbrev(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9/]/g, '');
}

/**
 * Normalizes spoken/misheard English spellings AND Greek/Latin medical spellings
 * into a shared phonetic spelling before skeleton reduction.
 */
export function medicalPhoneticNorm(raw: string): string {
  let s = stripAccents(raw.toLowerCase()).replace(/[^a-z\s]/g, ' ').trim();
  if (!s) return '';

  // Fast O(1) word-level spoken substitution + collapse spaces
  if (s.includes(' ')) {
    const parts = s.split(/\s+/);
    let out = '';
    for (let i = 0; i < parts.length; i++) {
      const w = parts[i];
      out += SPOKEN_WORDS[w] ?? w;
    }
    s = out;
  } else {
    s = SPOKEN_WORDS[s] ?? s;
  }

  // Greek / Latin / Medical / Legal silent letters & digraphs
  if (s.includes('asthma')) s = s.replace(/asthma/g, 'azma');
  if (s.includes('pneum')) s = s.replace(/pneum/g, 'num');
  if (s.includes('pn')) s = s.replace(/pn/g, 'n');
  if (s.includes('subpoen')) s = s.replace(/subpoen/g, 'supin');
  if (s.includes('indict')) s = s.replace(/indict/g, 'indit');
  if (s.includes('arraign')) s = s.replace(/arraign/g, 'aran');
  if (s.includes('voirdire')) s = s.replace(/voirdire/g, 'fwardir');
  if (s.includes('quet')) s = s.replace(/quet/g, 'ket');
  if (s.includes('lien')) s = s.replace(/lien/g, 'lin');
  if (s.includes('bailiff')) s = s.replace(/bailiff/g, 'balif');
  if (s.includes('mortgage')) s = s.replace(/mortgage/g, 'morgaj');
  if (s.includes('escrow')) s = s.replace(/escrow/g, 'eskro');
  if (s.includes('liheap')) s = s.replace(/liheap/g, 'lihip');
  if (s.charCodeAt(0) === 112) {
    // 'p'
    if (s.startsWith('ps')) s = 's' + s.slice(2);
    else if (s.startsWith('pt')) s = 't' + s.slice(2);
  } else if (s.startsWith('gn') || s.startsWith('kn') || s.startsWith('mn')) {
    s = 'n' + s.slice(2);
  } else if (s.startsWith('wr')) {
    s = 'r' + s.slice(2);
  } else if (s.charCodeAt(0) === 120) {
    // leading 'x' -> 'z'
    s = 'z' + s.slice(1);
  }

  s = s
    .replace(/rrh|rh/g, 'r')
    .replace(/ph/g, 'f')
    .replace(/ough/g, 'of')
    .replace(/eigh/g, 'a')
    .replace(/igh/g, 'i')
    .replace(/gh(?=[aeiouy]|$)/g, '')
    .replace(/ae|oe/g, 'e')
    .replace(/eu|ew/g, 'u')
    .replace(/qu/g, 'kw')
    .replace(/ck/g, 'k')
    .replace(/sch/g, 'sk')
    .replace(/[tc]ion|sion|cian/g, 'shun')
    .replace(/[tc]ious/g, 'shus')
    .replace(/[sz]ure$/g, 'shur')
    .replace(/dge/g, 'j')
    .replace(/sc(?=[eiy])/g, 's')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/ch/g, 'k')
    .replace(/x/g, 'ks')
    .replace(/g(?=[eiy])/g, 'j')
    .replace(/wh/g, 'w')
    .replace(/th/g, 't')
    .replace(/[sz]h/g, 's');

  // Single-pass final character fold (c->k, y->i, z->s, v->f, q->k) + dedupe consecutive chars
  let res = '';
  let prev = 0;
  for (let i = 0; i < s.length; i++) {
    let ch = s.charCodeAt(i);
    if (ch === 99 || ch === 113) ch = 107; // c, q -> k
    else if (ch === 121) ch = 105; // y -> i
    else if (ch === 122) ch = 115; // z -> s
    else if (ch === 118) ch = 102; // v -> f
    if (ch !== prev) {
      res += String.fromCharCode(ch);
      prev = ch;
    }
  }

  return res;
}

/**
 * Generates [primaryKey, secondaryKey] directly from an already-normalized phonetic string.
 */
export function medicalPhoneticKeysFromNorm(norm: string): [string, string] {
  if (!norm) return ['', ''];

  // Primary: keep first char + drop internal vowels & h, dedupe consecutive
  let p1 = norm[0];
  let prev1 = norm.charCodeAt(0);
  for (let i = 1; i < norm.length && p1.length < 14; i++) {
    const c = norm.charCodeAt(i);
    // skip a(97), e(101), i(105), o(111), u(117), h(104)
    if (c === 97 || c === 101 || c === 105 || c === 111 || c === 117 || c === 104) continue;
    if (c !== prev1) {
      p1 += String.fromCharCode(c);
      prev1 = c;
    }
  }

  // Secondary: normalize initial vowel to 'A', merge voicing (b->p, d->t, j/g->k)
  let c0 = norm.charCodeAt(0);
  if (c0 === 97 || c0 === 101 || c0 === 105 || c0 === 111 || c0 === 117) c0 = 65; // 'A'
  else if (c0 === 98) c0 = 112; // b->p
  else if (c0 === 100) c0 = 116; // d->t
  else if (c0 === 103 || c0 === 106) c0 = 107; // g,j->k

  let p2 = String.fromCharCode(c0);
  let prev2 = c0;
  for (let i = 1; i < norm.length && p2.length < 12; i++) {
    let c = norm.charCodeAt(i);
    if (c === 97 || c === 101 || c === 105 || c === 111 || c === 117 || c === 104) continue;
    if (c === 98) c = 112;
    else if (c === 100) c = 116;
    else if (c === 103 || c === 106) c = 107;
    if (c !== prev2) {
      p2 += String.fromCharCode(c);
      prev2 = c;
    }
  }

  return [p1, p2];
}

export function medicalPhoneticKeys(raw: string): [string, string] {
  return medicalPhoneticKeysFromNorm(medicalPhoneticNorm(raw));
}

/**
 * Bounded Damerau-Levenshtein edit distance using a reusable flat Int16Array.
 */
let dlBuf = new Int16Array(2048);

export function damerauLevenshtein(a: string, b: string, maxDist = 4): number {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  if (la === 0) return lb;
  if (lb === 0) return la;

  const cols = lb + 1;
  const needed = (la + 1) * cols;
  if (dlBuf.length < needed) dlBuf = new Int16Array(needed * 2);
  const d = dlBuf;

  for (let i = 0; i <= la; i++) d[i * cols] = i;
  for (let j = 0; j <= lb; j++) d[j] = j;

  for (let i = 1; i <= la; i++) {
    let rowMin = maxDist + 1;
    const ai = a.charCodeAt(i - 1);
    const rowOff = i * cols;
    const prevOff = (i - 1) * cols;
    const prev2Off = (i - 2) * cols;
    for (let j = 1; j <= lb; j++) {
      const bj = b.charCodeAt(j - 1);
      const cost = ai === bj ? 0 : 1;
      let val = d[prevOff + j] + 1;
      const ins = d[rowOff + (j - 1)] + 1;
      const sub = d[prevOff + (j - 1)] + cost;
      if (ins < val) val = ins;
      if (sub < val) val = sub;

      if (i > 1 && j > 1 && ai === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === bj) {
        const trans = d[prev2Off + (j - 2)] + 1;
        if (trans < val) val = trans;
      }
      d[rowOff + j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
  }

  return d[la * cols + lb];
}
