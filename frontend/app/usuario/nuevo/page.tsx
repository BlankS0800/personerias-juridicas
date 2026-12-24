'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import AppShell from '@/src/components/AppShell';
import LoadingSpinner from '@/src/components/LoadingSpinner';
import api from '@/src/lib/api';
import { RubroNombre, TipoTramite } from '@/src/types';

export default function NuevoTramitePage() {
  const router = useRouter();
  const [tipos, setTipos] = useState<TipoTramite[]>([]);
  const [rubros, setRubros] = useState<RubroNombre[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [tipoTramiteId, setTipoTramiteId] = useState<number | ''>('');
  const [rubroNombreId, setRubroNombreId] = useState<number | ''>('');
  const [denominacionEntidad, setDenominacionEntidad] = useState('');
  const [sigla, setSigla] = useState('');
  const [municipio, setMunicipio] = useState('La Paz');
  const [provincia, setProvincia] = useState('Murillo');
  const [esCambioNombre, setEsCambioNombre] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get<TipoTramite[]>('/catalogo/tipos-tramite'),
      api.get<RubroNombre[]>('/catalogo/rubros-nombre'),
    ])
      .then(([tRes, rRes]) => {
        setTipos(tRes.data);
        setRubros(rRes.data);
        if (tRes.data.length > 0) setTipoTramiteId(tRes.data[0].id);
        if (rRes.data.length > 0) setRubroNombreId(rRes.data[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const selectedTipo = tipos.find((t) => t.id === tipoTramiteId);
  const pasaPorEtapa1 = Boolean(selectedTipo?.requiereAprobacionNombre || esCambioNombre);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tipoTramiteId) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post<{ id: string }>('/tramites', {
        tipoTramiteId: Number(tipoTramiteId),
        rubroNombreId: pasaPorEtapa1 && rubroNombreId ? Number(rubroNombreId) : null,
        denominacionEntidad,
        sigla,
        municipio,
        provincia,
        esCambioNombre,
      });
      router.push(`/tramite/${res.data.id}`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? 'No se pudo iniciar el trámite.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <Link href="/usuario" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7F1D1D] mb-4 hover:underline">
        <ArrowLeft className="w-3.5 h-3.5" /> Volver a mis trámites
      </Link>

      <div className="max-w-3xl bg-white border border-[#E5DDD2] rounded-2xl overflow-hidden shadow-xs">
        <div className="bg-paceño text-white p-6 border-b-2 border-[#B45309]">
          <h1 className="font-official text-2xl font-bold">Iniciar Nuevo Trámite</h1>
          <p className="text-xs text-red-100 mt-1">
            Seleccione el tipo de trámite y complete los datos de su entidad.
          </p>
        </div>

        {loading ? (
          <LoadingSpinner text="Cargando tipos de trámite..." />
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-900">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="nt-tipo" className="block text-xs font-bold uppercase tracking-wide text-[#1C1917] mb-1.5">
                Tipo de trámite
              </label>
              <select
                id="nt-tipo"
                required
                value={tipoTramiteId}
                onChange={(e) => setTipoTramiteId(Number(e.target.value))}
                className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7F1D1D]"
              >
                {tipos.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nombre}
                  </option>
                ))}
              </select>
              {selectedTipo && (
                <p className="text-xs text-[#57534E] mt-1.5">{selectedTipo.descripcion}</p>
              )}
            </div>

            {selectedTipo?.categoria === 'MODIFICACION_ACTUALIZACION' && (
              <label className="flex items-start gap-2.5 rounded-xl bg-[#FAF8F5] border border-[#E5DDD2] p-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={esCambioNombre}
                  onChange={(e) => setEsCambioNombre(e.target.checked)}
                  className="mt-1 accent-[#7F1D1D]"
                />
                <span className="text-xs text-[#292524]">
                  <strong>¿Incluye cambio de nombre o denominación?</strong> El cambio de nombre requiere aprobación previa de denominación (75 Bs) y adjuntar fotocopia legalizada de la otorgación anterior.
                </span>
              </label>
            )}

            <div className="rounded-xl border p-3.5 flex items-start gap-2.5 text-xs"
              style={
                pasaPorEtapa1
                  ? { background: '#FFFBEB', borderColor: '#FDE68A', color: '#92400E' }
                  : { background: '#F0FDF4', borderColor: '#86EFAC', color: '#166534' }
              }
            >
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                {pasaPorEtapa1 ? (
                  <>
                    <strong>Requiere Aprobación de Nombre (75 Bs):</strong> Primero deberá adjuntar su solicitud y respaldo de actividad. Una vez emitido el Certificado de Aprobación de Nombre, podrá presentar la carpeta completa.
                  </>
                ) : (
                  <>
                    <strong>Presentación directa de carpeta:</strong> Este tipo de trámite no requiere reserva de nombre previa.
                    {selectedTipo?.esExentoArancel && ' Además está exento de pago de arancel.'}
                  </>
                )}
              </div>
            </div>

            {pasaPorEtapa1 && (
              <div>
                <label htmlFor="nt-rubro" className="block text-xs font-bold uppercase tracking-wide text-[#1C1917] mb-1.5">
                  Rubro de la entidad
                </label>
                <select
                  id="nt-rubro"
                  value={rubroNombreId}
                  onChange={(e) => setRubroNombreId(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7F1D1D]"
                >
                  {rubros.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.orden}. {r.nombre}
                    </option>
                  ))}
                </select>
                {rubros.find((r) => r.id === rubroNombreId) && (
                  <p className="text-xs text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3 py-2 mt-2">
                    <strong>Respaldo requerido:</strong> {rubros.find((r) => r.id === rubroNombreId)!.requisitoRespaldo}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label htmlFor="nt-nombre" className="block text-xs font-bold uppercase tracking-wide text-[#1C1917] mb-1.5">
                  Denominación de la entidad
                </label>
                <input
                  id="nt-nombre"
                  required
                  value={denominacionEntidad}
                  onChange={(e) => setDenominacionEntidad(e.target.value)}
                  placeholder="Ej. Asociación de Productores de Café de Caranavi"
                  className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7F1D1D]"
                />
              </div>
              <div>
                <label htmlFor="nt-sigla" className="block text-xs font-bold uppercase tracking-wide text-[#1C1917] mb-1.5">
                  Sigla (opcional)
                </label>
                <input
                  id="nt-sigla"
                  value={sigla}
                  onChange={(e) => setSigla(e.target.value)}
                  placeholder="APCC"
                  className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7F1D1D]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="nt-municipio" className="block text-xs font-bold uppercase tracking-wide text-[#1C1917] mb-1.5">
                  Municipio
                </label>
                <input
                  id="nt-municipio"
                  required
                  value={municipio}
                  onChange={(e) => setMunicipio(e.target.value)}
                  className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7F1D1D]"
                />
              </div>
              <div>
                <label htmlFor="nt-provincia" className="block text-xs font-bold uppercase tracking-wide text-[#1C1917] mb-1.5">
                  Provincia
                </label>
                <input
                  id="nt-provincia"
                  required
                  value={provincia}
                  onChange={(e) => setProvincia(e.target.value)}
                  className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7F1D1D]"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <Link href="/usuario" className="px-4 py-2.5 rounded-xl border border-[#E5DDD2] text-sm font-semibold text-[#57534E]">
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1212] text-white text-sm font-bold disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                {submitting ? 'Creando...' : 'Crear Expediente'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}
