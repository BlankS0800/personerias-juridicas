'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';

export default function RegistroPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    email: '',
    ci: '',
    celular: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? 'No se pudo crear la cuenta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-white border border-[#E5DDD2] rounded-2xl overflow-hidden shadow-md">
        <div className="bg-paceño px-6 py-5 text-white border-b-2 border-[#B45309] flex items-center gap-3">
          <Image src="/logo_dorado.png" alt="GADLP" width={42} height={42} className="object-contain" />
          <div>
            <h1 className="font-official text-xl font-bold">Registro de Solicitante</h1>
            <p className="text-xs text-red-100">Unidad Especial de Personerías Jurídicas — GADLP</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-900">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-nombre" className="block text-xs font-bold mb-1">Nombres</label>
              <input
                id="reg-nombre"
                required
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-3 py-2 text-sm focus:outline-none focus:border-[#7F1D1D]"
              />
            </div>
            <div>
              <label htmlFor="reg-apellido" className="block text-xs font-bold mb-1">Apellidos</label>
              <input
                id="reg-apellido"
                required
                value={form.apellido}
                onChange={(e) => setForm({ ...form, apellido: e.target.value })}
                className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-3 py-2 text-sm focus:outline-none focus:border-[#7F1D1D]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-bold mb-1">Correo electrónico</label>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-3 py-2 text-sm focus:outline-none focus:border-[#7F1D1D]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-ci" className="block text-xs font-bold mb-1">Cédula de Identidad</label>
              <input
                id="reg-ci"
                value={form.ci}
                onChange={(e) => setForm({ ...form, ci: e.target.value })}
                placeholder="Ej. 6784512 LP"
                className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-3 py-2 text-sm focus:outline-none focus:border-[#7F1D1D]"
              />
            </div>
            <div>
              <label htmlFor="reg-celular" className="block text-xs font-bold mb-1">Celular</label>
              <input
                id="reg-celular"
                value={form.celular}
                onChange={(e) => setForm({ ...form, celular: e.target.value })}
                placeholder="Ej. 71234567"
                className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-3 py-2 text-sm focus:outline-none focus:border-[#7F1D1D]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-bold mb-1">Contraseña</label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-3 py-2 text-sm focus:outline-none focus:border-[#7F1D1D]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1212] text-white font-bold text-sm py-3 disabled:opacity-60"
          >
            <UserPlus className="w-4 h-4" />
            {loading ? 'Registrando...' : 'Crear cuenta e ingresar'}
          </button>

          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-1.5 w-full text-xs font-semibold text-[#57534E] hover:text-[#7F1D1D] pt-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al inicio de sesión
          </Link>
        </form>
      </div>
    </div>
  );
}
