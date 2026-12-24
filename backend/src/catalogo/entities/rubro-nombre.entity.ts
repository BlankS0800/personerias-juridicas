import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('rubros_nombre')
export class RubroNombre {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 40 })
  codigo: string;

  @Column({ length: 200 })
  nombre: string;

  @Column({ type: 'text' })
  descripcion: string;

  @Column({ name: 'requisito_respaldo', type: 'text' })
  requisitoRespaldo: string;

  @Column({ name: 'base_legal', length: 120 })
  baseLegal: string;

  @Column({ default: 0 })
  orden: number;
}
