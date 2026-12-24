'use client';

import { useEffect, useState } from 'react';
import { BookOpen, CheckSquare, Scale } from 'lucide-react';
import AppShell from '@/src/components/AppShell';
import LoadingSpinner from '@/src/components/LoadingSpinner';
import api from '@/src/lib/api';
import { RubroNombre, TipoTramite } from '@/src/types';

export default function CatalogoPage() {
  const [tab, setTab] = useState<'tipos' | 'rubros'>('tipos');
  const [rubros, setRubros] = useState<RubroNombre[]>([]);
  const [tipos, setTipos] = useState<TipoTramite[]>([]);
  const [selectedTipoId, setSelectedTipoId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<RubroNombre[]>('/catalogo/rubros-nombre'),
      api.get<TipoTramite[]>('/catalogo/tipos-tramite'),
    ])
      .then(([rRes, tRes]) => {
        setRubros(rRes.data);
        setTipos(tRes.data);
        if (tRes.data.length > 0) setSelectedTipoId(tRes.data[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const selectedTipo = tipos.find((t) => t.id === selectedTipoId);

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#B45309] inline-flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5" /> Guía de Trámites
          </p>
          <h1 className="font-official text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">
            Catálogo de Requisitos
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            Consulte los requisitos vigentes para cada tipo de entidad y solicitud de aprobación de nombre.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-white border border-[#E5DDD2] p-1">
          <button
            type="button"
            onClick={() => setTab('tipos')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              tab === 'tipos' ? 'bg-[#7F1D1D] text-white' : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            Trámites de Carpeta ({tipos.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('rubros')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              tab === 'rubros' ? 'bg-[#7F1D1D] text-white' : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            Aprobación de Nombre ({rubros.length})
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Cargando catálogo legal..." />
      ) : tab === 'rubros' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rubros.map((r) => (
            <div key={r.id} className="bg-white border border-[#E5DDD2] rounded-2xl p-5 shadow-xs">
              <h2 className="font-official text-base font-bold text-[#1C1917] mb-1.5">{r.nombre}</h2>
              <p className="text-xs text-[#57534E] mb-3">{r.descripcion}</p>
              <div className="rounded-xl bg-[#FAF8F5] border border-[#E5DDD2] p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#B45309] mb-1">
                  Respaldo requerido
                </p>
                <p className="text-xs text-[#292524] leading-relaxed">{r.requisitoRespaldo}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-2.5">
            {tipos.map((t) => {
              const active = t.id === selectedTipoId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTipoId(t.id)}
                  className={`w-full text-left rounded-xl p-4 border transition ${
                    active
                      ? 'bg-[#FEF2F2] border-[#7F1D1D] shadow-xs'
                      : 'bg-white border-[#E5DDD2] hover:border-[#B45309]'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F5F0E8] text-[#7F1D1D]">
                      {t.categoria === 'OTORGACION' ? 'Otorgación' : 'Modificación / Actualización'}
                    </span>
                    {t.esExentoArancel && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        Exento de arancel
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-[#1C1917] leading-snug">{t.nombre}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8">
            {selectedTipo && (
              <div className="bg-white border border-[#E5DDD2] rounded-2xl overflow-hidden shadow-xs">
                <div className="bg-paceño text-white p-5 border-b-2 border-[#B45309]">
                  <p className="text-[11px] font-semibold text-amber-200">
                    Sustento legal: {selectedTipo.baseLegal}
                  </p>
                  <h2 className="font-official text-xl font-bold mt-1">{selectedTipo.nombre}</h2>
                  <p className="text-xs text-red-100 mt-1">{selectedTipo.descripcion}</p>
                </div>

                <div className="divide-y divide-[#F5F0E8]">
                  {selectedTipo.requisitos.map((req) => (
                    <div key={req.id} className="p-4 hover:bg-[#FAF8F5]/70">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span className="w-7 h-7 rounded-lg bg-[#FEF2F2] text-[#7F1D1D] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                            {req.orden}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-[#1C1917]">{req.nombre}</p>
                            <p className="text-xs text-[#57534E] mt-0.5 leading-relaxed">{req.descripcion}</p>
                            <div className="flex flex-wrap items-center gap-2 mt-2">
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F5F0E8] text-[#57534E]">
                                Formatos: {req.formatosPermitidos.join(', ')}
                              </span>
                              {!req.esObligatorio && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200">
                                  Opcional / Condicional
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <BookOpen className="w-4 h-4 text-[#D6CCC0] shrink-0" />
                      </div>

                      {req.checklistItems && req.checklistItems.length > 0 && (
                        <div className="mt-3 ml-10 rounded-xl bg-[#FAF8F5] border border-[#E5DDD2] p-3">
                          <p className="text-[11px] font-bold text-[#7F1D1D] flex items-center gap-1.5 mb-2">
                            <CheckSquare className="w-3.5 h-3.5 text-[#B45309]" />
                            Checklist mínimo obligatorio ({req.checklistItems.length} incisos)
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-[#44403C]">
                            {req.checklistItems.map((it) => (
                              <p key={it}>• {it}</p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
