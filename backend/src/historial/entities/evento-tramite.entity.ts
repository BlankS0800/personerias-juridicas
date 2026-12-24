import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Tramite } from '../../tramites/entities/tramite.entity.js';

@Entity('eventos_tramite')
export class EventoTramite {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tramite_id' })
  tramiteId: string;

  @ManyToOne(() => Tramite, (t) => t.historial, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tramite_id' })
  tramite: Relation<Tramite>;

  @Column({ length: 10 })
  etapa: string;

  @Column({ name: 'tipo_evento', length: 60 })
  tipoEvento: string;

  @Column({ type: 'text' })
  descripcion: string;

  @Column({ name: 'actor_id', type: 'uuid', nullable: true })
  actorId: string | null;

  @Column({ name: 'actor_rol', type: 'varchar', length: 40, nullable: true })
  actorRol: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
