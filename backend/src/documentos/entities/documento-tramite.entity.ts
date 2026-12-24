import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn,
  CreateDateColumn, UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Tramite } from '../../tramites/entities/tramite.entity.js';
import { Requisito } from '../../catalogo/entities/requisito.entity.js';
import { EstadoDocumento } from '../../common/enums/estado-documento.enum.js';
import { EtapaRequisito } from '../../common/enums/etapa-requisito.enum.js';

@Entity('documentos_tramite')
export class DocumentoTramite {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tramite_id' })
  tramiteId: string;

  @ManyToOne(() => Tramite, (t) => t.documentos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tramite_id' })
  tramite: Relation<Tramite>;

  @Column({ name: 'requisito_id', type: 'int', nullable: true })
  requisitoId: number | null;

  @ManyToOne(() => Requisito, { nullable: true })
  @JoinColumn({ name: 'requisito_id' })
  requisito: Requisito | null;

  @Column({ type: 'enum', enum: EtapaRequisito, default: EtapaRequisito.ETAPA_2 })
  etapa: EtapaRequisito;

  @Column({ name: 'titulo_documento', length: 240 })
  tituloDocumento: string;

  @Column({ name: 'nombre_archivo_original', length: 255 })
  nombreArchivoOriginal: string;

  @Column({ name: 'mime_type', length: 120, default: 'application/pdf' })
  mimeType: string;

  @Column({ name: 'ruta_archivo' })
  rutaArchivo: string;

  @Column({ name: 'tamanio_bytes', type: 'bigint', default: 0 })
  tamanioBytes: number;

  @Column({ type: 'enum', enum: EstadoDocumento, default: EstadoDocumento.PENDIENTE })
  estado: EstadoDocumento;

  @Column({ name: 'observacion_revisor', type: 'text', nullable: true })
  observacionRevisor: string | null;

  @Column({ name: 'justificacion_solicitante', type: 'text', nullable: true })
  justificacionSolicitante: string | null;

  @Column({ name: 'checklist_verificado', type: 'simple-json', nullable: true })
  checklistVerificado: Record<string, boolean> | null;

  @Column({ name: 'revisado_por_id', type: 'uuid', nullable: true })
  revisadoPorId: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
