/**
 * CATÁLOGO OFICIAL DE RIESGO GEOGRÁFICO — 32 ENTIDADES FEDERATIVAS DE MÉXICO (EBR 2026)
 *
 * Fuente oficial: Metodología de Evaluación de Riesgos EBR Microfinanciera Cruse (Act. 07/08/2026)
 * - 11 Entidades ALTO  (Nivel 3, Puntaje 85.00): BC, MEX, GTO, GRO, HGO, JAL, MIC, MOR, SIN, TAM, VER
 * - 14 Entidades MEDIO (Nivel 2, Puntaje 50.00): AGS, BCS, CHH, CMX, COA, COL, NAY, NLE, OAX, PUE, ROO, SLP, TAB, ZAC
 * -  7 Entidades BAJO  (Nivel 1, Puntaje 15.00): CAM, CHP, DGO, QRO, SON, TLA, YUC
 *
 * @implements CRUSE-APO-2026-086-B (Guardrails ISO 27034 #1 y #2)
 * @implements Regla 2 HRU (Única fuente de verdad) y Regla 3 Anti-God-Object (< 150L)
 */

import {
  MexicanStateCode,
  MexicanStateEbrEntry,
  MexicanStateRiskResolution,
} from '../types/phase2Compliance';

export const MEXICO_STATES_EBR_RISK_CATALOG: Readonly<Record<MexicanStateCode, MexicanStateEbrEntry>> = {
  // === 11 ENTIDADES ALTO (Nivel 3 — 85.00) ===
  BC:  { code: 'BC',  name: 'Baja California',   riskGrade: 'ALTO',  probabilityLevel: 3, onboardingScore100: '85.00' },
  MEX: { code: 'MEX', name: 'Estado de México',  riskGrade: 'ALTO',  probabilityLevel: 3, onboardingScore100: '85.00' },
  GTO: { code: 'GTO', name: 'Guanajuato',        riskGrade: 'ALTO',  probabilityLevel: 3, onboardingScore100: '85.00' },
  GRO: { code: 'GRO', name: 'Guerrero',          riskGrade: 'ALTO',  probabilityLevel: 3, onboardingScore100: '85.00' },
  HGO: { code: 'HGO', name: 'Hidalgo',           riskGrade: 'ALTO',  probabilityLevel: 3, onboardingScore100: '85.00' },
  JAL: { code: 'JAL', name: 'Jalisco',           riskGrade: 'ALTO',  probabilityLevel: 3, onboardingScore100: '85.00' },
  MIC: { code: 'MIC', name: 'Michoacán',         riskGrade: 'ALTO',  probabilityLevel: 3, onboardingScore100: '85.00' },
  MOR: { code: 'MOR', name: 'Morelos',           riskGrade: 'ALTO',  probabilityLevel: 3, onboardingScore100: '85.00' },
  SIN: { code: 'SIN', name: 'Sinaloa',           riskGrade: 'ALTO',  probabilityLevel: 3, onboardingScore100: '85.00' },
  TAM: { code: 'TAM', name: 'Tamaulipas',        riskGrade: 'ALTO',  probabilityLevel: 3, onboardingScore100: '85.00' },
  VER: { code: 'VER', name: 'Veracruz',          riskGrade: 'ALTO',  probabilityLevel: 3, onboardingScore100: '85.00' },

  // === 14 ENTIDADES MEDIO (Nivel 2 — 50.00) ===
  AGS: { code: 'AGS', name: 'Aguascalientes',      riskGrade: 'MEDIO', probabilityLevel: 2, onboardingScore100: '50.00' },
  BCS: { code: 'BCS', name: 'Baja California Sur', riskGrade: 'MEDIO', probabilityLevel: 2, onboardingScore100: '50.00' },
  CHH: { code: 'CHH', name: 'Chihuahua',           riskGrade: 'MEDIO', probabilityLevel: 2, onboardingScore100: '50.00' },
  CMX: { code: 'CMX', name: 'Ciudad de México',    riskGrade: 'MEDIO', probabilityLevel: 2, onboardingScore100: '50.00' },
  COA: { code: 'COA', name: 'Coahuila',            riskGrade: 'MEDIO', probabilityLevel: 2, onboardingScore100: '50.00' },
  COL: { code: 'COL', name: 'Colima',              riskGrade: 'MEDIO', probabilityLevel: 2, onboardingScore100: '50.00' },
  NAY: { code: 'NAY', name: 'Nayarit',             riskGrade: 'MEDIO', probabilityLevel: 2, onboardingScore100: '50.00' },
  NLE: { code: 'NLE', name: 'Nuevo León',          riskGrade: 'MEDIO', probabilityLevel: 2, onboardingScore100: '50.00' },
  OAX: { code: 'OAX', name: 'Oaxaca',              riskGrade: 'MEDIO', probabilityLevel: 2, onboardingScore100: '50.00' },
  PUE: { code: 'PUE', name: 'Puebla',              riskGrade: 'MEDIO', probabilityLevel: 2, onboardingScore100: '50.00' },
  ROO: { code: 'ROO', name: 'Quintana Roo',        riskGrade: 'MEDIO', probabilityLevel: 2, onboardingScore100: '50.00' },
  SLP: { code: 'SLP', name: 'San Luis Potosí',     riskGrade: 'MEDIO', probabilityLevel: 2, onboardingScore100: '50.00' },
  TAB: { code: 'TAB', name: 'Tabasco',             riskGrade: 'MEDIO', probabilityLevel: 2, onboardingScore100: '50.00' },
  ZAC: { code: 'ZAC', name: 'Zacatecas',           riskGrade: 'MEDIO', probabilityLevel: 2, onboardingScore100: '50.00' },

  // === 7 ENTIDADES BAJO (Nivel 1 — 15.00) ===
  CAM: { code: 'CAM', name: 'Campeche',  riskGrade: 'BAJO', probabilityLevel: 1, onboardingScore100: '15.00' },
  CHP: { code: 'CHP', name: 'Chiapas',   riskGrade: 'BAJO', probabilityLevel: 1, onboardingScore100: '15.00' },
  DGO: { code: 'DGO', name: 'Durango',   riskGrade: 'BAJO', probabilityLevel: 1, onboardingScore100: '15.00' },
  QRO: { code: 'QRO', name: 'Querétaro', riskGrade: 'BAJO', probabilityLevel: 1, onboardingScore100: '15.00' },
  SON: { code: 'SON', name: 'Sonora',    riskGrade: 'BAJO', probabilityLevel: 1, onboardingScore100: '15.00' },
  TLA: { code: 'TLA', name: 'Tlaxcala',  riskGrade: 'BAJO', probabilityLevel: 1, onboardingScore100: '15.00' },
  YUC: { code: 'YUC', name: 'Yucatán',   riskGrade: 'BAJO', probabilityLevel: 1, onboardingScore100: '15.00' },
};

const STATE_ALIAS_TO_CODE: Readonly<Record<string, MexicanStateCode>> = {
  // Hubs legacy Cruse
  LEON: 'GTO',
  'HUB-LEON': 'GTO',
  'HUB-GTO': 'GTO',
  CHIHUAHUA: 'CHH',
  'HUB-CUU': 'CHH',
  CUU: 'CHH',
  CANCUN: 'ROO',
  'HUB-CUN': 'ROO',
  CUN: 'ROO',
  // Aliases comunes INEGI / RENAPO / coloquiales
  CDMX: 'CMX',
  DF: 'CMX',
  'DISTRITO FEDERAL': 'CMX',
  EDOMEX: 'MEX',
  'EDO MEX': 'MEX',
  'EDO DE MEXICO': 'MEX',
  MEXICO: 'MEX',
  NL: 'NLE',
  QROO: 'ROO',
  'Q ROO': 'ROO',
  MICH: 'MIC',
  CHIH: 'CHH',
  BCN: 'BC',
  COAH: 'COA',
  TLAX: 'TLA',
  TAMP: 'TAM',
  TAMPS: 'TAM',
  CAMP: 'CAM',
  CHIS: 'CHP',
  QUERETARO: 'QRO',
  'MICHOACAN DE OCAMPO': 'MIC',
  'VERACRUZ DE IGNACIO DE LA LLAVE': 'VER',
  'COAHUILA DE ZARAGOZA': 'COA',
};

function normalizeStateToken(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[.,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const NORMALIZED_NAME_TO_CODE: Readonly<Record<string, MexicanStateCode>> = (() => {
  const map: Record<string, MexicanStateCode> = {};
  for (const entry of Object.values(MEXICO_STATES_EBR_RISK_CATALOG)) {
    map[normalizeStateToken(entry.name)] = entry.code;
  }
  return map;
})();

/**
 * Resuelve cualquier código INEGI/ISO (GTO, CHH, ROO), nombre completo (con o sin acentos)
 * o Hub legacy (LEON, CHIHUAHUA, CANCUN) contra el catálogo oficial de 32 Entidades Federativas EBR 2026.
 */
export function resolveMexicanStateEbrRisk(rawInput: string | undefined | null): MexicanStateRiskResolution {
  const token = normalizeStateToken(rawInput ?? '');
  if (!token || token === 'OTHER') {
    return {
      matched: false,
      code: 'OTHER',
      name: 'Entidad no especificada (Fallback conservador MEDIO)',
      riskGrade: 'MEDIO',
      probabilityLevel: 2,
      onboardingScore100: '50.00',
    };
  }

  const directCode = (MEXICO_STATES_EBR_RISK_CATALOG as Record<string, MexicanStateEbrEntry | undefined>)[token]?.code;
  const resolvedCode: MexicanStateCode | undefined =
    directCode ?? STATE_ALIAS_TO_CODE[token] ?? NORMALIZED_NAME_TO_CODE[token];

  if (resolvedCode) {
    const entry = MEXICO_STATES_EBR_RISK_CATALOG[resolvedCode];
    return {
      matched: true,
      code: entry.code,
      name: entry.name,
      riskGrade: entry.riskGrade,
      probabilityLevel: entry.probabilityLevel,
      onboardingScore100: entry.onboardingScore100,
    };
  }

  return {
    matched: false,
    code: 'OTHER',
    name: `Entidad no reconocida: ${token}`,
    riskGrade: 'MEDIO',
    probabilityLevel: 2,
    onboardingScore100: '50.00',
  };
}
