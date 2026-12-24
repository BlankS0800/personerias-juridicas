'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, FilePlus2, FolderOpen } from 'lucide-react';
import AppShell from '@/src/components/AppShell';
import EstadoBadge from '@/src/components/EstadoBadge';
import LoadingSpinner from '@/src/components/LoadingSpinner';
import api from '@/src/lib/api';
import { ResumenKpis, Tramite } from '@/src/types';
import { formatDate } from '@/src/lib/roles';

export default function UsuarioDashboardPage() {
  const [tramites, setTramites] = useState<Tramite[]>([]);
  const [kpis, setKpis] = useState<ResumenKpis | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [tRes, kRes] = await Promise.all([
        api.get<Tramite[]>('/tramites'),
        api.get<ResumenKpis>('/tramites/resumen-kpis'),
      ]);
      setTramites(tRes.data);
      setKpis(kRes.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <AppShell>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">Portal del Usuario</p>
          <h1 className="font-official text-2xl sm:text-3xl font-bold text-[#1C1917] mt-0.5">
            Mis Trámites de Personería Jurídica
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            Gestione sus expedientes desde la aprobación de nombre hasta la protocolización.
          </p>
        </div>

        <Link
          href="/usuario/nuevo"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1212] text-white text-sm font-bold shadow-xs transition"
        >
          <FilePlus2 className="w-4 h-4" />
          Iniciar Nuevo Trámite
        </Link>
      </div>

      {kpis && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-white border border-[#E5DDD2] rounded-2xl p-4">
            <p className="text-xs font-semibold text-[#78716C]">Total Expedientes</p>
            <p className="text-2xl font-extrabold text-[#1C1917] mt-1">{kpis.total}</p>
          </div>
          <div className="bg-white border border-[#E5DDD2] rounded-2xl p-4">
            <p className="text-xs font-semibold text-[#B45309]">Requieren mi acción</p>
            <p className="text-2xl font-extrabold text-[#B45309] mt-1">{kpis.pendientesRol}</p>
          </div>
          <div className="bg-white border border-[#E5DDD2] rounded-2xl p-4">
            <p className="text-xs font-semibold text-[#7F1D1D]">En subsanación</p>
            <p className="text-2xl font-extrabold text-[#7F1D1D] mt-1">{kpis.etapa21}</p>
          </div>
          <div className="bg-white border border-[#E5DDD2] rounded-2xl p-4">
            <p className="text-xs font-semibold text-emerald-700">Protocolizados</p>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">{kpis.protocolizados}</p>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingSpinner text="Cargando sus trámites..." />
      ) : tramites.length === 0 ? (
        <div className="bg-white border border-[#E5DDD2] rounded-2xl p-12 text-center">
          <FolderOpen className="w-12 h-12 text-[#D6CCC0] mx-auto mb-3" />
          <p className="font-bold text-[#1C1917]">Aún no tiene trámites registrados.</p>
          <p className="text-sm text-[#78716C] mt-1 mb-5">
            Inicie su solicitud de aprobación de nombre o presente su carpeta de personería jurídica.
          </p>
          <Link
            href="/usuario/nuevo"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7F1D1D] text-white text-sm font-bold"
          >
            <FilePlus2 className="w-4 h-4" />
            Crear primer trámite
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {tramites.map((t) => (
            <Link
              key={t.id}
              href={`/tramite/${t.id}`}
              className="group bg-white border border-[#E5DDD2] hover:border-[#7F1D1D] rounded-2xl p-5 shadow-xs transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F5F0E8] text-[#7F1D1D]">
                    {t.codigoTramite}
                  </span>
                  <EstadoBadge estado={t.estado} />
                </div>
                <h2 className="font-official text-lg font-bold text-[#1C1917] group-hover:text-[#7F1D1D] transition truncate">
                  {t.denominacionEntidad}
                </h2>
                <p className="text-xs text-[#57534E] mt-1 truncate">
                  {t.tipoTramite?.nombre} · {t.municipio}, {t.provincia}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right hidden md:block">
                  <p className="text-[11px] text-[#78716C] flex items-center justify-end gap-1">
                    <Clock className="w-3 h-3" /> Inicio: {formatDate(t.fechaInicio)}
                  </p>
                  {t.hojaRutaInterna && (
                    <p className="text-[11px] font-mono text-[#57534E] mt-0.5">{t.hojaRutaInterna}</p>
                  )}
                </div>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FEF2F2] text-[#7F1D1D] text-xs font-bold group-hover:bg-[#7F1D1D] group-hover:text-white transition">
                  Ver trámite
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}
