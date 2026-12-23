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
