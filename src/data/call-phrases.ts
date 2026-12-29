import type { CallDomain } from '../types.ts';

export interface CallPhrase {
  id: string;
  domain: CallDomain;
  tag: string;
  en: string;
  es: string;
  note?: string;
}

export const DOMAIN_QUICK_EXAMPLES: Record<CallDomain | 'all', string[]> = {
  all: [
    'new monia',
    'suh peena',
    'sub ro gay shun',
    'LIHEAP',
    'EOB',
    'tourniquet',
    'derrame cerebral',
    'q.i.d.'
  ],
  medical: [
    'new monia',
    'kole sis tectomy',
    'sore eye a sis',
    'hospital discharge',
    'informed consent',
    'prescription refill',
    'q.i.d.',
    'elikwis'
  ],
  utilities: [
    'disconnection',
    'LIHEAP',
    'payment arrangement',
    'budget billing',
    'pilot light',
    'gas leak',
    'medical baseline',
    'lectura estimada'
  ],
  health_insurance: [
    'deductible',
    'coinsurance',
    'prior authorization',
    'EOB',
    'formulary',
    'out-of-pocket',
    'COBRA',
    'apelacion'
  ],
  auto_insurance: [
    'sub ro gay shun',
    'comprehensive',
    'total loss',
    'lienholder',
    'PIP',
    'SR-22',
    'recorded statement',
    'responsabilidad civil'
  ],
  welfare: [
    'SNAP',
    'recertification',
    'fair hearing',
    'Notice of Action',
    'gross income',
    'overpayment',
    'EBT',
    'manutencion'
  ],
  court: [
    'suh peena',
    'arraignment',
    'in dite ment',
    'no contest',
    'bench warrant',
    'restraining order',
    'probation',
    'desalojo'
  ],
  emergency: [
    'cross streets',
    'unconscious',
    'agonal breathing',
    'tourniquet',
    'carbon monoxide',
    'entrapment',
    'GSW',
    'atragantamiento'
  ]
};

export const CALL_PHRASES: CallPhrase[] = [
  // ==================== 911 & EMERGENCY DISPATCH ====================
  {
    id: 'em-01',
    domain: 'emergency',
    tag: 'Location',
    en: '911, what is the exact address of your emergency?',
    es: '911, ¿cuál es la dirección exacta de su emergencia?'
  },
  {
    id: 'em-02',
    domain: 'emergency',
    tag: 'Location',
    en: 'What are the nearest cross streets, landmarks, or apartment number and gate code?',
    es: '¿Cuáles son las calles transversales, puntos de referencia, número de apartamento o código del portón más cercanos?'
  },
  {
    id: 'em-03',
    domain: 'emergency',
    tag: 'Control',
    en: 'Stay on the line with me. Help is already on the way.',
    es: 'Quédese en la línea conmigo. La ayuda ya está en camino.'
  },
  {
    id: 'em-04',
    domain: 'emergency',
    tag: 'Location',
    en: 'What is the best callback number in case we get disconnected?',
    es: '¿Cuál es el mejor número para devolverle la llamada en caso de que se corte?'
  },
  {
    id: 'em-05',
    domain: 'emergency',
    tag: 'Medical Triage',
    en: 'Is the person conscious? Are they breathing normally or just gasping?',
    es: '¿La persona está consciente? ¿Está respirando normalmente o solo jadeando?'
  },
  {
    id: 'em-06',
    domain: 'emergency',
    tag: 'CPR',
    en: 'Lay them flat on their back on a hard surface. Place the heel of your hand in the center of the chest and push hard and fast.',
    es: 'Acuéstelo boca arriba sobre una superficie firme. Coloque la base de la palma en el centro del pecho y presione fuerte y rápido.'
  },
  {
    id: 'em-07',
    domain: 'emergency',
    tag: 'Bleeding',
    en: 'Take a clean cloth or towel and apply firm, continuous direct pressure to the bleeding wound.',
    es: 'Tome un paño o toalla limpia y aplique presión directa firme y continua sobre la herida que sangra.'
  },
  {
    id: 'em-08',
    domain: 'emergency',
    tag: 'Trauma',
    en: 'Do not move the person if you suspect a neck or back injury, unless they are in immediate danger of fire.',
    es: 'No mueva a la persona si sospecha una lesión en el cuello o la espalda, a menos que corra peligro inmediato de incendio.'
  },
  {
    id: 'em-09',
    domain: 'emergency',
    tag: 'Overdose',
    en: 'If you have Narcan (naloxone) available, spray it into one nostril right away.',
    es: 'Si tiene Narcan (naloxona) disponible, rocíelo en una fosa nasal de inmediato.'
  },
  {
    id: 'em-10',
    domain: 'emergency',
    tag: 'Police / Safety',
    en: 'Are there any weapons involved? Is the suspect still on scene or which way did they go?',
    es: '¿Hay armas involucradas? ¿El sospechoso sigue en el lugar o en qué dirección se fue?'
  },
  {
    id: 'em-11',
    domain: 'emergency',
    tag: 'Suspect',
    en: 'Can you describe what they look like, what they are wearing, and the vehicle make, color, or license plate?',
    es: '¿Puede describir cómo es físicamente, qué ropa lleva puesta y la marca, color o placa del vehículo?'
  },
  {
    id: 'em-12',
    domain: 'emergency',
    tag: 'Fire / Gas',
    en: 'Get everyone out of the building immediately and move away from the house. Do not turn lights on or off.',
    es: 'Saque a todos del edificio de inmediato y aléjese de la casa. No encienda ni apague interruptores de luz.'
  },
  {
    id: 'em-13',
    domain: 'emergency',
    tag: 'Arrival',
    en: 'If it is safe, unlock the front door, turn on the porch light, and secure any pets.',
    es: 'Si es seguro hacerlo, quite el seguro de la puerta principal, encienda la luz exterior y asegure a las mascotas.'
  },

  // ==================== DOCTORS, CLINICS & HOSPITALS ====================
  {
    id: 'md-01',
    domain: 'medical',
    tag: 'Interpreter Protocol',
    en: 'Hello, I am your Spanish interpreter. Everything said today will remain confidential and be interpreted accurately and completely.',
    es: 'Hola, soy su intérprete de español. Todo lo que se diga hoy será confidencial y se interpretará de manera fiel y completa.'
  },
  {
    id: 'md-02',
    domain: 'medical',
    tag: 'Verification',
    en: 'Can you please confirm your full name and date of birth?',
    es: '¿Puede confirmar por favor su nombre completo y fecha de nacimiento?'
  },
  {
    id: 'md-03',
    domain: 'medical',
    tag: 'Triage',
    en: 'What brings you in today? When did your symptoms start, and have they gotten better or worse?',
    es: '¿Cuál es el motivo de su consulta hoy? ¿Cuándo comenzaron sus síntomas y han mejorado o empeorado?'
  },
  {
    id: 'md-04',
    domain: 'medical',
    tag: 'Pain Scale',
    en: 'On a scale from 0 to 10—where 0 is no pain and 10 is the worst pain imaginable—how severe is your pain?',
    es: 'En una escala del 0 al 10 —donde 0 es sin dolor y 10 es el peor dolor imaginable— ¿qué tan fuerte es su dolor?'
  },
  {
    id: 'md-05',
    domain: 'medical',
    tag: 'Safety / Allergies',
    en: 'Do you have any allergies to medications, foods, latex, or contrast dye? What happens when you react?',
    es: '¿Tiene alguna alergia a medicamentos, alimentos, látex o medio de contraste? ¿Qué reacción presenta?'
  },
  {
    id: 'md-06',
    domain: 'medical',
    tag: 'Prep / Fasting',
    en: 'Do not eat or drink anything after midnight before your procedure. You may take approved morning pills with a small sip of water.',
    es: 'No coma ni beba nada después de la medianoche antes de su procedimiento. Puede tomar las pastillas aprobadas con un pequeño sorbo de agua.'
  },
  {
    id: 'md-07',
    domain: 'medical',
    tag: 'Consent',
    en: 'Before you sign the informed consent form, do you understand the risks, benefits, and alternatives, and do you have any questions?',
    es: 'Antes de firmar el formulario de consentimiento informado, ¿entiende los riesgos, beneficios y alternativas, y tiene alguna pregunta?'
  },
  {
    id: 'md-08',
    domain: 'medical',
    tag: 'Medication',
    en: 'Take one tablet by mouth twice a day with food, and finish the entire prescription even if you start feeling better.',
    es: 'Tome una tableta por vía oral dos veces al día con comida y termine todo el tratamiento aunque empiece a sentirse mejor.'
  },
  {
    id: 'md-09',
    domain: 'medical',
    tag: 'Discharge Red Flags',
    en: 'Go to the emergency room immediately if you develop chest pain, shortness of breath, high fever, heavy bleeding, or worsening swelling.',
    es: 'Acuda a la sala de emergencias de inmediato si presenta dolor de pecho, falta de aire, fiebre alta, sangrado abundante o hinchazón que empeora.'
  },
  {
    id: 'md-10',
    domain: 'medical',
    tag: 'Follow-Up',
    en: 'Please schedule a follow-up appointment with your primary care doctor within 7 days and bring your discharge papers.',
    es: 'Por favor programe una cita de seguimiento con su médico de cabecera dentro de 7 días y lleve sus papeles de alta.'
  },
  {
    id: 'md-11',
    domain: 'medical',
    tag: 'Billing / Aid',
    en: 'You can speak with financial counseling about a sliding fee scale, charity care, or an interest-free payment plan.',
    es: 'Puede hablar con asesoría financiera sobre la escala de tarifas según ingresos, asistencia financiera hospitalaria o un plan de pagos sin intereses.'
  },

  // ==================== UTILITY COMPANIES ====================
  {
    id: 'ut-01',
    domain: 'utilities',
    tag: 'Verification',
    en: 'May I verify your account number, service address, and the last four digits of your Social Security number?',
    es: '¿Puedo verificar su número de cuenta, dirección de servicio y los últimos cuatro dígitos de su número de Seguro Social?'
  },
  {
    id: 'ut-02',
    domain: 'utilities',
    tag: 'Shut-Off',
    en: 'Your account has a past due balance and is scheduled for disconnection unless a payment or payment arrangement is made.',
    es: 'Su cuenta tiene un saldo vencido y está programada para desconexión a menos que realice un pago o establezca un acuerdo de pago.'
  },
  {
    id: 'ut-03',
    domain: 'utilities',
    tag: 'Payment Plan',
    en: 'We can set up a payment arrangement today with a down payment, and spread the remaining arrears over future monthly bills.',
    es: 'Podemos establecer un acuerdo de pago hoy con un pago inicial y dividir los atrasos restantes en sus próximas facturas mensuales.'
  },
  {
    id: 'ut-04',
    domain: 'utilities',
    tag: 'Budget Billing',
    en: 'Budget billing averages your yearly energy usage so you pay a predictable fixed amount each month.',
    es: 'La facturación fija promedia su consumo anual de energía para que pague un monto predecible cada mes.'
  },
  {
    id: 'ut-05',
    domain: 'utilities',
    tag: 'LIHEAP / Aid',
    en: 'If you applied for LIHEAP energy assistance, please ask the agency to submit a pledge letter to place a hold on disconnection.',
    es: 'Si solicitó la asistencia de energía LIHEAP, pida a la agencia que envíe una carta de compromiso para pausar la desconexión.'
  },
  {
    id: 'ut-06',
    domain: 'utilities',
    tag: 'Medical Protection',
    en: 'Does anyone in the household rely on electrical medical life-support equipment? Your doctor can submit a medical certification form.',
    es: '¿Alguien en el hogar depende de equipo médico eléctrico de soporte vital? Su médico puede enviar un formulario de certificación médica.'
  },
  {
    id: 'ut-07',
    domain: 'utilities',
    tag: 'Outage',
    en: 'There is a confirmed power outage in your area. Crews have been dispatched and the estimated restoration time is…',
    es: 'Hay un corte de luz confirmado en su zona. Ya se enviaron cuadrillas y la hora estimada de restablecimiento es…'
  },
  {
    id: 'ut-08',
    domain: 'utilities',
    tag: 'Meter Reading',
    en: 'Your last statement was based on an estimated meter reading. Once we obtain an actual reading, your bill will be adjusted.',
    es: 'Su último estado de cuenta se basó en una lectura estimada del medidor. Cuando obtengamos una lectura real, se ajustará su factura.'
  },
  {
    id: 'ut-09',
    domain: 'utilities',
    tag: 'Reconnection',
    en: 'After your payment clears, please make sure your main breaker is off and an adult is home if gas pilot lights need to be relit.',
    es: 'Después de acreditarse el pago, asegúrese de que el interruptor principal esté apagado y haya un adulto en casa si hay que volver a encender los pilotos de gas.'
  },
  {
    id: 'ut-10',
    domain: 'utilities',
    tag: 'Gas Safety',
    en: 'If you smell rotten eggs or suspect a gas leak, leave the premises immediately without using phones or light switches inside, and call 911 or our emergency line from outside.',
    es: 'Si huele a huevo podrido o sospecha una fuga de gas, salga del lugar de inmediato sin usar teléfonos ni interruptores adentro y llame al 911 o a nuestra línea de emergencia desde afuera.'
  },

  // ==================== HEALTH CARE INSURANCE ====================
  {
    id: 'hi-01',
    domain: 'health_insurance',
    tag: 'Verification',
    en: 'For HIPAA verification, may I have your member ID, date of birth, and current mailing address?',
    es: 'Para la verificación de privacidad HIPAA, ¿me puede dar su número de miembro, fecha de nacimiento y dirección postal actual?'
  },
  {
    id: 'hi-02',
    domain: 'health_insurance',
    tag: 'Cost-Sharing',
    en: 'You must meet your annual deductible first; after that, your plan pays 80% and you pay 20% coinsurance until you reach your out-of-pocket maximum.',
    es: 'Primero debe cubrir su deducible anual; después de eso, su plan paga el 80 % y usted paga el 20 % de coseguro hasta alcanzar su límite máximo de gastos de bolsillo.'
  },
  {
    id: 'hi-03',
    domain: 'health_insurance',
    tag: 'Prior Auth',
    en: 'This procedure requires prior authorization from your doctor to confirm medical necessity before the plan will cover it.',
    es: 'Este procedimiento requiere autorización previa de su médico para confirmar la necesidad médica antes de que el plan lo cubra.'
  },
  {
    id: 'hi-04',
    domain: 'health_insurance',
    tag: 'Network',
    en: 'That doctor is out-of-network. Choosing an in-network provider will significantly lower your out-of-pocket cost.',
    es: 'Ese médico está fuera de la red. Elegir un proveedor dentro de la red reducirá considerablemente sus gastos de bolsillo.'
  },
  {
    id: 'hi-05',
    domain: 'health_insurance',
    tag: 'EOB',
    en: 'The Explanation of Benefits (EOB) shows how we processed your claim—it is not a bill. Please wait for the provider statement.',
    es: 'La Explicación de Beneficios (EOB) muestra cómo procesamos su reclamo; no es una factura. Espere el estado de cuenta del proveedor.'
  },
  {
    id: 'hi-06',
    domain: 'health_insurance',
    tag: 'Denial / Appeal',
    en: 'Your claim was denied. You have the right to file an internal appeal within 180 days with supporting documentation from your doctor.',
    es: 'Su reclamo fue denegado. Tiene derecho a presentar una apelación interna dentro de los 180 días con documentación de respaldo de su médico.'
  },
  {
    id: 'hi-07',
    domain: 'health_insurance',
    tag: 'Formulary',
    en: 'That brand-name medication is not on our formulary, but the generic equivalent is covered—or your doctor may request a formulary exception.',
    es: 'Ese medicamento de marca no está en nuestro formulario, pero el equivalente genérico sí está cubierto, o su médico puede pedir una excepción.'
  },
  {
    id: 'hi-08',
    domain: 'health_insurance',
    tag: 'COB',
    en: 'We need to update your Coordination of Benefits to verify whether you have any other active health insurance.',
    es: 'Necesitamos actualizar su Coordinación de Beneficios para verificar si tiene algún otro seguro médico activo.'
  },
  {
    id: 'hi-09',
    domain: 'health_insurance',
    tag: 'Enrollment',
    en: 'Outside of Open Enrollment, you can enroll during a Special Enrollment Period within 60 days of a Qualifying Life Event.',
    es: 'Fuera del período de inscripción abierta, puede inscribirse durante un período especial dentro de los 60 días posteriores a un evento de vida calificado.'
  },

  // ==================== AUTO INSURANCE ====================
  {
    id: 'ai-01',
    domain: 'auto_insurance',
    tag: 'Safety First',
    en: 'First, is everyone safe and was anyone injured in the accident? Is your vehicle drivable or do you need a tow?',
    es: 'Primero, ¿están todos a salvo y hubo algún herido en el accidente? ¿Su vehículo se puede conducir o necesita una grúa?'
  },
  {
    id: 'ai-02',
    domain: 'auto_insurance',
    tag: 'FNOL / Facts',
    en: 'Please tell me the date of loss, exact location, weather conditions, and how the collision happened.',
    es: 'Por favor dígame la fecha del siniestro, la ubicación exacta, las condiciones del clima y cómo ocurrió la colisión.'
  },
  {
    id: 'ai-03',
    domain: 'auto_insurance',
    tag: 'Police / Other Party',
    en: 'Was a police report filed? Do you have the report number and the other driver name, license plate, and insurance information?',
    es: '¿Se levantó un informe policial? ¿Tiene el número de reporte y el nombre, placa e información de seguro del otro conductor?'
  },
  {
    id: 'ai-04',
    domain: 'auto_insurance',
    tag: 'Recorded Statement',
    en: 'Do I have your permission to record this statement regarding the accident? Please answer clearly in your own words.',
    es: '¿Tengo su permiso para grabar esta declaración sobre el accidente? Por favor responda con claridad en sus propias palabras.'
  },
  {
    id: 'ai-05',
    domain: 'auto_insurance',
    tag: 'Deductible & Subrogation',
    en: 'Your collision deductible applies when we repair your car; if the other driver is found at fault, we will pursue subrogation to try to recover it.',
    es: 'Su deducible de colisión aplica cuando reparamos su auto; si se determina que el otro conductor tuvo la culpa, iniciaremos una subrogación para intentar recuperarlo.'
  },
  {
    id: 'ai-06',
    domain: 'auto_insurance',
    tag: 'Coverage Clarification',
    en: 'Liability coverage only pays for injuries and property damage you cause to others; collision and comprehensive cover damage to your own vehicle.',
    es: 'La cobertura de responsabilidad civil solo paga lesiones y daños que usted cause a terceros; colisión y comprensiva cubren los daños a su propio vehículo.'
  },
  {
    id: 'ai-07',
    domain: 'auto_insurance',
    tag: 'Total Loss',
    en: 'Because repair costs exceed the vehicle value, it has been declared a total loss; our settlement is based on Actual Cash Value minus your deductible.',
    es: 'Debido a que el costo de reparación supera el valor del vehículo, fue declarado pérdida total; la indemnización se basa en el valor real en efectivo menos su deducible.'
  },
  {
    id: 'ai-08',
    domain: 'auto_insurance',
    tag: 'Lienholder',
    en: 'If there is a lienholder on your vehicle, we pay the remaining loan balance to the lender first, and any remainder goes to you.',
    es: 'Si existe un acreedor prendario en su vehículo, primero pagamos el saldo restante del préstamo a la financiera y cualquier excedente se le entrega a usted.'
  },
  {
    id: 'ai-09',
    domain: 'auto_insurance',
    tag: 'Policy Lapse',
    en: 'To reinstate your lapsed policy, we need the past-due payment and a signed statement of no loss confirming no accidents occurred during the gap.',
    es: 'Para restablecer su póliza vencida, necesitamos el pago atrasado y una declaración firmada de ausencia de siniestros confirmando que no hubo accidentes durante la interrupción.'
  },

  // ==================== WELFARE & SOCIAL SERVICES ====================
  {
    id: 'wf-01',
    domain: 'welfare',
    tag: 'Household',
    en: 'How many people live at your address, and which ones purchase and prepare meals together?',
    es: '¿Cuántas personas viven en su domicilio y quiénes compran y preparan alimentos juntos?'
  },
  {
    id: 'wf-02',
    domain: 'welfare',
    tag: 'Income Verification',
    en: 'Please report your gross income before taxes, and submit pay stubs for the last 30 days or a signed employer statement.',
    es: 'Por favor informe su ingreso bruto antes de impuestos y entregue los talones de pago de los últimos 30 días o una carta firmada de su empleador.'
  },
  {
    id: 'wf-03',
    domain: 'welfare',
    tag: 'Recertification',
    en: 'Your SNAP and Medicaid benefits are due for recertification. Submit all requested verifications by the deadline so your benefits are not interrupted.',
    es: 'Sus beneficios de SNAP y Medicaid requieren recertificación. Entregue todas las verificaciones solicitadas antes de la fecha límite para evitar que se interrumpan.'
  },
  {
    id: 'wf-04',
    domain: 'welfare',
    tag: 'Change Reporting',
    en: 'You must report any change in household income, employment, address, or family size within 10 days.',
    es: 'Debe reportar cualquier cambio en los ingresos del hogar, empleo, dirección o tamaño de la familia dentro de los 10 días.'
  },
  {
    id: 'wf-05',
    domain: 'welfare',
    tag: 'Fair Hearing',
    en: 'If you disagree with this Notice of Action, you have the right to request a fair hearing before an Administrative Law Judge.',
    es: 'Si no está de acuerdo con este Aviso de Acción, tiene derecho a solicitar una audiencia imparcial ante un juez de derecho administrativo.'
  },
  {
    id: 'wf-06',
    domain: 'welfare',
    tag: 'Overpayment',
    en: 'An overpayment occurred on your case; you may repay it in installments or through monthly recoupment from ongoing benefits.',
    es: 'Se produjo un sobrepago en su caso; puede reembolsarlo en cuotas o mediante un descuento mensual de sus beneficios futuros.'
  },
  {
    id: 'wf-07',
    domain: 'welfare',
    tag: 'EBT',
    en: 'Your replacement EBT card will arrive by mail in 7 to 10 business days. Never share your PIN to protect against card skimming.',
    es: 'Su tarjeta EBT de reemplazo llegará por correo en 7 a 10 días hábiles. Nunca comparta su PIN para protegerse contra la clonación de tarjetas.'
  },
  {
    id: 'wf-08',
    domain: 'welfare',
    tag: 'Work Rules / Good Cause',
    en: 'Let your caseworker know right away if you have a medical condition, pregnancy, disability, or childcare barrier that qualifies for an exemption or good cause.',
    es: 'Avise de inmediato a su trabajador de casos si tiene una condición médica, embarazo, discapacidad o falta de cuidado infantil que califique para una exención o causa justificada.'
  },

  // ==================== COURTS & LEGAL ====================
  {
    id: 'ct-01',
    domain: 'court',
    tag: 'Interpreter Oath',
    en: 'I solemnly swear (or affirm) that I will interpret accurately, completely, and impartially from English into Spanish and from Spanish into English.',
    es: 'Juro (o afirmo) solemnemente interpretar de manera fiel, completa e imparcial del inglés al español y del español al inglés.'
  },
  {
    id: 'ct-02',
    domain: 'court',
    tag: 'Witness Oath',
    en: 'Do you swear or affirm that the testimony you are about to give is the truth, the whole truth, and nothing but the truth?',
    es: '¿Jura o afirma que el testimonio que está a punto de dar es la verdad, toda la verdad y nada más que la verdad?'
  },
  {
    id: 'ct-03',
    domain: 'court',
    tag: 'Record',
    en: 'Please state and spell your full legal name for the court record, and speak clearly one at a time.',
    es: 'Por favor diga y deletree su nombre legal completo para el registro del tribunal y hable con claridad, una persona a la vez.'
  },
  {
    id: 'ct-04',
    domain: 'court',
    tag: 'Miranda Rights',
    en: 'You have the right to remain silent. Anything you say can and will be used against you in a court of law. You have the right to an attorney; if you cannot afford one, one will be appointed for you.',
    es: 'Tiene derecho a guardar silencio. Todo lo que diga puede y será usado en su contra ante un tribunal. Tiene derecho a un abogado; si no puede pagarlo, se le asignará uno de oficio.'
  },
  {
    id: 'ct-05',
    domain: 'court',
    tag: 'Arraignment / Plea',
    en: 'Do you understand the charges against you? How do you plead: guilty, not guilty, or no contest?',
    es: '¿Entiende los cargos en su contra? ¿Cómo se declara: culpable, no culpable o sin oposición (nolo contendere)?'
  },
  {
    id: 'ct-06',
    domain: 'court',
    tag: 'Public Defender',
    en: 'Do you wish to apply for a court-appointed public defender, hire a private attorney, or represent yourself (pro se)?',
    es: '¿Desea solicitar un defensor público asignado por el tribunal, contratar un abogado privado o representarse a sí mismo (por derecho propio)?'
  },
  {
    id: 'ct-07',
    domain: 'court',
    tag: 'FTA / Bench Warrant',
    en: 'Your next court date is scheduled for… Failure to appear on time may result in a bench warrant for your arrest and forfeiture of bail.',
    es: 'Su próxima audiencia está programada para… No comparecer puntualmente puede resultar en una orden judicial de arresto y la pérdida de la fianza.'
  },
  {
    id: 'ct-08',
    domain: 'court',
    tag: 'Restraining Order',
    en: 'A restraining order is in effect. You must have no direct or indirect contact and stay at least 100 yards away from the protected person, their home, and workplace.',
    es: 'Hay una orden de restricción vigente. No debe tener ningún contacto directo ni indirecto y debe mantenerse al menos a 100 yardas de la persona protegida, su hogar y su lugar de trabajo.'
  },
  {
    id: 'ct-09',
    domain: 'court',
    tag: 'Eviction / Housing',
    en: 'You have the right to file a written answer before the deadline so the court does not enter a default judgment against you.',
    es: 'Tiene derecho a presentar una respuesta por escrito antes de la fecha límite para que el tribunal no dicte un fallo en rebeldía en su contra.'
  },
  {
    id: 'ct-10',
    domain: 'court',
    tag: 'Probation',
    en: 'Violating any condition of your probation—including missed check-ins, unpaid restitution, or a new arrest—can result in revocation and jail time.',
    es: 'Incumplir cualquier condición de su libertad condicional —incluyendo faltar a citas, no pagar la restitución o un nuevo arresto— puede resultar en revocación y cárcel.'
  }
];
