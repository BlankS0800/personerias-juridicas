'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Download, FileSignature, FolderSync, Inbox } from 'lucide-react';
import AppShell from '@/src/components/AppShell';
import EstadoBadge from '@/src/components/EstadoBadge';
import LoadingSpinner from '@/src/components/LoadingSpinner';
import NativeDialog from '@/src/components/NativeDialog';
import api from '@/src/lib/api';
import { Tramite } from '@/src/types';
import { generarHojaRutaPDF } from '@/src/lib/pdfGenerators';

export default function SecretariaPage() {
  const [tab, setTab] = useState<'e1' | 'e21' | 'e22'>('e1');
  const [tramites, setTramites] = useState<Tramite[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [firmaTarget, setFirmaTarget] = useState<Tramite | null>(null);
  const [numRes, setNumRes] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api.get<Tramite[]>('/tramites?vista=todos');
      setTramites(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const e1List = tramites.filter((t) => t.estado === 'E1_RECEPCION_SECRETARIA');
  const e21List = tramites.filter((t) => t.estado === 'E21_RECEPCION_SECRETARIA');
  const e22List = tramites.filter((t) =>
    ['E22_GESTION_FIRMA_SECRETARIA', 'E22_FIRMA_GOBERNADOR'].includes(t.estado),
  );

  const act = async (fn: () => Promise<unknown>, okMsg: string) => {
    await fn();
    setMsg(okMsg);
    await load();
  };

  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">Bandeja de Secretaría</p>
        <h1 className="font-official text-2xl sm:text-3xl font-bold text-[#1C1917] mt-0.5">
          Recepción, Hoja de Ruta y Gestión de Firmas
        </h1>
        <p className="text-sm text-[#57534E] mt-1">
          Recepción de solicitudes, devolución de subsanaciones y remisión de resoluciones a Notaría de la Gobernación.
        </p>
      </div>

      {msg && (
        <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {msg}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-5">
        <button
          type="button"
          onClick={() => setTab('e1')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
            tab === 'e1' ? 'bg-[#7F1D1D] text-white border-[#7F1D1D]' : 'bg-white text-[#44403C] border-[#E5DDD2]'
          }`}
        >
          <Inbox className="w-4 h-4" /> Hoja de Ruta ({e1List.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('e21')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
            tab === 'e21' ? 'bg-[#7F1D1D] text-white border-[#7F1D1D]' : 'bg-white text-[#44403C] border-[#E5DDD2]'
          }`}
        >
          <FolderSync className="w-4 h-4" /> Subsanaciones ({e21List.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('e22')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
            tab === 'e22' ? 'bg-[#7F1D1D] text-white border-[#7F1D1D]' : 'bg-white text-[#44403C] border-[#E5DDD2]'
          }`}
        >
          <FileSignature className="w-4 h-4" /> Firma Gobernador ({e22List.length})
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Cargando bandeja de Secretaría..." />
      ) : (
        <div className="space-y-3">
          {tab === 'e1' &&
            (e1List.length === 0 ? (
              <div className="bg-white border border-[#E5DDD2] rounded-2xl p-10 text-center text-sm text-[#78716C]">
                No hay solicitudes pendientes de Hoja de Ruta Interna.
              </div>
            ) : (
              e1List.map((t) => (
                <div key={t.id} className="bg-white border border-[#E5DDD2] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F5F0E8] text-[#7F1D1D]">
                        {t.codigoTramite}
                      </span>
                      <EstadoBadge estado={t.estado} />
                    </div>
                    <h2 className="font-official text-lg font-bold text-[#1C1917]">{t.denominacionEntidad}</h2>
                    <p className="text-xs text-[#57534E]">{t.rubroNombre?.nombre ?? t.tipoTramite?.nombre} · Solicitante: {t.solicitante?.nombre} {t.solicitante?.apellido}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/tramite/${t.id}`} className="px-3.5 py-2 rounded-xl border border-[#E5DDD2] text-xs font-semibold text-[#44403C]">
                      Ver detalle
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        act(async () => {
                          const res = await api.patch<Tramite>(`/tramites/${t.id}/e1/generar-hoja-ruta`);
                          await generarHojaRutaPDF(res.data);
                        }, `Hoja de Ruta Interna generada para ${t.codigoTramite} y remitida a Jefa de Unidad.`)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1212] text-white text-xs font-bold"
                    >
                      <Download className="w-3.5 h-3.5" /> Generar Hoja de Ruta y Derivar
                    </button>
                  </div>
                </div>
              ))
            ))}

          {tab === 'e21' &&
            (e21List.length === 0 ? (
              <div className="bg-white border border-[#E5DDD2] rounded-2xl p-10 text-center text-sm text-[#78716C]">
                No hay subsanaciones pagadas (20 Bs) pendientes de devolución al Técnico.
              </div>
            ) : (
              e21List.map((t) => (
                <div key={t.id} className="bg-white border border-[#E5DDD2] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F5F0E8] text-[#7F1D1D]">
                        {t.codigoTramite}
                      </span>
                      <EstadoBadge estado={t.estado} />
                    </div>
                    <h2 className="font-official text-lg font-bold text-[#1C1917]">{t.denominacionEntidad}</h2>
                    <p className="text-xs text-[#57534E]">Técnico asignado: {t.tecnico ? `${t.tecnico.nombre} ${t.tecnico.apellido}` : '—'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      act(
                        () => api.patch(`/tramites/${t.id}/e21/devolver-tecnico`),
                        `Expediente ${t.codigoTramite} devuelto al Técnico para elaboración de resolución.`,
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                  >
                    Recibir y Devolver al Técnico
                  </button>
                </div>
              ))
            ))}

          {tab === 'e22' &&
            (e22List.length === 0 ? (
              <div className="bg-white border border-[#E5DDD2] rounded-2xl p-10 text-center text-sm text-[#78716C]">
                No hay expedientes pendientes de gestión de firma.
              </div>
            ) : (
              e22List.map((t) => (
                <div key={t.id} className="bg-white border border-[#E5DDD2] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F5F0E8] text-[#7F1D1D]">
                        {t.codigoTramite}
                      </span>
                      <EstadoBadge estado={t.estado} />
                    </div>
                    <h2 className="font-official text-lg font-bold text-[#1C1917]">{t.denominacionEntidad}</h2>
                    <p className="text-xs text-[#57534E]">
                      Informe: {t.informeTecnicoNumero ?? '—'} · Certificado: {t.certificadoNumero ?? '—'}
                    </p>
                  </div>
                  {t.estado === 'E22_GESTION_FIRMA_SECRETARIA' ? (
                    <button
                      type="button"
                      onClick={() =>
                        act(
                          () => api.patch(`/tramites/${t.id}/e22/enviar-notaria-firma`),
                          `Expediente ${t.codigoTramite} enviado a Notaría de la Gobernación para firma del Gobernador.`,
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-bold"
                    >
                      Enviar a Notaría para Firma
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setFirmaTarget(t);
                        setNumRes(`RAD-PJ-${String(Math.floor(100 + Math.random() * 900))}/${new Date().getFullYear()}`);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1212] text-white text-xs font-bold"
                    >
                      Registrar Firma y Enviar a Notificadora
                    </button>
                  )}
                </div>
              ))
            ))}
        </div>
      )}

      <NativeDialog
        open={Boolean(firmaTarget)}
        onClose={() => setFirmaTarget(null)}
        title="Registrar Firma del Gobernador"
        subtitle={firmaTarget?.denominacionEntidad}
      >
        <div className="space-y-4">
          <p className="text-xs text-[#57534E]">
            Registre el número de Resolución Administrativa Departamental firmada por el Gobernador para remitirla a la Notificadora.
          </p>
          <input
            value={numRes}
            onChange={(e) => setNumRes(e.target.value)}
            className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm font-mono"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFirmaTarget(null)}
              className="px-4 py-2 rounded-xl border border-[#E5DDD2] text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                if (!firmaTarget) return;
                void act(
                  () => api.patch(`/tramites/${firmaTarget.id}/e22/registrar-firma-gobernador`, { numeroResolucion: numRes }),
                  `Resolución ${numRes} firmada y entregada a Notificadora.`,
                );
                setFirmaTarget(null);
              }}
              className="px-5 py-2 rounded-xl bg-[#7F1D1D] text-white text-xs font-bold"
            >
              Confirmar y Enviar a Notificadora
            </button>
          </div>
        </div>
      </NativeDialog>
    </AppShell>
  );
}
