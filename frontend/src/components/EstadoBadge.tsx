'use client';

import { EstadoTramite } from '@/src/types';

const ESTADO_CONFIG: Record<EstadoTramite, { label: string; bg: string; color: string; border: string }> = {
  E1_BORRADOR: { label: 'Borrador de nombre', bg: '#F5F5F4', color: '#57534E', border: '#D6D3D1' },
  E1_RECEPCION_SECRETARIA: { label: 'En Secretaría', bg: '#FFFBEB', color: '#92400E', border: '#FCD34D' },
  E1_DERIVACION_JEFA: { label: 'Por sellar (Jefatura)', bg: '#FEF2F2', color: '#7F1D1D', border: '#FECACA' },
  E1_REVISION_ENCARGADO: { label: 'Revisión de nombre', bg: '#EFF6FF', color: '#1E40AF', border: '#BFDBFE' },
  E1_OBSERVADO_NOMBRE: { label: 'Nombre observado', bg: '#FFF7ED', color: '#9A3412', border: '#FDBA74' },
  E1_PAGO_CAJA_75: { label: 'Pago Caja 75 Bs', bg: '#FFFBEB', color: '#B45309', border: '#F59E0B' },
  E1_VERIFICACION_PAGO_75: { label: 'Emitir Certificado', bg: '#EFF6FF', color: '#1D4ED8', border: '#93C5FD' },

  E2_CARGA_CARPETA: { label: 'Carga de carpeta', bg: '#F5F5F4', color: '#44403C', border: '#D6D3D1' },
  E2_PREVALIDACION_AUTOMATICA: { label: 'Validación automática', bg: '#ECFEFF', color: '#0E7490', border: '#67E8F9' },
  E2_OBS_AUTOMATICAS: { label: 'Alertas preventivas', bg: '#FFFBEB', color: '#92400E', border: '#F59E0B' },
  E2_SORTEO_JEFA: { label: 'Pendiente de sorteo', bg: '#FEF2F2', color: '#7F1D1D', border: '#FCA5A5' },
  E2_REVISION_TECNICA: { label: 'En revisión técnica', bg: '#F0FDF4', color: '#166534', border: '#86EFAC' },

  E21_NOTA_SUBSANACION: { label: 'En subsanación', bg: '#FFF7ED', color: '#C2410C', border: '#FDBA74' },
  E21_VERIFICACION_TECNICO: { label: 'Verificación de subsanación', bg: '#ECFDF5', color: '#065F46', border: '#6EE7B7' },
  E21_PAGO_CAJA_20: { label: 'Pago Caja 20 Bs', bg: '#FFFBEB', color: '#B45309', border: '#F59E0B' },
  E21_RECEPCION_SECRETARIA: { label: 'Recepción de subsanación', bg: '#FEF3C7', color: '#92400E', border: '#FCD34D' },

  E22_ELABORACION_RESOLUCION: { label: 'Elaboración de Resolución', bg: '#F0FDF4', color: '#14532D', border: '#86EFAC' },
  E22_GESTION_FIRMA_SECRETARIA: { label: 'Gestión de firma', bg: '#FFFBEB', color: '#92400E', border: '#FCD34D' },
  E22_FIRMA_GOBERNADOR: { label: 'Firma del Gobernador', bg: '#FEF2F2', color: '#7F1D1D', border: '#FCA5A5' },
  E22_NOTIFICACION_USUARIO: { label: 'Por notificar', bg: '#FAF5FF', color: '#6B21A8', border: '#D8B4FE' },
  E22_VERIFICACION_CONFORMIDAD: { label: 'Verificación de conformidad', bg: '#F3E8FF', color: '#581C87', border: '#C084FC' },
  E22_ENMIENDA_TECNICO: { label: 'En enmienda técnica', bg: '#FFF7ED', color: '#9A3412', border: '#FB923C' },
  E22_PAGO_PROTOCOLIZACION: { label: 'Pago de protocolización', bg: '#FFFBEB', color: '#B45309', border: '#F59E0B' },
  E22_PROTOCOLIZADO: { label: 'Protocolizado', bg: '#DCFCE7', color: '#14532D', border: '#4ADE80' },
};

export default function EstadoBadge({ estado }: { estado: EstadoTramite }) {
  const cfg = ESTADO_CONFIG[estado] ?? {
    label: estado,
    bg: '#F5F5F4',
    color: '#44403C',
    border: '#D6D3D1',
  };
  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap border"
      style={{ background: cfg.bg, color: cfg.color, borderColor: cfg.border }}
    >
      {cfg.label}
    </span>
  );
}
