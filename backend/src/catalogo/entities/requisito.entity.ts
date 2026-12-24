import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn,
} from 'typeorm';
import { TipoTramite } from './tipo-tramite.entity.js';
import type { Relation } from 'typeorm';
import { EtapaRequisito } from '../../common/enums/etapa-requisito.enum.js';

@Entity('requisitos')
export class Requisito {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'tipo_tramite_id' })
  tipoTramiteId: number;

  @ManyToOne(() => TipoTramite, (t) => t.requisitos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tipo_tramite_id' })
  tipoTramite: Relation<TipoTramite>;

  @Column({ type: 'enum', enum: EtapaRequisito, default: EtapaRequisito.ETAPA_2 })
  etapa: EtapaRequisito;

  @Column({ default: 1 })
  orden: number;

  @Column({ length: 280 })
  nombre: string;

  @Column({ type: 'text' })
  descripcion: string;

  @Column({ name: 'base_legal', length: 140 })
  baseLegal: string;

  @Column({ name: 'es_obligatorio', default: true })
  esObligatorio: boolean;

  @Column({ name: 'formatos_permitidos', type: 'simple-array' })
  formatosPermitidos: string[];

  @Column({ name: 'max_tamanio_mb', default: 15 })
  maxTamanioMb: number;

  @Column({ name: 'checklist_items', type: 'simple-json', nullable: true })
  checklistItems: string[] | null;
}
