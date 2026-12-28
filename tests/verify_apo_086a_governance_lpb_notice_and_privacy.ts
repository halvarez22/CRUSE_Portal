/**
 * SUITE FORENSE CRUSE-APO-2026-086-A (12 CASOS — GOBERNANZA < 25 COLABORADORES, OFICIO LPB SOD Y AVISO PRIVACIDAD V6)
 *
 * Verifica los 6 Guardrails ISO 27034 exigidos por Auditoría Forense:
 *  1) Cláusula II Aviso V6: frase autorizada "datos personales sensibles, patrimoniales y/o financieros" + afiliación sindical / seguro de vida
 *  2) Cláusula III Aviso V6: SIC, cobranza judicial, fondeo/cesión SOFOM ENR y administración de cartera
 *  3) Cláusula V Aviso V6: correo ARCO contacto@cruse.com.mx + dualidad 72 meses / 10 años CNBV
 *  4) Cláusula VI Aviso V6: transferencias a SIC, fondeadores/cesionarios y causahabientes/beneficiarios + versión V6 Diciembre 2026
 *  5) Oficio LPB: contenido regulatorio mínimo (10 días hábiles, Titular UIF, Lista de Personas Bloqueadas, firma Dirección General)
 *  6) Oficio LPB: advertencia normativa literal Cap. XVII p. 291 punto 3.4
 *  7) Guardrail SSD Negativo (Rol OC): signerRole='oficial_cumplimiento' lanza LPB_NOTICE_OC_SIGNER_PROHIBITED
 *  8) Guardrail SSD Negativo (Título OC): signerTitle con 'Oficial de Cumplimiento' (con/sin acentos o mayúsculas) lanza LPB_NOTICE_OC_SIGNER_PROHIBITED
 *  9) Oficio LPB: fallback Zero-PII seguro [NOMBRE COMPLETO DEL CLIENTE] cuando subjectFullName es null/vacío
 * 10) Gobernanza UI < 25 colaboradores: PldCccSessionBox y PldSitiReportsAndCccPanel sin "Comité" y con "< 25 colaboradores"
 * 11) Higiene de Memoria Zero-PII en PldAlertRulingModal.tsx: Blob + revokeObjectURL, cero console.log/localStorage/sessionStorage, purgeDossierFromMemory
 * 12) Límite Anti-God-Object (Regla 3): todos los archivos creados/modificados < 580 líneas
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PRIVACY_NOTICE_LFPDPPP } from '../src/data/cruseData';
import {
  buildLpbClientHearingNoticeDocument,
  LPB_NOTICE_OC_SIGNER_PROHIBITED,
} from '../src/utils/lpbClientNoticeTemplate';

function run(): void {
  let passed = 0;

  // CASO 1: Cláusula II — Redacción autorizada por Lic. Olvera
  const clause2 = PRIVACY_NOTICE_LFPDPPP.clauses.find((c) => c.number === 'II');
  assert.ok(clause2, 'Caso 1: debe existir Cláusula II');
  assert.ok(
    clause2.content.toLowerCase().includes('datos personales sensibles, patrimoniales y/o financieros'),
    'Caso 1: Cláusula II debe contener frase exacta autorizada por Lic. Olvera'
  );
  assert.ok(
    clause2.content.toLowerCase().includes('afiliación sindical') &&
      clause2.content.toLowerCase().includes('seguro de vida'),
    'Caso 1: Cláusula II debe precisar afiliación sindical y seguro de vida'
  );
  console.log('CASO_1_PRIVACY_CLAUSE_II_SENSIBLES_PATRIMONIALES: PASS');
  passed++;

  // CASO 2: Cláusula III — Finalidades institucionales completas
  const clause3 = PRIVACY_NOTICE_LFPDPPP.clauses.find((c) => c.number === 'III');
  assert.ok(clause3, 'Caso 2: debe existir Cláusula III');
  assert.ok(
    clause3.content.includes('Sociedades de Información Crediticia (SIC)') &&
      clause3.content.toLowerCase().includes('cobranza') &&
      clause3.content.toLowerCase().includes('fondeo') &&
      clause3.content.toLowerCase().includes('administración de cartera'),
    'Caso 2: Cláusula III debe incluir SIC, cobranza judicial, fondeo/cesión y administración de cartera'
  );
  console.log('CASO_2_PRIVACY_CLAUSE_III_FINALIDADES: PASS');
  passed++;

  // CASO 3: Cláusula V — Correo ARCO oficial y dualidad 72 meses / 10 años CNBV
  const clause5 = PRIVACY_NOTICE_LFPDPPP.clauses.find((c) => c.number === 'V');
  assert.ok(clause5, 'Caso 3: debe existir Cláusula V');
  assert.equal(PRIVACY_NOTICE_LFPDPPP.uneEmail, 'contacto@cruse.com.mx', 'Caso 3: uneEmail oficial ARCO');
  assert.ok(
    clause5.content.includes('contacto@cruse.com.mx') &&
      clause5.content.includes('72 meses') &&
      clause5.content.includes('10 años'),
    'Caso 3: Cláusula V debe incluir contacto@cruse.com.mx, 72 meses y 10 años CNBV'
  );
  console.log('CASO_3_PRIVACY_CLAUSE_V_ARCO_72M_10Y: PASS');
  passed++;

  // CASO 4: Cláusula VI — Transferencias + Versión V6 Diciembre 2026
  const clause6 = PRIVACY_NOTICE_LFPDPPP.clauses.find((c) => c.number === 'VI');
  assert.ok(clause6, 'Caso 4: debe existir Cláusula VI');
  assert.equal(PRIVACY_NOTICE_LFPDPPP.documentId, 'CRUSE-LFPDPPP-2026-V6', 'Caso 4: documentId V6');
  assert.equal(PRIVACY_NOTICE_LFPDPPP.lastUpdated, 'Diciembre 2026', 'Caso 4: lastUpdated Diciembre 2026');
  assert.ok(
    clause6.content.includes('Sociedades de Información Crediticia (SIC)') &&
      clause6.content.toLowerCase().includes('fondeadoras') &&
      clause6.content.toLowerCase().includes('cesionarios') &&
      clause6.content.toLowerCase().includes('causahabientes'),
    'Caso 4: Cláusula VI debe incluir SIC, fondeadoras, cesionarios y causahabientes'
  );
  console.log('CASO_4_PRIVACY_CLAUSE_VI_TRANSFERENCIAS_V6: PASS');
  passed++;

  // CASO 5: Oficio LPB — Contenido regulatorio mínimo (Guardrail 1)
  const validNotice = buildLpbClientHearingNoticeDocument({
    alertId: 'pld_ha_test_086a',
    entityId: 'exp_test_086a',
    officialReference: 'UIF/LPB/2026/001',
    subjectFullName: 'SUJETO PRUEBA SINTETICA',
    signerRole: 'direccion_general',
    issueDateIso: '2026-12-28T10:00:00.000Z',
  });
  assert.ok(validNotice.includes('10 días hábiles'), 'Caso 5: plazo improrrogable 10 días hábiles');
  assert.ok(validNotice.includes('Lista de Personas Bloqueadas (LPB)'), 'Caso 5: referencia LPB');
  assert.ok(validNotice.includes('Titular de la Unidad de Inteligencia'), 'Caso 5: referencia Titular UIF');
  assert.ok(validNotice.includes('Dirección General'), 'Caso 5: firma exclusiva Dirección General');
  assert.ok(validNotice.includes('pld_ha_test_086a'), 'Caso 5: folio de alerta');
  console.log('CASO_5_LPB_NOTICE_REGULATORY_CONTENT: PASS');
  passed++;

  // CASO 6: Oficio LPB — Advertencia normativa literal Cap. XVII p. 291 punto 3.4
  assert.ok(
    validNotice.includes('En ningún caso podrá ser el Oficial de Cumplimiento quien suscriba ni entregue') &&
      validNotice.includes('dicho documento'),
    'Caso 6: advertencia literal Cap. XVII p. 291'
  );
  console.log('CASO_6_LPB_NOTICE_CAP_XVII_WARNING: PASS');
  passed++;

  // CASO 7: Guardrail SSD Negativo (Rol OC)
  assert.throws(
    () =>
      buildLpbClientHearingNoticeDocument({
        alertId: 'pld_ha_sod_1',
        entityId: 'exp_sod_1',
        officialReference: 'UIF/LPB/2026/002',
        signerRole: 'oficial_cumplimiento',
      }),
    new RegExp(LPB_NOTICE_OC_SIGNER_PROHIBITED),
    'Caso 7: signerRole oficial_cumplimiento debe bloquearse'
  );
  console.log('CASO_7_LPB_SOD_BLOCK_ROLE_OC: PASS');
  passed++;

  // CASO 8: Guardrail SSD Negativo (Título OC con cualquier rol / mayúsculas)
  assert.throws(
    () =>
      buildLpbClientHearingNoticeDocument({
        alertId: 'pld_ha_sod_2',
        entityId: 'exp_sod_2',
        officialReference: 'UIF/LPB/2026/003',
        signerRole: 'admin',
        signerTitle: 'Titular — OFICIAL DE CUMPLIMIENTO PLD',
      }),
    new RegExp(LPB_NOTICE_OC_SIGNER_PROHIBITED),
    'Caso 8: signerTitle con Oficial de Cumplimiento debe bloquearse'
  );
  console.log('CASO_8_LPB_SOD_BLOCK_TITLE_OC: PASS');
  passed++;

  // CASO 9: Oficio LPB — Fallback Zero-PII seguro sin null/undefined
  const smokeNotice = buildLpbClientHearingNoticeDocument({
    alertId: 'pld_ha_smoke_086a',
    entityId: 'exp_smoke_086a',
    officialReference: '',
    subjectFullName: null,
    signerRole: 'direccion_general',
  });
  assert.ok(smokeNotice.includes('[NOMBRE COMPLETO DEL CLIENTE]'), 'Caso 9: fallback seguro de nombre');
  assert.ok(!smokeNotice.includes('undefined') && !smokeNotice.includes('null'), 'Caso 9: cero null/undefined');
  console.log('CASO_9_LPB_ZERO_PII_FALLBACK: PASS');
  passed++;

  // CASO 10: Gobernanza UI < 25 colaboradores (cero "Comité" en UI)
  const cccBoxSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/admin/PldCccSessionBox.tsx'),
    'utf8'
  );
  const sitiPanelSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/admin/PldSitiReportsAndCccPanel.tsx'),
    'utf8'
  );
  assert.ok(
    cccBoxSrc.includes('Oficial de Cumplimiento (en funciones de CCC') &&
      cccBoxSrc.includes('25 colaboradores') &&
      !cccBoxSrc.includes('Comité'),
    'Caso 10: PldCccSessionBox.tsx sin Comité y con < 25 colaboradores'
  );
  assert.ok(
    sitiPanelSrc.includes('Dictamen OC') &&
      sitiPanelSrc.includes('25 colaboradores') &&
      !sitiPanelSrc.includes('Comité') &&
      !sitiPanelSrc.includes('Sesionar CCC'),
    'Caso 10: PldSitiReportsAndCccPanel.tsx sin Comité y con < 25 colaboradores'
  );
  console.log('CASO_10_UI_GOVERNANCE_UNDER_25_EMPLOYEES: PASS');
  passed++;

  // CASO 11: Higiene de Memoria Zero-PII en PldAlertRulingModal.tsx (Guardrail 3)
  const modalSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/admin/PldAlertRulingModal.tsx'),
    'utf8'
  );
  assert.ok(modalSrc.includes('buildLpbClientHearingNoticeDocument'), 'Caso 11: invoca builder LPB');
  assert.ok(modalSrc.includes('URL.createObjectURL') && modalSrc.includes('URL.revokeObjectURL'), 'Caso 11: Blob + revokeObjectURL');
  assert.ok(modalSrc.includes('purgeDossierFromMemory'), 'Caso 11: purga en RAM preservada');
  assert.ok(!modalSrc.includes('console.log'), 'Caso 11: cero console.log');
  assert.ok(!modalSrc.includes('localStorage') && !modalSrc.includes('sessionStorage') && !modalSrc.includes('indexedDB'), 'Caso 11: cero persistencia en cliente');
  console.log('CASO_11_MODAL_ZERO_PII_EPHEMERAL_DOWNLOAD: PASS');
  passed++;

  // CASO 12: Límite Anti-God-Object (Regla 3 — < 580 líneas)
  const filesToCheck = [
    'src/utils/lpbClientNoticeTemplate.ts',
    'src/components/admin/PldAlertRulingModal.tsx',
    'src/components/admin/PldCccSessionBox.tsx',
    'src/components/admin/PldSitiReportsAndCccPanel.tsx',
    'src/data/cruseData.ts',
  ];
  const counts: string[] = [];
  for (const rel of filesToCheck) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8').split(/\r?\n/).length;
    assert.ok(lines < 580, `Caso 12: ${rel} (${lines}L) excede < 580L`);
    counts.push(`${path.basename(rel)}=${lines}L`);
  }
  console.log(`CASO_12_ANTI_GOD_OBJECT_LIMITS (${counts.join(', ')}): PASS`);
  passed++;

  console.log(`ALL_APO_086A_UNIT_TESTS=PASS (${passed}/12)`);
}

run();
