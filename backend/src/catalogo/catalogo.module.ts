import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RubroNombre } from './entities/rubro-nombre.entity.js';
import { TipoTramite } from './entities/tipo-tramite.entity.js';
import { Requisito } from './entities/requisito.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { Tramite } from '../tramites/entities/tramite.entity.js';
import { CatalogoService } from './catalogo.service.js';
import { CatalogoController } from './catalogo.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([RubroNombre, TipoTramite, Requisito, Usuario, Tramite])],
  controllers: [CatalogoController],
  providers: [CatalogoService],
  exports: [TypeOrmModule, CatalogoService],
})
export class CatalogoModule {}
