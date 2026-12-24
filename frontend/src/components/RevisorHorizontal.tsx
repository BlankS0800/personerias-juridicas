'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Scale,
  XCircle,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import api from '@/src/lib/api';
import { DocumentoTramite, EtapaRequisito, Tramite } from '@/src/types';
import { generarFichaObservacionPDF } from '@/src/lib/pdfGenerators';

interface RevisorHorizontalProps {
  tramite: Tramite;
  etapaFiltro: EtapaRequisito;
  modo: 'ETAPA_1' | 'ETAPA_2' | 'ETAPA_21';
  onRefresh: () => Promise<void>;
  onFinalizar: (payload: {
    hayObservados: boolean;
    observacionGeneral?: string;
    conformeSubsanacion?: boolean;
  }) => Promise<void>;
}

interface GrupoDoc {
  key: string;
  orden: number;
  titulo: string;
  descripcion: string;
  baseLegal: string;
  esObligatorio: boolean;
  checklistItems: string[] | null;
  docs: DocumentoTramite[];
}

function isImageMime(mime: string, name: string): boolean {
  if (mime?.startsWith('image/')) return true;
  return /\.(png|jpe?g|webp|gif)$/i.test(name);
}

function isPdfMime(mime: string, name: string): boolean {
  return mime === 'application/pdf' || /\.pdf$/i.test(name);
}

export default function RevisorHorizontal({
  tramite,
  etapaFiltro,
  modo,
  onRefresh,
  onFinalizar,
}: RevisorHorizontalProps) {
  const grupos = useMemo<GrupoDoc[]>(() => {
    const allDocs = (tramite.documentos ?? []).filter((d) => {
      if (modo === 'ETAPA_21') {
        return d.etapa === 'ETAPA_2' || d.etapa === 'ETAPA_21';
      }
      return d.etapa === etapaFiltro;
    });

    const map = new Map<string, GrupoDoc>();
    for (const d of allDocs) {
      const key = d.requisitoId ? `req-${d.requisitoId}` : `doc-${d.id}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          orden: d.requisito?.orden ?? map.size + 1,
          titulo: d.requisito?.nombre ?? d.tituloDocumento,
          descripcion: d.requisito?.descripcion ?? 'Documento adjuntado al expediente.',
          baseLegal: d.requisito?.baseLegal ?? 'LD N° 133 / LD N° 166',
          esObligatorio: d.requisito?.esObligatorio ?? true,
          checklistItems: d.requisito?.checklistItems ?? null,
          docs: [],
        });
      }
      map.get(key)!.docs.push(d);
    }

    return Array.from(map.values()).sort((a, b) => a.orden - b.orden);
  }, [tramite.documentos, etapaFiltro, modo]);

  const totalDocsSteps = grupos.length;
  const dictamenIndex = totalDocsSteps;

  const [stepIdx, setStepIdx] = useState(0);
  const [subFileIdx, setSubFileIdx] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [blobUrls, setBlobUrls] = useState<Record<string, string>>({});
  const [loadingFile, setLoadingFile] = useState(false);
  const [obsOpen, setObsOpen] = useState(false);
  const [obsText, setObsText] = useState('');
  const [obsGeneral, setObsGeneral] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [checklistState, setChecklistState] = useState<Record<string, Record<string, boolean>>>({});

  const stepBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const blobUrlsRef = useRef<Record<string, string>>({});
  const obsInputRef = useRef<HTMLTextAreaElement>(null);

  blobUrlsRef.current = blobUrls;

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(blobUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const isDictamenSlide = stepIdx >= dictamenIndex;
  const currentGroup = !isDictamenSlide ? grupos[stepIdx] : null;
  const currentDoc = currentGroup ? (currentGroup.docs[subFileIdx] ?? currentGroup.docs[0]) : null;

  // Reset subfile, zoom and obs box when changing step
  useEffect(() => {
    setSubFileIdx(0);
    setZoom(100);
    setError('');
    setObsOpen(false);
    setObsText(currentDoc?.observacionRevisor ?? '');
    stepBtnRefs.current[stepIdx]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIdx]);

  // Initialize checklist state from DB when switching document
  useEffect(() => {
    if (!currentDoc) return;
    if (currentDoc.checklistVerificado && !checklistState[currentDoc.id]) {
      setChecklistState((prev) => ({ ...prev, [currentDoc.id]: currentDoc.checklistVerificado! }));
    }
    setObsText(currentDoc.observacionRevisor ?? '');
  }, [currentDoc, checklistState]);

  // Load current document blob for inline viewer
  useEffect(() => {
    if (!currentDoc) return;
    if (blobUrls[currentDoc.id]) return;

    let cancelled = false;
    setLoadingFile(true);
    api
      .get(`/tramites/${tramite.id}/documentos/${currentDoc.id}/archivo`, { responseType: 'blob' })
      .then((res) => {
        if (cancelled) return;
        const mime = currentDoc.mimeType || (res.data as Blob).type || 'application/pdf';
        const typedBlob = new Blob([res.data as BlobPart], { type: mime });
        const url = URL.createObjectURL(typedBlob);
        setBlobUrls((prev) => ({ ...prev, [currentDoc.id]: url }));
      })
      .catch(() => {
        if (!cancelled) setError('No se pudo cargar la vista previa del archivo.');
      })
      .finally(() => {
        if (!cancelled) setLoadingFile(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentDoc, tramite.id, blobUrls]);

  // Keyboard shortcuts: Left / Right arrows
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        setStepIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'ArrowRight') {
        setStepIdx((i) => Math.min(dictamenIndex, i + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dictamenIndex]);

  const getGroupEstado = (g: GrupoDoc): 'VALIDO' | 'OBSERVADO' | 'SUBSANADO' | 'PREVALIDO' | 'PENDIENTE' => {
    if (g.docs.some((d) => d.estado === 'OBSERVADO')) return 'OBSERVADO';
    if (g.docs.every((d) => d.estado === 'VALIDO')) return 'VALIDO';
    if (g.docs.some((d) => d.estado === 'SUBSANADO')) return 'SUBSANADO';
    if (g.docs.some((d) => d.estado === 'PREVALIDO')) return 'PREVALIDO';
    return 'PENDIENTE';
  };

  const stats = useMemo(() => {
    const validos = grupos.filter((g) => getGroupEstado(g) === 'VALIDO').length;
    const observados = grupos.filter((g) => getGroupEstado(g) === 'OBSERVADO').length;
    const pendientes = grupos.length - validos - observados;
    return { validos, observados, pendientes };
  }, [grupos]);

  const systemAlertsForCurrent = useMemo(() => {
    if (!currentDoc) return [];
    return (tramite.observaciones ?? []).filter(
      (o) => (o.documentoId === currentDoc.id || (currentDoc.requisitoId && o.requisitoId === currentDoc.requisitoId)) && !o.resuelta,
    );
  }, [tramite.observaciones, currentDoc]);

  const handleAprobarYSiguiente = async () => {
    if (!currentDoc) return;
    setSaving(true);
    setError('');
    try {
      await api.patch(`/tramites/${tramite.id}/documentos/${currentDoc.id}/aprobar`, {
        checklistVerificado: checklistState[currentDoc.id] ?? undefined,
      });
      await onRefresh();
      setStepIdx((i) => Math.min(dictamenIndex, i + 1));
    } catch {
      setError('No se pudo aprobar el documento.');
    } finally {
      setSaving(false);
    }
  };

  const handleObservarYSiguiente = async () => {
    if (!currentDoc) return;
    if (!obsText.trim()) {
      setError('Describa el motivo legal o técnico de la observación.');
      obsInputRef.current?.focus();
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.patch(`/tramites/${tramite.id}/documentos/${currentDoc.id}/observar`, {
        observacion: obsText.trim(),
        checklistVerificado: checklistState[currentDoc.id] ?? undefined,
      });
      await onRefresh();
      setObsOpen(false);
      setStepIdx((i) => Math.min(dictamenIndex, i + 1));
    } catch {
      setError('No se pudo registrar la observación.');
    } finally {
      setSaving(false);
    }
  };

  const toggleChecklist = (docId: string, item: string) => {
    setChecklistState((prev) => ({
      ...prev,
      [docId]: {
        ...(prev[docId] ?? {}),
        [item]: !(prev[docId]?.[item] ?? false),
      },
    }));
  };

  const handleEmitirDictamen = async () => {
    setSaving(true);
    setError('');
    try {
      await onFinalizar({
        hayObservados: stats.observados > 0,
        observacionGeneral: obsGeneral.trim() || undefined,
        conformeSubsanacion: stats.observados === 0,
      });
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? 'No se pudo emitir el dictamen final.');
    } finally {
      setSaving(false);
    }
  };

  if (grupos.length === 0) {
    return (
      <div className="bg-white border border-[#E5DDD2] rounded-2xl p-10 text-center">
        <FileText className="w-10 h-10 text-[#B45309] mx-auto mb-3" />
        <p className="font-bold text-[#1C1917]">No hay documentos cargados en esta etapa.</p>
        <p className="text-sm text-[#78716C] mt-1">
          Cuando el solicitante adjunte archivos aparecerán aquí para su revisión documental.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* ── Stepper horizontal superior (1 por 1, sin scroll vertical de lista) ── */}
      <div className="bg-white border border-[#E5DDD2] rounded-2xl p-3 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7F1D1D]">
            <Scale className="w-4 h-4 text-[#B45309]" />
            <span>Revisión Documental</span>
            <span className="text-[#78716C] font-semibold normal-case tracking-normal">
              ({stats.validos} aprobados · {stats.observados} observados · {stats.pendientes} pendientes)
            </span>
          </div>
          <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] text-[#78716C]">
            Atajos: <kbd className="px-1.5 py-0.5 rounded bg-[#F5F0E8] border border-[#E5DDD2] font-mono">←</kbd>{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-[#F5F0E8] border border-[#E5DDD2] font-mono">→</kbd>
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Documentos del expediente"
          className="stepper-scroll flex items-center gap-2 pb-1"
        >
          {grupos.map((g, idx) => {
            const st = getGroupEstado(g);
            const selected = stepIdx === idx;
            const dotColor =
              st === 'VALIDO'
                ? 'bg-emerald-600 text-white'
                : st === 'OBSERVADO'
                  ? 'bg-red-700 text-white'
                  : st === 'SUBSANADO'
                    ? 'bg-amber-600 text-white'
                    : st === 'PREVALIDO'
                      ? 'bg-sky-700 text-white'
                      : 'bg-stone-300 text-stone-700';

            return (
              <button
                key={g.key}
                ref={(el) => {
                  stepBtnRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setStepIdx(idx)}
                className={`stepper-item relative flex-none inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition ${
                  selected
                    ? 'bg-[#FEF2F2] border-[#7F1D1D] text-[#7F1D1D] shadow-xs after:content-[""] after:absolute after:inset-x-3 after:-bottom-[5px] after:border-b-[3px] after:border-[#7F1D1D]'
                    : 'bg-[#FAF8F5] border-[#E5DDD2] text-[#44403C] hover:border-[#B45309]'
                }`}
              >
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${dotColor}`}>
                  {st === 'VALIDO' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : st === 'OBSERVADO' ? (
                    '!'
                  ) : (
                    idx + 1
                  )}
                </span>
                <span className="max-w-[130px] truncate">{g.titulo}</span>
              </button>
            );
          })}

          <button
            ref={(el) => {
              stepBtnRefs.current[dictamenIndex] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isDictamenSlide}
            onClick={() => setStepIdx(dictamenIndex)}
            className={`stepper-item relative flex-none inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition ${
              isDictamenSlide
                ? 'bg-[#7F1D1D] border-[#5C1212] text-white'
                : stats.pendientes === 0
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                  : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Dictamen Final</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-900 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ── Vista Central: Split View (Documento Izq / Criterio Legal Der) o Dictamen Final ── */}
      {!isDictamenSlide && currentGroup && currentDoc ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:h-[calc(100dvh-285px)] min-h-[540px]">
          {/* Izquierda: Visor directo del archivo */}
          <div className="lg:col-span-7 bg-white border border-[#E5DDD2] rounded-2xl overflow-hidden flex flex-col shadow-xs min-h-[420px]">
            <div className="px-4 py-2.5 bg-[#F5F0E8] border-b border-[#E5DDD2] flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-[#7F1D1D] shrink-0" />
                <span className="text-xs font-bold text-[#1C1917] truncate">
                  {currentDoc.nombreArchivoOriginal}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {currentGroup.docs.length > 1 && (
                  <div className="flex items-center gap-1 mr-2">
                    {currentGroup.docs.map((df, i) => (
                      <button
                        key={df.id}
                        type="button"
                        onClick={() => setSubFileIdx(i)}
                        className={`px-2 py-1 rounded text-[11px] font-bold border ${
                          subFileIdx === i
                            ? 'bg-[#7F1D1D] text-white border-[#7F1D1D]'
                            : 'bg-white text-[#57534E] border-[#E5DDD2]'
                        }`}
                      >
                        Archivo {i + 1}
                      </button>
                    ))}
                  </div>
                )}

                {isImageMime(currentDoc.mimeType, currentDoc.nombreArchivoOriginal) && (
                  <>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(50, z - 25))}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD2] text-[#44403C] hover:bg-[#FAF8F5]"
                      aria-label="Alejar imagen"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[11px] font-mono font-bold text-[#57534E] w-10 text-center">
                      {zoom}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(200, z + 25))}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD2] text-[#44403C] hover:bg-[#FAF8F5]"
                      aria-label="Acercar imagen"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoom(100)}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD2] text-[#44403C] hover:bg-[#FAF8F5]"
                      aria-label="Restablecer zoom"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}

                {blobUrls[currentDoc.id] && (
                  <a
                    href={blobUrls[currentDoc.id]}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#E5DDD2] text-[11px] font-semibold text-[#7F1D1D] hover:bg-[#FEF2F2]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Abrir
                  </a>
                )}
              </div>
            </div>

            <div className="flex-1 bg-[#E7E2DA] overflow-auto flex items-center justify-center">
              {loadingFile && !blobUrls[currentDoc.id] ? (
                <div className="flex flex-col items-center gap-2 text-[#57534E]">
                  <div className="w-7 h-7 rounded-full border-2 border-[#D6CCC0] border-t-[#7F1D1D] animate-spin" />
                  <p className="text-xs font-medium">Cargando documento...</p>
                </div>
              ) : blobUrls[currentDoc.id] && isPdfMime(currentDoc.mimeType, currentDoc.nombreArchivoOriginal) ? (
                <iframe
                  src={`${blobUrls[currentDoc.id]}#toolbar=1&navpanes=0`}
                  title={currentDoc.tituloDocumento}
                  className="w-full h-full min-h-[420px] border-0 bg-white"
                />
              ) : blobUrls[currentDoc.id] && isImageMime(currentDoc.mimeType, currentDoc.nombreArchivoOriginal) ? (
                <div className="p-4 overflow-auto w-full h-full flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={blobUrls[currentDoc.id]}
                    alt={currentDoc.tituloDocumento}
                    style={{ width: `${zoom}%`, maxWidth: 'none' }}
                    className="rounded-lg shadow-md bg-white"
                  />
                </div>
              ) : (
                <div className="bg-white border border-[#E5DDD2] rounded-2xl p-8 text-center max-w-sm shadow-sm">
                  <FileText className="w-12 h-12 text-[#B45309] mx-auto mb-3" />
                  <p className="text-sm font-bold text-[#1C1917] break-all">
                    {currentDoc.nombreArchivoOriginal}
                  </p>
                  <p className="text-xs text-[#78716C] mt-1 mb-4">
                    Este formato (ej. Word editable / archivo adjunto) no tiene vista previa embebida.
                  </p>
                  {blobUrls[currentDoc.id] && (
                    <a
                      href={blobUrls[currentDoc.id]}
                      download={currentDoc.nombreArchivoOriginal}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7F1D1D] text-white text-xs font-bold hover:bg-[#5C1212]"
                    >
                      <Download className="w-4 h-4" />
                      Descargar archivo
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Derecha: Ficha legal, checklist Art. 19 y acciones rápidas */}
          <div className="lg:col-span-5 bg-white border border-[#E5DDD2] rounded-2xl flex flex-col overflow-hidden shadow-xs">
            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                    Requisito {stepIdx + 1} de {totalDocsSteps}
                  </span>
                  <h2 className="font-official text-lg font-bold text-[#1C1917] leading-snug mt-0.5">
                    {currentGroup.titulo}
                  </h2>
                </div>
                <span
                  className="shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-full border"
                  style={
                    currentDoc.estado === 'VALIDO'
                      ? { background: '#ECFDF5', color: '#065F46', borderColor: '#6EE7B7' }
                      : currentDoc.estado === 'OBSERVADO'
                        ? { background: '#FEF2F2', color: '#991B1B', borderColor: '#FCA5A5' }
                        : currentDoc.estado === 'SUBSANADO'
                          ? { background: '#FFF7ED', color: '#C2410C', borderColor: '#FDBA74' }
                          : currentDoc.estado === 'PREVALIDO'
                            ? { background: '#ECFEFF', color: '#0E7490', borderColor: '#67E8F9' }
                            : { background: '#F5F5F4', color: '#57534E', borderColor: '#D6D3D1' }
                  }
                >
                  {currentDoc.estado}
                </span>
              </div>

              {/* Qué verificar */}
              <div className="rounded-xl bg-[#FAF8F5] border border-[#E5DDD2] p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#7F1D1D] mb-1">
                  <Scale className="w-3.5 h-3.5 text-[#B45309]" />
                  <span>Criterio de revisión</span>
                </div>
                <p className="text-xs text-[#44403C] leading-relaxed">{currentGroup.descripcion}</p>
              </div>

              {/* Alertas de pre-validación automática */}
              {systemAlertsForCurrent.length > 0 && (
                <div className="rounded-xl bg-[#FFFBEB] border border-[#F59E0B] p-3.5 space-y-2">
                  <p className="text-xs font-bold text-[#92400E] flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Alertas del sistema / observaciones previas
                  </p>
                  {systemAlertsForCurrent.map((al) => (
                    <div key={al.id} className="text-xs text-[#78350F] leading-relaxed">
                      <span className="font-bold">[{al.origen} · {al.familia}]</span> {al.descripcion}
                    </div>
                  ))}
                </div>
              )}

              {/* Justificación o Nota de subsanación */}
              {currentDoc.justificacionSolicitante && (
                <div className="rounded-xl bg-sky-50 border border-sky-200 p-3.5">
                  <p className="text-xs font-bold text-sky-900 mb-1">Justificación del solicitante:</p>
                  <p className="text-xs text-sky-800 leading-relaxed">{currentDoc.justificacionSolicitante}</p>
                </div>
              )}

              {modo === 'ETAPA_21' && tramite.notaSubsanacion && (
                <div className="rounded-xl bg-amber-50 border border-amber-300 p-3.5">
                  <p className="text-xs font-bold text-amber-900 mb-1">Nota de Subsanación presentada:</p>
                  <p className="text-xs text-amber-800 leading-relaxed">{tramite.notaSubsanacion}</p>
                </div>
              )}

              {/* Checklist Art. 19 si aplica (Estatuto Orgánico) */}
              {currentGroup.checklistItems && currentGroup.checklistItems.length > 0 && (() => {
                const map = checklistState[currentDoc.id] ?? {};
                const checkedCount = currentGroup.checklistItems.filter((it) => map[it]).length;
                const total = currentGroup.checklistItems.length;
                const pct = Math.round((checkedCount / total) * 100);
                return (
                  <div className="rounded-xl border border-[#E5DDD2] overflow-hidden">
                    <div className="px-3.5 py-2.5 bg-[#F5F0E8] border-b border-[#E5DDD2] flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#7F1D1D]">
                        Puntos obligatorios del Estatuto Orgánico
                      </p>
                      <span className="text-[11px] font-bold text-[#B45309]">
                        {checkedCount}/{total} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#E5DDD2]">
                      <div
                        className="h-1.5 transition-all"
                        style={{ width: `${pct}%`, background: pct === 100 ? '#166534' : '#B45309' }}
                      />
                    </div>
                    <div className="max-h-48 overflow-y-auto divide-y divide-[#F5F0E8] p-2">
                      {currentGroup.checklistItems.map((item) => (
                        <label
                          key={item}
                          className="flex items-start gap-2 px-2 py-1.5 rounded-lg hover:bg-[#FAF8F5] cursor-pointer text-xs text-[#292524]"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(map[item])}
                            onChange={() => toggleChecklist(currentDoc.id, item)}
                            className="mt-0.5 accent-[#7F1D1D]"
                          />
                          <span>{item}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Cuadro de observación inline */}
              {obsOpen && (
                <div className="rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] p-3.5 space-y-2.5">
                  <label htmlFor="obs-textarea" className="block text-xs font-bold text-[#7F1D1D]">
                    Detalle de la observación:
                  </label>
                  <textarea
                    ref={obsInputRef}
                    id="obs-textarea"
                    rows={3}
                    value={obsText}
                    onChange={(e) => setObsText(e.target.value)}
                    placeholder="Indique qué corrección o documento falta para que el solicitante pueda subsanarlo..."
                    className="w-full rounded-lg border border-[#FCA5A5] bg-white px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#7F1D1D]"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setObsOpen(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#57534E] hover:bg-white"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleObservarYSiguiente}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#991B1B] text-white text-xs font-bold hover:bg-[#7F1D1D] disabled:opacity-60"
                    >
                      Guardar Observación y Siguiente
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Botones de decisión rápida del requisito actual */}
            <div className="p-4 border-t border-[#E5DDD2] bg-[#FAF8F5] flex flex-wrap gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setObsOpen(true);
                  setTimeout(() => obsInputRef.current?.focus(), 50);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#FCA5A5] bg-white text-[#991B1B] text-xs font-bold hover:bg-[#FEF2F2] disabled:opacity-60"
              >
                <XCircle className="w-4 h-4" />
                Observar
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleAprobarYSiguiente}
                className="flex-[1.6] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 disabled:opacity-60 shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                {saving ? 'Guardando...' : stepIdx === totalDocsSteps - 1 ? 'Aprobar e ir a Dictamen' : 'Aprobar y Siguiente →'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ── Slide final: Dictamen y Resumen ── */
        <div className="bg-white border border-[#E5DDD2] rounded-2xl p-6 sm:p-8 shadow-xs max-w-4xl mx-auto w-full">
          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FEF2F2] text-[#7F1D1D] border border-[#FECACA] mb-2">
              <Scale className="w-3.5 h-3.5 text-[#B45309]" />
              Resumen de revisión
            </span>
            <h2 className="font-official text-2xl font-bold text-[#1C1917]">
              Dictamen Final del Expediente
            </h2>
            <p className="text-sm text-[#57534E] mt-1">{tramite.denominacionEntidad}</p>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center">
              <p className="text-2xl font-extrabold text-emerald-800">{stats.validos}</p>
              <p className="text-xs font-semibold text-emerald-700">Aprobados</p>
            </div>
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-center">
              <p className="text-2xl font-extrabold text-red-800">{stats.observados}</p>
              <p className="text-xs font-semibold text-red-700">Observados</p>
            </div>
            <div className="rounded-xl bg-stone-50 border border-stone-200 p-4 text-center">
              <p className="text-2xl font-extrabold text-stone-700">{stats.pendientes}</p>
              <p className="text-xs font-semibold text-stone-600">Pendientes</p>
            </div>
          </div>

          <div className="divide-y divide-[#F5F0E8] border border-[#E5DDD2] rounded-xl overflow-hidden mb-6">
            {grupos.map((g, idx) => {
              const st = getGroupEstado(g);
              return (
                <div key={g.key} className="px-4 py-3 flex items-center justify-between gap-3 bg-white hover:bg-[#FAF8F5]">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1C1917] truncate">
                      {idx + 1}. {g.titulo}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        st === 'VALIDO'
                          ? 'bg-emerald-100 text-emerald-800'
                          : st === 'OBSERVADO'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {st}
                    </span>
                    <button
                      type="button"
                      onClick={() => setStepIdx(idx)}
                      className="text-xs font-semibold text-[#7F1D1D] hover:underline"
                    >
                      Ver
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mb-5">
            <label htmlFor="obs-general" className="block text-xs font-bold text-[#1C1917] mb-1.5">
              Conclusión / Nota general del dictamen (opcional):
            </label>
            <textarea
              id="obs-general"
              rows={2}
              value={obsGeneral}
              onChange={(e) => setObsGeneral(e.target.value)}
              placeholder="Ej.: Expediente revisado y conforme con todos los requisitos..."
              className="w-full rounded-xl border border-[#E5DDD2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7F1D1D]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {stats.observados > 0 && modo === 'ETAPA_2' ? (
              <button
                type="button"
                onClick={() => generarFichaObservacionPDF(tramite)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E5DDD2] text-sm font-semibold text-[#7F1D1D] hover:bg-[#FEF2F2]"
              >
                <Download className="w-4 h-4" />
                Descargar Ficha de Observación PDF
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              disabled={saving || stats.pendientes > 0}
              onClick={handleEmitirDictamen}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white transition disabled:opacity-50 ${
                stats.observados > 0
                  ? 'bg-[#991B1B] hover:bg-[#7F1D1D]'
                  : 'bg-emerald-700 hover:bg-emerald-800'
              }`}
            >
              {stats.pendientes > 0
                ? `Complete los ${stats.pendientes} requisito(s) pendiente(s)`
                : stats.observados > 0
                  ? modo === 'ETAPA_1'
                    ? 'Observar y devolver al Usuario'
                    : 'Emitir Ficha de Observación'
                  : modo === 'ETAPA_1'
                    ? 'Aprobar y Emitir Hoja de Reserva (Pago 75 Bs)'
                    : modo === 'ETAPA_21'
                      ? 'Subsanación Conforme (Enviar a Caja 20 Bs)'
                      : 'Aprobar Carpeta para Resolución'}
            </button>
          </div>
        </div>
      )}

      {/* ── Barra inferior fija de navegación horizontal ── */}
      <div className="bg-white border border-[#E5DDD2] rounded-2xl px-4 py-3 flex items-center justify-between gap-4 shadow-xs">
        <button
          type="button"
          disabled={stepIdx === 0}
          onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E5DDD2] text-sm font-semibold text-[#1C1917] hover:bg-[#FAF8F5] disabled:opacity-40"
        >
          <ArrowLeft className="w-4 h-4" />
          Anterior
        </button>

        <div className="text-center">
          <p className="text-sm font-bold text-[#7F1D1D]">
            {isDictamenSlide
              ? 'Dictamen Final'
              : `Documento ${stepIdx + 1} de ${totalDocsSteps}`}
          </p>
          <p className="text-[11px] text-[#78716C]">
            {tramite.codigoTramite} · {tramite.denominacionEntidad}
          </p>
        </div>

        <button
          type="button"
          disabled={stepIdx >= dictamenIndex}
          onClick={() => setStepIdx((i) => Math.min(dictamenIndex, i + 1))}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7F1D1D] text-white text-sm font-semibold hover:bg-[#5C1212] disabled:opacity-40"
        >
          {stepIdx === totalDocsSteps - 1 ? 'Ir al Dictamen' : 'Siguiente'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
