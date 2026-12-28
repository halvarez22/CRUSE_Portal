/**
 * SUITE FORENSE CRUSE-APO-2026-086-C (15 CASOS — UMBRALES PLD DINÁMICOS, EXTORSIÓN SPEI UIF 2026 Y CHECKLIST ALTO RIESGO)
 *
 * Verifica los 6 Guardrails ISO 27034 exigidos por Auditoría Forense:
 *  1) Higiene releaseExpediente en server.ts (CRUSE-APO-2026-086-C + soporte process.env)
 *  2) Semillas SQLite + Postgres en system_financial_parameters y carga dinámica
 *  3) Umbral efectivo PF (> $300,000 MXN)
 *  4) Umbral efectivo PFAE/PM/Fideicomiso (> $500,000 MXN)
 *  5) Acumulado mensual por cliente (>= $1,000,000 MXN / >= $100,000 USD)
 *  6) Umbral divisa autorización DG (> $7,500 USD PF / > $50,000 USD PM)
 *  7) Extorsión SPEI — NFD + frontera de palabra (\b) sin falsos positivos por subcadena
 *  8) Extorsión SPEI — Escalamiento HIGH_PRIORITY_SITI_24H por señales conductuales UIF Abril 2026
 *  9) Extorsión SPEI — Horario nocturno atípico (23:00–05:00)
 * 10) Extorsión SPEI — Catálogo dinámico inyectado en BD (Regla 2 HRU)
 * 11) Checklist Alto Riesgo — 4/4 documentos vigentes → approved=true, hardBlock=false
 * 12) Checklist Alto Riesgo — Hard Block por faltante (Visita Domiciliaria Anexo X sin foto exterior)
 * 13) Checklist Alto Riesgo — Hard Block por vencimiento anual (> 365 días) + ventana 5 días hábiles
 * 14) Checklist Alto Riesgo — Grado BAJO exento + Auditoría estática Zero-Float (FORBIDDEN_FLOAT_MATCHES=0)
 * 15) Límite Anti-God-Object (Regla 3): todos los archivos creados/modificados < 580 líneas
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { db } from '../src/services/db/connectionPool';
import {
  evaluateCashOperationThresholdsDeterministic,
  evaluateSpeiExtortionRiskDeterministic,
  loadDynamicPldCashAndExtortionConfig,
} from '../src/services/pld/pldCashThresholdsAndExtortionService';
import { validateHighRiskExpedienteChecklist } from '../src/services/pld/highRiskChecklistValidator';

async function run(): Promise<void> {
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = '';

  // Aplicar migración SQLite 021 idempotente directamente para validar semillas
  const sqliteMigSql = fs.readFileSync(
    path.resolve(process.cwd(), 'db/migrations/021_apo_086c_pld_thresholds_and_extortion_params.sql'),
    'utf8'
  );
  await db.execute(sqliteMigSql);

  let passed = 0;

  // CASO 1: Higiene releaseExpediente en server.ts
  const serverSrc = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf8');
  assert.ok(
    serverSrc.includes("process.env.RELEASE_EXPEDIENTE || 'CRUSE-APO-2026-086-C'"),
    'Caso 1: server.ts debe declarar RELEASE_EXPEDIENTE dinámico con default CRUSE-APO-2026-086-C'
  );
  assert.ok(!serverSrc.includes("'CRUSE-APO-2026-077'"), 'Caso 1: eliminar referencia obsoleta 077');
  console.log('CASO_1_HIGIENE_RELEASE_EXPEDIENTE_SERVER: PASS');
  passed++;

  // CASO 2: Semillas SQLite + Postgres y carga dinámica desde system_financial_parameters
  const pgMigSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'db/postgres/015_apo_086c_pld_thresholds_and_extortion_params.sql'),
    'utf8'
  );
  assert.ok(pgMigSrc.includes('ON CONFLICT (param_key) DO NOTHING'), 'Caso 2: migración Postgres idempotente');
  const dynCfg = await loadDynamicPldCashAndExtortionConfig();
  assert.equal(dynCfg.cashIndividualPfMxn.toFixed(2), '300000.00');
  assert.equal(dynCfg.cashIndividualPmPfaeMxn.toFixed(2), '500000.00');
  assert.equal(dynCfg.cashMonthlyAccumMxn.toFixed(2), '1000000.00');
  assert.equal(dynCfg.cashMonthlyAccumUsd.toFixed(2), '100000.00');
  assert.equal(dynCfg.fxCashDgApprovalPfUsd.toFixed(2), '7500.00');
  assert.equal(dynCfg.fxCashDgApprovalPmUsd.toFixed(2), '50000.00');
  assert.ok(dynCfg.extortionSpeiKeywords.length >= 14, 'Caso 2: al menos 14 keywords SPEI cargadas desde BD');
  console.log('CASO_2_SEMILLAS_Y_CARGA_DINAMICA_PARAMETROS: PASS');
  passed++;

  // CASO 3: Umbral Efectivo PF (> $300,000 MXN)
  const pfExact = evaluateCashOperationThresholdsDeterministic(
    { clientId: 'cli_pf_1', legalPersonality: 'PERSONA_FISICA', currency: 'MXN', singleOperationAmount: '300000.00' },
    dynCfg
  );
  assert.equal(pfExact.requiresDirectionGeneralApproval, false);

  const pfOver = evaluateCashOperationThresholdsDeterministic(
    { clientId: 'cli_pf_1', legalPersonality: 'PERSONA_FISICA', currency: 'MXN', singleOperationAmount: '300000.01' },
    dynCfg
  );
  assert.equal(pfOver.requiresDirectionGeneralApproval, true);
  assert.ok(pfOver.triggeredRules.includes('DG_APPROVAL_REQUIRED_MXN_PF'));
  console.log('CASO_3_UMBRAL_EFECTIVO_PF_300K_MXN: PASS');
  passed++;

  // CASO 4: Umbral Efectivo PFAE / PM / Fideicomiso (> $500,000 MXN)
  const pmExact = evaluateCashOperationThresholdsDeterministic(
    { clientId: 'cli_pm_1', legalPersonality: 'PERSONA_MORAL', currency: 'MXN', singleOperationAmount: '500000.00' },
    dynCfg
  );
  assert.equal(pmExact.requiresDirectionGeneralApproval, false);

  const pmOver = evaluateCashOperationThresholdsDeterministic(
    { clientId: 'cli_pm_1', legalPersonality: 'PFAE', currency: 'MXN', singleOperationAmount: '500000.01' },
    dynCfg
  );
  assert.equal(pmOver.requiresDirectionGeneralApproval, true);
  assert.ok(pmOver.triggeredRules.includes('DG_APPROVAL_REQUIRED_MXN_PM_PFAE'));
  console.log('CASO_4_UMBRAL_EFECTIVO_PM_PFAE_500K_MXN: PASS');
  passed++;

  // CASO 5: Acumulado mensual por cliente (>= $1,000,000 MXN / >= $100,000 USD)
  const monthlyMxn = evaluateCashOperationThresholdsDeterministic(
    {
      clientId: 'cli_acc_1',
      legalPersonality: 'PERSONA_FISICA',
      currency: 'MXN',
      singleOperationAmount: '250000.00',
      clientMonthlyAccumulatedAmountMxn: '1000000.00',
    },
    dynCfg
  );
  assert.equal(monthlyMxn.requiresMonthlyEnhancedRegistry, true);
  assert.ok(monthlyMxn.triggeredRules.includes('MONTHLY_ENHANCED_MONITORING_MXN'));

  const monthlyUsd = evaluateCashOperationThresholdsDeterministic(
    {
      clientId: 'cli_acc_2',
      legalPersonality: 'PERSONA_MORAL',
      currency: 'USD',
      singleOperationAmount: '10000.00',
      clientMonthlyAccumulatedAmountUsd: '100000.00',
    },
    dynCfg
  );
  assert.equal(monthlyUsd.requiresMonthlyEnhancedRegistry, true);
  assert.ok(monthlyUsd.triggeredRules.includes('MONTHLY_ENHANCED_MONITORING_USD'));
  console.log('CASO_5_ACUMULADO_MENSUAL_1M_MXN_100K_USD: PASS');
  passed++;

  // CASO 6: Umbral divisa autorización DG (> $7,500 USD PF / > $50,000 USD PM)
  const fxPfOver = evaluateCashOperationThresholdsDeterministic(
    { clientId: 'cli_fx_1', legalPersonality: 'PERSONA_FISICA', currency: 'USD', singleOperationAmount: '7500.01' },
    dynCfg
  );
  assert.equal(fxPfOver.requiresDirectionGeneralApproval, true);
  assert.ok(fxPfOver.triggeredRules.includes('DG_APPROVAL_REQUIRED_FX_PF_USD'));

  const fxPmOver = evaluateCashOperationThresholdsDeterministic(
    { clientId: 'cli_fx_2', legalPersonality: 'FIDEICOMISO', currency: 'USD', singleOperationAmount: '50000.01' },
    dynCfg
  );
  assert.equal(fxPmOver.requiresDirectionGeneralApproval, true);
  assert.ok(fxPmOver.triggeredRules.includes('DG_APPROVAL_REQUIRED_FX_PM_USD'));
  console.log('CASO_6_UMBRAL_DIVISA_DG_7500_Y_50000_USD: PASS');
  passed++;

  // CASO 7: Extorsión SPEI — NFD + frontera de palabra sin falsos positivos
  const literalMatch = evaluateSpeiExtortionRiskDeterministic(
    { speiConcept: 'Apóyo urgente para celda', amountMxn: '1500.00' },
    dynCfg.extortionSpeiKeywords
  );
  assert.equal(literalMatch.severity, 'MEDIUM_OC_REVIEW');
  assert.ok(literalMatch.matchedKeywords.includes('apoyo'));
  assert.ok(literalMatch.matchedKeywords.includes('urgente'));
  assert.ok(literalMatch.matchedKeywords.includes('celda'));

  const falseSubstring = evaluateSpeiExtortionRiskDeterministic(
    { speiConcept: 'Pago quincenal de apoyatura excelente sin novedad', amountMxn: '1500.00' },
    dynCfg.extortionSpeiKeywords
  );
  assert.equal(falseSubstring.severity, 'NONE');
  assert.equal(falseSubstring.matchedKeywords.length, 0);
  console.log('CASO_7_SPEI_NFD_WORD_BOUNDARY_CERO_FALSOS_POSITIVOS: PASS');
  passed++;

  // CASO 8: Extorsión SPEI — Escalamiento HIGH_PRIORITY_SITI_24H por señales conductuales UIF 2026
  const highPriority = evaluateSpeiExtortionRiskDeterministic(
    {
      speiConcept: 'Donativo familiar',
      amountMxn: '9000.00',
      declaredFortnightlyQuotaMxn: '2000.00',
      distinctUnrelatedOriginators30d: 4,
      accountAgeMonths: 2,
    },
    dynCfg.extortionSpeiKeywords
  );
  assert.equal(highPriority.severity, 'HIGH_PRIORITY_SITI_24H');
  assert.equal(highPriority.escalateToSiti24h, true);
  assert.ok(highPriority.behavioralSignals.includes('DISTINCT_ORIGINATORS_30D_GTE_3'));
  assert.ok(highPriority.behavioralSignals.includes('RECENT_ACCOUNT_LT_6_MONTHS'));
  assert.ok(highPriority.behavioralSignals.includes('AMOUNT_GT_2X_DECLARED_QUOTA'));
  console.log('CASO_8_SPEI_ESCALAMIENTO_HIGH_PRIORITY_SITI_24H: PASS');
  passed++;

  // CASO 9: Extorsión SPEI — Horario nocturno atípico (23:00–05:00)
  const nocturnal = evaluateSpeiExtortionRiskDeterministic(
    { speiConcept: 'Cuota de proteccion', amountMxn: '3000.00', localHour24: 2 },
    dynCfg.extortionSpeiKeywords
  );
  assert.equal(nocturnal.severity, 'HIGH_PRIORITY_SITI_24H');
  assert.ok(nocturnal.behavioralSignals.includes('UNUSUAL_NOCTURNAL_HOUR'));
  console.log('CASO_9_SPEI_HORARIO_NOCTURNO_ATIPICO: PASS');
  passed++;

  // CASO 10: Extorsión SPEI — Catálogo dinámico inyectado en BD (Regla 2 HRU)
  const originalRow = await db.query<{ param_text_value: string | null }>(
    `SELECT param_text_value FROM system_financial_parameters WHERE param_key = 'PLD_EXTORTION_SPEI_KEYWORDS_JSON'`
  );
  const originalJson = originalRow.rows[0]?.param_text_value ?? null;
  try {
    await db.execute(
      `UPDATE system_financial_parameters SET param_text_value = $1 WHERE param_key = 'PLD_EXTORTION_SPEI_KEYWORDS_JSON'`,
      [JSON.stringify(['derechopiso_custom', 'apoyo'])]
    );
    const reloaded = await loadDynamicPldCashAndExtortionConfig();
    const customHit = evaluateSpeiExtortionRiskDeterministic(
      { speiConcept: 'Transferencia derechopiso_custom', amountMxn: '2000.00' },
      reloaded.extortionSpeiKeywords
    );
    assert.ok(customHit.matchedKeywords.includes('derechopiso_custom'));
  } finally {
    if (originalJson !== null) {
      await db.execute(
        `UPDATE system_financial_parameters SET param_text_value = $1 WHERE param_key = 'PLD_EXTORTION_SPEI_KEYWORDS_JSON'`,
        [originalJson]
      );
    }
  }
  console.log('CASO_10_SPEI_CATALOGO_DINAMICO_BD: PASS');
  passed++;

  // CASO 11: Checklist Alto Riesgo — 4/4 documentos vigentes
  const validChecklist = validateHighRiskExpedienteChecklist({
    expedienteId: 'exp_hr_ok',
    riskGrade: 'ALTO',
    classifiedHighRiskAtIso: '2026-12-20T10:00:00.000Z',
    evaluationDateIso: '2026-12-23T10:00:00.000Z',
    hasOcNotification: true,
    hasDirectionWrittenAuthorization: true,
    homeVisitAnexoX: { present: true, hasExteriorPhoto: true, signedDateIso: '2026-12-21T10:00:00.000Z' },
    complementaryQuestionnaireAnexoXI: { present: true, signedDateIso: '2026-12-21T10:00:00.000Z' },
  });
  assert.equal(validChecklist.approved, true);
  assert.equal(validChecklist.hardBlock, false);
  assert.equal(validChecklist.missingDocuments.length, 0);
  assert.equal(validChecklist.expiredDocuments.length, 0);
  console.log('CASO_11_CHECKLIST_ALTO_RIESGO_4_DE_4_VIGENTES: PASS');
  passed++;

  // CASO 12: Checklist Alto Riesgo — Hard Block por faltante (sin foto exterior Anexo X)
  const missingPhoto = validateHighRiskExpedienteChecklist({
    expedienteId: 'exp_hr_missing',
    riskGrade: 'ALTO',
    classifiedHighRiskAtIso: '2026-12-20T10:00:00.000Z',
    evaluationDateIso: '2026-12-22T10:00:00.000Z',
    hasOcNotification: true,
    hasDirectionWrittenAuthorization: false,
    homeVisitAnexoX: { present: true, hasExteriorPhoto: false, signedDateIso: '2026-12-21T10:00:00.000Z' },
    complementaryQuestionnaireAnexoXI: { present: true, signedDateIso: '2026-12-21T10:00:00.000Z' },
  });
  assert.equal(missingPhoto.approved, false);
  assert.equal(missingPhoto.hardBlock, true);
  assert.ok(missingPhoto.missingDocuments.includes('DIRECTION_WRITTEN_AUTHORIZATION'));
  assert.ok(missingPhoto.missingDocuments.includes('HOME_VISIT_ANEXO_X_WITH_PHOTO'));
  console.log('CASO_12_CHECKLIST_ALTO_RIESGO_HARD_BLOCK_FALTANTE: PASS');
  passed++;

  // CASO 13: Checklist Alto Riesgo — Vencimiento anual (> 365 días) + ventana 5 días hábiles vencida
  const expiredDoc = validateHighRiskExpedienteChecklist({
    expedienteId: 'exp_hr_expired',
    riskGrade: 'ALTO',
    classifiedHighRiskAtIso: '2026-12-01T10:00:00.000Z',
    evaluationDateIso: '2026-12-15T10:00:00.000Z',
    hasOcNotification: true,
    hasDirectionWrittenAuthorization: true,
    homeVisitAnexoX: { present: true, hasExteriorPhoto: true, signedDateIso: '2026-12-02T10:00:00.000Z' },
    complementaryQuestionnaireAnexoXI: { present: true, signedDateIso: '2025-12-10T10:00:00.000Z' },
  });
  assert.equal(expiredDoc.approved, false);
  assert.equal(expiredDoc.hardBlock, true);
  assert.ok(expiredDoc.expiredDocuments.includes('COMPLEMENTARY_QUESTIONNAIRE_ANEXO_XI'));
  assert.equal(expiredDoc.overdueFiveBusinessDays, true);
  console.log('CASO_13_CHECKLIST_ALTO_RIESGO_VENCIMIENTO_ANUAL_5_DIAS: PASS');
  passed++;

  // CASO 14: Grado BAJO exento + Auditoría estática Zero-Float
  const lowRisk = validateHighRiskExpedienteChecklist({
    expedienteId: 'exp_low_1',
    riskGrade: 'BAJO',
    classifiedHighRiskAtIso: '2026-12-01T10:00:00.000Z',
    hasOcNotification: false,
    hasDirectionWrittenAuthorization: false,
    homeVisitAnexoX: { present: false, hasExteriorPhoto: false },
    complementaryQuestionnaireAnexoXI: { present: false },
  });
  assert.equal(lowRisk.approved, true);
  assert.equal(lowRisk.hardBlock, false);

  for (const rel of [
    'src/services/pld/pldCashThresholdsAndExtortionService.ts',
    'src/services/pld/highRiskChecklistValidator.ts',
  ]) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
    assert.ok(!/\b(Number|parseFloat|parseInt)\b/.test(src), `Caso 14: prohibido float nativo en ${rel}`);
  }
  console.log('CASO_14_BAJO_RIESGO_EXENTO_Y_ZERO_FLOAT_AUDIT: PASS');
  passed++;

  // CASO 15: Límite Anti-God-Object (Regla 3 — < 580 líneas)
  const filesToCheck = [
    'server.ts',
    'src/services/pld/pldCashThresholdsAndExtortionService.ts',
    'src/services/pld/highRiskChecklistValidator.ts',
    'tests/verify_apo_086c_thresholds_spei_extortion_and_high_risk.ts',
  ];
  const counts: string[] = [];
  for (const rel of filesToCheck) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8').split(/\r?\n/).length;
    assert.ok(lines < 580, `Caso 15: ${rel} (${lines}L) excede < 580L`);
    counts.push(`${path.basename(rel)}=${lines}L`);
  }
  console.log(`CASO_15_ANTI_GOD_OBJECT_LIMITS (${counts.join(', ')}): PASS`);
  passed++;

  console.log(`ALL_APO_086C_UNIT_TESTS=PASS (${passed}/15)`);
}

run().catch((err) => {
  console.error('APO-086-C FAILED:', err);
  process.exit(1);
});
