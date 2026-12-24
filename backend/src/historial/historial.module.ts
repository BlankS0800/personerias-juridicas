import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventoTramite } from './entities/evento-tramite.entity.js';
import { HistorialService } from './historial.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([EventoTramite])],
  providers: [HistorialService],
  exports: [TypeOrmModule, HistorialService],
})
export class HistorialModule {}
