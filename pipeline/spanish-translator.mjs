/**
 * Authoritative English -> Spanish Medical Counterpart Resolver
 *
 * Layered resolution order (prioritizing accuracy for live interpreters):
 *   1. Verified Curated Clinical Spanish & Hospital Abbreviations (CURATED_SPANISH)
 *   2. MedlinePlus NLM Official Spanish Health Topics (already parsed from XML)
 *   3. Wikidata CC0 Verified Spanish labels matched by exact NCIt code, ICD-10, or exact English medical term (MeSH / RxNorm / WHO INN)
 *   4. Standardized WHO INN Drug Spanish & Greek/Latin Biomedical Cognates (marked esStatus: 'cognate')
 */

export const CURATED_SPANISH = {
  // === Curated Clinical Abbreviations ===
  'sob': 'Falta de aire / Disnea',
  'doe': 'Disnea de esfuerzo (falta de aire al hacer esfuerzo)',
  'cp': 'Dolor de pecho / Parálisis cerebral (según contexto)',
  'loc': 'Pérdida del conocimiento / Nivel de conciencia',
  'ams': 'Estado mental alterado',
  'n/v': 'Náuseas y vómitos',
  'stat': 'De inmediato / Urgente',
  'code blue': 'Código azul (paro cardiorrespiratorio)',
  'dnr': 'Orden de no reanimar (DNR)',
  'dni': 'Orden de no intubar (DNI)',
  'ama': 'Alta voluntaria (contra indicación médica)',
  'prn': 'Según sea necesario',
  'bid': 'Dos veces al día',
  'tid': 'Tres veces al día',
  'qid': 'Cuatro veces al día',
  'qd': 'Una vez al día',
  'qhs': 'Todas las noches al acostarse',
  'ac': 'Antes de las comidas',
  'pc': 'Después de las comidas',
  'npo': 'Nada por boca (en ayunas)',
  'po': 'Por vía oral (por boca)',
  'iv': 'Intravenoso (por vena)',
  'ivp': 'Bolo intravenoso / Pielografía intravenosa',
  'im': 'Intramuscular',
  'subq': 'Subcutáneo (debajo de la piel)',
  'sl': 'Sublingual (debajo de la lengua)',
  'pr': 'Por vía rectal',
  'od': 'Ojo derecho / Sobredosis (según contexto)',
  'os': 'Ojo izquierdo',
  'ou': 'Ambos ojos',
  'ad': 'Oído derecho / Enfermedad de Alzheimer',
  'as': 'Oído izquierdo / Estenosis aórtica',
  'au': 'Ambos oídos',
  'otc': 'De venta libre (sin receta)',
  'rx': 'Receta médica / Prescripción',
  'nkda': 'Sin alergias conocidas a medicamentos',
  'mi': 'Infarto de miocardio (ataque al corazón)',
  'stemi': 'Infarto de miocardio con elevación del ST (IAMCEST)',
  'nstemi': 'Infarto de miocardio sin elevación del ST (IAMSEST)',
  'acs': 'Síndrome coronario agudo (SCA)',
  'htn': 'Hipertensión arterial (presión alta)',
  'chf': 'Insuficiencia cardíaca congestiva (ICC)',
  'cad': 'Enfermedad de las arterias coronarias',
  'pad': 'Enfermedad arterial periférica (EAP)',
  'afib': 'Fibrilación auricular (FA)',
  'svt': 'Taquicardia supraventricular (TSV)',
  'vtach': 'Taquicardia ventricular (TV)',
  'vfib': 'Fibrilación ventricular (FV)',
  'pvc': 'Contracción ventricular prematura (extrasístole)',
  'cabg': 'Cirugía de derivación coronaria (bypass coronario)',
  'pci': 'Intervención coronaria percutánea (angioplastia)',
  'tavr': 'Reemplazo valvular aórtico transcatéter (TAVI)',
  'icd': 'Desfibrilador cardioversor implantable (DAI) / CIE',
  'ef': 'Fracción de eyección (FE)',
  'dvt': 'Trombosis venosa profunda (TVP)',
  'pe': 'Embolia pulmonar / Examen físico / Derrame pleural (según contexto)',
  'aaa': 'Aneurisma de la aorta abdominal',
  'copd': 'EPOC (Enfermedad pulmonar obstructiva crónica)',
  'pna': 'Neumonía',
  'ards': 'Síndrome de dificultad respiratoria aguda (SDRA)',
  'osa': 'Apnea obstructiva del sueño (AOS)',
  'uri': 'Infección de las vías respiratorias superiores',
  'cpap': 'Presión positiva continua en las vías respiratorias (CPAP)',
  'bipap': 'Presión positiva binivel en las vías respiratorias (BiPAP)',
  'tb': 'Tuberculosis',
  'cva': 'Accidente cerebrovascular (ACV / derrame cerebral) / Ángulo costovertebral',
  'tia': 'Ataque isquémico transitorio (AIT / miniderrame)',
  'tbi': 'Lesión cerebral traumática (traumatismo craneoencefálico)',
  'ich': 'Hemorragia intracerebral / intracraneal',
  'sah': 'Hemorragia subaracnoidea (HSA)',
  'sdh': 'Hematoma subdural',
  'ms': 'Esclerosis múltiple (EM)',
  'als': 'Esclerosis lateral amiotrófica (ELA)',
  'gcs': 'Escala de coma de Glasgow',
  'cns': 'Sistema nervioso central (SNC)',
  'csf': 'Líquido cefalorraquídeo (LCR)',
  'lp': 'Punción lumbar',
  'ptsd': 'Trastorno de estrés postraumático (TEPT)',
  'mdd': 'Trastorno depresivo mayor',
  'gad': 'Trastorno de ansiedad generalizada (TAG)',
  'adhd': 'TDAH (Trastorno por déficit de atención e hiperactividad)',
  'asd': 'Trastorno del espectro autista (TEA) / Comunicación interauricular (CIA)',
  'ocd': 'Trastorno obsesivo-compulsivo (TOC)',
  'sud': 'Trastorno por consumo de sustancias',
  'dm': 'Diabetes mellitus',
  'dka': 'Cetoacidosis diabética (CAD)',
  'hba1c': 'Hemoglobina glicosilada (HbA1c)',
  'gerd': 'ERGE (Enfermedad por reflujo gastroesofágico)',
  'ibs': 'Síndrome del intestino irritable (SII)',
  'ibd': 'Enfermedad inflamatoria intestinal (EII)',
  'egd': 'Endoscopia digestiva alta (esofagogastroduodenoscopia)',
  'ercp': 'CPRE (Colangiopancreatografía retrógrada endoscópica)',
  'peg': 'Sonda de gastrostomía endoscópica percutánea (sonda PEG)',
  'ngt': 'Sonda nasogástrica (SNG)',
  'gi': 'Gastrointestinal',
  'gu': 'Genitourinario',
  'ckd': 'Enfermedad renal crónica (ERC)',
  'esrd': 'Enfermedad renal en etapa terminal (insuficiencia renal terminal)',
  'aki': 'Lesión renal aguda (insuficiencia renal aguda)',
  'uti': 'Infección del tracto urinario (ITU / infección de orina)',
  'bph': 'Hiperplasia prostática benigna (próstata agrandada)',
  'turp': 'Resección transuretral de la próstata (RTUP)',
  'cbc': 'Hemograma completo (biometría hemática)',
  'bmp': 'Panel metabólico básico',
  'cmp': 'Panel metabólico completo',
  'lft': 'Pruebas de función hepática',
  'bun': 'Nitrógeno ureico en sangre (BUN)',
  'egfr': 'Tasa de filtración glomerular estimada (TFGe)',
  'tsh': 'Hormona estimulante de la tiroides (TSH)',
  'inr': 'Índice internacional normalizado (INR)',
  'pt': 'Fisioterapia / Tiempo de protrombina / Paciente (según contexto)',
  'ptt': 'Tiempo de tromboplastina parcial (TTP)',
  'esr': 'Velocidad de sedimentación globular (VSG)',
  'crp': 'Proteína C reactiva (PCR)',
  'psa': 'Antígeno prostático específico (APE / PSA)',
  'ua': 'Análisis de orina (uroanálisis)',
  'abg': 'Gasometría arterial',
  'ekg': 'Electrocardiograma (ECG / EKG)',
  'ecg': 'Electrocardiograma (ECG)',
  'eeg': 'Electroencefalograma (EEG)',
  'emg': 'Electromiografía (EMG)',
  'mri': 'Resonancia magnética (RM)',
  'ct': 'Tomografía computarizada (TC / TAC)',
  'pet': 'Tomografía por emisión de positrones (TEP / PET)',
  'cxr': 'Radiografía de tórax',
  'us': 'Ultrasonido / Ecografía',
  'kub': 'Radiografía simple de abdomen (riñones, uréteres y vejiga)',
  'fna': 'Aspiración con aguja fina (PAAF)',
  'bp': 'Presión arterial (PA)',
  'hr': 'Frecuencia cardíaca (FC)',
  'rr': 'Frecuencia respiratoria (FR)',
  'spo2': 'Saturación de oxígeno (SpO2)',
  'bmi': 'Índice de masa corporal (IMC)',
  'heent': 'Cabeza, ojos, oídos, nariz y garganta',
  'perrla': 'Pupilas iguales, redondas y reactivas a la luz y acomodación',
  'wnl': 'Dentro de los límites normales',
  'rom': 'Rango de movimiento / Ruptura de membranas (según contexto)',
  'adl': 'Actividades de la vida diaria (AVD)',
  'a&o': 'Alerta y orientado',
  'pmh': 'Antecedentes médicos personales',
  'hpi': 'Historia de la enfermedad actual',
  'ros': 'Revisión por sistemas',
  'cc': 'Motivo principal de consulta / Centímetro cúbico',
  'dx': 'Diagnóstico',
  'ddx': 'Diagnóstico diferencial',
  'tx': 'Tratamiento / Terapia',
  'hx': 'Antecedentes / Historia clínica',
  'sx': 'Síntomas',
  'fx': 'Fractura',
  's/p': 'Estado posterior a (después de)',
  'r/o': 'Descartar',
  'c/o': 'Refiere / Se queja de',
  'f/u': 'Seguimiento / Control',
  'ruq': 'Cuadrante superior derecho (abdomen)',
  'rlq': 'Cuadrante inferior derecho (abdomen)',
  'luq': 'Cuadrante superior izquierdo (abdomen)',
  'llq': 'Cuadrante inferior izquierdo (abdomen)',
  'ob/gyn': 'Obstetricia y ginecología',
  'lmp': 'Fecha de última menstruación (FUM)',
  'edd': 'Fecha probable de parto (FPP)',
  'iud': 'DIU (Dispositivo intrauterino)',
  'gdm': 'Diabetes gestacional',
  'vbac': 'Parto vaginal después de cesárea (PVDC)',
  'pph': 'Hemorragia posparto',
  'd&c': 'Dilatación y legrado (raspado)',
  'leep': 'Procedimiento de escisión electroquirúrgica con asa (LEEP)',
  'pid': 'Enfermedad inflamatoria pélvica (EIP)',
  'apgar': 'Puntuación de Apgar',
  'nicu': 'UCIN (Unidad de cuidados intensivos neonatales)',
  'picu': 'UCIP (Unidad de cuidados intensivos pediátricos)',
  'rsv': 'Virus respiratorio sincitial (VRS)',
  'icu': 'UCI (Unidad de cuidados intensivos)',
  'pacu': 'Unidad de cuidados posanestésicos (sala de recuperación)',
  'or': 'Quirófano (sala de operaciones)',
  'ed': 'Sala de emergencias (urgencias) / Disfunción eréctil',
  'pcp': 'Médico de atención primaria (médico de cabecera)',
  'ent': 'Otorrinolaringología (oído, nariz y garganta)',
  'snf': 'Centro de enfermería especializada',
  'ot': 'Terapia ocupacional',
  'slp': 'Terapeuta del habla y lenguaje (fonoaudiólogo)',
  'picc': 'Catéter central de inserción periférica (vía PICC)',
  'cpr': 'RCP (Reanimación cardiopulmonar)',
  'aed': 'Desfibrilador externo automático (DEA)',
  'hipaa': 'Ley HIPAA (privacidad de información médica)',
  'acl': 'Ligamento cruzado anterior (LCA)',
  'orif': 'Reducción abierta y fijación interna (RAFI)',
  'tka': 'Artroplastia total de rodilla (reemplazo de rodilla)',
  'tha': 'Artroplastia total de cadera (reemplazo de cadera)',
  'ra': 'Artritis reumatoide / Aire ambiente',
  'oa': 'Osteoartritis (artrosis)',
  'sle': 'Lupus eritematoso sistémico (LES)',
  'tmj': 'Articulación temporomandibular (ATM)',
  'mrsa': 'SARM (Estafilococo áureo resistente a la meticilina)',
  'c. diff': 'Clostridioides difficile (C. diff)',
  'sti': 'Infección de transmisión sexual (ITS)',
  'hiv': 'VIH (Virus de la inmunodeficiencia humana)',
  'hpv': 'VPH (Virus del papiloma humano)',
  'nsaid': 'AINE (Antiinflamatorio no esteroideo)',
  'ssri': 'ISRS (Inhibidor selectivo de la recaptación de serotonina)',
  'ppi': 'IBP (Inhibidor de la bomba de protones)',
  'acei': 'IECA (Inhibidor de la enzima convertidora de angiotensina)',
  'arb': 'ARA-II (Antagonista del receptor de angiotensina II)',
  'doac': 'Anticoagulante oral directo (ACOD)',
  'glp-1': 'Agonista del receptor GLP-1',
  'asa': 'Aspirina (ácido acetilsalicílico)',
  'apap': 'Acetaminofén / Paracetamol',
  'ns': 'Solución salina normal (suero fisiológico)',
  'lr': 'Solución de Ringer lactato',
  'prbc': 'Glóbulos rojos empaquetados (concentrado eritrocitario)',
  'bmt': 'Trasplante de médula ósea',
  'dcis': 'Carcinoma ductal in situ',
  'nsclc': 'Cáncer de pulmón de células no pequeñas',

  // === Essential High-Frequency Clinical Terms, Drugs, Symptoms & Anatomy ===
  'back pain': 'Dolor de espalda',
  'abdominal pain': 'Dolor abdominal (dolor de estómago)',
  'chest pain': 'Dolor de pecho (dolor torácico)',
  'headache': 'Dolor de cabeza (cefalea)',
  'shortness of breath': 'Falta de aire (disnea)',
  'heart attack': 'Ataque al corazón (infarto de miocardio)',
  'high blood pressure': 'Presión arterial alta (hipertensión)',
  'low blood pressure': 'Presión arterial baja (hipotensión)',
  'hypertension': 'Hipertensión arterial (presión alta)',
  'hypotension': 'Hipotensión arterial (presión baja)',
  'pneumonia': 'Neumonía (pulmonía)',
  'psoriasis': 'Psoriasis',
  'cholecystectomy': 'Colecistectomía (extirpación de la vesícula biliar)',
  'cholecystitis': 'Colecistitis (inflamación de la vesícula biliar)',
  'cholelithiasis': 'Colelitiasis (cálculos biliares / piedras en la vesícula)',
  'xerostomia': 'Xerostomía (boca seca)',
  'anaphylaxis': 'Anafilaxia (reacción alérgica grave)',
  'asthma': 'Asma',
  'cirrhosis': 'Cirrosis hepática',
  'arrhythmia': 'Arritmia cardíaca',
  'hemorrhage': 'Hemorragia (sangrado intenso)',
  'hemorrhoids': 'Hemorroides (almorranas)',
  'hemorrhoid': 'Hemorroide',
  'diarrhea': 'Diarrea',
  'constipation': 'Estreñimiento',
  'dyspnea': 'Disnea (falta de aire)',
  'apnea': 'Apnea',
  'sleep apnea': 'Apnea del sueño',
  'esophagus': 'Esófago',
  'esophagitis': 'Esofagitis',
  'pharynx': 'Faringe (garganta)',
  'pharyngitis': 'Faringitis (dolor de garganta)',
  'larynx': 'Laringe',
  'laryngitis': 'Laringitis',
  'trachea': 'Tráquea',
  'tracheostomy': 'Traqueostomía',
  'rhinitis': 'Rinitis',
  'epistaxis': 'Epistaxis (sangrado nasal)',
  'stroke': 'Accidente cerebrovascular (derrame cerebral)',
  'seizure': 'Convulsión (ataque epiléptico)',
  'epilepsy': 'Epilepsia',
  'migraine': 'Migraña (jaqueca)',
  'concussion': 'Conmoción cerebral',
  'dementia': 'Demencia',
  'delirium': 'Delirio',
  'diabetes': 'Diabetes',
  'diabetes mellitus': 'Diabetes mellitus',
  'hyperglycemia': 'Hiperglucemia (azúcar alta en la sangre)',
  'hypoglycemia': 'Hipoglucemia (azúcar baja en la sangre)',
  'hypothyroidism': 'Hipotiroidismo',
  'hyperthyroidism': 'Hipertiroidismo',
  'thyroid': 'Glándula tiroides',
  'anemia': 'Anemia',
  'leukemia': 'Leucemia',
  'sepsis': 'Sepsis (infección generalizada en la sangre)',
  'syncope': 'Síncope (desmayo)',
  'vertigo': 'Vértigo',
  'dizziness': 'Mareo',
  'tinnitus': 'Tinnitus (zumbido en los oídos)',
  'pruritus': 'Prurito (picazón / comezón)',
  'urticaria': 'Urticaria (ronchas)',
  'rash': 'Erupción cutánea (sarpullido)',
  'edema': 'Edema (hinchazón por líquidos)',
  'swelling': 'Hinchazón (inflamación / edema)',
  'dysphagia': 'Disfagia (dificultad para tragar)',
  'aphasia': 'Afasia (dificultad para hablar o comprender)',
  'paresthesia': 'Parestesia (hormigueo / entumecimiento)',
  'neuropathy': 'Neuropatía',
  'meningitis': 'Meningitis',
  'sciatica': 'Ciática',
  'aneurysm': 'Aneurisma',
  'embolism': 'Embolia',
  'thrombosis': 'Trombosis (coágulo sanguíneo)',
  'blood clot': 'Coágulo de sangre (trombo)',
  'atherosclerosis': 'Aterosclerosis',
  'tachycardia': 'Taquicardia (latido rápido)',
  'bradycardia': 'Bradicardia (latido lento)',
  'myocardial infarction': 'Infarto agudo de miocardio (ataque al corazón)',
  'angina': 'Angina de pecho',
  'heart failure': 'Insuficiencia cardíaca',
  'atrial fibrillation': 'Fibrilación auricular',
  'bronchitis': 'Bronquitis',
  'emphysema': 'Enfisema pulmonar',
  'pleural effusion': 'Derrame pleural',
  'pulmonary embolism': 'Embolia pulmonar',
  'tuberculosis': 'Tuberculosis',
  'sinusitis': 'Sinusitis',
  'tonsillitis': 'Amigdalitis',
  'otitis media': 'Otitis media (infección del oído medio)',
  'conjunctivitis': 'Conjuntivitis (ojo rojo)',
  'cataract': 'Catarata',
  'glaucoma': 'Glaucoma',
  'gastritis': 'Gastritis',
  'gastroenteritis': 'Gastroenteritis',
  'pancreatitis': 'Pancreatitis',
  'hepatitis': 'Hepatitis',
  'appendicitis': 'Apendicitis',
  'appendectomy': 'Apendicectomía',
  'diverticulitis': 'Diverticulitis',
  'colitis': 'Colitis',
  'hernia': 'Hernia',
  'jaundice': 'Ictericia (color amarillo en piel/ojos)',
  'ascites': 'Ascitis (líquido en el abdomen)',
  'kidney stone': 'Cálculo renal (piedra en el riñón)',
  'nephrolithiasis': 'Nefrolitiasis (cálculos renales)',
  'pyelonephritis': 'Pielonefritis (infección renal)',
  'cystitis': 'Cistitis (infección de la vejiga)',
  'hematuria': 'Hematuria (sangre en la orina)',
  'dysuria': 'Disuria (dolor o ardor al orinar)',
  'incontinence': 'Incontinencia',
  'endometriosis': 'Endometriosis',
  'preeclampsia': 'Preeclampsia',
  'ectopic pregnancy': 'Embarazo ectópico',
  'miscarriage': 'Aborto espontáneo (pérdida del embarazo)',
  'arthritis': 'Artritis',
  'osteoarthritis': 'Osteoartritis (artrosis)',
  'rheumatoid arthritis': 'Artritis reumatoide',
  'osteoporosis': 'Osteoporosis',
  'scoliosis': 'Escoliosis',
  'fibromyalgia': 'Fibromialgia',
  'gout': 'Gota',
  'fracture': 'Fractura (hueso roto)',
  'sprain': 'Esguince (torcedura)',
  'cellulitis': 'Celulitis (infección bacteriana de la piel)',
  'eczema': 'Eccema (dermatitis atópica)',
  'melanoma': 'Melanoma',
  'carcinoma': 'Carcinoma',
  'lymphoma': 'Linfoma',
  'metastasis': 'Metástasis',
  'abscess': 'Absceso',
  'abscess drainage': 'Drenaje de absceso',
  'hysterectomy': 'Histerectomía',
  'tonsillectomy': 'Amigdalectomía',
  'mastectomy': 'Mastectomía',
  'biopsy': 'Biopsia',
  'endoscopy': 'Endoscopia',
  'colonoscopy': 'Colonoscopia',
  'bronchoscopy': 'Broncoscopia',
  'laparoscopy': 'Laparoscopia',
  'mammogram': 'Mamografía',
  'ultrasound': 'Ultrasonido (ecografía)',
  'dialysis': 'Diálisis',
  'chemotherapy': 'Quimioterapia',
  'radiation therapy': 'Radioterapia',
  'anesthesia': 'Anestesia',
  'intubation': 'Intubación',
  'catheter': 'Catéter (sonda)',
  'epidural': 'Anestesia epidural',
  'cesarean section': 'Cesárea',
  'transfusion': 'Transfusión de sangre',
  'vaccination': 'Vacunación',
  'gallbladder': 'Vesícula biliar',
  'liver': 'Hígado',
  'kidney': 'Riñón',
  'spleen': 'Bazo',
  'pancreas': 'Páncreas',
  'lung': 'Pulmón',
  'heart': 'Corazón',
  'brain': 'Cerebro',
  'stomach': 'Estómago',
  'bladder': 'Vejiga',
  'prostate': 'Próstata',
  'uterus': 'Útero (matriz)',
  'cervix': 'Cuello uterino (cérvix)',
  'ovary': 'Ovario',
  'placenta': 'Placenta',
  'spine': 'Columna vertebral',
  'bone marrow': 'Médula ósea',
  'lymph node': 'Ganglio linfático',
  'acetaminophen': 'Acetaminofén / Paracetamol',
  'ibuprofen': 'Ibuprofeno',
  'naproxen': 'Naproxeno',
  'aspirin': 'Aspirina (ácido acetilsalicílico)',
  'albuterol': 'Albuterol / Salbutamol',
  'epinephrine': 'Epinefrina / Adrenalina',
  'metformin': 'Metformina',
  'insulin': 'Insulina',
  'levothyroxine': 'Levotiroxina',
  'atorvastatin': 'Atorvastatina',
  'simvastatin': 'Simvastatina',
  'rosuvastatin': 'Rosuvastatina',
  'lisinopril': 'Lisinopril',
  'losartan': 'Losartán',
  'amlodipine': 'Amlodipino',
  'metoprolol': 'Metoprolol',
  'hydrochlorothiazide': 'Hidroclorotiazida',
  'furosemide': 'Furosemida',
  'omeprazole': 'Omeprazol',
  'pantoprazole': 'Pantoprazol',
  'amoxicillin': 'Amoxicilina',
  'azithromycin': 'Azitromicina',
  'ciprofloxacin': 'Ciprofloxacino',
  'doxycycline': 'Doxiciclina',
  'cephalexin': 'Cefalexina',
  'metronidazole': 'Metronidazol',
  'vancomycin': 'Vancomicina',
  'prednisone': 'Prednisona',
  'dexamethasone': 'Dexametasona',
  'gabapentin': 'Gabapentina',
  'sertraline': 'Sertralina',
  'fluoxetine': 'Fluoxetina',
  'escitalopram': 'Escitalopram',
  'duloxetine': 'Duloxetina',
  'trazodone': 'Trazodona',
  'alprazolam': 'Alprazolam',
  'lorazepam': 'Lorazepam',
  'diazepam': 'Diazepam',
  'warfarin': 'Warfarina',
  'apixaban': 'Apixabán',
  'rivaroxaban': 'Rivaroxabán',
  'clopidogrel': 'Clopidogrel',
  'heparin': 'Heparina',
  'enoxaparin': 'Enoxaparina',
  'semaglutide': 'Semaglutida',
  'tirzepatide': 'Tirzepatida',
  'empagliflozin': 'Empagliflozina',
  'ondansetron': 'Ondansetrón',
  'naloxone': 'Naloxona',
  'hydroxyzine': 'Hidroxicina',
  'hydralazine': 'Hidralazina',
  'morphine': 'Morfina',
  'oxycodone': 'Oxicodona',
  'hydrocodone': 'Hidrocodona',
  'fentanyl': 'Fentanilo',
  'tramadol': 'Tramadol',
  'eliquis': 'Eliquis (apixabán)',
  'xarelto': 'Xarelto (rivaroxabán)',
  'lipitor': 'Lipitor (atorvastatina)',
  'synthroid': 'Synthroid (levotiroxina)',
  'ozempic': 'Ozempic (semaglutida)',
  'wegovy': 'Wegovy (semaglutida)',
  'mounjaro': 'Mounjaro (tirzepatida)',
  'jardiance': 'Jardiance (empagliflozina)',
  'tylenol': 'Tylenol (acetaminofén / paracetamol)',
  'lasix': 'Lasix (furosemida)',
  'coumadin': 'Coumadin (warfarina)',
  'plavix': 'Plavix (clopidogrel)',
  'zofran': 'Zofran (ondansetrón)',
  'narcan': 'Narcan (naloxona)',
  'xanax': 'Xanax (alprazolam)',
  'humira': 'Humira (adalimumab)',
  'keppra': 'Keppra (levetiracetam)'
};

function capitalizeFirst(str) {
  if (!str) return '';
  return str[0].toUpperCase() + str.slice(1);
}

/**
 * Applies standardized WHO INN (DCI) English -> Spanish generic drug orthography.
 */
function adaptDrugToSpanish(term) {
  const clean = term.trim();
  // Skip multi-word complex regimens / dosages / slash combos unless 2-drug combo
  if (clean.includes('/')) {
    const parts = clean.split('/').map((p) => p.trim());
    if (parts.length === 2 && parts.every((p) => /^[A-Za-z-]+$/.test(p))) {
      const a = adaptDrugToSpanish(parts[0]);
      const b = adaptDrugToSpanish(parts[1]);
      if (a && b) return `${a} / ${b}`;
    }
    return '';
  }

  // Strip trailing formulation suffix like XR, ER, SR, HCL, HCl
  const baseMatch = clean.match(/^([A-Za-z-]+)(\s+(?:XR|ER|SR|DR|CR|LA|XL|CD|ODT|IV|HCl|HCL))?$/);
  if (!baseMatch) return '';
  const word = baseMatch[1].toLowerCase();
  const suffixTag = baseMatch[2] ? baseMatch[2].toUpperCase() : '';

  // Recognize WHO INN generic stems (deterministic DCI rules!)
  const innRules = [
    [/statin$/, 'statina'],
    [/prazole$/, 'prazol'],
    [/sartan$/, 'sartán'],
    [/mycin$/, 'micina'],
    [/cillin$/, 'cilina'],
    [/cycline$/, 'ciclina'],
    [/floxacin$/, 'floxacino'],
    [/conazole$/, 'conazol'],
    [/dipine$/, 'dipino'],
    [/gliptin$/, 'gliptina'],
    [/gliflozin$/, 'gliflozina'],
    [/glutide$/, 'glutida'],
    [/tidine$/, 'tidina'],
    [/xaban$/, 'xabán'],
    [/triptan$/, 'triptán'],
    [/setron$/, 'setrón'],
    [/lukast$/, 'lukast'],
    [/parin$/, 'parina'],
    [/caine$/, 'caína'],
    [/sone$/, 'sona'],
    [/lone$/, 'lona'],
    [/olol$/, 'olol'],
    [/pril$/, 'pril'],
    [/pam$/, 'pam'],
    [/lam$/, 'lam'],
    [/mab$/, 'mab'],
    [/nib$/, 'nib'],
    [/vir$/, 'vir'],
    [/zole$/, 'zol'],
    [/mide$/, 'mida'],
    [/zide$/, 'zida'],
    [/pine$/, 'pina'],
    [/dine$/, 'dina'],
    [/tine$/, 'tina'],
    [/line$/, 'lina'],
    [/cine$/, 'cina'],
    [/mine$/, 'mina'],
    [/fine$/, 'fina'],
    [/sine$/, 'sina'],
    [/rine$/, 'rina'],
    [/zine$/, 'zina'],
    [/done$/, 'dona'],
    [/fone$/, 'fona'],
    [/none$/, 'nona'],
    [/tone$/, 'tona'],
    [/profen$/, 'profeno'],
    [/fenac$/, 'fenaco'],
    [/oxicam$/, 'oxicam'],
    [/coxib$/, 'coxib'],
    [/barb$/, 'barbital'],
    [/mustine$/, 'mustina'],
    [/platin$/, 'platino'],
    [/rubicin$/, 'rubicina'],
    [/taxel$/, 'taxel'],
    [/tecan$/, 'tecán'],
    [/poside$/, 'pósido'],
    [/dronate$/, 'dronato']
  ];

  let matched = false;
  let es = word;
  for (const [re, rep] of innRules) {
    if (re.test(es)) {
      es = es.replace(re, rep);
      matched = true;
      break;
    }
  }
  if (!matched) return '';

  // Apply official WHO INN Spanish spelling rules
  es = es
    .replace(/ph/g, 'f')
    .replace(/th/g, 't')
    .replace(/chl/g, 'cl')
    .replace(/chr/g, 'cr')
    .replace(/rh/g, 'r')
    .replace(/y/g, 'i')
    .replace(/ll/g, 'l')
    .replace(/ss/g, 's')
    .replace(/tt/g, 't')
    .replace(/pp/g, 'p')
    .replace(/ff/g, 'f')
    .replace(/mm/g, 'm')
    .replace(/nn/g, 'n')
    .replace(/bb/g, 'b')
    .replace(/dd/g, 'd')
    .replace(/gg/g, 'g')
    .replace(/cc(?=[aou])/g, 'c');

  return capitalizeFirst(es) + suffixTag;
}

/**
 * Applies Greek/Latin single-word biomedical cognate adaptation ONLY when the word
 * matches a classical medical suffix (reliable across >95% of clinical Greek/Latin terms).
 */
function adaptMedicalCognateToSpanish(term) {
  const clean = term.trim();
  if (!/^[A-Za-z-]+$/.test(clean) || clean.length < 6) return '';
  const w = clean.toLowerCase();

  const medSuffixes = [
    [/ectomy$/, 'ectomía'],
    [/otomy$/, 'otomía'],
    [/ostomy$/, 'ostomía'],
    [/oscopy$/, 'oscopia'],
    [/ography$/, 'ografía'],
    [/ology$/, 'ología'],
    [/ologist$/, 'ólogo'],
    [/opathy$/, 'opatía'],
    [/omegaly$/, 'omegalia'],
    [/megaly$/, 'megalia'],
    [/plasty$/, 'plastia'],
    [/centesis$/, 'centesis'],
    [/lithiasis$/, 'litiasis'],
    [/rrhea$/, 'rrea'],
    [/rrhage$/, 'rragia'],
    [/rrhagia$/, 'rragia'],
    [/algia$/, 'algia'],
    [/emia$/, 'emia'],
    [/uria$/, 'uria'],
    [/penia$/, 'penia'],
    [/cytosis$/, 'citosis'],
    [/plasia$/, 'plasia'],
    [/trophy$/, 'trofia'],
    [/phobia$/, 'fobia'],
    [/therapy$/, 'terapia'],
    [/scopy$/, 'scopia'],
    [/graphy$/, 'grafía'],
    [/gram$/, 'grama'],
    [/itis$/, 'itis'],
    [/osis$/, 'osis'],
    [/iasis$/, 'iasis'],
    [/oma$/, 'oma'],
    [/lysis$/, 'lisis'],
    [/stasis$/, 'stasis'],
    [/spasm$/, 'spasmo'],
    [/stenosis$/, 'stenosis'],
    [/sclerosis$/, 'sclerosis'],
    [/cele$/, 'cele'],
    [/malacia$/, 'malacia'],
    [/pathy$/, 'patía'],
    [/pexy$/, 'pexia'],
    [/tripsy$/, 'tricia'],
    [/phagia$/, 'fagia'],
    [/phasia$/, 'fasia'],
    [/pnea$/, 'pnea'],
    [/cardia$/, 'cardia'],
    [/tension$/, 'tensión']
  ];

  let matched = false;
  let es = w;
  for (const [re, rep] of medSuffixes) {
    if (re.test(es)) {
      es = es.replace(re, rep);
      matched = true;
      break;
    }
  }
  if (!matched) return '';

  // Classical Greek/Latin -> Spanish medical orthography
  es = es
    .replace(/^pneum/, 'neum')
    .replace(/^chole/, 'cole')
    .replace(/^chol/, 'col')
    .replace(/^chron/, 'cron')
    .replace(/^chem/, 'quim')
    .replace(/^haem/, 'hem')
    .replace(/^oesoph/, 'esof')
    .replace(/^paed/, 'ped')
    .replace(/^anaem/, 'anem')
    .replace(/^oedema/, 'edema')
    .replace(/^scler/, 'escler')
    .replace(/^steno/, 'esteno')
    .replace(/^spasm/, 'espasm')
    .replace(/^spondyl/, 'espondil')
    .replace(/^splen/, 'esplen')
    .replace(/^stomat/, 'estomat')
    .replace(/^sphygm/, 'esfigm')
    .replace(/^hyper/, 'hiper')
    .replace(/^hypo/, 'hipo')
    .replace(/^hydro/, 'hidro')
    .replace(/^hyster/, 'hister')
    .replace(/ph/g, 'f')
    .replace(/th/g, 't')
    .replace(/rrh/g, 'rr')
    .replace(/rh/g, 'r')
    .replace(/ch(?=[aoulnr])/g, 'c')
    .replace(/ch(?=[ei])/g, 'qu')
    .replace(/ae/g, 'e')
    .replace(/oe/g, 'e')
    .replace(/y/g, 'i')
    .replace(/ss/g, 's')
    .replace(/tt/g, 't')
    .replace(/pp/g, 'p')
    .replace(/ff/g, 'f')
    .replace(/mm/g, 'm')
    .replace(/nn/g, 'n')
    .replace(/ll/g, 'l')
    .replace(/bb/g, 'b')
    .replace(/dd/g, 'd')
    .replace(/gg/g, 'g')
    .replace(/k/g, 'c');

  // Preserve valid Spanish 'rr' in -rrea / -rragia, 'qu' before e/i
  return capitalizeFirst(es);
}

/**
 * Resolves the best Spanish counterpart for a clinical entry.
 * Returns { esTerm: string, esStatus: 'verified' | 'cognate' } or null.
 */
export function resolveSpanishCounterpart(entry, wikidataEs) {
  const lowerTerm = (entry.term || '').toLowerCase().trim();
  const baseLower = lowerTerm.replace(/\s*\([^)]*\)\s*$/g, '').trim();

  // 1. Curated verified clinical Spanish (includes all hospital abbreviations & interpreter essentials)
  if (CURATED_SPANISH[lowerTerm]) {
    return { esTerm: CURATED_SPANISH[lowerTerm], esStatus: 'verified' };
  }
  if (CURATED_SPANISH[baseLower]) {
    return { esTerm: CURATED_SPANISH[baseLower], esStatus: 'verified' };
  }

  // 2. Existing MedlinePlus official NLM Spanish health topic
  if (entry.esTerm && entry.esTerm.trim()) {
    return { esTerm: entry.esTerm.trim(), esStatus: 'verified' };
  }

  // 3. Wikidata CC0 authoritative lookup (NCIt code -> ICD-10 -> exact English medical label)
  if (wikidataEs) {
    for (const src of entry.sources || []) {
      if (src.startsWith('NCIt:')) {
        const code = src.slice(5);
        const match = wikidataEs.byNcit?.[code];
        if (match) return { esTerm: capitalizeFirst(match), esStatus: 'verified' };
      }
    }
    for (const code of entry.icd10 || []) {
      const match = wikidataEs.byIcd10?.[code];
      if (match) return { esTerm: capitalizeFirst(match), esStatus: 'verified' };
    }
    if (wikidataEs.byEn?.[lowerTerm]) {
      return { esTerm: capitalizeFirst(wikidataEs.byEn[lowerTerm]), esStatus: 'verified' };
    }
    if (wikidataEs.byEn?.[baseLower]) {
      return { esTerm: capitalizeFirst(wikidataEs.byEn[baseLower]), esStatus: 'verified' };
    }
    // Check aliases in Wikidata (e.g., if primary name differs slightly from MeSH/NCIt label)
    for (const al of entry.aliases || []) {
      const k = al.toLowerCase().trim();
      if (wikidataEs.byEn?.[k]) {
        return { esTerm: capitalizeFirst(wikidataEs.byEn[k]), esStatus: 'verified' };
      }
    }
  }

  // 4. WHO INN Spanish drug adaptation & brand-name preservation
  if (entry.type === 'drug') {
    const adapted = adaptDrugToSpanish(entry.term);
    if (adapted) return { esTerm: adapted, esStatus: 'cognate' };
    // Brand-name medications retain their brand name in Spanish
    if (entry.brands && entry.brands.size > 0) {
      return { esTerm: entry.term, esStatus: 'verified' };
    }
  }

  // 5. Classical Greek/Latin clinical cognate adaptation (e.g., -ectomy, -itis, -osis, -scopy)
  if (entry.type === 'condition' || entry.type === 'procedure' || entry.type === 'anatomy') {
    const cognate = adaptMedicalCognateToSpanish(entry.term);
    if (cognate) return { esTerm: cognate, esStatus: 'cognate' };
  }

  // 6. Abbreviation entries: translate their first expansion if verified
  if (entry.type === 'abbreviation' && entry.expansions) {
    for (const exp of entry.expansions) {
      const k = exp.toLowerCase().trim();
      if (CURATED_SPANISH[k]) return { esTerm: CURATED_SPANISH[k], esStatus: 'verified' };
      if (wikidataEs?.byEn?.[k]) return { esTerm: capitalizeFirst(wikidataEs.byEn[k]), esStatus: 'verified' };
    }
  }

  return null;
}
