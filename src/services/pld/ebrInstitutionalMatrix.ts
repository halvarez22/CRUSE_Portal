/**
 * MOTOR MATEMÁTICO INSTITUCIONAL EBR 3×3 (METODOLOGÍA CRUSE ACT. 07/08/2026)
 *
 * Implementa exclusivamente con `Decimal.js` (Cero Number(), Cero parseFloat()):
 *  1) Matriz de Riesgo Inherente 3×3 (Probabilidad × Impacto → BAJO/MEDIO/ALTO)
 *  2) Clasificación de Impacto por Concentración Porcentual (0% → N/A, 0–30% → 1, 31–60% → 2, 61–100% → 3)
 *  3) Matriz de Riesgo Residual (Inherente × Eficacia de Mitigantes [0–30, 31–70, 71–100])
 *  4) Redondeo Conservador PLD/FT (> .5 arriba, < .5 abajo, .5 exacto → Decimal.ROUND_HALF_UP)
 *  5) Evaluación Institucional Consolidada de los 4 Elementos Oficiales con suma dinámica de importancias
 *
 * @implements CRUSE-APO-2026-086-B (Guardrails ISO 27034 #1 y #3)
 * @implements Regla 2 HRU (Cero Hardcoding) y Regla 3 Anti-God-Object (< 250L)
 */

import Decimal from 'decimal.js';
import {
  CnbvRiskGrade,
  EbrElementEvaluationInput,
  EbrElementEvaluationResult,
  EbrImpactScore0To3,
  EbrInstitutionalEvaluationResult,
  EbrMitigantBand,
  EbrRiskScore1To3,
} from '../../types/phase2Compliance';
import { sanitizeDecimalString } from '../../config/riskMatrixWeights';

const ZERO = new Decimal('0');
const THIRTY = new Decimal('30');
const SIXTY = new Decimal('60');
const SEVENTY = new Decimal('70');
const HUNDRED = new Decimal('100');

export function score1To3ToGrade(score: EbrRiskScore1To3): CnbvRiskGrade {
  if (score === 3) return 'ALTO';
  if (score === 2) return 'MEDIO';
  return 'BAJO';
}

/**
 * Matriz de Riesgo Inherente 3×3 exacta (Documento 3 — Metodología EBR Cruse):
 *   P=1: I=1→1(BAJO), I=2→1(BAJO), I=3→2(MEDIO)
 *   P=2: I=1→1(BAJO), I=2→2(MEDIO), I=3→3(ALTO)
 *   P=3: I=1→2(MEDIO), I=2→3(ALTO), I=3→3(ALTO)
 */
const INHERENT_RISK_MATRIX_3X3: Readonly<Record<EbrRiskScore1To3, Readonly<Record<EbrRiskScore1To3, EbrRiskScore1To3>>>> = {
  1: { 1: 1, 2: 1, 3: 2 },
  2: { 1: 1, 2: 2, 3: 3 },
  3: { 1: 2, 2: 3, 3: 3 },
};

export function evaluateEbrInherentRisk3x3(
  probability: EbrRiskScore1To3,
  impact: EbrRiskScore1To3
): { score: EbrRiskScore1To3; grade: CnbvRiskGrade } {
  const score = INHERENT_RISK_MATRIX_3X3[probability][impact];
  return { score, grade: score1To3ToGrade(score) };
}

/**
 * Clasifica el nivel de Impacto (0..3) según porcentaje de concentración en contratos/operaciones:
 *  - 0%           → 0 (N/A)
 *  - >0% a 30%    → 1 (Menor / BAJA)
 *  - >30% a 60%   → 2 (Moderado / MEDIO)
 *  - >60% a 100%  → 3 (Importante / ALTO)
 */
export function classifyEbrImpactByConcentration(concentrationPercent: string): EbrImpactScore0To3 {
  const pct = sanitizeDecimalString(concentrationPercent, '0.00');
  if (pct.lessThanOrEqualTo(ZERO)) return 0;
  if (pct.lessThanOrEqualTo(THIRTY)) return 1;
  if (pct.lessThanOrEqualTo(SIXTY)) return 2;
  return 3;
}

/**
 * Clasifica la Eficacia de Mitigantes (0–100):
 *  - 0 a 30   → DEFICIENTE
 *  - >30 a 70 → REGULAR
 *  - >70 a 100 → BUENA
 */
export function classifyMitigantEfficacyBand(mitigantScore: string): EbrMitigantBand {
  const score = sanitizeDecimalString(mitigantScore, '0.00');
  const clamped = Decimal.min(HUNDRED, Decimal.max(ZERO, score));
  if (clamped.lessThanOrEqualTo(THIRTY)) return 'DEFICIENTE';
  if (clamped.lessThanOrEqualTo(SEVENTY)) return 'REGULAR';
  return 'BUENA';
}

/**
 * Matriz de Riesgo Residual (Inherente × Banda de Mitigantes):
 *  - BAJO  + cualquiera        → BAJO (1)
 *  - MEDIO + DEFICIENTE/REGULAR → MEDIO (2)
 *  - MEDIO + BUENA             → BAJO (1)
 *  - ALTO  + DEFICIENTE/REGULAR → ALTO (3)
 *  - ALTO  + BUENA             → MEDIO (2)
 */
export function evaluateEbrResidualRisk(
  inherentScore: EbrRiskScore1To3,
  mitigantEfficacyScore: string
): { mitigantBand: EbrMitigantBand; residualScore: EbrRiskScore1To3; residualGrade: CnbvRiskGrade } {
  const mitigantBand = classifyMitigantEfficacyBand(mitigantEfficacyScore);
  let residualScore: EbrRiskScore1To3 = inherentScore;

  if (inherentScore === 1) {
    residualScore = 1;
  } else if (inherentScore === 2) {
    residualScore = mitigantBand === 'BUENA' ? 1 : 2;
  } else {
    residualScore = mitigantBand === 'BUENA' ? 2 : 3;
  }

  return {
    mitigantBand,
    residualScore,
    residualGrade: score1To3ToGrade(residualScore),
  };
}

/**
 * Redondeo Conservador PLD/FT con Decimal.js (precisión exacta de 10 decimales):
 *  - Fracción > .5 → entero superior
 *  - Fracción < .5 → entero inferior
 *  - Fracción = .5 exacto → Decimal.ROUND_HALF_UP (conservador hacia el mayor riesgo)
 */
export function roundEbrAverageConservative(values: ReadonlyArray<EbrRiskScore1To3>): {
  averageDecimal: string;
  roundedScore: EbrRiskScore1To3;
  grade: CnbvRiskGrade;
} {
  if (values.length === 0) {
    return { averageDecimal: '1.0000000000', roundedScore: 1, grade: 'BAJO' };
  }

  let sum = new Decimal('0');
  for (const val of values) {
    sum = sum.plus(new Decimal(String(val)));
  }

  const avg = sum.dividedBy(new Decimal(String(values.length)));
  const roundedDec = avg.toDecimalPlaces(0, Decimal.ROUND_HALF_UP);

  let roundedScore: EbrRiskScore1To3 = 1;
  if (roundedDec.greaterThanOrEqualTo(new Decimal('3'))) {
    roundedScore = 3;
  } else if (roundedDec.equals(new Decimal('2'))) {
    roundedScore = 2;
  }

  return {
    averageDecimal: avg.toDecimalPlaces(10, Decimal.ROUND_HALF_UP).toFixed(10),
    roundedScore,
    grade: score1To3ToGrade(roundedScore),
  };
}

/**
 * Evalúa la Matriz Institucional EBR 2026 consolidada sobre los 4 Elementos Oficiales.
 * Calcula siempre la suma dinámica real de las importancias de los indicadores (Regla 2 HRU).
 */
export function evaluateInstitutionalEbr2026(
  elements: ReadonlyArray<EbrElementEvaluationInput>,
  evaluationDateIso: string = new Date().toISOString()
): EbrInstitutionalEvaluationResult {
  const evaluatedElements: EbrElementEvaluationResult[] = [];
  const residualScores: EbrRiskScore1To3[] = [];

  for (const el of elements) {
    let importanceSum = new Decimal('0');
    const indicatorInherentScores: EbrRiskScore1To3[] = [];

    for (const ind of el.indicators) {
      importanceSum = importanceSum.plus(sanitizeDecimalString(ind.importancePercent, '0.00'));
      const inh = evaluateEbrInherentRisk3x3(ind.probability, ind.impact);
      indicatorInherentScores.push(inh.score);
    }

    const avgInherent = roundEbrAverageConservative(indicatorInherentScores);
    const residual = evaluateEbrResidualRisk(avgInherent.roundedScore, el.mitigantEfficacyScore);
    residualScores.push(residual.residualScore);

    let declaredImportanceDiscrepancy: string | null = null;
    if (el.declaredImportancePercent !== undefined) {
      const declaredDec = sanitizeDecimalString(el.declaredImportancePercent, '0.00');
      const diff = importanceSum.minus(declaredDec);
      if (!diff.isZero()) {
        declaredImportanceDiscrepancy = diff.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2);
      }
    }

    evaluatedElements.push({
      elementKey: el.elementKey,
      computedImportancePercent: importanceSum.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2),
      declaredImportanceDiscrepancy,
      averageInherentDecimal: avgInherent.averageDecimal,
      inherentScore: avgInherent.roundedScore,
      inherentGrade: avgInherent.grade,
      mitigantEfficacyScore: sanitizeDecimalString(el.mitigantEfficacyScore, '0.00')
        .toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
        .toFixed(2),
      mitigantBand: residual.mitigantBand,
      residualScore: residual.residualScore,
      residualGrade: residual.residualGrade,
    });
  }

  const institutional = roundEbrAverageConservative(residualScores);
  return {
    evaluationDateIso,
    elements: evaluatedElements,
    averageResidualDecimal: institutional.averageDecimal,
    institutionalScore: institutional.roundedScore,
    overallInstitutionalRisk: institutional.grade,
  };
}

/**
 * Línea Base Oficial EBR Cruse (07/08/2026) — 4 Elementos Oficiales con importancias reales.
 */
export const CRUSE_EBR_2026_BASELINE_TEMPLATE: ReadonlyArray<EbrElementEvaluationInput> = [
  {
    elementKey: 'PRODUCTOS',
    declaredImportancePercent: '42.00',
    mitigantEfficacyScore: '90.00',
    indicators: [
      { indicatorId: 'prod_edad', label: 'Rango de edad', importancePercent: '9.00', probability: 2, impact: 2 },
      { indicatorId: 'prod_act_eco', label: 'Actividad económica', importancePercent: '9.00', probability: 2, impact: 2 },
      { indicatorId: 'prod_sector', label: 'Sector', importancePercent: '9.00', probability: 2, impact: 2 },
      { indicatorId: 'prod_monto', label: 'Monto / rango crédito', importancePercent: '9.00', probability: 2, impact: 3 },
      { indicatorId: 'prod_moneda', label: 'Tipo de moneda / divisa', importancePercent: '6.00', probability: 1, impact: 1 },
    ],
  },
  {
    elementKey: 'CLIENTES',
    declaredImportancePercent: '60.00',
    mitigantEfficacyScore: '100.00',
    indicators: [
      { indicatorId: 'cli_pers_jur', label: 'Personalidad jurídica', importancePercent: '9.00', probability: 2, impact: 2 },
      { indicatorId: 'cli_tipo', label: 'Tipo de cliente', importancePercent: '9.00', probability: 2, impact: 2 },
      { indicatorId: 'cli_edad', label: 'Rango de edad', importancePercent: '9.00', probability: 2, impact: 2 },
      { indicatorId: 'cli_nac', label: 'Nacionalidad', importancePercent: '6.00', probability: 1, impact: 1 },
      { indicatorId: 'cli_ent_nac', label: 'Entidad federativa nacimiento', importancePercent: '9.00', probability: 2, impact: 2 },
      { indicatorId: 'cli_giro', label: 'Actividad / giro', importancePercent: '6.00', probability: 2, impact: 2 },
      { indicatorId: 'cli_lfpiorpi', label: 'Actividad vulnerable LFPIORPI', importancePercent: '6.00', probability: 2, impact: 1 },
      { indicatorId: 'cli_listas', label: 'Consulta de listas', importancePercent: '6.00', probability: 2, impact: 2 },
    ],
  },
  {
    elementKey: 'PAISES_AREAS_GEOGRAFICAS',
    declaredImportancePercent: '60.00', // Doc. 3 declara 60%, suma aritmética real = 15.00%
    mitigantEfficacyScore: '100.00',
    indicators: [
      { indicatorId: 'geo_entidad', label: 'Entidad federativa donde opera', importancePercent: '9.00', probability: 2, impact: 3 },
      { indicatorId: 'geo_pais', label: 'Países donde opera', importancePercent: '6.00', probability: 1, impact: 1 },
    ],
  },
  {
    elementKey: 'TRANSACCIONALIDAD_CANALES',
    declaredImportancePercent: '39.00', // Doc. 3 declara 39%, suma aritmética real = 36.00%
    mitigantEfficacyScore: '100.00',
    indicators: [
      { indicatorId: 'trx_efectivo', label: 'Operaciones en efectivo', importancePercent: '12.00', probability: 2, impact: 2 },
      { indicatorId: 'trx_presencial', label: 'Canales presenciales', importancePercent: '6.00', probability: 2, impact: 2 },
      { indicatorId: 'trx_no_presencial', label: 'Canales no presenciales', importancePercent: '9.00', probability: 2, impact: 2 },
      { indicatorId: 'trx_inusual', label: 'Operación inusual por perfil', importancePercent: '9.00', probability: 2, impact: 2 },
    ],
  },
];
