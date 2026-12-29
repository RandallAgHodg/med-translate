import { MedicalSearchEngine } from './engine.ts';
import type { IndexFilePayload, WorkerInMessage, WorkerOutMessage } from '../types.ts';

const engine = new MedicalSearchEngine();

function post(msg: WorkerOutMessage): void {
  self.postMessage(msg);
}

async function fetchIndex(url: string): Promise<IndexFilePayload> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load ${url} (${res.status})`);
  }
  return (await res.json()) as IndexFilePayload;
}

async function initEngine(baseUrl: string): Promise<void> {
  const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

  try {
    // Tier 1: Core clinical index loads first for instant interactivity (< 150ms)
    const core = await fetchIndex(`${cleanBase}data/core-index.json`);
    const coreMs = engine.load(core.rows, 'core');
    post({ type: 'ready', tier: 'core', count: engine.size, buildMs: Math.round(coreMs) });

    // Tier 2: Full dictionary index hydrates seamlessly in background
    const full = await fetchIndex(`${cleanBase}data/full-index.json`);
    const fullMs = engine.load(full.rows, 'full');
    post({ type: 'ready', tier: 'full', count: engine.size, buildMs: Math.round(fullMs) });
  } catch (err) {
    post({
      type: 'error',
      message: err instanceof Error ? err.message : 'Failed to initialize search index'
    });
  }
}

self.onmessage = (event: MessageEvent<WorkerInMessage>) => {
  const msg = event.data;

  if (msg.type === 'init') {
    void initEngine(msg.baseUrl);
    return;
  }

  if (msg.type === 'search') {
    const payload = engine.search(
      msg.query,
      msg.category,
      msg.limit,
      msg.queryId,
      msg.domain ?? 'all',
      msg.strictDomain ?? false
    );
    post({ type: 'results', payload });
    return;
  }

  if (msg.type === 'related') {
    const hits = engine.findRelated(msg.entryId, msg.term, msg.limit);
    post({ type: 'relatedResults', queryId: msg.queryId, hits });
  }
};
