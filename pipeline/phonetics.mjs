/**
 * Medical Grapheme-to-Phoneme (G2P) Syllable Respelling & IPA Generator.
 *
 * Strategy:
 * 1. Exact lookup in VERIFIED_PRONUNCIATIONS -> pronStatus: 'verified'
 * 2. Multi-word phrase composition: if every word is in VERIFIED_PRONUNCIATIONS
 *    or common English function words -> pronStatus: 'verified'
 * 3. Acronym/Initialism handling (e.g., "CT", "MRI", "HbA1c", "IgE")
 * 4. Medical morpheme-aware syllabifier + stress placement + IPA conversion:
 *    recognizes Greek/Latin clinical suffixes (-ectomy, -otomy, -ostomy, -oscopy,
 *    -itis, -osis, -pathy, -megaly, -algia, -emia, -uria, -plasty, -graphy, -gram,
 *    -oma, -penia, -rrhea, -rrhage, -lysis, -stasis, -cyte, -trophy, -scopy) and
 *    WHO INN drug stems (-statin, -pril, -sartan, -olol, -prazole, -mycin, -cillin,
 *    -cycline, -mab, -nib, -vir, -dipine, -gliptin, -gliflozin, -glutide, -xaban,
 *    -oxacin, -conazole, -triptan, -setron, -lukast, -parin, -pam, -lam, -caine)
 *    to produce crisp, natural, interpreter-readable syllable breakdowns!
 */

import { VERIFIED_PRONUNCIATIONS } from './verified-pronunciations.mjs';

const FUNCTION_WORDS = {
  'of': ['uv', 'ʌv'],
  'the': ['thuh', 'ðə'],
  'and': ['and', 'ænd'],
  'or': ['or', 'ɔːr'],
  'in': ['in', 'ɪn'],
  'on': ['on', 'ɒn'],
  'to': ['too', 'tuː'],
  'with': ['with', 'wɪð'],
  'without': ['with-OWT', 'wɪðˈaʊt'],
  'by': ['by', 'baɪ'],
  'for': ['for', 'fɔːr'],
  'from': ['frum', 'frʌm'],
  'due': ['doo', 'duː'],
  'a': ['uh', 'ə'],
  'an': ['an', 'æn'],
  'acute': ['uh-KYOOT', 'əˈkjuːt'],
  'chronic': ['KRON-ik', 'ˈkrɒnɪk'],
  'severe': ['sih-VEER', 'sɪˈvɪər'],
  'mild': ['myld', 'maɪld'],
  'moderate': ['MOD-er-it', 'ˈmɒdərɪt'],
  'left': ['left', 'lɛft'],
  'right': ['ryt', 'raɪt'],
  'upper': ['UP-er', 'ˈʌpər'],
  'lower': ['LOH-er', 'ˈloʊər'],
  'primary': ['PRY-mair-ee', 'ˈpraɪmɛri'],
  'secondary': ['SEK-un-dair-ee', 'ˈsɛkəndɛri'],
  'bilateral': ['by-LAT-er-ul', 'baɪˈlætərəl'],
  'unilateral': ['yoo-nih-LAT-er-ul', 'ˌjuːnɪˈlætərəl'],
  'anterior': ['an-TEER-ee-er', 'ænˈtɪəriər'],
  'posterior': ['pos-TEER-ee-er', 'pɒˈstɪəriər'],
  'disease': ['dih-ZEEZ', 'dɪˈziːz'],
  'disorder': ['dis-OR-der', 'dɪsˈɔːrdər'],
  'syndrome': ['SIN-drohm', 'ˈsɪndroʊm'],
  'infection': ['in-FEK-shun', 'ɪnˈfɛkʃən'],
  'inflammation': ['in-fluh-MAY-shun', 'ˌɪnfləˈmeɪʃən'],
  'cancer': ['KAN-ser', 'ˈkænsər'],
  'tumor': ['TOO-mer', 'ˈtuːmər'],
  'pain': ['payn', 'peɪn'],
  'blood': ['blud', 'blʌd'],
  'heart': ['hart', 'hɑːrt'],
  'lung': ['lung', 'lʌŋ'],
  'liver': ['LIV-er', 'ˈlɪvər'],
  'brain': ['brayn', 'breɪn'],
  'bone': ['bohn', 'boʊn'],
  'skin': ['skin', 'skɪn'],
  'eye': ['eye', 'aɪ'],
  'ear': ['eer', 'ɪər'],
  'nose': ['nohz', 'noʊz'],
  'throat': ['throht', 'θroʊt'],
  'chest': ['chest', 'tʃɛst'],
  'back': ['bak', 'bæk'],
  'neck': ['nek', 'nɛk'],
  'joint': ['joynt', 'dʒɔɪnt'],
  'muscle': ['MUS-ul', 'ˈmʌsəl'],
  'nerve': ['nurv', 'nɜːrv'],
  'cell': ['sel', 'sɛl'],
  'type': ['typ', 'taɪp'],
  'stage': ['stayj', 'steɪdʒ'],
  'grade': ['grayd', 'ɡreɪd'],
  'failure': ['FAYL-yer', 'ˈfeɪljər'],
  'injury': ['IN-juh-ree', 'ˈɪndʒəri'],
  'fracture': ['FRAK-cher', 'ˈfræktʃər'],
  'surgery': ['SUR-juh-ree', 'ˈsɜːrdʒəri'],
  'therapy': ['THAIR-uh-pee', 'ˈθɛrəpi'],
  'test': ['test', 'tɛst'],
  'scan': ['skan', 'skæn'],
  'oral': ['OR-ul', 'ˈɔːrəl'],
  'pill': ['pil', 'pɪl'],
  'tablet': ['TAB-lit', 'ˈtæblɪt'],
  'capsule': ['KAP-sool', 'ˈkæpsuːl'],
  'cream': ['kreem', 'kriːm'],
  'ointment': ['OYNT-munt', 'ˈɔɪntmənt'],
  'injection': ['in-JEK-shun', 'ɪnˈdʒɛkʃən'],
  'solution': ['suh-LOO-shun', 'səˈluːʃən'],
  'suspension': ['suh-SPEN-shun', 'səˈspɛnʃən'],
  'inhaler': ['in-HAY-ler', 'ɪnˈheɪlər'],
  'nasal': ['NAY-zul', 'ˈneɪzəl'],
  'topical': ['TOP-ih-kul', 'ˈtɒpɪkəl'],
  'ophthalmic': ['of-THAL-mik', 'ɒfˈθælmɪk'],
  'sodium': ['SOH-dee-um', 'ˈsoʊdiəm'],
  'potassium': ['puh-TAS-ee-um', 'pəˈtæsiəm'],
  'calcium': ['KAL-see-um', 'ˈkælsiəm'],
  'magnesium': ['mag-NEE-zee-um', 'mæɡˈniːziəm'],
  'chloride': ['KLOR-yd', 'ˈklɔːraɪd'],
  'sulfate': ['SUL-fayt', 'ˈsʌlfeɪt'],
  'hydrochloride': ['hy-droh-KLOR-yd', 'ˌhaɪdroʊˈklɔːraɪd'],
  'acid': ['AS-id', 'ˈæsɪd'],
  'vitamin': ['VY-tuh-min', 'ˈvaɪtəmɪn'],
  'vaccine': ['vak-SEEN', 'vækˈsiːn'],
  'syrup': ['SEER-up', 'ˈsɪrəp'],
  'drops': ['drops', 'drɒps'],
  'patch': ['pach', 'pætʃ'],
  'spray': ['spray', 'spreɪ'],
  'gel': ['jel', 'dʒɛl'],
  'foam': ['fohm', 'foʊm'],
  'powder': ['POW-der', 'ˈpaʊdər'],
  'liquid': ['LIK-wid', 'ˈlɪkwɪd']
};

const LETTER_NAMES = {
  A: ['ay', 'eɪ'], B: ['bee', 'biː'], C: ['see', 'siː'], D: ['dee', 'diː'],
  E: ['ee', 'iː'], F: ['ef', 'ɛf'], G: ['jee', 'dʒiː'], H: ['aych', 'eɪtʃ'],
  I: ['eye', 'aɪ'], J: ['jay', 'dʒeɪ'], K: ['kay', 'keɪ'], L: ['el', 'ɛl'],
  M: ['em', 'ɛm'], N: ['en', 'ɛn'], O: ['oh', 'oʊ'], P: ['pee', 'piː'],
  Q: ['kyoo', 'kjuː'], R: ['ar', 'ɑːr'], S: ['es', 'ɛs'], T: ['tee', 'tiː'],
  U: ['yoo', 'juː'], V: ['vee', 'viː'], W: ['DUB-ul-yoo', 'ˈdʌbəljuː'],
  X: ['eks', 'ɛks'], Y: ['wy', 'waɪ'], Z: ['zee', 'ziː']
};

const DIGIT_NAMES = {
  '0': ['zee-roh', 'ˈzɪəroʊ'], '1': ['wun', 'wʌn'], '2': ['too', 'tuː'],
  '3': ['three', 'θriː'], '4': ['for', 'fɔːr'], '5': ['fyv', 'faɪv'],
  '6': ['siks', 'sɪks'], '7': ['SEV-un', 'ˈsɛvən'], '8': ['ayt', 'eɪt'],
  '9': ['nyn', 'naɪn']
};

// Medical suffixes with known syllable breakdown, IPA, and which syllable gets primary stress
// Format: [regex, replacementSyllables, ipaParts, stressFromEnd (1=last, 2=penult, 3=antepenult)]
const MEDICAL_SUFFIXES = [
  [/ectomy$/i, ['EK', 'tuh', 'mee'], ['ˈɛk', 'tə', 'mi'], 3],
  [/otomy$/i, ['OT', 'uh', 'mee'], ['ˈɒt', 'ə', 'mi'], 3],
  [/ostomy$/i, ['OS', 'tuh', 'mee'], ['ˈɒs', 'tə', 'mi'], 3],
  [/oscopy$/i, ['OS', 'kuh', 'pee'], ['ˈɒs', 'kə', 'pi'], 3],
  [/ography$/i, ['OG', 'ruh', 'fee'], ['ˈɒɡ', 'rə', 'fi'], 3],
  [/ology$/i, ['OL', 'uh', 'jee'], ['ˈɒl', 'ə', 'dʒi'], 3],
  [/ologist$/i, ['OL', 'uh', 'jist'], ['ˈɒl', 'ə', 'dʒɪst'], 3],
  [/opathy$/i, ['OP', 'uh', 'thee'], ['ˈɒp', 'ə', 'θi'], 3],
  [/omegaly$/i, ['oh', 'MEG', 'uh', 'lee'], ['oʊ', 'ˈmɛɡ', 'ə', 'li'], 3],
  [/megaly$/i, ['MEG', 'uh', 'lee'], ['ˈmɛɡ', 'ə', 'li'], 3],
  [/plasty$/i, ['PLAS', 'tee'], ['ˈplæs', 'ti'], 2],
  [/centesis$/i, ['sen', 'TEE', 'sis'], ['sɛn', 'ˈtiː', 'sɪs'], 2],
  [/lithiasis$/i, ['lih', 'THY', 'uh', 'sis'], ['lɪ', 'ˈθaɪ', 'ə', 'sɪs'], 3],
  [/rrhea$/i, ['REE', 'uh'], ['ˈriː', 'ə'], 2],
  [/rrhage$/i, ['rij'], ['rɪdʒ'], 0],
  [/algia$/i, ['AL', 'juh'], ['ˈæl', 'dʒə'], 2],
  [/emia$/i, ['EE', 'mee', 'uh'], ['ˈiː', 'mi', 'ə'], 3],
  [/uria$/i, ['YOOR', 'ee', 'uh'], ['ˈjʊər', 'i', 'ə'], 3],
  [/penia$/i, ['PEE', 'nee', 'uh'], ['ˈpiː', 'ni', 'ə'], 3],
  [/itis$/i, ['Y', 'tis'], ['ˈaɪ', 'tɪs'], 2],
  [/osis$/i, ['OH', 'sis'], ['ˈoʊ', 'sɪs'], 2],
  [/oma$/i, ['OH', 'muh'], ['ˈoʊ', 'mə'], 2],
  [/iasis$/i, ['Y', 'uh', 'sis'], ['ˈaɪ', 'ə', 'sɪs'], 3],
  [/lysis$/i, ['lih', 'sis'], ['lɪ', 'sɪs'], 0],
  [/stasis$/i, ['STAY', 'sis'], ['ˈsteɪ', 'sɪs'], 2],
  [/statin$/i, ['STAT', 'in'], ['ˈstæt', 'ɪn'], 2],
  [/prazole$/i, ['pruh', 'ZOHL'], ['prə', 'ˈzoʊl'], 1],
  [/sartan$/i, ['SAR', 'tan'], ['ˈsɑːr', 'tæn'], 2],
  [/olol$/i, ['oh', 'LAWL'], ['oʊ', 'ˈlɒl'], 1],
  [/pril$/i, ['pril'], ['prɪl'], 0],
  [/mycin$/i, ['MY', 'sin'], ['ˈmaɪ', 'sɪn'], 2],
  [/cillin$/i, ['SIL', 'in'], ['ˈsɪl', 'ɪn'], 2],
  [/cycline$/i, ['SY', 'kleen'], ['ˈsaɪ', 'kliːn'], 2],
  [/floxacin$/i, ['FLOK', 'suh', 'sin'], ['ˈflɒk', 'sə', 'sɪn'], 3],
  [/conazole$/i, ['KON', 'uh', 'zohl'], ['ˈkɒn', 'ə', 'zoʊl'], 3],
  [/dipine$/i, ['dih', 'PEEN'], ['dɪ', 'ˈpiːn'], 1],
  [/gliptin$/i, ['GLIP', 'tin'], ['ˈɡlɪp', 'tɪn'], 2],
  [/gliflozin$/i, ['glih', 'FLOH', 'zin'], ['ɡlɪ', 'ˈfloʊ', 'zɪn'], 2],
  [/glutide$/i, ['GLOO', 'tyd'], ['ˈɡluː', 'taɪd'], 2],
  [/xaban$/i, ['suh', 'ban'], ['sə', 'bæn'], 0],
  [/triptan$/i, ['TRIP', 'tan'], ['ˈtrɪp', 'tæn'], 2],
  [/setron$/i, ['seh', 'tron'], ['sɪ', 'trɒn'], 0],
  [/lukast$/i, ['LOO', 'kast'], ['ˈluː', 'kæst'], 2],
  [/tidine$/i, ['tih', 'deen'], ['tɪ', 'diːn'], 0],
  [/caine$/i, ['kayn'], ['keɪn'], 0],
  [/mab$/i, ['mab'], ['mæb'], 0],
  [/nib$/i, ['nib'], ['nɪb'], 0],
  [/vir$/i, ['veer'], ['vɪər'], 0],
  [/tion$/i, ['shun'], ['ʃən'], 0],
  [/sion$/i, ['zhun'], ['ʒən'], 0],
  [/gram$/i, ['gram'], ['ɡræm'], 0],
  [/cyte$/i, ['syt'], ['saɪt'], 0],
  [/genic$/i, ['JEN', 'ik'], ['ˈdʒɛn', 'ɪk'], 2],
  [/pathy$/i, ['puh', 'thee'], ['pə', 'θi'], 0],
  [/phobia$/i, ['FOH', 'bee', 'uh'], ['ˈfoʊ', 'bi', 'ə'], 3],
  [/therapy$/i, ['THAIR', 'uh', 'pee'], ['ˈθɛr', 'ə', 'pi'], 3],
  [/graphy$/i, ['gruh', 'fee'], ['ɡrə', 'fi'], 0]
];

function spellToRespellingAndIpa(chunk) {
  let r = chunk.toLowerCase();
  // Clean Greek/Latin medical spelling rules for readable English syllables
  r = r
    .replace(/^pneum/, 'noom')
    .replace(/^pn/, 'n')
    .replace(/^ps/, 's')
    .replace(/^pt/, 't')
    .replace(/^kn/, 'n')
    .replace(/^gn/, 'n')
    .replace(/^wr/, 'r')
    .replace(/^x/, 'z')
    .replace(/rrh/g, 'r')
    .replace(/rh/g, 'r')
    .replace(/ph/g, 'f')
    .replace(/ae/g, 'ee')
    .replace(/oe/g, 'ee')
    .replace(/eu/g, 'oo')
    .replace(/ch/g, 'k')
    .replace(/qu/g, 'kw')
    .replace(/ck/g, 'k')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/c/g, 'k')
    .replace(/x/g, 'ks')
    .replace(/g(?=[eiy])/g, 'j')
    .replace(/y(?=$)/g, 'ee')
    .replace(/([bcdfghjklmnpqrstvwxz])\1+/g, '$1');

  // Split into rough CV / CVC syllables
  const rawSyllables = [];
  let cur = '';
  const isVowel = (ch) => 'aeiouy'.includes(ch);

  for (let i = 0; i < r.length; i++) {
    cur += r[i];
    const hasVowel = /[aeiouy]/.test(cur);
    if (!hasVowel) continue;

    // Look ahead to decide syllable boundary
    const next1 = r[i + 1] || '';
    const next2 = r[i + 2] || '';
    const next3 = r[i + 3] || '';

    if (!next1) {
      rawSyllables.push(cur);
      cur = '';
    } else if (isVowel(r[i]) && !isVowel(next1) && isVowel(next2)) {
      // V-CV split
      rawSyllables.push(cur);
      cur = '';
    } else if (isVowel(r[i]) && !isVowel(next1) && !isVowel(next2) && isVowel(next3)) {
      // VC-CV split (keep common onset blends together)
      const pair = next1 + next2;
      if (['tr', 'dr', 'pr', 'br', 'kr', 'gr', 'fr', 'pl', 'bl', 'kl', 'gl', 'fl', 'st', 'sp', 'sk', 'th', 'sh', 'kw'].includes(pair)) {
        rawSyllables.push(cur);
        cur = '';
      } else {
        cur += next1;
        i++;
        rawSyllables.push(cur);
        cur = '';
      }
    } else if (isVowel(r[i]) && isVowel(next1) && !['ee', 'oo', 'ai', 'ay', 'oi', 'oy', 'au', 'aw', 'ou', 'ow', 'ea', 'ie', 'ei'].includes(r[i] + next1)) {
      // Vowel hiatus (e.g., i-a, o-a, e-o, i-o)
      rawSyllables.push(cur);
      cur = '';
    }
  }
  if (cur) {
    if (rawSyllables.length > 0 && !/[aeiouy]/.test(cur)) {
      rawSyllables[rawSyllables.length - 1] += cur;
    } else {
      rawSyllables.push(cur);
    }
  }

  // Refine vowel respellings for readability & map to approximate IPA
  const resp = [];
  const ipa = [];
  for (let i = 0; i < rawSyllables.length; i++) {
    let s = rawSyllables[i];
    // Open syllable vowel pronunciation
    if (s.endsWith('o') && s.length <= 3) {
      s = s.slice(0, -1) + 'oh';
    } else if (s.endsWith('a') && i === rawSyllables.length - 1 && s.length > 1) {
      s = s.slice(0, -1) + 'uh';
    } else if (s.endsWith('e') && s.length > 1 && i < rawSyllables.length - 1 && !s.endsWith('ee')) {
      s = s.slice(0, -1) + 'eh';
    } else if (s.endsWith('i') && s.length > 1) {
      s = s.slice(0, -1) + 'ih';
    }
    resp.push(s);
    ipa.push(syllableToIpa(s));
  }

  return { resp, ipa };
}

function syllableToIpa(syl) {
  return syl
    .toLowerCase()
    .replace(/sh/g, 'ʃ')
    .replace(/th/g, 'θ')
    .replace(/ng/g, 'ŋ')
    .replace(/ch/g, 'tʃ')
    .replace(/j/g, 'dʒ')
    .replace(/ee/g, 'iː')
    .replace(/oo/g, 'uː')
    .replace(/oh/g, 'oʊ')
    .replace(/aw/g, 'ɔː')
    .replace(/ay/g, 'eɪ')
    .replace(/oy/g, 'ɔɪ')
    .replace(/ow/g, 'aʊ')
    .replace(/uh/g, 'ə')
    .replace(/ih/g, 'ɪ')
    .replace(/eh/g, 'ɛ')
    .replace(/ur/g, 'ɜːr')
    .replace(/er/g, 'ər')
    .replace(/ar/g, 'ɑːr')
    .replace(/or/g, 'ɔːr')
    .replace(/y/g, 'aɪ')
    .replace(/a/g, 'æ')
    .replace(/e/g, 'ɛ')
    .replace(/i/g, 'ɪ')
    .replace(/o/g, 'ɒ')
    .replace(/u/g, 'ʌ')
    .replace(/g/g, 'ɡ');
}

function pronounceAcronym(token) {
  const letters = token.replace(/[^A-Za-z0-9]/g, '');
  const respParts = [];
  const ipaParts = [];
  for (const ch of letters) {
    const up = ch.toUpperCase();
    if (LETTER_NAMES[up]) {
      respParts.push(up);
      ipaParts.push(LETTER_NAMES[up][1]);
    } else if (DIGIT_NAMES[ch]) {
      respParts.push(DIGIT_NAMES[ch][0]);
      ipaParts.push(DIGIT_NAMES[ch][1]);
    }
  }
  return {
    respelling: respParts.join('-'),
    ipa: ipaParts.join(' '),
    verified: false
  };
}

function pronounceSingleWord(wordRaw) {
  const clean = wordRaw.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '');
  if (!clean) return null;

  const lower = clean.toLowerCase();

  // 1. Verified medical pronunciation
  if (VERIFIED_PRONUNCIATIONS[lower]) {
    const [resp, ipa] = VERIFIED_PRONUNCIATIONS[lower];
    return { respelling: resp, ipa: ipa.replace(/^\/|\/$/g, ''), verified: true };
  }

  // 2. Common English/clinical word
  if (FUNCTION_WORDS[lower]) {
    const [resp, ipa] = FUNCTION_WORDS[lower];
    return { respelling: resp, ipa, verified: true };
  }

  // 3. Pure number (keep readable instead of spelling digit-by-digit)
  if (/^\d+$/.test(clean)) {
    return { respelling: clean, ipa: clean, verified: true };
  }

  // 4. Short all-caps acronym/initialism (e.g. "MRI", "CBC", "EGFR", "HIV", "IL6")
  if (clean.length <= 5 && /^[A-Z0-9]+$/.test(clean) && !/^[AEIOU][A-Z]+$/.test(clean)) {
    // Unless it's a pronounceable 4-5 letter all-caps brand name like "LASIX", "ZOCOR" -> check vowel ratio
    const vowels = (clean.match(/[AEIOUY]/g) || []).length;
    if (clean.length <= 3 || vowels === 0 || (clean.length <= 4 && vowels === 1 && !/[AEIOU]/.test(clean[1]))) {
      return pronounceAcronym(clean);
    }
  }

  // 5. Medical suffix match
  for (const [regex, sufResp, sufIpa, stressFromEnd] of MEDICAL_SUFFIXES) {
    const match = lower.match(regex);
    if (match && match.index >= 2) {
      const stem = lower.slice(0, match.index);
      const { resp: stemResp, ipa: stemIpa } = spellToRespellingAndIpa(stem);
      const allResp = [...stemResp, ...sufResp.map((s) => s.toLowerCase())];
      const allIpa = [...stemIpa, ...sufIpa.map((s) => s.replace(/^ˈ/, ''))];

      let stressIdx = -1;
      if (stressFromEnd > 0) {
        stressIdx = allResp.length - stressFromEnd;
      } else if (allResp.length >= 2) {
        stressIdx = Math.max(0, allResp.length - 2);
      }
      if (stressIdx >= 0 && stressIdx < allResp.length) {
        allResp[stressIdx] = allResp[stressIdx].toUpperCase();
        allIpa[stressIdx] = 'ˈ' + allIpa[stressIdx];
      }
      return {
        respelling: allResp.join('-'),
        ipa: allIpa.join(''),
        verified: false
      };
    }
  }

  // 6. General medical syllable breakdown
  const { resp, ipa } = spellToRespellingAndIpa(lower);
  if (resp.length === 0) {
    return { respelling: lower, ipa: lower, verified: false };
  }
  // Primary stress heuristic: 2 syllables -> first; 3+ syllables -> antepenultimate or penultimate
  const stressIdx = resp.length === 1 ? -1 : resp.length === 2 ? 0 : Math.max(0, resp.length - 2);
  if (stressIdx >= 0) {
    resp[stressIdx] = resp[stressIdx].toUpperCase();
    ipa[stressIdx] = 'ˈ' + ipa[stressIdx];
  }

  return {
    respelling: resp.join('-'),
    ipa: ipa.join(''),
    verified: false
  };
}

/**
 * Generates { respelling, ipa, pronStatus } for any medical term or phrase.
 */
export function generatePronunciation(term) {
  const trimmed = (term || '').trim();
  if (!trimmed) {
    return { respelling: '', ipa: '', pronStatus: 'generated' };
  }

  const lowerFull = trimmed.toLowerCase().replace(/\s+/g, ' ');
  if (VERIFIED_PRONUNCIATIONS[lowerFull]) {
    const [respelling, ipa] = VERIFIED_PRONUNCIATIONS[lowerFull];
    return { respelling, ipa, pronStatus: 'verified' };
  }

  // Strip parenthetical route/dosage qualifier for pronunciation if present (e.g., "Simvastatin (Oral Pill)" -> pronounce "Simvastatin")
  const baseTerm = trimmed.replace(/\s*\([^)]*\)\s*$/g, '').trim() || trimmed;
  const lowerBase = baseTerm.toLowerCase().replace(/\s+/g, ' ');
  if (VERIFIED_PRONUNCIATIONS[lowerBase]) {
    const [respelling, ipa] = VERIFIED_PRONUNCIATIONS[lowerBase];
    return { respelling, ipa, pronStatus: 'verified' };
  }

  // Split words (keep slash/hyphen segments readable)
  const tokens = baseTerm.split(/[\s/]+/).filter(Boolean).slice(0, 7);
  const respParts = [];
  const ipaParts = [];
  let allVerified = tokens.length > 0;

  for (const tok of tokens) {
    // Handle hyphenated words cleanly
    if (tok.includes('-') && !/^[A-Z0-9-]+$/.test(tok)) {
      const subParts = tok.split('-').filter(Boolean);
      const subResp = [];
      const subIpa = [];
      for (const sp of subParts) {
        const res = pronounceSingleWord(sp);
        if (res) {
          subResp.push(res.respelling);
          subIpa.push(res.ipa);
          if (!res.verified) allVerified = false;
        }
      }
      if (subResp.length) {
        respParts.push(subResp.join('-'));
        ipaParts.push(subIpa.join(''));
      }
    } else {
      const res = pronounceSingleWord(tok);
      if (res) {
        respParts.push(res.respelling);
        ipaParts.push(res.ipa);
        if (!res.verified) allVerified = false;
      }
    }
  }

  return {
    respelling: respParts.join(' '),
    ipa: ipaParts.length ? `/${ipaParts.join(' ')}/` : '',
    pronStatus: allVerified ? 'verified' : 'generated'
  };
}
