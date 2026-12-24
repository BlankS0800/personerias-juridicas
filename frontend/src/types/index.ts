export type RolUsuario =
  | 'USUARIO'
  | 'SECRETARIA'
  | 'JEFA_UNIDAD'
  | 'ENCARGADO_APROBACION'
  | 'TECNICO'
  | 'NOTIFICADORA';

export type EstadoTramite =
  | 'E1_BORRADOR'
  | 'E1_RECEPCION_SECRETARIA'
  | 'E1_DERIVACION_JEFA'
  | 'E1_REVISION_ENCARGADO'
  | 'E1_OBSERVADO_NOMBRE'
  | 'E1_PAGO_CAJA_75'
  | 'E1_VERIFICACION_PAGO_75'
  | 'E2_CARGA_CARPETA'
  | 'E2_PREVALIDACION_AUTOMATICA'
  | 'E2_OBS_AUTOMATICAS'
  | 'E2_SORTEO_JEFA'
  | 'E2_REVISION_TECNICA'
  | 'E21_NOTA_SUBSANACION'
  | 'E21_VERIFICACION_TECNICO'
  | 'E21_PAGO_CAJA_20'
  | 'E21_RECEPCION_SECRETARIA'
  | 'E22_ELABORACION_RESOLUCION'
  | 'E22_GESTION_FIRMA_SECRETARIA'
  | 'E22_FIRMA_GOBERNADOR'
  | 'E22_NOTIFICACION_USUARIO'
  | 'E22_VERIFICACION_CONFORMIDAD'
  | 'E22_ENMIENDA_TECNICO'
  | 'E22_PAGO_PROTOCOLIZACION'
  | 'E22_PROTOCOLIZADO';

export type EstadoDocumento =
  | 'PENDIENTE'
  | 'PREVALIDO'
  | 'VALIDO'
  | 'OBSERVADO'
  | 'SUBSANADO'
  | 'JUSTIFICADO';

export type EtapaRequisito = 'ETAPA_1' | 'ETAPA_2' | 'ETAPA_21';

export type TipoPago =
  | 'APROBACION_NOMBRE_75'
  | 'OTORGACION_CARPETA_165'
  | 'SUBSANACION_20'
  | 'PROTOCOLIZACION';

export interface Usuario {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  ci?: string | null;
  celular?: string | null;
  rol: RolUsuario;
  activo: boolean;
}

export interface RubroNombre {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  requisitoRespaldo: string;
  baseLegal: string;
  orden: number;
}

export interface Requisito {
  id: number;
  tipoTramiteId: number;
  etapa: EtapaRequisito;
  orden: number;
  nombre: string;
  descripcion: string;
  baseLegal: string;
  esObligatorio: boolean;
  formatosPermitidos: string[];
  maxTamanioMb: number;
  checklistItems?: string[] | null;
}

export interface TipoTramite {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  categoria: 'OTORGACION' | 'MODIFICACION_ACTUALIZACION';
  ambito: 'ENTIDAD_CIVIL' | 'ORGANIZACION_SOCIAL';
  baseLegal: string;
  requiereAprobacionNombre: boolean;
  esExentoArancel: boolean;
  orden: number;
  requisitos: Requisito[];
}

export interface DocumentoTramite {
  id: string;
  tramiteId: string;
  requisitoId: number | null;
  requisito?: Requisito | null;
  etapa: EtapaRequisito;
  tituloDocumento: string;
  nombreArchivoOriginal: string;
  mimeType: string;
  tamanioBytes: number;
  estado: EstadoDocumento;
  observacionRevisor: string | null;
  justificacionSolicitante: string | null;
  checklistVerificado: Record<string, boolean> | null;
  revisadoPorId: string | null;
  createdAt: string;
}

export interface ObservacionTramite {
  id: string;
  tramiteId: string;
  documentoId: string | null;
  requisitoId: number | null;
  origen: 'SISTEMA' | 'ENCARGADO' | 'TECNICO';
  familia: string;
  descripcion: string;
  baseLegal: string | null;
  justificacionSolicitante: string | null;
  resuelta: boolean;
  createdAt: string;
}

export interface PagoCaja {
  id: string;
  tramiteId: string;
  tipoPago: TipoPago;
  montoBs: number;
  numeroBoleta: string;
  fechaPago: string;
  verificado: boolean;
}

export interface EventoTramite {
  id: string;
  tramiteId: string;
  etapa: string;
  tipoEvento: string;
  descripcion: string;
  actorId: string | null;
  actorRol: string | null;
  createdAt: string;
}

export interface Tramite {
  id: string;
  codigoTramite: string;
  hojaRutaInterna: string | null;
  codigoHojaReserva: string | null;
  codigoCertificadoNombre: string | null;
  numeroResolucion: string | null;
  denominacionEntidad: string;
  sigla: string | null;
  municipio: string;
  provincia: string;
  esCambioNombre: boolean;
  tipoTramiteId: number;
  tipoTramite: TipoTramite;
  rubroNombreId: number | null;
  rubroNombre: RubroNombre | null;
  solicitanteId: string;
  solicitante: Usuario;
  encargadoAprobacion?: Usuario | null;
  tecnico?: Usuario | null;
  notificadora?: Usuario | null;
  estado: EstadoTramite;
  etapaActual: string;
  notaSubsanacion: string | null;
  observacionGeneral: string | null;
  informeTecnicoNumero: string | null;
  informeTecnicoResumen: string | null;
  certificadoNumero: string | null;
  resolucionTexto: string | null;
  motivoEnmienda: string | null;
  conformeUsuario: boolean | null;
  fechaInicio: string | null;
  fechaLimite30Dias: string | null;
  fechaAprobacionNombre: string | null;
  fechaSorteo: string | null;
  fechaResolucion: string | null;
  fechaProtocolizacion: string | null;
  documentos?: DocumentoTramite[];
  observaciones?: ObservacionTramite[];
  pagos?: PagoCaja[];
  historial?: EventoTramite[];
  createdAt: string;
  updatedAt: string;
}

export interface TecnicoCarga {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  cargaActiva: number;
  totalAsignados: number;
}

export interface ResumenKpis {
  total: number;
  etapa1: number;
  etapa2: number;
  etapa21: number;
  etapa22: number;
  protocolizados: number;
  pendientesRol: number;
}
