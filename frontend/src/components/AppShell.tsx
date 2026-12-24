'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BookOpen, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';
import { ROLE_META, getHomeByRole } from '@/src/lib/roles';
import LoadingSpinner from './LoadingSpinner';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return <LoadingSpinner fullPage text="Cargando sesión..." />;
  }

  const meta = ROLE_META[user.rol];
  const homeHref = getHomeByRole(user.rol);

  const navLinks = [
    { href: homeHref, label: 'Mi Bandeja', icon: ShieldCheck },
    { href: '/catalogo', label: 'Catálogo de Requisitos', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      {/* Barra superior institucional paceña */}
      <header className="sticky top-0 z-30 bg-paceño text-white shadow-md border-b-[3px] border-[#B45309]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href={homeHref} className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center shrink-0 overflow-hidden">
              <Image
                src="/logo_dorado.png"
                alt="Gobierno Autónomo Departamental de La Paz"
                width={38}
                height={38}
                className="object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="font-official font-bold text-sm sm:text-base leading-tight truncate">
                Personerías Jurídicas
              </p>
              <p className="text-[11px] text-amber-200 tracking-wide truncate hidden sm:block">
                Gobierno Autónomo Departamental de La Paz
              </p>
            </div>
          </Link>

          <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-2">
            {navLinks.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + '/');
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
                    active
                      ? 'bg-white/15 text-white after:content-[""] after:absolute after:inset-x-2 after:bottom-0 after:border-b-2 after:border-amber-300'
                      : 'text-red-100 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="hidden md:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden lg:flex flex-col items-end leading-tight">
              <span className="text-xs font-bold text-white">
                {user.nombre} {user.apellido}
              </span>
              <span className="text-[10px] font-semibold text-amber-200 uppercase tracking-wider">
                {meta.shortLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={logout}
              className="p-2 rounded-lg text-red-100 hover:bg-white/15 hover:text-white transition"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-5 sm:py-6">
        {children}
      </main>
    </div>
  );
}
