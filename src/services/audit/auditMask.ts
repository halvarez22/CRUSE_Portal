/**
 * UTILIDADES DE AUDITORÍA Y ENMASCARADO FORENSE — LFPDPPP & CNBV
 *
 * Enmascara datos personales sensibles y extrae metadatos de red para la bitácora inmutable.
 */

/**
 * Enmascara CURP preservando 4 caracteres iniciales y 4 finales:
 * AAGH650922HGTLTC04 → AAGH********TC04
 */
export function maskCurp(curp?: string | null): string {
  const c = String(curp ?? '').trim().toUpperCase().replace(/\s+/g, '');
  if (!c) return '—';
  if (c.length < 10) return '********';
  return `${c.slice(0, 4)}${'*'.repeat(Math.max(4, c.length - 8))}${c.slice(-4)}`;
}

/**
 * Enmascara correo electrónico para eventos WORM (LFPDPPP / CRUSE-APO-2026-072):
 * admin@cruse.com.mx → a***n@cruse.com.mx
 */
export function maskEmailForAudit(email?: string | null): string {
  const raw = String(email ?? '').trim().toLowerCase();
  const atIdx = raw.indexOf('@');
  if (atIdx <= 0) return '***';
  const local = raw.slice(0, atIdx);
  const domain = raw.slice(atIdx);
  if (local.length <= 2) return `${local[0] ?? '*'}***${domain}`;
  return `${local[0]}***${local[local.length - 1]}${domain}`;
}

/**
 * Normaliza y resume el User-Agent para registro forense limpio.
 */
export function briefUserAgent(ua?: string | null): string {
  const s = String(ua ?? '').trim();
  if (!s) return 'Navegador Web';
  if (/iPhone|iPad/i.test(s)) return 'iOS Safari Móvil';
  if (/Android/i.test(s)) return 'Android PWA Móvil';
  if (/Edg\//i.test(s)) return 'Microsoft Edge';
  if (/Chrome\//i.test(s) && !/Edg\//i.test(s)) return 'Google Chrome';
  if (/Firefox\//i.test(s)) return 'Mozilla Firefox';
  if (/Safari\//i.test(s)) return 'Apple Safari';
  return s.slice(0, 32);
}

/**
 * Extrae la IP real del cliente resolviendo proxies y cabeceras CDN.
 */
export function extractClientIp(headers: Record<string, string | string[] | undefined>): string {
  const xf = headers['x-forwarded-for'];
  const raw = Array.isArray(xf) ? xf[0] : xf;
  if (raw && raw.trim()) {
    return raw.split(',')[0]!.trim();
  }
  const real = headers['x-real-ip'];
  const r = Array.isArray(real) ? real[0] : real;
  if (r && r.trim()) return r.trim();
  return '127.0.0.1';
}

/**
 * Construye el resumen de origen "IP · Dispositivo".
 */
export function buildSourceSummary(ip: string, ua?: string | null): string {
  const parts = [ip.trim(), briefUserAgent(ua)].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : 'origen no identificado';
}

/**
 * Traduce la acción de auditoría a una etiqueta ejecutiva para el Oficial de Cumplimiento.
 */
export function formatAuditActionLabel(action: string, curpMasked?: string): string {
  switch (action) {
    case 'LOGIN_2FA_SUCCESS':
      return 'Acceso Seguro 2FA Exitoso';
    case 'LOGIN_FAILURE':
      return 'Intento de Acceso Fallido';
    case 'LOGOUT':
      return 'Cierre de Sesión';
    case 'ACCESS_DENIED':
      return 'Acceso Denegado por Rol (RBAC)';
    case 'EXPEDIENTE_CREATE':
      return curpMasked ? `Expediente Creado (${curpMasked})` : 'Expediente Creado';
    case 'EXPEDIENTE_SYNC':
      return curpMasked ? `Sincronización Nube (${curpMasked})` : 'Sincronización Nube';
    case 'EXPEDIENTE_PURGE':
      return 'Purga Zero-PII en Dispositivo Móvil';
    case 'EXPEDIENTE_VIEW':
      return curpMasked ? `Consulta Expediente (${curpMasked})` : 'Consulta de Expediente';
    case 'LAYOUT_SIF_GENERATE':
      return 'Generación de Layout SIF / CIB';
    case 'RECONCILIATION_BATCH_SEALED':
      return 'Sello Criptográfico de Lote Quincenal (Acta)';
    case 'CREDIT_BUREAU_REPORT_GENERATED':
      return 'Reporte Oficial Círculo de Crédito (001496)';
    case 'CREDIT_BUREAU_CATALOG_UPDATED':
      return 'Actualización de Catálogo Oficial SIC';
    case 'LOAN_FROZEN_EXTRAJUDICIAL':
      return 'Congelamiento Extrajudicial / Demanda (RN-05)';
    case 'LOAN_AGREEMENT_REGISTERED':
      return 'Convenio de Pago Extrajudicial Registrado (RN-07)';
    case 'LOAN_SUSPENSION_UPDATED':
      return 'Suspensión / Reactivación por Licencia (RN-10)';
    case 'LOAN_RESTRUCTURED':
      return 'Reestructura de Créditos Normales N-a-1 (RN-11)';
    case 'PAYROLL_EMISSION_GENERATED':
      return 'Emisión de Layout Sindical de Descuento Quincenal';
    case 'PAYROLL_FILE_PREVIEWED':
      return 'Previsualización Determinista de Corte Quincenal (Dry-Run)';
    case 'PLD_LIST_INGESTED':
      return 'Ingesta Criptográfica de Lista Oficial PLD/FT (69-B / UIF / OFAC / PEPs)';
    case 'PLD_LIST_ANALYZED':
      return 'Radiografía Inteligente Zero-PII de Lista Oficial PLD/FT (Dry-Run)';
    case 'FILE_INTEGRITY_TAMPERED':
      return 'Alerta Crítica: Discrepancia de Integridad SHA-256 en Archivo Subido';
    case 'PLD_ANALYZE_RATE_LIMIT_EXCEEDED':
      return 'Límite Anti-DoS Excedido en Analizador Inteligente PLD/FT';
    case 'XLSX_DYNAMIC_IMPORT_FAILED':
      return 'Fallo de Carga Diferida del Procesador Excel (OBS-1)';
    case 'PLD_PORTFOLIO_SCREENED':
      return 'Barrido Integral PLD/FT de Cartera e Inversionistas (CNBV / UIF)';
    case 'PLD_HIT_DETECTED':
      return curpMasked ? `Alerta PLD/FT Detectada (${curpMasked})` : 'Alerta de Coincidencia en Lista de Riesgo PLD/FT';
    case 'PLD_ALERT_RESOLVED':
      return 'Dictamen Oficial sobre Alerta PLD/FT (Oficial de Cumplimiento)';
    case 'PLD_ALERT_PII_REVEALED':
      return 'Consulta Auditada de Expediente PLD/FT para Dictamen (Zero-PII en Bitácora)';
    case 'SITI_REPORT_AUTO_GENERATED':
      return 'Reporte SITI Tipo 2 Autogenerado por Dictamen de Bloqueo Definitivo';
    case 'SCORING_EVALUATED':
      return 'Evaluación Paramétrica de Scoring y Capacidad de Pago (B.3)';
    case 'COMPETITOR_BENCHMARK_UPDATED':
      return 'Actualización de Pizarra de Estrategia Comercial (B.5)';
    case 'INTERNAL_AI_QUERY':
      return 'Consulta Operativa al Asistente IA Interno Zero-PII (B.4)';
    case 'PRE_APPLICATION_CREATED':
      return 'Pre-Solicitud Registrada desde Simulador Público (NO LEÍDO)';
    case 'PRE_APPLICATION_STATUS_UPDATED':
      return 'Actualización de Estatus en Buzón de Pre-Solicitudes';
    case 'CLIENT_DOC_UPLOADED_ZERO_EXIF':
      return 'Subida de Documento Digital con Purga Zero-EXIF (App Cruse)';
    case 'CLIENT_FOLIO_LOCKED_2H':
      return 'Bloqueo Temporal de 2 Horas por Intentos Fallidos (App Cruse)';
    case 'NOM151_CONTRACT_SIGNED':
      return 'Firma Digital de Contrato NOM-151 y Prueba de Vida (App Cruse)';
    case 'CLOUD_MIGRATION_BATCH_EXECUTED':
      return 'Ejecución de Lote de Migración Histórica Excel -> Nube (Fase 3.3)';
    case 'CLOUD_MIGRATION_ROLLBACK_VERIFIED':
      return 'Plan de Regreso (Rollback) Criptográfico Verificado (Fase 3.3)';
    case 'INSTITUTIONAL_LAYOUT_EXCHANGED':
      return 'Intercambio de Layout Institucional con Tercero (Fase 3.4)';
    case 'CONNECTOR_ZEROTRUST_SYNC':
      return 'Sincronización de Conector Interno Zero-Trust mTLS/HMAC (Fase 3.4)';
    case 'CONFIG_CHANGE':
      return 'Cambio de Configuración Operativa';
    case 'SCREEN_VIEW':
      return 'Visualización de Pantalla';
    default:
      return action;
  }
}
