/**
 * Curated Interpreter Vocabulary — Doctors, Clinics & Hospitals (Reinforcement)
 * Fills real-world hospital/clinic phone-call gaps not covered by NCI Thesaurus:
 * scheduling, intake, inpatient/outpatient, discharge, consent, clinical staff roles,
 * pharmacy refills, lab/imaging prep, and hospital billing/financial aid.
 */

export const CLINIC_HOSPITAL_VOCAB = [
  // === Scheduling, Front Desk & Visits ===
  {
    term: 'Appointment',
    es: 'Cita médica',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'uh-POYNT-munt',
    ipa: '/əˈpɔɪntmənt/',
    def: 'Scheduled office, clinic, lab, or virtual visit with a healthcare provider.',
    aliases: ['doctor appointment', 'follow-up appointment', 'reschedule', 'no-show', 'cancellation fee', 'waitlist'],
    exampleEn: 'Please arrive 15 minutes early for your appointment with your photo ID and insurance card.',
    exampleEs: 'Por favor llegue 15 minutos antes de su cita con su identificación con foto y su tarjeta de seguro médico.',
    freqRank: 925
  },
  {
    term: 'Urgent Care',
    es: 'Clínica de atención urgente (urgencias menores)',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance'],
    respelling: 'UR-junt kair',
    ipa: '/ˈɜːrdʒənt kɛər/',
    def: 'Walk-in clinic treating non-life-threatening illnesses or minor injuries (ear infections, sprains, minor cuts) faster and at lower cost than a hospital ER.',
    aliases: ['walk-in clinic', 'immediate care'],
    note: 'Distinguish Urgent Care ("clínica de atención urgente") from Emergency Room ("sala de emergencias") — copays and severity differ significantly.',
    freqRank: 920
  },
  {
    term: 'Emergency Room',
    es: 'Sala de emergencias (servicio de urgencias hospitalarias)',
    type: 'clinical_admin',
    domains: ['medical', 'emergency'],
    respelling: 'ih-MUR-jun-see room',
    ipa: '/ɪˈmɜːrdʒənsi ruːm/',
    def: '24/7 hospital Emergency Department (ER / ED) equipped for severe, life-threatening conditions such as chest pain, stroke, major trauma, or difficulty breathing.',
    abbrevs: ['ER', 'ED'],
    aliases: ['emergency department', 'hospital ER'],
    freqRank: 925
  },
  {
    term: 'Intake Form',
    es: 'Formulario de ingreso (registro inicial del paciente)',
    type: 'clinical_admin',
    domains: ['medical', 'welfare'],
    respelling: 'IN-tayk form',
    ipa: '/ˈɪnteɪk fɔːrm/',
    def: 'New-patient registration packet collecting demographics, medical history, current medications, allergies, emergency contact, and insurance information.',
    aliases: ['registration form', 'check-in', 'patient intake', 'new patient packet'],
    freqRank: 910
  },
  {
    term: 'Telehealth',
    es: 'Telesalud (consulta médica virtual / por video o teléfono)',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance'],
    respelling: 'TEL-uh-helth',
    ipa: '/ˈtɛləhɛlθ/',
    def: 'Remote clinical visit conducted via secure video call or telephone instead of going in person to the clinic.',
    aliases: ['telemedicine', 'virtual visit', 'video visit', 'patient portal'],
    freqRank: 910
  },
  {
    term: 'Inpatient',
    es: 'Paciente hospitalizado (internado)',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance'],
    respelling: 'IN-pay-shunt',
    ipa: '/ˈɪnpeɪʃənt/',
    def: 'Patient formally admitted to a hospital for an overnight or multi-day stay (contrasted with outpatient or observation status).',
    aliases: ['hospital admission', 'admitted', 'hospitalized', 'inpatient stay'],
    freqRank: 920
  },
  {
    term: 'Outpatient',
    es: 'Paciente ambulatorio (sin internación nocturna)',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance'],
    respelling: 'OWT-pay-shunt',
    ipa: '/ˈaʊtpeɪʃənt/',
    def: 'Medical visit, lab test, or same-day surgery where the patient goes home the same day without formal hospital admission.',
    aliases: ['ambulatory care', 'same-day surgery', 'outpatient clinic', 'observation status'],
    freqRank: 920
  },
  {
    term: 'Hospital Discharge',
    es: 'Alta médica (alta hospitalaria)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'HOS-pih-tul DIS-charj',
    ipa: '/ˈhɒspɪtəl ˈdɪstʃɑːrdʒ/',
    def: 'Formal release of a patient from the hospital or ER when clinically stable to return home or transfer to rehab, accompanied by discharge instructions and medication list.',
    aliases: ['discharge', 'discharge summary', 'discharge instructions', 'discharge papers', 'medical release'],
    exampleEn: 'Please review your discharge instructions carefully and schedule a follow-up visit within 7 days.',
    exampleEs: 'Por favor revise cuidadosamente sus instrucciones de alta y programe una cita de seguimiento dentro de 7 días.',
    note: 'Medical false-friend alert: "discharge" from a hospital = "alta médica", whereas bodily "discharge" = "secreción / flujo"!',
    freqRank: 925
  },

  // === Hospital Staff, Roles & Care Planning ===
  {
    term: 'Attending Physician',
    es: 'Médico tratante (médico titular a cargo)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'uh-TEN-ding fih-ZISH-un',
    ipa: '/əˈtɛndɪŋ fɪˈzɪʃən/',
    def: 'Senior board-certified doctor with overall responsibility for a hospitalized patient care plan and supervising resident doctors.',
    aliases: ['attending doctor', 'hospitalist', 'resident physician', 'intern', 'fellow'],
    freqRank: 910
  },
  {
    term: 'Nurse Practitioner',
    es: 'Enfermero practicante (enfermero de práctica avanzada)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'nurs prak-TISH-uh-ner',
    ipa: '/nɜːrs prækˈtɪʃənər/',
    def: 'Advanced practice registered nurse (NP / APRN) licensed to diagnose illnesses, order tests, and prescribe medications.',
    abbrevs: ['NP', 'APRN'],
    aliases: ['advanced practice nurse'],
    freqRank: 910
  },
  {
    term: 'Physician Assistant',
    es: 'Asistente médico (PA)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'fih-ZISH-un uh-SIS-tunt',
    ipa: '/fɪˈzɪʃən əˈsɪstənt/',
    def: 'Licensed medical clinician who examines patients, diagnoses conditions, assists in surgery, and prescribes medications in collaboration with physicians.',
    abbrevs: ['PA', 'PA-C'],
    aliases: ['physician associate'],
    freqRank: 910
  },
  {
    term: 'Phlebotomist',
    es: 'Flebotomista (técnico de extracción de sangre)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'flih-BOT-uh-mist',
    ipa: '/flɪˈbɒtəmɪst/',
    def: 'Trained clinical technician who draws blood samples from a vein for laboratory testing.',
    aliases: ['blood draw', 'venipuncture', 'lab tech'],
    freqRank: 905
  },
  {
    term: 'Informed Consent',
    es: 'Consentimiento informado',
    type: 'clinical_admin',
    domains: ['medical', 'court'],
    respelling: 'in-FORMD kun-SENT',
    ipa: '/ɪnˈfɔːrmd kənˈsɛnt/',
    def: 'Process and signed form confirming a patient understands the purpose, benefits, risks, and alternatives of a medical procedure or surgery before agreeing.',
    aliases: ['consent form', 'surgical consent', 'consent to treat'],
    exampleEn: 'Before signing the informed consent form, do you have any questions about the risks of the procedure?',
    exampleEs: 'Antes de firmar el formulario de consentimiento informado, ¿tiene alguna pregunta sobre los riesgos del procedimiento?',
    freqRank: 925
  },
  {
    term: 'Release of Information',
    es: 'Autorización de divulgación de información médica (ROI)',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance'],
    respelling: 'rih-LEES uv in-fer-MAY-shun',
    ipa: '/rɪˈliːs əv ˌɪnfərˈmeɪʃən/',
    def: 'Signed HIPAA authorization allowing a clinic or hospital to share medical records with another doctor, insurer, family member, or attorney.',
    abbrevs: ['ROI'],
    aliases: ['medical records release', 'HIPAA release', 'medical records'],
    freqRank: 915
  },
  {
    term: 'Advance Directive',
    es: 'Directiva anticipada (voluntad anticipada de atención médica)',
    type: 'clinical_admin',
    domains: ['medical', 'court'],
    respelling: 'ad-VANS dih-REK-tiv',
    ipa: '/ədˈvæns dɪˈrɛktɪv/',
    def: 'Legal document stating a patient end-of-life medical wishes (living will) and naming a trusted healthcare proxy / medical power of attorney if unable to speak for themselves.',
    aliases: ['living will', 'healthcare proxy', 'health care agent', 'next of kin', 'POLST'],
    freqRank: 915
  },
  {
    term: 'Hospice Care',
    es: 'Cuidados paliativos terminales (hospicio / cuidados al final de la vida)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'HOS-pis kair',
    ipa: '/ˈhɒspɪs kɛər/',
    def: 'Compassionate comfort-focused care for patients with a terminal illness focused on pain relief and quality of life rather than curative treatment (related: palliative care).',
    aliases: ['palliative care', 'comfort care', 'end-of-life care'],
    note: 'Avoid translating "hospice" simply as "asilo" or "orfanato" — explain "cuidados de hospicio / cuidados paliativos al final de la vida".',
    freqRank: 915
  },

  // === Pharmacy, Prescriptions, Prep & Everyday Clinical Terms ===
  {
    term: 'Prescription Refill',
    es: 'Resurtido de receta (renovación de medicamento)',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance'],
    respelling: 'prih-SKRIP-shun REE-fil',
    ipa: '/prɪˈskrɪpʃən ˈriːfɪl/',
    def: 'Dispensing an additional authorized supply of a prescribed medication at the pharmacy without needing a new doctor visit.',
    aliases: ['refill', 'prescription', 'pharmacy', 'auto-refill', 'zero refills remaining'],
    exampleEn: 'You have no refills remaining; the pharmacy will fax your doctor for refill authorization.',
    exampleEs: 'No le quedan resurtidos disponibles; la farmacia enviará una solicitud a su médico para autorizar la renovación.',
    freqRank: 925
  },
  {
    term: 'Generic Medication',
    es: 'Medicamento genérico',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance'],
    respelling: 'juh-NAIR-ik med-ih-KAY-shun',
    ipa: '/dʒəˈnɛrɪk ˌmɛdɪˈkeɪʃən/',
    def: 'FDA-approved lower-cost medication containing the exact same active ingredient, strength, and clinical effect as a brand-name drug.',
    aliases: ['generic drug', 'brand-name medication', 'dosage', 'side effect', 'drug interaction'],
    freqRank: 915
  },
  {
    term: 'Fasting',
    es: 'Ayuno (en ayunas — sin comer ni beber)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'FAS-ting',
    ipa: '/ˈfæstɪŋ/',
    def: 'Abstaining from food and drinks (other than small sips of plain water if allowed) for 8–12 hours before blood tests (lipid panel, glucose) or anesthesia.',
    aliases: ['fasting blood test', 'nothing after midnight', 'fasting labs'],
    exampleEn: 'Do not eat or drink anything except plain water for 8 hours before your fasting blood work.',
    exampleEs: 'No coma ni beba nada excepto agua simple durante 8 horas antes de sus análisis de sangre en ayunas.',
    freqRank: 920
  },
  {
    term: 'Contrast Dye',
    es: 'Medio de contraste (tinte de contraste para estudios de imagen)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'KON-trast dy',
    ipa: '/ˈkɒntræst daɪ/',
    def: 'Special IV or oral liquid substance (iodine or gadolinium) used during CT or MRI scans to make blood vessels and organs show up clearly; staff screen for allergies and kidney function.',
    aliases: ['IV contrast', 'oral contrast', 'with and without contrast'],
    freqRank: 915
  },
  {
    term: 'Sedation',
    es: 'Sedación',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'sih-DAY-shun',
    ipa: '/sɪˈdeɪʃən/',
    def: 'Calming medication given before procedures (such as colonoscopy or dental surgery) to relax the patient or make them sleep; requires an adult escort to drive home.',
    aliases: ['conscious sedation', 'moderate sedation', 'general anesthesia', 'local anesthesia', 'numbing medicine'],
    freqRank: 915
  },
  {
    term: 'Specimen',
    es: 'Muestra de laboratorio (muestra biológica)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'SPES-ih-mun',
    ipa: '/ˈspɛsɪmən/',
    def: 'Sample of urine, blood, stool, sputum, or tissue swab collected for diagnostic laboratory testing.',
    aliases: ['urine sample', 'stool sample', 'throat swab', 'nasal swab', 'clean catch urine'],
    freqRank: 910
  },
  {
    term: 'Sutures',
    es: 'Puntos de sutura (puntadas)',
    type: 'clinical_admin',
    domains: ['medical', 'emergency'],
    respelling: 'SOO-cherz',
    ipa: '/ˈsuːtʃərz/',
    def: 'Medical stitches used to close a laceration or surgical incision (dissolvable or requiring removal in 7–14 days).',
    aliases: ['stitches', 'staples', 'wound closure', 'dressing change', 'wound care'],
    freqRank: 915
  },
  {
    term: 'Sliding Fee Scale',
    es: 'Escala de tarifas ajustables según ingresos',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance', 'welfare'],
    respelling: 'SLY-ding fee skayl',
    ipa: '/ˈslaɪdɪŋ fiː skeɪl/',
    def: 'Income-based clinic discount program lowering visit and lab fees for uninsured or low-income patients based on household size and pay stubs.',
    aliases: ['sliding scale', 'charity care', 'financial assistance', 'self-pay', 'financial counseling'],
    freqRank: 915
  },
  {
    term: 'Itemized Bill',
    es: 'Factura detallada (desglosada por concepto)',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance', 'utilities'],
    respelling: 'EYE-tuh-myzd bil',
    ipa: '/ˈaɪtəmaɪzd bɪl/',
    def: 'Detailed hospital or clinic statement listing every individual service, medication, lab test, and billing code (CPT) rather than a single lump sum.',
    aliases: ['itemized statement', 'medical bill', 'superbill', 'billing statement'],
    freqRank: 910
  },
  {
    term: 'Whiplash',
    es: 'Latigazo cervical (esguince cervical por choque)',
    type: 'condition',
    domains: ['medical', 'auto_insurance', 'emergency'],
    respelling: 'WIP-lash',
    ipa: '/ˈwɪplæʃ/',
    def: 'Neck strain or sprain caused by rapid back-and-forth whipping motion of the head, most commonly following a rear-end auto collision.',
    aliases: ['whiplash injury', 'cervical strain', 'neck strain'],
    freqRank: 915
  },
  {
    term: 'Chaperone',
    es: 'Acompañante médico (testigo clínico durante el examen)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'SHAP-uh-rohn',
    ipa: '/ˈʃæpəroʊn/',
    def: 'Trained clinic staff member present in the exam room during sensitive physical examinations (such as pelvic or breast exams) for patient comfort and safety.',
    aliases: ['medical chaperone'],
    freqRank: 895
  },
  {
    term: 'Labor and Delivery',
    es: 'Sala de partos (trabajo de parto y alumbramiento)',
    type: 'clinical_admin',
    domains: ['medical', 'emergency'],
    respelling: 'LAY-ber and dih-LIV-uh-ree',
    ipa: '/ˈleɪbər ænd dɪˈlɪvəri/',
    def: 'Hospital maternity unit caring for pregnant patients during contractions, childbirth, cesarean delivery, and immediate postpartum recovery.',
    abbrevs: ['L&D'],
    aliases: ['maternity ward', 'birthing center', 'postpartum unit'],
    freqRank: 910
  },
  {
    term: 'Controlled Substance',
    es: 'Sustancia controlada (medicamento regulado)',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance', 'court'],
    respelling: 'kun-TROHLD SUB-stuns',
    ipa: '/kənˈtroʊld ˈsʌbstəns/',
    def: 'Prescription drug regulated by the DEA (such as opioids, benzodiazepines, or ADHD stimulants) requiring strict ID checks, limited refills, and monitoring.',
    aliases: ['narcotic', 'schedule II drug', 'pain contract'],
    freqRank: 910
  },
  {
    term: 'Isolation Precautions',
    es: 'Precauciones de aislamiento (cuarentena hospitalaria)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'eye-suh-LAY-shun prih-KAW-shunz',
    ipa: '/ˌaɪsəˈleɪʃən prɪˈkɔːʃənz/',
    def: 'Hospital infection-control rules (contact, droplet, or airborne precautions) requiring gowns, gloves, masks, or negative-pressure rooms to prevent spreading contagious illness.',
    aliases: ['quarantine', 'contact precautions', 'droplet precautions', 'airborne precautions', 'PPE'],
    freqRank: 900
  }
];
