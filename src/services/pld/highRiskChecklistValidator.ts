/**
 * VALIDADOR DETERMINISTA HARD-BLOCK DE CHECKLIST ALTO RIESGO (MANUAL PLD CAP. III.V–III.VI)
 *
 * Exige la integración y vigencia anual de los 4 documentos obligatorios para expedientes
 * clasificados en Grado de Riesgo ALTO dentro de los 5 días hábiles posteriores a su clasificación:
 *  1) Aviso formal al Oficial de Cumplimiento (OC_NOTIFICATION)
 *  2) Autorización Directiva por escrito (DIRECTION_WRITTEN_AUTHORIZATION)
 *  3) Reporte de Visita Domiciliaria Anexo X con fotografía exterior (HOME_VISIT_ANEXO_X_WITH_PHOTO, renovación anual <= 365 días)
 *  4) Cuestionario Complementario Anexo XI (COMPLEMENTARY_QUESTIONNAIRE_ANEXO_XI, renovación anual <= 365 días)
 *
 * @implements CRUSE-APO-2026-086-C (Guardrail ISO 27034 #4)
 * @implements Regla 3 Anti-God-Object (< 150L) y Regla 5 SSD (Hard-Block regulatorio)
 */

import Decimal from 'decimal.js';
import { CnbvRiskGrade } from '../../types/phase2Compliance';

export type HighRiskMandatoryDocumentCode =
  | 'OC_NOTIFICATION'
  | 'DIRECTION_WRITTEN_AUTHORIZATION'
  | 'HOME_VISIT_ANEXO_X_WITH_PHOTO'
  | 'COMPLEMENTARY_QUESTIONNAIRE_ANEXO_XI';

export interface HighRiskChecklistInput {
  readonly expedienteId: string;
  readonly riskGrade: CnbvRiskGrade;
  readonly classifiedHighRiskAtIso: string;
  readonly evaluationDateIso?: string;
  readonly hasOcNotification: boolean;
  readonly hasDirectionWrittenAuthorization: boolean;
  readonly homeVisitAnexoX: {
    readonly present: boolean;
    readonly hasExteriorPhoto: boolean;
    readonly signedDateIso?: string | null;
  };
  readonly complementaryQuestionnaireAnexoXI: {
    readonly present: boolean;
    readonly signedDateIso?: string | null;
  };
}

export interface HighRiskChecklistValidationResult {
  readonly expedienteId: string;
  readonly riskGrade: CnbvRiskGrade;
  readonly approved: boolean;
  readonly hardBlock: boolean;
  readonly missingDocuments: ReadonlyArray<HighRiskMandatoryDocumentCode>;
  readonly expiredDocuments: ReadonlyArray<HighRiskMandatoryDocumentCode>;
  readonly businessDaysElapsedSinceClassification: string;
  readonly overdueFiveBusinessDays: boolean;
  readonly auditSummary: string;
}

const MS_PER_DAY = new Decimal('86400000');
const MAX_ANNUAL_VALIDITY_DAYS = new Decimal('365');
const FIVE_BUSINESS_DAYS = new Decimal('5');

function computeCalendarDaysBetween(startIso: string, endIso: string): Decimal {
  const startMs = new Decimal(String(Date.parse(startIso)));
  const endMs = new Decimal(String(Date.parse(endIso)));
  if (startMs.isNaN() || endMs.isNaN()) {
    return new Decimal('9999');
  }
  return endMs.minus(startMs).dividedBy(MS_PER_DAY).floor();
}

function countBusinessDaysElapsed(startIso: string, endIso: string): Decimal {
  const startDate = new Date(startIso);
  const endDate = new Date(endIso);
  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || endDate <= startDate) {
    return new Decimal('0');
  }

  let businessDays = new Decimal('0');
  const cursor = new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate()));
  const target = new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate()));

  while (cursor < target) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const dayOfWeek = cursor.getUTCDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      businessDays = businessDays.plus(new Decimal('1'));
    }
  }
  return businessDays;
}

/**
 * Valida determinísticamente los 4 documentos obligatorios de Alto Riesgo y emite Hard-Block
 * si existe cualquier faltante o vencimiento anual (> 365 días).
 */
export function validateHighRiskExpedienteChecklist(
  input: HighRiskChecklistInput
): HighRiskChecklistValidationResult {
  const evalIso = input.evaluationDateIso ?? new Date().toISOString();

  if (input.riskGrade !== 'ALTO') {
    return {
      expedienteId: input.expedienteId,
      riskGrade: input.riskGrade,
      approved: true,
      hardBlock: false,
      missingDocuments: [],
      expiredDocuments: [],
      businessDaysElapsedSinceClassification: '0',
      overdueFiveBusinessDays: false,
      auditSummary: `Expediente ${input.expedienteId} en grado ${input.riskGrade}: exento de checklist de 4 documentos de Alto Riesgo.`,
    };
  }

  const missingDocuments: HighRiskMandatoryDocumentCode[] = [];
  const expiredDocuments: HighRiskMandatoryDocumentCode[] = [];

  if (!input.hasOcNotification) {
    missingDocuments.push('OC_NOTIFICATION');
  }
  if (!input.hasDirectionWrittenAuthorization) {
    missingDocuments.push('DIRECTION_WRITTEN_AUTHORIZATION');
  }

  if (!input.homeVisitAnexoX.present || !input.homeVisitAnexoX.hasExteriorPhoto) {
    missingDocuments.push('HOME_VISIT_ANEXO_X_WITH_PHOTO');
  } else if (input.homeVisitAnexoX.signedDateIso) {
    const ageDays = computeCalendarDaysBetween(input.homeVisitAnexoX.signedDateIso, evalIso);
    if (ageDays.greaterThan(MAX_ANNUAL_VALIDITY_DAYS)) {
      expiredDocuments.push('HOME_VISIT_ANEXO_X_WITH_PHOTO');
    }
  } else {
    expiredDocuments.push('HOME_VISIT_ANEXO_X_WITH_PHOTO');
  }

  if (!input.complementaryQuestionnaireAnexoXI.present) {
    missingDocuments.push('COMPLEMENTARY_QUESTIONNAIRE_ANEXO_XI');
  } else if (input.complementaryQuestionnaireAnexoXI.signedDateIso) {
    const ageDays = computeCalendarDaysBetween(input.complementaryQuestionnaireAnexoXI.signedDateIso, evalIso);
    if (ageDays.greaterThan(MAX_ANNUAL_VALIDITY_DAYS)) {
      expiredDocuments.push('COMPLEMENTARY_QUESTIONNAIRE_ANEXO_XI');
    }
  } else {
    expiredDocuments.push('COMPLEMENTARY_QUESTIONNAIRE_ANEXO_XI');
  }

  const elapsedBusinessDays = countBusinessDaysElapsed(input.classifiedHighRiskAtIso, evalIso);
  const hasDefects = missingDocuments.length > 0 || expiredDocuments.length > 0;
  const overdueFiveBusinessDays = hasDefects && elapsedBusinessDays.greaterThan(FIVE_BUSINESS_DAYS);
  const hardBlock = hasDefects;

  const auditSummary = hardBlock
    ? `HARD_BLOCK Alto Riesgo (${input.expedienteId}): faltantes=[${missingDocuments.join(', ')}], vencidos=[${expiredDocuments.join(', ')}], días_hábiles=${elapsedBusinessDays.toFixed(0)}.`
    : `Checklist Alto Riesgo completo y vigente (4/4 documentos conforme Manual PLD Cap. III.VI) para ${input.expedienteId}.`;

  return {
    expedienteId: input.expedienteId,
    riskGrade: input.riskGrade,
    approved: !hardBlock,
    hardBlock,
    missingDocuments,
    expiredDocuments,
    businessDaysElapsedSinceClassification: elapsedBusinessDays.toFixed(0),
    overdueFiveBusinessDays,
    auditSummary,
  };
}
