/**
 * CONSTRUCTOR TRANSACCIONAL ACID DE REPORTE SITI TIPO 2 DESDE DICTAMEN CONFIRMED_BLOCKED
 *
 * Módulo hoja dedicado (Regla 3 Anti-God-Object — mantiene `pldScreeningService.ts < 580L`).
 * - Lee el tipo de cambio FIX desde `system_financial_parameters.PLD_USD_MXN_FIX_RATE` (Regla 2 HRU).
 * - Reutiliza `enforceCol40MandatoryPrefix` de `sitiLayoutGenerator.ts` (APO-042).
 * - Ejecuta INSERT en `pld_cnbv_reports_and_whistleblowing` y sellado WORM `SITI_REPORT_AUTO_GENERATED`
 *   dentro de la misma transacción `tx` (rollback completo si cualquier paso falla).
 *
 * @implements CRUSE-APO-2026-083-B1
 */

import crypto from 'node:crypto';
import Decimal from 'decimal.js';
import { TxHandle } from '../db/connectionPool';
import { auditEventStore } from '../audit/auditEventStore';
import { maskEmailForAudit } from '../audit/auditMask';
import { sanitizeDecimalString } from '../../config/riskMatrixWeights';
import { enforceCol40MandatoryPrefix } from './sitiLayoutGenerator';
import { PldListType, TentativeAmountReportingMode, UserRole } from '../../types';

const BLOCKED_PERSONS_LISTS: ReadonlySet<PldListType> = new Set([
  'UIF_PERSONAS_BLOQUEADAS',
  'UN_CONSOLIDATED_SANCTIONS',
  'OFAC_SDN',
]);

export interface AutoSitiReportTxInput {
  readonly alertId: string;
  readonly entityType: 'EXPEDIENTE' | 'INVESTOR';
  readonly entityId: string;
  readonly entityMaskedName: string;
  readonly entityMaskedId: string;
  readonly entityRfcMasked: string | null;
  readonly blindIndexPrefix: string;
  readonly listType: PldListType;
  readonly officialReference: string;
  readonly detectionChannel: 'BATCH_SCREENING' | 'REALTIME_ORIGINATION';
  readonly exposureAmount: Decimal;
  readonly justificationNotes: string;
  readonly actorEmail: string;
  readonly actorRole: UserRole;
  readonly sourceIp: string;
  readonly simulateInsertFailure?: boolean;
}

export async function insertAutoSitiReportInTx(
  tx: TxHandle,
  input: AutoSitiReportTxInput
): Promise<string> {
  const now = new Date();
  const nowIso = now.toISOString();
  const reportId = `cnbv_rep_rul_${crypto.randomBytes(6).toString('hex')}`;

  const prefixType: 'Lista de Personas Bloqueadas' | 'Reporte de 24 Horas' =
    BLOCKED_PERSONS_LISTS.has(input.listType) ? 'Lista de Personas Bloqueadas' : 'Reporte de 24 Horas';

  const amountMode: TentativeAmountReportingMode =
    input.detectionChannel === 'REALTIME_ORIGINATION' ? 'ZERO_EOPERATIVO' : 'REQUESTED_AMOUNT_BLOCKED';
  const col11MxnDec =
    amountMode === 'ZERO_EOPERATIVO'
      ? new Decimal('0')
      : input.exposureAmount.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

  // Regla 2 HRU: Leer tipo de cambio FIX desde system_financial_parameters (fallback 19.85 solo si falta en entorno de pruebas)
  const fxRes = await tx.query<{ param_numeric_value: string | number | null }>(
    `SELECT param_numeric_value FROM system_financial_parameters WHERE param_key = 'PLD_USD_MXN_FIX_RATE'`
  );
  const fxRaw = fxRes.rows[0]?.param_numeric_value;
  const fxRateDec = sanitizeDecimalString(fxRaw !== null && fxRaw !== undefined ? String(fxRaw) : '19.850000', '19.850000');
  const col11UsdDec = col11MxnDec.dividedBy(fxRateDec).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

  const sanitizeSiti = (s: string) => s.toUpperCase().replace(/[;|\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  const cleanNotes = sanitizeSiti(input.justificationNotes);
  const cleanRef = sanitizeSiti(input.officialReference || 'SIN OFICIO');

  const rawCol40 = `DICTAMEN CONFIRMED_BLOCKED DE ALERTA ${input.alertId} (${input.entityType} ${input.entityId}). LISTA: ${input.listType} (${cleanRef}). MONTO COL11: ${col11MxnDec.toFixed(2)} MXN. SUSTENTO: ${cleanNotes}`;
  const col40Description = enforceCol40MandatoryPrefix(prefixType, rawCol40).slice(0, 4000);
  const col41Reasons = sanitizeSiti(
    `COINCIDENCIA CONFIRMADA EN LISTA ${input.listType} (OFICIO: ${cleanRef}) DETECTADA VIA ${input.detectionChannel}. DICTAMEN OFICIAL DE CUMPLIMIENTO: ${cleanNotes}`
  ).slice(0, 4000);

  const deadline60dIso = new Date(now.getTime() + 60 * 86_400_000).toISOString();
  const deadline24hIso = new Date(now.getTime() + 24 * 3_600_000).toISOString();
  const retentionUntilYear = now.getUTCFullYear() + 10;

  if (input.simulateInsertFailure) {
    throw new Error('SITI_AUTO_REPORT_INSERT_SIMULATED_FAILURE');
  }

  await tx.execute(
    `INSERT INTO pld_cnbv_reports_and_whistleblowing (
       id, report_category, siti_report_type_code, expediente_id,
       subject_masked_name, subject_curp_masked, subject_rfc_masked, hub_code,
       operation_amount_mxn, operation_amount_usd, applied_fx_rate_usd_mxn,
       tentative_amount_mode, mandatory_col40_prefix,
       col40_operation_description, col41_inusual_reasons,
       is_anonymous_whistleblowing, reporter_role_or_channel,
       detected_at, investigation_deadline_at, ccc_session_at,
       ccc_decision, ccc_justification_notes, uif_transmission_deadline_at,
       sla_clock_status, retention_until_year, created_at
     ) VALUES ($1, 'ROI_EOPERATIVO_TENTATIVA', '2', $2, $3, $4, $5, 'HUB-CUU', $6, $7, $8, $9, $10, $11, $12, 0, 'DICTAMEN_OFICIAL_CUMPLIMIENTO', $13, $14, $15, 'DIRECT_24H_BYPASS_CCC', $16, $17, 'URGENT_24H', $18, $19)`,
    [
      reportId,
      input.entityType === 'EXPEDIENTE' ? input.entityId : null,
      input.entityMaskedName,
      input.entityMaskedId,
      input.entityRfcMasked ?? 'XXXX000000XXX',
      col11MxnDec.toFixed(2),
      col11UsdDec.toFixed(2),
      fxRateDec.toFixed(6),
      amountMode,
      prefixType,
      col40Description,
      col41Reasons,
      nowIso,
      deadline60dIso,
      nowIso,
      input.justificationNotes.trim(),
      deadline24hIso,
      retentionUntilYear,
      nowIso,
    ]
  );

  await auditEventStore.appendInTx(tx, {
    action: 'SITI_REPORT_AUTO_GENERATED',
    actorEmail: maskEmailForAudit(input.actorEmail),
    actorRole: input.actorRole,
    outcome: 'success',
    sourceIp: input.sourceIp,
    sourceSummary: 'pldRulingSitiReportBuilder',
    curpMasked: input.entityMaskedId,
    blindCurpPrefix: input.blindIndexPrefix,
    expedienteId: input.entityType === 'EXPEDIENTE' ? input.entityId : undefined,
    details: `Reporte SITI Tipo 2 (${reportId}) autogenerado por dictamen CONFIRMED_BLOCKED de alerta ${input.alertId} (Col11=${col11MxnDec.toFixed(2)}, Prefijo='${prefixType}. ').`,
  });

  return reportId;
}
