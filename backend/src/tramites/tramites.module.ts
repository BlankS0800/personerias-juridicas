import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tramite } from './entities/tramite.entity.js';
import { TipoTramite } from '../catalogo/entities/tipo-tramite.entity.js';
import { DocumentoTramite } from '../documentos/entities/documento-tramite.entity.js';
import { ObservacionTramite } from '../observaciones/entities/observacion-tramite.entity.js';
import { PagoCaja } from '../pagos/entities/pago-caja.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { TramitesService } from './tramites.service.js';
import { TramitesController } from './tramites.controller.js';
import { HistorialModule } from '../historial/historial.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Tramite,
      TipoTramite,
      DocumentoTramite,
      ObservacionTramite,
      PagoCaja,
      Usuario,
    ]),
    HistorialModule,
  ],
  controllers: [TramitesController],
  providers: [TramitesService],
  exports: [TypeOrmModule, TramitesService],
})
export class TramitesModule {}
