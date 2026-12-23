import type { DictionaryEntry } from '../types.ts';

const REPORTS_STORAGE_KEY = 'medtranslate_reports_v1';

export interface FeedbackReport {
  entryId: string;
  term: string;
  kind: string;
  note: string;
  createdAt: string;
}

export function initReportModal(): { openFor: (entry: DictionaryEntry) => void } {
  const dialog = document.getElementById('report-dialog') as HTMLDialogElement | null;
  const form = document.getElementById('report-form') as HTMLFormElement | null;
  const termLabel = document.getElementById('report-term-label');
  const kindSelect = document.getElementById('report-kind') as HTMLSelectElement | null;
  const noteInput = document.getElementById('report-note') as HTMLTextAreaElement | null;
  const statusEl = document.getElementById('report-status');

  let activeEntry: DictionaryEntry | null = null;

  dialog?.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => dialog.close());
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!activeEntry || !kindSelect || !noteInput || !statusEl) return;

    const report: FeedbackReport = {
      entryId: activeEntry.id,
      term: activeEntry.term,
      kind: kindSelect.value,
      note: noteInput.value.trim(),
      createdAt: new Date().toISOString()
    };

    // Save locally for offline review queue
    try {
      const existing: FeedbackReport[] = JSON.parse(localStorage.getItem(REPORTS_STORAGE_KEY) || '[]');
      existing.push(report);
      localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(existing.slice(-200)));
    } catch {
      // Ignore storage quota errors
    }

    // Optional Phase 5 Cloudflare Worker endpoint if configured at build time
    const endpoint = import.meta.env.VITE_REPORT_ENDPOINT as string | undefined;
    if (endpoint) {
      try {
        await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(report)
        });
      } catch {
        // Offline queue already saved locally
      }
    }

    statusEl.textContent = 'Thank you — report queued for review.';
    statusEl.classList.remove('hidden');
    noteInput.value = '';
    setTimeout(() => {
      statusEl.classList.add('hidden');
      dialog?.close();
    }, 900);
  });

  return {
    openFor(entry: DictionaryEntry) {
      activeEntry = entry;
      if (termLabel) termLabel.textContent = `${entry.term} (${entry.id})`;
      if (statusEl) statusEl.classList.add('hidden');
      if (noteInput) noteInput.value = '';
      dialog?.showModal();
      noteInput?.focus();
    }
  };
}
