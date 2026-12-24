'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, FileCheck2, FileEdit, Scale } from 'lucide-react';
import AppShell from '@/src/components/AppShell';
import EstadoBadge from '@/src/components/EstadoBadge';
import LoadingSpinner from '@/src/components/LoadingSpinner';
import NativeDialog from '@/src/components/NativeDialog';
import api from '@/src/lib/api';
import { Tramite } from '@/src/types';

export default function TecnicoPage() {
  const [tramites, setTramites] = useState<Tramite[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  // Modal Emitir Informe + Certificado + Resolución (Etapa 2.2)
  const [resTarget, setResTarget] = useState<Tramite | null>(null);
  const [infNum, setInfNum] = useState('');
  const [infResumen, setInfResumen] = useState('');
  const [certNum, setCertNum] = useState('');
  const [resTexto, setResTexto] = useState('');

  // Modal Enmienda (Etapa 2.2)
  const [enmiendaTarget, setEnmiendaTarget] = useState<Tramite | null>(null);
  const [enmiendaDetalle, setEnmiendaDetalle] = useState('');
  const [enmiendaTexto, setEnmiendaTexto] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api.get<Tramite[]>('/tramites');
      setTramites(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const revE2 = tramites.filter((t) => t.estado === 'E2_REVISION_TECNICA');
  const verE21 = tramites.filter((t) => t.estado === 'E21_VERIFICACION_TECNICO');
  const elabE22 = tramites.filter((t) => t.estado === 'E22_ELABORACION_RESOLUCION');
  const enmiendas = tramites.filter((t) => t.estado === 'E22_ENMIENDA_TECNICO');

  const abrirResolucion = (t: Tramite) => {
    const year = new Date().getFullYear();
    const num = String(Math.floor(100 + Math.random() * 900));
    setResTarget(t);
    setInfNum(`INF-TEC-PJ-${num}/${year}`);
    setCertNum(`CERT-PJ-${num}/${year}`);
    setInfResumen(`La carpeta cumple íntegramente los requisitos establecidos en las Leyes Departamentales N° 133 y N° 166.`);
    setResTexto(
      `RESUELVE: ARTÍCULO PRIMERO.- OTORGAR la Personalidad Jurídica a favor de "${t.denominacionEntidad}", con domicilio en el municipio de ${t.municipio}, provincia ${t.provincia} del Departamento de La Paz, disponiendo su registro en el SIDEPEJ y su protocolización ante la Notaría de Gobierno.`,
    );
  };

  const emitirProyecto = async () => {
    if (!resTarget) return;
    await api.patch(`/tramites/${resTarget.id}/e22/emitir-proyecto-resolucion`, {
      informeTecnicoNumero: infNum,
      informeTecnicoResumen: infResumen,
      certificadoNumero: certNum,
      resolucionTexto: resTexto,
    });
    setMsg(`Informe Técnico, Certificado y Proyecto de Resolución emitidos para ${resTarget.codigoTramite}. Enviado a Secretaría.`);
    setResTarget(null);
    await load();
  };

  const completarEnmienda = async () => {
    if (!enmiendaTarget) return;
    await api.patch(`/tramites/${enmiendaTarget.id}/e22/completar-enmienda`, {
      resolucionTexto: enmiendaTexto,
      detalleEnmienda: enmiendaDetalle || 'Corrección realizada en coordinación con el usuario.',
    });
    setMsg(`Enmienda completada para ${enmiendaTarget.codigoTramite}. Remitido nuevamente a Notificadora.`);
    setEnmiendaTarget(null);
    await load();
  };

  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">Bandeja del Técnico Jurídico</p>
        <h1 className="font-official text-2xl sm:text-3xl font-bold text-[#1C1917] mt-0.5">
          Revisión Técnica de Carpetas
        </h1>
        <p className="text-sm text-[#57534E] mt-1">
          Revise cada carpeta asignada, verifique subsanaciones y elabore el Informe Técnico, Certificado y Resolución.
        </p>
      </div>

      {msg && (
        <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {msg}
        </div>
      )}

      {loading ? (
        <LoadingSpinner text="Cargando carpetas asignadas..." />
      ) : (
        <div className="space-y-6">
          {/* Etapa 2: Revisión Horizontal */}
          <section>
            <h2 className="font-official text-lg font-bold text-[#7F1D1D] mb-3">
              Carpetas asignadas por sorteo ({revE2.length})
            </h2>
            {revE2.length === 0 ? (
              <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6 text-sm text-[#78716C]">
                No tiene carpetas pendientes de revisión técnica.
              </div>
            ) : (
              <div className="space-y-3">
                {revE2.map((t) => (
                  <div key={t.id} className="bg-white border border-[#E5DDD2] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F5F0E8] text-[#7F1D1D]">
                          {t.codigoTramite}
                        </span>
                        <EstadoBadge estado={t.estado} />
                      </div>
                      <h3 className="font-official text-lg font-bold text-[#1C1917]">{t.denominacionEntidad}</h3>
                      <p className="text-xs text-[#57534E]">{t.tipoTramite?.nombre}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/tramite/${t.id}`} className="px-3.5 py-2 rounded-xl border border-[#E5DDD2] text-xs font-semibold text-[#44403C]">
                        Resumen
                      </Link>
                      <Link
                        href={`/tramite/${t.id}/revisar`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1212] text-white text-xs font-bold shadow-xs"
                      >
                        <Scale className="w-4 h-4" />
                        Revisar carpeta
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Etapa 2.1: Verificar subsanaciones */}
          <section>
            <h2 className="font-official text-lg font-bold text-orange-900 mb-3">
              Verificar Notas de Subsanación ({verE21.length})
            </h2>
            {verE21.length === 0 ? (
              <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6 text-sm text-[#78716C]">
                No hay subsanaciones pendientes de verificación.
              </div>
            ) : (
              <div className="space-y-3">
                {verE21.map((t) => (
                  <div key={t.id} className="bg-white border border-orange-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#7F1D1D]">{t.codigoTramite}</span>
                      <h3 className="font-official text-lg font-bold text-[#1C1917]">{t.denominacionEntidad}</h3>
                      <p className="text-xs text-orange-900 mt-1 line-clamp-2">Nota: {t.notaSubsanacion}</p>
                    </div>
                    <Link
                      href={`/tramite/${t.id}/revisar`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-700 hover:bg-orange-800 text-white text-xs font-bold"
                    >
                      <Scale className="w-4 h-4" /> Verificar subsanación
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Etapa 2.2: Elaborar Informe, Certificado y Resolución */}
          <section>
            <h2 className="font-official text-lg font-bold text-emerald-900 mb-3">
              Elaborar Informe Técnico, Certificado y Resolución ({elabE22.length})
            </h2>
            {elabE22.length === 0 ? (
              <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6 text-sm text-[#78716C]">
                No hay expedientes listos para proyecto de resolución.
              </div>
            ) : (
              <div className="space-y-3">
                {elabE22.map((t) => (
                  <div key={t.id} className="bg-white border border-emerald-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-bold text-emerald-800">{t.codigoTramite}</span>
                      <h3 className="font-official text-lg font-bold text-[#1C1917]">{t.denominacionEntidad}</h3>
                      <p className="text-xs text-[#57534E]">{t.tipoTramite?.nombre}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => abrirResolucion(t)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                    >
                      <FileCheck2 className="w-4 h-4" /> Elaborar Informe y Resolución
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Etapa 2.2: Enmiendas */}
          {enmiendas.length > 0 && (
            <section>
              <h2 className="font-official text-lg font-bold text-[#991B1B] mb-3">
                Enmiendas solicitadas por usuarios ({enmiendas.length})
              </h2>
              <div className="space-y-3">
                {enmiendas.map((t) => (
                  <div key={t.id} className="bg-red-50 border border-red-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-red-900">Motivo: {t.motivoEnmienda}</p>
                      <h3 className="font-official text-lg font-bold text-[#1C1917] mt-0.5">{t.denominacionEntidad}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEnmiendaTarget(t);
                        setEnmiendaTexto(t.resolucionTexto ?? '');
                        setEnmiendaDetalle('');
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#991B1B] text-white text-xs font-bold"
                    >
                      <FileEdit className="w-4 h-4" /> Realizar Enmienda
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <NativeDialog
        open={Boolean(resTarget)}
        onClose={() => setResTarget(null)}
        title="Elaborar Informe Técnico, Certificado y Resolución"
        subtitle={resTarget?.denominacionEntidad}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">N° Informe Técnico</label>
              <input value={infNum} onChange={(e) => setInfNum(e.target.value)} className="w-full rounded-xl border border-[#D6CCC0] px-3 py-2 text-sm font-mono" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">N° Certificado</label>
              <input value={certNum} onChange={(e) => setCertNum(e.target.value)} className="w-full rounded-xl border border-[#D6CCC0] px-3 py-2 text-sm font-mono" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Resumen del Informe Técnico</label>
            <textarea rows={2} value={infResumen} onChange={(e) => setInfResumen(e.target.value)} className="w-full rounded-xl border border-[#D6CCC0] px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Parte resolutiva del Proyecto de Resolución</label>
            <textarea rows={4} value={resTexto} onChange={(e) => setResTexto(e.target.value)} className="w-full rounded-xl border border-[#D6CCC0] px-3 py-2 text-sm" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setResTarget(null)} className="px-4 py-2 rounded-xl border border-[#E5DDD2] text-xs font-semibold">Cancelar</button>
            <button type="button" onClick={emitirProyecto} className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold">
              Emitir y Enviar a Secretaría
            </button>
          </div>
        </div>
      </NativeDialog>

      <NativeDialog
        open={Boolean(enmiendaTarget)}
        onClose={() => setEnmiendaTarget(null)}
        title="Atender Enmienda con el Usuario"
        subtitle={enmiendaTarget?.denominacionEntidad}
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-900">
            <strong>Observación del usuario:</strong> {enmiendaTarget?.motivoEnmienda}
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Detalle de la corrección efectuada</label>
            <input value={enmiendaDetalle} onChange={(e) => setEnmiendaDetalle(e.target.value)} placeholder="Ej. Se corrigió el domicilio y sigla en el Art. Primero" className="w-full rounded-xl border border-[#D6CCC0] px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Texto actualizado de la Resolución</label>
            <textarea rows={4} value={enmiendaTexto} onChange={(e) => setEnmiendaTexto(e.target.value)} className="w-full rounded-xl border border-[#D6CCC0] px-3 py-2 text-sm" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEnmiendaTarget(null)} className="px-4 py-2 rounded-xl border border-[#E5DDD2] text-xs font-semibold">Cancelar</button>
            <button type="button" onClick={completarEnmienda} className="px-5 py-2 rounded-xl bg-[#7F1D1D] text-white text-xs font-bold">
              Guardar Enmienda y Volver a Notificar
            </button>
          </div>
        </div>
      </NativeDialog>
    </AppShell>
  );
}
