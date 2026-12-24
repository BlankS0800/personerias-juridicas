import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Tramite } from '../../tramites/entities/tramite.entity.js';

@Entity('observaciones_tramite')
export class ObservacionTramite {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tramite_id' })
  tramiteId: string;

  @ManyToOne(() => Tramite, (t) => t.observaciones, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tramite_id' })
  tramite: Relation<Tramite>;

  @Column({ name: 'documento_id', type: 'uuid', nullable: true })
  documentoId: string | null;

  @Column({ name: 'requisito_id', type: 'int', nullable: true })
  requisitoId: number | null;

  @Column({ length: 20 })
  origen: 'SISTEMA' | 'ENCARGADO' | 'TECNICO';

  @Column({ length: 40 })
  familia: 'VIGENCIA' | 'ESTATUTO_ART19' | 'COMPLETITUD' | 'CUANTIA' | 'IDENTIDAD' | 'REQUISITO_LEGAL';

  @Column({ type: 'text' })
  descripcion: string;

  @Column({ name: 'base_legal', type: 'varchar', length: 140, nullable: true })
  baseLegal: string | null;

  @Column({ name: 'justificacion_solicitante', type: 'text', nullable: true })
  justificacionSolicitante: string | null;

  @Column({ default: false })
  resuelta: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
