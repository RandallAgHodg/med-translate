/**
 * Pronunciation Audio Controller
 *
 * Plays pre-generated MP3 audio from CDN/R2 when available (Phase 3),
 * and seamlessly falls back to the browser Web Speech API with
 * interpreter-friendly speed controls (Normal 1.0x / Slow 0.68x) and
 * best-available English voice selection.
 */

export interface AudioPlayOptions {
  term: string;
  lang?: 'en' | 'es';
  audioPath?: string;
  audioBaseUrl?: string;
  rate?: number;
  voiceURI?: string;
  onStateChange?: (state: 'idle' | 'loading' | 'playing' | 'error') => void;
}

class PronunciationAudio {
  private audioEl: HTMLAudioElement | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  private spanishVoices: SpeechSynthesisVoice[] = [];
  private preferredVoiceURI = '';
  private activeStateCb: ((state: 'idle' | 'loading' | 'playing' | 'error') => void) | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.refreshVoices();
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        this.refreshVoices();
      });
    }
  }

  private refreshVoices(): void {
    if (!('speechSynthesis' in window)) return;
    const all = window.speechSynthesis.getVoices();
    // Prefer English voices, prioritizing high-quality local/natural voices
    this.voices = all
      .filter((v) => v.lang.toLowerCase().startsWith('en'))
      .sort((a, b) => {
        const score = (v: SpeechSynthesisVoice) => {
          let s = 0;
          if (/en-US/i.test(v.lang)) s += 30;
          if (/Natural|Neural|Google US English|Samantha|Aria|Guy|Jenny|Zira/i.test(v.name)) s += 50;
          if (v.localService) s += 10;
          return s;
        };
        return score(b) - score(a);
      });

    this.spanishVoices = all
      .filter((v) => v.lang.toLowerCase().startsWith('es'))
      .sort((a, b) => {
        const score = (v: SpeechSynthesisVoice) => {
          let s = 0;
          if (/es-US|es-MX|es-419/i.test(v.lang)) s += 30;
          if (/Natural|Neural|Google|Sabina|Helena|Paulina|Dalia/i.test(v.name)) s += 50;
          if (v.localService) s += 10;
          return s;
        };
        return score(b) - score(a);
      });
  }

  getEnglishVoices(): SpeechSynthesisVoice[] {
    if (this.voices.length === 0) this.refreshVoices();
    return this.voices;
  }

  getSpanishVoices(): SpeechSynthesisVoice[] {
    if (this.spanishVoices.length === 0) this.refreshVoices();
    return this.spanishVoices;
  }

  setPreferredVoice(uri: string): void {
    this.preferredVoiceURI = uri;
  }

  isSupported(): boolean {
    return typeof window !== 'undefined' && ('speechSynthesis' in window || typeof Audio !== 'undefined');
  }

  stop(): void {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (this.activeStateCb) {
      this.activeStateCb('idle');
      this.activeStateCb = null;
    }
  }

  async play(opts: AudioPlayOptions): Promise<void> {
    this.stop();
    const rate = opts.rate ?? 1.0;
    this.activeStateCb = opts.onStateChange || null;

    // 1. Try pre-generated studio TTS MP3 (Cloudflare R2 / static bucket) when configured
    if (opts.audioPath && opts.audioBaseUrl) {
      const url = `${opts.audioBaseUrl.replace(/\/$/, '')}/${opts.audioPath.replace(/^\//, '')}`;
      try {
        this.activeStateCb?.('loading');
        const audio = new Audio(url);
        audio.playbackRate = rate;
        this.audioEl = audio;
        await new Promise<void>((resolve, reject) => {
          audio.onplaying = () => this.activeStateCb?.('playing');
          audio.onended = () => {
            this.activeStateCb?.('idle');
            resolve();
          };
          audio.onerror = () => reject(new Error('Audio file unavailable'));
          audio.play().catch(reject);
        });
        return;
      } catch {
        this.audioEl = null;
        // Fall through cleanly to Web Speech API
      }
    }

    // 2. Browser Web Speech API fallback (works completely offline on most OS voices!)
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.activeStateCb?.('error');
      return;
    }

    const isSpanish = opts.lang === 'es';
    // Strip parenthetical qualifiers for cleaner spoken pronunciation
    const speakText = opts.term.replace(/\s*\([^)]*\)\s*$/g, '').trim() || opts.term;
    const utterance = new SpeechSynthesisUtterance(speakText);
    utterance.lang = isSpanish ? 'es-US' : 'en-US';
    utterance.rate = rate;
    utterance.pitch = 1.0;

    if (isSpanish) {
      const esVoices = this.getSpanishVoices();
      if (esVoices[0]) utterance.voice = esVoices[0];
    } else {
      const voices = this.getEnglishVoices();
      const selectedURI = opts.voiceURI || this.preferredVoiceURI;
      const chosen =
        (selectedURI ? voices.find((v) => v.voiceURI === selectedURI) : null) ||
        voices[0] ||
        null;
      if (chosen) utterance.voice = chosen;
    }

    utterance.onstart = () => this.activeStateCb?.('playing');
    utterance.onend = () => {
      this.activeStateCb?.('idle');
      this.activeStateCb = null;
    };
    utterance.onerror = () => {
      this.activeStateCb?.('idle');
      this.activeStateCb = null;
    };

    this.activeStateCb?.('playing');
    window.speechSynthesis.speak(utterance);
  }
}

export const pronunciationAudio = new PronunciationAudio();
