import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentoTramite } from './entities/documento-tramite.entity.js';
import { ObservacionTramite } from '../observaciones/entities/observacion-tramite.entity.js';
import { Tramite } from '../tramites/entities/tramite.entity.js';
import { DocumentosService } from './documentos.service.js';
import { DocumentosController } from './documentos.controller.js';
import { HistorialModule } from '../historial/historial.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([DocumentoTramite, ObservacionTramite, Tramite]),
    HistorialModule,
  ],
  controllers: [DocumentosController],
  providers: [DocumentosService],
  exports: [TypeOrmModule, DocumentosService],
})
export class DocumentosModule {}
