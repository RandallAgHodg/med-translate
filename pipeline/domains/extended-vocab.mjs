/**
 * Extended High-Frequency Interpreter Vocabulary across all 7 Call Domains
 * Ensures standalone searchable cards (with verified Spanish + phonetics + IPA)
 * for key concepts that frequently appear directly in live Utility, Health Ins.,
 * Auto Ins., Welfare, Court, 911, and Clinic/Hospital calls.
 */

export const EXTENDED_DOMAIN_VOCAB = [
  // ================= UTILITIES =================
  {
    term: 'Billing Statement',
    es: 'Estado de cuenta (factura mensual)',
    type: 'utility',
    domains: ['utilities', 'medical', 'health_insurance', 'auto_insurance'],
    respelling: 'BIL-ing STAYT-munt',
    ipa: '/ˈbɪlɪŋ ˈsteɪtmənt/',
    def: 'Monthly invoice summarizing current charges, prior balance, payments received, and total amount due.',
    aliases: ['monthly bill', 'invoice', 'statement'],
    freqRank: 905
  },
  {
    term: 'Account Number',
    es: 'Número de cuenta',
    type: 'utility',
    domains: ['utilities', 'health_insurance', 'auto_insurance', 'medical'],
    respelling: 'uh-KOWNT NUM-ber',
    ipa: '/əˈkaʊnt ˈnʌmbər/',
    def: 'Unique customer identification number printed on a utility bill or insurance notice used to look up an account.',
    aliases: ['customer number', 'account ID'],
    freqRank: 905
  },
  {
    term: 'Routing Number',
    es: 'Número de ruta bancaria',
    type: 'utility',
    domains: ['utilities', 'welfare', 'auto_insurance', 'health_insurance'],
    respelling: 'ROW-ting NUM-ber',
    ipa: '/ˈraʊtɪŋ ˈnʌmbər/',
    def: '9-digit bank identification code found at the bottom left of a check, required to set up direct deposit or electronic ACH payments.',
    aliases: ['ABA routing number', 'bank routing number', 'checking account number'],
    freqRank: 900
  },
  {
    term: 'Final Bill',
    es: 'Factura final (liquidación de cierre de cuenta)',
    type: 'utility',
    domains: ['utilities'],
    respelling: 'FY-nul bil',
    ipa: '/ˈfaɪnəl bɪl/',
    def: 'Last utility statement issued after closing or transferring service, reflecting final meter reading and any applied security deposit.',
    aliases: ['closing bill', 'final reading'],
    freqRank: 890
  },
  {
    term: 'Fuse Box',
    es: 'Caja de fusibles (panel eléctrico)',
    type: 'utility',
    domains: ['utilities'],
    respelling: 'fyooz boks',
    ipa: '/fjuːz bɒks/',
    def: 'Older household electrical distribution box using replaceable fuses to protect circuits from overload (modern homes use circuit breaker panels).',
    aliases: ['blown fuse', 'electrical panel'],
    freqRank: 885
  },
  {
    term: 'Water Heater',
    es: 'Calentador de agua (boiler / termo)',
    type: 'utility',
    domains: ['utilities'],
    respelling: 'WAW-ter HEE-ter',
    ipa: '/ˈwɔːtər ˈhiːtər/',
    def: 'Gas or electric tank/tankless appliance heating household water; gas models have a pilot light that may need relighting after shut-off.',
    aliases: ['hot water heater', 'boiler', 'furnace'],
    freqRank: 890
  },
  {
    term: 'Utility Pole',
    es: 'Poste de luz (poste de servicios públicos)',
    type: 'utility',
    domains: ['utilities', 'emergency'],
    respelling: 'yoo-TIL-ih-tee pohl',
    ipa: '/juːˈtɪlɪti poʊl/',
    def: 'Wooden or metal pole carrying overhead power, telephone, or fiber lines; callers report leaning, burning, or struck poles.',
    aliases: ['power pole', 'telephone pole', 'pole number'],
    freqRank: 885
  },
  {
    term: 'Rolling Blackout',
    es: 'Apagón rotativo (corte programado de energía)',
    type: 'utility',
    domains: ['utilities', 'emergency'],
    respelling: 'ROH-ling BLAK-owt',
    ipa: '/ˈroʊlɪŋ ˈblækaʊt/',
    def: 'Intentional rotating temporary power shut-offs instituted by utilities during extreme heatwaves, storms, or grid overload to prevent total grid failure.',
    aliases: ['brownout', 'planned outage', 'public safety power shutoff', 'PSPS'],
    freqRank: 885
  },
  {
    term: 'Early Termination Fee',
    es: 'Cargo por cancelación anticipada',
    type: 'utility',
    domains: ['utilities', 'auto_insurance'],
    respelling: 'UR-lee tur-mih-NAY-shun fee',
    ipa: '/ˈɜːrli ˌtɜːrmɪˈneɪʃən fiː/',
    def: 'Penalty charged when canceling an internet, mobile phone, cable, or fixed-rate energy contract before the agreed term expires.',
    abbrevs: ['ETF'],
    aliases: ['cancellation penalty', 'contract termination fee'],
    freqRank: 880
  },

  // ================= HEALTH INSURANCE =================
  {
    term: 'Primary Care Provider',
    es: 'Médico de atención primaria (médico de cabecera)',
    type: 'health_insurance',
    domains: ['health_insurance', 'medical'],
    respelling: 'PRY-mair-ee kair pruh-VY-der',
    ipa: '/ˈpraɪmɛri kɛər prəˈvaɪdər/',
    def: 'Main family doctor, internist, pediatrician, or nurse practitioner coordinating routine care and issuing referrals on HMO/Medicaid plans.',
    abbrevs: ['PCP'],
    aliases: ['primary care physician', 'family doctor', 'assigned PCP'],
    freqRank: 920
  },
  {
    term: 'Specialist',
    es: 'Especialista (médico especialista)',
    type: 'health_insurance',
    domains: ['health_insurance', 'medical'],
    respelling: 'SPESH-uh-list',
    ipa: '/ˈspɛʃəlɪst/',
    def: 'Physician with advanced training in a specific medical field (e.g., cardiologist, neurologist, orthopedist, dermatologist), often requiring a higher copay or referral.',
    aliases: ['medical specialist', 'specialist visit'],
    freqRank: 915
  },
  {
    term: 'Behavioral Health',
    es: 'Salud conductual (salud mental y tratamiento de adicciones)',
    type: 'health_insurance',
    domains: ['health_insurance', 'medical'],
    respelling: 'bih-HAYV-yer-ul helth',
    ipa: '/bɪˈheɪvjərəl hɛlθ/',
    def: 'Insurance benefit category covering counseling, psychotherapy, psychiatry, and substance use disorder treatment.',
    aliases: ['mental health coverage', 'counseling benefits', 'therapy coverage'],
    freqRank: 905
  },
  {
    term: 'Home Health Care',
    es: 'Atención médica a domicilio (cuidados de salud en el hogar)',
    type: 'health_insurance',
    domains: ['health_insurance', 'medical'],
    respelling: 'hohm helth kair',
    ipa: '/hoʊm hɛlθ kɛər/',
    def: 'Skilled nursing visits, physical therapy, wound care, or home health aide services delivered in a patient residence following hospitalization or for chronic illness.',
    aliases: ['home health aide', 'visiting nurse', 'in-home care'],
    freqRank: 905
  },
  {
    term: 'Long-Term Care',
    es: 'Cuidados a largo plazo',
    type: 'health_insurance',
    domains: ['health_insurance', 'welfare', 'medical'],
    respelling: 'lawng-turm kair',
    ipa: '/ˌlɒŋ tɜːrm kɛər/',
    def: 'Ongoing custodial or skilled nursing assistance for daily living activities (bathing, dressing, eating) in a nursing home, assisted living facility, or at home.',
    abbrevs: ['LTC'],
    aliases: ['nursing home care', 'assisted living', 'custodial care'],
    freqRank: 895
  },
  {
    term: 'Benefit Exclusion',
    es: 'Exclusión de cobertura (servicio no cubierto)',
    type: 'health_insurance',
    domains: ['health_insurance', 'auto_insurance'],
    respelling: 'BEN-uh-fit ik-SKLOO-zhun',
    ipa: '/ˈbɛnɪfɪt ɪkˈskluːʒən/',
    def: 'Specific medical service, condition, drug, or auto scenario explicitly NOT covered under an insurance policy.',
    aliases: ['exclusion', 'non-covered service', 'not covered'],
    freqRank: 895
  },
  {
    term: 'Waiting Period',
    es: 'Período de espera (período de carencia)',
    type: 'health_insurance',
    domains: ['health_insurance', 'welfare'],
    respelling: 'WAY-ting PEER-ee-ud',
    ipa: '/ˈweɪtɪŋ ˈpɪəriəd/',
    def: 'Required span of time after enrolling in a job health plan, dental plan, or unemployment claim before benefits begin paying.',
    aliases: ['elimination period', 'waiting week'],
    freqRank: 895
  },
  {
    term: 'Group Number',
    es: 'Número de grupo (código del plan grupal)',
    type: 'health_insurance',
    domains: ['health_insurance', 'medical'],
    respelling: 'groop NUM-ber',
    ipa: '/ɡruːp ˈnʌmbər/',
    def: 'Identifier on an insurance ID card denoting the specific employer or plan sponsor benefit package.',
    aliases: ['RxGroup', 'plan group number', 'BIN', 'PCN'],
    freqRank: 905
  },
  {
    term: 'Mail-Order Pharmacy',
    es: 'Farmacia por correo (envío de medicamentos a domicilio)',
    type: 'health_insurance',
    domains: ['health_insurance', 'medical'],
    respelling: 'mayl-OR-der FAR-muh-see',
    ipa: '/ˌmeɪl ˈɔːrdər ˈfɑːrməsi/',
    def: 'Insurance pharmacy service delivering 90-day supplies of maintenance medications directly to a member home, often at lower copays.',
    aliases: ['home delivery pharmacy', '90-day supply'],
    freqRank: 895
  },
  {
    term: 'Quantity Limit',
    es: 'Límite de cantidad (máximo de medicamento cubierto por período)',
    type: 'health_insurance',
    domains: ['health_insurance'],
    respelling: 'KWON-tih-tee LIM-it',
    ipa: '/ˈkwɒntɪti ˈlɪmɪt/',
    def: 'Safety and cost restriction capping how many pills, inhalers, or doses a health plan covers within 30 or 90 days without an exception.',
    aliases: ['refill too soon', 'days supply limit'],
    freqRank: 885
  },

  // ================= AUTO INSURANCE =================
  {
    term: 'Policy Number',
    es: 'Número de póliza',
    type: 'auto_insurance',
    domains: ['auto_insurance', 'health_insurance'],
    respelling: 'POL-ih-see NUM-ber',
    ipa: '/ˈpɒlɪsi ˈnʌmbər/',
    def: 'Unique alphanumeric code identifying an individual auto, home, or health insurance contract.',
    aliases: ['policy ID', 'insurance policy'],
    freqRank: 915
  },
  {
    term: 'Policy Cancellation',
    es: 'Cancelación de póliza',
    type: 'auto_insurance',
    domains: ['auto_insurance', 'health_insurance'],
    respelling: 'POL-ih-see kan-suh-LAY-shun',
    ipa: '/ˈpɒlɪsi ˌkænsəˈleɪʃən/',
    def: 'Termination of an insurance policy before its scheduled expiration date—either requested by the insured or initiated by the insurer for nonpayment or underwriting.',
    aliases: ['notice of cancellation', 'non-renewal', 'cancel policy'],
    freqRank: 905
  },
  {
    term: 'Policy Renewal',
    es: 'Renovación de póliza',
    type: 'auto_insurance',
    domains: ['auto_insurance', 'health_insurance'],
    respelling: 'POL-ih-see rih-NOO-ul',
    ipa: '/ˈpɒlɪsi rɪˈnjuːəl/',
    def: 'Automatic or manual continuation of an insurance policy for a new 6-month or 12-month policy term, often with updated rates.',
    aliases: ['renewal term', 'policy period', 'renewal offer'],
    freqRank: 900
  },
  {
    term: 'Named Insured',
    es: 'Asegurado titular (persona nombrada en la póliza)',
    type: 'auto_insurance',
    domains: ['auto_insurance'],
    respelling: 'naymd in-SHOORD',
    ipa: '/neɪmd ɪnˈʃʊərd/',
    def: 'Primary policyholder listed on the auto declarations page who has legal authority to make coverage changes or cancel the policy.',
    aliases: ['primary insured', 'additional driver', 'listed driver'],
    freqRank: 900
  },
  {
    term: 'Permissive Use',
    es: 'Uso con permiso (conductor ocasional autorizado)',
    type: 'auto_insurance',
    domains: ['auto_insurance'],
    respelling: 'per-MIS-iv yoos',
    ipa: '/pərˈmɪsɪv juːs/',
    def: 'Policy provision covering a non-household friend or relative who occasionally borrows your car with your explicit permission (does not apply to excluded drivers).',
    aliases: ['borrowed vehicle coverage'],
    freqRank: 885
  },
  {
    term: 'Comparative Negligence',
    es: 'Negligencia comparativa (culpa compartida en porcentaje)',
    type: 'auto_insurance',
    domains: ['auto_insurance', 'court'],
    respelling: 'kum-PAIR-uh-tiv NEG-lih-juns',
    ipa: '/kəmˈpærətɪv ˈnɛɡlɪdʒəns/',
    def: 'Legal rule assigning a percentage of fault to each driver involved in a crash (e.g., 80% / 20%), reducing claim payouts proportionally.',
    aliases: ['shared fault', 'contributory negligence', 'percentage of fault'],
    freqRank: 895
  },
  {
    term: 'Supplemental Estimate',
    es: 'Presupuesto suplementario (ajuste adicional del taller por daños ocultos)',
    type: 'auto_insurance',
    domains: ['auto_insurance'],
    respelling: 'sup-luh-MEN-tul ES-tih-mut',
    ipa: '/ˌsʌpləˈmɛntəl ˈɛstɪmət/',
    def: 'Additional repair cost request submitted by the body shop after disassembling the vehicle and discovering hidden internal damage.',
    aliases: ['supplement', 'hidden damage estimate'],
    freqRank: 895
  },
  {
    term: 'Pain and Suffering',
    es: 'Dolor y sufrimiento (daños no económicos por lesiones)',
    type: 'auto_insurance',
    domains: ['auto_insurance', 'court'],
    respelling: 'payn and SUF-er-ing',
    ipa: '/peɪn ænd ˈsʌfərɪŋ/',
    def: 'Non-economic bodily injury compensation for physical pain, emotional distress, and loss of enjoyment of life resulting from an accident.',
    aliases: ['general damages', 'non-economic damages', 'lost wages'],
    freqRank: 895
  },
  {
    term: 'Umbrella Policy',
    es: 'Póliza paraguas (seguro de responsabilidad civil en exceso)',
    type: 'auto_insurance',
    domains: ['auto_insurance'],
    respelling: 'um-BREL-uh POL-ih-see',
    ipa: '/ʌmˈbrɛlə ˈpɒlɪsi/',
    def: 'Extra liability insurance that kicks in above auto or homeowners policy limits to protect assets in catastrophic accidents or lawsuits.',
    aliases: ['excess liability'],
    freqRank: 880
  },
  {
    term: 'Vehicle Registration',
    es: 'Registro vehicular (matrícula / tarjeta de circulación)',
    type: 'auto_insurance',
    domains: ['auto_insurance', 'court', 'emergency'],
    respelling: 'VEE-ih-kul rej-ih-STRAY-shun',
    ipa: '/ˈviːɪkəl ˌrɛdʒɪˈstreɪʃən/',
    def: 'Official DMV document linking a vehicle and license plate to its legal owner; police and insurers request it after crashes.',
    aliases: ['registration', 'vehicle title', 'pink slip', 'license plate', 'tags'],
    freqRank: 905
  },
  {
    term: 'Towing',
    es: 'Servicio de grúa (remolque)',
    type: 'auto_insurance',
    domains: ['auto_insurance', 'emergency'],
    respelling: 'TOH-ing',
    ipa: '/ˈtoʊɪŋ/',
    def: 'Transporting a disabled or wrecked vehicle via tow truck to a repair shop, residence, or storage lot.',
    aliases: ['tow truck', 'flatbed tow', 'towing coverage'],
    freqRank: 905
  },
  {
    term: 'Vandalism',
    es: 'Vandalismo (daños maliciosos intencionales)',
    type: 'auto_insurance',
    domains: ['auto_insurance', 'emergency', 'court'],
    respelling: 'VAN-duh-liz-um',
    ipa: '/ˈvændəlɪzəm/',
    def: 'Intentional malicious destruction or defacement of a vehicle or property (generally covered under auto Comprehensive coverage).',
    aliases: ['malicious mischief', 'broken window', 'theft'],
    freqRank: 895
  },
  {
    term: 'Moving Violation',
    es: 'Infracción de tránsito en movimiento',
    type: 'auto_insurance',
    domains: ['auto_insurance', 'court'],
    respelling: 'MOO-ving vy-uh-LAY-shun',
    ipa: '/ˈmuːvɪŋ ˌvaɪəˈleɪʃən/',
    def: 'Traffic law violation committed while driving (speeding, running a red light, reckless driving) that adds points to a driving record and increases auto premiums.',
    aliases: ['traffic point', 'speeding ticket', 'driving record'],
    freqRank: 895
  },

  // ================= WELFARE & SOCIAL SERVICES =================
  {
    term: 'Case Number',
    es: 'Número de caso (número de expediente)',
    type: 'welfare',
    domains: ['welfare', 'court', 'emergency'],
    respelling: 'kays NUM-ber',
    ipa: '/keɪs ˈnʌmbər/',
    def: 'Official reference number identifying an active welfare benefit case, CPS investigation, court lawsuit, or police report.',
    aliases: ['case ID', 'client ID', 'file number'],
    freqRank: 915
  },
  {
    term: 'Intake Interview',
    es: 'Entrevista inicial de ingreso (evaluación inicial)',
    type: 'welfare',
    domains: ['welfare', 'medical'],
    respelling: 'IN-tayk IN-ter-vyoo',
    ipa: '/ˈɪnteɪk ˈɪntərvjuː/',
    def: 'Structured initial phone or in-person interview collecting household, income, medical, or housing details to open a benefit case or treatment plan.',
    aliases: ['eligibility interview', 'phone interview', 'application interview'],
    freqRank: 905
  },
  {
    term: 'Head of Household',
    es: 'Jefe de hogar (cabeza de familia)',
    type: 'welfare',
    domains: ['welfare'],
    respelling: 'hed uv HOWS-hohld',
    ipa: '/hɛd əv ˈhaʊshoʊld/',
    def: 'Primary adult listed on a public benefits case or tax filing who pays most household expenses and represents the assistance unit.',
    aliases: ['primary applicant', 'household head'],
    freqRank: 900
  },
  {
    term: 'Unearned Income',
    es: 'Ingresos no derivados del trabajo (ingresos no laborales)',
    type: 'welfare',
    domains: ['welfare'],
    respelling: 'un-URND IN-kum',
    ipa: '/ʌnˈɜːrnd ˈɪnkʌm/',
    def: 'Money received from sources other than employment wages—such as Social Security, child support, unemployment benefits, pensions, or cash gifts—counted in eligibility.',
    aliases: ['earned income', 'other income', 'cash contributions'],
    freqRank: 895
  },
  {
    term: 'Direct Deposit',
    es: 'Depósito directo',
    type: 'welfare',
    domains: ['welfare', 'utilities'],
    respelling: 'dih-REKT dih-POZ-it',
    ipa: '/dɪˈrɛkt dɪˈpɒzɪt/',
    def: 'Electronic transfer of Social Security, unemployment, child support, or cash assistance funds straight into a recipient bank account.',
    aliases: ['electronic deposit', 'benefit deposit'],
    freqRank: 905
  },
  {
    term: 'Good Cause',
    es: 'Causa justificada (motivo válido)',
    type: 'welfare',
    domains: ['welfare', 'court'],
    respelling: 'gud kawz',
    ipa: '/ɡʊd kɔːz/',
    def: 'Legally valid reason (such as illness, domestic violence risk, lack of childcare, or family emergency) excusing a missed appointment, deadline, or work requirement.',
    aliases: ['good cause exemption', 'valid excuse'],
    freqRank: 900
  },
  {
    term: 'Aid Paid Pending',
    es: 'Ayuda pagada pendiente de apelación (continuación de beneficios durante audiencia)',
    type: 'welfare',
    domains: ['welfare', 'health_insurance'],
    respelling: 'ayd payd PEN-ding',
    ipa: '/eɪd peɪd ˈpɛndɪŋ/',
    def: 'Continuation of existing SNAP, Medicaid, or TANF benefits while awaiting a Fair Hearing judge decision, if appealed before the effective termination date.',
    aliases: ['continued benefits', 'aid pending appeal'],
    freqRank: 890
  },
  {
    term: 'Safety Plan',
    es: 'Plan de seguridad (plan de protección familiar)',
    type: 'welfare',
    domains: ['welfare', 'emergency', 'court'],
    respelling: 'SAYF-tee plan',
    ipa: '/ˈseɪfti plæn/',
    def: 'Written action plan created with CPS, a domestic violence advocate, or mental health crisis team outlining concrete steps to keep children or survivors safe.',
    aliases: ['family safety plan', 'reunification plan', 'case plan'],
    freqRank: 905
  },
  {
    term: 'Food Pantry',
    es: 'Despensa de alimentos (banco de comida)',
    type: 'welfare',
    domains: ['welfare'],
    respelling: 'food PAN-tree',
    ipa: '/fuːd ˈpæntri/',
    def: 'Community or nonprofit distribution center supplying free emergency groceries to households facing food insecurity.',
    aliases: ['food bank', 'emergency food assistance', 'community action agency'],
    freqRank: 895
  },
  {
    term: 'Public Housing',
    es: 'Vivienda pública (vivienda subsidiada)',
    type: 'welfare',
    domains: ['welfare'],
    respelling: 'PUB-lik HOW-zing',
    ipa: '/ˈpʌblɪk ˈhaʊzɪŋ/',
    def: 'Government-owned affordable rental apartments managed by a local Public Housing Authority (PHA) for low-income families, elderly, and disabled residents.',
    aliases: ['housing authority', 'PHA', 'subsidized rent', 'emergency rental assistance'],
    freqRank: 900
  },
  {
    term: 'Paternity',
    es: 'Paternidad (reconocimiento legal de paternidad)',
    type: 'welfare',
    domains: ['welfare', 'court'],
    respelling: 'puh-TUR-nih-tee',
    ipa: '/pəˈtɜːrnɪti/',
    def: 'Legal establishment of a child biological father via voluntary acknowledgment or court-ordered DNA test, required to set child support or custody.',
    aliases: ['paternity test', 'paternity establishment', 'acknowledgment of paternity'],
    freqRank: 900
  },

  // ================= COURTS & LEGAL =================
  {
    term: 'Plea Bargain',
    es: 'Acuerdo de culpabilidad (negociación de pena)',
    type: 'legal',
    domains: ['court'],
    respelling: 'plee BAR-gin',
    ipa: '/pliː ˈbɑːrɡɪn/',
    def: 'Negotiated agreement between the prosecutor and defense where the defendant pleads guilty or no contest in exchange for reduced charges or a lighter sentence.',
    aliases: ['plea deal', 'plea agreement', 'negotiated plea'],
    freqRank: 915
  },
  {
    term: 'Probable Cause',
    es: 'Causa probable (motivos fundados)',
    type: 'legal',
    domains: ['court', 'emergency'],
    respelling: 'PROB-uh-bul kawz',
    ipa: '/ˈprɒbəbəl kɔːz/',
    def: 'Constitutional standard of reasonable factual evidence required before police can make an arrest, conduct a search, or obtain a warrant.',
    abbrevs: ['PC'],
    aliases: ['reasonable suspicion', 'probable cause hearing'],
    freqRank: 910
  },
  {
    term: 'Verdict',
    es: 'Veredicto (fallo del jurado o juez)',
    type: 'legal',
    domains: ['court'],
    respelling: 'VUR-dikt',
    ipa: '/ˈvɜːrdɪkt/',
    def: 'Final decision rendered by a jury or judge at the end of a trial finding a defendant guilty/not guilty or liable/not liable.',
    aliases: ['guilty verdict', 'not guilty verdict', 'hung jury', 'mistrial'],
    freqRank: 915
  },
  {
    term: 'Sentencing',
    es: 'Imposición de sentencia (dictado de condena)',
    type: 'legal',
    domains: ['court'],
    respelling: 'SEN-tun-sing',
    ipa: '/ˈsɛntənsɪŋ/',
    def: 'Court hearing following conviction where the judge imposes punishment—such as prison/jail time, probation, fines, classes, or restitution.',
    aliases: ['sentence', 'time served', 'mandatory minimum', 'suspended sentence'],
    freqRank: 915
  },
  {
    term: 'Testimony',
    es: 'Testimonio (declaración bajo juramento)',
    type: 'legal',
    domains: ['court'],
    respelling: 'TES-tih-moh-nee',
    ipa: '/ˈtɛstɪmoʊni/',
    def: 'Spoken evidence given under oath by a witness on the witness stand during a court hearing, trial, or deposition.',
    aliases: ['sworn testimony', 'witness stand', 'under oath'],
    freqRank: 915
  },
  {
    term: 'Hearsay',
    es: 'Prueba de oídas (testimonio de referencia)',
    type: 'legal',
    domains: ['court'],
    respelling: 'HEER-say',
    ipa: '/ˈhɪərseɪ/',
    def: 'Secondhand out-of-court statement offered in court to prove the truth of what someone else said—generally inadmissible unless an exception applies.',
    aliases: ['hearsay objection', 'secondhand statement'],
    freqRank: 900
  },
  {
    term: 'Notice to Quit',
    es: 'Aviso de desocupación (notificación de pago o desalojo)',
    type: 'legal',
    domains: ['court', 'welfare'],
    respelling: 'NOH-tis too kwit',
    ipa: '/ˈnoʊtɪs tuː kwɪt/',
    def: 'Written warning from a landlord telling a tenant to pay overdue rent ("3-Day Notice to Pay or Quit") or vacate before filing an eviction lawsuit.',
    aliases: ['notice', 'pay or quit', '3-day notice', '30-day notice', 'unlawful detainer'],
    freqRank: 905
  },
  {
    term: 'Landlord',
    es: 'Arrendador (propietario / casero)',
    type: 'legal',
    domains: ['court', 'welfare', 'utilities'],
    respelling: 'LAND-lord',
    ipa: '/ˈlændlɔːrd/',
    def: 'Owner or property manager who rents a house or apartment to a tenant under a lease or month-to-month rental agreement.',
    aliases: ['property manager', 'lessor', 'tenant', 'lessee'],
    freqRank: 905
  },
  {
    term: 'Tenant',
    es: 'Inquilino (arrendatario)',
    type: 'legal',
    domains: ['court', 'welfare', 'utilities'],
    respelling: 'TEN-unt',
    ipa: '/ˈtɛnənt/',
    def: 'Person who rents and occupies a residential home or apartment from a landlord.',
    aliases: ['renter', 'lessee', 'occupant'],
    freqRank: 905
  },
  {
    term: 'Visitation',
    es: 'Régimen de visitas (tiempo de crianza)',
    type: 'legal',
    domains: ['court', 'welfare'],
    respelling: 'viz-ih-TAY-shun',
    ipa: '/ˌvɪzɪˈteɪʃən/',
    def: 'Court-approved schedule allowing a non-custodial parent to spend time with their child (may be unsupervised or supervised visitation).',
    aliases: ['parenting time', 'supervised visitation', 'custody exchange'],
    freqRank: 905
  },
  {
    term: 'Guardianship',
    es: 'Tutela legal (guarda legal)',
    type: 'legal',
    domains: ['court', 'welfare', 'medical'],
    respelling: 'GAR-dee-un-ship',
    ipa: '/ˈɡɑːrdiənʃɪp/',
    def: 'Court-appointed legal authority giving an adult responsibility to care for a minor child or an incapacitated adult (also called conservatorship for adults).',
    aliases: ['legal guardian', 'conservatorship', 'ward'],
    freqRank: 900
  },
  {
    term: 'Assault and Battery',
    es: 'Asalto y agresión física (amenaza y lesión física)',
    type: 'legal',
    domains: ['court', 'emergency'],
    respelling: 'uh-SAWLT and BAT-er-ee',
    ipa: '/əˈsɔːlt ænd ˈbætəri/',
    def: 'Criminal and civil offenses involving intentionally putting someone in fear of imminent harm (assault) and unlawful physical contact or striking (battery).',
    aliases: ['assault', 'battery', 'aggravated assault', 'physical assault'],
    freqRank: 910
  },
  {
    term: 'Burglary',
    es: 'Robo con allanamiento de morada (entrada ilegal con intención delictiva)',
    type: 'legal',
    domains: ['court', 'emergency'],
    respelling: 'BUR-gluh-ree',
    ipa: '/ˈbɜːrɡləri/',
    def: 'Unlawfully entering a building, home, or locked vehicle with intent to commit theft or another felony (contrasted with robbery, which involves force against a person).',
    aliases: ['breaking and entering', 'robbery', 'theft', 'larceny'],
    note: 'Distinguish "burglary" (entering a structure illegally) from "robbery" (taking property directly from a person using force or threat: "robo con violencia/asalto").',
    freqRank: 905
  },
  {
    term: 'Community Service',
    es: 'Servicio comunitario (horas de trabajo comunitario)',
    type: 'legal',
    domains: ['court'],
    respelling: 'kuh-MYOO-nih-tee SUR-vis',
    ipa: '/kəˈmjuːnɪti ˈsɜːrvɪs/',
    def: 'Court-ordered unpaid volunteer hours completed at an approved nonprofit organization as part of probation, diversion, or in place of fines.',
    aliases: ['court-ordered hours', 'volunteer hours'],
    freqRank: 900
  },
  {
    term: 'Interpreter Oath',
    es: 'Juramento del intérprete judicial',
    type: 'legal',
    domains: ['court'],
    respelling: 'in-TUR-prih-ter ohth',
    ipa: '/ɪnˈtɜːrprɪtər oʊθ/',
    def: 'Formal courtroom vow sworn by the interpreter promising to interpret accurately, completely, and impartially between English and Spanish without adding or omitting anything.',
    aliases: ['sworn interpreter', 'court interpreter', 'certified interpreter'],
    freqRank: 900
  },
  {
    term: 'Notary Public',
    es: 'Notario público (fedatario de firmas en EE. UU.)',
    type: 'legal',
    domains: ['court', 'welfare', 'auto_insurance'],
    respelling: 'NOH-tuh-ree PUB-lik',
    ipa: '/ˈnoʊtəri ˈpʌblɪk/',
    def: 'State-commissioned official who verifies signers identities and witnesses signatures on affidavits, powers of attorney, or titles.',
    aliases: ['notarized document', 'notarization'],
    note: 'CRITICAL CULTURAL NOTE: A U.S. "Notary Public" is NOT an attorney ("abogado") and cannot give legal advice—unlike a "Notario Público" in Latin America!',
    freqRank: 900
  },
  {
    term: 'Breach of Contract',
    es: 'Incumplimiento de contrato',
    type: 'legal',
    domains: ['court'],
    respelling: 'breech uv KON-trakt',
    ipa: '/briːtʃ əv ˈkɒntrækt/',
    def: 'Failure by one party to fulfill their legally binding obligations under a written or oral agreement.',
    aliases: ['contract dispute', 'damages', 'negligence', 'tort'],
    freqRank: 890
  },
  {
    term: 'Immigration Court',
    es: 'Tribunal de inmigración (corte de inmigración)',
    type: 'legal',
    domains: ['court'],
    respelling: 'im-ih-GRAY-shun kort',
    ipa: '/ˌɪmɪˈɡreɪʃən kɔːrt/',
    def: 'Federal administrative court (EOIR) deciding asylum, removal/deportation proceedings, bond redetermination, and cancellation of removal.',
    aliases: ['EOIR', 'master calendar hearing', 'individual hearing', 'removal proceedings', 'asylum'],
    freqRank: 905
  },

  // ================= 911 & EMERGENCY =================
  {
    term: 'Smoke Inhalation',
    es: 'Inhalación de humo',
    type: 'emergency',
    domains: ['emergency', 'medical'],
    respelling: 'smohk in-huh-LAY-shun',
    ipa: '/smoʊk ˌɪnhəˈleɪʃən/',
    def: 'Airway and lung injury caused by breathing superheated smoke, soot, and toxic gases during a fire.',
    aliases: ['breathing smoke', 'airway burn'],
    freqRank: 910
  },
  {
    term: 'Active Shooter',
    es: 'Tirador activo (persona armada disparando)',
    type: 'emergency',
    domains: ['emergency'],
    respelling: 'AK-tiv SHOO-ter',
    ipa: '/ˈæktɪv ˈʃuːtər/',
    def: 'High-priority 911 emergency involving an individual actively firing a weapon in a populated area; standard guidance is Run, Hide, Fight.',
    aliases: ['shots fired', 'mass shooting', 'gunman'],
    freqRank: 915
  },
  {
    term: 'Stab Wound',
    es: 'Herida por arma blanca (puñalada)',
    type: 'emergency',
    domains: ['emergency', 'medical'],
    respelling: 'stab woond',
    ipa: '/stæb wuːnd/',
    def: 'Deep penetrating wound inflicted by a knife or sharp object; dispatchers warn NOT to pull out an impaled object.',
    aliases: ['stabbing', 'knife wound', 'impaled object'],
    freqRank: 915
  },
  {
    term: 'Pedestrian Struck',
    es: 'Peatón atropellado',
    type: 'emergency',
    domains: ['emergency', 'auto_insurance', 'medical'],
    respelling: 'puh-DES-tree-un struk',
    ipa: '/pəˈdɛstriən strʌk/',
    def: 'Emergency traffic incident in which a motor vehicle hits a person walking or crossing the street (auto-pedestrian collision).',
    aliases: ['auto-pedestrian', 'person hit by car', 'run over'],
    freqRank: 910
  },
  {
    term: 'Drowning',
    es: 'Ahogamiento (sumersión en agua)',
    type: 'emergency',
    domains: ['emergency', 'medical'],
    respelling: 'DROW-ning',
    ipa: '/ˈdraʊnɪŋ/',
    def: 'Respiratory impairment from submersion in liquid (pool, bathtub, lake); requires immediate rescue from water, airway check, and CPR if not breathing.',
    aliases: ['near-drowning', 'submersion', 'pulled from pool'],
    freqRank: 910
  },
  {
    term: 'Diabetic Emergency',
    es: 'Emergencia diabética (baja o subida grave de azúcar)',
    type: 'emergency',
    domains: ['emergency', 'medical'],
    respelling: 'dy-uh-BET-ik ih-MUR-jun-see',
    ipa: '/ˌdaɪəˈbɛtɪk ɪˈmɜːrdʒənsi/',
    def: 'Urgent confusion, sweating, shakiness, or unresponsiveness from dangerously low blood sugar (hypoglycemia) or diabetic ketoacidosis (DKA).',
    aliases: ['low blood sugar emergency', 'insulin shock', 'glucose gel'],
    freqRank: 910
  },
  {
    term: 'Evacuation',
    es: 'Evacuación (desalojo de emergencia)',
    type: 'emergency',
    domains: ['emergency', 'utilities'],
    respelling: 'ih-vak-yoo-AY-shun',
    ipa: '/ɪˌvækjuˈeɪʃən/',
    def: 'Immediate urgent departure from a burning building, gas-filled home, flood zone, or wildfire area to a safe outdoor meeting spot.',
    aliases: ['evacuate', 'evacuation order', 'get out immediately'],
    freqRank: 910
  },
  {
    term: 'Amber Alert',
    es: 'Alerta Amber (alerta de emergencia por secuestro infantil)',
    type: 'emergency',
    domains: ['emergency'],
    respelling: 'AM-ber uh-LURT',
    ipa: '/ˈæmbər əˈlɜːrt/',
    def: 'Urgent public broadcast system alerting communities about an abducted child in imminent danger (Silver Alert is used for missing seniors with dementia).',
    aliases: ['Silver Alert', 'child abduction alert'],
    freqRank: 895
  },
  {
    term: 'Callback Number',
    es: 'Número telefónico de contacto (número para devolver la llamada)',
    type: 'emergency',
    domains: ['emergency', 'utilities', 'health_insurance', 'auto_insurance', 'welfare', 'medical'],
    respelling: 'KAWL-bak NUM-ber',
    ipa: '/ˈkɔːlbæk ˈnʌmbər/',
    def: 'Phone number the dispatcher, doctor, adjuster, or agent can call back immediately if the line disconnects.',
    aliases: ['return phone number', 'contact number', 'best number to reach you'],
    freqRank: 915
  },
  {
    term: 'Airway Obstruction',
    es: 'Obstrucción de las vías respiratorias (vía aérea bloqueada)',
    type: 'emergency',
    domains: ['emergency', 'medical'],
    respelling: 'AIR-way ub-STRUK-shun',
    ipa: '/ˈɛərweɪ əbˈstrʌkʃən/',
    def: 'Partial or complete blockage of the throat or windpipe preventing air from reaching the lungs (choking, swelling, or foreign object).',
    aliases: ['blocked airway', 'cannot breathe', 'foreign body airway obstruction'],
    freqRank: 910
  },

  // ================= CLINICS & HOSPITALS REINFORCEMENT =================
  {
    term: 'Vital Signs',
    es: 'Signos vitales (presión, pulso, temperatura, respiración y oxígeno)',
    type: 'clinical_admin',
    domains: ['medical', 'emergency'],
    respelling: 'VY-tul synz',
    ipa: '/ˈvaɪtəl saɪnz/',
    def: 'Core baseline measurements of body function: blood pressure, heart rate (pulse), respiratory rate, body temperature, and blood oxygen saturation (SpO2).',
    aliases: ['vitals', 'check vitals'],
    freqRank: 920
  },
  {
    term: 'Follow-Up Appointment',
    es: 'Cita de seguimiento (consulta de control)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'FOL-oh-up uh-POYNT-munt',
    ipa: '/ˈfɒloʊ ʌp əˈpɔɪntmənt/',
    def: 'Return clinic visit scheduled after treatment, lab results, surgery, or hospital discharge to monitor recovery.',
    aliases: ['follow up', 'follow-up visit', 'post-op visit'],
    freqRank: 915
  },
  {
    term: 'Patient Portal',
    es: 'Portal del paciente (plataforma en línea de salud)',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance'],
    respelling: 'PAY-shunt POR-tul',
    ipa: '/ˈpeɪʃənt ˈpɔːrtəl/',
    def: 'Secure hospital or clinic website/app (e.g., MyChart) where patients view lab results, message doctors, request refills, and check appointments.',
    aliases: ['MyChart', 'online portal'],
    freqRank: 905
  },
  {
    term: 'Side Effect',
    es: 'Efecto secundario (reacción secundaria)',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance'],
    respelling: 'syd ih-FEKT',
    ipa: '/saɪd ɪˈfɛkt/',
    def: 'Secondary, usually unintended physical symptom caused by a medication or medical treatment (such as drowsiness, nausea, or dizziness).',
    aliases: ['adverse reaction', 'drug side effect', 'drug interaction'],
    freqRank: 920
  },
  {
    term: 'Dosage',
    es: 'Dosis (posología / cantidad y frecuencia del medicamento)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'DOH-sij',
    ipa: '/ˈdoʊsɪdʒ/',
    def: 'Exact prescribed strength, amount, and schedule for taking a medication (for example, 500 mg by mouth twice daily).',
    aliases: ['dose', 'medication instructions', 'prescription directions'],
    freqRank: 920
  },
  {
    term: 'Blood Draw',
    es: 'Extracción de sangre (toma de muestra de sangre)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'blud draw',
    ipa: '/blʌd drɔː/',
    def: 'Collection of blood from a vein (usually in the arm) for diagnostic laboratory testing (venipuncture / lab work).',
    aliases: ['blood work', 'lab work', 'venipuncture', 'blood test'],
    freqRank: 915
  },
  {
    term: 'Wound Care',
    es: 'Cuidado de heridas (curación y cambio de vendaje)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'woond kair',
    ipa: '/wuːnd kɛər/',
    def: 'Cleaning, bandaging, dressing changes, and monitoring a surgical incision, burn, or ulcer for signs of infection (redness, warmth, pus, fever).',
    aliases: ['dressing change', 'bandage change', 'signs of infection'],
    freqRank: 910
  },
  {
    term: 'Next of Kin',
    es: 'Familiar más cercano (pariente más próximo)',
    type: 'clinical_admin',
    domains: ['medical', 'emergency', 'court'],
    respelling: 'nekst uv kin',
    ipa: '/nɛkst əv kɪn/',
    def: 'Closest living blood relative or legal spouse contacted by hospitals, police, or courts in an emergency.',
    aliases: ['emergency contact', 'closest relative'],
    freqRank: 905
  },
  {
    term: 'Self-Pay',
    es: 'Pago por cuenta propia (paciente sin seguro médico)',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance'],
    respelling: 'self-PAY',
    ipa: '/ˌsɛlf ˈpeɪ/',
    def: 'Billing status for a patient who does not have health insurance (or chooses not to bill insurance) and pays directly, often eligible for cash-pay discounts or charity care.',
    aliases: ['uninsured patient', 'cash pay', 'out-of-pocket patient'],
    freqRank: 905
  },
  {
    term: 'Charity Care',
    es: 'Asistencia financiera hospitalaria (atención caritativa / descuento por bajos recursos)',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance', 'welfare'],
    respelling: 'CHAIR-ih-tee kair',
    ipa: '/ˈtʃærɪti kɛər/',
    def: 'Nonprofit hospital financial assistance program waiving or deeply discounting emergency and medically necessary bills for eligible low-income patients.',
    aliases: ['hospital financial assistance', 'financial aid', 'medical bill forgiveness'],
    freqRank: 905
  },
  {
    term: 'Observation Status',
    es: 'Estado de observación hospitalaria (no internación formal)',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance'],
    respelling: 'ob-zer-VAY-shun STAT-us',
    ipa: '/ˌɒbzərˈveɪʃən ˈstætəs/',
    def: 'Short-term hospital stay (often 24–48 hours) billed as OUTPATIENT care while doctors monitor symptoms and decide whether formal inpatient admission is needed.',
    aliases: ['hospital observation', 'under observation'],
    note: 'Important for Medicare patients: Observation Status counts as outpatient (Part B), NOT inpatient (Part A), which affects skilled nursing coverage!',
    freqRank: 895
  },
  {
    term: 'Palliative Care',
    es: 'Cuidados paliativos (alivio de síntomas en enfermedad grave)',
    type: 'clinical_admin',
    domains: ['medical'],
    respelling: 'PAL-ee-uh-tiv kair',
    ipa: '/ˈpæliətɪv kɛər/',
    def: 'Specialized medical care focused on relieving pain, symptoms, and stress of serious illness at ANY stage alongside curative treatment (distinct from end-of-life hospice).',
    aliases: ['symptom management', 'supportive care'],
    freqRank: 905
  },
  {
    term: 'Medical Interpreter',
    es: 'Intérprete médico (servicio gratuito de interpretación)',
    type: 'clinical_admin',
    domains: ['medical', 'health_insurance', 'welfare', 'court', 'emergency'],
    respelling: 'MED-ih-kul in-TUR-prih-ter',
    ipa: '/ˈmɛdɪkəl ɪnˈtɜːrprɪtər/',
    def: 'Trained bilingual professional providing free, confidential oral language access (in-person, phone OPI, or video VRI) during healthcare, court, or public service interactions.',
    aliases: ['language access', 'OPI', 'VRI', 'qualified interpreter'],
    freqRank: 910
  }
];
