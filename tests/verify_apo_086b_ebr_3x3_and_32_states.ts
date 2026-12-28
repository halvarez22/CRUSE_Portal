/**
 * SUITE FORENSE CRUSE-APO-2026-086-B (15 CASOS — MOTOR EBR 3×3 + CATÁLOGO 32 ENTIDADES FEDERATIVAS)
 *
 * Verifica los 6 Guardrails ISO 27034 exigidos por Auditoría Forense:
 *  1) Matriz Inherente 3×3 completa (9 combinaciones P×I)
 *  2) Matriz Residual completa (9 combinaciones Inherente × Mitigantes)
 *  3) Clasificación de Impacto por Concentración Porcentual (0%, 0–30%, 31–60%, 61–100%)
 *  4) Redondeo conservador Decimal.js con precisión exacta de 10 decimales (> .5 arriba, < .5 abajo, .5 → ROUND_HALF_UP)
 *  5) Integridad exacta de las 32 Entidades Federativas (11 ALTO + 14 MEDIO + 7 BAJO = 32, cero duplicados)
 *  6) Guanajuato / Hub León = ALTO (Nivel 3, 85.00)
 *  7) Chihuahua / Hub Chihuahua = MEDIO (Nivel 2, 50.00)
 *  8) Quintana Roo / Cancún = MEDIO (Nivel 2, 50.00) y Yucatán = BAJO (Nivel 1, 15.00)
 *  9) Suma dinámica de importancias de los 4 Elementos (Productos=42%, Clientes=60%, Países=15%, Transaccionalidad=36%)
 * 10) Reproducción Línea Base Cruse 07/08/2026 (overallInstitutionalRisk === 'BAJO', mitigantes Productos 90.00)
 * 11) Escenario de estrés institucional (ALTO + DEFICIENTE → ALTO)
 * 12) Matriz individual con federalEntityCode ('GTO' → 85.00 vs 'YUC' → 15.00)
 * 13) Indicadores opcionales EBR (LFPIORPI, Propietario Real) elevan riesgo con triggers transparentes y retrocompatibilidad
 * 14) Auditoría estática cero Number() / parseFloat() en ebrInstitutionalMatrix.ts y mexicoStatesRiskCatalog.ts
 * 15) Límite Anti-God-Object (Regla 3): todos los archivos creados/modificados < 580 líneas
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  MEXICO_STATES_EBR_RISK_CATALOG,
  resolveMexicanStateEbrRisk,
} from '../src/config/mexicoStatesRiskCatalog';
import { evaluateCnbvRiskMatrixDeterministic } from '../src/config/riskMatrixWeights';
import {
  classifyEbrImpactByConcentration,
  CRUSE_EBR_2026_BASELINE_TEMPLATE,
  evaluateEbrInherentRisk3x3,
  evaluateEbrResidualRisk,
  evaluateInstitutionalEbr2026,
  roundEbrAverageConservative,
} from '../src/services/pld/ebrInstitutionalMatrix';
import { EbrElementEvaluationInput, EbrRiskScore1To3 } from '../src/types/phase2Compliance';

function run(): void {
  let passed = 0;

  // CASO 1: Matriz Inherente 3×3 completa (9 combinaciones)
  const expectedInherent: ReadonlyArray<[EbrRiskScore1To3, EbrRiskScore1To3, EbrRiskScore1To3, string]> = [
    [1, 1, 1, 'BAJO'],
    [1, 2, 1, 'BAJO'],
    [1, 3, 2, 'MEDIO'],
    [2, 1, 1, 'BAJO'],
    [2, 2, 2, 'MEDIO'],
    [2, 3, 3, 'ALTO'],
    [3, 1, 2, 'MEDIO'],
    [3, 2, 3, 'ALTO'],
    [3, 3, 3, 'ALTO'],
  ];
  for (const [p, i, expScore, expGrade] of expectedInherent) {
    const res = evaluateEbrInherentRisk3x3(p, i);
    assert.equal(res.score, expScore, `Caso 1: P=${p}, I=${i} score`);
    assert.equal(res.grade, expGrade, `Caso 1: P=${p}, I=${i} grade`);
  }
  console.log('CASO_1_MATRIZ_INHERENTE_3X3_9_COMBINACIONES: PASS');
  passed++;

  // CASO 2: Matriz Residual completa (9 combinaciones)
  const expectedResidual: ReadonlyArray<[EbrRiskScore1To3, string, string, EbrRiskScore1To3, string]> = [
    [1, '20.00', 'DEFICIENTE', 1, 'BAJO'],
    [1, '50.00', 'REGULAR', 1, 'BAJO'],
    [1, '90.00', 'BUENA', 1, 'BAJO'],
    [2, '30.00', 'DEFICIENTE', 2, 'MEDIO'],
    [2, '70.00', 'REGULAR', 2, 'MEDIO'],
    [2, '70.01', 'BUENA', 1, 'BAJO'],
    [3, '10.00', 'DEFICIENTE', 3, 'ALTO'],
    [3, '60.00', 'REGULAR', 3, 'ALTO'],
    [3, '100.00', 'BUENA', 2, 'MEDIO'],
  ];
  for (const [inh, mitScore, expBand, expResScore, expResGrade] of expectedResidual) {
    const r = evaluateEbrResidualRisk(inh, mitScore);
    assert.equal(r.mitigantBand, expBand);
    assert.equal(r.residualScore, expResScore);
    assert.equal(r.residualGrade, expResGrade);
  }
  console.log('CASO_2_MATRIZ_RESIDUAL_9_COMBINACIONES: PASS');
  passed++;

  // CASO 3: Concentración porcentual → Impacto (0..3)
  assert.equal(classifyEbrImpactByConcentration('0.00'), 0);
  assert.equal(classifyEbrImpactByConcentration('21.14'), 1);
  assert.equal(classifyEbrImpactByConcentration('30.00'), 1);
  assert.equal(classifyEbrImpactByConcentration('30.01'), 2);
  assert.equal(classifyEbrImpactByConcentration('60.00'), 2);
  assert.equal(classifyEbrImpactByConcentration('78.16'), 3);
  console.log('CASO_3_CONCENTRACION_PORCENTUAL_IMPACTO: PASS');
  passed++;

  // CASO 4: Redondeo conservador Decimal.js con precisión exacta de 10 decimales
  const r125 = roundEbrAverageConservative([1, 1, 1, 2]);
  assert.equal(r125.averageDecimal, '1.2500000000');
  assert.equal(r125.roundedScore, 1);

  const r150 = roundEbrAverageConservative([1, 1, 2, 2]);
  assert.equal(r150.averageDecimal, '1.5000000000');
  assert.equal(r150.roundedScore, 2); // ROUND_HALF_UP conservador

  const r175 = roundEbrAverageConservative([1, 2, 2, 2]);
  assert.equal(r175.averageDecimal, '1.7500000000');
  assert.equal(r175.roundedScore, 2);

  const r250 = roundEbrAverageConservative([2, 2, 3, 3]);
  assert.equal(r250.averageDecimal, '2.5000000000');
  assert.equal(r250.roundedScore, 3); // ROUND_HALF_UP conservador

  const r266 = roundEbrAverageConservative([2, 3, 3]);
  assert.equal(r266.averageDecimal, '2.6666666667');
  assert.equal(r266.roundedScore, 3);
  console.log('CASO_4_REDONDEO_CONSERVADOR_DECIMAL_10_DECIMALES: PASS');
  passed++;

  // CASO 5: Integridad de las 32 Entidades Federativas (11 ALTO + 14 MEDIO + 7 BAJO = 32)
  const entries = Object.values(MEXICO_STATES_EBR_RISK_CATALOG);
  assert.equal(entries.length, 32, 'Caso 5: deben existir exactamente 32 entidades');
  const uniqueCodes = new Set(entries.map((e) => e.code));
  assert.equal(uniqueCodes.size, 32, 'Caso 5: cero códigos duplicados');
  assert.equal(entries.filter((e) => e.riskGrade === 'ALTO').length, 11, 'Caso 5: 11 ALTO');
  assert.equal(entries.filter((e) => e.riskGrade === 'MEDIO').length, 14, 'Caso 5: 14 MEDIO');
  assert.equal(entries.filter((e) => e.riskGrade === 'BAJO').length, 7, 'Caso 5: 7 BAJO');
  console.log('CASO_5_CATALOGO_32_ENTIDADES_11A_14M_7B: PASS');
  passed++;

  // CASO 6: Guanajuato / Hub León = ALTO (Nivel 3, 85.00)
  for (const alias of ['GTO', 'Guanajuato', 'guanajuato', 'LEON', 'HUB-LEON']) {
    const res = resolveMexicanStateEbrRisk(alias);
    assert.equal(res.matched, true);
    assert.equal(res.code, 'GTO');
    assert.equal(res.riskGrade, 'ALTO');
    assert.equal(res.probabilityLevel, 3);
    assert.equal(res.onboardingScore100, '85.00');
  }
  console.log('CASO_6_GUANAJUATO_HUB_LEON_ALTO: PASS');
  passed++;

  // CASO 7: Chihuahua / Hub Chihuahua = MEDIO (Nivel 2, 50.00)
  for (const alias of ['CHH', 'Chihuahua', 'CHIHUAHUA', 'HUB-CUU']) {
    const res = resolveMexicanStateEbrRisk(alias);
    assert.equal(res.matched, true);
    assert.equal(res.code, 'CHH');
    assert.equal(res.riskGrade, 'MEDIO');
    assert.equal(res.probabilityLevel, 2);
    assert.equal(res.onboardingScore100, '50.00');
  }
  console.log('CASO_7_CHIHUAHUA_MEDIO: PASS');
  passed++;

  // CASO 8: Quintana Roo / Cancún = MEDIO (50.00) y Yucatán = BAJO (15.00)
  const roo = resolveMexicanStateEbrRisk('CANCUN');
  assert.equal(roo.code, 'ROO');
  assert.equal(roo.riskGrade, 'MEDIO');
  assert.equal(roo.onboardingScore100, '50.00');

  const yuc = resolveMexicanStateEbrRisk('Yucatán');
  assert.equal(yuc.code, 'YUC');
  assert.equal(yuc.riskGrade, 'BAJO');
  assert.equal(yuc.probabilityLevel, 1);
  assert.equal(yuc.onboardingScore100, '15.00');
  console.log('CASO_8_QUINTANA_ROO_MEDIO_YUCATAN_BAJO: PASS');
  passed++;

  // CASO 9 y CASO 10: Suma dinámica de importancias + Línea Base Cruse 07/08/2026
  const baseline = evaluateInstitutionalEbr2026(CRUSE_EBR_2026_BASELINE_TEMPLATE, '2026-08-07T00:00:00.000Z');
  const byKey = new Map(baseline.elements.map((e) => [e.elementKey, e]));
  assert.equal(byKey.get('PRODUCTOS')?.computedImportancePercent, '42.00');
  assert.equal(byKey.get('CLIENTES')?.computedImportancePercent, '60.00');
  assert.equal(byKey.get('PAISES_AREAS_GEOGRAFICAS')?.computedImportancePercent, '15.00');
  assert.equal(byKey.get('PAISES_AREAS_GEOGRAFICAS')?.declaredImportanceDiscrepancy, '-45.00');
  assert.equal(byKey.get('TRANSACCIONALIDAD_CANALES')?.computedImportancePercent, '36.00');
  assert.equal(byKey.get('TRANSACCIONALIDAD_CANALES')?.declaredImportanceDiscrepancy, '-3.00');
  console.log('CASO_9_SUMA_DINAMICA_IMPORTANCIAS_4_ELEMENTOS: PASS');
  passed++;

  assert.equal(byKey.get('PRODUCTOS')?.mitigantEfficacyScore, '90.00');
  assert.equal(baseline.overallInstitutionalRisk, 'BAJO');
  assert.equal(baseline.institutionalScore, 1);
  console.log('CASO_10_LINEA_BASE_CRUSE_07_08_2026_BAJO: PASS');
  passed++;

  // CASO 11: Escenario de estrés institucional (ALTO + DEFICIENTE → ALTO)
  const stressElements: EbrElementEvaluationInput[] = CRUSE_EBR_2026_BASELINE_TEMPLATE.map((el) => ({
    ...el,
    mitigantEfficacyScore: '20.00',
    indicators: el.indicators.map((ind) => ({ ...ind, probability: 3 as EbrRiskScore1To3, impact: 3 as EbrRiskScore1To3 })),
  }));
  const stress = evaluateInstitutionalEbr2026(stressElements);
  assert.equal(stress.overallInstitutionalRisk, 'ALTO');
  assert.equal(stress.institutionalScore, 3);
  console.log('CASO_11_ESTRES_INSTITUCIONAL_ALTO: PASS');
  passed++;

  // CASO 12: Matriz individual con federalEntityCode ('GTO' → 85.00 vs 'YUC' → 15.00)
  const gtoEval = evaluateCnbvRiskMatrixDeterministic({
    occupationCategory: 'PUBLIC_SERVANT_UNIONIZED',
    hubRegion: 'CHIHUAHUA',
    federalEntityCode: 'GTO',
    productType: 'normal',
    listScreeningCategory: 'CLEAN',
    requestedAmountMxn: '30000.00',
    projectedFortnightlyQuotaMxn: '2000.00',
    extractedFortnightlyNetIncomeMxn: '10000.00',
  });
  const yucEval = evaluateCnbvRiskMatrixDeterministic({
    occupationCategory: 'PUBLIC_SERVANT_UNIONIZED',
    hubRegion: 'CHIHUAHUA',
    federalEntityCode: 'YUC',
    productType: 'normal',
    listScreeningCategory: 'CLEAN',
    requestedAmountMxn: '30000.00',
    projectedFortnightlyQuotaMxn: '2000.00',
    extractedFortnightlyNetIncomeMxn: '10000.00',
  });
  assert.equal(gtoEval.breakdown.geographicHubScore, '85.00');
  assert.equal(gtoEval.breakdown.resolvedFederalEntityCode, 'GTO');
  assert.equal(yucEval.breakdown.geographicHubScore, '15.00');
  assert.equal(yucEval.breakdown.resolvedFederalEntityCode, 'YUC');
  console.log('CASO_12_MATRIZ_INDIVIDUAL_FEDERAL_ENTITY_CODE: PASS');
  passed++;

  // CASO 13: Indicadores opcionales EBR (LFPIORPI, Propietario Real) + retrocompatibilidad
  const escalated = evaluateCnbvRiskMatrixDeterministic({
    occupationCategory: 'PUBLIC_SERVANT_UNIONIZED',
    hubRegion: 'CHIHUAHUA',
    productType: 'normal',
    listScreeningCategory: 'CLEAN',
    requestedAmountMxn: '30000.00',
    projectedFortnightlyQuotaMxn: '2000.00',
    extractedFortnightlyNetIncomeMxn: '10000.00',
    isLfpiorpiVulnerableActivity: true,
    hasBeneficialOwnerDeclared: false,
  });
  assert.equal(escalated.breakdown.occupationScore, '100.00');
  assert.ok(escalated.breakdown.ebrEscalationTriggers?.includes('LFPIORPI_VULNERABLE_ACTIVITY'));
  assert.ok(escalated.breakdown.ebrEscalationTriggers?.includes('BENEFICIAL_OWNER_NOT_DECLARED'));

  const legacyOmitted = evaluateCnbvRiskMatrixDeterministic({
    occupationCategory: 'PUBLIC_SERVANT_UNIONIZED',
    hubRegion: 'CHIHUAHUA',
    productType: 'normal',
    listScreeningCategory: 'CLEAN',
    requestedAmountMxn: '30000.00',
    projectedFortnightlyQuotaMxn: '2000.00',
    extractedFortnightlyNetIncomeMxn: '10000.00',
  });
  assert.equal(legacyOmitted.breakdown.occupationScore, '15.00');
  assert.equal(legacyOmitted.breakdown.ebrEscalationTriggers?.length, 0);
  console.log('CASO_13_INDICADORES_EBR_ESCALACION_Y_RETROCOMPATIBILIDAD: PASS');
  passed++;

  // CASO 14: Auditoría estática cero Number() / parseFloat() en módulos nuevos
  for (const rel of ['src/services/pld/ebrInstitutionalMatrix.ts', 'src/config/mexicoStatesRiskCatalog.ts']) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
    const codeOnly = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    assert.ok(!/\bNumber\s*\(/.test(codeOnly), `Caso 14: prohibido Number() en ${rel}`);
    assert.ok(!/\bparseFloat\s*\(/.test(codeOnly), `Caso 14: prohibido parseFloat() en ${rel}`);
  }
  console.log('CASO_14_AUDITORIA_ESTATICA_CERO_NUMBER_PARSEFLOAT: PASS');
  passed++;

  // CASO 15: Límite Anti-God-Object (Regla 3 — < 580 líneas)
  const filesToCheck = [
    'src/types/phase2Compliance.ts',
    'src/config/mexicoStatesRiskCatalog.ts',
    'src/services/pld/ebrInstitutionalMatrix.ts',
    'src/config/riskMatrixWeights.ts',
  ];
  const counts: string[] = [];
  for (const rel of filesToCheck) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8').split(/\r?\n/).length;
    assert.ok(lines < 580, `Caso 15: ${rel} (${lines}L) excede < 580L`);
    counts.push(`${path.basename(rel)}=${lines}L`);
  }
  console.log(`CASO_15_ANTI_GOD_OBJECT_LIMITS (${counts.join(', ')}): PASS`);
  passed++;

  console.log(`ALL_APO_086B_UNIT_TESTS=PASS (${passed}/15)`);
}

run();
