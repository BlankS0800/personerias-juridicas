'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronDown, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';
import { ROLE_META, getHomeByRole } from '@/src/lib/roles';
import { Usuario } from '@/src/types';
import api from '@/src/lib/api';

export default function LoginPage() {
  const { login, user, isLoading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showAccounts, setShowAccounts] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoUsers, setDemoUsers] = useState<Usuario[]>([]);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(getHomeByRole(user.rol));
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    api
      .get<Usuario[]>('/auth/demo-users')
      .then((res) => setDemoUsers(res.data))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password, true);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? 'Credenciales inválidas. Verifique su correo y contraseña.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectAccount = (u: Usuario) => {
    setEmail(u.email);
    setPassword('Demo1234!');
    setShowAccounts(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5]">
        <div className="w-8 h-8 rounded-full border-2 border-[#E5DDD2] border-t-[#7F1D1D] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF8F5] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="bg-white border border-[#E5DDD2] rounded-2xl overflow-hidden shadow-lg">
          {/* Cabecera institucional limpia */}
          <div className="bg-paceño px-8 py-7 text-center text-white border-b-[3px] border-[#B45309]">
            <div className="w-24 h-24 mx-auto mb-3 flex items-center justify-center">
              <Image
                src="/logo_dorado.png"
                alt="Gobierno Autónomo Departamental de La Paz"
                width={96}
                height={96}
                className="object-contain drop-shadow"
              />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-200">
              Gobierno Autónomo Departamental de La Paz
            </p>
            <h1 className="font-official text-xl font-bold mt-1">
              Personerías Jurídicas
            </h1>
          </div>

          {/* Formulario */}
          <div className="px-8 py-7">
            {error && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-900">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-bold text-[#1C1917] mb-1.5 uppercase tracking-wide"
                >
                  Correo electrónico
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#7F1D1D] focus:bg-white transition"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold text-[#1C1917] mb-1.5 uppercase tracking-wide"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#D6CCC0] bg-[#FAF8F5] px-4 py-2.5 pr-11 text-sm text-[#1C1917] focus:outline-none focus:border-[#7F1D1D] focus:bg-white transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute inset-y-0 right-0 px-3 text-[#78716C] hover:text-[#1C1917]"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#7F1D1D] hover:bg-[#5C1212] text-white font-bold text-sm py-3 transition disabled:opacity-60 mt-2"
              >
                {submitting ? 'Verificando...' : 'Ingresar'}
              </button>
            </form>

            <p className="text-center text-xs text-[#57534E] mt-5">
              ¿No tiene cuenta?{' '}
              <Link href="/registro" className="font-bold text-[#7F1D1D] hover:underline">
                Regístrese aquí
              </Link>
            </p>
          </div>
        </div>

        {/* Acordeón discreto colapsado para pruebas */}
        {demoUsers.length > 0 && (
          <div className="mt-4 bg-white border border-[#E5DDD2] rounded-xl overflow-hidden shadow-xs">
            <button
              type="button"
              onClick={() => setShowAccounts((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-[#57534E] hover:bg-[#FAF8F5] transition"
            >
              <span>Cuentas de acceso rápido</span>
              <ChevronDown
                className={`w-4 h-4 text-[#78716C] transition-transform ${showAccounts ? 'rotate-180' : ''}`}
              />
            </button>

            {showAccounts && (
              <div className="border-t border-[#F5F0E8] divide-y divide-[#F5F0E8]">
                {demoUsers.map((du) => {
                  const meta = ROLE_META[du.rol];
                  return (
                    <button
                      key={du.id}
                      type="button"
                      onClick={() => selectAccount(du)}
                      className="w-full px-4 py-2.5 text-left flex items-center justify-between gap-2 hover:bg-[#FAF8F5] transition"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#1C1917] truncate">
                          {du.nombre} {du.apellido}
                        </p>
                        <p className="text-[11px] text-[#78716C] truncate">{du.email}</p>
                      </div>
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
                        style={{ background: meta.bg, color: meta.color }}
                      >
                        {meta.shortLabel}
                      </span>
                    </button>
                  );
                })}
                <div className="px-4 py-2 bg-[#FFFBEB] text-[11px] text-[#92400E]">
                  Contraseña: <code className="font-mono font-bold">Demo1234!</code>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
