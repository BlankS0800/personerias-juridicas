import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Merriweather } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/src/contexts/AuthContext';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700', '800'],
});

const merriweather = Merriweather({
  subsets: ['latin'],
  variable: '--font-serif',
  weight: ['400', '700'],
});

export const metadata: Metadata = {
  title: 'Unidad Especial de Personerías Jurídicas — GADLP',
  description:
    'Sistema de gestión de trámites de la Unidad Especial de Personerías Jurídicas — Gobierno Autónomo Departamental de La Paz.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${plusJakarta.variable} ${merriweather.variable} h-full`}>
      <body className="min-h-full antialiased bg-[#FAF8F5] text-[#1C1917]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
