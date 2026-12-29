import {
  CALL_DOMAINS,
  CALL_DOMAIN_LABELS,
  CALL_DOMAIN_SHORT_LABELS,
  ENTRY_TYPE_LABELS,
  type CallDomain,
  type DictionaryEntry,
  type MatchKind,
  type RelatedHit,
  type SearchHit
} from '../types.ts';
import type { CallPhrase } from '../data/call-phrases.ts';

const MATCH_LABELS: Record<MatchKind, string> = {
  exact: 'Exact',
  abbrev: 'Abbrev',
  prefix: 'Prefix',
  alias: 'Synonym',
  brand: 'Brand',
  spanish: 'Spanish',
  phonetic: 'Sounds like',
  fuzzy: 'Similar spelling',
  substring: 'Contains'
};

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createPlaySvg(size = 14): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'currentColor');
  const poly = document.createElementNS(ns, 'polygon');
  poly.setAttribute('points', '6 4 20 12 6 20 6 4');
  svg.appendChild(poly);
  return svg;
}

function createSpeakerSvg(size = 17): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');

  const p1 = document.createElementNS(ns, 'polygon');
  p1.setAttribute('points', '11 5 6 9 2 9 2 15 6 15 11 19 11 5');
  const p2 = document.createElementNS(ns, 'path');
  p2.setAttribute('d', 'M15.54 8.46a5 5 0 0 1 0 7.07');
  const p3 = document.createElementNS(ns, 'path');
  p3.setAttribute('d', 'M19.07 4.93a10 10 0 0 1 0 14.14');

  svg.append(p1, p2, p3);
  return svg;
}

/**
 * Safely highlights a matching prefix/substring inside a term without innerHTML.
 */
function appendHighlighted(container: HTMLElement, text: string, query: string): void {
  const q = query.trim().toLowerCase();
  if (!q || q.length < 2) {
    container.textContent = text;
    return;
  }
  const idx = text.toLowerCase().indexOf(q);
  if (idx === -1) {
    container.textContent = text;
    return;
  }
  if (idx > 0) container.appendChild(document.createTextNode(text.slice(0, idx)));
  const mark = el('mark', undefined, text.slice(idx, idx + q.length));
  container.appendChild(mark);
  if (idx + q.length < text.length) {
    container.appendChild(document.createTextNode(text.slice(idx + q.length)));
  }
}

/**
 * Renders broken-down pronunciation into visual syllable chips with stressed
 * syllables (ALL CAPS segments like TEK, MOH, RY) highlighted prominently.
 */
function renderSyllableStrip(respelling: string): HTMLElement {
  const strip = el('div', 'syllable-strip');
  const words = respelling.trim().split(/\s+/).filter(Boolean);

  for (const word of words) {
    const wordWrap = el('span', 'syllable-word');
    const parts = word.split('-').filter(Boolean);
    const isInitialism = parts.length >= 2 && parts.every((p) => p.length === 1 && /^[A-Z0-9]$/.test(p));

    parts.forEach((syl, idx) => {
      const isStressed = !isInitialism && /[A-Z]/.test(syl) && syl === syl.toUpperCase() && syl.length >= 1;
      const chip = el('span', isStressed ? 'syl-chip stressed' : 'syl-chip', syl);
      if (isStressed) chip.title = 'Primary stressed syllable';
      wordWrap.appendChild(chip);

      if (idx < parts.length - 1) {
        wordWrap.appendChild(el('span', 'syl-dot', '·'));
      }
    });
    strip.appendChild(wordWrap);
  }
  return strip;
}

export interface RenderListCallbacks {
  onSelect: (index: number) => void;
  onQuickPlay: (hit: SearchHit) => void;
}

export function renderResultsList(
  listEl: HTMLUListElement,
  hits: SearchHit[],
  activeIndex: number,
  query: string,
  callbacks: RenderListCallbacks
): void {
  listEl.textContent = '';

  if (hits.length === 0) {
    const empty = el('li', 'empty-results');
    empty.appendChild(el('h3', undefined, 'No close matches found'));
    empty.appendChild(
      el(
        'p',
        undefined,
        'Try typing how the word sounded (e.g. "new monia", "suh peena", "sub ro gay shun"), switch Call Mode to All Calls, or turn off strict domain filtering.'
      )
    );
    listEl.appendChild(empty);
    return;
  }

  const frag = document.createDocumentFragment();
  const hasQuery = query.trim().length > 0;

  hits.forEach((hit, idx) => {
    const li = el('li', idx === activeIndex ? 'result-item active' : 'result-item');
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', idx === activeIndex ? 'true' : 'false');
    li.dataset.index = String(idx);
    li.dataset.id = hit.id;

    const main = el('div', 'result-main');
    const top = el('div', 'result-top');

    const termSpan = el('span', 'result-term');
    appendHighlighted(termSpan, hit.term, query);
    top.appendChild(termSpan);

    const catBadge = el('span', `badge badge-${hit.type}`, ENTRY_TYPE_LABELS[hit.type]);
    top.appendChild(catBadge);

    if (hasQuery) {
      const mClass =
        hit.matchKind === 'phonetic'
          ? 'match-tag phonetic'
          : hit.matchKind === 'spanish'
            ? 'match-tag spanish'
            : 'match-tag';
      top.appendChild(el('span', mClass, MATCH_LABELS[hit.matchKind]));
    }

    main.appendChild(top);

    if (hit.esTerm) {
      const esRow = el('div', 'result-es');
      esRow.appendChild(el('span', 'es-tag', 'ES'));
      const esVal = el('span', 'result-es-text');
      appendHighlighted(esVal, hit.esTerm, query);
      esRow.appendChild(esVal);
      main.appendChild(esRow);
    }

    if (hit.respelling) {
      main.appendChild(el('div', 'result-pron', hit.respelling));
    }

    if (hit.preview) {
      main.appendChild(el('div', 'result-preview', hit.preview));
    }

    if (
      hasQuery &&
      (hit.matchKind === 'alias' || hit.matchKind === 'brand' || hit.matchKind === 'abbrev') &&
      hit.matchedText.toLowerCase() !== hit.term.toLowerCase()
    ) {
      const viaLabel =
        hit.matchKind === 'brand'
          ? `Brand: ${hit.matchedText}`
          : hit.matchKind === 'abbrev'
            ? `Abbrev: ${hit.matchedText}`
            : `Also called: ${hit.matchedText}`;
      main.appendChild(el('div', 'result-matched-via', viaLabel));
    }

    const playBtn = el('button', 'inline-play-btn');
    playBtn.type = 'button';
    playBtn.title = `Pronounce ${hit.term}`;
    playBtn.setAttribute('aria-label', `Pronounce ${hit.term}`);
    playBtn.appendChild(createPlaySvg(13));
    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onQuickPlay(hit);
    });

    li.append(main, playBtn);
    li.addEventListener('click', () => callbacks.onSelect(idx));
    frag.appendChild(li);
  });

  listEl.appendChild(frag);
}

export interface RenderDetailCallbacks {
  onPlay: (entry: DictionaryEntry, rate: number) => void;
  onPlaySpanish: (esTerm: string) => void;
  onPlayText: (text: string, lang: 'en' | 'es') => void;
  onSelectDomain: (domain: CallDomain) => void;
  onJumpToTerm: (term: string) => void;
  onJumpToRelated: (hit: RelatedHit) => void;
  onTogglePin: (entry: DictionaryEntry) => void;
  onOpenReport: (entry: DictionaryEntry) => void;
  onVoiceChange: (voiceURI: string) => void;
}

export function renderDetailCard(
  container: HTMLElement,
  entry: DictionaryEntry,
  isPinned: boolean,
  voices: SpeechSynthesisVoice[],
  selectedVoiceURI: string,
  relatedHits: RelatedHit[] | null,
  callbacks: RenderDetailCallbacks
): void {
  container.textContent = '';

  const card = el('article', 'detail-card');

  // === Header ===
  const header = el('div', 'detail-header');
  const topRow = el('div', 'detail-top-row');

  topRow.appendChild(el('h2', 'detail-title', entry.term));

  const actions = el('div', 'detail-actions');
  const copyBtn = el('button', 'action-pill', 'Copy');
  copyBtn.type = 'button';
  copyBtn.title = 'Copy term and pronunciation';
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(`${entry.term} (${entry.respelling})`);
      copyBtn.textContent = 'Copied ✓';
      setTimeout(() => {
        copyBtn.textContent = 'Copy';
      }, 1400);
    } catch {
      copyBtn.textContent = 'Copy';
    }
  });

  const pinBtn = el('button', isPinned ? 'action-pill pinned' : 'action-pill', isPinned ? '★ Pinned' : '☆ Pin');
  pinBtn.type = 'button';
  pinBtn.title = isPinned ? 'Remove from pinned session terms' : 'Pin term for quick access during this call';
  pinBtn.addEventListener('click', () => callbacks.onTogglePin(entry));

  actions.append(copyBtn, pinBtn);
  topRow.appendChild(actions);
  header.appendChild(topRow);

  const badges = el('div', 'detail-badges');
  badges.appendChild(el('span', `badge badge-${entry.type}`, ENTRY_TYPE_LABELS[entry.type]));

  if (entry.domains && entry.domains.length > 0) {
    for (const dm of entry.domains) {
      const dmBtn = el('button', `domain-pill domain-pill-${dm}`, CALL_DOMAIN_SHORT_LABELS[dm]);
      dmBtn.type = 'button';
      dmBtn.title = `Switch Call Mode to ${CALL_DOMAIN_LABELS[dm]}`;
      dmBtn.addEventListener('click', () => callbacks.onSelectDomain(dm));
      badges.appendChild(dmBtn);
    }
  }

  if (entry.icd10 && entry.icd10.length > 0) {
    for (const code of entry.icd10) {
      badges.appendChild(el('span', 'icd-pill', `ICD-10: ${code}`));
    }
  }
  header.appendChild(badges);
  card.appendChild(header);

  // === Prominent Spanish Counterpart Banner ===
  if (entry.esTerm) {
    const esBanner = el('div', 'spanish-banner');
    const esMain = el('div', 'spanish-banner-main');

    const esLabelRow = el('div', 'spanish-label-row');
    esLabelRow.appendChild(el('span', 'spanish-label', 'Spanish counterpart'));
    if (entry.esStatus) {
      esLabelRow.appendChild(
        el(
          'span',
          `es-status-badge ${entry.esStatus}`,
          entry.esStatus === 'verified' ? '✓ Verified' : 'Medical cognate'
        )
      );
    }
    esMain.appendChild(esLabelRow);
    esMain.appendChild(el('div', 'spanish-term-main', entry.esTerm));

    const esActions = el('div', 'spanish-banner-actions');
    const playEsBtn = el('button', 'es-action-btn');
    playEsBtn.type = 'button';
    playEsBtn.title = `Pronounce Spanish term: ${entry.esTerm}`;
    playEsBtn.appendChild(createSpeakerSvg(15));
    playEsBtn.appendChild(el('span', undefined, 'Listen ES'));
    playEsBtn.addEventListener('click', () => callbacks.onPlaySpanish(entry.esTerm!));

    const copyEsBtn = el('button', 'es-action-btn', 'Copy ES');
    copyEsBtn.type = 'button';
    copyEsBtn.title = 'Copy Spanish counterpart';
    copyEsBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(entry.esTerm!);
        copyEsBtn.textContent = 'Copied ✓';
        setTimeout(() => {
          copyEsBtn.textContent = 'Copy ES';
        }, 1400);
      } catch {
        copyEsBtn.textContent = 'Copy ES';
      }
    });

    esActions.append(playEsBtn, copyEsBtn);
    esBanner.append(esMain, esActions);
    card.appendChild(esBanner);
  }

  // === Pronunciation Studio ===
  const pronBox = el('div', 'pron-studio');
  const pronTop = el('div', 'pron-top');
  pronTop.appendChild(el('span', 'pron-label', 'Broken-down pronunciation'));

  const statusBadge = el(
    'span',
    `pron-status-badge ${entry.pronStatus}`,
    entry.pronStatus === 'verified' ? '✓ Verified phonetic' : 'Auto-phonetic breakdown'
  );
  pronTop.appendChild(statusBadge);
  pronBox.appendChild(pronTop);

  if (entry.respelling) {
    pronBox.appendChild(renderSyllableStrip(entry.respelling));
  }

  const controls = el('div', 'pron-controls');
  const btnGroup = el('div', 'pron-buttons');

  const playNormalBtn = el('button', 'play-btn');
  playNormalBtn.id = 'detail-play-btn';
  playNormalBtn.type = 'button';
  playNormalBtn.title = 'Play pronunciation (Ctrl + Space)';
  playNormalBtn.appendChild(createSpeakerSvg(17));
  playNormalBtn.appendChild(el('span', undefined, 'Play audio'));
  playNormalBtn.addEventListener('click', () => callbacks.onPlay(entry, 1.0));

  const playSlowBtn = el('button', 'play-slow-btn', 'Slow 0.7×');
  playSlowBtn.type = 'button';
  playSlowBtn.title = 'Play slowly syllable by syllable (Ctrl + Shift + Space)';
  playSlowBtn.addEventListener('click', () => callbacks.onPlay(entry, 0.68));

  btnGroup.append(playNormalBtn, playSlowBtn);

  const ipaWrap = el('div', 'ipa-readout');
  if (entry.ipa) {
    const ipaSpan = el('span', 'ipa-text', entry.ipa);
    ipaSpan.title = 'International Phonetic Alphabet (IPA)';
    ipaWrap.appendChild(ipaSpan);
  }

  if (voices.length > 1) {
    const voiceSel = el('select', 'voice-select');
    voiceSel.id = 'voice-select';
    voiceSel.name = 'voice';
    voiceSel.setAttribute('aria-label', 'Pronunciation voice');
    voices.slice(0, 10).forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      const shortName = v.name
        .replace(/^Microsoft\s+|^Google\s+/i, '')
        .replace(/\s*-\s*English\s*\([^)]*\)/i, '')
        .replace(/\s*Online\s*\(Natural\)/i, '')
        .trim();
      opt.textContent = `${shortName.slice(0, 18)} (${v.lang})`;
      if (v.voiceURI === selectedVoiceURI) opt.selected = true;
      voiceSel.appendChild(opt);
    });
    voiceSel.addEventListener('change', () => callbacks.onVoiceChange(voiceSel.value));
    ipaWrap.appendChild(voiceSel);
  }

  controls.append(btnGroup, ipaWrap);
  pronBox.appendChild(controls);
  card.appendChild(pronBox);

  // === Detail Body ===
  const body = el('div', 'detail-body');

  // Expansions (for abbreviations)
  if (entry.expansions && entry.expansions.length > 0) {
    const sec = el('section');
    sec.appendChild(
      el(
        'h3',
        'section-heading',
        entry.expansions.length > 1 ? 'Stands for (verify clinical context)' : 'Stands for'
      )
    );
    const grid = el('div', 'expansions-grid');
    for (const exp of entry.expansions) {
      const row = el('div', 'expansion-item');
      row.appendChild(el('span', undefined, exp));
      const jumpBtn = el('button', 'expansion-jump', 'Look up →');
      jumpBtn.type = 'button';
      jumpBtn.addEventListener('click', () => {
        const cleanTarget = exp.replace(/\s*\([^)]*\)\s*/g, '').trim();
        callbacks.onJumpToTerm(cleanTarget);
      });
      row.appendChild(jumpBtn);
      grid.appendChild(row);
    }
    sec.appendChild(grid);
    body.appendChild(sec);
  }

  // Primary Definition
  const defSec = el('section');
  defSec.appendChild(el('h3', 'section-heading', 'Meaning'));
  defSec.appendChild(el('p', 'definition-text', entry.definition));
  body.appendChild(defSec);

  // Interpreter Disambiguation / False-Friend Note
  if (entry.interpreterNote) {
    const noteBox = el('section', 'interpreter-note-box');
    noteBox.appendChild(el('h3', 'section-heading', 'Interpreter note & disambiguation'));
    noteBox.appendChild(el('p', 'interpreter-note-text', entry.interpreterNote));
    body.appendChild(noteBox);
  }

  // Bilingual Live-Call Example Sentence
  if (entry.exampleEn || entry.exampleEs) {
    const exBox = el('section', 'example-call-box');
    const exHead = el('div', 'example-call-head');
    exHead.appendChild(el('h3', 'section-heading', 'Live-call phrasing example'));
    const exBtns = el('div', 'example-call-actions');
    if (entry.exampleEn) {
      const btnEn = el('button', 'mini-action-btn', 'Listen EN');
      btnEn.type = 'button';
      btnEn.addEventListener('click', () => callbacks.onPlayText(entry.exampleEn!, 'en'));
      exBtns.appendChild(btnEn);
    }
    if (entry.exampleEs) {
      const btnEs = el('button', 'mini-action-btn primary', 'Listen ES');
      btnEs.type = 'button';
      btnEs.addEventListener('click', () => callbacks.onPlayText(entry.exampleEs!, 'es'));
      exBtns.appendChild(btnEs);

      const btnCp = el('button', 'mini-action-btn', 'Copy ES');
      btnCp.type = 'button';
      btnCp.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(entry.exampleEs!);
          btnCp.textContent = 'Copied ✓';
          setTimeout(() => {
            btnCp.textContent = 'Copy ES';
          }, 1300);
        } catch {
          btnCp.textContent = 'Copy ES';
        }
      });
      exBtns.appendChild(btnCp);
    }
    exHead.appendChild(exBtns);
    exBox.appendChild(exHead);

    if (entry.exampleEn) {
      const rowEn = el('div', 'example-line');
      rowEn.appendChild(el('span', 'lang-tag en', 'EN'));
      rowEn.appendChild(el('p', 'example-en-text', entry.exampleEn));
      exBox.appendChild(rowEn);
    }
    if (entry.exampleEs) {
      const rowEs = el('div', 'example-line');
      rowEs.appendChild(el('span', 'lang-tag es', 'ES'));
      rowEs.appendChild(el('p', 'example-es-text', entry.exampleEs));
      exBox.appendChild(rowEs);
    }
    body.appendChild(exBox);
  }

  // Patient-friendly Plain Summary (MedlinePlus)
  if (entry.plainSummary) {
    const plainBox = el('section', 'plain-summary-box');
    plainBox.appendChild(el('h3', 'section-heading', 'Plain-language summary (for patients)'));
    plainBox.appendChild(el('p', 'plain-summary-text', entry.plainSummary));
    body.appendChild(plainBox);
  }

  // Dosage forms & strengths (RxTerms medications)
  if (entry.forms && entry.forms.length > 0) {
    const formSec = el('section');
    formSec.appendChild(el('h3', 'section-heading', 'Common routes & strengths'));
    const ul = el('ul', 'forms-list');
    for (const fm of entry.forms) {
      ul.appendChild(el('li', undefined, fm));
    }
    formSec.appendChild(ul);
    body.appendChild(formSec);
  }

  // Abbreviations / Brands / Synonyms
  if (entry.abbrevs.length > 0) {
    const abSec = el('section');
    abSec.appendChild(el('h3', 'section-heading', 'Common abbreviations'));
    const chips = el('div', 'chip-list');
    for (const ab of entry.abbrevs) {
      const btn = el('button', 'term-chip', ab);
      btn.type = 'button';
      btn.addEventListener('click', () => callbacks.onJumpToTerm(ab));
      chips.appendChild(btn);
    }
    abSec.appendChild(chips);
    body.appendChild(abSec);
  }

  if (entry.aliases.length > 0) {
    const synSec = el('section');
    synSec.appendChild(el('h3', 'section-heading', 'Also known as / synonyms'));
    const chips = el('div', 'chip-list');
    for (const al of entry.aliases) {
      const btn = el('button', 'term-chip', al);
      btn.type = 'button';
      btn.addEventListener('click', () => callbacks.onJumpToTerm(al));
      chips.appendChild(btn);
    }
    synSec.appendChild(chips);
    body.appendChild(synSec);
  }

  // Similar & Sound-Alike Terms (LASA guard for interpreters!)
  const relSec = el('section', 'related-section');
  relSec.id = 'related-section';
  relSec.appendChild(el('h3', 'section-heading', 'Similar & sound-alike terms'));
  relSec.appendChild(
    el(
      'p',
      'related-subtitle',
      'Check nearby phonetic or spelling neighbors in case the spoken word was slightly different:'
    )
  );
  const relGrid = el('div', 'related-grid');
  relGrid.id = 'related-grid';
  renderRelatedGrid(relGrid, relatedHits, callbacks.onJumpToRelated);
  relSec.appendChild(relGrid);
  body.appendChild(relSec);

  card.appendChild(body);

  // === Footer: Sources & Report ===
  const footer = el('div', 'detail-footer');
  const srcTags = el('div', 'source-tags');
  srcTags.appendChild(el('span', undefined, 'Sources:'));
  for (const s of entry.sources) {
    srcTags.appendChild(el('span', 'source-tag', s));
  }
  if (entry.sourceUrl && /^https?:\/\//i.test(entry.sourceUrl)) {
    const link = el('a', 'source-link', 'MedlinePlus ↗');
    link.href = entry.sourceUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    srcTags.appendChild(link);
  }

  const reportBtn = el('button', 'report-btn', '⚑ Report pronunciation / definition');
  reportBtn.type = 'button';
  reportBtn.addEventListener('click', () => callbacks.onOpenReport(entry));

  footer.append(srcTags, reportBtn);
  card.appendChild(footer);

  container.appendChild(card);
}

export function renderRelatedGrid(
  gridEl: HTMLElement,
  relatedHits: RelatedHit[] | null,
  onJump: (hit: RelatedHit) => void
): void {
  gridEl.textContent = '';
  if (relatedHits === null) {
    gridEl.appendChild(el('span', 'related-subtitle', 'Finding phonetic & spelling neighbors…'));
    return;
  }
  if (relatedHits.length === 0) {
    gridEl.appendChild(el('span', 'related-subtitle', 'No close sound-alike neighbors found.'));
    return;
  }
  const frag = document.createDocumentFragment();
  for (const r of relatedHits) {
    const btn = el('button', 'related-card');
    btn.type = 'button';
    btn.appendChild(el('span', 'related-term', r.term));
    if (r.esTerm) btn.appendChild(el('span', 'related-es', `ES: ${r.esTerm}`));
    if (r.respelling) btn.appendChild(el('span', 'related-pron', r.respelling));
    btn.appendChild(el('span', 'related-reason', `${r.reason} · ${ENTRY_TYPE_LABELS[r.type]}`));
    btn.addEventListener('click', () => onJump(r));
    frag.appendChild(btn);
  }
  gridEl.appendChild(frag);
}

export interface RenderPhrasesCallbacks {
  onSelectDomain: (domain: CallDomain | 'all') => void;
  onFilterChange: (q: string) => void;
  onPlayText: (text: string, lang: 'en' | 'es') => void;
  onClose: () => void;
}

export function renderPhrasesPanel(
  container: HTMLElement,
  activeDomain: CallDomain | 'all',
  phrases: CallPhrase[],
  filterQuery: string,
  hasActiveEntry: boolean,
  callbacks: RenderPhrasesCallbacks
): void {
  container.textContent = '';

  const panel = el('article', 'detail-card phrases-panel');

  // Header
  const header = el('div', 'phrases-header');
  const titleWrap = el('div');
  const headingText =
    activeDomain === 'all'
      ? 'Live Call Quick Phrases — All Domains'
      : `Live Call Phrases — ${CALL_DOMAIN_LABELS[activeDomain]}`;
  titleWrap.appendChild(el('h2', 'phrases-title', headingText));
  titleWrap.appendChild(
    el(
      'p',
      'phrases-sub',
      'Ready-to-use bilingual scripts for live phone & video interpreting. Start typing in the top search bar anytime to jump back to dictionary lookups.'
    )
  );

  const backBtn = el('button', 'action-pill', hasActiveEntry ? '← Back to term' : 'Close');
  backBtn.type = 'button';
  backBtn.addEventListener('click', callbacks.onClose);

  header.append(titleWrap, backBtn);
  panel.appendChild(header);

  // Domain pills + inline filter
  const toolbar = el('div', 'phrases-toolbar');
  const pillRow = el('div', 'phrases-domain-pills');

  const allPill = el('button', activeDomain === 'all' ? 'phrase-domain-pill active' : 'phrase-domain-pill', 'All');
  allPill.type = 'button';
  allPill.addEventListener('click', () => callbacks.onSelectDomain('all'));
  pillRow.appendChild(allPill);

  for (const dm of CALL_DOMAINS) {
    const btn = el(
      'button',
      activeDomain === dm ? 'phrase-domain-pill active' : 'phrase-domain-pill',
      CALL_DOMAIN_SHORT_LABELS[dm]
    );
    btn.type = 'button';
    btn.addEventListener('click', () => callbacks.onSelectDomain(dm));
    pillRow.appendChild(btn);
  }
  toolbar.appendChild(pillRow);

  const filterInput = el('input', 'phrase-filter-input') as HTMLInputElement;
  filterInput.type = 'search';
  filterInput.placeholder = 'Filter phrases in English or Spanish (e.g. "deductible", "fianza", "gas", "CPR", "Miranda")…';
  filterInput.value = filterQuery;
  filterInput.addEventListener('input', () => callbacks.onFilterChange(filterInput.value));
  toolbar.appendChild(filterInput);

  panel.appendChild(toolbar);

  // Filtered phrase list
  const q = filterQuery.trim().toLowerCase();
  const filtered = phrases.filter((p) => {
    if (activeDomain !== 'all' && p.domain !== activeDomain) return false;
    if (!q) return true;
    return (
      p.en.toLowerCase().includes(q) ||
      p.es.toLowerCase().includes(q) ||
      p.tag.toLowerCase().includes(q) ||
      CALL_DOMAIN_LABELS[p.domain].toLowerCase().includes(q)
    );
  });

  const listWrap = el('div', 'phrases-list');
  if (filtered.length === 0) {
    const empty = el('div', 'empty-results');
    empty.appendChild(el('h3', undefined, 'No matching phrases'));
    empty.appendChild(el('p', undefined, 'Clear the phrase filter or switch to All domains.'));
    listWrap.appendChild(empty);
  } else {
    const frag = document.createDocumentFragment();
    for (const p of filtered) {
      const card = el('div', 'phrase-card');

      const top = el('div', 'phrase-card-top');
      const tags = el('div', 'phrase-tags');
      tags.appendChild(el('span', 'phrase-tag', p.tag));
      if (activeDomain === 'all') {
        tags.appendChild(el('span', `domain-pill domain-pill-${p.domain}`, CALL_DOMAIN_SHORT_LABELS[p.domain]));
      }

      const btns = el('div', 'example-call-actions');
      const listenEn = el('button', 'mini-action-btn', 'Listen EN');
      listenEn.type = 'button';
      listenEn.addEventListener('click', () => callbacks.onPlayText(p.en, 'en'));

      const listenEs = el('button', 'mini-action-btn primary', 'Listen ES');
      listenEs.type = 'button';
      listenEs.addEventListener('click', () => callbacks.onPlayText(p.es, 'es'));

      const copyEs = el('button', 'mini-action-btn', 'Copy ES');
      copyEs.type = 'button';
      copyEs.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(p.es);
          copyEs.textContent = 'Copied ✓';
          setTimeout(() => {
            copyEs.textContent = 'Copy ES';
          }, 1300);
        } catch {
          copyEs.textContent = 'Copy ES';
        }
      });

      btns.append(listenEn, listenEs, copyEs);
      top.append(tags, btns);
      card.appendChild(top);

      const enRow = el('div', 'example-line');
      enRow.appendChild(el('span', 'lang-tag en', 'EN'));
      enRow.appendChild(el('p', 'example-en-text', p.en));
      card.appendChild(enRow);

      const esRow = el('div', 'example-line');
      esRow.appendChild(el('span', 'lang-tag es', 'ES'));
      esRow.appendChild(el('p', 'example-es-text', p.es));
      card.appendChild(esRow);

      frag.appendChild(card);
    }
    listWrap.appendChild(frag);
  }

  panel.appendChild(listWrap);
  container.appendChild(panel);
}
