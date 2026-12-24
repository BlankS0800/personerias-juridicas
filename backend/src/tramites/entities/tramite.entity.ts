import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany,
  JoinColumn, CreateDateColumn, UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { EstadoTramite } from '../../common/enums/estado-tramite.enum.js';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';
import { TipoTramite } from '../../catalogo/entities/tipo-tramite.entity.js';
import { RubroNombre } from '../../catalogo/entities/rubro-nombre.entity.js';
import { DocumentoTramite } from '../../documentos/entities/documento-tramite.entity.js';
import { ObservacionTramite } from '../../observaciones/entities/observacion-tramite.entity.js';
import { PagoCaja } from '../../pagos/entities/pago-caja.entity.js';
import { EventoTramite } from '../../historial/entities/evento-tramite.entity.js';

@Entity('tramites')
export class Tramite {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'codigo_tramite', unique: true, length: 40 })
  codigoTramite: string;

  @Column({ name: 'hoja_ruta_interna', type: 'varchar', length: 40, nullable: true })
  hojaRutaInterna: string | null;

  @Column({ name: 'codigo_hoja_reserva', type: 'varchar', length: 40, nullable: true })
  codigoHojaReserva: string | null;

  @Column({ name: 'codigo_certificado_nombre', type: 'varchar', length: 40, nullable: true })
  codigoCertificadoNombre: string | null;

  @Column({ name: 'numero_resolucion', type: 'varchar', length: 60, nullable: true })
  numeroResolucion: string | null;

  @Column({ name: 'denominacion_entidad', length: 280 })
  denominacionEntidad: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  sigla: string | null;

  @Column({ type: 'varchar', length: 120, default: 'La Paz' })
  municipio: string;

  @Column({ type: 'varchar', length: 120, default: 'Murillo' })
  provincia: string;

  @Column({ name: 'es_cambio_nombre', default: false })
  esCambioNombre: boolean;

  @Column({ name: 'tipo_tramite_id' })
  tipoTramiteId: number;

  @ManyToOne(() => TipoTramite)
  @JoinColumn({ name: 'tipo_tramite_id' })
  tipoTramite: TipoTramite;

  @Column({ name: 'rubro_nombre_id', type: 'int', nullable: true })
  rubroNombreId: number | null;

  @ManyToOne(() => RubroNombre, { nullable: true })
  @JoinColumn({ name: 'rubro_nombre_id' })
  rubroNombre: RubroNombre | null;

  @Column({ name: 'solicitante_id' })
  solicitanteId: string;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'solicitante_id' })
  solicitante: Usuario;

  @Column({ name: 'encargado_aprobacion_id', type: 'uuid', nullable: true })
  encargadoAprobacionId: string | null;

  @ManyToOne(() => Usuario, { nullable: true })
  @JoinColumn({ name: 'encargado_aprobacion_id' })
  encargadoAprobacion: Usuario | null;

  @Column({ name: 'tecnico_id', type: 'uuid', nullable: true })
  tecnicoId: string | null;

  @ManyToOne(() => Usuario, { nullable: true })
  @JoinColumn({ name: 'tecnico_id' })
  tecnico: Usuario | null;

  @Column({ name: 'notificadora_id', type: 'uuid', nullable: true })
  notificadoraId: string | null;

  @ManyToOne(() => Usuario, { nullable: true })
  @JoinColumn({ name: 'notificadora_id' })
  notificadora: Usuario | null;

  @Column({ type: 'enum', enum: EstadoTramite, default: EstadoTramite.E1_BORRADOR })
  estado: EstadoTramite;

  @Column({ name: 'etapa_actual', length: 10, default: '1' })
  etapaActual: string;

  @Column({ name: 'nota_subsanacion', type: 'text', nullable: true })
  notaSubsanacion: string | null;

  @Column({ name: 'observacion_general', type: 'text', nullable: true })
  observacionGeneral: string | null;

  @Column({ name: 'informe_tecnico_numero', type: 'varchar', length: 60, nullable: true })
  informeTecnicoNumero: string | null;

  @Column({ name: 'informe_tecnico_resumen', type: 'text', nullable: true })
  informeTecnicoResumen: string | null;

  @Column({ name: 'certificado_numero', type: 'varchar', length: 60, nullable: true })
  certificadoNumero: string | null;

  @Column({ name: 'resolucion_texto', type: 'text', nullable: true })
  resolucionTexto: string | null;

  @Column({ name: 'motivo_enmienda', type: 'text', nullable: true })
  motivoEnmienda: string | null;

  @Column({ name: 'conforme_usuario', type: 'boolean', nullable: true })
  conformeUsuario: boolean | null;

  @Column({ name: 'fecha_inicio', type: 'timestamp', nullable: true })
  fechaInicio: Date | null;

  @Column({ name: 'fecha_limite_30_dias', type: 'timestamp', nullable: true })
  fechaLimite30Dias: Date | null;

  @Column({ name: 'fecha_aprobacion_nombre', type: 'timestamp', nullable: true })
  fechaAprobacionNombre: Date | null;

  @Column({ name: 'fecha_sorteo', type: 'timestamp', nullable: true })
  fechaSorteo: Date | null;

  @Column({ name: 'fecha_resolucion', type: 'timestamp', nullable: true })
  fechaResolucion: Date | null;

  @Column({ name: 'fecha_protocolizacion', type: 'timestamp', nullable: true })
  fechaProtocolizacion: Date | null;

  @OneToMany(() => DocumentoTramite, (d) => d.tramite)
  documentos: Relation<DocumentoTramite[]>;

  @OneToMany(() => ObservacionTramite, (o) => o.tramite)
  observaciones: Relation<ObservacionTramite[]>;

  @OneToMany(() => PagoCaja, (p) => p.tramite)
  pagos: Relation<PagoCaja[]>;

  @OneToMany(() => EventoTramite, (e) => e.tramite)
  historial: Relation<EventoTramite[]>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
