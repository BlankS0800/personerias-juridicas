'use client';

import { Check, Clock } from 'lucide-react';
import { Tramite } from '@/src/types';
import { getDaysRemaining } from '@/src/lib/roles';

const PASOS = [
  { key: '1', num: '1', label: 'Aprobación de nombre', desc: 'Reserva y certificado', costo: '75 Bs' },
  { key: '2', num: '2', label: 'Revisión técnica', desc: 'Carpeta y evaluación legal', costo: '165 Bs' },
  { key: '2.1', num: '3', label: 'Subsanación', desc: 'Solo si hay observaciones', costo: '20 Bs' },
  { key: '2.2', num: '4', label: 'Resolución y cierre', desc: 'Firma, notificación y protocolización', costo: 'Arancel' },
];

const ORDER: Record<string, number> = { '1': 0, '2': 1, '2.1': 2, '2.2': 3 };

export default function EtapaStepper({ tramite }: { tramite: Tramite }) {
  const currentIdx = ORDER[tramite.etapaActual] ?? 0;
  const isDone = tramite.estado === 'E22_PROTOCOLIZADO';
  const daysLeft = getDaysRemaining(tramite.fechaLimite30Dias);

  return (
    <div className="bg-white border border-[#E5DDD2] rounded-2xl p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[#7F1D1D]">
          Progreso del Expediente · {tramite.codigoTramite}
        </p>
        {daysLeft !== null && !isDone && (
          <span
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border"
            style={
              daysLeft <= 5
                ? { background: '#FEF2F2', color: '#991B1B', borderColor: '#FCA5A5' }
                : { background: '#FFFBEB', color: '#92400E', borderColor: '#FDE68A' }
            }
          >
            <Clock className="w-3.5 h-3.5" />
            {daysLeft >= 0
              ? `${daysLeft} días restantes`
              : `Plazo excedido por ${Math.abs(daysLeft)} días`}
          </span>
        )}
        {isDone && (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300">
            <Check className="w-3.5 h-3.5" /> Trámite concluido y protocolizado
          </span>
        )}
      </div>

      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {PASOS.map((paso, idx) => {
          const completed = isDone || idx < currentIdx;
          const active = !isDone && idx === currentIdx;
          const skippedSub = paso.key === '2.1' && currentIdx === 3 && !tramite.notaSubsanacion;

          return (
            <li
              key={paso.key}
              className="rounded-xl p-3 border transition flex items-start gap-3"
              style={
                active
                  ? { background: '#FEF2F2', borderColor: '#7F1D1D' }
                  : completed && !skippedSub
                    ? { background: '#F0FDF4', borderColor: '#86EFAC' }
                    : { background: '#FAF8F5', borderColor: '#E5DDD2' }
              }
            >
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
                style={
                  active
                    ? { background: '#7F1D1D', color: '#fff' }
                    : completed && !skippedSub
                      ? { background: '#166534', color: '#fff' }
                      : { background: '#E7E5E4', color: '#57534E' }
                }
              >
                {completed && !skippedSub ? <Check className="w-4 h-4" /> : paso.num}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold text-[#1C1917]">{paso.label}</p>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white border border-[#E5DDD2] text-[#B45309]">
                    {skippedSub ? 'Sin obs.' : paso.costo}
                  </span>
                </div>
                <p className="text-xs text-[#57534E] leading-snug mt-0.5">{paso.desc}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
