/**
 * Script operativo idempotente para archivar expedientes smoke de prueba sin PII (CRUSE-APO-2026-083-A).
 * Uso: npx tsx scripts/archive_smoke_expedientes.ts
 */
import 'dotenv/config';
import { archiveSmokeExpedientesSafe } from '../src/services/pld/smokeRecordArchivalService';

async function main(): Promise<void> {
  const res = await archiveSmokeExpedientesSafe({
    actorEmail: 'admin@cruse.com.mx',
    actorRole: 'admin',
    sourceIp: '127.0.0.1',
  });
  console.log(
    `[APO-083-A] Archivado transaccional completado: ${res.archivedCount} registro(s) smoke -> ${res.targetStatus}`,
    res.matchedSmokeIds
  );
}

main().catch((err) => {
  console.error('[APO-083-A] Error archivando registros smoke (rollback aplicado):', err);
  process.exit(1);
});
