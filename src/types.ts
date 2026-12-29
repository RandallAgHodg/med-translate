export type EntryType =
  | 'condition'
  | 'drug'
  | 'procedure'
  | 'anatomy'
  | 'abbreviation'
  | 'device'
  | 'other'
  | 'clinical_admin'
  | 'utility'
  | 'health_insurance'
  | 'auto_insurance'
  | 'welfare'
  | 'legal'
  | 'emergency';

export type CallDomain =
  | 'medical'
  | 'utilities'
  | 'health_insurance'
  | 'auto_insurance'
  | 'welfare'
  | 'court'
  | 'emergency';

export const CALL_DOMAINS: readonly CallDomain[] = [
  'medical',
  'utilities',
  'health_insurance',
  'auto_insurance',
  'welfare',
  'court',
  'emergency'
] as const;

export const DOMAIN_BITS: Record<CallDomain, number> = {
  medical: 1,
  utilities: 2,
  health_insurance: 4,
  auto_insurance: 8,
  welfare: 16,
  court: 32,
  emergency: 64
};

export const CALL_DOMAIN_LABELS: Record<CallDomain, string> = {
  medical: 'Medical & Hospitals',
  utilities: 'Utilities',
  health_insurance: 'Health Insurance',
  auto_insurance: 'Auto Insurance',
  welfare: 'Welfare & Benefits',
  court: 'Courts & Legal',
  emergency: '911 & Emergency'
};

export const CALL_DOMAIN_SHORT_LABELS: Record<CallDomain, string> = {
  medical: 'Medical',
  utilities: 'Utilities',
  health_insurance: 'Health Ins.',
  auto_insurance: 'Auto Ins.',
  welfare: 'Welfare',
  court: 'Courts',
  emergency: '911'
};

export type PronStatus = 'verified' | 'generated';
export type SpanishStatus = 'verified' | 'cognate';

export interface DictionaryEntry {
  id: string;
  term: string;
  type: EntryType;
  domains?: CallDomain[];
  definition: string;
  plainSummary?: string;
  exampleEn?: string;
  exampleEs?: string;
  interpreterNote?: string;
  aliases: string[];
  abbrevs: string[];
  brands: string[];
  forms?: string[];
  expansions?: string[];
  respelling: string;
  ipa: string;
  audio?: string;
  sources: string[];
  sourceUrl?: string;
  esTerm?: string;
  esStatus?: SpanishStatus;
  icd10?: string[];
  pronStatus: PronStatus;
  freqRank: number;
  shard: number;
}

/**
 * Compact tuple representation stored in core-index.json & full-index.json
 * to keep payload size tiny and parsing instantaneous in the Web Worker.
 *
 * [0] id: string
 * [1] term: string
 * [2] typeCode: number (index into ENTRY_TYPES)
 * [3] shard: number
 * [4] freqRank: number (0..1000)
 * [5] respelling: string
 * [6] ipa: string
 * [7] pronVerified: 0 | 1
 * [8] preview: string (short 1-line meaning)
 * [9] aliases: string[]
 * [10] abbrevs: string[]
 * [11] brands: string[]
 * [12] esTerm: string (Spanish counterpart, empty string if unavailable)
 * [13] domainMask: number (bitmask of DOMAIN_BITS; optional for legacy rows, defaults to medical)
 */
export type CompactIndexRow = [
  string,
  string,
  number,
  number,
  number,
  string,
  string,
  0 | 1,
  string,
  string[],
  string[],
  string[],
  string,
  number?
];

export const ENTRY_TYPES: readonly EntryType[] = [
  'condition',
  'drug',
  'procedure',
  'anatomy',
  'abbreviation',
  'device',
  'other',
  'clinical_admin',
  'utility',
  'health_insurance',
  'auto_insurance',
  'welfare',
  'legal',
  'emergency'
] as const;

export const ENTRY_TYPE_LABELS: Record<EntryType, string> = {
  condition: 'Condition',
  drug: 'Medication',
  procedure: 'Procedure',
  anatomy: 'Anatomy',
  abbreviation: 'Abbreviation',
  device: 'Device',
  other: 'Term',
  clinical_admin: 'Clinic & Hospital',
  utility: 'Utilities',
  health_insurance: 'Health Ins.',
  auto_insurance: 'Auto Ins.',
  welfare: 'Welfare',
  legal: 'Court / Legal',
  emergency: '911 / Emergency'
};

export interface IndexFilePayload {
  version: number;
  tier: 'core' | 'full';
  generatedAt: string;
  totalEntries: number;
  rows: CompactIndexRow[];
}

export interface DictionaryMeta {
  version: number;
  generatedAt: string;
  coreCount: number;
  fullCount: number;
  shardCount: number;
  audioBaseUrl: string;
  sources: { name: string; license: string; count: number; url: string }[];
  categoryCounts: Record<EntryType, number>;
  domainCounts?: Record<CallDomain, number>;
}

export type MatchKind =
  | 'exact'
  | 'abbrev'
  | 'prefix'
  | 'alias'
  | 'brand'
  | 'spanish'
  | 'phonetic'
  | 'fuzzy'
  | 'substring';

export interface SearchHit {
  id: string;
  term: string;
  type: EntryType;
  domainMask: number;
  shard: number;
  freqRank: number;
  respelling: string;
  ipa: string;
  pronStatus: PronStatus;
  preview: string;
  esTerm: string;
  score: number;
  matchKind: MatchKind;
  matchedText: string;
  abbrevs: string[];
  brands: string[];
}

export interface SearchResponse {
  queryId: number;
  query: string;
  elapsedMs: number;
  tier: 'core' | 'full';
  totalIndexed: number;
  hits: SearchHit[];
  didYouMean?: string;
}

export interface RelatedHit {
  id: string;
  term: string;
  type: EntryType;
  shard: number;
  respelling: string;
  esTerm?: string;
  reason: 'Sounds similar' | 'Similar spelling' | 'Related term';
}

export type WorkerInMessage =
  | { type: 'init'; baseUrl: string }
  | {
      type: 'search';
      queryId: number;
      query: string;
      category: EntryType | 'all';
      domain?: CallDomain | 'all';
      strictDomain?: boolean;
      limit: number;
    }
  | { type: 'related'; queryId: number; entryId: string; term: string; limit: number };

export type WorkerOutMessage =
  | { type: 'ready'; tier: 'core' | 'full'; count: number; buildMs: number }
  | { type: 'error'; message: string }
  | { type: 'results'; payload: SearchResponse }
  | { type: 'relatedResults'; queryId: number; hits: RelatedHit[] };
