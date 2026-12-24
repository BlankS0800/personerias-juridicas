import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';
import { RubroNombre } from '../../catalogo/entities/rubro-nombre.entity.js';
import { TipoTramite } from '../../catalogo/entities/tipo-tramite.entity.js';
import { Requisito } from '../../catalogo/entities/requisito.entity.js';
import { Tramite } from '../../tramites/entities/tramite.entity.js';
import { DocumentoTramite } from '../../documentos/entities/documento-tramite.entity.js';
import { ObservacionTramite } from '../../observaciones/entities/observacion-tramite.entity.js';
import { PagoCaja } from '../../pagos/entities/pago-caja.entity.js';
import { EventoTramite } from '../../historial/entities/evento-tramite.entity.js';
import { SeedService } from './seed.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Usuario,
      RubroNombre,
      TipoTramite,
      Requisito,
      Tramite,
      DocumentoTramite,
      ObservacionTramite,
      PagoCaja,
      EventoTramite,
    ]),
  ],
  providers: [SeedService],
  exports: [SeedService],
})
export class SeedModule {}
