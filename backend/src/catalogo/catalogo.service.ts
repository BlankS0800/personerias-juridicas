import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RubroNombre } from './entities/rubro-nombre.entity.js';
import { TipoTramite } from './entities/tipo-tramite.entity.js';
import { Requisito } from './entities/requisito.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { Tramite } from '../tramites/entities/tramite.entity.js';
import { RolUsuario } from '../common/enums/rol-usuario.enum.js';
import { EstadoTramite } from '../common/enums/estado-tramite.enum.js';

@Injectable()
export class CatalogoService {
  constructor(
    @InjectRepository(RubroNombre) private readonly rubroRepo: Repository<RubroNombre>,
    @InjectRepository(TipoTramite) private readonly tipoRepo: Repository<TipoTramite>,
    @InjectRepository(Requisito) private readonly requisitoRepo: Repository<Requisito>,
    @InjectRepository(Usuario) private readonly usuarioRepo: Repository<Usuario>,
    @InjectRepository(Tramite) private readonly tramiteRepo: Repository<Tramite>,
  ) {}

  findRubrosNombre() {
    return this.rubroRepo.find({ order: { orden: 'ASC' } });
  }

  async findTiposTramite() {
    const tipos = await this.tipoRepo.find({
      relations: { requisitos: true },
      order: { orden: 'ASC' },
    });
    return tipos.map((t) => ({
      ...t,
      requisitos: [...(t.requisitos ?? [])].sort((a, b) => a.orden - b.orden),
    }));
  }

  findRequisitosByTipo(tipoTramiteId: number) {
    return this.requisitoRepo.find({
      where: { tipoTramiteId },
      order: { etapa: 'ASC', orden: 'ASC' },
    });
  }

  async findTecnicosConCarga() {
    const tecnicos = await this.usuarioRepo.find({
      where: { rol: RolUsuario.TECNICO, activo: true },
      order: { nombre: 'ASC' },
    });

    const result = await Promise.all(
      tecnicos.map(async (t) => {
        const cargaActiva = await this.tramiteRepo.count({
          where: [
            { tecnicoId: t.id, estado: EstadoTramite.E2_REVISION_TECNICA },
            { tecnicoId: t.id, estado: EstadoTramite.E21_VERIFICACION_TECNICO },
            { tecnicoId: t.id, estado: EstadoTramite.E22_ELABORACION_RESOLUCION },
            { tecnicoId: t.id, estado: EstadoTramite.E22_ENMIENDA_TECNICO },
          ],
        });
        const totalAsignados = await this.tramiteRepo.count({
          where: { tecnicoId: t.id },
        });
        return {
          id: t.id,
          nombre: t.nombre,
          apellido: t.apellido,
          email: t.email,
          cargaActiva,
          totalAsignados,
        };
      }),
    );

    return result;
  }
}
