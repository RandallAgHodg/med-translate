import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { MedicalSearchEngine } from '../src/search/engine.ts';
import { medicalPhoneticKeys, medicalPhoneticNorm } from '../src/search/phonetic-keys.ts';

const coreData = JSON.parse(fs.readFileSync(path.resolve('public/data/core-index.json'), 'utf8'));
const engine = new MedicalSearchEngine();
engine.load(coreData.rows, 'core');

test('medical phonetic normalization aligns silent-letter medical terms with spoken guesses', () => {
  assert.equal(medicalPhoneticKeys('new monia')[0], medicalPhoneticKeys('pneumonia')[0]);
  assert.equal(medicalPhoneticKeys('sore eye a sis')[0], medicalPhoneticKeys('psoriasis')[0]);
  assert.equal(medicalPhoneticKeys('zero stomia')[0], medicalPhoneticKeys('xerostomia')[0]);
  assert.equal(medicalPhoneticKeys('an a fill axis')[0], medicalPhoneticKeys('anaphylaxis')[0]);
  assert.equal(medicalPhoneticKeys('kole sis tectomy')[0], medicalPhoneticKeys('cholecystectomy')[0]);
});

test('handles misheard medical words and returns accurate top suggestions', () => {
  const pna = engine.search('new monia', 'all', 10);
  assert.ok(pna.hits.some((h) => h.term.toLowerCase() === 'pneumonia'));
  assert.equal(pna.hits[0].term.toLowerCase(), 'pneumonia');

  const pso = engine.search('sore eye a sis', 'all', 10);
  assert.ok(pso.hits.slice(0, 3).some((h) => h.term.toLowerCase() === 'psoriasis'));

  const chole = engine.search('kole sis tectomy', 'all', 10);
  assert.ok(chole.hits.slice(0, 3).some((h) => h.term.toLowerCase().includes('cholecystectomy')));
});

test('handles exact clinical abbreviations regardless of punctuation or casing', () => {
  for (const [q, expected] of [
    ['sob', 'SOB'],
    ['q.i.d.', 'QID'],
    ['npo', 'NPO'],
    ['c.a.b.g.', 'CABG'],
    ['gerd', 'GERD']
  ]) {
    const res = engine.search(q, 'all', 5);
    assert.equal(res.hits[0]?.term, expected, `Expected ${expected} for query "${q}"`);
  }
});

test('category filtering isolates drugs, conditions, procedures, and abbreviations', () => {
  const drugs = engine.search('statin', 'drug', 10);
  assert.ok(drugs.hits.length > 0);
  assert.ok(drugs.hits.every((h) => h.type === 'drug'));

  const abbrevs = engine.search('mi', 'abbreviation', 10);
  assert.ok(abbrevs.hits.length > 0);
  assert.ok(abbrevs.hits.every((h) => h.type === 'abbreviation'));
});

test('findRelated surfaces sound-alike / look-alike clinical terms', () => {
  const res = engine.search('hydroxyzine', 'all', 5);
  assert.ok(res.hits.length > 0);
  const related = engine.findRelated(res.hits[0].id, res.hits[0].term, 10);
  assert.ok(related.length > 0, 'Expected related suggestions for hydroxyzine');
});

test('bidirectional Spanish search finds medical terms and returns Spanish counterparts', () => {
  const neu = engine.search('neumonia', 'all', 5);
  assert.equal(neu.hits[0]?.term.toLowerCase(), 'pneumonia');
  assert.ok(neu.hits[0]?.esTerm.toLowerCase().includes('neumon'));

  const derrame = engine.search('derrame cerebral', 'all', 5);
  assert.ok(derrame.hits.length > 0);
  assert.ok(derrame.hits.some((h) => /stroke|cva/i.test(h.term)));

  const cole = engine.search('colecistectomia', 'all', 5);
  assert.ok(cole.hits.slice(0, 3).some((h) => h.term.toLowerCase().includes('cholecystectomy')));
});

test('multi-domain mishearings across courts, insurance, utilities, welfare, and 911', () => {
  const cases = [
    ['suh peena', 'subpoena'],
    ['in dite ment', 'indictment'],
    ['a rayn ment', 'arraignment'],
    ['sub ro gay shun', 'subrogation'],
    ['turn a kit', 'tourniquet'],
    ['lie heap', 'liheap'],
    ['leen holder', 'lienholder']
  ];
  for (const [q, expected] of cases) {
    const res = engine.search(q, 'all', 5);
    assert.ok(
      res.hits.some((h) => h.term.toLowerCase().includes(expected)),
      `Expected "${expected}" in top 5 for "${q}", got: ${res.hits.map((h) => h.term).join(', ')}`
    );
  }
});

test('bidirectional Spanish search works across all seven interpreter call domains', () => {
  const checks = [
    ['desconexion', 'disconnection'],
    ['deducible', 'deductible'],
    ['perdida total', 'total loss'],
    ['audiencia imparcial', 'fair hearing'],
    ['lectura de cargos', 'arraignment'],
    ['fianza', 'bail'],
    ['torniquete', 'tourniquet'],
    ['alta medica', 'hospital discharge']
  ];
  for (const [esQuery, expectedEn] of checks) {
    const res = engine.search(esQuery, 'all', 5);
    assert.ok(
      res.hits.some((h) => h.term.toLowerCase().includes(expectedEn)),
      `Expected "${expectedEn}" for Spanish "${esQuery}", got: ${res.hits.map((h) => h.term).join(', ')}`
    );
  }
});

test('Call Mode boosts domain-relevant hits while keeping cross-domain rescue open unless strict', () => {
  const courtHearing = engine.search('hearing', 'all', 5, 0, 'court', false);
  assert.equal(courtHearing.hits[0]?.term, 'Court Hearing');

  const fairHearing = engine.search('hearing', 'all', 5, 0, 'welfare', false);
  assert.equal(fairHearing.hits[0]?.term, 'Fair Hearing');

  const autoClaim = engine.search('claim', 'all', 5, 0, 'auto_insurance', false);
  assert.equal(autoClaim.hits[0]?.term, 'Auto Claim');

  const healthClaim = engine.search('claim', 'all', 5, 0, 'health_insurance', false);
  assert.equal(healthClaim.hits[0]?.term, 'Health Insurance Claim');

  const utilNotice = engine.search('notice', 'all', 5, 0, 'utilities', false);
  assert.equal(utilNotice.hits[0]?.term, 'Disconnection Notice');

  const welfareNotice = engine.search('notice', 'all', 5, 0, 'welfare', false);
  assert.equal(welfareNotice.hits[0]?.term, 'Notice of Action');

  // Empty query in Utilities mode returns only utility-domain entries
  const utilTop = engine.search('', 'all', 15, 0, 'utilities', false);
  assert.ok(utilTop.hits.length >= 10);
  assert.ok(utilTop.hits.every((h) => (h.domainMask & 2) !== 0));

  // Cross-domain rescue in non-strict 911 mode still finds a medication like Metformin
  const rescue = engine.search('metformin', 'all', 5, 0, 'emergency', false);
  assert.ok(rescue.hits.some((h) => h.term.toLowerCase() === 'metformin'));

  // Strict domain mode excludes out-of-domain terms
  const strict = engine.search('metformin', 'all', 5, 0, 'utilities', true);
  assert.equal(strict.hits.length, 0);
});
