'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Dices, Stamp, Users } from 'lucide-react';
import AppShell from '@/src/components/AppShell';
import EstadoBadge from '@/src/components/EstadoBadge';
import LoadingSpinner from '@/src/components/LoadingSpinner';
import api from '@/src/lib/api';
import { TecnicoCarga, Tramite } from '@/src/types';

export default function JefaUnidadPage() {
  const [tab, setTab] = useState<'sorteo' | 'e1'>('sorteo');
  const [tramites, setTramites] = useState<Tramite[]>([]);
  const [tecnicos, setTecnicos] = useState<TecnicoCarga[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [sortingId, setSortingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [tRes, tecRes] = await Promise.all([
        api.get<Tramite[]>('/tramites?vista=todos'),
        api.get<TecnicoCarga[]>('/catalogo/tecnicos'),
      ]);
      setTramites(tRes.data);
      setTecnicos(tecRes.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const e1List = tramites.filter((t) => t.estado === 'E1_DERIVACION_JEFA');
  const sorteoList = tramites.filter((t) => t.estado === 'E2_SORTEO_JEFA');

  const handleSellar = async (t: Tramite) => {
    await api.patch(`/tramites/${t.id}/e1/sellar-derivar`);
    setMsg(`Trámite ${t.codigoTramite} sellado y derivado al Encargado de Aprobación de Nombre.`);
    await load();
  };

  const handleSortear = async (t: Tramite, tecnicoId?: string) => {
    setSortingId(t.id);
    setMsg('');
    try {
      await new Promise((r) => setTimeout(r, tecnicoId ? 150 : 750));
      const res = await api.patch<Tramite>(`/tramites/${t.id}/e2/sortear-tecnico`, tecnicoId ? { tecnicoId } : {});
      setMsg(
        `Carpeta ${t.codigoTramite} asignada mediante sorteo a ${res.data.tecnico?.nombre} ${res.data.tecnico?.apellido}.`,
      );
      await load();
    } finally {
      setSortingId(null);
    }
  };

  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">Despacho de Jefatura</p>
        <h1 className="font-official text-2xl sm:text-3xl font-bold text-[#1C1917] mt-0.5">
          Jefa de Unidad — Sellado y Sorteo de Carpetas
        </h1>
        <p className="text-sm text-[#57534E] mt-1">
          Sella y deriva solicitudes de nombre y realiza el sorteo equitativo de carpetas entre los técnicos.
        </p>
      </div>

      {msg && (
        <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {msg}
        </div>
      )}

      {/* Carga actual de técnicos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {tecnicos.map((tec) => (
          <div key={tec.id} className="bg-white border border-[#E5DDD2] rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#B45309] inline-flex items-center gap-1">
                <Users className="w-3 h-3" /> Técnico
              </p>
              <p className="text-sm font-bold text-[#1C1917] truncate">
                {tec.nombre} {tec.apellido}
              </p>
              <p className="text-[11px] text-[#78716C]">Total histórico: {tec.totalAsignados}</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex flex-col items-center justify-center shrink-0">
              <span className="text-base font-extrabold text-[#7F1D1D] leading-none">{tec.cargaActiva}</span>
              <span className="text-[9px] font-bold text-[#7F1D1D] uppercase">act.</span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        <button
          type="button"
          onClick={() => setTab('sorteo')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border ${
            tab === 'sorteo' ? 'bg-[#7F1D1D] text-white border-[#7F1D1D]' : 'bg-white text-[#44403C] border-[#E5DDD2]'
          }`}
        >
          <Dices className="w-4 h-4" /> Sorteo entre Técnicos ({sorteoList.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('e1')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border ${
            tab === 'e1' ? 'bg-[#7F1D1D] text-white border-[#7F1D1D]' : 'bg-white text-[#44403C] border-[#E5DDD2]'
          }`}
        >
          <Stamp className="w-4 h-4" /> Sellar y Derivar ({e1List.length})
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Cargando expedientes..." />
      ) : tab === 'sorteo' ? (
        <div className="space-y-3">
          {sorteoList.length === 0 ? (
            <div className="bg-white border border-[#E5DDD2] rounded-2xl p-10 text-center text-sm text-[#78716C]">
              No hay carpetas pendientes de sorteo.
            </div>
          ) : (
            sorteoList.map((t) => (
              <div key={t.id} className="bg-white border border-[#E5DDD2] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F5F0E8] text-[#7F1D1D]">
                      {t.codigoTramite}
                    </span>
                    <EstadoBadge estado={t.estado} />
                  </div>
                  <h2 className="font-official text-lg font-bold text-[#1C1917]">{t.denominacionEntidad}</h2>
                  <p className="text-xs text-[#57534E]">{t.tipoTramite?.nombre}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/tramite/${t.id}`} className="px-3.5 py-2 rounded-xl border border-[#E5DDD2] text-xs font-semibold text-[#44403C]">
                    Ver expediente
                  </Link>
                  <button
                    type="button"
                    disabled={sortingId === t.id}
                    onClick={() => handleSortear(t)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1212] text-white text-xs font-bold disabled:opacity-60"
                  >
                    <Dices className={`w-4 h-4 ${sortingId === t.id ? 'animate-spin' : ''}`} />
                    {sortingId === t.id ? 'Sorteando...' : 'Sortear Técnico (Balanceado)'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {e1List.length === 0 ? (
            <div className="bg-white border border-[#E5DDD2] rounded-2xl p-10 text-center text-sm text-[#78716C]">
              No hay solicitudes de nombre pendientes de sellado y derivación.
            </div>
          ) : (
            e1List.map((t) => (
              <div key={t.id} className="bg-white border border-[#E5DDD2] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F5F0E8] text-[#7F1D1D]">
                      {t.codigoTramite}
                    </span>
                    <span className="font-mono text-xs text-[#B45309]">{t.hojaRutaInterna}</span>
                    <EstadoBadge estado={t.estado} />
                  </div>
                  <h2 className="font-official text-lg font-bold text-[#1C1917]">{t.denominacionEntidad}</h2>
                  <p className="text-xs text-[#57534E]">{t.rubroNombre?.nombre}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSellar(t)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-bold"
                >
                  <Stamp className="w-4 h-4" />
                  Sellar y Derivar a Encargado
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </AppShell>
  );
}
