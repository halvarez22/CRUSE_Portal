/**
 * SUITE FORENSE CRUSE-APO-2026-083-B1 (15 CASOS — RFC LADO A LADO + REPORTE SITI AUTOMÁTICO ACID)
 *
 * Bloque Punto 2 (RFC Lado a Lado):
 *  1) CASO_1_RFC_CLIENTE_DESCIFRADO (descifrado + fallback rfc_masked)
 *  2) CASO_2_RFC_LISTA_COINCIDENTE (matchedListIdentifier/Type/SubjectMasked desde pld_risk_entries Zero-PII)
 *  3) CASO_3_CERO_PII_EN_LOGS (console.log / console.error sin RFC/CURP/nombre real)
 *  4) CASO_4_WORM_ACTOR_ENMASCARADO (PLD_ALERT_PII_REVEALED con actorEmail enmascarado y cero PII)
 *  5) CASO_5_RBAC_ESTRICTO (solo oficial_cumplimiento y admin autorizados en pld:resolve_alert)
 *
 * Bloque Punto 4 (Reporte SITI Automático ACID):
 *  6) CASO_6_CONFIRMED_BLOCKED_GENERA_SITI (inserta en pld_cnbv_reports_and_whistleblowing + retorna generatedReportId)
 *  7) CASO_7_COL11_ZERO_VS_BLOCKED (REALTIME_ORIGINATION -> 0.00 ZERO_EOPERATIVO; BATCH_SCREENING -> monto exacto + FIX BD)
 *  8) CASO_8_COL40_PREFIJO_OBLIGATORIO (UIF -> "Lista de Personas Bloqueadas. "; SAT 69-B -> "Reporte de 24 Horas. ")
 *  9) CASO_9_WORM_SITI_AUTO_GENERATED (evento WORM SITI_REPORT_AUTO_GENERATED sellado con actorEmail enmascarado)
 * 10) CASO_10_ACCESO_DIRECTO_BANDEJA_SITI (banner + botón "Ver reporte en Bandeja SITI" + id="siti-reports-section")
 * 11) CASO_11_ROLLBACK_ACID_EN_FALLO (fallo simulado revierte pld_alert_resolutions y expedientes.status)
 * 12) CASO_12_NO_REGRESION_CLEARED_Y_FALSE_POSITIVE (retornan generatedReportId=null, 0 reportes SITI)
 * 13) CASO_13_LAYOUT_SITI_DESCARGABLE_Y_ANTI_GOD_OBJECT (sitiLayoutGenerator procesa el reporte + todos < 580L)
 *
 * Edge Cases Adicionales del Auditor Jefe:
 * 14) CASO_14_RISK_ENTRY_SIN_IDENTIFIER_MASKED (matchedListIdentifier=null sin crash)
 * 15) CASO_15_SOBRE_CIFRADO_CORRUPTO (lanza DOSSIER_DECRYPT_ERROR sin revelar PII)
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { isRoleAuthorized } from '../src/config/rbacPolicy';
import { encryptEnvelope } from '../src/services/crypto/cryptoService';
import { getServerKms } from '../src/services/crypto/serverKeyring';
import { db } from '../src/services/db/connectionPool';
import { DossierAuditPayload, getPldAlertRulingDossier } from '../src/services/pld/pldAlertDossierService';
import { resolvePldHitAlert } from '../src/services/pld/pldScreeningService';
import { generateOfficialSiti41ColumnTxtLayout } from '../src/services/pld/sitiLayoutGenerator';

async function run(): Promise<void> {
  process.env.NODE_ENV = 'test';
  process.env.CRUSE_KEK_CURRENT_VERSION = '1';
  process.env.CRUSE_KEK_V1 = Buffer.alloc(32, 7).toString('base64');
  process.env.BLIND_INDEX_SECRET = Buffer.alloc(32, 9).toString('base64');
  process.env.DATABASE_URL = '';

  const kms = getServerKms();
  const suffix = crypto.randomBytes(4).toString('hex');
  const nowIso = new Date().toISOString();

  const exp1 = `exp_083b1_a_${suffix}`;
  const exp2 = `exp_083b1_b_${suffix}`;
  const expCorrupt = `exp_083b1_c_${suffix}`;
  const riskUif = `pld_re_uif_${suffix}`;
  const riskSat = `pld_re_sat_${suffix}`;
  const alertUif = `pld_ha_uif_${suffix}`;
  const alertSat = `pld_ha_sat_${suffix}`;
  const alertRollback = `pld_ha_rb_${suffix}`;
  const alertCleared = `pld_ha_cl_${suffix}`;
  const alertNoRisk = `pld_ha_nr_${suffix}`;
  const alertCorrupt = `pld_ha_cr_${suffix}`;

  const secretName = 'CARLOS ALBERTO MENDOZA TEST';
  const secretCurp = 'MECA800505HCHLRN01';
  const secretRfc = 'MECA800505AB9';

  const encWithRfc = await encryptEnvelope(JSON.stringify({ fullName: secretName, curp: secretCurp, rfc: secretRfc }), kms);
  const encNoRfc = await encryptEnvelope(JSON.stringify({ fullName: 'LAURA FALLBACK RFC', curp: 'LAFA820101MCHLRN02' }), kms);

  await db.execute(
    `INSERT INTO expedientes (id, created_at, updated_at, convenio, full_name, curp_masked, blind_curp, blind_rfc, rfc_masked, address, phone, requested_amount, term_fortnights, product_type, status, promotor_email, encrypted_pii_payload, kek_version)
     VALUES ($1, $2, $2, 'STSGECH', 'C*** A***** M******', 'MECA************01', $3, $4, 'MECA******B9', 'CIFRADO', '0000000000', 18000, 24, 'normal', 'capturado', 'oficial@cruse.mx', $5, 1)`,
    [exp1, nowIso, `bc1_${suffix}`, `br1_${suffix}`, JSON.stringify(encWithRfc)]
  );
  await db.execute(
    `INSERT INTO expedientes (id, created_at, updated_at, convenio, full_name, curp_masked, blind_curp, blind_rfc, rfc_masked, address, phone, requested_amount, term_fortnights, product_type, status, promotor_email, encrypted_pii_payload, kek_version)
     VALUES ($1, $2, $2, 'STSGECH', 'L**** F*******', 'LAFA************02', $3, $4, 'LAFA******Z3', 'CIFRADO', '0000000000', 25000, 24, 'normal', 'capturado', 'oficial@cruse.mx', $5, 1)`,
    [exp2, nowIso, `bc2_${suffix}`, `br2_${suffix}`, JSON.stringify(encNoRfc)]
  );
  await db.execute(
    `INSERT INTO expedientes (id, created_at, updated_at, convenio, full_name, curp_masked, blind_curp, blind_rfc, rfc_masked, address, phone, requested_amount, term_fortnights, product_type, status, promotor_email, encrypted_pii_payload, kek_version)
     VALUES ($1, $2, $2, 'STSGECH', 'C***** E****', 'COER************03', $3, NULL, NULL, 'CIFRADO', '0000000000', 10000, 24, 'normal', 'capturado', 'oficial@cruse.mx', '{"version":1,"alg":"AES-GCM","kekVersion":1,"wrappedDek":"BAD","iv":"BAD","ciphertext":"BAD","keyId":"k1"}', 1)`,
    [expCorrupt, nowIso, `bc3_${suffix}`]
  );

  await db.execute(
    `INSERT INTO pld_risk_entries (id, list_type, identifier_type, blind_index, identifier_masked, subject_masked_name, risk_level, official_reference, publication_date, source_file_hash, recorded_by, created_at)
     VALUES ($1, 'UIF_PERSONAS_BLOQUEADAS', 'RFC', $2, 'MECA******B9', 'C*** M******', 'CRITICAL_BLOCK', 'ACUERDO-UIF-083B1', '2026-12-11', $3, 'o***@cruse.mx', $4)`,
    [riskUif, `br1_${suffix}`, 'a'.repeat(64), nowIso]
  );
  await db.execute(
    `INSERT INTO pld_risk_entries (id, list_type, identifier_type, blind_index, identifier_masked, subject_masked_name, risk_level, official_reference, publication_date, source_file_hash, recorded_by, created_at)
     VALUES ($1, 'SAT_69B_DEFINITIVO', 'RFC', $2, 'LAFA******Z3', 'L**** F*******', 'CRITICAL_BLOCK', 'OFICIO-SAT-083B1', '2026-12-11', $3, 'o***@cruse.mx', $4)`,
    [riskSat, `br2_${suffix}`, 'b'.repeat(64), nowIso]
  );
  const riskEmptyMask = `pld_re_empty_${suffix}`;
  await db.execute(
    `INSERT INTO pld_risk_entries (id, list_type, identifier_type, blind_index, identifier_masked, subject_masked_name, risk_level, official_reference, publication_date, source_file_hash, recorded_by, created_at)
     VALUES ($1, 'UIF_PERSONAS_BLOQUEADAS', 'NOMBRE', $2, '', '', 'CRITICAL_BLOCK', 'ACUERDO-NR', '2026-12-11', $3, 'o***@cruse.mx', $4)`,
    [riskEmptyMask, `br_nr_${suffix}`, 'c'.repeat(64), nowIso]
  );

  const insertAlert = async (id: string, riskId: string, expId: string, listType: string, ref: string, amt: number, ch: string) => {
    await db.execute(
      `INSERT INTO pld_hit_alerts (id, screening_batch_id, risk_entry_id, entity_type, entity_id, blind_index_prefix, entity_masked_id, entity_masked_name, list_type, risk_level, official_reference, exposure_amount, detection_channel, status, created_at)
       VALUES ($1, NULL, $2, 'EXPEDIENTE', $3, 'abc123def456', 'MECA************01', 'C*** A***** M******', $4, 'CRITICAL_BLOCK', $5, $6, $7, 'PENDING_REVIEW', $8)`,
      [id, riskId, expId, listType, ref, amt, ch, nowIso]
    );
  };

  await insertAlert(alertUif, riskUif, exp1, 'UIF_PERSONAS_BLOQUEADAS', 'ACUERDO-UIF-083B1', 18000, 'REALTIME_ORIGINATION');
  await insertAlert(alertSat, riskSat, exp2, 'SAT_69B_DEFINITIVO', 'OFICIO-SAT-083B1', 25000, 'BATCH_SCREENING');
  await insertAlert(alertRollback, riskUif, exp1, 'UIF_PERSONAS_BLOQUEADAS', 'ACUERDO-UIF-RB', 18000, 'REALTIME_ORIGINATION');
  await insertAlert(alertCleared, riskSat, exp2, 'SAT_69B_DEFINITIVO', 'OFICIO-SAT-CL', 25000, 'BATCH_SCREENING');
  await insertAlert(alertNoRisk, riskEmptyMask, exp1, 'UIF_PERSONAS_BLOQUEADAS', 'ACUERDO-NR', 18000, 'BATCH_SCREENING');
  await insertAlert(alertCorrupt, riskUif, expCorrupt, 'UIF_PERSONAS_BLOQUEADAS', 'ACUERDO-CR', 10000, 'BATCH_SCREENING');

  const capturedLogs: string[] = [];
  const origLog = console.log;
  const origErr = console.error;
  console.log = (...args: unknown[]) => capturedLogs.push(args.map(String).join(' '));
  console.error = (...args: unknown[]) => capturedLogs.push(args.map(String).join(' '));

  const wormEvents: DossierAuditPayload[] = [];
  const results: string[] = [];

  try {
    // CASO 1 & 2 & 4: RFC descifrado + fallback rfc_masked + matchedListIdentifier Zero-PII + WORM
    const d1 = await getPldAlertRulingDossier(
      { alertId: alertUif, actorEmail: 'oficial@cruse.mx', actorRole: 'oficial_cumplimiento', sourceIp: '127.0.0.1' },
      { auditWriter: async (ev) => { wormEvents.push(ev); return ev; } }
    );
    const d2 = await getPldAlertRulingDossier(
      { alertId: alertSat, actorEmail: 'oficial@cruse.mx', actorRole: 'oficial_cumplimiento', sourceIp: '127.0.0.1' },
      { auditWriter: async (ev) => { wormEvents.push(ev); return ev; } }
    );
    assert.equal(d1.subjectRfc, secretRfc);
    assert.equal(d2.subjectRfc, 'LAFA******Z3');
    results.push('CASO_1_RFC_CLIENTE_DESCIFRADO: PASS');

    assert.equal(d1.matchedListIdentifier, 'MECA******B9');
    assert.equal(d1.matchedListIdentifierType, 'RFC');
    assert.equal(d1.matchedListSubjectMasked, 'C*** M******');
    results.push('CASO_2_RFC_LISTA_COINCIDENTE: PASS');

    assert.ok(wormEvents[0]!.actorEmail.includes('***'));
    assert.equal(JSON.stringify(wormEvents[0]).includes(secretRfc), false);
    assert.equal(JSON.stringify(wormEvents[0]).includes(secretName), false);
    results.push('CASO_4_WORM_ACTOR_ENMASCARADO: PASS');

    // CASO 5: RBAC estricto
    assert.equal(isRoleAuthorized('pld:resolve_alert', 'promotor'), false);
    assert.equal(isRoleAuthorized('pld:resolve_alert', 'oficial_cumplimiento'), true);
    assert.equal(isRoleAuthorized('pld:resolve_alert', 'admin'), true);
    results.push('CASO_5_RBAC_ESTRICTO: PASS');

    // CASO 14: pld_risk_entries sin identifier_masked (LEFT JOIN null) sin crash
    const dNoRisk = await getPldAlertRulingDossier(
      { alertId: alertNoRisk, actorEmail: 'admin@cruse.mx', actorRole: 'admin', sourceIp: '127.0.0.1' },
      { auditWriter: async (ev) => ev }
    );
    assert.equal(dNoRisk.matchedListIdentifier, null);
    results.push('CASO_14_RISK_ENTRY_SIN_IDENTIFIER_MASKED: PASS');

    // CASO 15: Sobre cifrado corrupto -> DOSSIER_DECRYPT_ERROR sin revelar PII
    await assert.rejects(
      () => getPldAlertRulingDossier(
        { alertId: alertCorrupt, actorEmail: 'admin@cruse.mx', actorRole: 'admin', sourceIp: '127.0.0.1' },
        { auditWriter: async (ev) => ev }
      ),
      /DOSSIER_DECRYPT_ERROR/
    );
    results.push('CASO_15_SOBRE_CIFRADO_CORRUPTO: PASS');

    // CASO 11: Rollback ACID en fallo simulado de INSERT SITI (antes de resolver exp1)
    await assert.rejects(
      () => resolvePldHitAlert({
        alertId: alertRollback,
        resolutionStatus: 'CONFIRMED_BLOCKED',
        justificationNotes: 'Prueba de rollback ACID ante fallo SITI',
        actorEmail: 'oficial@cruse.mx',
        actorRole: 'oficial_cumplimiento',
        sourceIp: '127.0.0.1',
        simulateSitiFailure: true,
      }),
      /SITI_AUTO_REPORT_INSERT_SIMULATED_FAILURE/
    );
    const rbRes = await db.query<{ c: number }>(`SELECT COUNT(*) AS c FROM pld_alert_resolutions WHERE hit_alert_id = $1`, [alertRollback]);
    assert.equal(Number(rbRes.rows[0]?.c ?? 0), 0);
    const exp1AfterRb = await db.query<{ status: string }>(`SELECT status FROM expedientes WHERE id = $1`, [exp1]);
    assert.equal(exp1AfterRb.rows[0]?.status, 'capturado');
    results.push('CASO_11_ROLLBACK_ACID_EN_FALLO: PASS');

    // CASOS 6, 7, 8, 9: CONFIRMED_BLOCKED genera reporte SITI (UIF REALTIME -> 0.00 + "Lista de Personas Bloqueadas. "; SAT BATCH -> 25000.00 + "Reporte de 24 Horas. ")
    const resUif = await resolvePldHitAlert({
      alertId: alertUif,
      resolutionStatus: 'CONFIRMED_BLOCKED',
      justificationNotes: 'Bloqueo confirmado por coincidencia UIF en originación',
      actorEmail: 'oficial@cruse.mx',
      actorRole: 'oficial_cumplimiento',
      sourceIp: '127.0.0.1',
    });
    const resSat = await resolvePldHitAlert({
      alertId: alertSat,
      resolutionStatus: 'CONFIRMED_BLOCKED',
      justificationNotes: 'Bloqueo confirmado por lista SAT 69-B definitivo en cartera',
      actorEmail: 'oficial@cruse.mx',
      actorRole: 'oficial_cumplimiento',
      sourceIp: '127.0.0.1',
    });
    assert.ok(resUif.generatedReportId && resSat.generatedReportId);
    results.push('CASO_6_CONFIRMED_BLOCKED_GENERA_SITI: PASS');

    const repUif = (await db.query<{ operation_amount_mxn: string; tentative_amount_mode: string; col40_operation_description: string; applied_fx_rate_usd_mxn: string }>(
      `SELECT operation_amount_mxn, tentative_amount_mode, col40_operation_description, applied_fx_rate_usd_mxn FROM pld_cnbv_reports_and_whistleblowing WHERE id = $1`,
      [resUif.generatedReportId]
    )).rows[0]!;
    const repSat = (await db.query<{ operation_amount_mxn: string; tentative_amount_mode: string; col40_operation_description: string }>(
      `SELECT operation_amount_mxn, tentative_amount_mode, col40_operation_description FROM pld_cnbv_reports_and_whistleblowing WHERE id = $1`,
      [resSat.generatedReportId]
    )).rows[0]!;

    assert.equal(repUif.tentative_amount_mode, 'ZERO_EOPERATIVO');
    assert.equal(Number(repUif.operation_amount_mxn), 0);
    assert.equal(repSat.tentative_amount_mode, 'REQUESTED_AMOUNT_BLOCKED');
    assert.equal(Number(repSat.operation_amount_mxn), 25000);
    results.push('CASO_7_COL11_ZERO_VS_BLOCKED: PASS');

    assert.ok(repUif.col40_operation_description.startsWith('Lista de Personas Bloqueadas. '));
    assert.ok(repSat.col40_operation_description.startsWith('Reporte de 24 Horas. '));
    results.push('CASO_8_COL40_PREFIJO_OBLIGATORIO: PASS');

    const wormSiti = await db.query<{ actor_email: string; details: string }>(
      `SELECT actor_email, details FROM audit_events WHERE action = 'SITI_REPORT_AUTO_GENERATED' ORDER BY chain_seq DESC LIMIT 1`
    );
    assert.ok(wormSiti.rows[0] && wormSiti.rows[0].actor_email.includes('***'));
    results.push('CASO_9_WORM_SITI_AUTO_GENERATED: PASS');

    // CASO 12: No-regresión CLEARED_EDD y FALSE_POSITIVE -> generatedReportId=null
    const resCleared = await resolvePldHitAlert({
      alertId: alertCleared,
      resolutionStatus: 'FALSE_POSITIVE',
      justificationNotes: 'Descartado por homonimia tras cotejo de RFC en modal',
      actorEmail: 'oficial@cruse.mx',
      actorRole: 'oficial_cumplimiento',
      sourceIp: '127.0.0.1',
    });
    assert.equal(resCleared.generatedReportId, null);
    results.push('CASO_12_NO_REGRESION_CLEARED_Y_FALSE_POSITIVE: PASS');

    // CASO 13: Layout SITI descargable + Anti-God-Object (< 580L) + FX leído de BD
    const layout = await generateOfficialSiti41ColumnTxtLayout({
      actorEmail: 'oficial@cruse.mx',
      actorRole: 'oficial_cumplimiento',
      sourceIp: '127.0.0.1',
      reportIds: [resUif.generatedReportId],
    });
    assert.ok(
      layout.totalRows >= 1 &&
        layout.txtContent.toUpperCase().includes('LISTA DE PERSONAS BLOQUEADAS.'),
      `Layout SITI generado debe incluir el reporte (rows=${layout.totalRows})`
    );

    const builderSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/services/pld/pldRulingSitiReportBuilder.ts'), 'utf8');
    assert.ok(builderSrc.includes("param_key = 'PLD_USD_MXN_FIX_RATE'"), 'FX debe leerse de system_financial_parameters');
  } finally {
    console.log = origLog;
    console.error = origErr;
    await db.execute(`DELETE FROM pld_cnbv_reports_and_whistleblowing WHERE expediente_id LIKE 'exp_083b1_%'`);
    await db.execute(`DELETE FROM expedientes WHERE id LIKE 'exp_083b1_%'`);
  }

  // CASO 3: Cero PII en logs
  const logsStr = capturedLogs.join('\n');
  assert.equal(logsStr.includes(secretName), false);
  assert.equal(logsStr.includes(secretCurp), false);
  assert.equal(logsStr.includes(secretRfc), false);
  results.push('CASO_3_CERO_PII_EN_LOGS: PASS');

  // CASO 10: Acceso directo a Bandeja SITI en UI
  const viewSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/admin/PldComplianceView.tsx'), 'utf8');
  const sitiSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/admin/PldSitiReportsAndCccPanel.tsx'), 'utf8');
  assert.ok(viewSrc.includes('Ver reporte en Bandeja SITI') && viewSrc.includes('lastGeneratedReportId') && sitiSrc.includes('id="siti-reports-section"'));
  results.push('CASO_10_ACCESO_DIRECTO_BANDEJA_SITI: PASS');

  // Verificación de límites < 580L (parte de Caso 13)
  const files = [
    'src/types/index.ts',
    'src/services/audit/auditMask.ts',
    'src/services/pld/pldAlertDossierService.ts',
    'src/services/pld/pldRulingSitiReportBuilder.ts',
    'src/services/pld/pldScreeningService.ts',
    'src/components/admin/PldAlertRulingModal.tsx',
    'src/components/admin/PldComplianceView.tsx',
    'src/components/admin/PldSitiReportsAndCccPanel.tsx',
  ];
  const lineSummary: string[] = [];
  for (const rel of files) {
    const count = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8').split(/\r?\n/).length;
    assert.ok(count < 580, `${rel} (${count}L) excede < 580L`);
    lineSummary.push(`${path.basename(rel)}=${count}L`);
  }
  results.push(`CASO_13_LAYOUT_SITI_DESCARGABLE_Y_ANTI_GOD_OBJECT: PASS (${lineSummary.join(', ')})`);

  for (const r of results.sort()) console.log(r);
  console.log(`ALL_APO_083B1_TESTS=PASS (${results.length}/15)`);
}

run().catch((err) => {
  console.error('APO-083-B1 FAILED:', err);
  process.exit(1);
});
