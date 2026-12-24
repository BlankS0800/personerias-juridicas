'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/src/lib/api';
import { Usuario } from '@/src/types';
import { getHomeByRole } from '@/src/lib/roles';

interface AuthContextValue {
  user: Usuario | null;
  isLoading: boolean;
  login: (email: string, password: string, redirect?: boolean) => Promise<Usuario>;
  register: (data: { nombre: string; apellido: string; email: string; password: string; ci?: string; celular?: string }) => Promise<Usuario>;
  logout: () => void;
  switchDemoUser: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<Usuario | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('pj_auth_token');
    const savedUser = localStorage.getItem('pj_auth_user');
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser) as Usuario);
      } catch {
        localStorage.removeItem('pj_auth_token');
        localStorage.removeItem('pj_auth_user');
      }
      api
        .get<Usuario>('/auth/me')
        .then((res) => {
          setUser(res.data);
          localStorage.setItem('pj_auth_user', JSON.stringify(res.data));
        })
        .catch(() => {
          localStorage.removeItem('pj_auth_token');
          localStorage.removeItem('pj_auth_user');
          setUser(null);
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const persist = (token: string, usuario: Usuario) => {
    localStorage.setItem('pj_auth_token', token);
    localStorage.setItem('pj_auth_user', JSON.stringify(usuario));
    setUser(usuario);
  };

  const login = useCallback(
    async (email: string, password: string, redirect = true) => {
      const res = await api.post<{ token: string; usuario: Usuario }>('/auth/login', { email, password });
      persist(res.data.token, res.data.usuario);
      if (redirect) {
        router.push(getHomeByRole(res.data.usuario.rol));
      }
      return res.data.usuario;
    },
    [router],
  );

  const register = useCallback(
    async (data: { nombre: string; apellido: string; email: string; password: string; ci?: string; celular?: string }) => {
      const res = await api.post<{ token: string; usuario: Usuario }>('/auth/register', data);
      persist(res.data.token, res.data.usuario);
      router.push('/usuario');
      return res.data.usuario;
    },
    [router],
  );

  const logout = useCallback(() => {
    localStorage.removeItem('pj_auth_token');
    localStorage.removeItem('pj_auth_user');
    setUser(null);
    router.push('/login');
  }, [router]);

  const switchDemoUser = useCallback(
    async (email: string) => {
      const u = await login(email, 'Demo1234!', false);
      router.push(getHomeByRole(u.rol));
      router.refresh();
    },
    [login, router],
  );

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, switchDemoUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
