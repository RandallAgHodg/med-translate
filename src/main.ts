import './ui/styles.css';
import {
  CALL_DOMAIN_LABELS,
  CALL_DOMAIN_SHORT_LABELS,
  type CallDomain,
  type DictionaryEntry,
  type DictionaryMeta,
  type EntryType,
  type RelatedHit,
  type SearchHit,
  type SearchResponse,
  type WorkerInMessage,
  type WorkerOutMessage
} from './types.ts';
import { CALL_PHRASES, DOMAIN_QUICK_EXAMPLES } from './data/call-phrases.ts';
import { pronunciationAudio } from './audio/speech.ts';
import {
  renderDetailCard,
  renderPhrasesPanel,
  renderRelatedGrid,
  renderResultsList
} from './ui/render.ts';
import { initReportModal } from './ui/report-modal.ts';

interface SessionRef {
  id: string;
  term: string;
  shard: number;
}

const THEME_KEY = 'medtranslate_theme_v1';
const PINNED_KEY = 'medtranslate_pinned_v1';
const RECENT_KEY = 'medtranslate_recent_v1';
const VOICE_KEY = 'medtranslate_voice_v1';
const DOMAIN_KEY = 'medtranslate_call_domain_v1';

const DOMAIN_SHORTCUT_ORDER: (CallDomain | 'all')[] = [
  'all',
  'medical',
  'utilities',
  'health_insurance',
  'auto_insurance',
  'welfare',
  'court',
  'emergency'
];

class MedTranslateApp {
  private worker: Worker;
  private meta: DictionaryMeta | null = null;
  private shardCache = new Map<number, Record<string, DictionaryEntry>>();
  private shardInFlight = new Map<number, Promise<Record<string, DictionaryEntry>>>();

  private currentQuery = '';
  private currentDomain: CallDomain | 'all' = 'all';
  private strictDomain = false;
  private currentCategory: EntryType | 'all' = 'all';
  private currentHits: SearchHit[] = [];
  private activeIndex = 0;
  private activeEntry: DictionaryEntry | null = null;
  private phrasesViewOpen = false;
  private phraseFilterQuery = '';
  private queryCounter = 0;
  private relatedCounter = 0;
  private currentTier: 'core' | 'full' = 'core';

  private pinned: SessionRef[] = [];
  private recent: SessionRef[] = [];
  private preferredVoiceURI = '';

  // DOM references
  private searchInput = document.getElementById('search-input') as HTMLInputElement;
  private clearBtn = document.getElementById('clear-btn') as HTMLButtonElement;
  private latencyBadge = document.getElementById('latency-badge') as HTMLElement;
  private statusDot = document.getElementById('status-dot') as HTMLElement;
  private statusText = document.getElementById('status-text') as HTMLElement;
  private resultsList = document.getElementById('results-list') as HTMLUListElement;
  private resultsCount = document.getElementById('results-count') as HTMLElement;
  private resultsPhrasesBtn = document.getElementById('results-phrases-btn') as HTMLButtonElement;
  private didYouMeanEl = document.getElementById('did-you-mean') as HTMLElement;
  private tryExamplesEl = document.getElementById('try-examples') as HTMLElement;
  private detailContent = document.getElementById('detail-content') as HTMLElement;
  private sessionBar = document.getElementById('session-bar') as HTMLElement;
  private domainTabs = document.getElementById('domain-tabs') as HTMLElement;
  private strictDomainBtn = document.getElementById('strict-domain-btn') as HTMLButtonElement;
  private strictDomainLabel = document.getElementById('strict-domain-label') as HTMLElement;
  private categoryRow = document.getElementById('category-row') as HTMLElement;
  private categoryTabs = document.getElementById('category-tabs') as HTMLElement;
  private phrasesToggleBtn = document.getElementById('phrases-toggle-btn') as HTMLButtonElement;
  private themeBtn = document.getElementById('theme-btn') as HTMLButtonElement;
  private sourcesBtn = document.getElementById('sources-btn') as HTMLButtonElement;
  private sourcesDialog = document.getElementById('sources-dialog') as HTMLDialogElement;
  private sourcesList = document.getElementById('sources-list') as HTMLElement;

  private reportModal = initReportModal();

  constructor() {
    this.loadPreferences();
    this.syncDomainUI();
    this.renderQuickExamples();
    this.bindUIEvents();
    this.registerServiceWorker();

    // Launch Web Worker for non-blocking off-main-thread indexing & search
    this.worker = new Worker(new URL('./search/worker.ts', import.meta.url), { type: 'module' });
    this.worker.onmessage = (e: MessageEvent<WorkerOutMessage>) => this.handleWorkerMessage(e.data);
    this.worker.onerror = (err) => {
      this.setStatus('error', `Worker error: ${err.message}`);
    };

    const baseUrl = new URL('./', window.location.href).href;
    this.postWorker({ type: 'init', baseUrl });
    void this.loadMeta(baseUrl);
  }

  private postWorker(msg: WorkerInMessage): void {
    this.worker.postMessage(msg);
  }

  private setStatus(state: 'loading' | 'ready' | 'error', text: string): void {
    this.statusDot.className = `status-dot ${state === 'ready' ? '' : state}`.trim();
    this.statusText.textContent = text;
  }

  private loadPreferences(): void {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light') {
        document.documentElement.dataset.theme = savedTheme;
      } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.dataset.theme = 'dark';
      }
      const savedDomain = sessionStorage.getItem(DOMAIN_KEY) as CallDomain | 'all' | null;
      if (savedDomain && DOMAIN_SHORTCUT_ORDER.includes(savedDomain)) {
        this.currentDomain = savedDomain;
      }
      this.pinned = JSON.parse(localStorage.getItem(PINNED_KEY) || '[]');
      this.recent = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      this.preferredVoiceURI = localStorage.getItem(VOICE_KEY) || '';
      if (this.preferredVoiceURI) {
        pronunciationAudio.setPreferredVoice(this.preferredVoiceURI);
      }
    } catch {
      // Ignore storage errors
    }
    this.renderSessionBar();
  }

  private saveSessionLists(): void {
    try {
      localStorage.setItem(PINNED_KEY, JSON.stringify(this.pinned));
      localStorage.setItem(RECENT_KEY, JSON.stringify(this.recent));
    } catch {
      // Ignore storage errors
    }
  }

  private async loadMeta(baseUrl: string): Promise<void> {
    try {
      const res = await fetch(`${baseUrl}data/meta.json`);
      if (!res.ok) return;
      this.meta = (await res.json()) as DictionaryMeta;
      this.updateCategoryCounts();
      this.updateDomainCounts();
      this.populateSourcesModal();
    } catch {
      // Optional metadata
    }
  }

  private formatCount(count: number): string {
    return count >= 1000 ? `${(count / 1000).toFixed(1)}k` : String(count);
  }

  private updateCategoryCounts(): void {
    if (!this.meta) return;
    this.categoryTabs.querySelectorAll<HTMLButtonElement>('.cat-tab').forEach((btn) => {
      const cat = btn.dataset.cat as EntryType | 'all';
      const count = cat === 'all' ? this.meta!.fullCount : this.meta!.categoryCounts[cat] ?? 0;
      const existing = btn.querySelector('.tab-count');
      if (existing) existing.remove();
      if (count > 0) {
        const span = document.createElement('span');
        span.className = 'tab-count';
        span.textContent = this.formatCount(count);
        btn.appendChild(span);
      }
    });
  }

  private updateDomainCounts(): void {
    if (!this.meta?.domainCounts) return;
    this.domainTabs.querySelectorAll<HTMLButtonElement>('.domain-tab').forEach((btn) => {
      const dm = btn.dataset.domain as CallDomain | 'all';
      const count = dm === 'all' ? this.meta!.fullCount : this.meta!.domainCounts![dm] ?? 0;
      const existing = btn.querySelector('.tab-count');
      if (existing) existing.remove();
      if (count > 0) {
        const span = document.createElement('span');
        span.className = 'tab-count';
        span.textContent = this.formatCount(count);
        btn.appendChild(span);
      }
    });
  }

  private populateSourcesModal(): void {
    if (!this.meta) return;
    this.sourcesList.textContent = '';
    for (const s of this.meta.sources) {
      const row = document.createElement('div');
      row.className = 'source-row';
      const title = document.createElement('strong');
      title.textContent = `${s.name} (${s.count.toLocaleString()} records)`;
      const sub = document.createElement('span');
      sub.textContent = `License: ${s.license}`;
      row.append(title, sub);
      this.sourcesList.appendChild(row);
    }
  }

  private handleWorkerMessage(msg: WorkerOutMessage): void {
    if (msg.type === 'ready') {
      this.currentTier = msg.tier;
      if (msg.tier === 'core') {
        this.setStatus('loading', `${msg.count.toLocaleString()} core ready · loading full…`);
      } else {
        this.setStatus('ready', `${msg.count.toLocaleString()} terms · offline ready`);
      }
      // Run or refresh current search immediately
      this.runSearch(this.currentQuery);
      return;
    }

    if (msg.type === 'error') {
      this.setStatus('error', msg.message);
      return;
    }

    if (msg.type === 'results') {
      this.handleSearchResults(msg.payload);
      return;
    }

    if (msg.type === 'relatedResults') {
      if (msg.queryId !== this.relatedCounter || this.phrasesViewOpen) return;
      const grid = document.getElementById('related-grid');
      if (grid) {
        renderRelatedGrid(grid, msg.hits, (hit) => void this.openEntryByRef(hit.id, hit.shard, hit.term));
      }
    }
  }

  private setCallDomain(domain: CallDomain | 'all'): void {
    this.currentDomain = domain;
    if (domain === 'all') {
      this.strictDomain = false;
    } else if (domain !== 'medical') {
      this.currentCategory = 'all';
      this.syncCategoryTabUI();
    }
    try {
      sessionStorage.setItem(DOMAIN_KEY, domain);
    } catch {
      // ignore
    }
    this.syncDomainUI();
    this.renderQuickExamples();
    if (this.phrasesViewOpen) {
      this.renderActivePhrasesPanel();
    }
    this.runSearch(this.currentQuery);
  }

  private syncDomainUI(): void {
    this.domainTabs.querySelectorAll<HTMLButtonElement>('.domain-tab').forEach((btn) => {
      const isAct = btn.dataset.domain === this.currentDomain;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });

    const showMedicalSubCats = this.currentDomain === 'all' || this.currentDomain === 'medical';
    this.categoryRow.classList.toggle('hidden', !showMedicalSubCats);

    const isSpecificDomain = this.currentDomain !== 'all';
    this.strictDomainBtn.classList.toggle('hidden', !isSpecificDomain);
    this.strictDomainBtn.classList.toggle('active', this.strictDomain);
    this.strictDomainBtn.setAttribute('aria-pressed', this.strictDomain ? 'true' : 'false');
    if (isSpecificDomain) {
      const shortLbl = CALL_DOMAIN_SHORT_LABELS[this.currentDomain as CallDomain];
      this.strictDomainLabel.textContent = this.strictDomain ? `Only ${shortLbl}` : `Boosting ${shortLbl}`;
      this.resultsPhrasesBtn.textContent = `${shortLbl} phrases →`;
    } else {
      this.resultsPhrasesBtn.textContent = 'Quick phrases →';
    }
  }

  private renderQuickExamples(): void {
    const chips = DOMAIN_QUICK_EXAMPLES[this.currentDomain] || DOMAIN_QUICK_EXAMPLES.all;
    this.tryExamplesEl.textContent = '';

    const lbl = document.createElement('span');
    lbl.className = 'try-label';
    lbl.textContent =
      this.currentDomain === 'all'
        ? 'Try misheard, Spanish, or call terms:'
        : `${CALL_DOMAIN_SHORT_LABELS[this.currentDomain]} quick lookups:`;
    this.tryExamplesEl.appendChild(lbl);

    for (const q of chips) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'example-chip';
      btn.dataset.q = q;
      btn.textContent = q;
      this.tryExamplesEl.appendChild(btn);
    }
  }

  private togglePhrasesView(open?: boolean): void {
    this.phrasesViewOpen = open ?? !this.phrasesViewOpen;
    this.phrasesToggleBtn.classList.toggle('active', this.phrasesViewOpen);
    this.phrasesToggleBtn.setAttribute('aria-pressed', this.phrasesViewOpen ? 'true' : 'false');

    if (this.phrasesViewOpen) {
      this.renderActivePhrasesPanel();
    } else if (this.activeEntry) {
      void this.openEntryByRef(this.activeEntry.id, this.activeEntry.shard, this.activeEntry.term, false);
    } else if (this.currentHits.length > 0) {
      void this.showHitDetail(this.currentHits[0], false);
    }
  }

  private renderActivePhrasesPanel(): void {
    renderPhrasesPanel(
      this.detailContent,
      this.currentDomain,
      CALL_PHRASES,
      this.phraseFilterQuery,
      Boolean(this.activeEntry),
      {
        onSelectDomain: (dm) => {
          this.setCallDomain(dm);
        },
        onFilterChange: (q) => {
          this.phraseFilterQuery = q;
          this.renderActivePhrasesPanel();
          const input = this.detailContent.querySelector<HTMLInputElement>('.phrase-filter-input');
          if (input) {
            input.focus();
            input.setSelectionRange(q.length, q.length);
          }
        },
        onPlayText: (text, lang) => {
          void pronunciationAudio.play({ term: text, lang, rate: lang === 'es' ? 0.96 : 0.98 });
        },
        onClose: () => {
          this.togglePhrasesView(false);
        }
      }
    );
  }

  private runSearch(query: string): void {
    this.currentQuery = query;
    const hasQuery = query.trim().length > 0;
    this.clearBtn.classList.toggle('hidden', !hasQuery);
    this.tryExamplesEl.classList.toggle('hidden', hasQuery);

    const queryId = ++this.queryCounter;
    this.postWorker({
      type: 'search',
      queryId,
      query,
      category: this.currentCategory,
      domain: this.currentDomain,
      strictDomain: this.strictDomain,
      limit: 30
    });
  }

  private handleSearchResults(res: SearchResponse): void {
    // Drop stale out-of-order responses
    if (res.queryId !== this.queryCounter) return;

    this.currentHits = res.hits;
    this.activeIndex = 0;

    // Live latency pill
    if (res.query.trim()) {
      const ms = res.elapsedMs < 1 ? res.elapsedMs.toFixed(2) : res.elapsedMs.toFixed(1);
      this.latencyBadge.textContent = `${ms} ms`;
    } else {
      this.latencyBadge.textContent = '';
    }

    // Did-you-mean smart correction banner
    if (res.didYouMean) {
      this.didYouMeanEl.textContent = '';
      const label = document.createElement('span');
      label.textContent = 'Closest phonetic / spelling match: ';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = res.didYouMean;
      btn.addEventListener('click', () => {
        this.searchInput.value = res.didYouMean!;
        this.runSearch(res.didYouMean!);
        this.searchInput.focus();
      });
      this.didYouMeanEl.append(label, btn);
      this.didYouMeanEl.classList.remove('hidden');
    } else {
      this.didYouMeanEl.classList.add('hidden');
    }

    // Header summary
    if (!res.query.trim()) {
      if (this.currentDomain !== 'all') {
        const dCount = this.meta?.domainCounts?.[this.currentDomain];
        const countStr = dCount ? ` (${dCount.toLocaleString()} terms)` : '';
        this.resultsCount.textContent = `${CALL_DOMAIN_LABELS[this.currentDomain]}${countStr}`;
      } else {
        this.resultsCount.textContent = `Top interpreter terms (${res.totalIndexed.toLocaleString()} indexed)`;
      }
    } else if (res.hits.length === 0) {
      this.resultsCount.textContent = '0 matches';
    } else {
      const tierLabel = this.currentTier === 'core' ? 'core' : `${res.totalIndexed.toLocaleString()} terms`;
      this.resultsCount.textContent = `Top ${res.hits.length} suggestions · ${tierLabel}`;
    }

    renderResultsList(this.resultsList, this.currentHits, this.activeIndex, res.query, {
      onSelect: (idx) => {
        if (this.phrasesViewOpen) {
          this.phrasesViewOpen = false;
          this.phrasesToggleBtn.classList.remove('active');
          this.phrasesToggleBtn.setAttribute('aria-pressed', 'false');
        }
        this.selectIndex(idx, true);
      },
      onQuickPlay: (hit) => this.playTermQuick(hit)
    });

    // Auto-preview the top hit in the detail pane unless the user intentionally has Phrases open
    if (!this.phrasesViewOpen && this.currentHits.length > 0) {
      void this.showHitDetail(this.currentHits[0], false);
    }
  }

  private selectIndex(idx: number, recordRecent = false): void {
    if (idx < 0 || idx >= this.currentHits.length) return;
    this.activeIndex = idx;

    this.resultsList.querySelectorAll<HTMLLIElement>('.result-item').forEach((li, i) => {
      const isAct = i === idx;
      li.classList.toggle('active', isAct);
      li.setAttribute('aria-selected', isAct ? 'true' : 'false');
      if (isAct) li.scrollIntoView({ block: 'nearest' });
    });

    void this.showHitDetail(this.currentHits[idx], recordRecent);
  }

  private async fetchShard(shardNum: number): Promise<Record<string, DictionaryEntry>> {
    const cached = this.shardCache.get(shardNum);
    if (cached) return cached;

    const existingPromise = this.shardInFlight.get(shardNum);
    if (existingPromise) return existingPromise;

    const fileName = `s_${String(shardNum).padStart(3, '0')}.json`;
    const url = new URL(`./data/shards/${fileName}`, window.location.href).href;

    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed loading shard ${fileName}`);
        return res.json() as Promise<Record<string, DictionaryEntry>>;
      })
      .then((data) => {
        this.shardCache.set(shardNum, data);
        this.shardInFlight.delete(shardNum);
        return data;
      })
      .catch((err) => {
        this.shardInFlight.delete(shardNum);
        throw err;
      });

    this.shardInFlight.set(shardNum, promise);
    return promise;
  }

  private async showHitDetail(hit: SearchHit, recordRecent: boolean): Promise<void> {
    await this.openEntryByRef(hit.id, hit.shard, hit.term, recordRecent);
  }

  private async openEntryByRef(
    id: string,
    shard: number,
    fallbackTerm: string,
    recordRecent = true
  ): Promise<void> {
    try {
      const shardData = await this.fetchShard(shard);
      const entry = shardData[id];
      if (!entry) return;

      this.activeEntry = entry;
      if (this.phrasesViewOpen) {
        this.phrasesViewOpen = false;
        this.phrasesToggleBtn.classList.remove('active');
        this.phrasesToggleBtn.setAttribute('aria-pressed', 'false');
      }
      if (recordRecent) this.pushRecent({ id: entry.id, term: entry.term, shard: entry.shard });

      const isPinned = this.pinned.some((p) => p.id === entry.id);
      const voices = pronunciationAudio.getEnglishVoices();

      renderDetailCard(
        this.detailContent,
        entry,
        isPinned,
        voices,
        this.preferredVoiceURI,
        null,
        {
          onPlay: (e, rate) => this.playEntry(e, rate),
          onPlaySpanish: (esTerm) => {
            void pronunciationAudio.play({ term: esTerm, lang: 'es', rate: 0.95 });
          },
          onPlayText: (text, lang) => {
            void pronunciationAudio.play({ term: text, lang, rate: lang === 'es' ? 0.95 : 0.98 });
          },
          onSelectDomain: (dm) => {
            this.setCallDomain(dm);
            this.searchInput.focus();
          },
          onJumpToTerm: (term) => {
            this.searchInput.value = term;
            this.currentCategory = 'all';
            this.syncCategoryTabUI();
            this.runSearch(term);
            this.searchInput.focus();
          },
          onJumpToRelated: (rel: RelatedHit) => {
            void this.openEntryByRef(rel.id, rel.shard, rel.term, true);
          },
          onTogglePin: (e) => this.togglePin(e),
          onOpenReport: (e) => this.reportModal.openFor(e),
          onVoiceChange: (uri) => {
            this.preferredVoiceURI = uri;
            pronunciationAudio.setPreferredVoice(uri);
            try {
              localStorage.setItem(VOICE_KEY, uri);
            } catch {
              // ignore
            }
          }
        }
      );

      // Request look-alike / sound-alike neighbors asynchronously from worker
      const relQueryId = ++this.relatedCounter;
      this.postWorker({
        type: 'related',
        queryId: relQueryId,
        entryId: entry.id,
        term: entry.term,
        limit: 8
      });
    } catch {
      this.detailContent.textContent = `Could not load full details for ${fallbackTerm}.`;
    }
  }

  private playTermQuick(hit: SearchHit): void {
    void pronunciationAudio.play({
      term: hit.term,
      audioBaseUrl: this.meta?.audioBaseUrl,
      rate: 1.0
    });
  }

  private playEntry(entry: DictionaryEntry, rate: number): void {
    const playBtn = document.getElementById('detail-play-btn');
    void pronunciationAudio.play({
      term: entry.term,
      audioPath: entry.audio,
      audioBaseUrl: this.meta?.audioBaseUrl,
      rate,
      onStateChange: (state) => {
        if (!playBtn) return;
        playBtn.classList.toggle('playing', state === 'playing');
        const label = playBtn.querySelector('span');
        if (label) {
          label.textContent = state === 'playing' ? 'Speaking…' : 'Play audio';
        }
      }
    });
  }

  private pushRecent(ref: SessionRef): void {
    this.recent = [ref, ...this.recent.filter((r) => r.id !== ref.id)].slice(0, 8);
    this.saveSessionLists();
    this.renderSessionBar();
  }

  private togglePin(entry: DictionaryEntry): void {
    const exists = this.pinned.some((p) => p.id === entry.id);
    if (exists) {
      this.pinned = this.pinned.filter((p) => p.id !== entry.id);
    } else {
      this.pinned = [{ id: entry.id, term: entry.term, shard: entry.shard }, ...this.pinned].slice(0, 10);
    }
    this.saveSessionLists();
    this.renderSessionBar();
    if (this.activeEntry && this.activeEntry.id === entry.id) {
      void this.openEntryByRef(entry.id, entry.shard, entry.term, false);
    }
  }

  private renderSessionBar(): void {
    this.sessionBar.textContent = '';
    const hasItems = this.pinned.length > 0 || this.recent.length > 0;
    this.sessionBar.classList.toggle('hidden', !hasItems);
    if (!hasItems) return;

    const addChip = (ref: SessionRef, isPinned: boolean) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isPinned ? 'session-chip pinned' : 'session-chip';
      btn.textContent = isPinned ? `★ ${ref.term}` : ref.term;
      btn.addEventListener('click', () => void this.openEntryByRef(ref.id, ref.shard, ref.term, false));
      this.sessionBar.appendChild(btn);
    };

    if (this.pinned.length > 0) {
      const lbl = document.createElement('span');
      lbl.className = 'session-label';
      lbl.textContent = 'Pinned:';
      this.sessionBar.appendChild(lbl);
      for (const p of this.pinned) addChip(p, true);
    }

    const recentFiltered = this.recent.filter((r) => !this.pinned.some((p) => p.id === r.id));
    if (recentFiltered.length > 0) {
      const lbl = document.createElement('span');
      lbl.className = 'session-label';
      lbl.textContent = 'Recent:';
      this.sessionBar.appendChild(lbl);
      for (const r of recentFiltered.slice(0, 6)) addChip(r, false);
    }
  }

  private syncCategoryTabUI(): void {
    this.categoryTabs.querySelectorAll<HTMLButtonElement>('.cat-tab').forEach((btn) => {
      const isAct = btn.dataset.cat === this.currentCategory;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
  }

  private bindUIEvents(): void {
    // Zero-debounce instant keystroke search!
    this.searchInput.addEventListener('input', () => {
      if (this.phrasesViewOpen && this.searchInput.value.trim().length > 0) {
        this.phrasesViewOpen = false;
        this.phrasesToggleBtn.classList.remove('active');
        this.phrasesToggleBtn.setAttribute('aria-pressed', 'false');
      }
      this.runSearch(this.searchInput.value);
    });

    this.clearBtn.addEventListener('click', () => {
      this.searchInput.value = '';
      this.runSearch('');
      this.searchInput.focus();
    });

    // Primary Call Mode tabs
    this.domainTabs.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.domain-tab');
      if (!btn) return;
      const dm = (btn.dataset.domain as CallDomain | 'all') || 'all';
      this.setCallDomain(dm);
      this.searchInput.focus();
    });

    // Boost vs Strict domain filter toggle
    this.strictDomainBtn.addEventListener('click', () => {
      this.strictDomain = !this.strictDomain;
      this.syncDomainUI();
      this.runSearch(this.currentQuery);
      this.searchInput.focus();
    });

    // Medical sub-category filter tabs
    this.categoryTabs.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.cat-tab');
      if (!btn) return;
      this.currentCategory = (btn.dataset.cat as EntryType | 'all') || 'all';
      this.syncCategoryTabUI();
      this.runSearch(this.currentQuery);
      this.searchInput.focus();
    });

    // Live Call Phrases toggle
    this.phrasesToggleBtn.addEventListener('click', () => {
      this.togglePhrasesView();
    });

    this.resultsPhrasesBtn.addEventListener('click', () => {
      this.togglePhrasesView(true);
    });

    // Quick example lookup chips
    this.tryExamplesEl.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.example-chip');
      if (!btn || !btn.dataset.q) return;
      if (this.phrasesViewOpen) {
        this.phrasesViewOpen = false;
        this.phrasesToggleBtn.classList.remove('active');
        this.phrasesToggleBtn.setAttribute('aria-pressed', 'false');
      }
      this.searchInput.value = btn.dataset.q;
      this.runSearch(btn.dataset.q);
      this.searchInput.focus();
    });

    // Dark / Light mode toggle
    this.themeBtn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // ignore
      }
    });

    // Sources & Shortcuts modal
    this.sourcesBtn.addEventListener('click', () => this.sourcesDialog.showModal());
    this.sourcesDialog.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => this.sourcesDialog.close());
    });

    // Global keyboard-first interpreter navigation
    document.addEventListener('keydown', (e) => {
      const target = e.target as HTMLElement | null;
      const inModal = Boolean(target?.closest('dialog[open]'));
      if (inModal) return;

      // Alt+1..8 -> Instant Call Mode switch
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.key >= '1' && e.key <= '8') {
        const idx = Number(e.key) - 1;
        const dm = DOMAIN_SHORTCUT_ORDER[idx];
        if (dm) {
          e.preventDefault();
          this.setCallDomain(dm);
          this.searchInput.focus();
        }
        return;
      }

      // Alt+P -> Toggle Live Call Phrases panel
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        this.togglePhrasesView();
        return;
      }

      // "/" focuses and selects search bar from anywhere
      if (e.key === '/' && target !== this.searchInput && !target?.classList.contains('phrase-filter-input')) {
        e.preventDefault();
        this.searchInput.focus();
        this.searchInput.select();
        return;
      }

      // Esc clears search & refocuses immediately (or closes phrases view)
      if (e.key === 'Escape') {
        if (this.phrasesViewOpen) {
          e.preventDefault();
          this.togglePhrasesView(false);
          this.searchInput.focus();
          return;
        }
        if (this.searchInput.value) {
          e.preventDefault();
          this.searchInput.value = '';
          this.runSearch('');
        }
        this.searchInput.focus();
        return;
      }

      // Ctrl+Space (normal) / Ctrl+Shift+Space (slow 0.68x) -> play active pronunciation immediately!
      if (e.code === 'Space' && e.ctrlKey && this.activeEntry) {
        e.preventDefault();
        this.playEntry(this.activeEntry, e.shiftKey ? 0.68 : 1.0);
        return;
      }

      // Arrow Up / Down navigate suggestions
      if (e.key === 'ArrowDown' && !target?.classList.contains('phrase-filter-input')) {
        if (this.currentHits.length > 0) {
          e.preventDefault();
          if (this.phrasesViewOpen) this.togglePhrasesView(false);
          this.selectIndex(Math.min(this.currentHits.length - 1, this.activeIndex + 1), false);
        }
        return;
      }

      if (e.key === 'ArrowUp' && !target?.classList.contains('phrase-filter-input')) {
        if (this.currentHits.length > 0) {
          e.preventDefault();
          if (this.phrasesViewOpen) this.togglePhrasesView(false);
          this.selectIndex(Math.max(0, this.activeIndex - 1), false);
        }
        return;
      }

      // Enter confirms selection & records in session bar
      if (e.key === 'Enter' && target === this.searchInput && this.currentHits.length > 0) {
        e.preventDefault();
        this.selectIndex(this.activeIndex, true);
      }
    });
  }

  private registerServiceWorker(): void {
    if (!('serviceWorker' in navigator)) return;
    if (import.meta.env.PROD) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => undefined);
      });
    } else {
      // Clear any stale service workers from other local projects on localhost:5173
      navigator.serviceWorker.getRegistrations().then((regs) => {
        for (const r of regs) void r.unregister();
      });
    }
  }
}

new MedTranslateApp();
