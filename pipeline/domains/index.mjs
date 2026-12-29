/**
 * Unified export of all 7 OPI/VRI Call-Domain Vocabulary Sets +
 * Cross-Domain Enrichment rules for existing clinical dictionary entries.
 */

import { UTILITIES_VOCAB } from './utilities.mjs';
import { HEALTH_INSURANCE_VOCAB } from './health-insurance.mjs';
import { AUTO_INSURANCE_VOCAB } from './auto-insurance.mjs';
import { WELFARE_VOCAB } from './welfare.mjs';
import { COURTS_VOCAB } from './courts.mjs';
import { EMERGENCY_911_VOCAB } from './emergency-911.mjs';
import { CLINIC_HOSPITAL_VOCAB } from './clinic-hospital.mjs';
import { EXTENDED_DOMAIN_VOCAB } from './extended-vocab.mjs';

export const ALL_DOMAIN_VOCAB = [
  ...UTILITIES_VOCAB,
  ...HEALTH_INSURANCE_VOCAB,
  ...AUTO_INSURANCE_VOCAB,
  ...WELFARE_VOCAB,
  ...COURTS_VOCAB,
  ...EMERGENCY_911_VOCAB,
  ...CLINIC_HOSPITAL_VOCAB,
  ...EXTENDED_DOMAIN_VOCAB
];

export const DOMAIN_VOCAB_COUNTS = {
  utilities: UTILITIES_VOCAB.length,
  health_insurance: HEALTH_INSURANCE_VOCAB.length,
  auto_insurance: AUTO_INSURANCE_VOCAB.length,
  welfare: WELFARE_VOCAB.length,
  court: COURTS_VOCAB.length,
  emergency: EMERGENCY_911_VOCAB.length,
  medical_admin: CLINIC_HOSPITAL_VOCAB.length
};

/**
 * Enriches existing high-frequency clinical entries from MedlinePlus/NCIt/RxTerms/Curated
 * with additional call domains (e.g., 911 / Emergency, Auto Insurance, Health Insurance, Welfare)
 * and missing Spanish counterparts so Call Mode boosting surfaces them automatically!
 */
export const EXISTING_ENTRY_ENRICHMENTS = {
  // === 911 / Emergency Medical overlap ===
  'stroke': { domains: ['medical', 'emergency'] },
  'seizures': { domains: ['medical', 'emergency'] },
  'seizure': { domains: ['medical', 'emergency'] },
  'sudden cardiac arrest': { domains: ['medical', 'emergency'] },
  'cardiac arrest': { domains: ['medical', 'emergency'] },
  'respiratory arrest': { domains: ['medical', 'emergency'] },
  'anaphylaxis': { domains: ['medical', 'emergency'] },
  'choking': { domains: ['medical', 'emergency'] },
  'bleeding': { domains: ['medical', 'emergency'] },
  'hemorrhage': { domains: ['medical', 'emergency'] },
  'burns': { domains: ['medical', 'emergency'] },
  'burn': { domains: ['medical', 'emergency'] },
  'chest pain': { domains: ['medical', 'emergency'] },
  'shortness of breath': { domains: ['medical', 'emergency'] },
  'heart attack': { domains: ['medical', 'emergency'] },
  'concussion': { domains: ['medical', 'emergency', 'auto_insurance'] },
  'traumatic brain injury': { domains: ['medical', 'emergency', 'auto_insurance'] },
  'fractures': { domains: ['medical', 'emergency', 'auto_insurance'] },
  'asthma': { domains: ['medical', 'emergency'] },
  'hypoglycemia': { domains: ['medical', 'emergency'] },
  'hyperglycemia': { domains: ['medical', 'emergency'] },
  'epipen': { domains: ['medical', 'emergency'], es: 'EpiPen (autoinyector de epinefrina)' },
  'naloxone': { domains: ['medical', 'emergency'] },
  'narcan': { domains: ['medical', 'emergency'] },
  'emergency medical services': { domains: ['emergency', 'medical'] },
  'laceration': { domains: ['medical', 'emergency', 'auto_insurance'] },
  'contusion': { domains: ['medical', 'emergency', 'auto_insurance'] },
  'sprains and strains': { domains: ['medical', 'auto_insurance'] },
  'whiplash injury': { domains: ['medical', 'auto_insurance', 'emergency'], es: 'Lesión por latigazo cervical' },
  'ankle sprain': { domains: ['medical', 'auto_insurance'], es: 'Esguince de tobillo' },
  'muscle strain': { domains: ['medical', 'auto_insurance'], es: 'Distensión muscular' },
  'back pain': { domains: ['medical', 'auto_insurance'] },
  'herniated disk': { domains: ['medical', 'auto_insurance'] },
  'syncope': { domains: ['medical', 'emergency'] },
  'hypothermia': { domains: ['medical', 'emergency'], es: 'Hipotermia' },
  'heatstroke': { domains: ['medical', 'emergency'], es: 'Golpe de calor (insolación grave)' },

  // === Curated Clinical Abbreviations that span multiple Call Modes ===
  'abbr:cpr': { domains: ['medical', 'emergency'] },
  'abbr:aed': { domains: ['medical', 'emergency'] },
  'abbr:dnr': { domains: ['medical', 'emergency', 'court'] },
  'abbr:dni': { domains: ['medical', 'emergency'] },
  'abbr:loc': { domains: ['medical', 'emergency'] },
  'abbr:ams': { domains: ['medical', 'emergency'] },
  'abbr:sob': { domains: ['medical', 'emergency'] },
  'abbr:cp': { domains: ['medical', 'emergency'] },
  'abbr:ed': { domains: ['medical', 'emergency'] },
  'abbr:tbi': { domains: ['medical', 'emergency', 'auto_insurance'] },
  'abbr:cva': { domains: ['medical', 'emergency'] },
  'abbr:mi': { domains: ['medical', 'emergency'] },
  'abbr:od': { domains: ['medical', 'emergency'] },
  'abbr:hipaa': { domains: ['medical', 'health_insurance', 'welfare'] },
  'abbr:pcp': { domains: ['medical', 'health_insurance'] },
  'abbr:snf': { domains: ['medical', 'health_insurance'] },
  'abbr:rx': { domains: ['medical', 'health_insurance'] },
  'abbr:otc': { domains: ['medical', 'health_insurance'] },
  'abbr:ama': { domains: ['medical', 'emergency'] },
  'abbr:pt': { domains: ['medical', 'auto_insurance', 'health_insurance'] },
  'abbr:mri': { domains: ['medical', 'auto_insurance', 'health_insurance'] },
  'abbr:ct': { domains: ['medical', 'emergency', 'auto_insurance'] }
};
