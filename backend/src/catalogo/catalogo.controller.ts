import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { CatalogoService } from './catalogo.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';

@Controller('catalogo')
@UseGuards(JwtAuthGuard)
export class CatalogoController {
  constructor(private readonly catalogoService: CatalogoService) {}

  @Get('rubros-nombre')
  rubrosNombre() {
    return this.catalogoService.findRubrosNombre();
  }

  @Get('tipos-tramite')
  tiposTramite() {
    return this.catalogoService.findTiposTramite();
  }

  @Get('tipos-tramite/:id/requisitos')
  requisitos(@Param('id', ParseIntPipe) id: number) {
    return this.catalogoService.findRequisitosByTipo(id);
  }

  @Get('tecnicos')
  tecnicos() {
    return this.catalogoService.findTecnicosConCarga();
  }
}
