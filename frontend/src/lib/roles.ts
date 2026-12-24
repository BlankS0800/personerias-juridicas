import { RolUsuario } from '@/src/types';

export const ROLE_META: Record<RolUsuario, { label: string; shortLabel: string; route: string; color: string; bg: string; desc: string }> = {
  USUARIO: {
    label: 'Usuario / Solicitante',
    shortLabel: 'Usuario',
    route: '/usuario',
    color: '#7F1D1D',
    bg: '#FEF2F2',
    desc: 'Presenta documentos, registra boletas de Caja, subsana observaciones y verifica conformidad.',
  },
  SECRETARIA: {
    label: 'Secretaría',
    shortLabel: 'Secretaría',
    route: '/secretaria',
    color: '#92400E',
    bg: '#FFFBEB',
    desc: 'Genera Hoja de Ruta Interna, devuelve expedientes subsanados y gestiona firmas con Notaría.',
  },
  JEFA_UNIDAD: {
    label: 'Jefa de Unidad',
    shortLabel: 'Jefa de Unidad',
    route: '/jefa-unidad',
    color: '#5C1212',
    bg: '#F5EBEB',
    desc: 'Sella y deriva solicitudes de nombre y sortea carpetas entre técnicos.',
  },
  ENCARGADO_APROBACION: {
    label: 'Encargado de Aprobación de Nombre',
    shortLabel: 'Enc. Aprobación',
    route: '/aprobacion',
    color: '#1E40AF',
    bg: '#EFF6FF',
    desc: 'Revisa solicitudes de nombre, genera Hoja de Reserva y emite Certificado de Aprobación (75 Bs).',
  },
  TECNICO: {
    label: 'Técnico Jurídico',
    shortLabel: 'Técnico',
    route: '/tecnico',
    color: '#166534',
    bg: '#F0FDF4',
    desc: 'Revisión técnica de carpetas, subsanaciones, Informe Técnico, Resolución y enmiendas.',
  },
  NOTIFICADORA: {
    label: 'Notificadora',
    shortLabel: 'Notificadora',
    route: '/notificadora',
    color: '#6B21A8',
    bg: '#FAF5FF',
    desc: 'Notifica la resolución firmada, verifica conformidad y deriva a protocolización final.',
  },
};

export function getHomeByRole(rol: RolUsuario): string {
  return ROLE_META[rol]?.route ?? '/usuario';
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('es-BO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('es-BO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getDaysRemaining(dateStr?: string | null): number | null {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
}
