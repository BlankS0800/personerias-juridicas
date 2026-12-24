'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Download, Scale } from 'lucide-react';
import AppShell from '@/src/components/AppShell';
import EstadoBadge from '@/src/components/EstadoBadge';
import LoadingSpinner from '@/src/components/LoadingSpinner';
import api from '@/src/lib/api';
import { Tramite } from '@/src/types';
import { generarCertificadoNombrePDF, generarHojaReservaPDF } from '@/src/lib/pdfGenerators';

export default function AprobacionNombrePage() {
  const [tramites, setTramites] = useState<Tramite[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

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

  const porRevisar = tramites.filter((t) => t.estado === 'E1_REVISION_ENCARGADO');
  const porCertificar = tramites.filter((t) => t.estado === 'E1_VERIFICACION_PAGO_75');
  const esperandoPago = tramites.filter((t) => t.estado === 'E1_PAGO_CAJA_75');

  const emitirCertificado = async (t: Tramite) => {
    const res = await api.patch<Tramite>(`/tramites/${t.id}/e1/emitir-certificado-nombre`);
    await generarCertificadoNombrePDF(res.data);
    setMsg(`Certificado de Aprobación de Nombre emitido para ${t.denominacionEntidad}.`);
    await load();
  };

  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">Aprobación de Nombre</p>
        <h1 className="font-official text-2xl sm:text-3xl font-bold text-[#1C1917] mt-0.5">
          Encargado de Aprobación de Nombre
        </h1>
        <p className="text-sm text-[#57534E] mt-1">
          Revise los respaldos de denominación, genere la Hoja de Reserva y emita el Certificado tras verificar el pago de 75 Bs.
        </p>
      </div>

      {msg && (
        <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {msg}
        </div>
      )}

      {loading ? (
        <LoadingSpinner text="Cargando solicitudes..." />
      ) : (
        <div className="space-y-6">
          {/* Pendientes de revisión horizontal */}
          <section>
            <h2 className="font-official text-lg font-bold text-[#7F1D1D] mb-3">
              Pendientes de revisión ({porRevisar.length})
            </h2>
            {porRevisar.length === 0 ? (
              <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6 text-sm text-[#78716C]">
                No hay solicitudes pendientes de revisión de nombre.
              </div>
            ) : (
              <div className="space-y-3">
                {porRevisar.map((t) => (
                  <div key={t.id} className="bg-white border border-[#E5DDD2] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F5F0E8] text-[#7F1D1D]">
                          {t.codigoTramite}
                        </span>
                        <EstadoBadge estado={t.estado} />
                      </div>
                      <h3 className="font-official text-lg font-bold text-[#1C1917]">{t.denominacionEntidad}</h3>
                      <p className="text-xs text-[#57534E]">
                        {t.rubroNombre?.nombre}
                      </p>
                    </div>
                    <Link
                      href={`/tramite/${t.id}/revisar`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1212] text-white text-xs font-bold"
                    >
                      <Scale className="w-4 h-4" />
                      Revisar solicitud
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Boleta 75 Bs por verificar y emitir certificado */}
          <section>
            <h2 className="font-official text-lg font-bold text-[#1E40AF] mb-3">
              Con boleta de 75 Bs — Emitir Certificado ({porCertificar.length})
            </h2>
            {porCertificar.length === 0 ? (
              <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6 text-sm text-[#78716C]">
                Ningún trámite tiene boleta de 75 Bs pendiente de verificación.
              </div>
            ) : (
              <div className="space-y-3">
                {porCertificar.map((t) => {
                  const boleta = t.pagos?.find((p) => p.tipoPago === 'APROBACION_NOMBRE_75');
                  return (
                    <div key={t.id} className="bg-white border border-blue-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold text-blue-900">
                          Hoja de Reserva: {t.codigoHojaReserva} · Boleta Caja: {boleta?.numeroBoleta ?? '—'} (Bs 75)
                        </p>
                        <h3 className="font-official text-lg font-bold text-[#1C1917] mt-0.5">{t.denominacionEntidad}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => emitirCertificado(t)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                      >
                        <Award className="w-4 h-4" /> Emitir Certificado de Nombre
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Esperando pago en Caja */}
          {esperandoPago.length > 0 && (
            <section>
              <h2 className="font-official text-lg font-bold text-[#B45309] mb-3">
                Hoja de Reserva emitida — Esperando pago 75 Bs en Caja ({esperandoPago.length})
              </h2>
              <div className="space-y-2.5">
                {esperandoPago.map((t) => (
                  <div key={t.id} className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#1C1917]">{t.denominacionEntidad}</p>
                      <p className="text-xs text-[#92400E]">Reserva: {t.codigoHojaReserva}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => generarHojaReservaPDF(t)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#F59E0B] text-xs font-bold text-[#B45309]"
                    >
                      <Download className="w-3.5 h-3.5" /> Hoja de Reserva PDF
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </AppShell>
  );
}
