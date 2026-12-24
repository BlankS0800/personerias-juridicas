'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import AppShell from '@/src/components/AppShell';
import EtapaStepper from '@/src/components/EtapaStepper';
import RevisorHorizontal from '@/src/components/RevisorHorizontal';
import LoadingSpinner from '@/src/components/LoadingSpinner';
import api from '@/src/lib/api';
import { Tramite } from '@/src/types';
import { useAuth } from '@/src/contexts/AuthContext';
import { getHomeByRole } from '@/src/lib/roles';

export default function RevisarTramitePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [tramite, setTramite] = useState<Tramite | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTramite = useCallback(async () => {
    try {
      const res = await api.get<Tramite>(`/tramites/${id}`);
      setTramite(res.data);
    } catch {
      setError('No se pudo cargar el expediente para revisión.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTramite();
  }, [fetchTramite]);

  if (loading) {
    return (
      <AppShell>
        <LoadingSpinner fullPage text="Cargando expediente..." />
      </AppShell>
    );
  }

  if (!tramite || error) {
    return (
      <AppShell>
        <div className="bg-white border border-[#E5DDD2] rounded-2xl p-8 text-center">
          <p className="text-sm text-red-800">{error || 'Trámite no encontrado.'}</p>
          <Link href={user ? getHomeByRole(user.rol) : '/login'} className="text-sm font-bold text-[#7F1D1D] mt-3 inline-block">
            Volver
          </Link>
        </div>
      </AppShell>
    );
  }

  const modo: 'ETAPA_1' | 'ETAPA_2' | 'ETAPA_21' =
    tramite.estado === 'E1_REVISION_ENCARGADO'
      ? 'ETAPA_1'
      : tramite.estado === 'E21_VERIFICACION_TECNICO'
        ? 'ETAPA_21'
        : 'ETAPA_2';

  const etapaFiltro = modo === 'ETAPA_1' ? 'ETAPA_1' : 'ETAPA_2';

  const handleFinalizar = async (payload: {
    hayObservados: boolean;
    observacionGeneral?: string;
    conformeSubsanacion?: boolean;
  }) => {
    if (modo === 'ETAPA_1') {
      await api.patch(`/tramites/${tramite.id}/e1/dictamen-encargado`, {
        decision: payload.hayObservados ? 'OBSERVAR' : 'RESERVAR',
        observacion: payload.observacionGeneral,
      });
      router.push('/aprobacion');
    } else if (modo === 'ETAPA_21') {
      await api.patch(`/tramites/${tramite.id}/e21/verificar-subsanacion`, {
        conforme: !payload.hayObservados,
        observacion: payload.observacionGeneral,
      });
      router.push('/tecnico');
    } else {
      await api.patch(`/tramites/${tramite.id}/e2/dictamen-tecnico`, {
        observacionGeneral: payload.observacionGeneral,
      });
      router.push('/tecnico');
    }
  };

  return (
    <AppShell>
      <div className="mb-3 flex items-center justify-between gap-3 flex-wrap">
        <Link
          href={user ? getHomeByRole(user.rol) : '/tecnico'}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7F1D1D] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Volver a mi bandeja
        </Link>
        <p className="text-xs font-semibold text-[#57534E]">
          {tramite.tipoTramite?.nombre}
        </p>
      </div>

      <div className="mb-4">
        <EtapaStepper tramite={tramite} />
      </div>

      <RevisorHorizontal
        tramite={tramite}
        etapaFiltro={etapaFiltro}
        modo={modo}
        onRefresh={fetchTramite}
        onFinalizar={handleFinalizar}
      />
    </AppShell>
  );
}
