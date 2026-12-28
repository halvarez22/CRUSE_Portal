/**
 * MOTOR DETERMINISTA DE UMBRALES PLD/FT MXN/USD (MANUAL CAP. II.VI)
 * Y DETECTOR DE EXTORSIÓN SPEI (GUÍA UIF 8 ABRIL 2026)
 *
 * Implementado exclusivamente con Decimal.js (aritmética exacta de grado bancario).
 *
 * @implements CRUSE-APO-2026-086-C (Guardrails ISO 27034 #1, #2, #3 y #5)
 * @implements Regla 2 HRU (Lectura dinámica desde system_financial_parameters)
 * @implements Regla 3 Anti-God-Object (< 260L)
 */

import Decimal from 'decimal.js';
import { db } from '../db/connectionPool';
import { sanitizeDecimalString } from '../../config/riskMatrixWeights';
import { EbrLegalPersonality } from '../../types/phase2Compliance';

export const DEFAULT_SPEI_EXTORTION_KEYWORDS: ReadonlyArray<string> = [
  'apoyo',
  'urgente',
  'celda',
  'donativo',
  'rescate',
  'piso',
  'cuota',
  'proteccion',
  'penal',
  'reclusorio',
  'fianza',
  'emergencia',
  'secuestro',
  'extorsion',
];

export interface DynamicPldCashAndExtortionConfig {
  readonly fxRateUsdMxn: Decimal;
  readonly cashIndividualPfMxn: Decimal;
  readonly cashIndividualPmPfaeMxn: Decimal;
  readonly cashMonthlyAccumMxn: Decimal;
  readonly cashMonthlyAccumUsd: Decimal;
  readonly fxCashDgApprovalPfUsd: Decimal;
  readonly fxCashDgApprovalPmUsd: Decimal;
  readonly extortionSpeiKeywords: ReadonlyArray<string>;
}

export const DEFAULT_PLD_CASH_AND_EXTORTION_CONFIG: DynamicPldCashAndExtortionConfig = {
  fxRateUsdMxn: new Decimal('20.000000'),
  cashIndividualPfMxn: new Decimal('300000.00'),
  cashIndividualPmPfaeMxn: new Decimal('500000.00'),
  cashMonthlyAccumMxn: new Decimal('1000000.00'),
  cashMonthlyAccumUsd: new Decimal('100000.00'),
  fxCashDgApprovalPfUsd: new Decimal('7500.00'),
  fxCashDgApprovalPmUsd: new Decimal('50000.00'),
  extortionSpeiKeywords: DEFAULT_SPEI_EXTORTION_KEYWORDS,
};

function normalizeNfdLower(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function escapeRegexLiteral(literal: string): string {
  return literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseKeywordsJsonSafe(rawJson: string | null | undefined): ReadonlyArray<string> {
  if (!rawJson) return DEFAULT_SPEI_EXTORTION_KEYWORDS;
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) return DEFAULT_SPEI_EXTORTION_KEYWORDS;
    const cleaned = parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .map((item) => normalizeNfdLower(item));
    return cleaned.length > 0 ? Array.from(new Set(cleaned)) : DEFAULT_SPEI_EXTORTION_KEYWORDS;
  } catch {
    return DEFAULT_SPEI_EXTORTION_KEYWORDS;
  }
}

/**
 * Carga dinámicamente los umbrales MXN/USD y el catálogo de keywords SPEI desde
 * `system_financial_parameters`, con fallback seguro documentado si la BD no responde.
 */
export async function loadDynamicPldCashAndExtortionConfig(): Promise<DynamicPldCashAndExtortionConfig> {
  try {
    const res = await db.query<{
      param_key: string;
      param_numeric_value: string | null;
      param_text_value: string | null;
    }>(`
      SELECT param_key, param_numeric_value, param_text_value
      FROM system_financial_parameters
      WHERE param_key IN (
        'PLD_USD_MXN_FIX_RATE',
        'PLD_CASH_INDIVIDUAL_PF_MXN',
        'PLD_CASH_INDIVIDUAL_PM_PFAE_MXN',
        'PLD_CASH_MONTHLY_ACCUM_MXN',
        'PLD_CASH_MONTHLY_ACCUM_USD',
        'PLD_FX_CASH_DG_APPROVAL_PF_USD',
        'PLD_FX_CASH_DG_APPROVAL_PM_USD',
        'PLD_EXTORTION_SPEI_KEYWORDS_JSON'
      )
    `);

    const numMap = new Map<string, string>();
    const txtMap = new Map<string, string>();
    for (const row of res.rows) {
      if (row.param_numeric_value !== null && row.param_numeric_value !== undefined) {
        numMap.set(row.param_key, String(row.param_numeric_value));
      }
      if (row.param_text_value !== null && row.param_text_value !== undefined) {
        txtMap.set(row.param_key, String(row.param_text_value));
      }
    }

    return {
      fxRateUsdMxn: sanitizeDecimalString(numMap.get('PLD_USD_MXN_FIX_RATE'), '20.000000'),
      cashIndividualPfMxn: sanitizeDecimalString(numMap.get('PLD_CASH_INDIVIDUAL_PF_MXN'), '300000.00'),
      cashIndividualPmPfaeMxn: sanitizeDecimalString(numMap.get('PLD_CASH_INDIVIDUAL_PM_PFAE_MXN'), '500000.00'),
      cashMonthlyAccumMxn: sanitizeDecimalString(numMap.get('PLD_CASH_MONTHLY_ACCUM_MXN'), '1000000.00'),
      cashMonthlyAccumUsd: sanitizeDecimalString(numMap.get('PLD_CASH_MONTHLY_ACCUM_USD'), '100000.00'),
      fxCashDgApprovalPfUsd: sanitizeDecimalString(numMap.get('PLD_FX_CASH_DG_APPROVAL_PF_USD'), '7500.00'),
      fxCashDgApprovalPmUsd: sanitizeDecimalString(numMap.get('PLD_FX_CASH_DG_APPROVAL_PM_USD'), '50000.00'),
      extortionSpeiKeywords: parseKeywordsJsonSafe(txtMap.get('PLD_EXTORTION_SPEI_KEYWORDS_JSON')),
    };
  } catch {
    return DEFAULT_PLD_CASH_AND_EXTORTION_CONFIG;
  }
}

export interface CashThresholdEvaluationInput {
  readonly clientId: string;
  readonly legalPersonality: EbrLegalPersonality;
  readonly currency: 'MXN' | 'USD';
  readonly singleOperationAmount: string;
  /** Acumulado del cliente en el mismo mes calendario (incluyendo la operación actual) */
  readonly clientMonthlyAccumulatedAmountMxn?: string;
  readonly clientMonthlyAccumulatedAmountUsd?: string;
}

export interface CashThresholdEvaluationResult {
  readonly clientId: string;
  readonly operationAmountMxn: string;
  readonly operationAmountUsd: string;
  readonly requiresDirectionGeneralApproval: boolean;
  readonly requiresMonthlyEnhancedRegistry: boolean;
  readonly triggeredRules: ReadonlyArray<string>;
}

/**
 * Evalúa umbrales de efectivo MXN/USD (Manual PLD Cap. II.VI, pp. 179–181) exclusivamente con Decimal.js.
 */
export function evaluateCashOperationThresholdsDeterministic(
  input: CashThresholdEvaluationInput,
  config: DynamicPldCashAndExtortionConfig = DEFAULT_PLD_CASH_AND_EXTORTION_CONFIG
): CashThresholdEvaluationResult {
  const rawAmt = sanitizeDecimalString(input.singleOperationAmount, '0.00');
  const amountMxn =
    input.currency === 'MXN'
      ? rawAmt.toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
      : rawAmt.times(config.fxRateUsdMxn).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  const amountUsd =
    input.currency === 'USD'
      ? rawAmt.toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
      : rawAmt.dividedBy(config.fxRateUsdMxn).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

  const triggeredRules: string[] = [];
  let requiresDirectionGeneralApproval = false;
  let requiresMonthlyEnhancedRegistry = false;

  const isPf = input.legalPersonality === 'PERSONA_FISICA';

  if (input.currency === 'MXN') {
    if (isPf && amountMxn.greaterThan(config.cashIndividualPfMxn)) {
      requiresDirectionGeneralApproval = true;
      triggeredRules.push('DG_APPROVAL_REQUIRED_MXN_PF');
    } else if (!isPf && amountMxn.greaterThan(config.cashIndividualPmPfaeMxn)) {
      requiresDirectionGeneralApproval = true;
      triggeredRules.push('DG_APPROVAL_REQUIRED_MXN_PM_PFAE');
    }
  } else {
    if (isPf && amountUsd.greaterThan(config.fxCashDgApprovalPfUsd)) {
      requiresDirectionGeneralApproval = true;
      triggeredRules.push('DG_APPROVAL_REQUIRED_FX_PF_USD');
    } else if (!isPf && amountUsd.greaterThan(config.fxCashDgApprovalPmUsd)) {
      requiresDirectionGeneralApproval = true;
      triggeredRules.push('DG_APPROVAL_REQUIRED_FX_PM_USD');
    }
  }

  const monthlyMxn = input.clientMonthlyAccumulatedAmountMxn
    ? sanitizeDecimalString(input.clientMonthlyAccumulatedAmountMxn, '0.00')
    : amountMxn;
  const monthlyUsd = input.clientMonthlyAccumulatedAmountUsd
    ? sanitizeDecimalString(input.clientMonthlyAccumulatedAmountUsd, '0.00')
    : amountUsd;

  if (monthlyMxn.greaterThanOrEqualTo(config.cashMonthlyAccumMxn)) {
    requiresMonthlyEnhancedRegistry = true;
    triggeredRules.push('MONTHLY_ENHANCED_MONITORING_MXN');
  }
  if (monthlyUsd.greaterThanOrEqualTo(config.cashMonthlyAccumUsd)) {
    requiresMonthlyEnhancedRegistry = true;
    triggeredRules.push('MONTHLY_ENHANCED_MONITORING_USD');
  }

  return {
    clientId: input.clientId,
    operationAmountMxn: amountMxn.toFixed(2),
    operationAmountUsd: amountUsd.toFixed(2),
    requiresDirectionGeneralApproval,
    requiresMonthlyEnhancedRegistry,
    triggeredRules,
  };
}

export type SpeiExtortionSeverity = 'NONE' | 'MEDIUM_OC_REVIEW' | 'HIGH_PRIORITY_SITI_24H';

export interface SpeiExtortionEvaluationInput {
  readonly speiConcept: string;
  readonly amountMxn: string;
  readonly declaredFortnightlyQuotaMxn?: string;
  readonly distinctUnrelatedOriginators30d?: number;
  readonly accountAgeMonths?: number;
  /** Hora local 0..23 de ejecución de la transferencia SPEI */
  readonly localHour24?: number;
}

export interface SpeiExtortionEvaluationResult {
  readonly severity: SpeiExtortionSeverity;
  readonly matchedKeywords: ReadonlyArray<string>;
  readonly behavioralSignals: ReadonlyArray<string>;
  readonly escalateToSiti24h: boolean;
}

/**
 * Detector Determinista de Extorsión SPEI (Guía UIF 8 Abril 2026):
 *  - Normalización NFD + frontera de palabra (\b) sobre catálogo parametrizable.
 *  - Corroboración conductual: >=3 emisores distintos en 30d, cuenta <6 meses,
 *    horario nocturno 23:00–05:00, o monto > 2x cuota quincenal declarada.
 */
export function evaluateSpeiExtortionRiskDeterministic(
  input: SpeiExtortionEvaluationInput,
  keywords: ReadonlyArray<string> = DEFAULT_SPEI_EXTORTION_KEYWORDS
): SpeiExtortionEvaluationResult {
  const normalizedConcept = normalizeNfdLower(input.speiConcept ?? '');
  const matchedKeywords: string[] = [];

  for (const rawKw of keywords) {
    const kw = normalizeNfdLower(rawKw);
    if (!kw) continue;
    const regex = new RegExp(`\\b${escapeRegexLiteral(kw)}\\b`, 'i');
    if (regex.test(normalizedConcept)) {
      matchedKeywords.push(kw);
    }
  }

  const behavioralSignals: string[] = [];

  if (
    input.distinctUnrelatedOriginators30d !== undefined &&
    new Decimal(String(input.distinctUnrelatedOriginators30d)).greaterThanOrEqualTo(new Decimal('3'))
  ) {
    behavioralSignals.push('DISTINCT_ORIGINATORS_30D_GTE_3');
  }

  if (
    input.accountAgeMonths !== undefined &&
    new Decimal(String(input.accountAgeMonths)).lessThan(new Decimal('6'))
  ) {
    behavioralSignals.push('RECENT_ACCOUNT_LT_6_MONTHS');
  }

  if (input.localHour24 !== undefined) {
    const hr = new Decimal(String(input.localHour24));
    if (hr.greaterThanOrEqualTo(new Decimal('23')) || hr.lessThanOrEqualTo(new Decimal('5'))) {
      behavioralSignals.push('UNUSUAL_NOCTURNAL_HOUR');
    }
  }

  if (input.declaredFortnightlyQuotaMxn) {
    const amountDec = sanitizeDecimalString(input.amountMxn, '0.00');
    const quotaDec = sanitizeDecimalString(input.declaredFortnightlyQuotaMxn, '0.00');
    if (quotaDec.greaterThan(new Decimal('0')) && amountDec.greaterThan(quotaDec.times(new Decimal('2')))) {
      behavioralSignals.push('AMOUNT_GT_2X_DECLARED_QUOTA');
    }
  }

  let severity: SpeiExtortionSeverity = 'NONE';
  if (matchedKeywords.length > 0 && behavioralSignals.length > 0) {
    severity = 'HIGH_PRIORITY_SITI_24H';
  } else if (matchedKeywords.length > 0 || behavioralSignals.length >= 2) {
    severity = 'MEDIUM_OC_REVIEW';
  }

  return {
    severity,
    matchedKeywords,
    behavioralSignals,
    escalateToSiti24h: severity === 'HIGH_PRIORITY_SITI_24H',
  };
}
