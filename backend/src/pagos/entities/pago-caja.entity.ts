import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Tramite } from '../../tramites/entities/tramite.entity.js';
import { TipoPago } from '../../common/enums/tipo-pago.enum.js';

@Entity('pagos_caja')
export class PagoCaja {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tramite_id' })
  tramiteId: string;

  @ManyToOne(() => Tramite, (t) => t.pagos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tramite_id' })
  tramite: Relation<Tramite>;

  @Column({ name: 'tipo_pago', type: 'enum', enum: TipoPago })
  tipoPago: TipoPago;

  @Column({ name: 'monto_bs', type: 'decimal', precision: 10, scale: 2 })
  montoBs: number;

  @Column({ name: 'numero_boleta', length: 80 })
  numeroBoleta: string;

  @Column({ name: 'fecha_pago', type: 'timestamp' })
  fechaPago: Date;

  @Column({ default: false })
  verificado: boolean;

  @Column({ name: 'verificado_por_id', type: 'uuid', nullable: true })
  verificadoPorId: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
