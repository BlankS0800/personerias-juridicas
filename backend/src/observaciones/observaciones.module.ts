import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ObservacionTramite } from './entities/observacion-tramite.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([ObservacionTramite])],
  exports: [TypeOrmModule],
})
export class ObservacionesModule {}
