/**
 * SUITE FORENSE CRUSE-APO-2026-083-A (7 CASOS — UX PLD DE BAJO RIESGO + ARCHIVADO SMOKE ACID)
 *
 * 1) Etiqueta "Monto de Operación / Saldo" + aclaración breve en modal y tabla PLD
 * 2) Bandera `hasEncryptedPii=false` y etiqueta "Registro de prueba sin PII" para expedientes smoke
 * 3) Migración/archivado transaccional ACID de registros smoke: archiva smoke sin tocar reales + rollback en fallo
 * 4) Columna 40 visible en tabla de Bandeja SITI (`PldSitiReportsAndCccPanel.tsx`)
 * 5) Columna 41 visible en tabla de Bandeja SITI (`PldSitiReportsAndCccPanel.tsx`)
 * 6) Columnas 40 y 41 visibles en recuadro de Sesión CCC (`PldCccSessionBox.tsx`)
 * 7) No-regresión de flujos Lista Gris / SITI / CCC + Límites Anti-God-Object (< 580L)
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { db } from '../src/services/db/connectionPool';
import { getPldAlertRulingDossier } from '../src/services/pld/pldAlertDossierService';
import { archiveSmokeExpedientesSafe } from '../src/services/pld/smokeRecordArchivalService';

async function run(): Promise<void> {
  process.env.NODE_ENV = 'test';
  process.env.CRUSE_KEK_CURRENT_VERSION = '1';
  process.env.CRUSE_KEK_V1 = Buffer.alloc(32, 7).toString('base64');
  process.env.BLIND_INDEX_SECRET = Buffer.alloc(32, 9).toString('base64');
  process.env.DATABASE_URL = '';

  let passed = 0;

  // CASO 1: Etiqueta "Monto de Operación / Saldo" + aclaración breve
  const modalSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/admin/PldAlertRulingModal.tsx'),
    'utf8'
  );
  const viewSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/admin/PldComplianceView.tsx'),
    'utf8'
  );
  assert.ok(modalSrc.includes('Monto de Operación / Saldo:'), 'Caso 1: etiqueta en modal');
  assert.ok(modalSrc.includes('Monto solicitado o saldo vigente'), 'Caso 1: aclaración breve en modal');
  assert.ok(viewSrc.includes('Monto de Operación / Saldo MXN'), 'Caso 1: columna en tabla PLD');
  passed++;

  // CASO 2: Expediente smoke sin PII -> hasEncryptedPii=false + etiqueta "Registro de prueba sin PII"
  const suffix = crypto.randomBytes(4).toString('hex');
  const smokeExpId = `exp_smoke_apo083a_${suffix}`;
  const realExpId = `exp_real_apo083a_${suffix}`;
  const riskId = `pld_re_083a_${suffix}`;
  const alertId = `pld_ha_083a_${suffix}`;
  const nowIso = new Date().toISOString();

  await db.execute(
    `INSERT INTO expedientes (
       id, created_at, updated_at, convenio, full_name, curp_masked, blind_curp, blind_rfc, rfc_masked,
       address, phone, requested_amount, term_fortnights, product_type, status, promotor_email, encrypted_pii_payload, kek_version
     ) VALUES ($1, $2, $2, 'STSGECH', 'P**** C***** J***', 'PEJU************01', $3, NULL, NULL, 'CIFRADO', '0000000000', 18000, 24, 'normal', 'aprobado', 'admin@cruse.mx', NULL, 1)`,
    [smokeExpId, nowIso, `blind_smoke_${suffix}`]
  );

  await db.execute(
    `INSERT INTO expedientes (
       id, created_at, updated_at, convenio, full_name, curp_masked, blind_curp, blind_rfc, rfc_masked,
       address, phone, requested_amount, term_fortnights, product_type, status, promotor_email, encrypted_pii_payload, kek_version
     ) VALUES ($1, $2, $2, 'STSGECH', 'CLIENTE REAL INTACTO', 'CLRE************01', $3, NULL, NULL, 'CIFRADO', '0000000000', 22000, 24, 'normal', 'aprobado', 'admin@cruse.mx', '{"ciphertext":"dummy"}', 1)`,
    [realExpId, nowIso, `blind_real_${suffix}`]
  );

  await db.execute(
    `INSERT INTO pld_risk_entries (id, list_type, identifier_type, blind_index, identifier_masked, subject_masked_name, risk_level, official_reference, publication_date, source_file_hash, recorded_by, created_at)
     VALUES ($1, 'SAT_69B_DEFINITIVO', 'CURP', $2, 'PEJU************01', 'P**** C*****', 'CRITICAL_BLOCK', 'OFICIO-083A', '2026-12-04', $3, 'o***@cruse.mx', $4)`,
    [riskId, `blind_smoke_${suffix}`, 'a'.repeat(64), nowIso]
  );

  await db.execute(
    `INSERT INTO pld_hit_alerts (id, screening_batch_id, risk_entry_id, entity_type, entity_id, blind_index_prefix, entity_masked_id, entity_masked_name, list_type, risk_level, official_reference, exposure_amount, detection_channel, status, created_at)
     VALUES ($1, NULL, $2, 'EXPEDIENTE', $3, 'abc123def456', 'PEJU************01', 'P**** C***** J***', 'SAT_69B_DEFINITIVO', 'CRITICAL_BLOCK', 'OFICIO-083A', 18000, 'REALTIME_ORIGINATION', 'PENDING_REVIEW', $4)`,
    [alertId, riskId, smokeExpId, nowIso]
  );

  try {
    const smokeDossier = await getPldAlertRulingDossier(
      { alertId, actorEmail: 'oficial@cruse.mx', actorRole: 'oficial_cumplimiento', sourceIp: '127.0.0.1' },
      { auditWriter: async (ev) => ev }
    );
    assert.equal(smokeDossier.hasEncryptedPii, false, 'Caso 2: smoke sin encrypted_pii_payload debe retornar hasEncryptedPii=false');
    assert.ok(modalSrc.includes('Registro de prueba sin PII'), 'Caso 2: etiqueta visible en PldAlertRulingModal.tsx');
    passed++;

    // CASO 3: Archivado transaccional ACID (primero rollback en fallo, luego commit limpio sin tocar reales)
    await assert.rejects(
      () =>
        archiveSmokeExpedientesSafe({
          actorEmail: 'admin@cruse.mx',
          actorRole: 'admin',
          simulateFailureAfterUpdate: true,
        }),
      /SMOKE_ARCHIVE_SIMULATED_ROLLBACK/
    );
    const afterRollback = await db.query<{ status: string }>(`SELECT status FROM expedientes WHERE id = $1`, [smokeExpId]);
    assert.equal(afterRollback.rows[0]?.status, 'aprobado', 'Caso 3: rollback debe revertir el status del smoke');

    const archiveRes = await archiveSmokeExpedientesSafe({
      actorEmail: 'admin@cruse.mx',
      actorRole: 'admin',
    });
    assert.ok(archiveRes.matchedSmokeIds.includes(smokeExpId), 'Caso 3: smoke debe archivarse');
    assert.equal(archiveRes.matchedSmokeIds.includes(realExpId), false, 'Caso 3: expediente real NO debe tocarse');

    const afterCommitSmoke = await db.query<{ status: string }>(`SELECT status FROM expedientes WHERE id = $1`, [smokeExpId]);
    const afterCommitReal = await db.query<{ status: string }>(`SELECT status FROM expedientes WHERE id = $1`, [realExpId]);
    assert.equal(afterCommitSmoke.rows[0]?.status, archiveRes.targetStatus);
    assert.equal(afterCommitReal.rows[0]?.status, 'aprobado', 'Caso 3: expediente real intacto');
    passed++;
  } finally {
    await db.execute(`DELETE FROM expedientes WHERE id IN ($1, $2)`, [smokeExpId, realExpId]);
  }

  // CASOS 4 y 5: Columna 40 y Columna 41 visibles en tabla de Bandeja SITI
  const sitiSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/admin/PldSitiReportsAndCccPanel.tsx'),
    'utf8'
  );
  assert.ok(
    sitiSrc.includes('Columna 40 (Descripción de la Operación)') && sitiSrc.includes('rep.col40OperationDescription'),
    'Caso 4: Col. 40 visible en tabla SITI'
  );
  passed++;

  assert.ok(
    sitiSrc.includes('Columna 41 (Razones de Inusual / Preocupante)') && sitiSrc.includes('rep.col41InusualReasons'),
    'Caso 5: Col. 41 visible en tabla SITI'
  );
  passed++;

  // CASO 6: Columna 40 y Columna 41 visibles en recuadro de Sesión CCC
  const cccSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/admin/PldCccSessionBox.tsx'),
    'utf8'
  );
  assert.ok(
    cccSrc.includes('Columna 40 — Descripción de la Operación') &&
      cccSrc.includes('report.col40OperationDescription') &&
      cccSrc.includes('Columna 41 — Razones de Inusual / Preocupante') &&
      cccSrc.includes('report.col41InusualReasons'),
    'Caso 6: Col. 40 y 41 visibles en recuadro de Sesión CCC'
  );
  passed++;

  // CASO 7: No-regresión de flujos Lista Gris / SITI / CCC + Límites Anti-God-Object (< 580L)
  assert.ok(cccSrc.includes('REPORT_TO_UIF') && cccSrc.includes('DISMISSED_WITH_JUSTIFICATION'));
  assert.ok(sitiSrc.includes('<PldCccSessionBox') && sitiSrc.includes('handleGrantCccExtension30d') && sitiSrc.includes('handleEscalateTo24Hours'));

  const filesToCheck = [
    'src/types/index.ts',
    'src/services/pld/pldAlertDossierService.ts',
    'src/services/pld/smokeRecordArchivalService.ts',
    'src/components/admin/PldAlertRulingModal.tsx',
    'src/components/admin/PldComplianceView.tsx',
    'src/components/admin/PldSitiReportsAndCccPanel.tsx',
    'src/components/admin/PldCccSessionBox.tsx',
  ];
  const summary: string[] = [];
  for (const rel of filesToCheck) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8').split(/\r?\n/).length;
    assert.ok(lines < 580, `Caso 7: ${rel} (${lines}L) excede < 580L`);
    summary.push(`${path.basename(rel)}=${lines}L`);
  }
  passed++;

  console.log(`APO-083-A PASS: ${passed}/7 cases verified (${summary.join(', ')}).`);
}

run().catch((err) => {
  console.error('APO-083-A FAILED:', err);
  process.exit(1);
});
