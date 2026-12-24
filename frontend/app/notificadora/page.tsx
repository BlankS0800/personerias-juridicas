'use client';

import { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCircle2, Download, ShieldCheck } from 'lucide-react';
import AppShell from '@/src/components/AppShell';
import EstadoBadge from '@/src/components/EstadoBadge';
import LoadingSpinner from '@/src/components/LoadingSpinner';
import NativeDialog from '@/src/components/NativeDialog';
import api from '@/src/lib/api';
import { Tramite } from '@/src/types';
import { generarResolucionPDF } from '@/src/lib/pdfGenerators';

export default function NotificadoraPage() {
  const [tramites, setTramites] = useState<Tramite[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [enmiendaTarget, setEnmiendaTarget] = useState<Tramite | null>(null);
  const [motivo, setMotivo] = useState('');
  const [protTarget, setProtTarget] = useState<Tramite | null>(null);
  const [boleta, setBoleta] = useState('');
  const [monto, setMonto] = useState('120');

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

  const porNotificar = tramites.filter((t) => t.estado === 'E22_NOTIFICACION_USUARIO');
  const verificando = tramites.filter((t) => t.estado === 'E22_VERIFICACION_CONFORMIDAD');
  const porProtocolizar = tramites.filter((t) => t.estado === 'E22_PAGO_PROTOCOLIZACION');
  const finalizados = tramites.filter((t) => t.estado === 'E22_PROTOCOLIZADO');

  const notificar = async (t: Tramite) => {
    await api.patch(`/tramites/${t.id}/e22/notificar-usuario`);
    setMsg(`Usuario notificado sobre la Resolución ${t.numeroResolucion ?? t.codigoTramite}. Pendiente de conformidad.`);
    await load();
  };

  const registrarConformidad = async (t: Tramite, conforme: boolean, motivoEnmienda?: string) => {
    await api.patch(`/tramites/${t.id}/e22/respuesta-conformidad`, { conforme, motivoEnmienda });
    setMsg(
      conforme
        ? `Conformidad registrada para ${t.codigoTramite}. Habilitado pago de protocolización.`
        : `No conformidad registrada. ${t.codigoTramite} derivado al Técnico para enmienda.`,
    );
    await load();
  };

  const protocolizar = async () => {
    if (!protTarget || !boleta.trim()) return;
    await api.post(`/tramites/${protTarget.id}/e22/registrar-protocolizacion`, {
      numeroBoleta: boleta,
      montoBs: Number(monto),
    });
    setMsg(`Trámite ${protTarget.codigoTramite} protocolizado en Notaría de Gobierno. Trámite concluido.`);
    setProtTarget(null);
    setBoleta('');
    await load();
  };

  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">Notificación y Protocolización</p>
        <h1 className="font-official text-2xl sm:text-3xl font-bold text-[#1C1917] mt-0.5">
          Bandeja de Notificadora
        </h1>
        <p className="text-sm text-[#57534E] mt-1">
          Entrega las resoluciones firmadas, verifica la conformidad del usuario (o deriva enmienda al técnico) y concluye la protocolización.
        </p>
      </div>

      {msg && (
        <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {msg}
        </div>
      )}

      {loading ? (
        <LoadingSpinner text="Cargando resoluciones..." />
      ) : (
        <div className="space-y-6">
          {/* Por notificar */}
          <section>
            <h2 className="font-official text-lg font-bold text-purple-900 mb-3">
              Por Notificar al Usuario ({porNotificar.length})
            </h2>
            {porNotificar.length === 0 ? (
              <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6 text-sm text-[#78716C]">
                No hay resoluciones firmadas pendientes de notificación.
              </div>
            ) : (
              <div className="space-y-3">
                {porNotificar.map((t) => (
                  <div key={t.id} className="bg-white border border-purple-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-purple-900">{t.numeroResolucion ?? t.codigoTramite}</span>
                        <EstadoBadge estado={t.estado} />
                      </div>
                      <h3 className="font-official text-lg font-bold text-[#1C1917]">{t.denominacionEntidad}</h3>
                      <p className="text-xs text-[#57534E]">
                        Solicitante: {t.solicitante?.nombre} {t.solicitante?.apellido}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => generarResolucionPDF(t)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5DDD2] text-xs font-semibold text-[#44403C]"
                      >
                        <Download className="w-3.5 h-3.5" /> Resolución PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => notificar(t)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-800 hover:bg-purple-900 text-white text-xs font-bold"
                      >
                        <Bell className="w-3.5 h-3.5" /> Notificar al Usuario
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Verificando conformidad */}
          <section>
            <h2 className="font-official text-lg font-bold text-[#7F1D1D] mb-3">
              Verificar Conformidad del Usuario ({verificando.length})
            </h2>
            {verificando.length === 0 ? (
              <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6 text-sm text-[#78716C]">
                Ningún expediente está esperando respuesta de conformidad.
              </div>
            ) : (
              <div className="space-y-3">
                {verificando.map((t) => (
                  <div key={t.id} className="bg-white border border-[#E5DDD2] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#7F1D1D]">{t.numeroResolucion ?? t.codigoTramite}</span>
                      <h3 className="font-official text-lg font-bold text-[#1C1917]">{t.denominacionEntidad}</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEnmiendaTarget(t);
                          setMotivo('');
                        }}
                        className="px-4 py-2 rounded-xl border border-red-300 text-red-900 bg-red-50 text-xs font-bold"
                      >
                        No conforme (Enmienda)
                      </button>
                      <button
                        type="button"
                        onClick={() => registrarConformidad(t, true)}
                        className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                      >
                        ✓ Registrar Conformidad
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Protocolización */}
          <section>
            <h2 className="font-official text-lg font-bold text-emerald-900 mb-3">
              Pendientes de Protocolización en Notaría ({porProtocolizar.length})
            </h2>
            {porProtocolizar.length === 0 ? (
              <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6 text-sm text-[#78716C]">
                No hay trámites pendientes de protocolización.
              </div>
            ) : (
              <div className="space-y-3">
                {porProtocolizar.map((t) => (
                  <div key={t.id} className="bg-white border border-emerald-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-bold text-emerald-800">{t.numeroResolucion ?? t.codigoTramite}</span>
                      <h3 className="font-official text-lg font-bold text-[#1C1917]">{t.denominacionEntidad}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProtTarget(t)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                    >
                      <ShieldCheck className="w-4 h-4" /> Registrar Boleta y Protocolizar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {finalizados.length > 0 && (
            <section>
              <h2 className="font-official text-lg font-bold text-[#1C1917] mb-3">
                Concluidos / Protocolizados ({finalizados.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {finalizados.map((t) => (
                  <div key={t.id} className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-mono font-bold text-emerald-900">{t.numeroResolucion ?? t.codigoTramite}</p>
                      <p className="text-sm font-bold text-[#1C1917] truncate">{t.denominacionEntidad}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => generarResolucionPDF(t)}
                      className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-xs font-bold text-emerald-800"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <NativeDialog
        open={Boolean(enmiendaTarget)}
        onClose={() => setEnmiendaTarget(null)}
        title="Solicitar Enmienda al Técnico"
        subtitle={enmiendaTarget?.denominacionEntidad}
      >
        <div className="space-y-4">
          <textarea
            rows={3}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Indique el motivo de inconformidad del usuario para que el Técnico realice la enmienda..."
            className="w-full rounded-xl border border-[#D6CCC0] px-3.5 py-2.5 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEnmiendaTarget(null)} className="px-4 py-2 rounded-xl border border-[#E5DDD2] text-xs font-semibold">Cancelar</button>
            <button
              type="button"
              onClick={() => {
                if (!enmiendaTarget) return;
                void registrarConformidad(enmiendaTarget, false, motivo);
                setEnmiendaTarget(null);
              }}
              className="px-5 py-2 rounded-xl bg-[#991B1B] text-white text-xs font-bold"
            >
              Derivar Enmienda al Técnico
            </button>
          </div>
        </div>
      </NativeDialog>

      <NativeDialog
        open={Boolean(protTarget)}
        onClose={() => setProtTarget(null)}
        title="Registrar Protocolización Final"
        subtitle={protTarget?.denominacionEntidad}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">N° Boleta de Protocolización</label>
              <input value={boleta} onChange={(e) => setBoleta(e.target.value)} placeholder="BOL-PROT-2026-001" className="w-full rounded-xl border border-[#D6CCC0] px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Monto (Bs)</label>
              <input type="number" value={monto} onChange={(e) => setMonto(e.target.value)} className="w-full rounded-xl border border-[#D6CCC0] px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setProtTarget(null)} className="px-4 py-2 rounded-xl border border-[#E5DDD2] text-xs font-semibold">Cancelar</button>
            <button type="button" disabled={!boleta.trim()} onClick={protocolizar} className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold disabled:opacity-50">
              Concluir Trámite (Protocolizado)
            </button>
          </div>
        </div>
      </NativeDialog>
    </AppShell>
  );
}
