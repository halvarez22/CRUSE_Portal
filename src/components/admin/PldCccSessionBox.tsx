import React from 'react';
import { CnbvReportAndWhistleblowingItem } from '../../types';

interface PldCccSessionBoxProps {
  report: CnbvReportAndWhistleblowingItem;
  cccDecision: 'REPORT_TO_UIF' | 'DISMISSED_WITH_JUSTIFICATION';
  cccJustificationNotes: string;
  submitting: boolean;
  onCccDecisionChange: (decision: 'REPORT_TO_UIF' | 'DISMISSED_WITH_JUSTIFICATION') => void;
  onJustificationChange: (notes: string) => void;
  onGrantExtension30d: () => Promise<void> | void;
  onEscalate24h: () => Promise<void> | void;
  onSubmit: () => Promise<void> | void;
  onClose: () => void;
}

export const PldCccSessionBox: React.FC<PldCccSessionBoxProps> = ({
  report,
  cccDecision,
  cccJustificationNotes,
  submitting,
  onCccDecisionChange,
  onJustificationChange,
  onGrantExtension30d,
  onEscalate24h,
  onSubmit,
  onClose,
}) => {
  return (
    <div className="p-4 rounded-xl bg-slate-900 border border-[#00D1FF]/40 space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-bold text-[#00D1FF]">
          Dictamen del Oficial de Cumplimiento (en funciones de CCC — &lt; 25 colaboradores, Manual Cap. IX) — Reporte {report.id}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-white"
        >
          Cerrar
        </button>
      </div>

      {/* CRUSE-APO-2026-083-A: Visibilidad explícita de Columna 40 y Columna 41 antes de dictaminar */}
      <div className="p-3 rounded-xl bg-slate-950/90 border border-white/10 space-y-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#00D1FF]">
            Columna 40 — Descripción de la Operación
          </span>
          <p className="text-[11px] text-slate-200 font-mono mt-0.5 leading-relaxed">
            {report.col40OperationDescription || 'Sin descripción registrada.'}
          </p>
        </div>
        <div className="pt-2 border-t border-white/10">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
            Columna 41 — Razones de Inusual / Preocupante (Motivo de la Alerta)
          </span>
          <p className="text-[11px] text-amber-100 font-mono mt-0.5 leading-relaxed">
            {report.col41InusualReasons || 'Sin motivo registrado.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onCccDecisionChange('REPORT_TO_UIF')}
          className={`p-2.5 rounded-xl border text-left ${
            cccDecision === 'REPORT_TO_UIF'
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
              : 'bg-white/5 border-white/10 text-slate-300'
          }`}
        >
          <div className="font-bold">REPORT_TO_UIF — Aprobar Envío a UIF (SITI)</div>
          <div className="text-[11px] text-slate-300">
            Activa la ventana fatal de 3 días hábiles bancarios CNBV.
          </div>
        </button>
        <button
          type="button"
          onClick={() => onCccDecisionChange('DISMISSED_WITH_JUSTIFICATION')}
          className={`p-2.5 rounded-xl border text-left ${
            cccDecision === 'DISMISSED_WITH_JUSTIFICATION'
              ? 'bg-amber-500/20 border-amber-400 text-amber-200'
              : 'bg-white/5 border-white/10 text-slate-300'
          }`}
        >
          <div className="font-bold">DISMISSED_WITH_JUSTIFICATION — Desestimar con Acta</div>
          <div className="text-[11px] text-slate-300">
            Archiva con resguardo regulatorio por 10 años sin envío SITI.
          </div>
        </button>
      </div>

      <textarea
        rows={2}
        value={cccJustificationNotes}
        onChange={(e) => onJustificationChange(e.target.value)}
        placeholder="Asiente el dictamen del Oficial de Cumplimiento (en funciones de CCC — < 25 colaboradores, Manual Cap. IX)..."
        className="w-full p-2.5 rounded-xl bg-slate-950 border border-white/15 text-white"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
        <div className="flex flex-wrap items-center gap-2">
          {!report.extraordinaryExtensionGranted && (
            <button
              type="button"
              onClick={() => void onGrantExtension30d()}
              disabled={submitting}
              className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 font-bold text-[11px]"
            >
              Prórroga Extraordinaria +30 Días (90d Registro Inmutable)
            </button>
          )}
          {!report.isEscalated24h && (
            <button
              type="button"
              onClick={() => void onEscalate24h()}
              disabled={submitting}
              className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-rose-200 font-bold text-[11px]"
            >
              Escalar a Reporte de 24 Horas (Col. 40 + Vía Directa OC)
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-white/10 text-slate-300"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => void onSubmit()}
            disabled={submitting}
            className="px-3.5 py-1.5 rounded-lg bg-[#249E82] text-white font-bold"
          >
            Firmar Acta OC (en funciones de CCC) y Calcular 3 Días Hábiles CNBV
          </button>
        </div>
      </div>
    </div>
  );
};
