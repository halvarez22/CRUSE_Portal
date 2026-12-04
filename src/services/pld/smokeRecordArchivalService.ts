/**
 * SERVICIO TRANSACCIONAL DE ARCHIVADO SEGURO DE EXPEDIENTES SMOKE DE PRUEBA
 *
 * Archiva únicamente registros sintéticos de prueba (`id LIKE 'exp_smoke_%'` y
 * `encrypted_pii_payload IS NULL`) dentro de una transacción ACID con rollback
 * automático ante cualquier fallo, sin tocar expedientes reales ni tablas WORM.
 *
 * @implements CRUSE-APO-2026-083-A
 */

import { db } from '../db/connectionPool';
import { auditEventStore } from '../audit/auditEventStore';
import { maskEmailForAudit } from '../audit/auditMask';
import { UserRole } from '../../types';

export interface ArchiveSmokeExpedientesResult {
  readonly matchedSmokeIds: ReadonlyArray<string>;
  readonly archivedCount: number;
  readonly targetStatus: string;
}

export async function archiveSmokeExpedientesSafe(input: {
  actorEmail: string;
  actorRole: UserRole;
  sourceIp?: string;
  simulateFailureAfterUpdate?: boolean;
}): Promise<ArchiveSmokeExpedientesResult> {
  return db.transaction(async (tx) => {
    const smokeRes = await tx.query<{ id: string }>(
      `SELECT id FROM expedientes
       WHERE id LIKE 'exp_smoke_%'
         AND encrypted_pii_payload IS NULL
         AND status NOT IN ('rechazado', 'rechazado_pld')
       ORDER BY id ASC`
    );

    const matchedSmokeIds = smokeRes.rows.map((r) => r.id);
    const targetStatus = tx.isPostgres ? 'rechazado_pld' : 'rechazado';
    if (matchedSmokeIds.length === 0) {
      return { matchedSmokeIds: [], archivedCount: 0, targetStatus };
    }

    const nowIso = new Date().toISOString();
    for (const smokeId of matchedSmokeIds) {
      await tx.execute(
        `UPDATE expedientes SET status = $1, updated_at = $2 WHERE id = $3 AND encrypted_pii_payload IS NULL`,
        [targetStatus, nowIso, smokeId]
      );
    }

    if (input.simulateFailureAfterUpdate) {
      throw new Error('SMOKE_ARCHIVE_SIMULATED_ROLLBACK');
    }

    await auditEventStore.appendInTx(tx, {
      actorEmail: maskEmailForAudit(input.actorEmail),
      actorRole: input.actorRole,
      action: 'CONFIG_CHANGE',
      outcome: 'success',
      sourceIp: input.sourceIp ?? '127.0.0.1',
      sourceSummary: 'smokeRecordArchivalService',
      details: `Archivado seguro de ${matchedSmokeIds.length} expediente(s) smoke sin PII (${matchedSmokeIds.join(', ')}).`,
    });

    return {
      matchedSmokeIds,
      archivedCount: matchedSmokeIds.length,
      targetStatus,
    };
  });
}
