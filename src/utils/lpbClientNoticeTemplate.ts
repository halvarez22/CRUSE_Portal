/**
 * PLANTILLA OFICIAL DE NOTIFICACIÓN ESCRITA LPB AL CLIENTE (DERECHO DE AUDIENCIA 10 DÍAS HÁBILES UIF)
 *
 * @implements CRUSE-APO-2026-086-A (Guardrails ISO 27034 #1, #2 y #3)
 * @implements Manual de Cumplimiento PLD/FT Enero 2025, Cap. XVII, p. 291, punto 3.4:
 *   "En ningún caso podrá ser el Oficial de Cumplimiento quien suscriba ni entregue dicho documento."
 * @implements Regla 3 Anti-God-Object (< 120L) y Regla 5 SSD (Segregación de Funciones técnica)
 */

import { COMPANY_INFO } from '../data/cruseData';

export interface LpbClientHearingNoticeInput {
  readonly alertId: string;
  readonly entityId: string;
  readonly officialReference: string;
  readonly subjectFullName?: string | null;
  readonly signerRole?: string;
  readonly signerTitle?: string;
  readonly signerName?: string;
  readonly issueDateIso?: string;
}

export const LPB_NOTICE_OC_SIGNER_PROHIBITED = 'LPB_NOTICE_OC_SIGNER_PROHIBITED';

function normalizeForSodCheck(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Guardrail SSD (Segregación de Funciones — ISO 27034):
 * Bloquea determinísticamente cualquier intento de emitir la notificación LPB
 * firmada o suscrita por el Oficial de Cumplimiento.
 */
function assertNotOficialCumplimientoSigner(input: LpbClientHearingNoticeInput): void {
  const normalizedRole = normalizeForSodCheck(input.signerRole ?? '');
  const normalizedTitle = normalizeForSodCheck(input.signerTitle ?? '');

  if (
    normalizedRole === 'oficial_cumplimiento' ||
    normalizedRole === 'oficial de cumplimiento' ||
    normalizedTitle.includes('oficial de cumplimiento')
  ) {
    throw new Error(
      `${LPB_NOTICE_OC_SIGNER_PROHIBITED}: Manual PLD Cap. XVII p. 291 punto 3.4 — En ningún caso podrá ser el Oficial de Cumplimiento quien suscriba ni entregue dicho documento.`
    );
  }
}

/**
 * Genera el borrador oficial en texto plano UTF-8 de la notificación escrita al cliente
 * sobre su inclusión en la Lista de Personas Bloqueadas (LPB) y derecho de audiencia de 10 días hábiles
 * ante la Titular de la Unidad de Inteligencia Financiera (UIF).
 */
export function buildLpbClientHearingNoticeDocument(input: LpbClientHearingNoticeInput): string {
  assertNotOficialCumplimientoSigner(input);

  const issueDate = (input.issueDateIso ?? new Date().toISOString()).slice(0, 10);
  const recipientName =
    input.subjectFullName && input.subjectFullName.trim().length > 0
      ? input.subjectFullName.trim()
      : '[NOMBRE COMPLETO DEL CLIENTE]';
  const officialRef =
    input.officialReference && input.officialReference.trim().length > 0
      ? input.officialReference.trim()
      : '[ACUERDO / OFICIO UIF]';
  const signerTitle =
    input.signerTitle && input.signerTitle.trim().length > 0
      ? input.signerTitle.trim()
      : 'Dirección General / Persona Designada por Dirección General';
  const signerName =
    input.signerName && input.signerName.trim().length > 0
      ? input.signerName.trim()
      : '[NOMBRE DEL REPRESENTANTE DE DIRECCIÓN GENERAL]';

  const lines: string[] = [
    '================================================================================',
    `  ${COMPANY_INFO.name.toUpperCase()}`,
    '  NOTIFICACIÓN ESCRITA DE INCLUSIÓN EN LA LISTA DE PERSONAS BLOQUEADAS (LPB)',
    '  Y DERECHO DE AUDIENCIA ANTE LA UNIDAD DE INTELIGENCIA FINANCIERA (UIF)',
    '================================================================================',
    '',
    `Lugar y Fecha: ${COMPANY_INFO.hqCity}, a ${issueDate}`,
    `Folio Interno de Alerta: ${input.alertId} | Expediente: ${input.entityId}`,
    `Referencia de Acuerdo / Oficio UIF: ${officialRef}`,
    '',
    `C. ${recipientName}`,
    'PRESENTE.',
    '',
    `Por medio de la presente, ${COMPANY_INFO.name}, en estricto cumplimiento de las`,
    'Disposiciones de Carácter General a que se refieren los artículos 115 de la Ley de',
    'Instituciones de Crédito en relación con el artículo 87-D y 95 Bis de la Ley General',
    'de Organizaciones y Actividades Auxiliares del Crédito (LGOAAC), hace de su conocimiento',
    'que se ha identificado su registro en la Lista de Personas Bloqueadas (LPB) emitida por',
    'la Secretaría de Hacienda y Crédito Público a través de la Unidad de Inteligencia',
    'Financiera (UIF), procediendo a la suspensión inmediata de actos, operaciones o servicios.',
    '',
    'DERECHO DE AUDIENCIA (PLAZO IMPRORROGABLE DE 10 DÍAS HÁBILES):',
    'Se le informa que cuenta con un plazo de 10 días hábiles, contados a partir de la',
    'notificación de la presente, para hacer valer sus derechos y manifestar por escrito lo',
    'que a su interés convenga ante la persona Titular de la Unidad de Inteligencia',
    'Financiera (UIF) de la Secretaría de Hacienda y Crédito Público, aportando los',
    'elementos de prueba que estime pertinentes para solicitar su eliminación de la Lista',
    'de Personas Bloqueadas (LPB).',
    '',
    '--------------------------------------------------------------------------------',
    'ADVERTENCIA NORMATIVA OBLIGATORIA (Manual PLD/FT Cap. XVII, p. 291, punto 3.4):',
    'En ningún caso podrá ser el Oficial de Cumplimiento quien suscriba ni entregue',
    'dicho documento. La suscripción y entrega personal corresponden exclusivamente a',
    'Dirección General o a la persona designada expresamente por Dirección General.',
    '--------------------------------------------------------------------------------',
    '',
    'ATENTAMENTE,',
    '',
    '___________________________________________________',
    signerName,
    signerTitle,
    COMPANY_INFO.name,
    COMPANY_INFO.address,
    '================================================================================',
  ];

  return lines.join('\r\n');
}
