/**
 * Fuente de Verdad Institucional de Microfinanciera Cruse, S.A. de C.V. SOFOM E.N.R.
 * Conforme a la Regla 2 (HRU) y Guardrails 2, 3 y 4 (CRUSE-APO-2026-051)
 */
import { CompanyInfo, LoanProduct, RequirementItem, PrivacyNoticeData } from '../types';

export const COMPANY_INFO: CompanyInfo = {
  name: "Microfinanciera Cruse, S.A. de C.V. SOFOM E.N.R.",
  shortName: "Microfinanciera Cruse",
  tagline: "Un modelo ágil, seguro y sin fricciones para instituciones afiliadas",
  foundedYear: 2010,
  hqCity: "Chihuahua, Chihuahua",
  address: "Vía Citadela #5710 Interior #401, Edificio Quorum, Col. Saucito, CP 31110, Chihuahua, Chih.",
  officePhone: "(614) 411-15-44",
  cellPhone: "(614) 184-58-49",
  promoterWhatsappE164: "526141965449",
  promoterWhatsappDisplay: "(614) 196-54-49",
  promoterContactName: "Srita. Alma — Coordinación de Promotores en Campo",
  email: "contacto@cruse.com.mx",
  website: "https://cruse.com.mx",
  businessHours: "Lunes a Viernes de 8:00 a 15:00 hrs",
  qualityCertification: "Microfinanciera Cruse, S.A. de C.V. SOFOM E.N.R.",
  primaryAgreements: [
    "Supremo Tribunal de Justicia del Estado de Chihuahua (Trabajadores Activos Sindicalizados y de Confianza)",
    "Sindicato de Trabajadores al Servicio del Gobierno del Estado (STSGECH) y Delegados Sindicales Municipales",
    "Agrupación de los Jubilados y Pensionados al Servicio de Gobierno del Estado de Chihuahua",
  ],
  unionOfficeContact: {
    title: "Atención a Trabajadores Sindicalizados — Departamento de Prestaciones Económicas",
    venueName: "Salón Pinos Altos (Sede Sindical STSGECH)",
    address: "Calle Laguna de Bustillos, Quinta Etapa San Felipe, C.P. 31203, Chihuahua, Chih.",
    phones: ["614 607 7301", "614 141 2503"],
  },
  uneContact: {
    title: "Titular de la Unidad Especializada de Atención a Usuarios (UNE) / Oficial de Cumplimiento",
    email: "gerardo.olvera@cruse.com.mx",
    phone: "(614) 411-15-44 / (614) 184-58-49",
    address: "Vía Citadela #5710 Interior #401, Edificio Quorum, Col. Saucito, CP 31110, Chihuahua, Chih.",
    city: "Chihuahua, Chihuahua",
  },
};

export const LOAN_PRODUCTS: LoanProduct[] = [
  {
    id: "normal",
    name: "Crédito Normal",
    tagline: "Financiamiento consolidado de mediano plazo para proyectos y patrimonio familiar",
    minAmount: 10000,
    maxAmount: 500000,
    terms: [24, 48, 72],
    monthlyTerms: [12, 24, 36],
    interestRateText: "1.9792% quincenal fija sin IVA (47.50% anual nominal)",
    annualRatePercentText: "47.50%",
    nominalRateFortnightly: 0.0197916667,
    nominalRateMonthly: 0.0395833333,
    annualRate: 0.475,
    catInformativePercent: 60.06,
    lifeInsuranceFortnightly: 22.85,
    lifeInsuranceCoverageMxn: 35000,
    openingCommissionPercent: 0,
    requiresProofOfAddress: true,
    requiresCreditBureau: false,
    disbursementTime: "< 24 horas posteriores a la firma de documentos Cruse",
  },
  {
    id: "express",
    name: "Crédito Express",
    tagline: "Liquidez inmediata descontada por nómina sin aval, con dispersión SPEI posterior a la firma de formatos",
    minAmount: 1000,
    maxAmount: 20000,
    terms: [6, 14, 20],
    monthlyTerms: [3, 7, 10],
    interestRateText: "3.3333% quincenal fija sin IVA (80.00% anual nominal)",
    annualRatePercentText: "80.00%",
    nominalRateFortnightly: 0.0333333333,
    nominalRateMonthly: 0.0666666667,
    annualRate: 0.80,
    catInformativePercent: 119.67,
    lifeInsuranceFortnightly: 0,
    lifeInsuranceCoverageMxn: 0,
    openingCommissionPercent: 0,
    requiresProofOfAddress: false,
    requiresCreditBureau: false,
    disbursementTime: "< 2 horas vía SPEI posteriores a la firma de documentos Cruse",
  },
];

export const REQUIREMENTS_DATA: RequirementItem[] = [
  {
    id: "req-id",
    title: "2 Copias de Identificación Oficial",
    description: "Credencial para votar (INE/IFE) vigente o Pasaporte mexicano vigente con fotografía clara y legible.",
    copies: 2,
    appliesTo: "all",
    icon: "id",
  },
  {
    id: "req-receipt",
    title: "1 Copia de Recibo de Nómina",
    description: "Último talón de pago donde se aprecie claramente el desglose de percepciones y deducciones.",
    copies: 1,
    appliesTo: "all",
    icon: "receipt",
  },
  {
    id: "req-proof",
    title: "1 Copia de Comprobante de Domicilio",
    description: "Recibo reciente de CFE, agua potable o impuesto predial no mayor a 3 meses de antigüedad.",
    copies: 1,
    appliesTo: "normal",
    icon: "home",
  },
  {
    id: "req-formats",
    title: "Firma de Formatos Cruse y Autorización de Descuento",
    description: "Suscripción presencial de los Formatos Oficiales Cruse y la Carta de Autorización de Descuento de su Dependencia.",
    copies: 1,
    appliesTo: "all",
    icon: "signature",
  },
];

export const FAQ_CHAT_PROMPTS = [
  {
    title: "¿Cuánto es lo máximo que me pueden descontar?",
    prompt: "¿Si gano $12,000 quincenales, cuánto es lo máximo que me pueden descontar por nómina?",
    answer: "En estricto apego al convenio institucional aplicable (y al Art. 110 Fracc. IV de la LFT sobre el excedente del salario mínimo en convenios privados), el descuento periódico máximo jamás excede el 30% de tu capacidad de pago ($3,600.00 quincenales para un ingreso neto libre de $12,000.00 en convenio estatal).",
  },
  {
    title: "¿Cuáles son los requisitos y dónde firmo?",
    prompt: "¿Qué documentos necesito y a dónde acudo a firmar mi solicitud?",
    answer: "Requieres 2 copias de INE vigente, 1 copia de tu último recibo de nómina, 1 comprobante de domicilio reciente (< 3 meses para Crédito Normal), y la firma de los Formatos Cruse más la Autorización de Descuento de tu Dependencia. Para indicarte tu sede exacta de firma, por favor indícanos: ¿en qué dependencia trabajas y eres trabajador sindicalizado (o jubilado/pensionado) o personal de confianza?",
  },
  {
    title: "¿Cómo opera el seguro de vida incluido?",
    prompt: "¿Qué cobertura tiene el seguro de vida de mi crédito?",
    answer: "Tu Crédito Normal (trabajadores activos) incluye una póliza institucional de Seguro de Vida por $35,000.00 MXN ($22.85 quincenales o $45.70 mensuales integrados en tu cuota). En caso de fallecimiento, liquida el saldo deudor del préstamo y entrega el remanente a tus beneficiarios designados.",
  },
  {
    title: "¿Cuándo se deposita mi crédito vía SPEI?",
    prompt: "¿En cuánto tiempo recibo mi transferencia y cobran comisión por apertura?",
    answer: "¡Cero comisión por apertura! Recibes el 100% del monto autorizado vía transferencia SPEI una vez recabadas las firmas autógrafas de tus Formatos Cruse y la Autorización de Descuento de tu Dependencia.",
  },
];

export const PRIVACY_NOTICE_LFPDPPP: PrivacyNoticeData = {
  documentId: "CRUSE-LFPDPPP-2026-V6",
  title: "Aviso de Privacidad Integral",
  subtitle: "Protección de Datos Personales en Posesión de los Particulares (LFPDPPP)",
  lastUpdated: "Diciembre 2026",
  legalFramework:
    "Artículos 6, 8, 9, 11, 15, 16, 17, 19, 21, 22, 26, 28 y 36 de la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), Lineamientos de la Secretaría Anticorrupción y Buen Gobierno y disposiciones aplicables de la CONDUSEF y CNBV (Art. 95 Bis LGOAAC).",
  responsibleEntity: COMPANY_INFO.name,
  responsibleAddress: COMPANY_INFO.address,
  uneEmail: COMPANY_INFO.email,
  unePhone: COMPANY_INFO.uneContact.phone,
  clauses: [
    {
      id: "responsable",
      number: "I",
      title: "Identidad y Domicilio del Responsable",
      content: `${COMPANY_INFO.name}, constituida conforme a las leyes mexicanas como Sociedad Financiera de Objeto Múltiple, Entidad No Regulada, con domicilio convencional para oír y recibir notificaciones en ${COMPANY_INFO.address}, es el Responsable del tratamiento, uso, almacenamiento y protección de sus datos personales sensibles, patrimoniales y/o financieros.`,
      highlights: [
        `Razón Social: ${COMPANY_INFO.name}`,
        `Domicilio Fiscal y Operativo (y Domicilio de la UNE): ${COMPANY_INFO.address}`,
        `Teléfono Institucional: ${COMPANY_INFO.officePhone} / Cel. ${COMPANY_INFO.cellPhone}`,
      ],
    },
    {
      id: "datos-recabados",
      number: "II",
      title: "Datos Personales Sensibles, Patrimoniales y/o Financieros Sometidos a Tratamiento",
      content:
        "Para el otorgamiento, originación y administración de créditos con descuento vía nómina gubernamental, recabamos datos personales sensibles, patrimoniales y/o financieros consistentes en: (1) Datos de identificación oficial (nombre completo, CURP, RFC, clave de elector INE/IFE, firma autógrafa en Formatos Cruse y Autorización de Descuento); (2) Datos de contacto (domicilio particular, teléfono móvil para autenticación de doble factor 2FA vía SMS y correo electrónico); (3) Datos laborales, patrimoniales y financieros (dependencia o convenio de adscripción, número de empleado, recibos de nómina, percepciones, deducciones, historial crediticio y CLABE interbancaria para dispersión SPEI posterior a la firma contractual); y (4) Datos personales sensibles estrictamente limitados a la afiliación sindical necesaria para aplicar el convenio de descuento vía nómina y, en su caso, la información requerida para la póliza de seguro de vida asociada al crédito (Art. 3 Fracc. VI y Art. 9 LFPDPPP). No recabamos datos sobre origen étnico, religión, ideología ni afiliación política.",
    },
    {
      id: "finalidades",
      number: "III",
      title: "Finalidades Primarias y Secundarias del Tratamiento",
      content:
        "Finalidades Primarias (necesarias para la relación jurídica): Verificar y confirmar su identidad; realizar consultas ante Sociedades de Información Crediticia (SIC); evaluar su capacidad real de pago bajo el límite de protección salarial (máximo 30% conforme al convenio institucional de retención aplicable o al Art. 110 Fracc. IV LFT sobre el excedente del salario mínimo en sector privado); formalizar los formatos de crédito de nómina, la autorización de descuento de su dependencia y la póliza de seguro de vida asociada; ejecutar la dispersión de fondos vía SPEI posterior a la firma de documentos; operar el sistema de administración de cartera, consulta de saldos y conciliación periódica de retenciones; gestionar cobranza extrajudicial y judicial; negociar, ceder o afectar derechos de crédito o pagarés para fondeo institucional como SOFOM E.N.R.; y dar cumplimiento a las obligaciones de Prevención de Lavado de Dinero y Financiamiento al Terrorismo (PLD/FT) ante la CNBV conforme al Artículo 95 Bis de la LGOAAC. Finalidades Secundarias: Envío de notificaciones informativas sobre renovación o liquidación anticipada sin penalización.",
    },
    {
      id: "seguridad-cifrado",
      number: "IV",
      title: "Medidas de Seguridad Criptográfica y Protocolos Zero-PII",
      content:
        "En cumplimiento del artículo 19 de la LFPDPPP, sus documentos e información confidencial (INE, recibos de nómina, CURP y RFC) son protegidos mediante Cifrado de Sobre (Envelope Encryption AES-GCM de 256 bits con llaves DEK envueltas por KEK rotativas) tanto en tránsito como en reposo. Las búsquedas operativas se realizan mediante Blind Indexing criptográfico (HMAC-SHA256) sin desencriptar la base de datos. En capturas móviles de campo se aplica el protocolo Zero-PII Post-Ack (purga automática e irreversible de imágenes temporales en el dispositivo tras el acuse del servidor), y todo acceso queda asentado en una Bitácora Forense Inmutable (WORM con cadena Merkle SHA-256) con retención regulatoria mínima de 10 años conforme a las DCG del Art. 95 Bis de la LGOAAC / CNBV. Asimismo, Microfinanciera Cruse nunca solicita ni transmite fotografías de identificaciones oficiales ni datos patrimoniales sin cifrar a través de WhatsApp.",
      highlights: [
        "Cifrado en Reposo y Tránsito: AES-GCM-256 (Envelope Encryption KEK/DEK)",
        "Búsqueda Ciega sin Exposición: Blind Indexing HMAC-SHA256 para CURP y RFC",
        "Higiene en Dispositivos de Campo: Protocolo Zero-PII Post-Ack y Bitácora WORM SHA-256",
      ],
    },
    {
      id: "derechos-arco-une",
      number: "V",
      title: "Ejercicio de Derechos ARCO, Plazo de Conservación y Unidad Especializada (UNE)",
      content:
        `Usted tiene derecho a conocer qué datos personales tenemos de usted, para qué los utilizamos y las condiciones del uso que les damos (Acceso); solicitar la corrección de su información (Rectificación); que la eliminemos de nuestros registros cuando considere que no está siendo utilizada adecuadamente (Cancelación); así como oponerse al uso de sus datos para fines específicos (Oposición), o revocar su consentimiento. Sus datos se conservarán por un plazo operativo general de 72 meses posteriores a la terminación del contrato, salvo que por obligación legal debamos conservarlos por un periodo mayor —incluyendo la retención regulatoria obligatoria mínima de 10 años en materia de PLD/FT conforme a las DCG del Art. 95 Bis de la LGOAAC / CNBV. Para ejercer sus Derechos ARCO o presentar consultas y reclamaciones, dirija su solicitud al correo oficial ${COMPANY_INFO.email} o acuda a nuestra Unidad Especializada de Atención a Usuarios (UNE) en ${COMPANY_INFO.uneContact.address}, recibiendo respuesta en un plazo máximo de 20 días hábiles conforme al artículo 32 de la LFPDPPP.`,
      highlights: [
        `Correo Oficial Derechos ARCO / Aviso de Privacidad: ${COMPANY_INFO.email}`,
        `Atención UNE / Oficial de Cumplimiento: ${COMPANY_INFO.uneContact.title} (${COMPANY_INFO.uneContact.email})`,
        `Domicilio Físico UNE: ${COMPANY_INFO.uneContact.address}`,
        `Plazo de Conservación: 72 meses post-contrato (10 años por mandato legal CNBV / PLD-FT)`,
        `Teléfonos UNE: ${COMPANY_INFO.uneContact.phone} (${COMPANY_INFO.businessHours})`,
      ],
    },
    {
      id: "supervision-condusef-buen-gobierno",
      number: "VI",
      title: "Transferencias Legales, Supervisión CONDUSEF y Secretaría Anticorrupción y Buen Gobierno",
      content:
        "Sus datos personales podrán ser transferidos en los supuestos previstos por los artículos 36 y 37 de la LFPDPPP: a la dependencia, sindicato o agrupación retenedora de nómina para la aplicación de descuentos autorizados; a la institución aseguradora para la cobertura del seguro de vida del crédito; a Sociedades de Información Crediticia (SIC); a instituciones fondeadoras, cesionarios o causahabientes en operaciones de cesión o negociación de derechos de crédito y pagarés propias de SOFOM E.N.R.; a beneficiarios designados; a despachos de cobranza judicial; y a las autoridades competentes (CNBV, SHCP/UIF y autoridades judiciales). Microfinanciera Cruse, S.A. de C.V. SOFOM E.N.R. se encuentra debidamente registrada y supervisada ante la Comisión Nacional para la Protección y Defensa de los Usuarios de Servicios Financieros (CONDUSEF — Sistema SIPRES, www.condusef.gob.mx). En caso de considerar vulnerado su derecho a la protección de datos personales, puede acudir ante la Secretaría Anticorrupción y Buen Gobierno (autoridad garante federal en materia de protección de datos personales).",
    },
  ],
};

// Saludo Inicial Oficial del Asistente IA (CRUSE-APO-2026-054 — Opción 3: Breve y ejecutiva)
export const AI_ASSISTANT_WELCOME_MESSAGE =
  "¡Bienvenido a Microfinanciera Cruse! Soy Alma, tu asistente inteligente. Para canalizar tu consulta al área correcta, por favor confírmame tu dependencia y tipo de plaza (sindicalizado, de confianza, jubilado o pensionado).";

// Pool Rotativo de Variaciones Conversacionales de Seguimiento Pre-Triaje (CRUSE-APO-2026-055 — Guardrails 1, 2 y 4)
// Ninguna variante repite AI_ASSISTANT_WELCOME_MESSAGE ni revela sedes físicas o teléfonos antes de completar el triaje.
export const TRIAGE_FOLLOWUP_VARIATION_POOL = [
  "¡Con todo gusto te brindo los detalles! En **Microfinanciera Cruse** contamos con **Crédito Normal** ($10,000 a $500,000 MXN, plazos de 24 a 72 quincenas) y **Crédito Express** ($1,000 a $20,000 MXN, plazos de 6 a 20 quincenas) vía descuento de nómina, **sin aval, con 0% de comisión por apertura** y cuidando siempre el tope de capacidad del **30% conforme a tu convenio institucional (o Art. 110 Fracc. IV LFT en convenios privados)**.\n\nPara indicarte los requisitos y el área exacta donde se gestiona tu convenio, ¿me podrías comentar **en qué dependencia trabajas y si tu plaza es sindicalizada, de confianza o eres jubilado/pensionado**?",
  "¡Claro que sí, estoy para ayudarte! Nuestros créditos de nómina (**Crédito Normal** hasta $500,000 MXN y **Crédito Express** hasta $20,000 MXN) operan con pagos fijos quincenales o mensuales, **0% comisión por apertura y sin aval**, respetando el tope del **30% de tu convenio institucional**.\n\nDado que el canal de atención depende de tu convenio laboral, cuéntame por favor: **¿a qué institución o dependencia perteneces (por ejemplo, Poder Judicial o Gobierno del Estado) y cuál es tu tipo de contratación (sindicalizado, confianza o pensionado)?**",
  "¡Será un placer asesorarte con tu crédito! Manejamos dos esquemas principales con descuento vía nómina y **sin aval**: **Crédito Normal** ($10,000 a $500,000 MXN) y **Crédito Express** ($1,000 a $20,000 MXN), ambos con **0% de comisión por apertura** y protegidos bajo el margen máximo del **30% establecido por tu convenio institucional (y Art. 110 Fracc. IV LFT cuando aplica)**.\n\nPara darte los datos precisos de quién atiende tu trámite, solo ayúdame confirmando dos datos rápidos: **¿en qué dependencia laboras actualmente y si eres personal sindicalizado (de base), de confianza o jubilado/pensionado?**",
  "¡Por supuesto! En **Microfinanciera Cruse** te ofrecemos liquidez inmediata mediante **Crédito Express** ($1,000 a $20,000 MXN) o financiamiento patrimonial con **Crédito Normal** ($10,000 a $500,000 MXN), en plazos quincenales o mensuales, **sin aval, 0% comisión por apertura** y dentro del margen de protección del **30% conforme al convenio de tu dependencia**.\n\nPara guiarte paso a paso con el equipo correspondiente a tu convenio, **¿me indicas en qué dependencia trabajas y si cuentas con plaza sindicalizada, de confianza o eres jubilado/pensionado?**",
] as const;

export const PARTIAL_TRIAGE_VARIATION_POOLS = {
  tribunalMissingPlaza: [
    "¡Excelente! Veo que laboras en el **Poder Judicial / Supremo Tribunal de Justicia del Estado de Chihuahua**. Para canalizarte al área exacta, solo confírmame por favor: **¿tu plaza es sindicalizada (de base) o eres personal de confianza?**",
    "¡Muchas gracias por el dato! Al pertenecer al **Poder Judicial / Supremo Tribunal de Justicia**, contamos con cobertura tanto para personal de base como de confianza. Solo indícame: **¿eres trabajador sindicalizado o personal de confianza?**",
    "¡Perfecto! Para darte los datos de contacto exactos correspondientes a tu convenio en el **Poder Judicial / Supremo Tribunal de Justicia**, ¿me confirmas únicamente **si tu contratación es sindicalizada o de confianza**?",
  ],
  gobMissingPlaza: [
    "¡Muchas gracias! Veo que colaboras en **Gobierno del Estado de Chihuahua**. Para canalizarte con el área indicada, solo confírmame por favor: **¿tu tipo de plaza es sindicalizada (STSGECH), jubilado/pensionado o de confianza?**",
    "¡Excelente! Al trabajar en **Gobierno del Estado de Chihuahua**, para brindarte la ubicación y teléfonos correctos de tu convenio, cuéntame: **¿eres trabajador sindicalizado (de base), jubilado/pensionado o personal de confianza?**",
    "¡Con gusto te oriento! Ya tengo registrado que laboras en **Gobierno del Estado de Chihuahua**; solo ayúdame confirmando **si tu plaza es sindicalizada (STSGECH), eres jubilado/pensionado o personal de confianza**.",
  ],
  confianzaMissingDep: [
    "Gracias por confirmarme que eres **personal de confianza**. Para verificar el convenio aplicable y darte los datos de atención, por favor indícame: **¿en qué dependencia o institución laboras (por ejemplo, Poder Judicial / Supremo Tribunal de Justicia)?**",
    "¡Enterado! Ya registré que cuentas con plaza **de confianza**. Para confirmarte el canal de atención correspondiente, cuéntame: **¿en qué dependencia trabajas actualmente?**",
    "¡Perfecto! Como **personal de confianza**, solo necesito saber **en qué dependencia o institución laboras** para indicarte el procedimiento exacto de tu solicitud.",
  ],
} as const;

// ============================================================================
// CATÁLOGO INSTITUCIONAL PLD/FT: SINÓNIMOS REGULATORIOS SITI/UIF/SAT Y PLANTILLAS (CRUSE-APO-2026-056 — Regla 2 HRU)
// ============================================================================

export const PLD_COLUMN_ROLE_LABELS = {
  CURP: 'CURP Oficial RENAPO (Prioridad 1 Blind Index)',
  RFC: 'RFC SAT (12, 13 o 10 posiciones UIF)',
  GENERIC_ID: 'Identificador Genérico / Código País ISO',
  FULL_NAME: 'Nombre Completo / Sujeto',
  FIRST_NAME: 'Nombre(s) de Pila (Se unifica con Apellidos)',
  PATERNAL_SURNAME: 'Apellido Paterno / Primer Apellido',
  MATERNAL_SURNAME: 'Apellido Materno / Segundo Apellido',
  CORPORATE_NAME: 'Razón Social / Denominación (Persona Moral)',
  LIST_TYPE: 'Tipo de Lista PLD/FT',
  OFFICIAL_REF: 'Oficio / Acuerdo UIF / Publicación DOF',
  PUBLICATION_DATE: 'Fecha de Acuerdo o Publicación Oficial',
  SAT_69B_STATUS: 'Situación Fiscal Art. 69-B (Definitivo / Presunto / Desvirtuado)',
  IGNORE: 'Ignorar Columna (Consecutivo / Metadato Auxiliar)',
} as const;

export const PLD_HEADER_ROLE_SYNONYMS = {
  CURP: ['CURP', 'CURP SUJETO', 'CLAVE CURP', 'CURP CONTRIBUYENTE', 'CURP PERSONA'],
  RFC: ['RFC', 'RFC CONTRIBUYENTE', 'RFC SUJETO', 'CLAVE RFC', 'TAX ID', 'REGISTRO FEDERAL DE CONTRIBUYENTES'],
  GENERIC_ID: ['IDENTIFICADOR', 'CLAVE', 'ID SUJETO', 'CURP RFC', 'ID PERSONA', 'DOCUMENTO', 'PASAPORTE', 'ISO PAIS', 'CODIGO PAIS'],
  FULL_NAME: ['NOMBRE COMPLETO', 'NOMBRE DEL CONTRIBUYENTE', 'CONTRIBUYENTE', 'PERSONA BLOQUEADA', 'SUJETO OBLIGADO', 'SUJETO', 'PERSONA', 'NOMBRE O RAZON SOCIAL', 'DENOMINACION O RAZON SOCIAL'],
  FIRST_NAME: ['NOMBRE', 'NOMBRES', 'PRIMER NOMBRE', 'OTROS NOMBRES', 'SEGUNDO NOMBRE', 'NOMBRE DE PILA'],
  PATERNAL_SURNAME: ['APELLIDO PATERNO', 'PATERNO', 'PRIMER APELLIDO', 'AP PATERNO', 'APE PATERNO'],
  MATERNAL_SURNAME: ['APELLIDO MATERNO', 'MATERNO', 'SEGUNDO APELLIDO', 'OTROS APELLIDOS', 'AP MATERNO', 'APE MATERNO'],
  CORPORATE_NAME: ['RAZON SOCIAL', 'DENOMINACION', 'DENOMINACION SOCIAL', 'EMPRESA', 'PERSONA MORAL', 'ENTIDAD'],
  LIST_TYPE: ['LISTA', 'TIPO LISTA', 'LIST TYPE', 'ORIGEN LISTA', 'CATALOGO'],
  OFFICIAL_REF: ['OFICIO', 'ACUERDO', 'NO ACUERDO', 'NUMERO DE ACUERDO', 'ACUERDO UIF', 'NO DE OFICIO', 'OFICIO GLOBAL', 'REFERENCIA', 'DOF', 'OFFICIAL REFERENCE', 'COMENTARIO', 'COMENTARIOS', 'NUMERO Y FECHA DE OFICIO GLOBAL DE PRESUNCION', 'NUMERO Y FECHA DE OFICIO GLOBAL DE DEFINITIVOS'],
  PUBLICATION_DATE: ['FECHA', 'PUBLICACION', 'FECHA PUBLICACION', 'FECHA DE PUBLICACION', 'FECHA ACUERDO', 'FECHA DE ACUERDO', 'FECHA INCLUSION', 'FECHA ALTA', 'PUBLICACION DOF'],
  SAT_69B_STATUS: ['SITUACION DEL CONTRIBUYENTE', 'SITUACION CONTRIBUYENTE', 'ESTATUS 69B', 'SITUACION FISCAL', 'SUPUESTO 69B'],
  IGNORE: [
    'NO', 'NUM', 'NUMERO', 'CONSECUTIVO', 'FILA', 'RENGLON', 'ID FILA', 'OBSERVACIONES',
    'TIPO', 'TIPO PERSONA', 'TIPO DE PERSONA', 'TIPO SUJETO', 'TIPO DE SUJETO',
    'TIPO ENTIDAD', 'TIPO DE ENTIDAD', 'CLASIFICACION', 'CATEGORIA',
    'SDN TYPE', 'ENTITY TYPE', 'SUBJECT TYPE', 'COLUMNA1', 'COLUMNA 1', 'ALIAS',
  ],
} as const;

/**
 * Set cerrado de valores categóricos de tipo de sujeto (normalizados NFD/UPPERCASE)
 * presentes en listas UIF-LPB, ONU (UNSC), OFAC SDN, SAT 69-B y PEP (CRUSE-APO-2026-080).
 */
export const PLD_ENTITY_CATEGORY_VALUES = [
  'INDIVIDUO',
  'INDIVIDUAL',
  'ENTIDAD',
  'ENTITY',
  'PERSONA FISICA',
  'PERSONA MORAL',
  'P FISICA',
  'P MORAL',
  'PF',
  'PM',
  'FISICA',
  'MORAL',
  'NATURAL',
  'PERSONA NATURAL',
  'JURIDICA',
  'PERSONA JURIDICA',
  'ORGANIZACION',
  'ORGANIZATION',
  'VESSEL',
  'EMBARCACION',
  'AIRCRAFT',
  'AERONAVE',
  'GROUP',
  'GRUPO',
  'COMPANY',
  'EMPRESA',
] as const;

export const PLD_EMPTY_ID_PLACEHOLDERS = [
  'N/A', 'NA', 'S/D', 'SD', 'S/N', 'SN', 'SIN RFC', 'SIN CURP', 'SIN DATO', 'SIN DATOS',
  'NO DISPONIBLE', 'NO APLICA', 'ND', 'N D', '-', '--', '---', '0', '0000000000000',
  'XXXX010101000', 'XEXX010101000', 'XAXX010101000',
] as const;

export const PLD_SAT_69B_CLEARED_KEYWORDS = [
  'DESVIRTUADO',
  'DESVIRTUADOS',
  'SENTENCIA FAVORABLE',
  'RESOLUCION FAVORABLE',
] as const;

export const PLD_OFFICIAL_WATCHLIST_TEMPLATES = {
  UIF_PERSONAS_BLOQUEADAS: {
    fileNameBase: 'PLANTILLA_UIF_PERSONAS_BLOQUEADAS_CRUSE',
    headers: ['CURP', 'RFC', 'NOMBRE', 'APELLIDO_PATERNO', 'APELLIDO_MATERNO', 'RAZON_SOCIAL', 'ACUERDO_UIF', 'FECHA_ACUERDO'],
    sampleRows: [
      ['GOMA850101HCHLRN09', 'GOMA850101AB1', 'JUAN CARLOS', 'GOMEZ', 'MARTINEZ', '', 'ACUERDO-UIF-112/2026', '2026-11-15'],
      ['', 'CDN1804209K2', '', '', '', 'COMERCIALIZADORA DEL NORTE 360 SA DE CV', 'ACUERDO-UIF-118/2026', '2026-11-15'],
      ['SIN CURP', 'SIN RFC', 'ROBERTO', 'HERNANDEZ', 'VILLALOBOS', '', 'ACUERDO-UIF-124/2026', '2026-11-15'],
    ],
  },
  SAT_69B_DEFINITIVO: {
    fileNameBase: 'PLANTILLA_SAT_69B_DEFINITIVO_CRUSE',
    headers: ['RFC', 'NOMBRE_DEL_CONTRIBUYENTE', 'SITUACION_DEL_CONTRIBUYENTE', 'OFICIO_DOF', 'FECHA_PUBLICACION'],
    sampleRows: [
      ['GOMA850101AB1', 'JUAN CARLOS GOMEZ MARTINEZ', 'Definitivo', '500-05-2026-18420', '2026-11-01'],
      ['GIN200310XY9', 'GRUPO INDUSTRIAL DEL BAJIO SA DE CV', 'Definitivo', '500-05-2026-18420', '2026-11-01'],
    ],
  },
  SAT_69B_PRESUNTO: {
    fileNameBase: 'PLANTILLA_SAT_69B_PRESUNTO_CRUSE',
    headers: ['RFC', 'NOMBRE_DEL_CONTRIBUYENTE', 'SITUACION_DEL_CONTRIBUYENTE', 'OFICIO_DOF', 'FECHA_PUBLICACION'],
    sampleRows: [
      ['MUPR820914QZ4', 'RAUL MUNOZ PENA', 'Presunto', '500-05-2026-19100', '2026-11-10'],
    ],
  },
  OFAC_SDN: {
    fileNameBase: 'PLANTILLA_OFAC_SDN_CRUSE',
    headers: ['IDENTIFICADOR', 'NOMBRE_COMPLETO', 'PROGRAMA_OFAC', 'FECHA_PUBLICACION'],
    sampleRows: [
      ['', 'GLOBAL TRADING HOLDINGS LTD', 'OFAC-SDN-KINGPIN-2026', '2026-11-05'],
    ],
  },
  UN_CONSOLIDATED_SANCTIONS: {
    fileNameBase: 'PLANTILLA_ONU_CONSOLIDATED_SANCTIONS_CRUSE',
    headers: ['IDENTIFICADOR', 'NOMBRE_COMPLETO', 'RESOLUCION_ONU', 'FECHA_PUBLICACION'],
    sampleRows: [
      ['UNSC-1267-001', 'AL-QAIDA DESIGNATED ENTITY SAMPLE', 'UNSC-RES-1267/1989/2253', '2026-11-01'],
    ],
  },
  PEP_NACIONAL: {
    fileNameBase: 'PLANTILLA_PEP_NACIONAL_CRUSE',
    headers: ['CURP', 'RFC', 'NOMBRE_COMPLETO', 'CARGO_REFERENCIA', 'FECHA_PUBLICACION'],
    sampleRows: [
      ['PEJL790612HCHPRR04', 'PEJL790612AA3', 'JOSE LUIS PEREZ RAMIREZ', 'PADRON-PEP-SHCP-2026', '2026-11-01'],
    ],
  },
} as const;



