import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import type { Relation } from 'typeorm';
import { Requisito } from './requisito.entity.js';

@Entity('tipos_tramite')
export class TipoTramite {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 50 })
  codigo: string;

  @Column({ length: 240 })
  nombre: string;

  @Column({ type: 'text' })
  descripcion: string;

  @Column({ length: 40 })
  categoria: 'OTORGACION' | 'MODIFICACION_ACTUALIZACION';

  @Column({ length: 40 })
  ambito: 'ENTIDAD_CIVIL' | 'ORGANIZACION_SOCIAL';

  @Column({ name: 'base_legal', length: 140 })
  baseLegal: string;

  @Column({ name: 'requiere_aprobacion_nombre', default: true })
  requiereAprobacionNombre: boolean;

  @Column({ name: 'es_exento_arancel', default: false })
  esExentoArancel: boolean;

  @Column({ default: 0 })
  orden: number;

  @OneToMany(() => Requisito, (req) => req.tipoTramite)
  requisitos: Relation<Requisito[]>;
}
