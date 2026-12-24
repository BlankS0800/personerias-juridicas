'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  History,
  Scale,
  Send,
  Upload,
} from 'lucide-react';
import AppShell from '@/src/components/AppShell';
import EtapaStepper from '@/src/components/EtapaStepper';
import EstadoBadge from '@/src/components/EstadoBadge';
import LoadingSpinner from '@/src/components/LoadingSpinner';
import api from '@/src/lib/api';
import { EtapaRequisito, Requisito, Tramite } from '@/src/types';
import { useAuth } from '@/src/contexts/AuthContext';
import { ROLE_META, formatDateTime, getHomeByRole } from '@/src/lib/roles';
import {
  generarCertificadoNombrePDF,
  generarFichaObservacionPDF,
  generarHojaReservaPDF,
  generarHojaRutaPDF,
  generarResolucionPDF,
} from '@/src/lib/pdfGenerators';

export default function TramiteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [tramite, setTramite] = useState<Tramite | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  // Form states
  const [boleta, setBoleta] = useState('');
  const [montoProt, setMontoProt] = useState('120');
  const [esExento, setEsExento] = useState(false);
  const [subsanacionNota, setSubsanacionNota] = useState('');
  const [subsanacionNombre, setSubsanacionNombre] = useState('');
  const [justifByDoc, setJustifByDoc] = useState<Record<string, string>>({});
  const [motivoEnmienda, setMotivoEnmienda] = useState('');
  const [tab, setTab] = useState<'flujo' | 'docs' | 'pagos' | 'historial'>('flujo');

  const fetchTramite = useCallback(async () => {
    try {
      const res = await api.get<Tramite>(`/tramites/${id}`);
      setTramite(res.data);
      setSubsanacionNombre(res.data.denominacionEntidad);
    } catch {
      setError('No se pudo cargar el expediente.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTramite();
  }, [fetchTramite]);

  // Poll while simulated automatic pre-validation runs
  useEffect(() => {
    if (tramite?.estado !== 'E2_PREVALIDACION_AUTOMATICA') return;
    const t = setInterval(fetchTramite, 1500);
    return () => clearInterval(t);
  }, [tramite?.estado, fetchTramite]);

  const runAction = async (key: string, fn: () => Promise<unknown>, okMsg: string) => {
    setActionLoading(key);
    setError('');
    setMsg('');
    try {
      await fn();
      await fetchTramite();
      setMsg(okMsg);
      setBoleta('');
    } catch (err: unknown) {
      const m = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(m ?? 'No se pudo completar la acción.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpload = async (
    file: File | undefined,
    opts: { requisitoId?: number; etapa: EtapaRequisito; tituloDocumento: string },
  ) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('archivo', file);
    if (opts.requisitoId) fd.append('requisitoId', String(opts.requisitoId));
    fd.append('etapa', opts.etapa);
    fd.append('tituloDocumento', opts.tituloDocumento);
    await runAction(
      `upload-${opts.requisitoId ?? opts.etapa}`,
      () => api.post(`/tramites/${id}/documentos`, fd),
      `Archivo "${file.name}" cargado correctamente.`,
    );
  };

  if (loading) {
    return (
      <AppShell>
        <LoadingSpinner fullPage text="Cargando expediente..." />
      </AppShell>
    );
  }

  if (!tramite) {
    return (
      <AppShell>
        <div className="bg-white border border-[#E5DDD2] rounded-2xl p-8 text-center">
          <p className="text-sm text-red-800">{error || 'Expediente no encontrado.'}</p>
        </div>
      </AppShell>
    );
  }

  const isUsuario = user?.rol === 'USUARIO' && tramite.solicitanteId === user.id;
  const docs = tramite.documentos ?? [];
  const pagos = tramite.pagos ?? [];
  const hasPago165 = pagos.some((p) => p.tipoPago === 'OTORGACION_CARPETA_165');
  const reqsE2: Requisito[] = (tramite.tipoTramite?.requisitos ?? []).filter((r) => r.etapa === 'ETAPA_2');
  const docsE1 = docs.filter((d) => d.etapa === 'ETAPA_1');
  const docsObservados = docs.filter((d) => d.estado === 'OBSERVADO');

  return (
    <AppShell>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={user ? getHomeByRole(user.rol) : '/usuario'}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7F1D1D] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Volver a mi bandeja
        </Link>

        {/* Descargas PDF oficiales disponibles según progreso */}
        <div className="flex flex-wrap items-center gap-2">
          {tramite.hojaRutaInterna && (
            <button
              type="button"
              onClick={() => generarHojaRutaPDF(tramite)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E5DDD2] text-xs font-semibold text-[#57534E] hover:border-[#7F1D1D] hover:text-[#7F1D1D]"
            >
              <Download className="w-3.5 h-3.5" /> Hoja de Ruta
            </button>
          )}
          {tramite.codigoHojaReserva && (
            <button
              type="button"
              onClick={() => generarHojaReservaPDF(tramite)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E5DDD2] text-xs font-semibold text-[#B45309] hover:border-[#B45309]"
            >
              <Download className="w-3.5 h-3.5" /> Hoja de Reserva
            </button>
          )}
          {tramite.codigoCertificadoNombre && (
            <button
              type="button"
              onClick={() => generarCertificadoNombrePDF(tramite)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-300 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <Download className="w-3.5 h-3.5" /> Cert. Nombre
            </button>
          )}
          {docsObservados.length > 0 && (
            <button
              type="button"
              onClick={() => generarFichaObservacionPDF(tramite)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-900 hover:bg-red-100"
            >
              <Download className="w-3.5 h-3.5" /> Ficha Observación
            </button>
          )}
          {(tramite.numeroResolucion || tramite.resolucionTexto) && (
            <button
              type="button"
              onClick={() => generarResolucionPDF(tramite)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7F1D1D] text-white text-xs font-semibold hover:bg-[#5C1212]"
            >
              <Download className="w-3.5 h-3.5" /> Resolución PDF
            </button>
          )}
        </div>
      </div>

      {/* Encabezado del expediente */}
      <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6 mb-4 shadow-xs flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-[#F5F0E8] text-[#7F1D1D]">
              {tramite.codigoTramite}
            </span>
            <EstadoBadge estado={tramite.estado} />
          </div>
          <h1 className="font-official text-2xl font-bold text-[#1C1917]">{tramite.denominacionEntidad}</h1>
          <p className="text-xs text-[#57534E] mt-1">
            {tramite.tipoTramite?.nombre} · {tramite.municipio}, {tramite.provincia}
            {tramite.rubroNombre ? ` · ${tramite.rubroNombre.nombre}` : ''}
          </p>
        </div>

        {(user?.rol === 'TECNICO' && tramite.estado === 'E2_REVISION_TECNICA') ||
        (user?.rol === 'TECNICO' && tramite.estado === 'E21_VERIFICACION_TECNICO') ||
        (user?.rol === 'ENCARGADO_APROBACION' && tramite.estado === 'E1_REVISION_ENCARGADO') ? (
          <Link
            href={`/tramite/${tramite.id}/revisar`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1212] text-white text-sm font-bold shadow-xs"
          >
            <Scale className="w-4 h-4" />
            Revisar documentos
          </Link>
        ) : null}
      </div>

      <div className="mb-4">
        <EtapaStepper tramite={tramite} />
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-900 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}
      {msg && (
        <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {msg}
        </div>
      )}

      {/* Pestañas */}
      <div className="flex items-center gap-2 border-b border-[#E5DDD2] mb-5 overflow-x-auto">
        {[
          { k: 'flujo', label: 'Gestión del Trámite' },
          { k: 'docs', label: `Documentos (${docs.length})` },
          { k: 'pagos', label: `Boletas de Caja (${pagos.length})` },
          { k: 'historial', label: `Historial (${tramite.historial?.length ?? 0})` },
        ].map((item) => (
          <button
            key={item.k}
            type="button"
            onClick={() => setTab(item.k as typeof tab)}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 whitespace-nowrap transition ${
              tab === item.k
                ? 'border-[#7F1D1D] text-[#7F1D1D]'
                : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ── Tab: Gestión del Trámite según estado y rol ── */}
      {tab === 'flujo' && (
        <div className="space-y-5">
          {/* Etapa 1: Borrador */}
          {isUsuario && tramite.estado === 'E1_BORRADOR' && (
            <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6 space-y-4">
              <h2 className="font-official text-lg font-bold text-[#7F1D1D]">
                Adjuntar documentos para Aprobación de Nombre
              </h2>
              <p className="text-xs text-[#57534E]">
                Respaldo requerido:{' '}
                <strong>{tramite.rubroNombre?.requisitoRespaldo ?? 'Nota de solicitud y respaldo de actividad.'}</strong>
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D6CCC0] hover:border-[#7F1D1D] bg-[#FAF8F5] p-5 text-center transition">
                  <Upload className="w-6 h-6 text-[#7F1D1D] mb-2" />
                  <span className="text-xs font-bold text-[#1C1917]">Subir Nota de Solicitud (PDF)</span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleUpload(e.target.files?.[0], {
                        etapa: 'ETAPA_1',
                        tituloDocumento: 'Nota de Solicitud de Aprobación de Nombre',
                      })
                    }
                  />
                </label>

                <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D6CCC0] hover:border-[#7F1D1D] bg-[#FAF8F5] p-5 text-center transition">
                  <Upload className="w-6 h-6 text-[#B45309] mb-2" />
                  <span className="text-xs font-bold text-[#1C1917]">Subir Respaldo de Actividad (PDF/IMG)</span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleUpload(e.target.files?.[0], {
                        etapa: 'ETAPA_1',
                        tituloDocumento: 'Respaldo de Actividad',
                      })
                    }
                  />
                </label>
              </div>

              {docsE1.length > 0 && (
                <ul className="text-xs text-[#292524] space-y-1">
                  {docsE1.map((d) => (
                    <li key={d.id} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      {d.tituloDocumento} — <span className="text-[#78716C]">{d.nombreArchivoOriginal}</span>
                    </li>
                  ))}
                </ul>
              )}

              <button
                type="button"
                disabled={docsE1.length === 0 || Boolean(actionLoading)}
                onClick={() =>
                  runAction('e1-send', () => api.patch(`/tramites/${id}/e1/enviar-secretaria`), 'Solicitud enviada a Secretaría.')
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7F1D1D] text-white text-sm font-bold hover:bg-[#5C1212] disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                Entregar a Secretaría
              </button>
            </div>
          )}

          {/* Etapa 1: Observado */}
          {isUsuario && tramite.estado === 'E1_OBSERVADO_NOMBRE' && (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-6 space-y-4">
              <h2 className="font-official text-lg font-bold text-amber-900">
                Subsanar observaciones de nombre
              </h2>
              <p className="text-sm text-amber-900">{tramite.observacionGeneral}</p>
              <input
                value={subsanacionNombre}
                onChange={(e) => setSubsanacionNombre(e.target.value)}
                className="w-full rounded-xl border border-amber-300 bg-white px-3.5 py-2.5 text-sm"
                placeholder="Ajustar denominación si corresponde"
              />
              <button
                type="button"
                onClick={() =>
                  runAction(
                    'e1-sub',
                    () => api.patch(`/tramites/${id}/e1/subsanar-nombre`, { denominacionEntidad: subsanacionNombre, nota: 'Corrección enviada por usuario' }),
                    'Subsanación reenviada al Encargado de Aprobación.',
                  )
                }
                className="px-5 py-2.5 rounded-xl bg-amber-700 text-white text-sm font-bold hover:bg-amber-800"
              >
                Reenviar a Encargado de Aprobación
              </button>
            </div>
          )}

          {/* Etapa 1: Pago Caja 75 Bs */}
          {isUsuario && tramite.estado === 'E1_PAGO_CAJA_75' && (
            <div className="bg-[#FFFBEB] border border-[#F59E0B] rounded-2xl p-6 space-y-4">
              <h2 className="font-official text-lg font-bold text-[#92400E] flex items-center gap-2">
                <CreditCard className="w-5 h-5" /> Pago en Caja: Bs 75,00
              </h2>
              <p className="text-xs text-[#78350F]">
                Hoja de Reserva emitida: <strong>{tramite.codigoHojaReserva}</strong>. Pague 75 Bs en Caja y registre el número de boleta para recibir su Certificado de Aprobación de Nombre.
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  value={boleta}
                  onChange={(e) => setBoleta(e.target.value)}
                  placeholder="Ej. BOL-CAJA-75-2026"
                  className="flex-1 min-w-[220px] rounded-xl border border-[#F59E0B] bg-white px-3.5 py-2.5 text-sm"
                />
                <button
                  type="button"
                  disabled={!boleta.trim() || Boolean(actionLoading)}
                  onClick={() =>
                    runAction(
                      'p75',
                      () => api.post(`/tramites/${id}/e1/registrar-pago-75`, { numeroBoleta: boleta }),
                      'Boleta de 75 Bs registrada. Pendiente de verificación por el Encargado.',
                    )
                  }
                  className="px-5 py-2.5 rounded-xl bg-[#B45309] text-white text-sm font-bold hover:bg-[#92400E] disabled:opacity-50"
                >
                  Registrar Boleta 75 Bs
                </button>
              </div>
            </div>
          )}

          {/* Etapa 2: Carga de carpeta + pago 165 Bs */}
          {isUsuario && tramite.estado === 'E2_CARGA_CARPETA' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6">
                <h2 className="font-official text-lg font-bold text-[#7F1D1D] mb-2">
                  Paso A · Arancel de Carpeta en Caja (Bs 165,00)
                </h2>
                {hasPago165 ? (
                  <p className="text-sm font-semibold text-emerald-700 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Boleta registrada en Caja.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {tramite.tipoTramite?.esExentoArancel && (
                      <label className="flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3 cursor-pointer">
                        <input type="checkbox" checked={esExento} onChange={(e) => setEsExento(e.target.checked)} />
                        Exento de pago de arancel (Organización Social).
                      </label>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {!esExento && (
                        <input
                          value={boleta}
                          onChange={(e) => setBoleta(e.target.value)}
                          placeholder="N° Boleta Caja 165 Bs"
                          className="flex-1 min-w-[220px] rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            'p165',
                            () => api.post(`/tramites/${id}/e2/registrar-pago-165`, { numeroBoleta: boleta, esExento }),
                            esExento ? 'Exención de pago registrada.' : 'Pago de 165 Bs registrado.',
                          )
                        }
                        className="px-5 py-2.5 rounded-xl bg-[#B45309] text-white text-sm font-bold hover:bg-[#92400E]"
                      >
                        {esExento ? 'Confirmar exención de pago' : 'Registrar Boleta 165 Bs'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6 space-y-4">
                <div>
                  <h2 className="font-official text-lg font-bold text-[#7F1D1D]">
                    Paso B · Cargar documentos requeridos ({reqsE2.length})
                  </h2>
                  <p className="text-xs text-[#57534E] mt-0.5">
                    Adjunte los documentos legibles en los formatos admitidos para cada requisito.
                  </p>
                </div>

                <div className="divide-y divide-[#F5F0E8] border border-[#E5DDD2] rounded-xl overflow-hidden">
                  {reqsE2.map((req) => {
                    const subidos = docs.filter((d) => d.requisitoId === req.id);
                    return (
                      <div key={req.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#1C1917]">
                            {req.orden}. {req.nombre}
                            {req.esObligatorio && <span className="text-red-700 ml-1">*</span>}
                          </p>
                          <p className="text-[11px] text-[#78716C]">{req.descripcion}</p>
                          <p className="text-[10px] text-[#A8A29E] mt-0.5">Formatos: {req.formatosPermitidos.join(', ')}</p>
                          {subidos.length > 0 && (
                            <p className="text-xs text-emerald-700 font-semibold mt-1">
                              ✓ Cargado: {subidos.map((s) => s.nombreArchivoOriginal).join(', ')}
                            </p>
                          )}
                        </div>

                        <label className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#7F1D1D] text-[#7F1D1D] hover:bg-[#FEF2F2] text-xs font-bold">
                          <Upload className="w-3.5 h-3.5" />
                          {subidos.length > 0 ? 'Agregar otro' : 'Subir archivo'}
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) =>
                              handleUpload(e.target.files?.[0], {
                                requisitoId: req.id,
                                etapa: 'ETAPA_2',
                                tituloDocumento: req.nombre,
                              })
                            }
                          />
                        </label>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={!hasPago165 || Boolean(actionLoading)}
                  onClick={() =>
                    runAction(
                      'e2-send',
                      () => api.patch(`/tramites/${id}/e2/enviar-carpeta`),
                      'Carpeta enviada a pre-validación automática.',
                    )
                  }
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1212] text-white text-sm font-bold disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  Enviar Carpeta a Pre-validación Automática
                </button>
              </div>
            </div>
          )}

          {/* Etapa 2: Pre-validación automática en curso */}
          {tramite.estado === 'E2_PREVALIDACION_AUTOMATICA' && (
            <div className="bg-cyan-50 border border-cyan-300 rounded-2xl p-8 text-center">
              <div className="w-10 h-10 rounded-full border-3 border-cyan-200 border-t-cyan-700 animate-spin mx-auto mb-3" />
              <h2 className="font-official text-xl font-bold text-cyan-950">
                Ejecutando pre-validación automática...
              </h2>
              <p className="text-sm text-cyan-800 mt-1">
                Verificando completitud, vigencia y consistencia de los documentos.
              </p>
            </div>
          )}

          {/* Etapa 2: Alertas automáticas */}
          {isUsuario && tramite.estado === 'E2_OBS_AUTOMATICAS' && (
            <div className="bg-[#FFFBEB] border border-[#F59E0B] rounded-2xl p-6 space-y-4">
              <h2 className="font-official text-lg font-bold text-[#92400E]">
                Alertas preventivas de pre-validación automática
              </h2>
              <p className="text-xs text-[#78350F]">
                Puede justificar cada alerta o continuar hacia el sorteo de Jefa de Unidad para que el Técnico Jurídico evalúe manualmente.
              </p>

              {docsObservados.map((d) => (
                <div key={d.id} className="rounded-xl bg-white border border-amber-200 p-4 space-y-2">
                  <p className="text-sm font-bold text-[#1C1917]">{d.tituloDocumento}</p>
                  <p className="text-xs text-red-800">{d.observacionRevisor}</p>
                  <div className="flex flex-wrap gap-2">
                    <input
                      value={justifByDoc[d.id] ?? ''}
                      onChange={(e) => setJustifByDoc((p) => ({ ...p, [d.id]: e.target.value }))}
                      placeholder="Escriba una justificación..."
                      className="flex-1 min-w-[200px] rounded-lg border border-[#D6CCC0] px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          `just-${d.id}`,
                          () => api.patch(`/tramites/${id}/e2/justificar-doc/${d.id}`, { justificacion: justifByDoc[d.id] ?? '' }),
                          'Justificación guardada.',
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-amber-700 text-white text-xs font-bold"
                    >
                      Justificar
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  runAction(
                    'confirm-prev',
                    () => api.patch(`/tramites/${id}/e2/confirmar-prevalidacion`),
                    'Carpeta remitida a Jefa de Unidad para sorteo.',
                  )
                }
                className="px-5 py-2.5 rounded-xl bg-[#7F1D1D] text-white text-sm font-bold hover:bg-[#5C1212]"
              >
                Continuar hacia Sorteo de Jefa de Unidad →
              </button>
            </div>
          )}

          {/* Etapa 2.1: Nota de subsanación */}
          {isUsuario && tramite.estado === 'E21_NOTA_SUBSANACION' && (
            <div className="bg-orange-50 border border-orange-300 rounded-2xl p-6 space-y-4">
              <h2 className="font-official text-lg font-bold text-orange-950">
                Elaborar y presentar Nota de Subsanación
              </h2>
              <p className="text-xs text-orange-900">{tramite.observacionGeneral}</p>

              <div className="space-y-2">
                {docsObservados.map((d) => (
                  <div key={d.id} className="rounded-xl bg-white border border-orange-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#1C1917]">{d.tituloDocumento}</p>
                      <p className="text-xs text-red-800">{d.observacionRevisor}</p>
                    </div>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-orange-400 text-orange-900 text-xs font-bold bg-orange-50">
                      <Upload className="w-3.5 h-3.5" /> Reemplazar archivo
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) =>
                          handleUpload(e.target.files?.[0], {
                            requisitoId: d.requisitoId ?? undefined,
                            etapa: 'ETAPA_21',
                            tituloDocumento: `Subsanado: ${d.tituloDocumento}`,
                          })
                        }
                      />
                    </label>
                  </div>
                ))}
              </div>

              <textarea
                rows={4}
                value={subsanacionNota}
                onChange={(e) => setSubsanacionNota(e.target.value)}
                placeholder="Redacte formalmente la Nota de Subsanación indicando cómo se resolvieron las observaciones..."
                className="w-full rounded-xl border border-orange-300 bg-white px-3.5 py-2.5 text-sm"
              />

              <button
                type="button"
                disabled={!subsanacionNota.trim() || Boolean(actionLoading)}
                onClick={() =>
                  runAction(
                    'e21-send',
                    () => api.patch(`/tramites/${id}/e21/presentar-subsanacion`, { notaSubsanacion: subsanacionNota }),
                    'Nota de subsanación presentada al Técnico.',
                  )
                }
                className="px-5 py-2.5 rounded-xl bg-orange-700 text-white text-sm font-bold hover:bg-orange-800 disabled:opacity-50"
              >
                Presentar Nota de Subsanación al Técnico
              </button>
            </div>
          )}

          {/* Etapa 2.1: Pago Caja 20 Bs */}
          {isUsuario && tramite.estado === 'E21_PAGO_CAJA_20' && (
            <div className="bg-[#FFFBEB] border border-[#F59E0B] rounded-2xl p-6 space-y-3">
              <h2 className="font-official text-lg font-bold text-[#92400E]">
                Pago por Subsanación en Caja (Bs 20,00)
              </h2>
              <p className="text-xs text-[#78350F]">
                El Técnico aprobó su nota de subsanación. Pague 20 Bs en Caja y registre la boleta para remitir a Secretaría.
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  value={boleta}
                  onChange={(e) => setBoleta(e.target.value)}
                  placeholder="Ej. BOL-CAJA-20-3301"
                  className="flex-1 min-w-[220px] rounded-xl border border-[#F59E0B] bg-white px-3.5 py-2.5 text-sm"
                />
                <button
                  type="button"
                  disabled={!boleta.trim()}
                  onClick={() =>
                    runAction(
                      'p20',
                      () => api.post(`/tramites/${id}/e21/registrar-pago-20`, { numeroBoleta: boleta }),
                      'Pago de 20 Bs registrado. Expediente enviado a Secretaría.',
                    )
                  }
                  className="px-5 py-2.5 rounded-xl bg-[#B45309] text-white text-sm font-bold"
                >
                  Registrar Boleta 20 Bs
                </button>
              </div>
            </div>
          )}

          {/* Etapa 2.2: Verificación de conformidad */}
          {isUsuario && tramite.estado === 'E22_VERIFICACION_CONFORMIDAD' && (
            <div className="bg-purple-50 border border-purple-300 rounded-2xl p-6 space-y-4">
              <h2 className="font-official text-lg font-bold text-purple-950">
                Resolución firmada ({tramite.numeroResolucion}) — ¿Está conforme?
              </h2>
              <p className="text-sm text-purple-900 leading-relaxed whitespace-pre-line">
                {tramite.resolucionTexto}
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    runAction(
                      'conf-si',
                      () => api.patch(`/tramites/${id}/e22/respuesta-conformidad`, { conforme: true }),
                      'Conformidad registrada. Corresponde pago de protocolización en Caja.',
                    )
                  }
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800"
                >
                  ✓ Sí, estoy conforme (ir a protocolización)
                </button>
              </div>

              <div className="pt-3 border-t border-purple-200 space-y-2">
                <p className="text-xs font-bold text-purple-900">¿Detectó un error y solicita enmienda?</p>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={motivoEnmienda}
                    onChange={(e) => setMotivoEnmienda(e.target.value)}
                    placeholder="Describa el error tipográfico o dato a enmendar..."
                    className="flex-1 min-w-[220px] rounded-xl border border-purple-300 bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      runAction(
                        'conf-no',
                        () => api.patch(`/tramites/${id}/e22/respuesta-conformidad`, { conforme: false, motivoEnmienda }),
                        'Enmienda solicitada al Técnico.',
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-[#991B1B] text-white text-xs font-bold"
                  >
                    Solicitar Enmienda
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Etapa 2.2: Pago protocolización */}
          {isUsuario && tramite.estado === 'E22_PAGO_PROTOCOLIZACION' && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-3">
              <h2 className="font-official text-lg font-bold text-emerald-950">
                Pago de Protocolización (Notaría de Gobierno)
              </h2>
              <p className="text-xs text-emerald-900">
                Registre la boleta de pago según arancel de protocolización para concluir el trámite.
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  value={boleta}
                  onChange={(e) => setBoleta(e.target.value)}
                  placeholder="N° Boleta Protocolización"
                  className="flex-1 min-w-[200px] rounded-xl border border-emerald-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  value={montoProt}
                  onChange={(e) => setMontoProt(e.target.value)}
                  className="w-28 rounded-xl border border-emerald-300 bg-white px-3 py-2 text-sm"
                  placeholder="Bs"
                />
                <button
                  type="button"
                  disabled={!boleta.trim()}
                  onClick={() =>
                    runAction(
                      'prot',
                      () => api.post(`/tramites/${id}/e22/registrar-protocolizacion`, { numeroBoleta: boleta, montoBs: Number(montoProt) }),
                      '¡Trámite protocolizado y concluido exitosamente!',
                    )
                  }
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-bold"
                >
                  Confirmar Protocolización
                </button>
              </div>
            </div>
          )}

          {/* Resumen informativo general cuando el estado está en manos de otro rol */}
          <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <p className="font-bold text-[#78716C] uppercase">Hoja de Ruta Interna</p>
              <p className="font-mono font-bold text-[#1C1917] mt-1">{tramite.hojaRutaInterna ?? 'Pendiente'}</p>
            </div>
            <div>
              <p className="font-bold text-[#78716C] uppercase">Cert. Aprobación Nombre</p>
              <p className="font-mono font-bold text-[#1C1917] mt-1">{tramite.codigoCertificadoNombre ?? 'Pendiente / N/A'}</p>
            </div>
            <div>
              <p className="font-bold text-[#78716C] uppercase">Técnico Asignado</p>
              <p className="font-bold text-[#1C1917] mt-1">
                {tramite.tecnico ? `${tramite.tecnico.nombre} ${tramite.tecnico.apellido}` : 'Pendiente de sorteo'}
              </p>
            </div>
            <div>
              <p className="font-bold text-[#78716C] uppercase">N° Resolución</p>
              <p className="font-mono font-bold text-[#1C1917] mt-1">{tramite.numeroResolucion ?? 'En trámite'}</p>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab: Documentos ── */}
      {tab === 'docs' && (
        <div className="bg-white border border-[#E5DDD2] rounded-2xl overflow-hidden">
          {docs.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#78716C]">Sin documentos cargados todavía.</p>
          ) : (
            <div className="divide-y divide-[#F5F0E8]">
              {docs.map((d) => (
                <div key={d.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <FileText className="w-5 h-5 text-[#7F1D1D] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1C1917] truncate">{d.tituloDocumento}</p>
                      <p className="text-xs text-[#78716C] truncate">
                        {d.nombreArchivoOriginal}
                      </p>
                      {d.observacionRevisor && (
                        <p className="text-xs text-red-800 mt-1">Obs: {d.observacionRevisor}</p>
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#F5F0E8] text-[#44403C]">
                    {d.estado}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Tab: Pagos Caja ── */}
      {tab === 'pagos' && (
        <div className="bg-white border border-[#E5DDD2] rounded-2xl overflow-hidden">
          {pagos.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#78716C]">Aún no se registraron boletas de Caja.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F5F0E8] text-left text-xs uppercase text-[#57534E]">
                  <tr>
                    <th className="px-4 py-3">Concepto</th>
                    <th className="px-4 py-3">N° Boleta</th>
                    <th className="px-4 py-3">Monto</th>
                    <th className="px-4 py-3">Fecha</th>
                    <th className="px-4 py-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F0E8]">
                  {pagos.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-semibold">{p.tipoPago}</td>
                      <td className="px-4 py-3 font-mono text-xs">{p.numeroBoleta}</td>
                      <td className="px-4 py-3 font-bold">Bs {Number(p.montoBs).toFixed(2)}</td>
                      <td className="px-4 py-3 text-xs text-[#57534E]">{formatDateTime(p.fechaPago)}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {p.verificado ? 'Verificado' : 'Registrado'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── Tab: Historial ── */}
      {tab === 'historial' && (
        <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6">
          <ol className="space-y-4 border-l-2 border-[#E5DDD2] pl-5">
            {[...(tramite.historial ?? [])]
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .map((ev) => {
              const rolLabel =
                ev.actorRol && ev.actorRol in ROLE_META
                  ? ROLE_META[ev.actorRol as keyof typeof ROLE_META].shortLabel
                  : ev.actorRol ?? 'Sistema';
              return (
                <li key={ev.id} className="relative">
                  <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-[#7F1D1D] ring-4 ring-white" />
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded-full bg-[#F5F0E8] font-semibold text-[#57534E]">
                      {rolLabel}
                    </span>
                    <span className="text-[#78716C] inline-flex items-center gap-1">
                      <History className="w-3 h-3" /> {formatDateTime(ev.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-[#1C1917] mt-1">{ev.descripcion}</p>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </AppShell>
  );
}
